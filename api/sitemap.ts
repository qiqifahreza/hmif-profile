import type { VercelRequest, VercelResponse } from '@vercel/node';
import { siteOrigin, sitemapPaths } from '../server/site.js';
import { backend } from '../server/backend.js';

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const { db } = backend();
    const { data } = await db.from('divisions').select('slug,programs').order('order_index').throwOnError();
    const origin = siteOrigin();
    const urls = sitemapPaths(data).map(path => `<url><loc>${origin}${path}</loc></url>`);
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=60');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('\n')}</urlset>`);
  } catch {
    res.status(503).send('Sitemap sementara tidak tersedia.');
  }
}
