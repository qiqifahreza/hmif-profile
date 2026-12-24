import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sitemapPaths } from '../server/site.ts';

test('sitemap memuat divisi dan proker publik tanpa admin atau slug tidak valid', () => {
  const urls = sitemapPaths([{ slug: 'psdm', programs: [{}, {}] }, { slug: 'x&y', programs: [] }]);
  assert.deepEqual(urls.slice(7), ['/divisi/psdm', '/proker/psdm/0', '/proker/psdm/1']);
  assert.ok(!urls.some(url => url.startsWith('/admin')));
});
