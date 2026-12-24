import auth from '../api/auth.js';
import data from '../api/data.js';
import robots from '../api/robots.js';
import sitemap from '../api/sitemap.js';
import type { ApiResponse } from '../server/http.js';
import config from '../vercel.json' with { type: 'json' };

const routes = new Map<string, typeof auth | typeof data | typeof robots | typeof sitemap>([
  ['/api/auth', auth], ['/api/data', data],
  ['/robots.txt', robots], ['/sitemap.xml', sitemap],
  ['/api/robots', robots], ['/api/sitemap', sitemap],
] as const);
const maxBody = 5 * 1024 * 1024;

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return {};
  const decoder = new TextDecoder();
  let size = 0, text = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBody) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
  const obj = JSON.parse(text + decoder.decode());
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new SyntaxError();
  return obj;
}

export default {
  async fetch(request: Request, env: { ASSETS: { fetch(request: Request): Promise<Response> } }) {
    const url = new URL(request.url);
    const path = url.pathname;
    const handler = routes.get(path);
    if (!handler && !path.startsWith('/api/')) return env.ASSETS.fetch(request);

    const headers = new Headers({ 'Cache-Control': 'private, no-store' });
    for (const { key, value } of config.headers[0].headers) headers.set(key, value);
    if (path.startsWith('/api/') || url.hostname.endsWith('.pages.dev')) headers.set('X-Robots-Tag', 'noindex');
    const fail = (status: number, error: string) => Response.json({ error }, { status, headers });
    if (!handler) return fail(404, 'API tidak ditemukan');
    const method = request.method;
    if (!['GET', 'HEAD', 'POST'].includes(method) || (method === 'POST' && handler !== auth && handler !== data)) {
      return fail(405, 'Metode tidak didukung');
    }
    let body;
    if (method === 'POST') {
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) return fail(403, 'Permintaan ditolak');
      if (Number(request.headers.get('Content-Length')) > maxBody) return fail(413, 'Data terlalu besar');
      try { body = await readBody(request); }
      catch (error) { return fail(error instanceof RangeError ? 413 : 400, 'Data tidak valid'); }
    }
    let status = 200, output = '';
    const res: ApiResponse = {
      status(code) { status = code; return this; },
      setHeader(key, value) {
        let text = String(value);
        if (key.toLowerCase() === 'set-cookie' && !/; secure/i.test(text)) text += '; Secure';
        headers.set(key, text);
        return this;
      },
      json(value) {
        headers.set('Content-Type', 'application/json; charset=utf-8');
        output = JSON.stringify(value);
      },
      send(value) { output = value; },
    };
    await handler({ method: method === 'HEAD' ? 'GET' : method, headers: Object.fromEntries(request.headers), body }, res);
    return new Response(method === 'HEAD' ? null : output, { status, headers });
  },
};
