import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';

const pages: Record<string, [string, string]> = {
  '/': ['HMIF UISI', 'Profil Himpunan Mahasiswa Informatika UISI, kepengurusan, program kerja, dokumentasi dan informasi kegiatan mahasiswa.'],
  '/tentang': ['Tentang HMIF', 'Kenali visi, misi dan struktur organisasi Himpunan Mahasiswa Informatika UISI.'],
  '/proker': ['Program Kerja', 'Jadwal dan status pelaksanaan program kerja setiap divisi HMIF UISI.'],
  '/dokumentasi': ['Dokumentasi', 'Galeri foto dan rangkuman kegiatan Himpunan Mahasiswa Informatika UISI.'],
  '/pengumuman': ['Pengumuman', 'Informasi resmi dan pendaftaran kegiatan mahasiswa Informatika UISI.'],
  '/kompetisi': ['Kompetisi', 'Informasi kompetisi, jadwal dan tautan pendaftaran untuk mahasiswa Informatika UISI.'],
  '/blog': ['Blog', 'Artikel edukasi dan wawasan teknologi dari mahasiswa Informatika UISI.'],
};

export function PageMeta() {
  const { pathname } = useLocation();
  const { divisions, settings, isLoading } = useData();
  useEffect(() => {
    const path = pathname.replace(/\/$/, '') || '/';
    const [, kind, slug, index] = path.split('/');
    const div = divisions.find(d => d.slug === slug);
    const program = kind === 'proker' ? div?.programs[Number(index)] : undefined;
    const detail = kind === 'divisi' ? div : program;
    const name = pages[path]?.[0] || program?.title || div?.name || 'HMIF UISI';
    const title = path === '/' ? name + ' - ' + settings.cabinet_name : name + ' | HMIF UISI';
    const description = pages[path]?.[1] || program?.description || div?.about || pages['/'][1];
    document.title = title;
    const meta = (attr: string, key: string, value: string) => {
      const tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`) || document.createElement('meta');
      tag.setAttribute(attr, key);
      tag.content = value;
      if (!tag.isConnected) document.head.append(tag);
    };
    const url = new URL(path, import.meta.env.VITE_SITE_URL || location.origin).href;
    meta('name', 'description', description.slice(0, 170));
    meta('name', 'robots', !isLoading && !pages[path] && !detail ? 'noindex' : 'index,follow');
    meta('property', 'og:title', title);
    meta('property', 'og:description', description.slice(0, 170));
    meta('property', 'og:url', url);
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel=canonical]') || document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = url;
    if (!canonical.isConnected) document.head.append(canonical);
    return () => { canonical.remove(); };
  }, [pathname, divisions, settings.cabinet_name, isLoading]);
  return null;
}
