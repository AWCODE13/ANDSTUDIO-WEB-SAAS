"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, MessageCircle, ReceiptText, Wallet } from "lucide-react";
import { getBaseUrl, api } from "@/lib/api";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { Skeleton } from "@/components/Skeleton";
import { HeroScene } from "@/components/marketing/HeroScene";
import { HowItWorksStepper } from "@/components/marketing/HowItWorksStepper";
import { PartnerGrid, type PartnerStudio } from "@/components/marketing/PartnerGrid";
import { STUDIO_STEPS } from "@/components/marketing/steps";

const FEATURES = [
  {
    icon: CalendarDays,
    tag: "Jadwal",
    title: "Kalender slot real-time",
    desc: "Klien hanya melihat slot yang masih kosong. Slot dikunci saat booking dibuat, jadi dua klien tidak bisa memesan jam yang sama.",
  },
  {
    icon: Wallet,
    tag: "Pembayaran",
    title: "DP 30% atau lunas via Midtrans",
    desc: "Klien membayar lewat QRIS, transfer bank, atau kartu. Status pesanan diperbarui begitu pembayaran diterima.",
  },
  {
    icon: MessageCircle,
    tag: "WhatsApp",
    title: "Konfirmasi dan link foto via WhatsApp",
    desc: "Klien menerima konfirmasi pembayaran di WhatsApp. Link hasil foto cukup ditempel di dashboard, lalu dikirim ke klien.",
  },
  {
    icon: ReceiptText,
    tag: "Keuangan",
    title: "Laporan keuangan & pengeluaran",
    desc: "Pemasukan dari booking, pengeluaran studio, dan penarikan dana tercatat di satu laporan.",
  },
];

export default function Home() {
  const [studios, setStudios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    studio_partners: number;
    total_bookings: number;
    client_satisfaction: number;
    uptime_months: number;
  } | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getStudios()
      .then((res) => {
        setStudios(res.data?.studios || []);
        setLoading(false);
      })
      .catch(() => {
        // Fallback langsung ke fetch jika fetchAPI gagal
        const url = `${getBaseUrl()}/studios`;
        fetch(url)
          .then((r) => r.json())
          .then((res) => {
            setStudios(res.data?.studios || []);
            setLoading(false);
          })
          .catch(() => {
            setStudios([]);
            setLoading(false);
          });
      });

    // Muat statistik platform dari API
    setStatsLoading(true);
    api.getStats()
      .then((res) => {
        setStats(res.data);
        setStatsLoading(false);
      })
      .catch(() => {
        // Fallback ke fetch langsung
        const url = `${getBaseUrl()}/stats`;
        fetch(url)
          .then((r) => r.json())
          .then((res) => {
            setStats(res.data);
            setStatsLoading(false);
          })
          .catch(() => {
            setStats(null);
            setStatsLoading(false);
          });
      });
  }, []);


  const exampleHref = studios[0]?.slug ? `/studio/${studios[0].slug}` : "#studio";

  const statItems = stats
    ? [
        { label: "Studio aktif", value: stats.studio_partners, kind: "count" as const },
        { label: "Total reservasi", value: stats.total_bookings, kind: "count" as const },
        { label: "Rating rata-rata", value: stats.client_satisfaction, kind: "rating" as const },
        { label: "Bulan beroperasi", value: stats.uptime_months, kind: "count" as const },
      ].filter((s) => Number(s.value) > 0)
    : [];

  return (
    <>
      {/* Hero */}
      <section className="overflow-clip pb-10 pt-14 sm:pt-20">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,560px)]">
          <Reveal className="max-w-xl">
            <Badge tone="accent">Untuk studio foto di Indonesia</Badge>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-ink text-balance sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
              Reservasi, pembayaran, dan jadwal studio dalam satu sistem.
            </h1>
            <p className="mt-5 text-lg text-muted text-pretty">
              Klien memilih slot dan membayar DP lewat Midtrans sendiri. Konfirmasinya sampai di WhatsApp mereka. Anda tinggal memotret.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/daftar" size="lg">
                Mulai Trial 14 Hari
              </Button>
              <Button href={exampleHref} size="lg" variant="secondary">
                Lihat Contoh Studio
              </Button>
            </div>
          </Reveal>
          <HeroScene />
        </Container>
      </section>

      {/* Fitur */}
      <Section id="fitur">
        <Container>
          <SectionHeading
            eyebrow="Fitur"
            title="Yang dikerjakan sistem, supaya Anda tidak perlu."
            description="Empat hal yang biasanya menyita waktu admin studio, kini berjalan dari satu dashboard."
          />
          <RevealGroup className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
            {FEATURES.map((f) => (
              <RevealItem key={f.title} className="bg-canvas p-7">
                <f.icon className="size-5 text-accent" aria-hidden />
                <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-muted">{f.tag}</p>
                <h3 className="mt-1 text-lg font-medium text-ink">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.desc}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </Section>

      {/* Cara kerja */}
      <section id="cara-kerja" className="scroll-mt-20 border-y border-line bg-surface/40 pt-20 sm:pt-28 md:pb-0 pb-20">
        <Container>
          <SectionHeading
            eyebrow="Cara kerja"
            title="Dari booking sampai hasil foto, tanpa chat bolak-balik."
          />
        </Container>
        <div className="mt-10 md:mt-0">
          <HowItWorksStepper steps={STUDIO_STEPS} />
        </div>
      </section>

      {/* Studio partner */}
      <Section id="studio">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Studio partner" title="Studio yang sudah memakai AndStudio." />
          </div>
          <div className="mt-10">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="aspect-[4/3] w-full rounded-card" />
                ))}
              </div>
            ) : studios.length === 0 ? (
              <p className="rounded-card border border-line p-8 text-center text-sm text-muted">
                Belum ada studio partner yang terdaftar.
              </p>
            ) : (
              <PartnerGrid studios={studios as PartnerStudio[]} />
            )}
          </div>
        </Container>
      </Section>

      {/* Statistik */}
      {!statsLoading && statItems.length > 0 && (
        <section className="border-y border-line py-16">
          <Container>
            <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {statItems.map((s) => (
                <div key={s.label}>
                  <dt className="text-sm text-muted">{s.label}</dt>
                  <dd className="mt-1 text-4xl font-semibold tracking-tight tabular-nums text-ink">
                    {s.kind === "rating" ? (
                      <>
                        {Number(s.value).toLocaleString("id-ID", { maximumFractionDigits: 1 })}
                        <span className="text-lg text-muted">/5</span>
                      </>
                    ) : (
                      <CountUp to={Number(s.value)} />
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      )}

      {/* CTA penutup */}
      <Section>
        <Container size="lg">
          <Reveal className="rounded-card border border-line bg-surface px-6 py-14 text-center sm:px-14">
            <h2 className="text-3xl font-semibold tracking-tight text-ink text-balance sm:text-4xl">
              Siapkan halaman booking studio Anda hari ini.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Coba semua fitur selama 14 hari. Tidak perlu kartu kredit untuk mendaftar.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/daftar" size="lg">
                Mulai Trial 14 Hari
              </Button>
              <Button href="/pricing" size="lg" variant="ghost">
                Lihat harga <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
