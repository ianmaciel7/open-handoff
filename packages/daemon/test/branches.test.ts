import { tempDir } from './helpers.ts';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { History, HISTORY_SYSTEM } from '../../type-server/src/history.ts';
import { startDaemon, type Daemon } from '../src/daemon.ts';

let daemon: Daemon;
const caller = { harness: 'test', session: 'branch-test', workspace: tempDir() };
before(async () => {
  daemon = await startDaemon({ port: 0, quiet: true, shellDir: tempDir(), homeDir: tempDir() });
});
after(async () => { await daemon.close(); });

const call = (action: string, url: string, extra = {}) => daemon.tools.call('Artifact', { action, url, ...extra }, caller);
const file = 'a.dc.html';
const canvas = (x: number, locked = false) => JSON.stringify({ boards: { [file]: { title: 'A', x, y: 0, w: 100, locked } }, order: [file] });
const put = (root: string, name: string, text: string) => writeFileSync(join(root, 'project', name), text);
const read = (root: string, name: string) => readFileSync(join(root, 'project', name), 'utf8');

async function fixture(locked = false) {
  const root = tempDir();
  const original = daemon.store.create({ root, type: 'design', title: 'Original' });
  mkdirSync(join(root, 'project'));
  put(root, file, 'base');
  put(root, 'canvas.json', canvas(0, locked));
  const made = await call('branch_create', original.id, { name: 'Option' });
  assert.equal(made.error, undefined);
  const url = String(made.url);
  const copy = daemon.store.require(url).root;
  const diff = () => call('branch_diff', url);
  const merge = (revision: unknown) => call('branch_merge', url, { revision });
  return { original, root, url, copy, diff, merge };
}

test('independent copy, layout versus content conflict, stale edits and repeat merge', async () => {
  const { root, url, copy, diff, merge } = await fixture();
  assert.ok((await call('branch_create', url, { name: 'Nested' })).error);
  put(copy, file, 'option');
  assert.equal(read(root, file), 'base');
  const first = await diff();
  put(root, 'canvas.json', canvas(30));
  assert.equal((await merge(first.revision)).error?.code, 'conflict');
  const next = await diff();
  assert.equal((next.conflicts as unknown[]).length, 1);
  put(copy, file, 'option 2');
  assert.equal((await merge(next.revision)).error?.code, 'conflict');
  const merged = await merge((await diff()).revision);
  assert.equal(merged.error, undefined);
  assert.equal(read(root, file), 'base');
  assert.equal(read(root, 'a-2.dc.html'), 'option 2');
  assert.equal(JSON.parse(read(root, 'canvas.json')).boards['a-2.dc.html'].x, 210);
  const version = new History(root).versions().at(-1)!;
  assert.equal(version.author.id, caller.session);
  assert.equal(version.mergedFrom, daemon.store.require(url).id);
  assert.equal((await merge((await diff()).revision)).version, version.n);
  assert.deepEqual((await diff()).conflicts, []);
  assert.equal(new History(copy).versions().length, 2);
});

test('base survives pruning and one-sided deletions preserve files', async () => {
  const { root, copy, diff, merge } = await fixture();
  const history = new History(copy, { maxVersions: 1 });
  for (const text of ['one', 'two', 'three']) {
    put(copy, file, text);
    history.record(new Map([['project/' + file, Buffer.from(text)]]), HISTORY_SYSTEM);
  }
  assert.equal(history.versions().length, 1);
  assert.equal((await merge((await diff()).revision)).error, undefined);
  assert.equal(read(root, file), 'three');
  unlinkSync(join(root, 'project', file));
  assert.equal((await merge((await diff()).revision)).error, undefined);
  // Deleted on the original and left alone on the branch: it stays deleted.
  assert.equal(existsSync(join(root, 'project', file)), false);
  put(root, file, 'three');
  unlinkSync(join(copy, 'project', file));
  assert.equal((await merge((await diff()).revision)).error, undefined);
  assert.equal(read(root, file), 'three');
});

test('shared conflicts, locks and denied session permissions', async () => {
  const { root, copy, url, diff, merge } = await fixture(true);
  put(copy, file, 'locked edit');
  put(copy, 'styles.css', 'blue');
  put(root, 'styles.css', 'red');
  const preview = await diff();
  assert.equal(preview.blocked, true);
  assert.equal((preview.conflicts as unknown[]).length, 2);
  assert.equal((await merge(preview.revision)).error?.code, 'conflict');
  assert.equal(read(root, 'styles.css'), 'red');
  const reader = { ...caller, session: 'reader' };
  daemon.harnesses.pollAttach({ ...reader, may: { create: false, modify: false } });
  for (const action of ['branch_create', 'branch_merge']) {
    assert.equal((await daemon.tools.call('Artifact', { action, url }, reader)).error?.code, 'not_granted');
  }
});

