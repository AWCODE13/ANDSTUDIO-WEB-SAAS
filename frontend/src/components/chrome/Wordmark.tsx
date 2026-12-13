import Link from "next/link";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="font-logo text-xl font-semibold tracking-tight text-ink" aria-label="AndStudio, beranda">
      andstudio<span className="text-accent">.</span>
    </Link>
  );
}
