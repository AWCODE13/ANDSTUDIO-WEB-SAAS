"use client";

import { motion, useReducedMotion } from "motion/react";
import { ScrollScene } from "@/components/motion/ScrollScene";

const PRINTS = [
  { src: "/album/kavia-03.jpg", box: "left-[4%] top-[12%] w-[44%]", rot: -8, depth: 0.6 },
  { src: "/album/kavia-07.jpg", box: "right-[2%] top-[2%] w-[46%]", rot: 6, depth: 1 },
  { src: "/album/kavia-12.jpg", box: "left-[26%] top-[30%] z-10 w-[50%]", rot: -1, depth: 0.3 },
];
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Tiga foto cetak di hero.
 * Motion: foto "dijatuhkan" satu per satu saat halaman dibuka (elemen dalam).
 * GSAP: saat di-scroll, tiap foto bergeser dengan kecepatan berbeda sehingga terasa berlapis (pembungkus luar).
 */
export function HeroPrints() {
  const reduce = useReducedMotion();
  return (
    <ScrollScene
      className="relative mx-auto h-[340px] w-full max-w-[460px] sm:h-[420px]"
      setup={({ root, gsap, isMobile }) => {
        const layers = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-depth]"));
        layers.forEach((el) => {
          const d = Number(el.dataset.depth);
          gsap.to(el, {
            y: -(isMobile ? 50 : 110) * d,
            rotate: d * 3,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top 60%", end: "bottom top", scrub: 0.8 },
          });
        });
        const note = root.querySelector<HTMLElement>("[data-note]");
        if (note) gsap.to(note, { y: 30, ease: "none", scrollTrigger: { trigger: root, start: "top 60%", end: "bottom top", scrub: 0.8 } });
      }}
    >
      <div aria-hidden className="absolute inset-0">
        {PRINTS.map((p, i) => (
          <div key={p.src} data-depth={p.depth} className={`absolute ${p.box}`}>
            <motion.div
              className="print"
              initial={reduce ? false : { opacity: 0, y: -40, rotate: 0, scale: 1.06 }}
              animate={{ opacity: 1, y: 0, rotate: p.rot, scale: 1 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.15 }}
            >
              <img
                src={p.src}
                alt=""
                width={320}
                height={400}
                fetchPriority={i === 2 ? "high" : undefined}
                className="aspect-[4/5] w-full object-cover"
              />
            </motion.div>
          </div>
        ))}
        <div data-note className="absolute bottom-[2%] left-0 z-20">
          <motion.div
            initial={reduce ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.9 }}
            className="rounded-[12px] border border-line bg-surface px-4 py-3 shadow-[0_12px_30px_-16px_rgb(10_14_40/0.5)]"
          >
            <p className="text-xs font-semibold text-success">Booking baru</p>
            <p className="text-sm font-bold text-ink">Graduation Basic</p>
            <p className="text-xs text-muted">Contoh notifikasi di dashboard</p>
          </motion.div>
        </div>
      </div>
    </ScrollScene>
  );
}
