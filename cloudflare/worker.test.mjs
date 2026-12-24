import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Response, Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { hashPassword, matches } from '../server/session.ts';

test('Pages Worker uses the existing Node account format, scoped cookies and private API', async t => {
  const origin = 'https://portal.example';
  let account = { username: 'qa', password: await hashPassword('dummy-password') };
  const config = JSON.parse(readFileSync('../wrangler.jsonc', 'utf8'));
  const writes = [];
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: true, scriptPath: 'output/_worker.js',
    compatibilityDate: config.compatibility_date,
    compatibilityFlags: config.compatibility_flags,
    bindings: { SUPABASE_URL: 'https://mock.invalid', SUPABASE_SERVICE_ROLE_KEY: 'dummy-key',
      ADMIN_SECRET_TOKEN: 'test-only', VITE_SITE_URL: origin },
    outboundService: async req => {
      const url = new URL(req.url);
      assert.equal(url.host, 'mock.invalid');
      const table = url.pathname.split('/').pop();
      if (req.method !== 'GET') {
        writes.push(url.pathname);
        if (table === 'admin_creds') account = await req.json();
        else await req.arrayBuffer();
        return Response.json({ id: 1, Key: 'test' });
      }
      if (table === 'admin_creds') return Response.json(account);
      if (table === 'site_settings') return Response.json({ id: 1 });
      if (table === 'divisions') return Response.json([{slug:'psdm',programs:[{}]}]);
      if (table === 'blogs' && !url.searchParams.has('is_published')) return Response.json([{title:'Draft'}]);
      return Response.json([]);
    },
  }));
  t.after(() => mf.dispose());
  await mf.ready;
  // Drain each response even for status-only assertions before reusing the connection.
  const send = async (path, init) => {
    const response = await mf.dispatchFetch(origin + path, init);
    return new Response(await response.arrayBuffer(), {
      status: response.status, headers: response.headers,
    });
  };
  const get = (path, headers) => send(path, { headers });
  const post = (path, body, cookie = '', source = origin) => send(path, {
    method: 'POST', headers: { cookie, origin: source, 'Content-Type':'application/json','X-HMIF-Client':'web' },
    body: JSON.stringify(body),
  });
  const content = await get('/api/data');
  assert.equal(content.status, 200);
  assert.deepEqual((await content.json()).blogs, []);
  assert.equal((await post('/api/data', {})).status, 403);
  assert.equal((await post('/api/auth', {}, '', 'https://other.example')).status, 403);
  assert.equal((await get('/api/unknown')).status, 404);
  assert.match(await (await get('/robots.txt')).text(), /portal\.example\/sitemap.xml/);
  assert.match(await (await get('/sitemap.xml')).text(), /portal\.example\/proker\/psdm\/0/);
  const login = await post('/api/auth', {action:'login', username:'qa',password:'dummy-password'});
  assert.equal(login.status, 200);
  assert.equal((await post('/api/auth', {action:'login',username:'qa',password:'wrong'})).status,401);
  const raw = login.headers.get('set-cookie');
  for (const flag of ['Secure','HttpOnly','SameSite=Strict','Path=/api']) assert.ok(raw.includes(flag));
  const cookie = raw.split(';')[0];
  const session = () => post('/api/auth',{action:'session'},cookie);
  assert.equal((await (await session()).json()).username, 'qa');
  const admin = await get('/api/data', { cookie, 'X-HMIF-Admin': '1' });
  assert.equal((await admin.json()).blogs[0].title, 'Draft');
  assert.match(admin.headers.get('cache-control'), /no-store/);
  const save = (type,payload) => post('/api/data',{type,payload},cookie);
  const records = ['announcement', 'blog', 'competition'];
  for (const kind of records) {
    assert.equal((await save('save-' + kind, { title:'Test', is_published:false })).status,200);
    assert.equal((await save('save-' + kind, { id:1, title:'Updated' })).status,200);
    assert.equal((await save('delete-' + kind, { id:1 })).status,200);
  }
  assert.equal((await save('update-settings',{cabinet_name:'QA'})).status,200);
  assert.equal((await save('update-division',{slug:'psdm',data:{
    name:'PSDM',shortName:'PSDM',leader:{name:'Tester'},members:[{name:'QA'}],
    programs:[{title:'Sample',documentation:{photoUrls:[]}}],
  }})).status,200);
  assert.equal((await save('upload-image',{image:'data:image/png;base64,YWJj'})).status,400);
  const image = 'data:image/png;base64,' + readFileSync('../src/assets/logo.png').toString('base64');
  const upload = await save('upload-image',{image});
  assert.equal(upload.status,200);
  assert.match((await upload.json()).url, /^https:\/\/mock\.invalid\/storage\/v1\/object\/public\/hmif-public-media\/images\/[a-f0-9]{64}\.png$/);
  const tooLarge = 'data:image/png;base64,' + 'A'.repeat(4 * 1024 * 1024 + 100);
  assert.equal((await save('upload-image',{image:tooLarge})).status,400);
  const logout = await post('/api/auth',{action:'logout'},cookie);
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
  const change = await post('/api/auth',{action:'change-credentials',newUsername:'qa',newPassword:'new-password-test'},cookie);
  assert.equal(change.status,200);
  assert.ok(await matches('new-password-test',account.password));
  assert.equal((await (await session()).json()).username,null);
  assert.equal(writes.length,13);
});
