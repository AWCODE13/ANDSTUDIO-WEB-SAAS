import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Jawaban untuk pertanyaan umum tentang fitur, harga, pembayaran, dan penggunaan AndStudio.",
};

const FAQ_GROUPS = [
  {
    category: "Produk & fitur",
    items: [
      {
        q: "Apa saja fitur utama AndStudio?",
        a: "Kalender slot real-time dengan penguncian jadwal, pembayaran DP 30% atau lunas lewat Midtrans, katalog paket, konfirmasi dan link hasil foto via WhatsApp, laporan keuangan dan pengeluaran, serta ulasan klien di profil studio.",
      },
      {
        q: "Apakah bisa terhubung dengan Instagram?",
        a: "Anda bisa menampilkan akun Instagram studio di halaman profil, sehingga klien bisa langsung melihat portofolio Anda.",
      },
      {
        q: "Bagaimana cara mengirim hasil foto ke klien?",
        a: "Unggah hasil foto ke Google Drive Anda seperti biasa, lalu tempel link-nya di halaman pesanan di dashboard. Sistem mengirimkan link tersebut ke WhatsApp klien.",
      },
    ],
  },
  {
    category: "Harga & pembayaran",
    items: [
      {
        q: "Berapa biaya langganan AndStudio?",
        a: "Ada dua plan. Free gratis selamanya dengan batas 3 paket foto dan 50 booking per bulan. Pro Rp 299.000 per bulan tanpa batas paket dan booking, plus prioritas support. Detailnya ada di halaman Harga.",
      },
      {
        q: "Apakah ada trial gratis?",
        a: "Ya. Setiap akun baru bisa mencoba semua fitur selama 14 hari tanpa kartu kredit.",
      },
      {
        q: "Metode pembayaran apa yang bisa dipakai klien?",
        a: "Semua pembayaran diproses Midtrans: transfer bank (virtual account), e-wallet, QRIS, dan kartu.",
      },
    ],
  },
  {
    category: "Penggunaan & teknis",
    items: [
      {
        q: "Bagaimana cara klien membuat reservasi?",
        a: "Klien membuka link studio Anda, memilih paket, tanggal, dan jam sesi, lalu membayar lewat Midtrans. Slot dikunci saat booking dibuat dan pesanan terkonfirmasi begitu pembayaran diterima.",
      },
      {
        q: "Apakah data klien dan transaksi aman?",
        a: "Koneksi ke AndStudio memakai HTTPS, dan seluruh pembayaran diproses langsung oleh Midtrans. AndStudio tidak menyimpan data kartu klien.",
      },
    ],
  },
  {
    category: "Dukungan & onboarding",
    items: [
      {
        q: "Apakah ada dukungan dalam bahasa Indonesia?",
        a: "Tentu. Tim kami melayani dalam bahasa Indonesia lewat WhatsApp dan email.",
      },
      {
        q: "Bagaimana proses setup awal?",
        a: "Daftar akun, isi data studio (nama, lokasi, jam operasional), unggah logo, buat paket foto, lalu bagikan link halaman studio ke klien.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="pb-6 pt-16 sm:pt-24">
        <Container size="md">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">FAQ</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink text-balance sm:text-5xl">Pertanyaan yang sering diajukan.</h1>
            <p className="mt-5 text-lg text-muted">Tidak menemukan jawabannya? Hubungi kami lewat WhatsApp atau email.</p>
          </Reveal>
        </Container>
      </section>

      <Section className="pt-10 sm:pt-14">
        <Container size="md" className="space-y-14">
          {FAQ_GROUPS.map((g) => (
            <div key={g.category}>
              <h2 className="mb-2 text-sm font-medium uppercase tracking-[0.14em] text-muted">{g.category}</h2>
              <Accordion items={g.items} />
            </div>
          ))}
        </Container>
      </Section>

      <Section tone="raised">
        <Container size="md" className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-ink text-balance">Masih ragu? Coba langsung.</h2>
          <p className="mx-auto mt-3 max-w-lg text-muted">Trial 14 hari dengan semua fitur, tanpa kartu kredit.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button href="/daftar" size="lg">
              Mulai Trial 14 Hari
            </Button>
            <Button href="/how-it-works" size="lg" variant="secondary">
              Lihat cara kerja
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
