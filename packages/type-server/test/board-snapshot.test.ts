import assert from 'node:assert/strict';
import { it } from 'node:test';
import { crc32 } from 'node:zlib';
import { toolCallContent } from '@openhandoff/protocol';
import { API } from '@openhandoff/runtime/http-api';
import type { Viewer } from '@openhandoff/runtime/capabilities';
import { roleMay } from '../src/sharing.ts';
import { BOARD_LIMIT, BoardSnapshots } from '../src/board-snapshot.ts';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

it('only the chosen owner or editor connection can reply once', async () => {
  const shots = new BoardSnapshots();
  const asked: string[] = [];
  const page = (role: Viewer['role']) => ({
    viewer: { id: role, name: role, role },
    send(_: string, request: { ticket: string }) { asked.push(request.ticket); },
  });
  const room = { clients: new Map(['viewer', 'commenter'].map(role => [role, page(role as Viewer['role'])])) };
  assert.throws(() => shots.request(room, 'A.dc.html'), /No owner or editor/);
  assert.deepEqual(asked, []);
  const editor = page('editor');
  room.clients.set('a', editor);
  room.clients.set('b', page('editor'));
  const answer = shots.request(room, 'A.dc.html');
  assert.equal(asked.length, 1);
  const ticket = asked[0]!;
  for (const role of ['viewer', 'commenter'] as const) {
    assert.equal(roleMay(role, API.boardSnapshot), false);
    assert.throws(() => shots.accept(room, { ...editor.viewer, role }, 'a', ticket, png));
  }
  const accept = (data = png) => shots.accept(room, editor.viewer, 'a', ticket, data);
  assert.throws(() => shots.accept(room, editor.viewer, 'b', ticket, png));
  assert.throws(() => shots.accept({ ...room }, editor.viewer, 'a', ticket, png));
  assert.throws(() => shots.accept(room, { ...editor.viewer, id: 'other' }, 'a', ticket, png));
  room.clients.set('a', page('editor'));
  assert.throws(() => accept());
  room.clients.set('a', editor);
  assert.throws(() => accept(Buffer.alloc(BOARD_LIMIT + 1)));
  assert.throws(() => accept(Buffer.from('fake PNG')));
  accept();
  assert.throws(() => accept());
  assert.deepEqual(await answer, { png });

  const measured = shots.request(room, 'A.dc.html', '.card');
  const reply = (body: Buffer) => shots.accept(room, editor.viewer, 'a', asked[1]!, body);
  assert.throws(() => reply(png));
  const text = Buffer.from('Café\u202e');
  const prefix = Buffer.from([0, text.length]);
  assert.throws(() => reply(Buffer.concat([prefix, text, png.subarray(0, 20)])));
  reply(Buffer.concat([prefix, text, png]));
  assert.deepEqual(await measured, { png, element: 'Café\\u202e' });
});

it('refuses a huge picture, an unknown ticket, and a fifth pending request of one artifact', async () => {
  const shots = new BoardSnapshots(50);
  let ticket = '';
  const viewer: Viewer = { id: 'me', name: 'Me', role: 'owner' };
  const room = { clients: new Map([['a', { viewer, send(_: string, ask: { ticket: string }) { ticket = ask.ticket; } }]]) };
  const first = shots.request(room, 'A.dc.html');
  assert.equal(shots.awaits(room, 'a', ticket), true);
  assert.equal(shots.awaits(room, 'a', 'unknown'), false);
  const huge = Buffer.from(png);
  huge.writeUInt32BE(100_000, 16);
  huge.writeUInt32BE(crc32(huge.subarray(12, 29)), 29);
  assert.throws(() => shots.accept(room, viewer, 'a', ticket, huge), /Expected a PNG/);
  const rest = [1, 2, 3].map(() => shots.request(room, 'A.dc.html'));
  assert.throws(() => shots.request(room, 'A.dc.html'), /Too many pending/);
  await Promise.allSettled([first, ...rest]);
});

it('expires unanswered requests', async () => {
  const shots = new BoardSnapshots(5);
  let ticket = '';
  const viewer: Viewer = { id: 'me', name: 'Me', role: 'owner' };
  const room = { clients: new Map([['a', { viewer, send(_: string, ask: { ticket: string }) { ticket = ask.ticket; } }]]) };
  await assert.rejects(shots.request(room, 'A.dc.html'), /did not return/);
  assert.throws(() => shots.accept(room, viewer, 'a', ticket, png));
});

it('returns the hosted PNG as MCP image content', () => {
  const data = png.toString('base64');
  const result = toolCallContent({ board: 'A.dc.html', image: 'data:image/png;base64,' + data });
  assert.deepEqual((result.content as unknown[])[1], { type: 'image', mimeType: 'image/png', data });
});
