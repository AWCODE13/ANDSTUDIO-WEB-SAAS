# Revisi UI Publik (Kaca + Booking Awam) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti tampilan publik ke gaya kaca terang/gelap dan mengganti form booking dengan wizard 4 langkah yang mudah untuk orang awam.

**Architecture:** Restyle di atas `feat/redesign-ui-publik`. Token CSS + utility `.glass` diganti; primitives di `components/ui` ikut; halaman memakai ulang logika yang ada. Wizard booking adalah komponen tampilan baru di atas state `package-view` yang sudah ada.

**Tech Stack:** Next.js 16.4.6 App Router, React 19.3, Tailwind v4, Motion, GSAP ScrollTrigger, Laravel API (tanpa perubahan).

**Spec:** `docs/superpowers/specs/2026-12-13-public-ui-glass-revision-design.md` (revisi atas `2026-12-13-public-ui-redesign-design.md`)

## Global Constraints

- Tidak ada perubahan backend. `payment_option` tetap `dp` / `full`; `handleSubmit`, `handlePayInitial`, `handlePayBalance`, alur Snap tidak berubah.
- Tidak ada oranye/tembaga. Aksen indigo → biru langit.
- Teks tidak pernah langsung di atas foto/gradasi; selalu di atas panel kaca atau latar polos.
- WCAG AA 4,5:1 untuk teks normal di kedua tema, termasuk teks putih di tombol gradasi.
- Tema: ikut `prefers-color-scheme` bila `localStorage.theme` kosong; pilihan manual menang; tanpa kedip.
- `npm run check:claims` harus tetap lolos; tidak ada klaim fitur baru.
- Foto hanya dari Pexels yang dipilih pemilik, diunduh setelah izin.
- Commit hanya di `feat/redesign-ui-publik`; tidak push/merge tanpa izin.

## Review Focus

