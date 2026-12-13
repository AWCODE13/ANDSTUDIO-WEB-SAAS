import type { Metadata } from "next";
import { Gap, LegalDoc, LegalSection } from "@/components/legal/LegalDoc";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Data apa yang dikumpulkan AndStudio, untuk apa dipakai, dan kepada siapa dibagikan.",
};

export default function PrivasiPage() {
  return (
    <LegalDoc
      current="/privasi"
      title="Kebijakan Privasi"
      intro="Halaman ini menjelaskan data apa yang kami simpan saat Anda memesan sesi foto atau memakai dashboard studio, untuk apa data itu dipakai, dan siapa saja yang bisa melihatnya."
    >
      <LegalSection id="data-klien" title="1. Data klien yang kami simpan">
        <ul>
          <li>Nama, email, dan nomor WhatsApp yang Anda isi saat memesan, beserta catatan pesanan bila ada.</li>
          <li>Rincian pesanan: studio, paket, tanggal, jam, kode pesanan, dan status pesanan.</li>
          <li>Rincian pembayaran: jumlah, status, dan waktu pembayaran. Data kartu dan rekening tidak kami simpan; semuanya diproses Midtrans.</li>
          <li>Ulasan yang Anda tulis.</li>
        </ul>
      </LegalSection>

      <LegalSection id="data-studio" title="2. Data pemilik studio">
        <ul>
          <li>Nama, email, dan kata sandi akun (disimpan dalam bentuk terenkripsi).</li>
          <li>Profil studio, paket, foto paket, dan jadwal.</li>
          <li>Rekening bank untuk pencairan dana.</li>
          <li>Catatan masuk akun (alamat IP, jenis peramban, dan waktu) untuk keamanan.</li>
        </ul>
      </LegalSection>

      <LegalSection id="penggunaan" title="3. Untuk apa data dipakai">
        <ul>
          <li>Memproses pesanan dan pembayaran Anda.</li>
          <li>Mengirim konfirmasi pesanan, status pembayaran, dan link hasil foto lewat WhatsApp.</li>
          <li>Menampilkan pesanan kepada studio tempat Anda memesan, supaya mereka bisa menyiapkan sesi.</li>
          <li>Menjaga keamanan akun dan mencegah penyalahgunaan.</li>
        </ul>
        <p>Kami tidak menjual data Anda dan tidak memakainya untuk iklan.</p>
      </LegalSection>

      <LegalSection id="pihak-lain" title="4. Siapa saja yang menerima data">
        <ul>
          <li>Studio tempat Anda memesan: melihat nama, kontak, dan rincian pesanan Anda.</li>
          <li>Midtrans: memproses pembayaran online.</li>
          <li>Fonnte: layanan pengiriman pesan WhatsApp.</li>
          <li>Penyedia server tempat aplikasi berjalan.</li>
        </ul>
      </LegalSection>

      <LegalSection id="cookie" title="5. Cookie dan penyimpanan di perangkat">
        <p>
          Kami memakai cookie sesi untuk login dan keamanan formulir, serta penyimpanan lokal di peramban untuk mengingat pilihan tema
          terang atau gelap. Kami tidak memakai cookie iklan atau pelacak pihak ketiga.
        </p>
      </LegalSection>

      <LegalSection id="hak" title="6. Hak Anda">
        <p>
          Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda dapat meminta salinan, koreksi, atau penghapusan
          data Anda dengan menghubungi <Gap>email atau nomor WhatsApp untuk permintaan data</Gap>.
        </p>
        <p>
          Data pesanan disimpan selama <Gap>lama penyimpanan data pesanan</Gap>, lalu dihapus atau dianonimkan.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
