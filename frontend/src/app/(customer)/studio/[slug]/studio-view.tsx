"use client";

import { BackLink } from "@/components/ui/BackLink";
import Link from "next/link";
import { Camera, Clock, MapPin, RotateCw, Star, Users } from "lucide-react";
import { use, useCallback, useEffect, useState } from "react";
import { api, resolveMediaUrl, instagramHandle } from "@/lib/api";
import { fallbackTo, placeholderFor } from "@/lib/placeholder";
import { rupiah } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { useStudioChrome } from "@/context/StudioChromeContext";
import { Skeleton } from "@/components/Skeleton";
import { Button } from "@/components/ui/Button";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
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
    // Tidak dikosongkan saat keluar: halaman paket studio yang sama memakai nama ini (reviewer #15).
    if (data?.tenant?.name) setStudio({ name: data.tenant.name, slug });
  }, [data, slug, setStudio]);

  if (isLoading || (!data && !error)) {
    return (
      <Container size="lg" className="py-10">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <Skeleton className="h-[300px] rounded-card sm:h-[340px]" />
          <Skeleton className="h-56 rounded-card" />
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-card" />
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
  const packages: any[] = data.packages ?? [];
  const igHandle = instagramHandle(tenant?.instagram_url ?? "");

  const categories: string[] = Array.from(
    new Set<string>(packages.map((p) => p.category).filter((c: string | null): c is string => Boolean(c))),
  );
  const filtered = packages.filter((p) => (activeCategory === "all" ? true : p.category === activeCategory));

  // Sampul studio = gabungan foto semua paket (maks 10); studio tanpa foto memakai foto stok.
  const studioPhotos = packages
    .flatMap((p) =>
      (p.photos ?? []).map((ph: any, i: number) => ({
        src: resolveMediaUrl(ph.photo_url) ?? "",
        alt: `${tenant.name}, ${p.name}`,
        fallback: placeholderFor(`${p.id}-${i}`, "package", p.category),
      })),
    )
    .filter((ph) => ph.src)
    .slice(0, 10);
  const carousel = studioPhotos.length
    ? studioPhotos
    : [0, 1, 2].map((i) => ({ src: placeholderFor(`${tenant.id}-${i}`, "studio"), alt: `Contoh foto studio (bukan foto ${tenant.name})` }));

  const hasRating = tenant.reviews_count > 0 && tenant.rating !== null;
  const hours =
    tenant.operational_start || tenant.operational_end
      ? `${String(tenant.operational_start ?? "").substring(0, 5)} sampai ${String(tenant.operational_end ?? "").substring(0, 5)} WIB`
      : null;

  return (
    <>
      <Container size="lg" className="pt-4 pb-6 sm:pt-6">
        <BackLink href="/#studio" label="Semua studio" className="mb-3" />
        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          <PhotoCarousel images={carousel} label={`Foto ${tenant.name}`} priority />

          <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{tenant.name}</h1>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {tenant.address && (
                <li className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0" aria-hidden /> {tenant.address}
                </li>
              )}
              {hours && (
                <li className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0" aria-hidden /> Buka {hours}
                </li>
              )}
              <li className="flex items-center gap-2">
                <Star className="size-4 shrink-0" aria-hidden />
                {hasRating ? (
                  <Link href={`/studio/${slug}/profil`} className="underline-offset-4 hover:text-ink hover:underline">
                    <span className="font-semibold text-ink">{Number(tenant.rating).toFixed(1)}</span> dari {tenant.reviews_count} ulasan
                  </Link>
                ) : (
                  <span>Belum ada ulasan</span>
                )}
              </li>
              {tenant.instagram_url && (
                <li>
                  <a
                    href={tenant.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 underline-offset-4 hover:text-ink hover:underline"
                  >
                    <InstagramIcon className="size-4" aria-hidden /> {igHandle}
                  </a>
                </li>
              )}
            </ul>
            {tenant.booking_policy && (
              <p className="mt-4 rounded-[10px] bg-surface-2 px-3.5 py-3 text-sm text-muted">
                <span className="font-semibold text-ink">Aturan booking: </span>
                {tenant.booking_policy}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <WhatsAppButton phone={tenant.phone} label="Tanya studio lewat WhatsApp" message={`Halo ${tenant.name}, saya mau tanya soal paket foto.`} />
              <Button href={`/studio/${slug}/profil`} variant="ghost" size="sm">
                Profil dan ulasan
              </Button>
            </div>
          </div>
        </div>
      </Container>

      <Container size="lg" className="pb-16">
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Pilih paket</h2>
          {categories.length > 1 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" aria-label="Saring kategori paket">
              {["all", ...categories].map((c) => {
                const active = activeCategory === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveCategory(c)}
                    className={cn(
                      "h-11 shrink-0 rounded-[10px] border px-4 text-sm font-medium transition-colors",
                      active ? "border-ink bg-ink text-canvas" : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink",
                    )}
                  >
                    {c === "all" ? `Semua (${packages.length})` : categoryLabel(c)}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {packages.length === 0 ? (
          <p className="mt-8 rounded-card border border-dashed border-line-strong px-5 py-12 text-center text-sm text-muted">
            Studio ini belum membuka paket. Coba tanya lewat WhatsApp atau cek lagi nanti.
          </p>
        ) : filtered.length === 0 ? (
          <p className="mt-8 rounded-card border border-dashed border-line-strong px-5 py-12 text-center text-sm text-muted">
            Belum ada paket di kategori {categoryLabel(activeCategory)}.{" "}
            <button type="button" onClick={() => setActiveCategory("all")} className="font-semibold text-accent underline-offset-4 hover:underline">
              Lihat semua paket
            </button>
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {filtered.map((pkg) => {
              const cover = pkg.photos?.[0]?.photo_url
                ? resolveMediaUrl(pkg.photos[0].photo_url)
                : placeholderFor(pkg.id, "package", pkg.category);
              const dp = Math.round(Number(pkg.price) * 0.3);
              return (
                <li key={pkg.id} className="flex gap-4 rounded-card border border-line bg-surface p-3 sm:p-4">
                  <Link href={`/studio/${slug}/package/${pkg.id}`} className="print block h-32 w-28 shrink-0 sm:h-36 sm:w-32" tabIndex={-1} aria-hidden>
                    <img src={cover ?? ""} alt="" width={256} height={288} loading="lazy" onError={fallbackTo(placeholderFor(pkg.id, "package", pkg.category))} className="size-full object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-xs font-medium text-muted">{categoryLabel(pkg.category)}</p>
                    <h3 className="text-base font-bold leading-snug text-ink sm:text-lg">
                      <Link href={`/studio/${slug}/package/${pkg.id}`} className="underline-offset-4 hover:underline">
                        {pkg.name}
                      </Link>
                    </h3>
                    <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden /> {pkg.duration_minutes} menit
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5" aria-hidden /> Maks {pkg.max_persons} orang
                      </span>
                    </p>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3">
                      <div>
                        <span className="block text-lg font-bold tabular-nums text-ink">{rupiah(pkg.price)}</span>
                        <span className="text-xs text-muted">Bayar sebagian {rupiah(dp)}</span>
                      </div>
                      <Button href={`/studio/${slug}/package/${pkg.id}?booking=1`} size="sm">
                        Booking
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </>
  );
}