1. Semua tanggal di `availableSlots` bisa dipilih di 375px dan 1280px (regresi reviewer #1).
2. Wizard layar penuh di HP: tombol kembali Android/browser, scroll body terkunci saat terbuka dan dilepas saat ditutup, keyboard tidak menutupi tombol lanjut.
3. Panel kaca di browser tanpa `backdrop-filter` tetap terbaca.
4. Tema ikut perangkat tanpa kedip; pilihan manual bertahan setelah reload.
5. Snap tetap terbuka dari langkah 4, dari "Bayar sisa", dan dari `/pesanan/[code]/bayar`.

---

### Task R1: Token kaca + tema dua mode

**Files:** Modify `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`, `frontend/src/context/ThemeContext.tsx`, `frontend/DESIGN.md`

- [ ] Ganti nilai token terang/gelap sesuai spec §3 (canvas, surface = warna panel kaca, line, ink, muted, accent indigo, accent-hover, accent-ink, success/warning/danger yang lolos AA). Tambah `--accent-grad-from/to`.
- [ ] Latar gradasi radial di `body` untuk tiap tema.
- [ ] Utility `.glass` (+ `.glass-strong` untuk header/bar bawah) dengan fallback `@supports not (backdrop-filter: blur(1px))`.
- [ ] `themeInitScript` dan `ThemeProvider`: tanpa nilai tersimpan → `matchMedia('(prefers-color-scheme: dark)')`; dengar perubahan media hanya selama belum ada pilihan manual.
- [ ] `viewport.themeColor`: dua entri dengan `media`.
- [ ] Ukur kontras semua pasangan (skrip node kecil di `frontend/scripts/contrast.mjs`, dijalankan manual) → semua ≥ 4,5. Expected: tabel lolos.
- [ ] Verifikasi browser: OS terang + storage kosong → terang tanpa kedip; OS gelap → gelap; toggle → tersimpan setelah reload.
- [ ] Commit `feat(ui): token kaca terang/gelap, tema ikut perangkat`.

### Task R2: Foto stok terpilih

**Files:** Create `frontend/public/placeholders/*.jpg`, `frontend/public/placeholders/CREDITS.md`; Modify `frontend/src/lib/placeholder.ts`

- [ ] Unduh foto Indonesia yang dipilih pemilik dari Pexels (`images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&w=1600`), simpan sebagai `wisuda-1.jpg`, `keluarga-1.jpg`, dst.
- [ ] Foto Kavia (izin dikonfirmasi): pilih ±26 dari `~/Desktop/foto-kavia/semua/`, salin ke `frontend/public/album/kavia-01.jpg`… (lebar 1080 px, `sips -Z 1080`), kredit @kaviagraduation di `frontend/public/album/CREDITS.md`.
- [ ] Data demo lokal: unggah 4–6 foto Kavia per paket Kavia lewat dashboard admin (foto paket), supaya carousel studio/paket berisi foto asli.
- [ ] `placeholderFor(key, kind, category?)`: kelompok foto per kategori (`wisuda`/`graduation`, `self`, lain), fallback hash; hapus `backdrop-*.svg` lama bila tidak dipakai lagi.
- [ ] `CREDITS.md`: id, fotografer, URL halaman Pexels.
- [ ] Commit `feat(ui): foto stok untuk paket dan studio tanpa foto`.

### Task R3: Primitives & komponen kecil

**Files:** Modify `components/ui/Button.tsx`, `Card.tsx`, `Badge.tsx`, `Field.tsx`, `Section.tsx`, `components/ScrollToTop.tsx`, `components/Skeleton.tsx`, `components/PackageGallery.tsx`, `(customer)/**/page.tsx` (fallback); Create `components/ui/WhatsAppButton.tsx`, `lib/labels.ts`

- [ ] `Button`: primary bergradasi aksen, secondary kaca; varian `href` meneruskan `...rest` (reviewer #10).
- [ ] `Card`: default `.glass`, radius 18px.
- [ ] `Field`: `aria-describedby` ke hint/error, `aria-invalid` bila error.
- [ ] `ScrollToTop`: token; sembunyi saat ada bar bawah (atribut `data-bottom-bar` di `body`) (#7).
- [ ] Fallback Suspense di enam `page.tsx` customer → `Skeleton` (#8).
- [ ] `PackageGallery`: ketuk foto utama = perbesar; dialog mengunci fokus, mengembalikan fokus, mengunci scroll (#9).
- [ ] `WhatsAppButton({ phone, label = "Tanya studio", offset })`: render `null` bila tidak ada nomor.
- [ ] `lib/labels.ts`: `categoryLabel` (kapital + spasi), `paymentLabel` (`dp` → "Bayar sebagian", `full` → "Bayar lunas", `settlement` → "Bayar sisa") dipakai semua halaman.
- [ ] tsc + eslint 0 error. Commit `feat(ui): primitives kaca dan perbaikan aksesibilitas`.

### Task R3b: Carousel 3D kaca

**Files:** Restore `frontend/src/components/DepthCarousel.tsx` (+ `.css`) dari `d1b1e61`, lalu modify.

- [ ] `git show d1b1e61:frontend/src/components/DepthCarousel.tsx` sebagai dasar; ganti gaya ke token kaca, hapus warna lama.
- [ ] API: `DepthCarousel({ images: {src, alt}[], onOpen?(index), autoplay?: boolean })`.
- [ ] Geser jari, panah kiri/kanan, titik indikator dengan `aria-label`, autoplay 5 detik berhenti saat hover/sentuh/fokus, mati saat reduced-motion.
- [ ] HP: 1 foto + intip samping; desktop: 3 foto berkedalaman. Tidak ada overflow horizontal di 375px.
- [ ] Commit `feat(ui): carousel 3D kaca`.

### Task R4: Halaman studio

**Files:** Modify `(customer)/studio/[slug]/studio-view.tsx`, `profil/profil-view.tsx`, `context/StudioChromeContext.tsx`, `components/chrome/*`

- [ ] Sampul = `DepthCarousel` berisi gabungan foto semua paket (maks 10), fallback foto stok; panel kaca nama studio, lokasi, jam buka di bawahnya.
- [ ] Kartu paket horizontal (foto kiri), "Harga", "Maks N orang", tombol "Booking" ke halaman paket dengan `?booking=1`.
- [ ] Filter kategori `aria-pressed`; dua pesan kosong berbeda (#11, #12).
- [ ] `WhatsAppButton` bila `phone` ada.
- [ ] Nama studio disimpan di context per slug supaya tidak berkedip saat pindah ke paket (#15).
- [ ] Angka DP mengikuti keputusan pemilik (spec §8.1).
- [ ] Browser 375/1280, terang/gelap. Commit `feat(ui): halaman studio gaya kaca`.

### Task R5: Wizard booking 4 langkah

**Files:** Create `components/booking/BookingWizard.tsx`, `components/booking/MonthCalendar.tsx`; Modify `(customer)/studio/[slug]/package/[id]/package-view.tsx`

- [ ] `MonthCalendar({ availableDates: string[], value, onChange })`: grid 7 kolom Senin–Minggu, navigasi bulan (tidak bisa mundur sebelum bulan ini, tidak bisa maju melewati bulan tanggal kosong terakhir), tombol tanggal punya `aria-label` lengkap ("Selasa, 15 Desember 2026, ada jam kosong"), tanggal tak tersedia `disabled`.
- [ ] `BookingWizard`: menerima state & setter dari `package-view` (tanggal, slot, data pemesan, opsi bayar, `onSubmit`); hanya tampilan. Langkah dan copy sesuai spec §5. Langkah 3 memakai `reportValidity()` seperti sekarang.
- [ ] HP (<1024px): layar penuh `fixed inset-0` dengan panel kaca atas/bawah; buka lewat tombol Booking atau `?booking=1`; tutup lewat tombol kembali di langkah 1; `history.pushState` agar tombol kembali perangkat menutup wizard/mundur langkah; kunci scroll body; input memakai `scrollIntoView` saat fokus.
- [ ] Desktop: isi wizard di kartu kaca sticky kanan.
- [ ] Hapus tab langkah lama dan deretan tanggal geser.
- [ ] Galeri paket: `DepthCarousel` (ketuk = zoom) + thumbnail + dialog zoom dari `PackageGallery`.
- [ ] Verifikasi: semua tanggal `availableSlots` bisa dipilih (375 & 1280); email salah → tetap di langkah 3; booking DP sungguhan ke backend lokal (`backend-tanpa-wa`) → masuk halaman pesanan, angka bayar sebagian/sisa benar; Snap sandbox terbuka.
- [ ] Commit `feat(ui): wizard booking 4 langkah`.

### Task R6: Pesanan & pembayaran

**Files:** Modify `(customer)/pesanan/page.tsx`, `pesanan/[code]/order-view.tsx`, `pesanan/[code]/bayar/bayar-view.tsx`, `components/Countdown.tsx`

- [ ] Gaya kaca, label dari `lib/labels.ts`, status sebagai kalimat.
- [ ] Bedakan 404 (kode tidak ditemukan) dan gangguan (pesan netral + "Coba lagi" → `loadOrder()`) (#6).
- [ ] Logika bayar/perpanjang/ulasan tidak berubah (diff logika harus kosong).
- [ ] Verifikasi "Bayar sisa" membuka Snap; kode salah; backend dimatikan sementara → pesan gangguan.
- [ ] Commit `feat(ui): halaman pesanan dan pembayaran gaya kaca`.

### Task R7: Halaman marketing

**Files:** Modify `(marketing)/page.tsx`, `how-it-works/page.tsx`, `pricing/page.tsx`, `tentang/page.tsx`, `faq/page.tsx`, `daftar/page.tsx`, `components/marketing/*`, `components/chrome/MarketingNav.tsx`

- [ ] Hero: judul baru, foto stok miring 3D + dua kartu kaca di kedalaman berbeda (GSAP scrub di `HeroScene`), baris jaminan.
- [ ] `components/marketing/AlbumWall.tsx`: dinding album sesuai spec §4a (sticky ±400vh, ±26 foto dari `public/album`, GSAP scrub via `ScrollScene`, posisi tersebar deterministik yang menghindari kartu tengah, masuk dari kedalaman lalu keluar ke arah layar; HP ±14 foto; reduced-motion = grid diam). Dipasang setelah hero.
- [ ] Cek AlbumWall: di 375 dan 1280 tidak ada scroll horizontal; setelah pindah halaman dan kembali, pin-spacer tidak dobel; reduced-motion menampilkan grid.
- [ ] Tiga langkah bergambar; stepper dan PartnerGrid dibungkus kaca.
- [ ] Menu mobile menutup saat tautan diklik, Escape menutup, fokus terkunci (#5).
- [ ] `/tentang` bagian Tim dan FAQ dukungan mengikuti keputusan pemilik (spec §8.2–8.3).
- [ ] check:claims lolos. Browser 375/1280, terang/gelap, pin-spacer bersih setelah navigasi.
- [ ] Commit `feat(ui): halaman marketing gaya kaca`.

### Task R8: Gerbang akhir

- [ ] `npm run lint && npm run build && npm run check:claims` exit 0; `php artisan test` hanya 2 kegagalan PackagePhotoTest lama.
- [ ] Ronde browser semua rute: 375 & 1280, terang & gelap, reduced-motion, `scrollWidth === innerWidth`, konsol bersih.
- [ ] Perbarui `frontend/DESIGN.md` (kaca, dua tema, wizard, label).
- [ ] Review seluruh branch oleh reviewer baru; satu putaran perbaikan.
