"use client";

import { useRef, useState } from "react";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/components/ui/cn";
import { PhoneMockup } from "./PhoneMockup";
import type { Step } from "./steps";

/**
 * Desktop: bagian ini di-pin selama scroll, langkah aktif berganti dan layar HP ikut berganti
 * sambil HP berputar pelan di sumbu Y. Langkah juga bisa diklik (berguna saat reduced-motion).
 * Mobile: tumpukan langkah biasa, tiap langkah dengan HP kecil, muncul dengan Reveal.
 */
export function HowItWorksStepper({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const triggerRef = useRef<ScrollTriggerType | null>(null);
  const n = steps.length;

  const goTo = (i: number) => {
    const st = triggerRef.current;
    if (st) {
      // Saat ter-pin, posisi scroll yang menentukan langkah aktif.
      const target = st.start + ((i + 0.5) / n) * (st.end - st.start);
      window.scrollTo({ top: target, behavior: "smooth" });
    } else {
      activeRef.current = i;
      setActive(i);
    }
  };

  return (
    <>
      {/* Desktop */}
      <ScrollScene
        className="hidden md:block"
        setup={({ root, isMobile, gsap, ScrollTrigger }) => {
          if (isMobile) return;
          const pin = root.querySelector<HTMLElement>("[data-stepper-pin]");
          const phone = root.querySelector<HTMLElement>("[data-stepper-phone]");
          if (!pin || !phone) return;

          gsap.fromTo(
            phone,
            { rotateY: -16, rotateX: 6 },
            {
              rotateY: 16,
              rotateX: 0,
              ease: "none",
              scrollTrigger: { trigger: pin, start: "top top", end: `+=${n * 70}%`, scrub: true },
            },
          );

          triggerRef.current = ScrollTrigger.create({
            trigger: pin,
            start: "top top",
            end: `+=${n * 70}%`,
            pin: true,
            onUpdate: (self) => {
              const idx = Math.min(n - 1, Math.floor(self.progress * n));
              if (idx !== activeRef.current) {
                activeRef.current = idx;
                setActive(idx);
              }
            },
          });

          return () => {
            triggerRef.current = null;
          };
        }}
      >
        <div data-stepper-pin className="flex min-h-svh items-center">
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[1fr_auto] items-center gap-16 px-8">
            <ol className="space-y-2">
              {steps.map((s, i) => (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === active ? "step" : undefined}
                    className={cn(
                      "w-full rounded-card border p-5 text-left transition-colors duration-300",
                      i === active ? "border-line-strong bg-surface" : "border-transparent hover:bg-surface/50",
                    )}
                  >
                    <span className="flex items-baseline gap-4">
                      <span className={cn("font-mono text-sm tabular-nums", i === active ? "text-accent" : "text-muted")}>
                        0{i + 1}
                      </span>
                      <span>
                        <span className={cn("block text-lg font-medium", i === active ? "text-ink" : "text-muted")}>{s.title}</span>
                        <span
                          className={cn(
                            "mt-1 block text-sm text-muted transition-opacity duration-300",
                            i === active ? "opacity-100" : "opacity-60",
                          )}
                        >
                          {s.desc}
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="[perspective:1200px]">
              <div data-stepper-phone className="[transform-style:preserve-3d]">
                <PhoneMockup screen={steps[active].screen} />
              </div>
            </div>
          </div>
        </div>
      </ScrollScene>

      {/* Mobile */}
      <ol className="space-y-10 px-5 md:hidden">
        {steps.map((s, i) => (
          <li key={s.title}>
            <Reveal className="flex flex-col items-center gap-6 text-center">
              <div>
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <h3 className="mt-1 text-lg font-medium text-ink">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.desc}</p>
              </div>
              <PhoneMockup screen={s.screen} className="w-[220px]" />
            </Reveal>
          </li>
        ))}
      </ol>
    </>
  );
}