test('failed second write rolls back the first and unsafe base paths are refused', async () => {
  const { root, copy, diff, merge } = await fixture();
  put(copy, file, 'edited');
  put(copy, 'z.css', 'style');
  mkdirSync(join(root, 'project', 'z.css'));
  assert.ok((await merge((await diff()).revision)).error);
  assert.equal(read(root, file), 'base');
  const path = join(copy, 'history/branch.json');
  const meta = JSON.parse(readFileSync(path, 'utf8'));
  meta.files['project/../outside'] = meta.files['project/' + file];
  writeFileSync(path, JSON.stringify(meta));
  assert.ok((await diff()).error);
});

test('an editor write lock prevents merging and two simultaneous merges cannot duplicate a conflict', async () => {
  const { root, copy, diff, merge } = await fixture();
  put(root, file, 'original');
  put(copy, file, 'alternative');
  const { revision } = await diff();
  const lock = join(root, '.design-write.lock');
  writeFileSync(lock, String(process.pid));
  assert.equal((await merge(revision)).error?.code, 'conflict');
  assert.equal(read(root, file), 'original');
  unlinkSync(lock);
  const results = await Promise.all([merge(revision), merge(revision)]);
  assert.equal(results.filter(result => !result.error).length, 1);
  assert.equal(read(root, 'a-2.dc.html'), 'alternative');
  assert.equal(JSON.parse(read(root, 'canvas.json')).order.length, 2);
});

test('matching edits appear once, original-only changes stay and a new board carries its layout', async () => {
  const { root, copy, diff, merge } = await fixture();
  put(root, file, 'equal');
  put(copy, file, 'equal');
  put(root, 'theme.css', 'original');
  const next = JSON.parse(canvas(0));
  next.boards['b.dc.html'] = { title: 'B', x: 300 };
  next.order.push('b.dc.html');
  put(copy, 'canvas.json', JSON.stringify(next));
  put(copy, 'b.dc.html', 'new');
  const preview = await diff();
  assert.deepEqual(preview.conflicts, []);
  assert.equal((await merge(preview.revision)).error, undefined);
  assert.deepEqual(JSON.parse(read(root, 'canvas.json')), next);
  assert.equal(read(root, 'theme.css'), 'original');
  assert.equal(read(root, 'b.dc.html'), 'new');
});

test('a file and a board the original deleted do not come back from a branch that left them alone', async () => {
  const root = tempDir();
  const original = daemon.store.create({ root, type: 'design', title: 'Original' });
  mkdirSync(join(root, 'project'));
  put(root, file, 'base');
  put(root, 'styles.css', 'blue');
  put(root, 'canvas.json', canvas(0));
  const url = String((await call('branch_create', original.id, { name: 'Untouched' })).url);
  unlinkSync(join(root, 'project', file));
  unlinkSync(join(root, 'project', 'styles.css'));
  put(root, 'canvas.json', JSON.stringify({ boards: {}, order: [] }));
  assert.equal((await call('branch_merge', url, { revision: (await call('branch_diff', url)).revision })).error, undefined);
  assert.equal(existsSync(join(root, 'project', file)), false);
  assert.equal(existsSync(join(root, 'project', 'styles.css')), false);
  assert.deepEqual(JSON.parse(read(root, 'canvas.json')).boards, {});
});

test('a merge and a lock left by a process that died are cleared by the next call', async () => {
  const { root, copy, diff, merge } = await fixture();
  put(copy, file, 'edited');
  const { revision } = await diff();
  // Half a merge: one file replaced, one added, no version recorded, the lock still there.
  const sha = (text: string) => createHash('sha256').update(text).digest('hex');
  put(root, file, 'edited');
  put(root, 'new.css', 'half');
  writeFileSync(join(root, 'history/merge.json'), JSON.stringify({ version: new History(root).nextNumber(), files: [
    { path: 'project/' + file, next: sha('edited'), previous: Buffer.from('base').toString('base64') },
    { path: 'project/new.css', next: sha('half'), previous: null },
  ] }));
  writeFileSync(join(root, '.design-write.lock'), String(spawnSync(process.execPath, ['-e', '']).pid));
  assert.equal((await merge(revision)).error, undefined);
  assert.equal(read(root, file), 'edited');
  assert.equal(existsSync(join(root, 'project', 'new.css')), false);
  assert.equal(existsSync(join(root, 'history/merge.json')), false);
  assert.equal(existsSync(join(root, '.design-write.lock')), false);
});

test('the branch base moves only after the history has the merge', async (t) => {
  const { copy, diff, merge } = await fixture();
  put(copy, file, 'edited');
  const { revision } = await diff();
  const meta = join(copy, 'history/branch.json');
  const before = readFileSync(meta, 'utf8');
  let atRecord = '';
  const record = History.prototype.record;
  t.mock.method(History.prototype, 'record', function (this: History, ...args: Parameters<History['record']>) {
    if (args[2]?.mergedFrom) atRecord = readFileSync(meta, 'utf8');
    return record.apply(this, args);
  });
  assert.equal((await merge(revision)).error, undefined);
  assert.equal(atRecord, before);
  assert.notEqual(readFileSync(meta, 'utf8'), before);
});
