export type PhoneScreen = "slots" | "payment" | "confirmation" | "delivery";

export type Step = { title: string; desc: string; screen: PhoneScreen };

/** Empat langkah dari sisi studio, dipakai di beranda dan /how-it-works. */
export const STUDIO_STEPS: Step[] = [
  {
    title: "Klien booking sendiri",
    desc: "Klien memilih paket dan slot kosong dari halaman studio Anda, tanpa perlu chat bolak-balik.",
    screen: "slots",
  },
  {
    title: "DP masuk via Midtrans",
    desc: "Klien membayar DP 30% atau lunas. Pesanan terkonfirmasi begitu pembayaran diterima.",
    screen: "payment",
  },
  {
    title: "Konfirmasi WA terkirim otomatis",
    desc: "Begitu pembayaran masuk, klien menerima konfirmasi jadwal di WhatsApp.",
    screen: "confirmation",
  },
  {
    title: "Link hasil foto dikirim ke WA",
    desc: "Tempel link Google Drive di dashboard, sistem mengirimkannya ke WhatsApp klien.",
    screen: "delivery",
  },
];
