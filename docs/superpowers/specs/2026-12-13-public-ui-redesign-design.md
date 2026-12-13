# Redesign UI Publik AndStudio — Dokumen Desain

Tanggal: 2026-12-13 · Branch: `feat/redesign-ui-publik` · Cakupan: `frontend/` (Next.js)

## 1. Maksud & alasan

UI publik sekarang dibuat sambil coba-coba. Hasilnya ramai dan tidak konsisten: background shader WebGL biru, judul campuran sans + serif miring, nav pill bercahaya, tombol berbingkai bintang animasi, aksen hijau di halaman studio, dan token warna yang tidak cocok dengan `frontend/DESIGN.md`.

Tujuannya tampilan yang **bersih, elegan, dan fungsional**:
- Pemilik studio yang membuka landing harus langsung percaya ini produk serius, lalu mendaftar trial.
- Pelanggan yang booking dan membayar harus bisa menyelesaikannya tanpa bingung.

Efek **3D yang terikat scroll** dipakai sebagai daya tarik di halaman marketing saja.

## 2. Sasaran, bukan sasaran, anti-sasaran

**Sasaran**
- Satu sistem desain untuk 12 rute publik (daftar di §5).
- Efek 3D scroll di 3–4 momen pada halaman marketing.
- Alur pelanggan (studio → paket → booking → pesanan → bayar) jelas: harga, DP, jadwal, status, dan tombol aksi gampang ditemukan.
- Kode dekoratif lama dihapus, kira-kira 3.500 baris.
- `DESIGN.md` diperbarui sesuai sistem baru.

**Bukan sasaran**
- Portal admin studio dan superadmin (Laravel Blade). Itu proyek terpisah.
- Perubahan backend atau API, logika booking/pembayaran, dan `src/lib/api.ts`. Satu-satunya pengecualian: teks daftar fitur di `Tenant::planFeatures()` (lihat §10a).
- Fitur baru atau perubahan copy besar. Copy hanya dirapikan seperlunya mengikuti layout baru.
- Model 3D sungguhan (three.js / R3F).

**Anti-sasaran** (gagal walaupun secara teknis jalan)
- Booking, pembayaran Midtrans Snap, perpanjang deadline, bayar sisa, atau cek pesanan ada yang rusak atau berubah perilaku.
- Animasi yang membuat halaman tersendat di HP kelas menengah, atau menunda konten utama tampil.
- Tampilan yang terlihat seperti template generik: glow di mana-mana, gradien ungu, kartu kaca berlapis-lapis.
- Animasi di alur pembayaran yang mengalihkan perhatian dari angka dan tombol bayar.

## 3. Kendala

- Next.js 16.4.6 (App Router, `cacheComponents`, `partialPrefetching`), React 19.3, Tailwind v4. **Sebelum menulis kode, baca panduan di `frontend/node_modules/next/dist/docs/`** (lihat `frontend/AGENTS.md`).
- Library yang sudah terpasang: `motion` v14, `gsap` 3.15 + `@gsap/react`, `lucide-react`, `date-fns`.
- Halaman studio, paket, dan pesanan memakai pola `page.tsx` (server, ±22 baris) + `*-view.tsx` (client). Pola ini dipertahankan.
- Hormati `prefers-reduced-motion`: semua efek 3D dan scroll mati, konten langsung tampil.
- Mobile (< 768px): efek 3D disederhanakan (tanpa pin/sticky panjang, tanpa rotasi besar).
- Tidak ada test frontend. Verifikasi dilakukan dengan menjalankan alur di browser terhadap backend lokal (lihat §8).

## 4. Pendekatan yang dipertimbangkan

**Cara merombak**
- **A. Rombak di tempat — DIPILIH.** Token baru di `globals.css`, beberapa komponen dasar buatan sendiri, lalu tiap halaman ditulis ulang tampilannya. State, fetch, dan handler tetap seperti sekarang. Aman untuk alur yang sudah jalan dan bisa diverifikasi per halaman.
- B. Komponen dasar dari shadcn/ui (`components.json` sudah ada). Ditolak: menambah dependensi Radix, dan gaya bawaannya harus dirombak supaya tidak terlihat seperti template.
- C. Bikin ulang frontend dari nol. Ditolak: logika booking dan pembayaran yang sudah jalan ikut hilang.

