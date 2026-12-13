"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin, Star } from "lucide-react";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { resolveMediaUrl } from "@/lib/api";
import { placeholderFor } from "@/lib/placeholder";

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
};

/** Kartu studio partner. Masuk dengan rotateX 8° → 0 bertahap (GSAP, sekali jalan). */
export function PartnerGrid({ studios }: { studios: PartnerStudio[] }) {
  return (
    <ScrollScene
      className="grid gap-5 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-3"
      setup={({ root, gsap }) => {
        gsap.from(gsap.utils.toArray<HTMLElement>("[data-partner-card]", root), {
          rotateX: 8,
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          transformOrigin: "50% 0%",
          scrollTrigger: { trigger: root, start: "top 85%", once: true },
        });
      }}
    >
      {studios.map((studio) => {
        const cover = resolveMediaUrl(studio.logo_url) || placeholderFor(studio.id, "studio");
        const hasRating = studio.reviews_count > 0 && studio.rating !== null;
        return (
          <article
            key={studio.id}
            data-partner-card
            className="group relative overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-line-strong"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
              <img src={cover} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <div className="space-y-2 p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-medium text-ink">{studio.name}</h3>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
                  <Star className="size-3.5 fill-accent text-accent" aria-hidden />
                  {hasRating ? Number(studio.rating).toFixed(1) : "Baru"}
                </span>
              </div>
              {studio.address && (
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-3.5 shrink-0" aria-hidden /> {studio.address}
                </p>
              )}
              {(studio.operational_start || studio.operational_end) && (
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  <Clock className="size-3.5 shrink-0" aria-hidden />
                  {String(studio.operational_start ?? "").slice(0, 5)}–{String(studio.operational_end ?? "").slice(0, 5)} WIB
                </p>
              )}
              <Link
                href={`/studio/${studio.slug}`}
                className="inline-flex items-center gap-1 pt-2 text-sm font-medium text-accent after:absolute after:inset-0 hover:text-accent-hover"
              >
                Lihat jadwal <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </article>
        );
      })}
    </ScrollScene>
  );
}
