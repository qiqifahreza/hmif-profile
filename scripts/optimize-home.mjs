// Optional public image derivatives. No database credentials or mutations.
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

import { siteOrigin } from '../server/site.ts';
const media = /^https:\/\/ludywbzvqjhurtwnjscw\.supabase\.co\/storage\/v1\/object\/public\/hmif-public-media\/images\/[a-f0-9]{64}\.(jpg|png)$/;
async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000), redirect: 'error' });
  if (!res.ok) throw new Error('Media unavailable');
  return res;
}
async function optimize(name, url, width) {
  if (!media.test(url)) return '';
  const input = Buffer.from(await (await get(url)).arrayBuffer());
  const output = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  if (output.length >= input.length) return '';
  const hash = createHash('sha256').update(output).digest('hex').slice(0, 16);
  const path = '/assets/' + name + '-' + hash + '.webp';
  await writeFile('dist' + path, output);
  console.log(name, input.length, '->', output.length);
  return `<meta name="hmif-${name}" content="${path}" data-source="${url}">`;
}

if (process.env.VERCEL || (process.env.CF_PAGES && process.env.VITE_SITE_URL) || process.env.OPTIMIZE_HOME === '1') {
  try {
    const { settings } = await (await get(siteOrigin() + '/api/data')).json();
    const gallery = settings.hero_gallery;
    const tags = await Promise.all([
      optimize('logo', settings.logo_url, 96),
      optimize('hero', gallery?.length === 1 && gallery[0].image, 1080),
    ]);
    const html = await readFile('dist/index.html', 'utf8');
    await writeFile('dist/index.html', html.replace('</head>', tags.join('\n') + '\n</head>'));
  } catch {
    console.warn('Using original CMS images for this build.');
  }
}
