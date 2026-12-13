import Link from "next/link";
import { Container } from "@/components/ui/Section";

export function CustomerFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <Container size="lg" className="py-6 text-center text-xs text-muted">
        Didukung{" "}
        <Link href="/" className="font-logo text-sm text-ink hover:text-accent">
          andstudio<span className="text-accent">.</span>
        </Link>
      </Container>
    </footer>
  );
}
