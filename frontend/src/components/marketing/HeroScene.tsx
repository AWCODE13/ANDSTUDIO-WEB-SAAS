"use client";

import { CalendarDays, Check, MessageCircle } from "lucide-react";
import { ScrollScene } from "@/components/motion/ScrollScene";

/**
 * Tiga kartu produk dalam perspektif 3D.
 * Desktop: kartu mulai bertumpuk dan miring, lalu merata dan menyebar saat di-scroll (GSAP scrub).
 * Mobile / reduced-motion: kemiringan statis kecil (≤ 8°) pada wadah, tanpa ScrollTrigger.
 */
export function HeroScene() {
  return (
    <ScrollScene
      className="relative mx-auto aspect-[5/4] w-full max-w-xl overflow-clip [perspective:1200px]"
      setup={({ root, isMobile, gsap }) => {
        if (isMobile) return;
        const cards = gsap.utils.toArray<HTMLElement>("[data-hero-card]", root);
        // Posisi awal: kartu ditarik ke tengah, miring, dan bertumpuk di sumbu Z.
        const from = [
          { xPercent: 22, yPercent: 14, rotateX: 26, rotateY: -22, z: -60 },
          { xPercent: -28, yPercent: 30, rotateX: 26, rotateY: -22, z: 40 },
          { xPercent: -16, yPercent: -26, rotateX: 26, rotateY: -22, z: 120 },
        ];
        cards.forEach((card, i) => {
          gsap.fromTo(card, from[i], {
            xPercent: 0,
            yPercent: 0,
            rotateX: 0,
            rotateY: 0,
            z: 0,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "+=60%", scrub: true },
          });
        });
      }}
    >
      <div className="absolute inset-0 [transform-style:preserve-3d] max-md:[transform:rotateX(6deg)_rotateY(-6deg)]" aria-hidden>
        {/* Kartu 1: slot kalender */}
        <div data-hero-card className="absolute left-0 top-[10%] w-[58%] rounded-card border border-line bg-surface p-4 shadow-float">
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays className="size-3.5" /> Sabtu, 20 Des
          </p>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {["09:00", "10:00", "11:00", "13:00", "14:00", "15:00"].map((s, i) => (
              <span
                key={s}
                className={
                  i === 1
                    ? "rounded-lg bg-accent py-1.5 text-center text-[11px] font-medium text-accent-ink tabular-nums"
                    : i === 0 || i === 4
                      ? "rounded-lg border border-line py-1.5 text-center text-[11px] text-muted line-through tabular-nums"
                      : "rounded-lg border border-line py-1.5 text-center text-[11px] text-ink tabular-nums"
                }
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Kartu 2: struk Midtrans */}
        <div data-hero-card className="absolute right-0 top-0 w-[44%] rounded-card border border-line bg-surface p-4 shadow-float">
          <p className="text-[11px] text-muted">Midtrans · DP 30%</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-ink">Rp 75.000</p>
          <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] text-success">
            <Check className="size-3" /> Diterima
          </p>
        </div>

        {/* Kartu 3: konfirmasi WhatsApp */}
        <div data-hero-card className="absolute bottom-[6%] right-[4%] w-[60%] rounded-card border border-line bg-surface p-4 shadow-float">
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <MessageCircle className="size-3.5" /> WhatsApp
          </p>
          <p className="mt-2 rounded-2xl rounded-tl-sm bg-surface-2 px-3 py-2 text-xs leading-relaxed text-ink">
            Pembayaran DP diterima. Sampai jumpa Sabtu, 10:00 WIB.
          </p>
        </div>
      </div>
    </ScrollScene>
  );
}
