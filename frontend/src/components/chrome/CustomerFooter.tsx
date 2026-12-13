import Link from "next/link";
import { Container } from "@/components/ui/Section";

const LINKS = [
  { href: "/syarat", label: "Syarat" },
  { href: "/privasi", label: "Privasi" },
  { href: "/pembatalan", label: "Pembatalan & Refund" },
];

export function CustomerFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <Container size="lg" className="flex flex-col items-center gap-2 py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>
          Didukung{" "}
          <Link href="/" className="font-logo text-sm text-ink hover:text-accent">
            andstudio<span className="text-accent">.</span>
          </Link>
        </p>
        <ul className="flex flex-wrap justify-center gap-x-4">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </footer>
  );
}
