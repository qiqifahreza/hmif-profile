type Content = { blogs: unknown[]; announcements: unknown[] };
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { hashPassword } from '../server/session.ts';

test('API lokal membedakan pengunjung dan admin tanpa koneksi Supabase', async (t) => {
  process.env.SUPABASE_URL = 'https://example.invalid';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-only';
  process.env.ADMIN_SECRET_TOKEN = 'test-only';
  let account = { username: 'admin', password: await hashPassword('test-password') };
  const writes: string[] = [];
  const send = globalThis.fetch;
  let fail = false;
  t.mock.method(globalThis, 'fetch', async (input: string | URL | Request, options?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input);
    assert.equal(url.hostname, 'example.invalid');
    const table = url.pathname.split('/').pop();
    const method = options?.method ?? 'GET';
    if (method !== 'GET') {
      writes.push(method + ' ' + table);
      if (table === 'admin_creds') account = JSON.parse(String(options?.body));
      return Response.json({ id: 1 });
    }
    if (table === 'admin_creds') return Response.json(account);
    if (table === 'site_settings') return Response.json({ id: 1 });
    if (table === 'blogs' || table === 'announcements') {
      if (fail) return Response.json({ message: 'internal details' }, { status: 400 });
      return Response.json(url.searchParams.get('is_published') === 'eq.true' ? [] : [{ title: 'Draft' }]);
    }
    return Response.json([]);
  });
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
  t.after(async () => { await server.close(); });
  await server.listen();
  const base = server.resolvedUrls!.local[0] + 'api/';
  const guest = await send(base + 'data');
  assert.equal(guest.status, 200);
  const data = await guest.json() as Content;
  assert.deepEqual(data.announcements, []);
  assert.deepEqual(data.blogs, []);
  assert.equal((await send(base + 'data', { method: 'POST' })).status, 403);
  const login = await send(base + 'auth', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-HMIF-Client': 'web' },
    body: JSON.stringify({ action: 'login', username: 'admin', password: 'test-password' }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')!;
  assert.match(cookie, /HttpOnly; SameSite=Strict/);
  assert.deepEqual(await login.json(), { success: true, username: 'admin' });
  const headers = { Cookie: cookie.split(';')[0], 'X-HMIF-Client': 'web', 'Content-Type': 'application/json' };
  const auth = (action: string) => send(base + 'auth', {
    method: 'POST', headers, body: JSON.stringify({ action }),
  });
  assert.deepEqual(await (await auth('session')).json(), { username: 'admin' });
  assert.equal((await send(base + 'data', { headers: { 'X-HMIF-Admin': '1' } })).status, 403);
  assert.equal((await send(base + 'data', { method: 'POST', headers: { Cookie: headers.Cookie } })).status, 403);
  const publicView = await send(base + 'data', { headers });
  assert.deepEqual((await publicView.json() as Content).blogs, []);
  const admin = await send(base + 'data', { headers: { ...headers, 'X-HMIF-Admin': '1' } });
  const privateData = await admin.json() as Content;
  assert.equal(privateData.blogs.length, 1);
  assert.equal(privateData.announcements.length, 1);
  const mutate = (type: string, payload: object) => send(base + 'data', {
    method: 'POST', headers, body: JSON.stringify({ type, payload }),
  });
  assert.equal((await mutate('update-settings', { org_name: 'Test' })).status, 200);
  assert.equal((await mutate('update-division', {
    slug: 'test', data: { name: 'Test', leader: { name: 'A' }, members: [], programs: [] },
  })).status, 200);
  assert.deepEqual(writes, ['PATCH site_settings', 'PATCH divisions']);
  assert.equal((await mutate('upload-image', { image: 'invalid' })).status, 400);
  for (const kind of ['announcement', 'competition', 'blog']) {
    assert.equal((await mutate('save-' + kind, { title: 'Test' })).status, 200);
    assert.equal((await mutate('save-' + kind, { id: '1', title: 'Edit' })).status, 200);
    assert.equal((await mutate('delete-' + kind, {})).status, 400);
    assert.equal((await mutate('delete-' + kind, { id: '1' })).status, 200);
    assert.deepEqual(writes.slice(-3), ['POST', 'PATCH', 'DELETE'].map(method => method + ' ' + kind + 's'));
  }
  const changed = await send(base + 'auth', {
    method: 'POST', headers, body: JSON.stringify({
      action: 'change-credentials', newUsername: 'editor', newPassword: 'example-new-password',
    }),
  });
  assert.equal(changed.status, 200);
  assert.deepEqual(await (await auth('session')).json(), { username: null });
  headers.Cookie = changed.headers.get('set-cookie')!.split(';')[0];
  assert.deepEqual(await (await auth('session')).json(), { username: 'editor' });
  assert.match((await auth('logout')).headers.get('set-cookie')!, /Max-Age=0/);
  fail = true;
  const failure = await send(base + 'data');
  assert.equal(failure.status, 500);
  assert.doesNotMatch(await failure.text(), /internal details/);
});
