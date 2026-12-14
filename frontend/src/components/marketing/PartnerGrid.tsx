import Link from "next/link";
import { MapPin } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api";
import { fallbackTo, placeholderFor } from "@/lib/placeholder";
import { rupiah } from "@/lib/format";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";

export type PartnerStudio = {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  rating: number | string | null;
  reviews_count: number;
  operational_start: string | null;
  operational_end: string | null;
  address: string | null;
  packages_count?: number;
  min_price?: number | string | null;
  cover_photos?: string[];
};

/** Kartu direktori studio: tiga foto paket asli (atau foto stok berlabel), nama, lokasi, jumlah paket. */
export function PartnerGrid({ studios }: { studios: PartnerStudio[] }) {
  return (
    <RevealGroup as="ul" stagger={0.1} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {studios.map((studio) => {
        const real = (studio.cover_photos ?? []).map((u) => resolveMediaUrl(u) ?? u).filter(Boolean) as string[];
        const photos = real.length
          ? [...real, ...real, ...real].slice(0, 3)
          : [0, 1, 2].map((i) => placeholderFor(`${studio.id}-${i}`, "studio"));
        return (
          <RevealItem as="li" key={studio.id}>
            <Link
              href={`/studio/${studio.slug}`}
              className="group block overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-line-strong"
            >
              <div className="grid h-44 grid-cols-[2fr_1fr] gap-[3px] overflow-hidden bg-line">
                <img src={photos[0]} alt="" width={400} height={352} loading="lazy" onError={fallbackTo(placeholderFor(`${studio.id}-0`, "studio"))} className="size-full min-h-0 object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]" />
                <div className="grid min-h-0 grid-rows-2 gap-[3px]">
                  <img src={photos[1]} alt="" width={200} height={174} loading="lazy" onError={fallbackTo(placeholderFor(`${studio.id}-1`, "studio"))} className="size-full min-h-0 object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]" />
                  <img src={photos[2]} alt="" width={200} height={174} loading="lazy" onError={fallbackTo(placeholderFor(`${studio.id}-2`, "studio"))} className="size-full min-h-0 object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]" />
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-ink underline-offset-4 group-hover:underline">{studio.name}</h3>
                {studio.address && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="size-3.5" aria-hidden /> {studio.address}
                  </p>
                )}
                {studio.packages_count ? (
                  <p className="mt-2 text-sm font-semibold text-ink">
                    {studio.packages_count} paket{studio.min_price ? `, mulai ${rupiah(studio.min_price)}` : ""}
                  </p>
                ) : null}
                {!real.length && <p className="mt-1 text-xs text-muted">Foto contoh, studio belum mengunggah foto.</p>}
              </div>
            </Link>
          </RevealItem>
        );
      })}
      <RevealItem as="li">
        <Link
          href="/daftar"
          className="grid h-full min-h-60 place-items-center rounded-card border border-dashed border-line-strong p-6 text-center text-sm text-muted transition-colors hover:border-accent hover:text-ink"
        >
          <span>
            <span className="block font-semibold text-ink">Studio Anda bisa tampil di sini.</span>
            Daftar dan coba gratis 14 hari.
          </span>
        </Link>
      </RevealItem>
    </RevealGroup>
  );
}
