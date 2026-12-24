import { build } from 'esbuild';
import { cp, readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
if (process.env.CF_PAGES && !process.env.VITE_SITE_URL) {
  throw new Error('Set VITE_SITE_URL to the HTTPS origin for this Pages environment.');
}
const { headers } = JSON.parse(await readFile('../vercel.json', 'utf8'));
await rm('output', { recursive: true, force: true });
await cp('../dist', 'output', { recursive: true });
await build({
  entryPoints: ['worker.ts'], outfile: 'output/_worker.js', bundle: true,
  format: 'esm', target: 'es2022', platform: 'neutral', external: ['node:*'],
  conditions: ['workerd', 'worker', 'browser'], mainFields: ['module', 'main'],
});
const rules = headers.filter(h => !h.source.startsWith('/api')).flatMap(h => {
  const values = h.headers.map(({key,value}) => '  ' + key + ': ' + value).join('\n');
  const pattern = h.source.replace('(.*)', '*').replace(':path*', '*');
  return (pattern === '/admin/*' ? ['/admin', pattern] : [pattern]).map(p => p + '\n' + values);
});
if (process.env.CF_PAGES && process.env.CF_PAGES_BRANCH !== 'main') {
  rules[0] += '\n  X-Robots-Tag: noindex, nofollow';
}
await writeFile('output/_headers', rules.join('\n\n') + '\n');
await writeFile('output/_routes.json', JSON.stringify({
  version: 1, include: ['/api/*', '/robots.txt', '/sitemap.xml'], exclude: [],
}));
