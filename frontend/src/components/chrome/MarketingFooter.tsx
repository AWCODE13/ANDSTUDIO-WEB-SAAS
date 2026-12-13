import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { Wordmark } from "./Wordmark";
import { CurrentYear } from "./CurrentYear";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8000";

const LINKS: { label: string; href: string; external?: boolean }[] = [
  { label: "Cara Kerja", href: "/how-it-works" },
  { label: "Harga", href: "/pricing" },
  { label: "Tentang", href: "/tentang" },
  { label: "FAQ", href: "/faq" },
  { label: "Cek Pesanan", href: "/pesanan" },
  { label: "Syarat", href: "/syarat" },
  { label: "Privasi", href: "/privasi" },
  { label: "Pembatalan & Refund", href: "/pembatalan" },
  { label: "Masuk Dashboard", href: `${appUrl}/login`, external: true },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Wordmark tagline />
          <p className="mt-2 max-w-xs text-sm text-muted">Reservasi, pembayaran, dan pengiriman hasil foto untuk studio foto di Indonesia.</p>
        </div>
        <nav aria-label="Tautan bawah">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {LINKS.map((l) => (
              <li key={l.label}>
                {l.external ? (
                  <a href={l.href} className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:text-ink hover:underline">
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:text-ink hover:underline">
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <Container className="border-t border-line py-5 text-xs text-muted">
        © <CurrentYear /> AndStudio. Semua hak dilindungi.
      </Container>
    </footer>
  );
}