**Mesin animasi**
- **GSAP ScrollTrigger + Motion — DIPILIH oleh pemilik.**
  - GSAP (`@gsap/react` `useGSAP`, plugin ScrollTrigger) untuk momen 3D yang terikat scroll dan bagian yang di-pin.
  - Motion untuk animasi masuk, hover, transisi halaman, dan interaksi kecil di UI.
  - Pembagian ini wajib ditaati supaya kedua library tidak menganimasikan elemen yang sama.
- Motion saja + CSS sticky: lebih ringan, tapi tidak dipilih.
- three.js: ditolak. Terlalu berat, butuh aset model 3D, dan berlebihan.

## 5. Inventaris rute

| Kelompok | Rute | File | Perlakuan |
|---|---|---|---|
| Marketing | `/` | `app/page.tsx` | Penuh, dengan momen 3D |
| Marketing | `/how-it-works` | `app/how-it-works/page.tsx` | Penuh, dengan momen 3D |
| Marketing | `/pricing` | `app/pricing/page.tsx` | Tenang, reveal halus |
| Marketing | `/tentang` | `app/tentang/page.tsx` | Tenang, reveal halus |
| Marketing | `/faq` | `app/faq/page.tsx` | Tenang, accordion |
| Marketing | `/daftar` | `app/daftar/page.tsx` | Form jelas, tanpa 3D |
| Pelanggan | `/studio/[slug]` | `studio-view.tsx` | Katalog, reveal halus |
| Pelanggan | `/studio/[slug]/profil` | `profil-view.tsx` | Reveal halus |
| Pelanggan | `/studio/[slug]/package/[id]` | `package-view.tsx` | Fungsional, galeri sederhana |
| Pelanggan | `/pesanan` | `app/pesanan/page.tsx` | Fungsional |
| Pelanggan | `/pesanan/[code]` | `order-view.tsx` | Fungsional, tanpa animasi dekoratif |
| Pelanggan | `/pesanan/[code]/bayar` | `bayar-view.tsx` | Fungsional, tanpa animasi dekoratif |

Komponen bersama yang ikut dirombak: `Navbar`, `Footer`, `layout.tsx`, `ThemeContext`.

**Dua varian header/footer** (keputusan pemilik):
- **Marketing** (6 rute marketing): nav penuh berisi link bagian/halaman, "Cek Pesanan", CTA "Daftar Studio", dan tombol tema. Footer lengkap.
- **Pelanggan** (`/studio/**`, `/pesanan/**`): header ramping berisi nama studio (atau wordmark AndStudio di `/pesanan` jika studio tidak diketahui), "Cek Pesanan", dan tombol tema. Footer minimal: "Didukung AndStudio" + tautan kecil. Tanpa link marketing, karena halaman ini juga bisa dibuka lewat subdomain studio (`getTenantSubdomain()` di `api.ts`).
- Caranya diserahkan ke builder (route group atau switch berdasarkan pathname di layout). Bar "Pilih jadwal" sticky di mobile ada di bawah layar dan tidak bertabrakan dengan header.

## 6. Sistem desain

**Karakter:** "studio gelap yang tenang". Kanvas gelap netral yang hangat, satu aksen tembaga seperti lampu studio, ruang kosong lega, garis tipis, tanpa glow.

**Warna** (CSS variable di `globals.css`, diekspos ke Tailwind v4 lewat `@theme`)
- Gelap (utama):
  - canvas `#0e0e0d`
  - surface `#161614`
  - surface-2 `#1e1d1b`
  - border `rgb(255 255 255 / 0.08)`
  - ink `#f2f0ec`
  - muted `#a19d95`
  - accent `#c2773a` (tembaga), accent-hover `#d68a4b`
- Status:
  - success `#4f9d69`
  - warning `#c9a227`
  - danger `#c4553f`
  - Dipakai hanya untuk badge status dan pesan, tidak untuk dekorasi.
- Terang: canvas `#f7f5f1`, surface `#ffffff`, ink `#1a1917`, muted `#6b675f`, accent tetap sama.
- Nilai hex di atas adalah titik awal. Builder boleh menyetel ulang demi kontras, dengan syarat WCAG AA untuk teks.

**Tipografi**
- Satu font sans: **Plus Jakarta Sans** (sesuai `DESIGN.md`), via `next/font`.
- Serif (Playfair) hanya untuk wordmark logo. Inter dihapus.
- Angka harga dan kode pesanan memakai `tabular-nums`. Geist Mono dipertahankan untuk kode pesanan.
- Skala ukuran: 12 / 14 / 16 / 18 / 24 / 32 / 48 / 64. Judul hero memakai `clamp()`.

