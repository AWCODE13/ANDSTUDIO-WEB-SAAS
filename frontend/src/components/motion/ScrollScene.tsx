"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export type ScrollSceneContext = {
  root: HTMLElement;
  isMobile: boolean;
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
};

/**
 * Wadah untuk animasi GSAP + ScrollTrigger.
 * - Tidak menjalankan setup saat prefers-reduced-motion.
 * - Membangun ulang saat breakpoint 768px terlewati (gsap.matchMedia).
 * - Semua tween/trigger dibersihkan otomatis saat unmount (useGSAP).
 */
export function ScrollScene({
  className,
  children,
  setup,
}: {
  className?: string;
  children: ReactNode;
  setup: (ctx: ScrollSceneContext) => void | (() => void);
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { mobile } = context.conditions as { desktop: boolean; mobile: boolean };
          return setup({ root, isMobile: mobile, gsap, ScrollTrigger });
        },
        root,
      );
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
