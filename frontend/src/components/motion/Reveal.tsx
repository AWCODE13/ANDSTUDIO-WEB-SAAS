"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

/**
 * Muncul saat masuk layar: naik sedikit, dari buram ke tajam.
 * Tujuannya menuntun mata ke bagian baru tanpa mengganggu membaca. Sekali jalan, mati saat reduced-motion.
 */
const EASE = [0.22, 1, 0.36, 1] as const;
const HIDDEN = (y: number) => ({ opacity: 0, y, filter: "blur(6px)" });
const SHOWN = { opacity: 1, y: 0, filter: "blur(0px)" };

type Tag = "div" | "ul" | "li" | "section";

export function Reveal({
  delay = 0,
  y = 18,
  className,
  children,
  onLoad = false,
}: {
  delay?: number;
  y?: number;
  className?: string;
  children: ReactNode;
  /** true: jalan saat halaman dimuat (untuk hero), bukan saat di-scroll. */
  onLoad?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const transition = { duration: 0.8, ease: EASE, delay };
  return onLoad ? (
    <motion.div className={className} initial={HIDDEN(y)} animate={SHOWN} transition={transition}>
      {children}
    </motion.div>
  ) : (
    <motion.div
      className={className}
      initial={HIDDEN(y)}
      whileInView={SHOWN}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}

const item: Variants = {
  hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
  show: { ...SHOWN, transition: { duration: 0.75, ease: EASE } },
};

export function RevealGroup({
  stagger = 0.08,
  className,
  children,
  as = "div",
}: {
  stagger?: number;
  className?: string;
  children: ReactNode;
  as?: Tag;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-12% 0px" }}
      variants={{ show: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </Comp>
  );
}

export function RevealItem({ className, children, as = "div" }: { className?: string; children: ReactNode; as?: Tag }) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  if (reduce) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Comp className={className} variants={item}>
      {children}
    </Comp>
  );
}
