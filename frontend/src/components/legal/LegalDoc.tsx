import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Section";

/** Tanggal pembaruan terakhir isi dokumen hukum. Ubah setiap kali isinya diubah. */
export const LEGAL_UPDATED = "13 Desember 2026";

const DOCS = [
  { href: "/syarat", label: "Syarat & Ketentuan" },
  { href: "/privasi", label: "Kebijakan Privasi" },
  { href: "/pembatalan", label: "Pembatalan & Refund" },
];

export function LegalDoc({ title, intro, current, children }: { title: string; intro: string; current: string; children: ReactNode }) {
  return (
    <Container size="md" className="py-12 sm:py-16">
      <article className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-ink text-balance sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">Terakhir diperbarui {LEGAL_UPDATED}</p>
        <p className="mt-6 text-lg text-muted text-pretty">{intro}</p>
        <div className="legal-body mt-10 space-y-10">{children}</div>
        <nav aria-label="Dokumen lain" className="mt-14 border-t border-line pt-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {DOCS.filter((d) => d.href !== current).map((d) => (
              <li key={d.href}>
                <Link href={d.href} className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-ink">
                  {d.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </Container>
  );
}

export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-semibold text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-ink/85 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">{children}</div>
    </section>
  );
}

/**
 * Bagian yang wajib diisi pemilik platform sebelum rilis (nama badan usaha, kontak, aturan refund).
 * Sengaja terlihat jelas supaya tidak lolos ke produksi sebagai teks final.
 * Cari "<Gap" di kode untuk menemukan semuanya.
 */
export function Gap({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md border border-dashed border-warning bg-warning/10 px-1.5 py-0.5 text-sm font-medium text-ink">
      Perlu diisi: {children}
    </span>
  );
}
