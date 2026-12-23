// One-time migration of the HMIF public content snapshot, never admin_creds.
import { readFileSync, writeFileSync } from 'node:fs';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { bucket, limit, storeImage, imageInfo } from '../server/media.ts';

const project = 'https://ludywbzvqjhurtwnjscw.supabase.co';
ok((process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) === project);
const db = createClient(project, process.env.SUPABASE_SERVICE_ROLE_KEY);
const backup = JSON.parse(readFileSync('.env.hmif-media-backup.json'));
const planFile = '.env.hmif-media-plan.json';
const fields = {
  site_settings: ['logo_url', 'hero_gallery'],
  divisions: ['leader', 'co_leader', 'members', 'programs'],
};

async function check(url) {
  const prefix = project + '/storage/v1/object/public/' + bucket + '/';
  ok(url.startsWith(prefix));
  const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(60000) });
  ok(r.ok);
  const info = imageInfo(Buffer.from(await r.arrayBuffer()));
  ok(url === prefix + info.path && r.headers.get('content-type')?.startsWith(info.contentType));
}

async function pool(items, work) {
  let count = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (items.length) {
      const item = items.shift();
      for (let attempt = 1; ; attempt++) {
        try { await work(item); break; }
        catch (err) {
          if (attempt === 3) throw err;
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      }
      if (++count % 5 === 0) console.log('verified', count);
    }
  }));
  console.log('verified total', count);
}

async function prepare() {
  const { data, error } = await db.storage.listBuckets();
  if (error) throw error;
  const existing = data.find(b => b.name === bucket);
  if (!existing) {
    const created = await db.storage.createBucket(bucket, {
      public: true, allowedMimeTypes: ['image/jpeg', 'image/png'], fileSizeLimit: limit,
    });
    if (created.error) throw created.error;
  } else ok(existing.public);
  const plan = structuredClone(backup);
  const jobs = [];
  function queue(obj, key) {
    if (!obj?.[key]) return;
    jobs.push(async () => {
      const value = obj[key];
      let bytes;
      if (/^data:image\/(jpeg|png);base64,/.test(value)) {
        bytes = Buffer.from(value.split(',')[1], 'base64');
      } else {
        ok(new URL(value).origin === 'https://gapura.uisi.ac.id');
        const res = await fetch(value, { redirect: 'error', signal: AbortSignal.timeout(30000) });
        ok(res.ok && res.headers.get('content-type')?.startsWith('image/'));
        bytes = Buffer.from(await res.arrayBuffer());
      }
      const url = await storeImage(db, bytes);
      await check(url);
      obj[key] = url;
    });
  }
  for (const row of plan.site_settings) {
    queue(row, 'logo_url');
    for (const item of row.hero_gallery) queue(item, 'image');
  }
  for (const row of plan.divisions) {
    for (const m of [row.leader, row.co_leader, ...row.members]) queue(m, 'imageUrl');
    for (const p of row.programs) {
      const photos = p.documentation?.photoUrls ?? [];
      photos.forEach((_, i) => queue(photos, i));
    }
  }
  ok(jobs.length === 46);
  await pool(jobs, job => job());
  writeFileSync(planFile, JSON.stringify(plan), { flag: 'wx', mode: 0o600 });
}

function equal(a, b) {
  try { deepStrictEqual(a, b); return true; } catch { return false; }
}

async function apply(restore) {
  const plan = JSON.parse(readFileSync(planFile));
  const [from, to] = restore ? [plan, backup] : [backup, plan];
  for (const [table, columns] of Object.entries(fields)) {
    const key = table === 'divisions' ? 'slug' : 'id';
    for (const original of from[table]) {
      const id = original[key];
      const next = to[table].find(row => row[key] === id);
      const { data } = await db.from(table).select('*').eq(key,id).single().throwOnError();
      if (equal(data, next)) continue;
      ok(equal(data, original), 'Concurrent change: ' + table + '/' + id);
      const patch = Object.fromEntries(columns.filter(c => !equal(data[c],next[c])).map(c => [c,next[c]]));
      const result = await db.from(table).update(patch).eq(key,id).select('*').single().throwOnError();
      ok(equal(result.data, next), 'Verification failed: ' + table + '/' + id);
      console.log('verified row',table,id);
    }
  }
}

try {
  switch (process.argv[2]) {
    case 'prepare': await prepare(); break;
    case 'apply': await apply(false); break;
    case 'restore': await apply(true); break;
    default: throw Error('Choose prepare, apply or restore');
  }
} catch (e) {
  console.error(e.name, e.code, e.statusCode, String(e.message).split('https:')[0].slice(0,120),e.stack?.split('\n').find(s=>s.includes('migrate-media.mjs:')));
  process.exitCode = 1;
}
