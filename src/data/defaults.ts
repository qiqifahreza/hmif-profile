import type { DivisionDetail, SiteSettings } from '../types';

const STRICT_DIVISION_ORDER = [
  'kahim-wakahim',
  'sekretaris',
  'bendahara',
  'psdm',
  'kominfo',
  'ristek',
  'kewirausahaan',
  'humas',
];

export const enforceDivisionOrder = (list: DivisionDetail[]): DivisionDetail[] => {
  const orderedList: DivisionDetail[] = [];
  STRICT_DIVISION_ORDER.forEach((slug) => {
    const found = list.find((item) => item.slug?.trim().toLowerCase() === slug);
    if (found) orderedList.push(found);
  });
  list.forEach((item) => {
    if (!STRICT_DIVISION_ORDER.includes(item.slug?.trim().toLowerCase())) {
      orderedList.push(item);
    }
  });
  return orderedList;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  org_name: 'Himpunan Mahasiswa Informatika',
  univ_name: 'Universitas Internasional Semen Indonesia',
  cabinet_name: 'KABINET SAMVAYA',
  period: '2026/2027',
  hero_title: 'Ruang Akselerasi, Inovasi & Karya Nyata Informatika',
  hero_subtitle: 'Wadah kolaborasi dan pengembangan potensi mahasiswa Informatika UISI berdaya saing global.',
  vision: 'Menjadikan HMIF UISI sebagai wadah akselerasi potensi mahasiswa informatika yang unggul, berintegritas, inklusif, dan adaptif terhadap perkembangan teknologi global.',
  mission: [
    'Membangun iklim riset, inovasi software, dan kompetisi teknologi yang berdaya saing tinggi.',
    'Menyelenggarakan pembinaan karakter, etika, dan kepemimpinan yang berkelanjutan.',
    'Memperluas jejaring strategis dengan alumni, civitas akademika, dan dunia industri IT nasional.'
  ],
  logo_url: '',
  primary_color_dark: '#3c3c44',
  secondary_color_dark: '#bebeca',
  primary_color_light: '#3c3c44',
  secondary_color_light: '#bebeca',
  hero_gallery: [],
  // Di dalam DEFAULT_SETTINGS:
  topography_color: '#bebeca',
  topography_opacity: 0.45,
};
