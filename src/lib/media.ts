import type { DivisionDetail, SiteSettings } from '../types/index.js';

type Upload = (source: string) => Promise<string>;

export async function prepareSettings(source: Partial<SiteSettings>, upload: Upload) {
  const settings = structuredClone(source);
  if (settings.logo_url) settings.logo_url = await upload(settings.logo_url);
  for (const item of settings.hero_gallery ?? []) item.image = await upload(item.image);
  return settings;
}

export async function prepareDivision(source: DivisionDetail, upload: Upload) {
  const division = structuredClone(source);
  for (const person of [division.leader, division.coLeader, ...division.members]) {
    if (person?.imageUrl) person.imageUrl = await upload(person.imageUrl);
  }
  for (const program of division.programs) {
    const photos = program.documentation?.photoUrls;
    if (!photos) continue;
    for (let i = 0; i < photos.length; i++) photos[i] = await upload(photos[i]);
  }
  return division;
}
