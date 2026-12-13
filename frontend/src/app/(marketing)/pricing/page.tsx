import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { cn } from "@/components/ui/cn";

export const metadata: Metadata = {
  title: "Harga",
  description: "Plan Free Rp 0 dan Pro Rp 299.000/bulan untuk studio foto. Trial 14 hari tanpa kartu kredit.",
};

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8000";

type Value = string | boolean;

const FEATURES: { label: string; free: Value; pro: Value }[] = [
  { label: "Jumlah paket foto", free: "3 paket", pro: "Tanpa batas" },
  { label: "Booking per bulan", free: "50 booking", pro: "Tanpa batas" },
  { label: "Kirim link foto via WA", free: true, pro: true },
  { label: "Laporan keuangan", free: true, pro: true },
  { label: "Prioritas support", free: false, pro: true },
];

const PLANS = [
  {
    key: "free" as const,
    name: "Free",
    price: "Rp 0",
    period: "selamanya",
    desc: "Untuk studio yang baru mulai menerima booking online.",
    cta: "Mulai gratis",
    variant: "secondary" as const,
  },
  {
    key: "pro" as const,
    name: "Pro",
    price: "Rp 299.000",
    period: "/ bulan",
    desc: "Untuk studio dengan banyak paket dan jadwal yang padat.",
    cta: "Mulai trial Pro",
    variant: "primary" as const,
  },
];

const FAQ = [
  {
    q: "Apa yang terjadi setelah trial 14 hari habis?",
    a: "Akun Anda beralih ke Plan Free, bukan dinonaktifkan. Dashboard tetap bisa dipakai dengan batas 3 paket foto dan 50 booking per bulan. Upgrade ke Pro kapan saja untuk membuka batas tersebut.",
  },
  {
    q: "Bagaimana cara membayar langganan Pro?",
    a: "Tagihan dibayar lewat Midtrans dengan virtual account, e-wallet, QRIS, atau kartu. Invoice dibuat otomatis setiap bulan.",
  },
  {
    q: "Apakah ada biaya tambahan per booking?",
    a: "Tidak ada potongan persentase per booking dari AndStudio. Yang berlaku hanya biaya transaksi standar dari Midtrans.",
  },
  {
    q: "Bagaimana jika tagihan Pro terlambat dibayar?",
    a: "Ada masa tenggang 7 hari setelah invoice dibuat, dan selama itu akses Pro tetap penuh. Setelah 7 hari, akun beralih ke Plan Free sampai tagihan dilunasi.",
  },
];

function Cell({ value }: { value: Value }) {
  if (value === true) return <Check className="mx-auto size-4 text-accent" aria-label="Termasuk" />;
  if (value === false) return <Minus className="mx-auto size-4 text-muted" aria-label="Tidak termasuk" />;
  return <span className="text-sm text-ink">{value}</span>;
}

export default function PricingPage() {
  return (
    <>
      <section className="pb-12 pt-16 sm:pt-24">
        <Container size="lg">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Harga</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink text-balance sm:text-5xl">Mulai gratis, upgrade saat studio Anda ramai.</h1>
            <p className="mt-5 text-lg text-muted">Semua akun baru mendapat trial 14 hari. Tidak perlu kartu kredit untuk mendaftar.</p>
          </Reveal>
        </Container>
      </section>

      <section className="pb-20">
        <Container size="lg">
          <div className="grid gap-5 md:grid-cols-2">
            {PLANS.map((p) => (
              <Reveal
                key={p.key}
                className={cn(
                  "flex flex-col rounded-card border bg-surface p-7",
                  p.key === "pro" ? "border-accent/60" : "border-line",
                )}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium text-ink">{p.name}</h2>
                  {p.key === "pro" && <Badge tone="accent">Paling lengkap</Badge>}
                </div>
                <p className="mt-4">
                  <span className="text-4xl font-semibold tracking-tight tabular-nums text-ink">{p.price}</span>{" "}
                  <span className="text-sm text-muted">{p.period}</span>
                </p>
                <p className="mt-2 text-sm text-muted">{p.desc}</p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {FEATURES.map((f) => {
                    const v = f[p.key];
                    if (v === false) return null;
                    return (
                      <li key={f.label} className="flex items-center gap-2.5 text-ink">
                        <Check className="size-4 shrink-0 text-accent" aria-hidden />
                        {typeof v === "string" ? `${f.label}: ${v}` : f.label}
                      </li>
                    );
                  })}
                </ul>
                <Button href={`/daftar?plan=${p.key}`} variant={p.variant} className="mt-8 w-full">
                  {p.cta}
                </Button>
              </Reveal>
            ))}
          </div>

          {/* Tabel perbandingan */}
          <div className="mt-14 overflow-x-auto rounded-card border border-line">
            <table className="w-full min-w-[420px] text-left">
              <caption className="sr-only">Perbandingan fitur Plan Free dan Pro</caption>
              <thead>
                <tr className="border-b border-line text-sm">
                  <th scope="col" className="p-4 font-medium text-muted">
                    Fitur
                  </th>
                  <th scope="col" className="w-32 p-4 text-center font-medium text-ink">
                    Free
                  </th>
                  <th scope="col" className="w-32 p-4 text-center font-medium text-ink">
                    Pro
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {FEATURES.map((f) => (
                  <tr key={f.label}>
                    <th scope="row" className="p-4 text-sm font-normal text-ink">
                      {f.label}
                    </th>
                    <td className="p-4 text-center">
                      <Cell value={f.free} />
                    </td>
                    <td className="p-4 text-center">
                      <Cell value={f.pro} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <Section tone="raised">
        <Container size="md">
          <SectionHeading title="Pertanyaan seputar harga" />
          <div className="mt-8">
            <Accordion items={FAQ} />
          </div>
          <p className="mt-10 text-sm text-muted">
            Sudah punya akun studio?{" "}
            <a href={`${appUrl}/login`} className="font-medium text-accent hover:text-accent-hover">
              Masuk di sini
            </a>
          </p>
        </Container>
      </Section>
    </>
  );
}
