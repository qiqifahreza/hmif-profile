import type { ApiRequest, ApiResponse } from '../server/http.js';
import { siteOrigin } from '../server/site.js';

export default function handler(_req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\nDisallow: /api/auth\nSitemap: ${siteOrigin()}/sitemap.xml\n`);
}
