"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { getBaseUrl, api } from "@/lib/api";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8000";
import { CountUp } from "@/components/motion/CountUp";
import { Button } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { Skeleton } from "@/components/Skeleton";
import { AlbumWall } from "@/components/marketing/AlbumWall";
import { HowItWorksStepper } from "@/components/marketing/HowItWorksStepper";
import { PartnerGrid, type PartnerStudio } from "@/components/marketing/PartnerGrid";
import { STUDIO_STEPS } from "@/components/marketing/steps";

/** Enam fitur yang benar-benar ada di sistem (audit klaim, spec §3a). Fitur pertama paling penting. */
const FEATURES = [
  {
    tag: "Jadwal anti-bentrok",
    title: "Kalender Slot Real-Time",
    desc: "Klien memesan langsung dari kalender yang hanya menampilkan jam kosong. Jam yang sudah dipesan otomatis tertutup, tanpa konfirmasi manual berulang lewat chat.",
  },
  {
    tag: "Payment gateway",
    title: "Otomasi Kasir & Midtrans",
    desc: "Opsi DP 30% atau lunas via QRIS, VA, dan e-wallet. Status pesanan diperbarui otomatis begitu pembayaran berhasil.",
  },
  {
    tag: "Katalog & pricing",
    title: "Katalog Paket",
    desc: "Tampilkan paket wisuda, self photo, hingga portrait lengkap dengan foto, durasi, dan harga yang jelas.",
  },
  {
    tag: "Integrasi WhatsApp",
    title: "Notifikasi & File Delivery",
    desc: "Konfirmasi booking terkirim otomatis ke WhatsApp klien. Setelah sesi, tempel tautan Google Drive di dashboard dan sistem mengirimkannya ke klien.",
  },
  {
    tag: "Pembukuan studio",
    title: "Laporan Finansial & Kasir",
    desc: "Pantau pemasukan, pengeluaran, dan penarikan dana studio dalam satu dashboard.",
  },
  {
    tag: "Layanan klien",
    title: "Cek Pesanan Mandiri",
    desc: "Klien cek status pesanan dan bayar sisa tagihan sendiri memakai kode pesanan, tanpa menghubungi admin.",
  },
];

