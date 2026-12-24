import { createClient } from '@supabase/supabase-js';
import { bucket, limit } from '../../server/media.ts';

const url = 'https://prsfrxwpedcbnxamhchg.supabase.co';
const key = process.env.STAGING_SUPABASE_SECRET_KEY;
if (!key || process.env.SUPABASE_URL !== url) {
  throw new Error('Requires the isolated staging URL and STAGING_SUPABASE_SECRET_KEY');
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await db.storage.listBuckets();
if (error) throw error;
if (!data.some(item => item.id === bucket)) {
  const result = await db.storage.createBucket(bucket, {
    public: true, fileSizeLimit: limit, allowedMimeTypes: ['image/png', 'image/jpeg'],
  });
  if (result.error) throw result.error;
}
const result = await db.storage.getBucket(bucket);
if (result.error) throw result.error;
const settings = result.data;
if (!settings.public || Number(settings.file_size_limit) !== limit ||
    settings.allowed_mime_types?.slice().sort().join() !== 'image/jpeg,image/png') {
  throw new Error('Review staging bucket settings manually. Existing settings were preserved.');
}
console.log('Staging media bucket verified');
