import type { VercelRequest, VercelResponse } from '@vercel/node';
import { siteOrigin } from '../server/site.js';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\nDisallow: /api/auth\nSitemap: ${siteOrigin()}/sitemap.xml\n`);
}
