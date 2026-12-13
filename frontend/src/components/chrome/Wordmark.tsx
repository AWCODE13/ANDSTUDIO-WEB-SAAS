import Link from "next/link";

/** Logo teks. Tagline dipertahankan dari situs lama atas permintaan pemilik. */
export function Wordmark({ href = "/", tagline = false }: { href?: string; tagline?: boolean }) {
  return (
    <Link href={href} className="flex min-h-11 flex-col justify-center leading-none" aria-label="AndStudio, beranda">
      <span className="font-logo text-xl font-semibold tracking-tight text-ink">
        andstudio<span className="text-accent">.</span>
      </span>
      {tagline && <span className="mt-1 text-[9px] font-semibold tracking-[0.12em] text-muted">SAAS PHOTOGRAPHY MANAGEMENT</span>}
    </Link>
  );
}
