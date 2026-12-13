"use client";

import { useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/components/ui/cn";

export type GalleryImage = { src: string; alt: string };

/** Galeri paket: gambar utama 4:3, thumbnail, panah, dan ←/→ saat difokus. */
export function PackageGallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const count = images.length;
  const current = images[Math.min(index, count - 1)];

  if (!current) return null;

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  const onKey = (e: KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  return (
    <div className="space-y-3">
      <div
        tabIndex={0}
        onKeyDown={onKey}
        aria-roledescription="galeri"
        aria-label={`Foto ${index + 1} dari ${count}`}
        className="group relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-surface-2"
      >
        <img src={current.src} alt={current.alt} className="absolute inset-0 size-full object-cover" />
        <button
          type="button"
          onClick={() => setZoom(true)}
          aria-label="Perbesar foto"
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
        >
          <Expand className="size-4" aria-hidden />
        </button>
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white hover:bg-black/70"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white hover:bg-black/70"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Lihat foto ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity",
                i === index ? "border-accent" : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <img src={img.src} alt="" className="absolute inset-0 size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Foto diperbesar"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setZoom(false)}
          onKeyDown={(e) => e.key === "Escape" && setZoom(false)}
        >
          <button
            type="button"
            autoFocus
            onClick={() => setZoom(false)}
            aria-label="Tutup"
            className="absolute right-5 top-5 grid size-10 place-items-center rounded-full text-white/80 hover:bg-white/10"
          >
            <X className="size-6" aria-hidden />
          </button>
          <img
            src={current.src}
            alt={current.alt}
            className="max-h-[90vh] max-w-full rounded-card object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
