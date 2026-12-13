"use client";

import Link from "next/link";
import { ArrowRight, Camera, Clock, RotateCw, Star, Users } from "lucide-react";
import { use, useCallback, useEffect, useState } from "react";
import { api, resolveMediaUrl, instagramHandle } from "@/lib/api";
import { placeholderFor } from "@/lib/placeholder";
import { rupiah } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { useStudioChrome } from "@/context/StudioChromeContext";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Skeleton } from "@/components/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Section";
import { StateMessage } from "@/components/ui/StateMessage";
import { cn } from "@/components/ui/cn";

export default function StudioView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { setStudio } = useStudioChrome();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const load = useCallback(() => {
    setIsLoading(true);
    setError(null);
    api
      .getStudio(slug)
      .then((res) => {
        setData(res.data);
        setIsLoading(false);
      })
      .catch(() => {
        setError("Studio tidak ditemukan");
        setIsLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (data?.tenant?.name) setStudio({ name: data.tenant.name, slug });
    return () => setStudio(null);
  }, [data, slug, setStudio]);

  if (isLoading || (!data && !error)) {
    return (
      <Container size="lg" className="py-10">
        <Skeleton className="mb-10 h-36 w-full rounded-card" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-80 rounded-card" />
          ))}
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <StateMessage
        icon={Camera}
        title="Studio tidak ditemukan"
        description="Alamat studio mungkin salah, atau koneksi ke server sedang bermasalah."
        actions={
          <>
            <Button variant="secondary" onClick={load}>
              <RotateCw className="size-4" aria-hidden /> Coba lagi
            </Button>
            <Button href="/">Ke beranda</Button>
          </>
        }
      />
    );
  }

  const tenant = data.tenant;
  const igHandle = instagramHandle(tenant?.instagram_url ?? "");

  const categories: string[] = Array.from(
    new Set<string>(
      data.packages
        .map((p: any) => p.category)
        .filter((c: string | null): c is string => Boolean(c)),
    ),
  );

  const filtered = data.packages.filter((p: any) =>
    activeCategory === "all" ? true : p.category === activeCategory,
  );

  const hasRating = tenant.reviews_count > 0 && tenant.rating !== null;
  const hours =
    tenant.operational_start || tenant.operational_end
      ? `${String(tenant.operational_start ?? "").substring(0, 5)}–${String(tenant.operational_end ?? "").substring(0, 5)} WIB`
      : null;

  return (
    <>
      {/* Header studio */}
      <Container size="lg" className="pt-10 pb-8 sm:pt-14">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Studio partner</p>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{tenant.name}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              {hasRating ? (
                <Link href={`/studio/${slug}/profil`} className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Star className="size-4 fill-accent text-accent" aria-hidden />
                  <span className="font-medium text-ink">{Number(tenant.rating).toFixed(1)}</span>
                  <span>({tenant.reviews_count} ulasan)</span>
                </Link>
              ) : (
                <span>Belum ada ulasan</span>
              )}
              {hours && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden /> Buka {hours}
                </span>
              )}
              {tenant.instagram_url && (
                <a
                  href={tenant.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-ink"
                >
                  <InstagramIcon className="size-4" aria-hidden /> {igHandle}
                </a>
              )}
            </div>
          </div>
          <Button href={`/studio/${slug}/profil`} variant="secondary" size="sm">
            Profil & ulasan
          </Button>
        </div>
      </Container>

      {/* Filter kategori */}
      {categories.length > 0 && (
        <div className="sticky top-14 z-40 border-y border-line bg-canvas/90 backdrop-blur-md">
          <Container size="lg">
            <div className="-mx-1 flex gap-2 overflow-x-auto py-3 [scrollbar-width:none]" role="tablist" aria-label="Kategori paket">
              {["all", ...categories].map((c) => {
                const active = activeCategory === c;
                return (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(c)}
                    className={cn(
                      "shrink-0 rounded-full border px-4 py-1.5 text-sm transition-colors",
                      active
                        ? "border-ink bg-ink text-canvas"
                        : "border-line text-muted hover:border-line-strong hover:text-ink",
                    )}
                  >
                    {c === "all" ? `Semua (${data.packages.length})` : categoryLabel(c)}
                  </button>
                );
              })}
            </div>
          </Container>
        </div>
      )}

      {/* Grid paket */}
      <Container size="lg" className="py-10">
        {filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">Belum ada paket di kategori ini.</p>
        ) : (
          // key memaksa remount agar reveal berjalan lagi untuk item baru
          <RevealGroup key={activeCategory} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((pkg: any) => {
              const cover = pkg.photos?.[0]?.photo_url
                ? resolveMediaUrl(pkg.photos[0].photo_url)
                : placeholderFor(pkg.id, "package");
              return (
                <RevealItem key={pkg.id} className="h-full">
                  <Card as="article" interactive className="group flex h-full flex-col overflow-hidden">
                    <Link href={`/studio/${slug}/package/${pkg.id}`} className="relative block aspect-[4/3] overflow-hidden bg-surface-2">
                      <img
                        src={cover}
                        alt={pkg.name}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]"
                      />
                      {pkg.category && (
                        <span className="absolute left-3 top-3">
                          <Badge className="border-white/15 bg-black/45 text-white backdrop-blur-sm">
                            {categoryLabel(pkg.category)}
                          </Badge>
                        </span>
                      )}
                      {pkg.photos?.length > 1 && (
                        <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white">
                          +{pkg.photos.length - 1} foto
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="text-lg font-semibold text-ink">{pkg.name}</h2>
                      {pkg.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{pkg.description}</p>
                      )}
                      <div className="mt-3 flex items-center gap-4 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5" aria-hidden /> {pkg.duration_minutes} menit
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5" aria-hidden /> Maks {pkg.max_persons} orang
                        </span>
                      </div>

                      <div className="min-h-5 flex-1" />
                      <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
                        <div>
                          <span className="block text-[11px] text-muted">Mulai dari</span>
                          <span className="text-xl font-semibold tabular-nums text-ink">{rupiah(pkg.price)}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[11px] text-muted">DP minimal</span>
                          <span className="text-sm font-medium tabular-nums text-ink">{rupiah(pkg.down_payment_min)}</span>
                        </div>
                      </div>
                      <Button href={`/studio/${slug}/package/${pkg.id}`} className="mt-4 w-full">
                        Pilih jadwal <ArrowRight className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </Card>
                </RevealItem>
              );
            })}
          </RevealGroup>
        )}
      </Container>
    </>
  );
}