**Bentuk & kedalaman**
- Radius 12px untuk kartu, 999px untuk tombol dan badge.
- Border 1px.
- Bayangan hanya satu tingkat lembut untuk elemen yang mengambang (dropdown, sticky bar).

**Gerak**
- Easing `cubic-bezier(0.22, 1, 0.36, 1)`, durasi 200–400ms untuk UI.
- Hover: angkat 2–4px tanpa glow.

**Tema terang:** tombol ganti tema tetap ada, gelap jadi default. Gelap juga menang atas setelan OS pengunjung (`prefers-color-scheme` tidak lagi dipakai saat belum ada pilihan tersimpan). Ini berarti mengubah init script di `layout.tsx`, `ThemeContext`, dan `viewport.themeColor`. Tema terang jadi target QA kedua. Saat ini tema terang hampir tidak punya style (`globals.css` nyaris tanpa aturan terang), jadi tema terang dibangun dari token di atas.

## 7. Komponen

**Komponen dasar baru** (`src/components/ui/`)
- `Button`: varian primary / secondary / ghost, ukuran sm / md / lg, state loading dan disabled, bisa dirender sebagai `Link`.
- `Card`
- `Badge`: varian netral dan status.
- `Input`, `Textarea`, `Select`, `Field` (label + error)
- `Section` + `Container`: lebar maksimum dan ritme vertikal yang konsisten.
- `Accordion`: untuk FAQ.
- `Skeleton`: ganti gaya yang sekarang, nama dan API dipertahankan.

**Komponen animasi** (`src/components/motion/`)
- `Reveal`: berbasis Motion, menggantikan `Reveal.tsx` yang sekarang.
- `ScrollScene`: wrapper `useGSAP` + ScrollTrigger yang menangani reduced-motion, breakpoint mobile, dan cleanup.

**Dihapus setelah semua pemakainya diganti**
- `ShaderBackground`
- `StarBorder` (+css), `SpecularButton` (+css)
- `ui/pill-nav` + `PillNav.css`
- `DepthCarousel` (+css)
- `SpotlightCard`, `AnimatedBorder`, `TechText`, `StudioDecor`
- `SplitText.jsx` (tidak dipakai)
- Keyframes dan aturan terkait di `globals.css`

**Dipertahankan** (gayanya disesuaikan): `Countdown`, `Badge` (diganti `ui/Badge`), `ScrollToTop`, `ScrollRestoration`.

## 8. Momen 3D scroll (hanya marketing)

1. **Hero `/`: visual produk 3D.** Komposisi mockup UI yang dibangun dengan HTML/CSS (bukan gambar statis):
   - Kartu kalender slot, kartu struk pembayaran Midtrans, dan notifikasi WhatsApp.
   - Ditata dalam perspektif (`perspective` + `rotateX` / `rotateY`, lapisan di kedalaman `translateZ` berbeda).
   - Saat di-scroll (ScrollTrigger scrub), komposisi merata dan menyebar, lalu lapisannya berpisah.
   - Di mobile cukup kemiringan statis ringan dengan fade.
2. **"Cara Kerja" (`/` dan `/how-it-works`): sticky stepper.**
   - Bagian di-pin. Mockup HP di tengah berputar sedikit tiap langkah dan layarnya berganti.
   - Langkahnya dari **sisi studio**, menunjukkan apa yang dikerjakan sistem secara otomatis (keputusan pemilik):
     1. Klien booking sendiri (layar: kalender slot)
     2. DP masuk via Midtrans (layar: notifikasi pembayaran)
     3. Pengingat WA H-1 terkirim (layar: chat WA)
     4. Link hasil foto terkirim otomatis (layar: pesan WA dengan link)
   - Teks langkah di sampingnya ikut aktif.
   - Di beranda, stepper ini menggantikan `WORKFLOW_STEPS` yang sekarang.
   - Di `/how-it-works`, stepper ada di atas, lalu 6 langkah yang sekarang dan bagian "benefits" tetap ada di bawahnya sebagai versi lengkap (copy tetap, tampilannya ikut sistem baru).
   - Di mobile tanpa pin: langkah-langkah ditumpuk vertikal, tiap mockup memakai reveal Motion.
3. **Studio partner `/`:** kartu masuk dengan rotasi 3D ringan (`rotateX` ~8° → 0) dan stagger.
4. **Statistik `/`:** angka menghitung naik saat terlihat (Motion), tanpa 3D.

