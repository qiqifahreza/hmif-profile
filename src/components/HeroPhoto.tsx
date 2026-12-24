import { preview } from '../lib/homeImages';
import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { GalleryItem } from '../types';

export function HeroPhoto({ item }: { item: GalleryItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const title = item.text || 'Foto kegiatan HMIF';
  return (
    <>
      <button type="button" aria-label={`Perbesar ${title}`} onClick={() => { setOpened(true); dialog.current?.showModal(); }}
        className="block w-full cursor-zoom-in overflow-hidden rounded-3xl shadow-xl">
        <img src={preview('hero', item.image)} width="1080" height="608" alt={title} fetchPriority="high" className="aspect-video h-auto w-full object-cover" />
      </button>
      <dialog ref={dialog} aria-label={title} onClick={e => {
        if (e.target === dialog.current) dialog.current.close();
      }} className="m-auto max-w-[92vw] rounded-2xl bg-zinc-950 text-white backdrop:bg-black/80">
        <button type="button" aria-label="Tutup foto" onClick={() => dialog.current?.close()}
          className="absolute top-3 right-3 rounded-full bg-black/70 p-2 cursor-pointer"><X /></button>
        {opened && <img src={item.image} alt={title} className="max-h-[74vh] w-full object-contain" />}
        <div className="p-5 text-center">
          <h2 className="font-bold">{title}</h2>
          {item.description && <p>{item.description}</p>}
        </div>
      </dialog>
    </>
  );
}
