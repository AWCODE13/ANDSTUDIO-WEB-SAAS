"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import type { MouseEvent } from "react";
import { cn } from "./cn";

/**
 * Tombol kembali. Kalau pengunjung datang dari halaman lain di situs ini, kembali ke halaman itu
 * (posisi scroll ikut kembali). Kalau dibuka langsung dari luar, menuju `href`.
 */
export function BackLink({ href, label = "Kembali", className }: { href: string; label?: string; className?: string }) {
  const router = useRouter();

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    let sameOrigin = false;
    try {
      sameOrigin = !!document.referrer && new URL(document.referrer).origin === location.origin;
    } catch {}
    if (sameOrigin && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  };

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-[10px] px-2 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink",
        className,
      )}
    >
      <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
      {label}
    </Link>
  );
}