Halaman lain hanya memakai `Reveal` (fade + naik 12–16px). Halaman `pesanan/[code]` dan `bayar` tanpa reveal dekoratif. Transisi masuk halaman yang sekarang (`animate-page-enter`) tetap boleh dipakai.

## 9. Foto

- Database lokal belum punya foto studio atau paket. Hero tidak bergantung pada foto (§8.1).
- Kartu studio dan paket menampilkan foto dari API jika ada (`resolveMediaUrl`). Kalau tidak ada, pakai **foto stok gratis** (Unsplash/Pexels, lisensi bebas pakai) yang disimpan di `frontend/public/placeholders/`, dipilih stabil berdasarkan id atau kategori. Jangan hotlink.
- Galeri paket (pengganti `DepthCarousel`): gambar utama + thumbnail yang bisa digeser, tanpa efek 3D.

## 10. Alur pelanggan: aturan fungsional

- Di detail paket: harga, DP minimal, durasi, kapasitas, dan tombol "Pilih jadwal" selalu terlihat. Di mobile berupa bar bawah yang sticky.
- Detail pesanan: status pembayaran, sisa tagihan, deadline (`Countdown`), dan tombol bayar atau perpanjang ada di atas, sebelum detail lain.
- Semua state yang ada sekarang harus tetap tampil: loading (skeleton), error, kosong, kedaluwarsa, lunas.
- Perilaku form, validasi, pemanggilan API, dan Midtrans Snap tidak berubah.

## 10a. Audit klaim fitur (keputusan pemilik: hapus klaim yang belum dibangun)

Copy marketing dicocokkan dengan kode backend per 2026-12-13. Aturannya:
- Klaim yang **belum ada di kode** dihapus.
- Klaim yang **sebagian** ditulis ulang sesuai yang benar-benar jalan.
- Copy yang sudah akurat tidak diubah.

Ini pengecualian dari "tanpa perubahan copy besar" di §2. Kalau suatu fitur nanti dibangun, klaimnya boleh dikembalikan.

**Hapus (belum dibangun)**

| Klaim | Lokasi | Bukti |
|---|---|---|
| Custom domain studio (✓ Pro) + FAQ "Bisakah pakai custom domain" | `pricing` (baris fitur + FAQ) | Hanya string `custom_domain` di `Tenant::canUse()`. `canUse()` tidak dipanggil di mana pun, dan tidak ada routing domain atau DNS. |
| WhatsApp Blast otomatis (✓ Pro) | `pricing` | Sama: hanya flag `wa_blast` di `canUse()`, tidak ada fitur broadcast. |
| Add-on (cetak frame, fotografer tambahan, kalkulasi harga add-on) | `/` fitur, `/how-it-works`, FAQ reservasi | Tidak ada model, kolom, atau logika add-on. |
| Pengingat sesi H-1 + instruksi kedatangan via WA | `/` fitur | Scheduler hanya menjalankan `bookings:expire` dan `subscriptions:process`. Tidak ada reminder. |
| Upload foto ke cloud, kompresi & backup otomatis, "cloud storage tersambung" | `/how-it-works`, FAQ upload | Admin hanya menempel link Google Drive (`drive_archive_url`). Tidak ada upload, kompresi, atau backup. |
| Hak akses kasir / fotografer / pemilik terpisah | `/` fitur Multi-Staff | Role hanya `superadmin` / `tenant_admin` / `staff`, tanpa halaman kelola staf. `max_staff` tidak ditegakkan. |
| Multi-Staff "Unlimited" vs "1 admin" | `pricing`, `/daftar` | Sama seperti di atas. |
| Batalkan langganan / downgrade di "Plan & Tagihan" | FAQ pricing | Hanya ada pembatalan **invoice** yang belum dibayar, tidak ada pembatalan langganan. |
| Kwitansi diterbitkan otomatis | `/` fitur Midtrans | Tidak ada kwitansi atau struk. |
| Performa fotografer, rekap mutasi kasir | `/` fitur Laporan | Ada kolom `assigned_photographer_id`, tapi tidak ada laporannya. |
| Notifikasi WhatsApp ke tim studio untuk booking baru | `/how-it-works` | `NewBookingNotification` hanya lewat channel `database` (in-app). |
| Customize warna studio | FAQ setup | Hanya logo, tidak ada kolom warna. |
| Cicilan 0% | FAQ pembayaran | Tidak ada. |
| Video tutorial, live onboarding call, support via chat | FAQ | Belum ada dan tidak bisa diverifikasi. |
| PCI DSS compliance, cloud terenkripsi, multi-region, uptime 99,9% | FAQ, `/how-it-works` benefits, `/tentang` | Tidak bisa dibuktikan. Deploy saat ini Railway + Vercel. |
| Statistik dan timeline karangan: "50 Studio Partner", "5000+ pesanan", ekspansi Jakarta/Bandung, "Platform Nasional" | `/tentang` | Data lokal hanya 1 tenant. Statistik di beranda diambil langsung dari API dan tetap dipakai. |
| Angka tanpa dasar: "Akurasi 100%", "3–5x lebih banyak klien", "Konversi Tinggi" | `/` tag fitur, `/how-it-works` benefits | Diganti label deskriptif. |

