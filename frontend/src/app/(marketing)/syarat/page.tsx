import type { Metadata } from "next";
import Link from "next/link";
import { Gap, LegalDoc, LegalSection } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Aturan pemakaian AndStudio untuk klien yang memesan sesi foto dan pemilik studio yang memakai platform.",
};

export default function SyaratPage() {
  return (
    <LegalDoc
      current="/syarat"
      title="Syarat & Ketentuan"
      intro="Dengan memesan sesi foto atau mendaftarkan studio di AndStudio, Anda menyetujui aturan di bawah ini. Kami menulisnya sesingkat dan sejelas mungkin."
    >
      <LegalSection id="layanan" title="1. Tentang layanan">
        <p>
          AndStudio adalah platform yang dipakai studio foto untuk menerima reservasi dan pembayaran secara online. Sesi foto dilaksanakan
          oleh masing-masing studio. Isi paket, harga, jadwal, dan hasil foto adalah tanggung jawab studio tempat Anda memesan.
        </p>
        <p>
          AndStudio dikelola oleh <Gap>nama badan usaha atau pemilik, beserta alamat</Gap>.
        </p>
      </LegalSection>

      <LegalSection id="pemesanan" title="2. Memesan sesi foto">
        <ul>
          <li>Anda memilih paket, tanggal, dan jam yang masih kosong, lalu mengisi nama, email, dan nomor WhatsApp yang aktif.</li>
          <li>Setiap pesanan mendapat kode pesanan. Simpan kode ini untuk membuka pesanan di halaman Cek Pesanan.</li>
          <li>Pastikan data yang Anda isi benar. Konfirmasi dan link hasil foto dikirim ke nomor WhatsApp tersebut.</li>
        </ul>
      </LegalSection>

      <LegalSection id="pembayaran" title="3. Pembayaran">
        <ul>
          <li>Anda bisa membayar sebagian dulu sebesar 30% dari harga paket, atau langsung lunas.</li>
          <li>Pembayaran online diproses oleh Midtrans. AndStudio tidak menyimpan data kartu atau rekening Anda.</li>
          <li>
            Pembayaran awal harus selesai dalam 15 menit setelah pesanan dibuat. Selama masih menunggu, Anda bisa memperpanjang waktu
            15 menit dari halaman pesanan.
          </li>
          <li>Jika batas waktu terlewat tanpa pembayaran, pesanan dibatalkan otomatis dan jam tersebut dibuka lagi untuk orang lain.</li>
          <li>Sisa pembayaran bisa dibayar online lewat halaman pesanan, atau langsung di studio bila studio menerimanya.</li>
        </ul>
      </LegalSection>

      <LegalSection id="pembatalan" title="4. Pembatalan, pindah jadwal, dan refund">
        <p>
          Aturan lengkapnya ada di halaman{" "}
          <Link href="/pembatalan" className="font-medium text-accent underline underline-offset-4">
            Pembatalan & Refund
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="hasil" title="5. Hasil foto dan ulasan">
        <ul>
          <li>Studio mengirim hasil foto berupa link (misalnya Google Drive) ke WhatsApp Anda dan ke halaman pesanan.</li>
          <li>Setelah sesi, Anda bisa memberi ulasan. Ulasan yang kasar, menyesatkan, atau tidak berkaitan dengan pesanan dapat dihapus.</li>
        </ul>
      </LegalSection>

      <LegalSection id="studio" title="6. Untuk pemilik studio">
        <ul>
          <li>Plan Free gratis. Plan Pro Rp 299.000 per bulan. Akun baru mendapat trial 14 hari.</li>
          <li>Studio bertanggung jawab atas keakuratan paket, harga, jadwal, dan pelaksanaan sesi foto.</li>
          <li>
            Pembayaran dari klien dicairkan ke rekening studio lewat pengajuan penarikan di dashboard. <Gap>potongan biaya dan lama pencairan</Gap>
          </li>
          <li>Kami dapat menonaktifkan studio yang menipu klien atau menyalahgunakan platform.</li>
        </ul>
      </LegalSection>

      <LegalSection id="hukum" title="7. Hukum dan kontak">
        <p>Syarat ini tunduk pada hukum Republik Indonesia. Kami dapat memperbaruinya; tanggal di atas menunjukkan pembaruan terakhir.</p>
        <p>
          Pertanyaan tentang syarat ini: <Gap>email atau nomor WhatsApp layanan pelanggan</Gap>.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
