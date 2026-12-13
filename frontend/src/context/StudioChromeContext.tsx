"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type StudioChrome = { name: string; slug: string } | null;

const Ctx = createContext<{ studio: StudioChrome; setStudio: (s: StudioChrome) => void } | null>(null);

/** Header pelanggan menampilkan nama studio yang diset oleh view halaman. */
export function StudioChromeProvider({ children }: { children: ReactNode }) {
  const [studio, setStudio] = useState<StudioChrome>(null);
  const value = useMemo(() => ({ studio, setStudio }), [studio]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStudioChrome() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStudioChrome harus dipakai di dalam StudioChromeProvider");
  return ctx;
}
