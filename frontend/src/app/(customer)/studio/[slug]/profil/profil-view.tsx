"use client";

import { use, useEffect, useState, type ComponentType, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Camera, Clock, Mail, MapPin, Phone, Star } from "lucide-react";
import { api, resolveMediaUrl, instagramHandle, type StudioReview } from "@/lib/api";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import { useStudioChrome } from "@/context/StudioChromeContext";
import { Skeleton } from "@/components/Skeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Section";
import { StateMessage } from "@/components/ui/StateMessage";
import { Reveal } from "@/components/motion/Reveal";

function InfoRow({ icon: Icon, label, children }: { icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-4">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
      <div className="min-w-0">
        <span className="block text-xs text-muted">{label}</span>
        <span className="text-sm text-ink">{children}</span>
      </div>
    </div>
  );
}

export default function StudioProfileView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { setStudio } = useStudioChrome();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [logoBroken, setLogoBroken] = useState(false);
  const [reviews, setReviews] = useState<{
    rating: number | null;
    reviews_count: number;
    reviews: StudioReview[];
  }>({ rating: null, reviews_count: 0, reviews: [] });

  useEffect(() => {
    api
      .getStudio(slug)
      .then((res: any) => setData(res.data))
      .catch(() => setError("Profil studio tidak ditemukan"));
  }, [slug]);

  useEffect(() => {
    api
      .getStudioReviews(slug)
      .then((res: any) => setReviews(res.data))
      .catch(() => undefined);
  }, [slug]);

  useEffect(() => {
    if (data?.tenant?.name) setStudio({ name: data.tenant.name, slug });
    return () => setStudio(null);
  }, [data, slug, setStudio]);

  if (error) {
    return (
      <StateMessage
        icon={Camera}
        title="Profil tidak ditemukan"
        description={error}
        actions={<Button href="/">Ke beranda</Button>}
      />
    );
  }

  if (!data) {
    return (
      <Container size="md" className="py-12">
        <Skeleton className="mb-8 h-48 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </Container>
    );
  }

  const t = data.tenant;
  const logo = resolveMediaUrl(t.logo_url);

  // Rating asli dari ulasan pelanggan (bukan angka dummy).
  const rating = reviews.rating ?? t.rating ?? null;
  const reviewsCount = reviews.reviews_count ?? t.reviews_count ?? 0;
  const hasRating = reviewsCount > 0 && rating !== null;
  const igHandle = instagramHandle(t.instagram_url);

  return (
    <Container size="md" className="py-10 sm:py-14">
      <Link href={`/studio/${slug}`} className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Kembali ke katalog
      </Link>

      {/* Identitas */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-card border border-line bg-surface">
          {logo && !logoBroken ? (
            <Image src={logo} alt={`Logo ${t.name}`} width={96} height={96} onError={() => setLogoBroken(true)} className="size-full object-cover" />
          ) : (
            <Camera className="size-8 text-muted" aria-hidden />
          )}
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{t.name}</h1>
          <p className="inline-flex items-center gap-1.5 text-sm text-muted">
            {hasRating ? (
              <>
                <Star className="size-4 fill-accent text-accent" aria-hidden />
                <span className="font-medium text-ink">{Number(rating).toFixed(1)}</span> · {reviewsCount} ulasan
              </>
            ) : (
              "Belum ada ulasan"
            )}
          </p>
        </div>
      </div>

      {t.booking_policy && <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted">{t.booking_policy}</p>}

      {/* Info kontak */}
      <Card className="mt-8 divide-y divide-line px-5">
        {t.address && (
          <InfoRow icon={MapPin} label="Alamat">
            {t.address}
          </InfoRow>
        )}
        {(t.operational_start || t.operational_end) && (
          <InfoRow icon={Clock} label="Jam operasional">
            {String(t.operational_start ?? "").substring(0, 5)} – {String(t.operational_end ?? "").substring(0, 5)} WIB
          </InfoRow>
        )}
        {t.phone && (
          <InfoRow icon={Phone} label="WhatsApp">
            <a href={`https://wa.me/${String(t.phone).replace(/^\+/, "")}`} className="hover:text-accent">
              {t.phone}
            </a>
          </InfoRow>
        )}
        {t.email && (
          <InfoRow icon={Mail} label="Email">
            <a href={`mailto:${t.email}`} className="break-all hover:text-accent">
              {t.email}
            </a>
          </InfoRow>
        )}
        {t.instagram_url && (
          <InfoRow icon={InstagramIcon} label="Instagram">
            <a href={t.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
              @{igHandle}
            </a>
          </InfoRow>
        )}
      </Card>

      <div className="mt-6">
        <Button href={`/studio/${slug}`}>Lihat paket</Button>
      </div>

      {/* Ulasan */}
      <section className="mt-16">
        <div className="mb-6 flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-semibold text-ink">Ulasan pelanggan</h2>
          {hasRating && (
            <span className="text-sm text-muted">
              {Number(rating).toFixed(1)} dari 5 · {reviewsCount} ulasan
            </span>
          )}
        </div>

        {reviews.reviews.length === 0 ? (
          <p className="rounded-card border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
            Belum ada ulasan. Rating muncul setelah pelanggan pertama menyelesaikan sesi foto di studio ini.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {reviews.reviews.map((review, i) => (
              <Reveal key={review.id} delay={Math.min(i, 5) * 0.04}>
                <Card className="h-full p-5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-ink">{review.customer_name}</span>
                    <span className="flex shrink-0 items-center gap-0.5" aria-label={`${review.rating} dari 5 bintang`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          aria-hidden
                          className={review.rating >= n ? "size-3.5 fill-accent text-accent" : "size-3.5 text-line-strong"}
                        />
                      ))}
                    </span>
                  </div>
                  {review.comment && <p className="text-sm leading-relaxed text-muted">“{review.comment}”</p>}
                  <p className="mt-3 text-xs text-muted/80">
                    {[
                      review.package_name,
                      review.created_at &&
                        new Date(review.created_at).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </Card>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
