"use client";

import { ScrollScene } from "@/components/motion/ScrollScene";

const PHOTO_COUNT = 24;
const MOBILE_COUNT = 14;
const PHOTOS = Array.from({ length: PHOTO_COUNT }, (_, i) => `/album/kavia-${String(i + 1).padStart(2, "0")}.jpg`);

/** PRNG kecil supaya posisi foto sama di server dan klien. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Spot = { x: number; y: number; w: number; rot: number };

/** Posisi tersebar yang menghindari kartu tengah (x 32..68%, y 30..70%). */
const SPOTS: Spot[] = (() => {
  const rand = seeded(7);
  const out: Spot[] = [];
  let guard = 0;
  while (out.length < PHOTO_COUNT && guard++ < 4000) {
    const x = 4 + rand() * 82;
    const y = 6 + rand() * 78;
    const inCenter = x > 26 && x < 66 && y > 24 && y < 70;
    const crowded = out.some((p) => Math.abs(p.x - x) < 11 && Math.abs(p.y - y) < 13);
    if (inCenter || crowded) continue;
    out.push({ x, y, w: 9 + rand() * 6, rot: (rand() - 0.5) * 16 });
  }
  return out;
})();

/**
 * Dinding album: saat di-scroll, foto studio partner bermunculan dari kedalaman satu per satu,
 * lalu di akhir bagian terbang ke arah layar dan hilang. Reduced-motion: grid diam.
 */
export function AlbumWall() {
  return (
    <section id="album" aria-labelledby="album-title" className="relative">
      {/* Versi bergerak */}
      <ScrollScene
        className="hidden motion-safe:block"
        setup={({ root, isMobile, gsap }) => {
          const section = root.querySelector<HTMLElement>("[data-wall]");
          const photos = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-photo]"));
          const card = root.querySelector<HTMLElement>("[data-card]");
          if (!section || !card) return;
          const list = isMobile ? photos.slice(0, MOBILE_COUNT) : photos;

          const tl = gsap.timeline({
            scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.6 },
          });
          list.forEach((el, i) => {
            const at = (i / list.length) * 0.66;
            tl.fromTo(
              el,
              { opacity: 0, z: -900, rotateX: 18, rotateY: i % 2 ? -22 : 22 },
              { opacity: 1, z: 0, rotateX: 0, rotateY: 0, duration: 0.12, ease: "power2.out" },
              at,
            );
          });
          tl.to(list, { z: 700, opacity: 0, duration: 0.14, stagger: 0.004, ease: "power1.in" }, 0.76);
          tl.to(card, { opacity: 0, y: -20, duration: 0.08 }, 0.9);
        }}
      >
        <div data-wall className="relative h-[300vh] sm:h-[360vh]">
          <div className="sticky top-0 h-svh overflow-hidden [perspective:1100px]">
            {PHOTOS.map((src, i) => {
              const s = SPOTS[i];
              if (!s) return null;
              return (
                <div
                  key={src}
                  data-photo
                  className={`print absolute aspect-[4/5] will-change-transform ${i >= MOBILE_COUNT ? "hidden sm:block" : ""}`}
                  style={{ left: `${s.x}%`, top: `${s.y}%`, width: `max(${s.w}vw, 76px)`, rotate: `${s.rot}deg` }}
                >
                  <img src={src} alt="" width={240} height={300} loading="lazy" className="size-full object-cover" />
                </div>
              );
            })}
            <div className="absolute inset-0 grid place-items-center px-5">
              <div data-card className="glass max-w-md rounded-card p-6 text-center shadow-[0_20px_50px_-24px_rgb(10_14_40/0.5)] sm:p-8">
                <h2 id="album-title" className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Banyak momen. Satu tempat booking.
                </h2>
                <p className="mt-3 text-sm text-muted sm:text-base">
                  Klien melihat hasil foto asli studio sebelum memilih jadwal. Foto: Kaviagraduation, dipakai dengan izin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </ScrollScene>

      {/* Versi diam untuk prefers-reduced-motion */}
      <div className="hidden py-20 motion-reduce:block">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-ink">Banyak momen. Satu tempat booking.</h2>
          <p className="mt-2 text-muted">Klien melihat hasil foto asli studio sebelum memilih jadwal. Foto: Kaviagraduation, dipakai dengan izin.</p>
          <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {PHOTOS.slice(0, 12).map((src) => (
              <div key={src} className="print aspect-[4/5]">
                <img src={src} alt="" width={240} height={300} loading="lazy" className="size-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
