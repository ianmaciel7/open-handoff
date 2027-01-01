/** Local Design branches. Only trusted artifact records supply filesystem roots. */
import { linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ARTIFACT_ID, artifactUrl, OpenHandoffError, type ArtifactRecord } from '@openhandoff/protocol';
import { History, HISTORY_SYSTEM, writeAtomicSync } from '../../type-server/src/history.ts';
import { catchUpHistory, DESIGN_MERGE_JOURNAL, DESIGN_WRITE_LOCK, recoverDesignMerge, type DesignMergeJournal } from '../../type-server/src/history-host.ts';
import { lockWriterGone } from '../../type-server/src/write-lock.ts';
import { MAX_BATCH_FILES, MAX_FILE_BYTES, pagePathProblem, sha256 } from '../../type-server/src/store.ts';
import { designBranchPlan } from './replica/merge/design.ts';

const META = 'history/branch.json';
const MAX_TOTAL = 64 * 1024 * 1024;
type Tree = Map<string, Buffer>;
type Base = { originalId: string; version: number; files: Record<string, string> };

function requireValid(ok: unknown, message: string): asserts ok {
  if (!ok) throw new OpenHandoffError('invalid_argument', message);
}
function checkPath(path: string) {
  requireValid(!pagePathProblem(path) && !path.split('/').includes('node_modules') && !/[:*?"<>|]|[. ](\/|$)/.test(path), 'Unsafe Design path: ' + path);
}

function info(file: string) {
  const stat = lstatSync(file, { throwIfNoEntry: false });
  requireValid(!stat?.isSymbolicLink(), 'Branches cannot follow links: ' + file);
  return stat;
}

function checkHistory(root: string) {
  requireValid(info(root)?.isDirectory(), 'Invalid Design root');
  for (const name of ['history', 'history/objects', 'history/index.json', META]) {
    const stat = info(join(root, name));
    if (stat && name.endsWith('.json')) requireValid(stat.isFile() && stat.size <= MAX_FILE_BYTES, 'Invalid history file');
    else if (stat) requireValid(stat.isDirectory(), 'Invalid history folder');
    if (stat && name === 'history/index.json') {
      const index = JSON.parse(readFileSync(join(root, name), 'utf8'));
      requireValid(index?.format === 1 && Array.isArray(index.versions) && Number.isSafeInteger(index.next), 'Invalid history index');
    }
  }
}

function validate(files: Tree) {
  const index = files.get('project/canvas.json');
  requireValid(index, 'Design needs project/canvas.json');
  const canvas = JSON.parse(index.toString());
  requireValid(canvas && typeof canvas === 'object' && !Array.isArray(canvas), 'Invalid Design canvas');
  for (const key of Object.keys(canvas.boards ?? {})) checkPath('project/' + key);
  const names = new Set<string>();
  let size = 0;
  for (const [path, bytes] of files) {
    checkPath(path);
    const key = path.normalize().toLowerCase();
    requireValid(!names.has(key), 'Ambiguous Design filenames');
    names.add(key);
    size += bytes.length;
    requireValid(bytes.length <= MAX_FILE_BYTES && size <= MAX_TOTAL && names.size <= MAX_BATCH_FILES, 'Design exceeds branch limits');
  }
}

function snapshot(root: string) {
  const files: Tree = new Map();
  let size = 0;
  function visit(path: string) {
    const file = join(root, path);
    const stat = info(file);
    requireValid(stat, 'Design changed during comparison');
    if (stat.isDirectory()) {
      for (const name of readdirSync(file).sort()) {
        checkPath(path + '/' + name);
        visit(path + '/' + name);
      }
    } else {
      size += stat.size;
      requireValid(stat.isFile() && stat.nlink === 1 && stat.size <= MAX_FILE_BYTES && size <= MAX_TOTAL && files.size < MAX_BATCH_FILES, 'Unsafe or oversized Design file');
      files.set(path, readFileSync(file));
    }
  }
  visit('project');
  validate(files);
  return files;
}
const hashes = (tree: Tree) => Object.fromEntries([...tree].map(([path, bytes]) => [path, sha256(bytes)]));
const encode = (base: Base) => Buffer.from(JSON.stringify(base) + '\n');

function originalOnly(original: ArtifactRecord) {
  checkHistory(original.root);
  requireValid(!info(join(original.root, META)), 'A branch cannot be the original of another branch.');
}

// Claim the same turn as the editor. A second branch request must not re-enter an in-flight merge.
async function exclusive<T>(records: ArtifactRecord[], run: () => Promise<T>) {
  const locks: string[] = [];
  try {
    for (const { root } of records) {
      const file = join(root, DESIGN_WRITE_LOCK);
      if (info(file)) {
        if (!lockWriterGone(file)) throw new OpenHandoffError('conflict', 'Design is busy. Retry after the edit finishes.');
        rmSync(file, { force: true });
      }
      writeFileSync(file, String(process.pid), { flag: 'wx' });
      locks.push(file);
      recoverDesignMerge(root);
    }
    return await run();
  } finally {
    for (const file of locks) rmSync(file, { force: true });
  }
}

export async function createBranch(original: ArtifactRecord, root: string) {
  originalOnly(original);
  const { files, version } = await exclusive([original], async () => {
    const files = snapshot(original.root);
    const history = new History(original.root);
    await catchUpHistory(history, original.root, false, undefined, undefined, files);
    return { files, version: history.versions().at(-1)!.n };
  });
  mkdirSync(dirname(root), { recursive: true });
  const stage = mkdtempSync(join(dirname(root), '.design-branch-'));
  try {
    for (const [path, bytes] of files) {
      const file = join(stage, path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, bytes, { flag: 'wx' });
    }
    new History(stage).record(files, HISTORY_SYSTEM);
    writeFileSync(join(stage, META), encode({ originalId: original.id, version, files: hashes(files) }), { flag: 'wx' });
    requireValid(!info(root), 'Branch destination already exists');
    renameSync(stage, root);
  } catch (error) {
    rmSync(stage, { recursive: true, force: true });
    throw error;
  }
  return version;
}

function loadBase(root: string, meta: Base) {
  requireValid(Number.isSafeInteger(meta.version) && meta.version > 0 && meta.files && Object.hasOwn(meta.files, 'project/canvas.json'), 'Invalid branch base');
  const tree: Tree = new Map();
  let size = 0;
  for (const [path, sha] of Object.entries(meta.files)) {
    checkPath(path);
    requireValid(typeof sha === 'string' && /^[a-f0-9]{64}$/.test(sha), 'Invalid branch hash');
    const file = join(root, 'history/objects', sha);
    const stat = info(file);
    requireValid(stat?.isFile() && stat.nlink === 1 && stat.size <= MAX_FILE_BYTES && (size += stat.size) <= MAX_TOTAL && tree.size < MAX_BATCH_FILES, 'Missing or oversized base object');
    const bytes = readFileSync(file);
    requireValid(sha256(bytes) === sha, 'Damaged branch base');
    tree.set(path, bytes);
  }
  validate(tree);
  return tree;
}

function stale(): never {
  throw new OpenHandoffError('conflict', 'Design changed. Review branch_diff again.');
}

export async function compareBranch(copy: ArtifactRecord, lookup: (id: string) => ArtifactRecord, merge?: { revision: unknown; author: string }) {
  checkHistory(copy.root);
  const metaFile = join(copy.root, META);
  requireValid(info(metaFile), 'Expected a Design branch');
  const raw = readFileSync(metaFile);
  const meta: Base = JSON.parse(raw.toString());
  requireValid(typeof meta?.originalId === 'string' && ARTIFACT_ID.test(meta.originalId) && meta.originalId !== copy.id, 'Invalid original ID');
  const original = lookup(meta.originalId);
  originalOnly(original);
  // A merge a dead process left half-written is undone before anything is compared.
  if (info(join(original.root, DESIGN_MERGE_JOURNAL))) await exclusive([original], async () => {});
  const base = loadBase(copy.root, meta);
  const here = snapshot(original.root), there = snapshot(copy.root);
  const revisionOf = (a: Tree, b: Tree) => sha256(JSON.stringify([copy.id, sha256(raw), hashes(a), hashes(b)]));
  const revision = revisionOf(here, there);
  if (merge && revision !== merge.revision) stale();
  const { writes, ...plan } = designBranchPlan(base, here, there);
  validate(new Map([...here, ...writes]));
  const url = artifactUrl(original.id);
  if (!merge) return { url: artifactUrl(copy.id), original: url, revision, ...plan };
  if (plan.blocked) throw new OpenHandoffError('conflict', plan.conflicts.filter(c => !c.copy).map(c => c.path + ': ' + c.reason).join(', '));
  return exclusive([original, copy], async () => {
    if (!raw.equals(readFileSync(metaFile)) || revision !== revisionOf(snapshot(original.root), snapshot(copy.root))) stale();
    const source = new History(copy.root), target = new History(original.root);
    await catchUpHistory(source, copy.root, false, undefined, undefined, there);
    await catchUpHistory(target, original.root, false, undefined, undefined, here);
    if (!raw.equals(readFileSync(metaFile)) || revision !== revisionOf(snapshot(original.root), snapshot(copy.root))) stale();

    // Commit synchronously. Keep the old bytes until the atomic history index write succeeds.
    const undo: (() => void)[] = [];
    function put(file: string, bytes: Buffer, previous?: Buffer) {
      mkdirSync(dirname(file), { recursive: true });
      if (previous) {
        if (!previous.equals(readFileSync(file))) stale();
        writeAtomicSync(file, bytes);
      } else {
        // Publish a complete new file exclusively, even when another writer took the name.
        const stage = mkdtempSync(join(dirname(file), '.branch-'));
        try {
          const temp = join(stage, 'new');
          writeFileSync(temp, bytes, { flag: 'wx' });
          linkSync(temp, file);
        } finally {
          rmSync(stage, { recursive: true, force: true });
        }
      }
      undo.push(() => {
        if (!bytes.equals(readFileSync(file))) return;
        if (previous) writeAtomicSync(file, previous);
        else unlinkSync(file);
      });
    }
    const version = writes.size ? target.nextNumber() : target.versions().at(-1)!.n;
    const journalFile = join(original.root, DESIGN_MERGE_JOURNAL);
    if (writes.size) {
      const journal: DesignMergeJournal = { version, files: [...writes].map(([path, bytes]) => ({ path, next: sha256(bytes), previous: here.get(path)?.toString('base64') ?? null })) };
      writeAtomicSync(journalFile, JSON.stringify(journal));
    }
    try {
      for (const [path, bytes] of writes) put(join(original.root, path), bytes, here.get(path));
      target.record(writes, { kind: 'agent', id: merge.author, name: 'Agent' }, { mergedFrom: copy.id });
    } catch (error) {
      const failures: unknown[] = [];
      for (const rollback of undo.reverse()) {
        try { rollback(); } catch (failure) { failures.push(failure); }
      }
      if (failures.length) throw new AggregateError([error, ...failures], 'Could not roll back every file. Check Design history.');
      rmSync(journalFile, { force: true });
      throw error;
    }
    // The base moves only once the history has the merge: moved first, a process dying in between would leave
    // the branch's changes looking already taken, and no later merge would bring them.
    put(metaFile, encode({ originalId: original.id, version, files: hashes(there) }), raw);
    rmSync(journalFile, { force: true });
    return { url, version, ...plan };
  });
}