const HERO_PRINTS = ["/album/kavia-03.jpg", "/album/kavia-07.jpg", "/album/kavia-12.jpg"];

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


  const statItems = stats
    ? [
        { label: "Studio Partner", value: stats.studio_partners, suffix: "" },
        { label: "Total Reservasi", value: stats.total_bookings, suffix: "" },
        { label: "Kepuasan Klien", value: stats.client_satisfaction, suffix: "/5" },
        { label: "Bulan Beroperasi", value: stats.uptime_months, suffix: "" },
      ].filter((s) => Number(s.value) > 0)
    : [];

  return (
    <>
      {/* Hero: gradasi tipis satu warna menandai titik masuk halaman */}
      <section className="wash-hero overflow-clip">
        <Container className="grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
          <div className="max-w-xl">
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink text-balance sm:text-5xl lg:text-[3.6rem]">
              Klien booking dan bayar sendiri. <span className="text-accent">Anda tinggal memotret.</span>
            </h1>
            <p className="mt-5 text-lg text-muted text-pretty">
              Halaman booking untuk studio foto: klien pilih paket, pilih jam yang masih kosong, bayar DP lewat Midtrans, lalu dapat konfirmasi di WhatsApp.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/daftar" size="lg">
                Coba gratis 14 hari
              </Button>
              <Button href="#cara-kerja" size="lg" variant="secondary">
                Lihat alur klien
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {["Tanpa kartu kredit", "QRIS, transfer, e-wallet", "Konfirmasi otomatis di WA"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-success" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto h-[340px] w-full max-w-[460px] sm:h-[420px]" aria-hidden>
            <div className="print absolute left-[4%] top-[12%] w-[44%] rotate-[-8deg]">
              <img src={HERO_PRINTS[0]} alt="" width={300} height={375} className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="print absolute right-[2%] top-[2%] w-[46%] rotate-[6deg]">
              <img src={HERO_PRINTS[1]} alt="" width={300} height={375} className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="print absolute left-[26%] top-[30%] z-10 w-[50%] rotate-[-1deg]">
              <img src={HERO_PRINTS[2]} alt="" width={320} height={400} fetchPriority="high" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="absolute bottom-[2%] left-0 z-20 rounded-[12px] border border-line bg-surface px-4 py-3 shadow-[0_12px_30px_-16px_rgb(10_14_40/0.5)]">
              <p className="text-xs font-semibold text-success">Booking baru</p>
              <p className="text-sm font-bold text-ink">Graduation Basic</p>
              <p className="text-xs text-muted">Contoh notifikasi di dashboard</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Fitur: daftar bergaris dua kolom, fitur pertama paling besar */}
      <section id="fitur" className="scroll-mt-20 py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Standar arsitektur studio"
            title="Fitur Operasional Siap Pakai"
            description="Seluruh kebutuhan manajemen studio fotografi dirancang khusus untuk menghemat waktu dan meningkatkan kepuasan pelanggan."
          />
          <ul className="mt-10 grid border-t border-line sm:grid-cols-2 sm:gap-x-12">
            {FEATURES.map((f, i) => (
              <li key={f.title} className={i === 0 ? "border-b border-line py-7 sm:col-span-2" : "border-b border-line py-6"}>
                <p className="text-sm font-medium text-muted">{f.tag}</p>
                <h3 className={i === 0 ? "mt-1 text-2xl font-bold text-ink sm:text-3xl" : "mt-1 text-lg font-bold text-ink"}>{f.title}</h3>
                <p className={i === 0 ? "mt-2 max-w-3xl text-base text-muted" : "mt-1.5 text-sm text-muted"}>{f.desc}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <AlbumWall />

      {/* Direktori studio */}
      <section id="studio" className="scroll-mt-20 py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Direktori mitra"
            title="Studio yang Menggunakan And Studio"
            description="Jelajahi paket sesi foto nyata dan rasakan kemudahan sistem pemesanan yang dirasakan oleh pelanggan mereka."
          />
          <div className="mt-10">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-72 w-full rounded-card" />
                ))}
              </div>
            ) : studios.length === 0 ? (
              <p className="rounded-card border border-dashed border-line-strong p-8 text-center text-sm text-muted">
                Daftar studio belum bisa dimuat. Muat ulang halaman atau coba lagi nanti.
              </p>
            ) : (
              <PartnerGrid studios={studios as PartnerStudio[]} />
            )}
          </div>
        </Container>
      </section>

      {/* Alur: HP 3D yang berputar saat di-scroll (desktop) */}
      <section id="cara-kerja" className="scroll-mt-20 border-y border-line bg-surface pb-20 pt-20 sm:pt-24 md:pb-0">
        <Container>
          <SectionHeading
            eyebrow="Alur terstruktur"
            title="Pengalaman Reservasi Mulus"
            description="Otomasi dari saat pelanggan memilih jadwal hingga tautan galeri foto diterima tanpa hambatan."
          />
        </Container>
        <div className="mt-10 md:mt-0">
          <HowItWorksStepper steps={STUDIO_STEPS} />
        </div>
      </section>

      {/* Statistik: hanya angka asli dari /api/stats yang lebih dari 0 */}
      <section id="statistik" className="scroll-mt-20 py-20">
        <Container>
          <SectionHeading eyebrow="Statistik" title="Angka langsung dari sistem" />
          {statsLoading ? (
            <Skeleton className="mt-8 h-20 w-full max-w-2xl rounded-card" />
          ) : statItems.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Angka akan tampil setelah ada pesanan pertama.</p>
          ) : (
            <dl className="mt-8 grid grid-cols-2 gap-8 md:grid-cols-4">
              {statItems.map((s) => (
                <div key={s.label}>
                  <dd className="text-4xl font-extrabold tracking-tight tabular-nums text-ink">
                    {s.suffix ? Number(s.value).toLocaleString("id-ID", { maximumFractionDigits: 1 }) : <CountUp to={Number(s.value)} />}
                    {s.suffix && <span className="text-lg text-muted">{s.suffix}</span>}
                  </dd>
                  <dt className="mt-1 text-sm text-muted">{s.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </section>

      {/* Ajakan daftar: gradasi tipis menandai titik aksi */}
      <section className="pb-20">
        <Container>
          <div className="wash-cta flex flex-col gap-8 rounded-[18px] px-6 py-12 sm:px-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold opacity-80">Mulai transformasi digital</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Siap Mengoperasikan Studio Tanpa Ribet Chat?
              </h2>
              <p className="mt-3 opacity-85">
                Beralih ke sistem reservasi mandiri dan pembukuan otomatis. Uji coba gratis 14 hari tanpa komitmen.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a
                href="/daftar"
                className="inline-flex h-12 items-center justify-center rounded-[10px] bg-canvas px-6 font-semibold text-ink transition-opacity hover:opacity-90"
              >
                Daftarkan Studio Anda
              </a>
              <a
                href={`${APP_URL}/login`}
                className="inline-flex h-12 items-center justify-center rounded-[10px] border border-current/40 px-6 font-semibold transition-colors hover:bg-white/10"
              >
                Masuk ke Dashboard
              </a>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
