"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    // Sembunyi saat halaman punya bar bawah (harga + Booking) supaya tidak bertumpuk (reviewer #7).
    const onScroll = () => setVisible(window.scrollY > 600 && !document.body.hasAttribute("data-bottom-bar"));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 20 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 20 }}
          transition={{ duration: 0.2 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Kembali ke atas"
          className="fixed bottom-6 right-6 z-40 flex size-11 items-center justify-center rounded-[10px] border border-line-strong bg-surface text-ink transition-colors hover:bg-surface-2"
        >
          <ArrowUp aria-hidden className="size-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
