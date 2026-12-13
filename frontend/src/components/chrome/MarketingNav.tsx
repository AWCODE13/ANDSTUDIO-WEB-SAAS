"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";
import { useScrolled } from "./useScrolled";

const LINKS = [
  { label: "Fitur", href: "/#fitur" },
  { label: "Cara Kerja", href: "/how-it-works" },
  { label: "Harga", href: "/pricing" },
  { label: "Tentang", href: "/tentang" },
  { label: "FAQ", href: "/faq" },
];

export function MarketingNav() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled || open ? "border-line bg-canvas/90 backdrop-blur-md" : "border-transparent bg-canvas/0",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6">
        <Wordmark />

        <nav aria-label="Utama" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className="rounded-full px-3 py-2 text-sm text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button href="/pesanan" variant="ghost" size="sm">
            Cek Pesanan
          </Button>
          <Button href="/daftar" size="sm">
            Daftar Studio
          </Button>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="grid size-9 place-items-center rounded-full text-ink hover:bg-surface-2"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      {open && (
        <div id="menu-mobile" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-canvas lg:hidden">
          <Container className="flex flex-col gap-1 py-6">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-xl px-2 py-3 text-lg font-medium text-ink hover:bg-surface-2">
                {l.label}
              </Link>
            ))}
            <div className="mt-6 grid gap-3">
              <Button href="/daftar" size="lg">
                Daftar Studio
              </Button>
              <Button href="/pesanan" variant="secondary" size="lg">
                Cek Pesanan
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
