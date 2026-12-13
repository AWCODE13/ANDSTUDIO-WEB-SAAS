import type { Metadata } from "next";
import { CalendarCheck, ShieldCheck, Smile } from "lucide-react";
import { HowItWorksStepper } from "@/components/marketing/HowItWorksStepper";
import { STUDIO_STEPS } from "@/components/marketing/steps";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Cara Kerja",
  description: "Alur reservasi studio foto dengan AndStudio, dari klien memilih slot sampai link hasil foto terkirim ke WhatsApp.",
};

const FULL_STEPS = [
  {
    title: "Klien pilih jadwal sendiri",
    desc: "Klien membuka halaman studio Anda, lalu memilih paket dan slot yang masih kosong. Harga dan nominal DP terlihat sebelum memesan.",
  },
  {
    title: "Bayar DP 30% atau lunas",
    desc: "Klien membayar lewat Midtrans: transfer bank, e-wallet, QRIS, atau kartu. Slot dikunci saat booking dibuat, dan pesanan terkonfirmasi begitu pembayaran diterima.",
  },
  {
    title: "Tim studio menerima notifikasi",
    desc: "Booking baru muncul di dashboard dan sebagai notifikasi in-app, lengkap dengan jadwal dan catatan klien.",
  },
  {
    title: "Sesi foto berjalan tertib",
    desc: "Setiap sesi punya jam mulai dan selesai yang jelas, jadi tidak ada jadwal yang bentrok.",
  },
  {
    title: "Tempel link Google Drive",
    desc: "Setelah sesi, unggah hasil foto ke Google Drive Anda seperti biasa, lalu tempel link-nya di halaman pesanan di dashboard.",
  },
  {
    title: "Link terkirim ke WhatsApp klien",
    desc: "Sistem mengirim link hasil foto ke WhatsApp klien. Anda tidak perlu membuka chat satu per satu.",
  },
];

const BENEFITS = [
  {
    icon: CalendarCheck,
    title: "Efisiensi waktu",
    desc: "Admin tidak perlu lagi mencocokkan jadwal dan bukti transfer lewat chat.",
  },
  {
    icon: ShieldCheck,
    title: "Pembayaran terjamin",
    desc: "Klien membayar DP sebelum jadwal terkonfirmasi, jadi tidak ada slot yang ditahan tanpa kepastian.",
  },
  {
    icon: Smile,
    title: "Klien puas",
    desc: "Klien bisa melihat harga, jadwal, dan status pembayarannya kapan saja dari halaman pesanan.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="pb-10 pt-16 sm:pt-24">
        <Container size="lg">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Cara kerja</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink text-balance sm:text-5xl">
              Dari booking sampai hasil foto, tanpa chat bolak-balik.
            </h1>
            <p className="mt-5 text-lg text-muted text-pretty">
              Klien memesan dan membayar sendiri. Anda menerima jadwal yang sudah pasti, lalu mengirim hasil foto dari satu dashboard.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-line bg-surface/40 py-16 md:py-0">
        <HowItWorksStepper steps={STUDIO_STEPS} />
      </section>

      <Section>
        <Container size="lg">
          <SectionHeading eyebrow="Alur lengkap" title="Enam langkah dalam satu sesi." />
          <RevealGroup className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {FULL_STEPS.map((s, i) => (
              <RevealItem key={s.title} className="bg-canvas p-6">
                <span className="font-mono text-sm tabular-nums text-accent">0{i + 1}</span>
                <h3 className="mt-3 font-medium text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </Section>

      <Section tone="raised">
        <Container size="lg">
          <SectionHeading eyebrow="Manfaat" title="Yang berubah untuk studio Anda." />
          <RevealGroup className="mt-12 grid gap-8 sm:grid-cols-3">
            {BENEFITS.map((b) => (
              <RevealItem key={b.title}>
                <b.icon className="size-5 text-accent" aria-hidden />
                <h3 className="mt-4 font-medium text-ink">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{b.desc}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </Section>

      <Section>
        <Container size="md" className="text-center">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-ink text-balance">Coba alurnya di studio Anda.</h2>
            <p className="mx-auto mt-3 max-w-lg text-muted">Trial 14 hari dengan semua fitur. Tidak perlu kartu kredit.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/daftar" size="lg">
                Mulai Trial 14 Hari
              </Button>
              <Button href="/pricing" size="lg" variant="secondary">
                Lihat harga
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
