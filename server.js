// MILO site worker: serves the static app, plus account sync that stores only locked text (AES-GCM made in the browser).
// The server never sees the password or the unlock key. It stores a separate password proof (hashed again) and the locked planner.
const MAX_BLOB = 400000;
const USER_RE = /^[a-z0-9_]{3,20}$/;
const VERIFIER_RE = /^[A-Za-z0-9_-]{16,128}$/;
const SESSION_DAYS = 180;
let schemaReady = false;

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

async function ensureSchema(env) {
  if (schemaReady) return;
  await env.SYNC_DB.batch([
    env.SYNC_DB.prepare(
      'CREATE TABLE IF NOT EXISTS milo_sync (code TEXT PRIMARY KEY, blob TEXT NOT NULL, updated_at INTEGER NOT NULL)'
    ),
    env.SYNC_DB.prepare(
      'CREATE TABLE IF NOT EXISTS milo_accounts (user TEXT PRIMARY KEY, verifier TEXT NOT NULL, blob TEXT, updated_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)'
    ),
    env.SYNC_DB.prepare(
      'CREATE TABLE IF NOT EXISTS milo_sessions (token TEXT PRIMARY KEY, user TEXT NOT NULL, expires_at INTEGER NOT NULL)'
    )
  ]);
  schemaReady = true;
}

async function sha256(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  let out = '';
  for (const b of new Uint8Array(d)) out += String.fromCharCode(b);
  return btoa(out);
}

