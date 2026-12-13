import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Geist_Mono } from "next/font/google";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollRestoration from "@/components/ScrollRestoration";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ANDstudio - Sistem Reservasi Studio Foto",
    template: "%s - ANDstudio",
  },
  description:
    "Platform reservasi studio foto online. Pesan jadwal sesi foto, bayar aman via Midtrans, dan terima hasil foto via WhatsApp.",
  keywords: ["studio foto", "reservasi foto", "wisuda", "self photo", "ANDstudio"],
  openGraph: {
    title: "ANDstudio - Sistem Reservasi Studio Foto",
    description:
      "Kelola reservasi studio foto Anda: katalog paket, kalender jadwal, pembayaran Midtrans, dan kirim hasil foto via WhatsApp.",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f9" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1120" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var r=document.documentElement;r.setAttribute('data-theme',t);r.classList.toggle('dark',t==='dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${jakarta.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-[100dvh] flex flex-col bg-canvas text-ink font-sans overflow-x-clip">
        <ThemeProvider>
          <ScrollRestoration />
          {children}
          <ScrollToTop />
        </ThemeProvider>
      </body>
    </html>
  );
}
