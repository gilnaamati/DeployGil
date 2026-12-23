// @ts-check
// DEPLOY! online server: serves the game files and relays matches between two players.
//   node server/server.js            (PORT env, default 8080)
// The host's browser runs the match; the server only pairs players by room code and passes messages between them.
// No npm dependencies (WebSocket code in ./ws.js, from Battlezoo).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attachWebSocket } from './ws.js';

const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), '..'));
const PORT = Number(process.env.PORT || 8080);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.css': 'text/css', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

/** @typedef {{conn:any, room:Room|null, role:'host'|'guest'|null, alive:boolean}} Client */
/** @typedef {{code:string, host:Client|null, guest:Client|null, made:number}} Room */
/** @type {Map<string, Room>} */
const rooms = new Map();
let nClients = 0;

const http = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://x');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, players: nClients }));
    return;
  }
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT) || /[\\/]\.(git|github)/.test(file) || file.startsWith(join(ROOT, 'server'))) { res.writeHead(403); res.end(); return; }
  try {
    const s = await stat(file);
    if (!s.isFile()) throw new Error('not a file');
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('not found'); }
});

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';   // no I or O
function newCode() {
  for (;;) { let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[Math.floor(Math.random() * LETTERS.length)]; if (!rooms.has(c)) return c; }
}
/** @param {Client} c @param {any} m */
const send = (c, m) => { try { c.conn.send(JSON.stringify(m)); } catch { /* gone */ } };

/** @param {Client} c */
function leave(c) {
  const r = c.room; if (!r) return;
  const other = c.role === 'host' ? r.guest : r.host;
  if (other) { send(other, { t: 'left' }); other.room = null; other.role = null; }
  rooms.delete(r.code); c.room = null; c.role = null;
  log('room', r.code, 'closed');
}

attachWebSocket(http, '/ws', (conn) => {
  /** @type {Client} */
  const c = { conn, room: null, role: null, alive: true };
  nClients++;
  conn.on('message', (/** @type {string} */ txt) => {
    let m; try { m = JSON.parse(txt); } catch { return; }
    c.alive = true;
    if (m.t === 'relay') {                       // the bulk of the traffic: pass it to the other player untouched
      const r = c.room; if (!r) return;
      const other = c.role === 'host' ? r.guest : r.host;
      if (other && other.conn.backlog < 512 * 1024) other.conn.send(txt);
      return;
    }
    if (m.t === 'create') {
      leave(c); const code = newCode(); const r = { code, host: c, guest: null, made: Date.now() };
      rooms.set(code, r); c.room = r; c.role = 'host'; send(c, { t: 'created', code }); log('room', code, 'created');
    } else if (m.t === 'join') {
      const code = String(m.code || '').toUpperCase().trim(); const r = rooms.get(code);
      if (!r || !r.host) { send(c, { t: 'err', m: 'No room ' + code }); return; }
      if (r.guest) { send(c, { t: 'err', m: 'Room ' + code + ' is full' }); return; }
      leave(c); r.guest = c; c.room = r; c.role = 'guest';
      send(c, { t: 'joined', code }); send(r.host, { t: 'peer' }); log('room', code, 'joined');
    } else if (m.t === 'leave') leave(c);
    else if (m.t === 'ping') send(c, { t: 'pong', at: m.at });
  });
  conn.on('close', () => { nClients--; leave(c); });
});

// drop rooms nobody joined within an hour
setInterval(() => { const now = Date.now(); for (const r of rooms.values()) if (!r.guest && now - r.made > 3600e3) { rooms.delete(r.code); } }, 60e3);

http.listen(PORT, () => log(`DEPLOY! server on http://localhost:${PORT}/  (ws path /ws)`));
