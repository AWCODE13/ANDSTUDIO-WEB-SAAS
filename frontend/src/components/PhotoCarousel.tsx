"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { fallbackTo } from "@/lib/placeholder";

/** fallback: foto cadangan kalau src gagal dimuat. */
export type CarouselImage = { src: string; alt: string; fallback?: string };

/**
 * Carousel foto 3D: foto tengah besar, foto samping mundur dan miring.
 * Geser jari, panah, tombol titik, dan tombol panah keyboard. Tanpa autoplay.
 * Ketuk foto tengah untuk memperbesar (dialog dengan fokus terkunci).
 */
export function PhotoCarousel({
  images,
  className,
  label = "Foto",
  priority = false,
}: {
  images: CarouselImage[];
  className?: string;
  label?: string;
  priority?: boolean;
}) {
  const count = images.length;
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const startX = useRef<number | null>(null);

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  if (count === 0) return null;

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

  const onPointerDown = (e: PointerEvent) => {
    startX.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className={cn("relative", className)}>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${label}, ${index + 1} dari ${count}`}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (startX.current = null)}
        className="relative h-[280px] touch-pan-y overflow-hidden rounded-card sm:h-[340px] [perspective:1000px]"
      >
        {images.map((img, i) => {
          let off = i - index;
          if (off > count / 2) off -= count;
          if (off < -count / 2) off += count;
          const abs = Math.abs(off);
          const hidden = abs > 1;
          return (
            <button
              key={img.src + i}
              type="button"
              tabIndex={off === 0 ? 0 : -1}
              aria-hidden={off !== 0}
              aria-label={off === 0 ? `Perbesar: ${img.alt}` : undefined}
              onClick={() => (off === 0 ? setZoom(true) : go(off))}
              className="print absolute left-1/2 top-1/2 h-[86%] w-[62%] max-w-[360px] transition-[transform,opacity] duration-500 ease-out-soft motion-reduce:transition-none sm:w-[46%]"
              style={{
                transform: `translate(-50%, -50%) translateX(${off * 58}%) translateZ(${-abs * 150}px) rotateY(${-off * 26}deg)`,
                opacity: hidden ? 0 : abs === 1 ? 0.7 : 1,
                zIndex: 10 - abs,
                pointerEvents: hidden ? "none" : undefined,
              }}
            >
              <img
                src={img.src}
                alt={off === 0 ? img.alt : ""}
                width={720}
                height={900}
                draggable={false}
                loading={priority && i === 0 ? "eager" : "lazy"}
                fetchPriority={priority && i === 0 ? "high" : undefined}
                onError={img.fallback ? fallbackTo(img.fallback) : undefined}
                className="size-full object-cover"
              />
            </button>
          );
        })}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Foto sebelumnya"
              className="absolute left-2 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink hover:bg-surface-2"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Foto berikutnya"
              className="absolute right-2 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink hover:bg-surface-2"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-2 flex justify-center">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Lihat foto ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className="grid size-6 place-items-center"
            >
              <span
                aria-hidden
                className={cn(
                  "block h-1.5 rounded-full transition-[width,background-color] duration-300",
                  i === index ? "w-5 bg-accent" : "w-1.5 bg-line-strong",
                )}
              />
            </button>
          ))}
        </div>
      )}

      {zoom && <ZoomDialog image={images[index]} onClose={() => setZoom(false)} onPrev={() => go(-1)} onNext={() => go(1)} multiple={count > 1} />}
    </div>
  );
}

function ZoomDialog({
  image,
  onClose,
  onPrev,
  onNext,
  multiple,
}: {
  image: CarouselImage;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  multiple: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, []);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight" && multiple) onNext();
    else if (e.key === "ArrowLeft" && multiple) onPrev();
    else if (e.key === "Tab") {
      const items = ref.current?.querySelectorAll<HTMLElement>("button");
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      onKeyDown={onKey}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup foto"
        className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
      >
        <X className="size-5" aria-hidden />
      </button>
      {multiple && (
        <button
          type="button"
          onClick={onPrev}
          aria-label="Foto sebelumnya"
          className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
      )}
      <img src={image.src} alt={image.alt} onError={image.fallback ? fallbackTo(image.fallback) : undefined} className="max-h-[86vh] max-w-full rounded object-contain" />
      {multiple && (
        <button
          type="button"
          onClick={onNext}
          aria-label="Foto berikutnya"
          className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      )}
    </div>
  );
}
