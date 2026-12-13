"use client";

import { useSyncExternalStore } from "react";

// new Date() tidak boleh dipanggil saat prerender (cacheComponents); tahun dibaca di klien.
export function CurrentYear() {
  const year = useSyncExternalStore(
    () => () => {},
    () => new Date().getFullYear(),
    () => 2026,
  );
  return <>{year}</>;
}
