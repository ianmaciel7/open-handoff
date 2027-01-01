import { randomBytes } from 'node:crypto';
import { visible } from '@openhandoff/server-sdk/snapshot';
import { crc32 } from 'node:zlib';
import type { Viewer } from '@openhandoff/runtime/capabilities';
import { canEdit } from '@openhandoff/runtime/capabilities';
import { HttpError } from './http.ts';

export const BOARD_LIMIT = 8 * 1024 * 1024;
/** A PNG that unpacks to a huge picture is not handed to the agent. */
const MAX_SIDE = 16_384;
const MAX_PENDING_PER_ARTIFACT = 4;

interface BoardShot { png: Buffer; element?: string }

interface Page {
  viewer: Viewer;
  send(name: 'boardSnapshot', payload: { board: string; ticket: string; inspect?: string; version?: number }): void;
}
interface Room {
  clients: ReadonlyMap<string, Page>;
}

// Check the PNG container without inflating untrusted pixel data.
function validPng(bytes: Buffer): boolean {
  if (bytes.length > BOARD_LIMIT || bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a') return false;
  let pixels = false;
  for (let start = 8; start + 12 <= bytes.length;) {
    const size = bytes.readUInt32BE(start);
    const end = start + 8 + size;
    if (end + 4 > bytes.length || crc32(bytes.subarray(start + 4, end)) !== bytes.readUInt32BE(end)) return false;
    const kind = bytes.toString('latin1', start + 4, start + 8);
    if (start === 8 && (kind !== 'IHDR' || size !== 13 || !bytes.readUInt32BE(16) || !bytes.readUInt32BE(20) ||
        bytes.readUInt32BE(16) > MAX_SIDE || bytes.readUInt32BE(20) > MAX_SIDE)) return false;
    if (kind === 'IDAT' && size) pixels = true;
    if (kind === 'IEND') return pixels && !size && end + 4 === bytes.length;
    start = end + 4;
  }
  return false;
}

/** Tickets are private to one connection. A reconnect with the same client id cannot inherit one. */
export class BoardSnapshots {
  private pending = new Map<string, { room: Room; page: Page; client: string; until: number; inspect?: string; version?: number; finish(bytes: BoardShot): void }>();

  readonly timeout: number;
  constructor(timeout = 20_000) { this.timeout = timeout; }

  request(room: Room | undefined, board: string, inspect?: string, version?: number): Promise<BoardShot> {
    const target = room && [...room.clients].find(([, page]) => canEdit(page.viewer.role));
    if (!room || !target) throw new HttpError(409, 'unavailable', 'No owner or editor page is open. Open this design as owner or editor and retry snapshot.');
    if (this.pending.size >= 32) throw new HttpError(429, 'busy', 'Too many pending board snapshots.');
    if ([...this.pending.values()].filter((ask) => ask.room === room).length >= MAX_PENDING_PER_ARTIFACT) {
      throw new HttpError(429, 'busy', 'Too many pending board snapshots of this artifact.');
    }
    const [client, page] = target;
    const ticket = randomBytes(24).toString('hex');
    let timer: ReturnType<typeof setTimeout>;
    return new Promise<BoardShot>((resolve, reject) => {
      timer = setTimeout(() => reject(new HttpError(504, 'timeout', 'The open editor did not return a PNG. Check the board path and reload the design.')), this.timeout);
      this.pending.set(ticket, { room, client, page, inspect, version, until: Date.now() + this.timeout, finish: resolve });
      page.send('boardSnapshot', { board, ticket, ...(inspect ? { inspect } : {}), ...(version ? { version } : {}) });
    }).finally(() => {
      clearTimeout(timer);
      this.pending.delete(ticket);
    });
  }

  /** Whether `ticket` awaits a reply from this connection: asked before a body is read. */
  awaits(room: Room, client: string, ticket: string): boolean {
    const ask = this.pending.get(ticket);
    return !!ask && ask.room === room && ask.client === client;
  }

  accept(room: Room, who: Viewer, client: string, ticket: string, bytes: Buffer): void {
    const ask = this.pending.get(ticket);
    if (!ask || ask.until <= Date.now() || ask.room !== room || ask.client !== client ||
        room.clients.get(client) !== ask.page || ask.page.viewer.id !== who.id ||
        !canEdit(who.role) || !canEdit(ask.page.viewer.role)) {
      throw new HttpError(403, 'forbidden', 'No pending snapshot for this page.');
    }
    let element: string | undefined;
    // Older editors ignore version and would silently send the current board twice.
    if (ask.version !== undefined) {
      const prefix = Buffer.from(ask.version + '\n');
      if (!bytes.subarray(0, prefix.length).equals(prefix)) throw new HttpError(400, 'invalid', 'Expected a versioned board snapshot.');
      bytes = bytes.subarray(prefix.length);
    }
    if (ask.inspect) {
      const size = bytes.length >= 2 ? bytes.readUInt16BE() : 0;
      element = bytes.toString('utf8', 2, 2 + size);
      if (!element || element.length > 9000) throw new HttpError(400, 'invalid', 'Expected an element outline.');
      bytes = bytes.subarray(2 + size);
    }
    if (!validPng(bytes)) throw new HttpError(400, 'invalid', 'Expected a PNG within the board snapshot limit.');
    this.pending.delete(ticket);
    ask.finish({ png: bytes, ...(element ? { element: visible(element) } : {}) });
  }
}
