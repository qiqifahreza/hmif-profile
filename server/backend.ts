import { createClient } from '@supabase/supabase-js';
import { valid } from './session.js';

export function backend() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.ADMIN_SECRET_TOKEN || "";
  if (!url || !key || !secret) throw new Error('Missing server configuration');
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  async function account() {
    const { data, error } = await db.from('admin_creds').select('username,password').eq('id', 1).single();
    if (error) throw error;
    return data;
  }
  async function authorized(header?: string) {
    if (!header?.startsWith('Bearer ')) return false;
    const user = await account();
    return valid(header, secret, user.password) ? user.username : false;
  }
  return { db, secret, account, authorized };
}
