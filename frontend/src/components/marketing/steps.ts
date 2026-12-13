export type PhoneScreen = "slots" | "payment" | "confirmation" | "delivery";

export type Step = { title: string; desc: string; screen: PhoneScreen };

/** Empat langkah dari sisi studio, dipakai di beranda dan /how-it-works. */
export const STUDIO_STEPS: Step[] = [
  {
    title: "Klien Pilih Jadwal Mandiri",
    desc: "Calon klien membuka link studio Anda, melihat foto, lalu memilih paket dan jam kosong tanpa antre chat.",
    screen: "slots",
  },
  {
    title: "Pembayaran DP Instan",
    desc: "Invoice Midtrans terbit otomatis. Klien bayar sebagian 30% atau lunas lewat QRIS, transfer, atau e-wallet.",
    screen: "payment",
  },
  {
    title: "Konfirmasi Otomatis",
    desc: "Begitu pembayaran masuk, klien menerima konfirmasi jadwal di WhatsApp.",
    screen: "confirmation",
  },
  {
    title: "Kirim Link Hasil Foto",
    desc: "Setelah sesi, tempel tautan Google Drive di dashboard. Sistem mengirimkannya ke WhatsApp klien.",
    screen: "delivery",
  },
];
