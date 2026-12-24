import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function PhotoDialog({ src, onClose }: { src: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-label="Foto dokumentasi" onClose={e => {
      if (!e.currentTarget.open) onClose();
    }} onClick={e => {
      if (e.target === e.currentTarget) e.currentTarget.close();
    }} className="m-auto max-w-[92vw] rounded-2xl bg-black backdrop:bg-black/85">
      <img src={src} alt="Dokumentasi kegiatan HMIF" className="max-h-[85dvh] object-contain" />
      <button type="button" aria-label="Tutup foto" onClick={() => ref.current?.close()}
        className="absolute top-3 right-3 rounded-full bg-black/75 p-3 text-white">
        <X size={20} />
      </button>
    </dialog>
  );
}
