export function siteOrigin() {
  const url = new URL(process.env.VITE_SITE_URL || 'https://hmif-profile.vercel.app');
  if (url.protocol !== 'https:') throw new Error('VITE_SITE_URL must use HTTPS');
  return url.origin;
}

export function sitemapPaths(divisions: { slug: string; programs: unknown[] }[]) {
  const paths = ['/', '/tentang', '/proker', '/dokumentasi', '/pengumuman', '/kompetisi', '/blog'];
  for (const { slug, programs } of divisions) {
    if (!/^[a-z0-9-]+$/.test(slug)) continue;
    paths.push('/divisi/' + slug);
    programs.forEach((_, i) => paths.push('/proker/' + slug + '/' + i));
  }
  return paths;
}
