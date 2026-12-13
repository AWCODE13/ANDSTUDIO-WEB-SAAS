"use client";

import { usePathname } from "next/navigation";
import { BackLink } from "@/components/ui/BackLink";
import { Container } from "@/components/ui/Section";

/** Tombol kembali di semua halaman marketing kecuali beranda. */
export function MarketingBack() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <Container className="pt-4">
      <BackLink href="/" label="Kembali ke beranda" />
    </Container>
  );
}
