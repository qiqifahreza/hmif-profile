import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';

export const bucket = 'hmif-public-media';
export const limit = 3 * 1024 * 1024;

export function imageInfo(bytes: Buffer) {
  if (!bytes.length || bytes.length > limit) throw new Error('Ukuran gambar tidak valid');
  const png = bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  const jpeg = bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'));
  if (!png && !jpeg) throw new Error('Format gambar tidak didukung');
  const hash = createHash('sha256').update(bytes).digest('hex');
  return {
    path: 'images/' + hash + (png ? '.png' : '.jpg'),
    contentType: png ? 'image/png' : 'image/jpeg',
  };
}

export async function storeImage(db: SupabaseClient, bytes: Buffer) {
  const { path, contentType } = imageInfo(bytes);
  const storage = db.storage.from(bucket);
  const { error } = await storage.upload(path, bytes, { contentType, cacheControl: '31536000', upsert: false });
  if (error && !('statusCode' in error && String(error.statusCode) === '409')) throw error;
  return storage.getPublicUrl(path).data.publicUrl;
}

export function decodeUpload(value: unknown) {
  if (typeof value !== 'string' || value.length > 4 * limit / 3 + 32) return null;
  const match = /^data:image\/(jpeg|png);base64,([a-zA-Z0-9+/]+={0,2})$/.exec(value);
  if (!match) return null;
  const bytes = Buffer.from(match[2], 'base64');
  try {
    if (imageInfo(bytes).contentType !== 'image/' + match[1]) return null;
    return bytes;
  } catch {
    return null;
  }
}