**Tulis ulang (sebagian benar)**

| Klaim | Yang benar | Ubah menjadi |
|---|---|---|
| DP 30%, 50%, atau lunas | `BookingController`: hanya `dp` (30%) atau `full` | "DP 30% atau lunas". Berlaku di `/`, `/how-it-works`, README, dan footer/teks lain. |
| Link Google Drive dikirim otomatis "dalam hitungan detik setelah upload" | Admin menempel link setelah pelunasan, lalu WA terkirim otomatis | "Tempel link Google Drive, sistem mengirimkannya ke WhatsApp klien" |
| FAQ biaya: "PRO Rp 199k/bulan, FREE unlimited pesanan" | `BillingController::PRO_PRICE = 299000`, Free 50 booking/bulan | Samakan dengan `pricing`: Rp 299.000/bulan, Free 50 booking/bulan, 3 paket |
| Integrasi Instagram | Hanya menyimpan dan menampilkan handle Instagram di profil | "Tampilkan akun Instagram studio di profil" |
| Notifikasi in-app untuk tim | Ada (channel `database` + `NotificationController`) | Dipertahankan, tanpa "WhatsApp" untuk tim |

**Tetap (sudah sesuai kode):**
- Kalender slot + penguncian (`lockForUpdate`, expire tiap menit)
- Midtrans Snap (QRIS/VA/e-wallet) + webhook
- Kuota Free 3 paket / 50 booking
- Trial 14 hari
- Grace 7 hari + mode Free
- Invoice bulanan otomatis
- Laporan keuangan + pengeluaran + ekspor
- Ulasan
- WA konfirmasi booking dan pembayaran (Fonnte)

**Tabel fitur pricing yang baru:**
- Jumlah paket foto
- Booking per bulan
- Kirim link foto via WA
- Laporan keuangan
- Prioritas support (dipertahankan sebagai janji layanan, bukan fitur teknis)

Baris custom domain, WA blast, dan multi-staff dihapus.

**Ikut diubah di backend (satu-satunya pengecualian dari §2):** `Tenant::planFeatures()` (`app/Models/Tenant.php`), yang dipakai halaman "Plan & Tagihan" admin lewat `BillingController`. Baris "WhatsApp blast", "Custom domain", dan "Multi-staff" dihapus supaya sama dengan halaman pricing publik. Ini hanya perubahan teks, tanpa perubahan logika. Flag `canUse()` dan `quota()['max_staff']` dibiarkan.

## 11. Urutan kerja yang disarankan

1. Fondasi: token, font, `layout.tsx` (hapus shader), `ThemeContext` terang/gelap, komponen dasar `ui/`, Navbar dan Footer baru.
2. Alur pelanggan: studio → profil → paket → pesanan (cari) → pesanan detail → bayar. Verifikasi end-to-end terhadap backend lokal.
3. Marketing: beranda (dengan momen 3D) → cara kerja → harga, tentang, FAQ, daftar.
4. Bersih-bersih: hapus komponen lama dan CSS mati, perbarui `DESIGN.md`, jalankan `npm run build` dan `npm run lint`.

**Verifikasi tiap halaman:**
- Buka di browser, desktop dan mobile 375px, tema gelap dan terang.
- Cek dengan reduced-motion aktif.
- Tidak ada error konsol baru.
- Untuk alur pelanggan: buat booking nyata di backend lokal sampai halaman bayar muncul.

## 12. Diserahkan ke builder

- Nilai hex akhir dan setelan kontras, dalam batas §6.
- Komposisi persis mockup hero dan mockup HP, selama mengikuti §8.
- Pemilihan foto stok.
- Struktur file internal di dalam `components/ui` dan `components/motion`.
- Detail copy mikro (label tombol, teks kosong) asal maknanya tetap.
