"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { cn } from "@/components/ui/cn";
import { useStudioChrome } from "@/context/StudioChromeContext";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";
import { useScrolled } from "./useScrolled";

export function CustomerHeader() {
  const { studio: saved } = useStudioChrome();
  const pathname = usePathname();
  // Nama studio hanya tampil di halaman studio itu (studio, profil, paket).
  const studio = saved && pathname.startsWith(`/studio/${saved.slug}`) ? saved : null;
  const scrolled = useScrolled();

  return (
    <header
      className={cn(
        "glass sticky top-0 z-50 border-x-0 border-t-0 transition-colors",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      <Container size="lg" className="flex h-14 items-center justify-between gap-4">
        {studio ? (
          <Link href={`/studio/${studio.slug}`} className="truncate text-base font-semibold text-ink">
            {studio.name}
          </Link>
        ) : (
          <Wordmark />
        )}
        <div className="flex items-center gap-1">
          <Link
            href="/pesanan"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Search className="size-4" aria-hidden />
            Cek Pesanan
          </Link>
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}

/** Header statis selama path belum tersedia (prerender). */
export function CustomerHeaderFallback() {
  return (
    <header className="glass sticky top-0 z-50 border-x-0 border-t-0">
      <Container size="lg" className="flex h-14 items-center justify-between gap-4">
        <Wordmark />
        <div className="flex items-center gap-1">
          <Link href="/pesanan" className="inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 text-sm font-medium text-muted">
            <Search className="size-4" aria-hidden />
            Cek Pesanan
          </Link>
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}
