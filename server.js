// MILO site worker: serves the static app and a small encrypted sync store.
// The store only ever holds locked text (AES-GCM made in the browser).
const MAX_BLOB = 400000;
let schemaReady = false;

const json = (status, obj) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});

async function ensureSchema(env) {
  if (schemaReady) return;
  await env.SYNC_DB.prepare(
    'CREATE TABLE IF NOT EXISTS milo_sync (code TEXT PRIMARY KEY, blob TEXT NOT NULL, updated_at INTEGER NOT NULL)'
  ).run();
  schemaReady = true;
}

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
      let body;
      try { body = await request.json(); } catch (e) { return json(400, { error: 'bad json' }); }
      const blob = body && typeof body.blob === 'string' ? body.blob : '';
      const at = body && Number.isFinite(+body.updated_at) ? Math.floor(+body.updated_at) : 0;
      if (!/^m1:[A-Za-z0-9_-]{16,}$/.test(blob) || blob.length > MAX_BLOB) return json(400, { error: 'bad blob' });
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
    return env.ASSETS.fetch(request);
  }
};