function toB64u(str) {
  return str.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function makeSession(env, user) {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  let s = '';
  for (const b of raw) s += String.fromCharCode(b);
  const token = toB64u(btoa(s));
  const th = await sha256(token);
  const now = Date.now();
  await env.SYNC_DB.prepare('DELETE FROM milo_sessions WHERE expires_at < ?').bind(now).run();
  await env.SYNC_DB.prepare('INSERT INTO milo_sessions (token, user, expires_at) VALUES (?, ?, ?)')
    .bind(th, user, now + SESSION_DAYS * 864e5).run();
  return token;
}

function bearer(request) {
  const m = /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(request.headers.get('Authorization') || '');
  return m ? m[1] : '';
}

async function authUser(request, env) {
  const token = bearer(request);
  if (!token) return '';
  const th = await sha256(token);
  const row = await env.SYNC_DB.prepare('SELECT user, expires_at FROM milo_sessions WHERE token = ?').bind(th).first();
  if (!row) return '';
  if (row.expires_at < Date.now()) {
    await env.SYNC_DB.prepare('DELETE FROM milo_sessions WHERE token = ?').bind(th).run();
    return '';
  }
  return row.user;
}

async function readJson(request) {
  try { return await request.json(); } catch (e) { return null; }
}

async function handleSignup(request, env) {
  const body = await readJson(request);
  const user = String(body && body.user || '').trim().toLowerCase();
  const verifier = String(body && body.verifier || '');
  if (!USER_RE.test(user)) return json(400, { error: 'bad name' });
  if (!VERIFIER_RE.test(verifier)) return json(400, { error: 'bad verifier' });
  const vh = await sha256(verifier);
  const row = await env.SYNC_DB.prepare('SELECT user FROM milo_accounts WHERE user = ?').bind(user).first();
  if (row) return json(409, { error: 'name taken' });
  try {
    await env.SYNC_DB.prepare(
      'INSERT INTO milo_accounts (user, verifier, blob, updated_at, created_at) VALUES (?, ?, NULL, 0, ?)'
    ).bind(user, vh, Date.now()).run();
  } catch (e) {
    return json(409, { error: 'name taken' });
  }
  const token = await makeSession(env, user);
  return json(200, { ok: true, user, token });
}

async function handleSignin(request, env) {
  const body = await readJson(request);
  const user = String(body && body.user || '').trim().toLowerCase();
  const verifier = String(body && body.verifier || '');
  if (!USER_RE.test(user) || !VERIFIER_RE.test(verifier)) return json(401, { error: 'wrong' });
  const row = await env.SYNC_DB.prepare('SELECT user, verifier FROM milo_accounts WHERE user = ?').bind(user).first();
  const vh = await sha256(verifier);
  if (!row || !safeEqual(row.verifier, vh)) return json(401, { error: 'wrong' });
  const token = await makeSession(env, user);
  return json(200, { ok: true, user, token });
}

async function handleSignout(request, env) {
  const token = bearer(request);
  if (token) {
    const th = await sha256(token);
    await env.SYNC_DB.prepare('DELETE FROM milo_sessions WHERE token = ?').bind(th).run();
  }
  return json(200, { ok: true });
}

function badBlob(blob) {
  return typeof blob !== 'string' || !/^m1:[A-Za-z0-9_-]{16,}$/.test(blob) || blob.length > MAX_BLOB;
}

async function handleAccount(request, env, url) {
  if (!env.SYNC_DB) return json(503, { error: 'sync storage is not ready' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return json(403, { error: 'cross-origin request refused' });
  try {
    await ensureSchema(env);
    const sub = url.pathname.slice('/api/account'.length);
    if (sub === '/signup' && request.method === 'POST') return handleSignup(request, env);
    if (sub === '/signin' && request.method === 'POST') return handleSignin(request, env);
    if (sub === '/signout' && request.method === 'POST') return handleSignout(request, env);
    if (sub === '' && (request.method === 'GET' || request.method === 'PUT')) {
      const user = await authUser(request, env);
      if (!user) return json(401, { error: 'sign in' });
      if (request.method === 'GET') {
        const row = await env.SYNC_DB.prepare('SELECT blob, updated_at FROM milo_accounts WHERE user = ?').bind(user).first();
        if (!row) return json(401, { error: 'sign in' });
        return json(200, { user, blob: row.blob || '', updated_at: row.updated_at || 0 });
      }
      const len = +(request.headers.get('Content-Length') || 0);
      if (len > MAX_BLOB + 200) return json(413, { error: 'planner too large' });
      const body = await readJson(request);
      if (!body) return json(400, { error: 'bad json' });
      const blob = body.blob;
      const at = Number.isFinite(+body.updated_at) ? Math.floor(+body.updated_at) : 0;
      if (badBlob(blob)) return json(400, { error: 'bad blob' });
      if (at < 1600000000000 || at > 9999999999999) return json(400, { error: 'bad time' });
      await env.SYNC_DB.prepare('UPDATE milo_accounts SET blob = ?, updated_at = ? WHERE user = ?')
        .bind(blob, at, user).run();
      return json(200, { ok: true, updated_at: at });
    }
    return new Response(JSON.stringify({ error: 'not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  } catch (e) {
    return json(500, { error: 'storage error' });
  }
}

// Old code + passphrase sync. Kept so pages still cached on a device can finish syncing.
async function handleSync(request, env, url) {
  if (!env.SYNC_DB) return json(503, { error: 'sync storage is not ready' });
  const code = url.searchParams.get('code') || '';
  if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(code)) return json(400, { error: 'bad code' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return json(403, { error: 'cross-origin request refused' });
  try {
    await ensureSchema(env);
    if (request.method === 'GET') {
      const row = await env.SYNC_DB
        .prepare('SELECT blob, updated_at FROM milo_sync WHERE code = ?')
        .bind(code)
        .first();
      if (!row) return json(404, { error: 'no copy' });
      return json(200, { blob: row.blob, updated_at: row.updated_at });
    }
    if (request.method === 'PUT' || request.method === 'POST') {
      const len = +(request.headers.get('Content-Length') || 0);
      if (len > MAX_BLOB) return json(413, { error: 'planner too large' });
      const body = await readJson(request);
      if (!body) return json(400, { error: 'bad json' });
      const blob = body.blob;
      const at = Number.isFinite(+body.updated_at) ? Math.floor(+body.updated_at) : 0;
      if (badBlob(blob)) return json(400, { error: 'bad blob' });
      if (at < 1600000000000 || at > 9999999999999) return json(400, { error: 'bad time' });
      await env.SYNC_DB.prepare(
        'INSERT INTO milo_sync (code, blob, updated_at) VALUES (?, ?, ?) ' +
        'ON CONFLICT(code) DO UPDATE SET blob = excluded.blob, updated_at = excluded.updated_at'
      ).bind(code, blob, at).run();
      return json(200, { ok: true, updated_at: at });
    }
    return new Response(JSON.stringify({ error: 'method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Allow': 'GET, PUT', 'Cache-Control': 'no-store' }
    });
  } catch (e) {
    return json(500, { error: 'storage error' });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/sync') return handleSync(request, env, url);
    if (url.pathname === '/api/account' || url.pathname.startsWith('/api/account/')) return handleAccount(request, env, url);
    return env.ASSETS.fetch(request);
  }
};
