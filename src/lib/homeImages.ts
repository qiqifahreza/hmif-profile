// A CMS upload changes the source URL. Always use the new file immediately.
export function preview(name: 'hero' | 'logo', source: string) {
  const tag = document.querySelector<HTMLMetaElement>(`meta[name="hmif-${name}"]`);
  return tag && tag.dataset.source === source ? tag.content : source;
}
