import { appRequest, readSession, writeSession } from '../server/cookie.js';
import type { ApiRequest, ApiResponse } from '../server/http.js';
import { backend } from '../server/backend.js';
import { hashPassword, issue, matches } from '../server/session.js';

export default async function handler(req: ApiRequest<Record<string, unknown>>, res: ApiResponse) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Gunakan POST' });
  const { action, username, password, newUsername, newPassword } = req.body || {};
  if (req.method === 'POST' && !appRequest(req)) return res.status(403).json({ error: 'Permintaan ditolak' });
  try {
    const { db, account, secret, authorized } = backend();
    if (action === 'logout') {
      writeSession(res);
      return res.json({ success: true });
    }
    if (action === 'session') {
      const username = await authorized(readSession(req));
      if (!username && readSession(req)) writeSession(res);
      return res.json({ username: username || null });
    }
    if (action === 'login') {
      const user = await account();
      if (typeof username !== 'string' || typeof password !== 'string' || password.length > 256 ||
          username.trim() !== user.username || !await matches(password, user.password)) {
        return res.status(401).json({ error: 'Kredensial salah' });
      }
      writeSession(res, issue(secret, user.password));
      return res.json({ success: true, username: user.username });
    }
    if (action === 'change-credentials') {
      if (!await authorized(readSession(req))) return res.status(403).json({ error: 'Login ulang' });
      if (typeof newUsername !== 'string' || !newUsername.trim() || typeof newPassword !== 'string' ||
          newPassword.trim().length < 12 || newPassword.length > 256) {
        return res.status(400).json({ error: 'Isi username dan kata sandi 12–256 karakter.' });
      }
      const hash = await hashPassword(newPassword);
      await db.from('admin_creds').update({ username: newUsername.trim(), password: hash })
        .eq('id', 1).select('id').single().throwOnError();
      writeSession(res, issue(secret, hash));
      return res.json({ success: true, username: newUsername.trim() });
    }
    return res.status(400).json({ error: 'Aksi tidak dikenal' });
  } catch {
    return res.status(500).json({ error: 'Gagal memproses akun admin.' });
  }
}
