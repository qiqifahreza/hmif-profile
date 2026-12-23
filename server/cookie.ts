import type { VercelRequest, VercelResponse } from '@vercel/node';

const name = 'hmif_session';

export function readSession(req: VercelRequest) {
  const value = req.headers.cookie?.split(';').map(s => s.trim())
    .find(s => s.startsWith(name + '='))?.slice(name.length + 1);
  return value ? 'Bearer ' + value : undefined;
}

export function writeSession(res: VercelResponse, token = '') {
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : '';
  res.setHeader('Set-Cookie', name + '=' + token + '; Path=/api; HttpOnly; SameSite=Strict; Max-Age=' +
    (token ? 28800 : 0) + secure);
}

// Only accept JSON writes initiated by the same-origin app.
export function appRequest(req: VercelRequest) {
  return req.headers['x-hmif-client'] === 'web' &&
    (!req.headers['sec-fetch-site'] || req.headers['sec-fetch-site'] === 'same-origin') &&
    req.headers['content-type']?.split(';')[0] === 'application/json';
}
