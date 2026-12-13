"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { cn } from "@/components/ui/cn";
import { useStudioChrome } from "@/context/StudioChromeContext";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";
import { useScrolled } from "./useScrolled";

export function CustomerHeader() {
  const { studio } = useStudioChrome();
  const scrolled = useScrolled();

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-canvas/90 backdrop-blur-md transition-colors",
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
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink"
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
