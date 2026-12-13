"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";

/** Menu sama dengan situs lama; setiap tautan menuju bagian beranda yang ada. */
const LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Fitur Unggulan", href: "/#fitur" },
  { label: "Studio Partner", href: "/#studio" },
  { label: "Cara Kerja", href: "/#cara-kerja" },
  { label: "Harga", href: "/pricing" },
  { label: "Statistik", href: "/#statistik" },
];

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Tutup saat pindah halaman (termasuk tombol kembali browser) dan saat layar melebar ke menu desktop.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  // Escape menutup dari mana saja; Tab berputar di antara tombol menu dan tautan yang terlihat.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      const scope = headerRef.current;
      const items = [toggleRef.current, ...(panelRef.current?.querySelectorAll<HTMLElement>("a,button") ?? [])].filter(
        (n): n is HTMLElement => !!n && n.offsetParent !== null,
      );
      if (!scope || !items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <header ref={headerRef} className="glass sticky top-0 z-50 border-x-0 border-t-0">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Wordmark tagline />

        <nav aria-label="Utama" className="hidden items-center gap-1 xl:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex h-11 items-center rounded-[10px] px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button href="/pesanan" variant="secondary" size="sm">
            Cek Pesanan
          </Button>
          <Button href="/daftar" size="sm">
            Daftar Studio
          </Button>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <span className="lg:hidden">
            <ThemeToggle />
          </span>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="grid size-11 place-items-center rounded-[10px] border border-line bg-surface text-ink hover:bg-surface-2"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </Container>

      {open && (
        <div
          id="menu-mobile"
          ref={panelRef}
          className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-canvas xl:hidden"
        >
          <Container className="flex flex-col gap-1 py-6">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-[10px] px-2 text-lg font-semibold text-ink hover:bg-surface-2"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-6 grid gap-3 lg:hidden">
              <Button href="/daftar" size="lg" onClick={() => setOpen(false)}>
                Daftar Studio
              </Button>
              <Button href="/pesanan" variant="secondary" size="lg" onClick={() => setOpen(false)}>
                Cek Pesanan
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
