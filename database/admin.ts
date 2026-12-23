import { hashPassword } from '../server/session.ts';

const password = process.env.HMIF_PASSWORD;
if (!password || password.trim().length < 12 || password.length > 256) {
  throw new Error('Gunakan kata sandi 12–256 karakter');
}
const hash = await hashPassword(password);
console.log(`INSERT INTO public.admin_creds (id, username, password)
VALUES (1, 'admin', '${hash}')
ON CONFLICT (id) DO UPDATE SET password = excluded.password;`);
