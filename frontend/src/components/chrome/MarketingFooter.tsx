import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { Wordmark } from "./Wordmark";
import { CurrentYear } from "./CurrentYear";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8000";

const COLUMNS: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: "Produk",
    links: [
      { label: "Fitur", href: "/#fitur" },
      { label: "Cara Kerja", href: "/how-it-works" },
      { label: "Harga", href: "/pricing" },
      { label: "Cek Pesanan", href: "/pesanan" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang", href: "/tentang" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Pengelola Studio",
    links: [
      { label: "Masuk Dashboard", href: `${appUrl}/login`, external: true },
      { label: "Daftar Trial 14 Hari", href: "/daftar" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-line">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Wordmark />
          <p className="max-w-xs text-sm text-muted">
            Reservasi, pembayaran, dan pengiriman hasil foto untuk studio foto di Indonesia.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">{col.title}</h3>
            <ul className="space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a href={l.href} className="text-ink/80 hover:text-ink">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="text-ink/80 hover:text-ink">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="border-t border-line py-6 text-xs text-muted">
        © <CurrentYear /> AndStudio. Semua hak dilindungi.
      </Container>
    </footer>
  );
}
