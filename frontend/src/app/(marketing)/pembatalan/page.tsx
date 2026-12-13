import type { Metadata } from "next";
import Link from "next/link";
import { Gap, LegalDoc, LegalSection } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Pembatalan & Refund",
  description: "Apa yang terjadi jika pesanan tidak dibayar, dibatalkan, atau perlu pindah jadwal.",
};

export default function PembatalanPage() {
  return (
    <LegalDoc
      current="/pembatalan"
      title="Pembatalan & Refund"
      intro="Ringkasan apa yang terjadi jika pesanan tidak jadi dibayar, Anda ingin membatalkan, atau perlu pindah jadwal."
    >
      <LegalSection id="belum-bayar" title="1. Pesanan yang belum dibayar">
        <p>
          Pesanan yang tidak dibayar dalam batas waktu (15 menit, bisa diperpanjang 15 menit) dibatalkan otomatis tanpa biaya. Jam yang Anda
          pilih dibuka lagi untuk orang lain.
        </p>
      </LegalSection>

      <LegalSection id="sudah-bayar" title="2. Membatalkan setelah membayar">
        <p>
          Pembatalan dan refund belum bisa dilakukan sendiri lewat situs. Hubungi studio tempat Anda memesan; kontaknya ada di halaman
          studio dan halaman pesanan.
        </p>
        <p>
          <Gap>aturan refund: apakah pembayaran sebagian (30%) bisa dikembalikan, batas waktu pembatalan sebelum sesi, potongan biaya, cara dan lama pengembalian dana</Gap>
        </p>
      </LegalSection>

      <LegalSection id="pindah-jadwal" title="3. Pindah jadwal">
        <p>Pindah jadwal belum tersedia lewat situs. Hubungi studio untuk mengatur jadwal baru selama jamnya masih kosong.</p>
      </LegalSection>

      <LegalSection id="studio-batal" title="4. Jika studio membatalkan">
        <p>
          <Gap>apa yang didapat klien jika studio membatalkan sesi: refund penuh, jadwal ulang, atau pilihan keduanya</Gap>
        </p>
      </LegalSection>

      <LegalSection id="bantuan" title="5. Butuh bantuan">
        <p>
          Cek status pesanan Anda di halaman{" "}
          <Link href="/pesanan" className="font-medium text-accent underline underline-offset-4">
            Cek Pesanan
          </Link>
          . Jika studio tidak merespons, hubungi kami di <Gap>email atau nomor WhatsApp layanan pelanggan</Gap>.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
