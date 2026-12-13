"use client";

import { useRef, useState } from "react";
import { cx } from "./ui";

/** Image thumbnails that open full size in a dialog. */
export function Gallery({ images, className, big = false }: { images: string[]; className?: string; big?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  if (!images.length) return null;
  return (
    <>
      <div className={cx("grid gap-2", images.length > 1 ? "grid-cols-2" : "grid-cols-1", className)}>
        {images.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => { setOpen(src); ref.current?.showModal(); }}
            className="group overflow-hidden rounded-lg border border-line bg-panel"
            aria-label={`Open image ${i + 1} of ${images.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- user uploads are data URLs */}
            <img src={src} alt="" className={cx("w-full object-cover transition duration-300 group-hover:scale-[1.02]", big ? "aspect-[16/10]" : "aspect-[16/10] max-h-56")} />
          </button>
        ))}
      </div>
      <dialog
        ref={ref}
        onClick={() => ref.current?.close()}
        onClose={() => setOpen(null)}
        className="m-auto max-h-[92dvh] max-w-[min(1200px,94vw)] rounded-xl bg-transparent p-0 backdrop:bg-black/80"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- user uploads are data URLs */}
        {open && <img src={open} alt="" className="max-h-[92dvh] w-auto rounded-xl" />}
      </dialog>
    </>
  );
}

/** Small row of removable thumbnails for a composer. */
export function Attachments({ images, onRemove }: { images: string[]; onRemove: (i: number) => void }) {
  if (!images.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {images.map((src, i) => (
        <span key={i} className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- user uploads are data URLs */}
          <img src={src} alt="" className="size-16 rounded-md border border-line object-cover" />
          <button type="button" onClick={() => onRemove(i)} aria-label="Remove image" className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[11px] font-bold text-bg">×</button>
        </span>
      ))}
    </div>
  );
}

/** Paperclip button that reads picked images as data URLs. */
export function ImagePicker({ onAdd, label = "Attach images", className }: { onAdd: (urls: string[]) => void; label?: string; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={busy}
        className={cx("inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line2 px-3 text-[13px] text-mute transition hover:bg-raise hover:text-ink disabled:opacity-40", className)}
      >
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="4" width="14" height="12" rx="2" />
          <circle cx="7.5" cy="8.5" r="1.5" />
          <path d="M17 13l-4-4-6 7" />
        </svg>
        {busy ? "Adding…" : label}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])].slice(0, 4);
          e.target.value = "";
          if (!files.length) return;
          setBusy(true);
          const { imageToDataUrl } = await import("@/lib/media");
          try {
            onAdd(await Promise.all(files.map((f) => imageToDataUrl(f))));
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}
