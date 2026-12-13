# Redesign UI Publik AndStudio — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merombak tampilan 12 rute publik di `frontend/` menjadi satu sistem desain yang bersih, dengan efek 3D scroll di halaman marketing dan copy yang hanya mengklaim fitur yang benar-benar ada.

**Architecture:** Rombak di tempat. Token baru di `globals.css` (Tailwind v4 `@theme`), komponen dasar di `src/components/ui/`, dan komponen animasi di `src/components/motion/`. Rute dipisah ke route group `(marketing)` dan `(customer)`, masing-masing dengan layout dan header sendiri. URL tidak berubah. State, fetch, dan handler di file `*-view.tsx` dipertahankan apa adanya. Hanya JSX dan kelas yang diganti.

**Tech Stack:** Next.js 16.4.6 App Router, React 19.3, Tailwind v4, GSAP 3.15 + ScrollTrigger + `@gsap/react`, Motion v14, lucide-react. Backend Laravel 11 hanya untuk satu perubahan teks (Task 2).

**Spec:** `docs/superpowers/specs/2026-12-13-public-ui-redesign-design.md`. Baca seluruhnya sebelum mulai. Nomor § di bawah merujuk ke dokumen itu.

## Global Constraints

- Sebelum menulis kode Next.js, baca panduan terkait di `frontend/node_modules/next/dist/docs/` (route groups, layouts, `next/font`). Versi ini berbeda dari data latihanmu.
- Jangan ubah: `src/lib/api.ts`, pemanggilan API, alur Midtrans Snap, validasi form, maupun state, effect, dan handler di file view.
- Pembagian library animasi:
  - **GSAP hanya** untuk momen terikat scroll dan pin (§8.1, §8.2).
  - **Motion** untuk reveal, hover, transisi, dan count-up.
  - Satu elemen tidak boleh dianimasikan oleh keduanya.
- `prefers-reduced-motion: reduce`: semua efek GSAP dan Motion mati, konten langsung tampil di posisi akhir.
- Mobile < 768px: tanpa pin GSAP, tanpa rotasi lebih dari 8°.
- Token warna (titik awal, boleh disetel demi kontras AA):
  - Gelap: canvas `#0e0e0d`, surface `#161614`, surface-2 `#1e1d1b`, border `rgb(255 255 255 / 0.08)`, ink `#f2f0ec`, muted `#a19d95`, accent `#c2773a`, accent-hover `#d68a4b`, success `#4f9d69`, warning `#c9a227`, danger `#c4553f`.
  - Terang: canvas `#f7f5f1`, surface `#ffffff`, ink `#1a1917`, muted `#6b675f`.
- Font: Plus Jakarta Sans (`--font-sans`), Playfair Display hanya untuk wordmark (`--font-logo`), Geist Mono untuk kode pesanan. Inter dihapus.
- Bentuk dan gerak:
  - Radius kartu 12px, tombol dan badge 999px, border 1px. Tanpa glow.
  - Easing `cubic-bezier(0.22, 1, 0.36, 1)`, durasi 200–400ms. Hover naik 2–4px.
- Tema gelap jadi default dan menang atas `prefers-color-scheme`.
- Copy: patuhi §10a. Tidak boleh ada klaim fitur di luar daftar "Tetap" dan "Tulis ulang".
- Tidak ada test runner frontend. Gerbang setiap task frontend:
  - `npm run lint`, `npm run build`, dan `npm run check:claims` (dari Task 1) harus lolos.
  - Ditambah cek browser di http://localhost:3000. Backend `php artisan serve` dan MySQL harus jalan (lihat `.claude/launch.json`).
- Commit per task di branch `feat/redesign-ui-publik`, dengan `git add` per path.

## Review Focus

1. **Midtrans Snap setelah restyle.** Tombol bayar DP di detail paket, "Bayar sisa" di detail pesanan, dan halaman `/pesanan/[code]/bayar` harus tetap membuka popup Snap sandbox. Cek di Task 8 dan Task 9.
2. **ScrollTrigger setelah navigasi client.** Pindah dari `/` ke `/pricing` lalu kembali tidak boleh meninggalkan pin basi, spacer kosong, atau scroll macet. `ScrollScene` wajib membersihkan diri. Cek di Task 5 dan Task 10.
3. **Overflow horizontal dari transform 3D di 375px.** Tidak boleh ada scroll ke samping di semua rute. Cek di Task 10, Task 11, dan Task 13.
4. **State kosong dan gagal.** Studio tanpa foto, paket tanpa foto, `/studio/slug-tidak-ada`, kode pesanan salah, dan API mati harus menampilkan state yang jelas, bukan layar kosong atau error. Cek di Task 7, Task 8, dan Task 9.
5. **Tema tanpa kedip.** Muat ulang dengan `localStorage.theme` kosong di OS terang harus langsung gelap tanpa kilatan terang. Pilihan terang tersimpan setelah reload. Cek di Task 3.

---

### Task 1: Penjaga klaim copy

**Files:**
- Create: `frontend/scripts/check-claims.mjs`
- Modify: `frontend/package.json` (script `"check:claims": "node scripts/check-claims.mjs"`)

**Interfaces:**
- Produces: `npm run check:claims`. Exit 1 dan mencetak `file:baris: frasa` jika ada frasa terlarang di `frontend/src/**/*.{ts,tsx,js,jsx}` atau `README.md` (root). Exit 0 jika bersih.

- [ ] **Step 1: Tulis script dengan daftar pola terlarang** (regex case-insensitive kecuali yang ditandai):
  `custom domain`, `\bblast\b`, `add-on`, `\baddons?\b`, `30%,\s*50%`, `dp\s*50%`, `\bH-1\b` (**case-sensitive**, supaya kelas Tailwind `h-1` tidak ikut tertangkap), `kompresi`, `\bbackup\b`, `kwitansi`, `cicilan`, `\bPCI\b`, `multi-region`, `99\.9`, `199\s*(k|rb|\.000)`, `akurasi 100`, `3-5x`, `50 studio partner`, `5000\+?\s*pesanan`, `hak akses`, `multi-staff`, `performa fotografer`, `mutasi kasir`, `video tutorial`, `onboarding call`, `konversi tinggi`, `warna/logo`.
  Lewati `node_modules`, `.next`, dan file script itu sendiri. Pola sengaja dibuat sempit supaya `translate(-50%)` atau angka acak tidak memicu false positive.
- [ ] **Step 2: Jalankan dan pastikan gagal.**
  Run: `cd frontend && npm run check:claims`
  Expected: exit 1, minimal mencetak `src/app/pricing/page.tsx:24: custom domain`.
- [ ] **Step 3: Commit.**
  `git add frontend/scripts/check-claims.mjs frontend/package.json && git commit -m "chore: tambah penjaga klaim copy marketing"`

(Script ini baru lolos setelah Task 12 dan Task 13. Task di antaranya cukup tidak menambah pelanggaran baru.)

### Task 2: Teks fitur plan di backend

**Files:**
- Modify: `app/Models/Tenant.php` (`planFeatures()`)
- Test: `tests/Unit/TenantPlanFeaturesTest.php`

- [ ] **Step 1: Tulis test yang gagal.**
  ```php
  public function test_plan_features_hanya_fitur_yang_ada(): void
  {
      $labels = array_column(\App\Models\Tenant::planFeatures('pro'), 'label');
      $this->assertSame(['Jumlah paket foto', 'Booking per bulan', 'Kirim link foto via WA', 'Laporan keuangan'], $labels);
  }
  ```
- [ ] **Step 2:** Run `php artisan test --filter=TenantPlanFeaturesTest`. Expected: FAIL (masih ada "WhatsApp blast", "Custom domain", "Multi-staff").
- [ ] **Step 3:** Hapus tiga baris itu dari array `$pro`. `canUse()` dan `quota()` tidak disentuh.
- [ ] **Step 4:** Run ulang. Expected: PASS. Lalu `php artisan test` untuk memastikan tidak ada test lain yang ikut gagal.
- [ ] **Step 5: Commit.** `git commit -m "fix: hapus fitur plan yang belum dibangun dari daftar billing" -- app/Models/Tenant.php tests/Unit/TenantPlanFeaturesTest.php`

### Task 3: Fondasi: token, font, tema, layout root

**Files:**
- Modify: `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`, `frontend/src/context/ThemeContext.tsx`

**Interfaces:**
- Produces:
  - Kelas Tailwind dari `@theme`: `bg-canvas`, `bg-surface`, `bg-surface-2`, `border-line`, `text-ink`, `text-muted`, `bg-accent`, `text-accent`, `hover:bg-accent-hover`, `text-success`, `text-warning`, `text-danger`, `font-sans`, `font-logo`, `font-mono`, `ease-out-soft`.
  - Nilai warna berasal dari CSS variable di `:root` (terang) dan `.dark` (gelap).
  - `useTheme(): { theme: 'dark' | 'light'; toggleTheme(): void }`. API tetap sama.

- [ ] **Step 1: `globals.css`.**
  - Ganti seluruh isi dengan `@import "tailwindcss"`, variable token sesuai Global Constraints, blok `@theme` yang memetakannya, base `html, body { background: var(--canvas); color: var(--ink) }`, aturan reduced-motion yang sudah ada, dan `animate-page-enter`.
  - Hapus import `SpecularButton.css`, keyframes dekoratif, `.cta-glow`, aturan `.pill-nav`, dan semua aturan "aurora".
- [ ] **Step 2: `layout.tsx`.**
  - Pakai `Plus_Jakarta_Sans` (variable `--font-sans`), `Playfair_Display` (`--font-logo`, subset latin, weight 600), dan `Geist_Mono`.
  - Hapus `ShaderBackground`, `Navbar`, dan `Footer` dari root. Header dan footer pindah ke layout group di Task 6. Root tetap memuat `ThemeProvider`, `ScrollToTop`, dan `ScrollRestoration`.
  - Ubah `themeInitScript`: `if(!t){t='dark'}`, tanpa `matchMedia`.
  - `viewport.themeColor` cukup satu nilai: `#0e0e0d`.
- [ ] **Step 3: `ThemeContext.tsx`.** Default jadi `saved ?? 'dark'`, tanpa `matchMedia`.
- [ ] **Step 4: Sementara, sebelum Task 6:** halaman masih me-render tanpa navbar. Ini wajar. Pastikan `npm run build` lolos (komponen lama yang masih diimpor halaman tetap ada).
- [ ] **Step 5: Verifikasi tema.**
  - Di browser, hapus `localStorage.theme`, emulasikan `colorScheme: light`, lalu reload. Halaman harus gelap tanpa kedip.
  - Toggle ke terang lalu reload. Harus tetap terang.
- [ ] **Step 6: Commit.** `git commit -m "feat(ui): token desain baru, font, tema gelap default" -- frontend/src/app/globals.css frontend/src/app/layout.tsx frontend/src/context/ThemeContext.tsx`

### Task 4: Komponen dasar UI

**Files (Create, semua di `frontend/src/components/ui/`):**
- `Button.tsx`, `Card.tsx`, `Badge.tsx`, `Field.tsx` (berisi `Field`, `Input`, `Textarea`, `Select`), `Section.tsx` (berisi `Section`, `Container`), `Accordion.tsx`
- Modify: `frontend/src/components/Skeleton.tsx` (gaya saja, nama dan export tetap)

**Interfaces (Produces):**
- `Button({ variant?: 'primary'|'secondary'|'ghost'; size?: 'sm'|'md'|'lg'; loading?: boolean; href?: string; ...ButtonHTMLAttributes })`
  - Jika ada `href`, dirender sebagai `next/link`.
  - `loading` menampilkan spinner, set `disabled`, dan `aria-busy`.
- `Card({ as?: 'div'|'article'|'section'; interactive?: boolean; className?; children })`. `interactive` menambah hover naik 2px dan border lebih terang.
- `Badge({ tone?: 'neutral'|'accent'|'success'|'warning'|'danger'; children })`
- `Field({ label: string; error?: string; hint?: string; htmlFor: string; children })`, plus `Input`, `Textarea`, `Select` (forwardRef ke elemen native, kelas seragam).
- `Section({ id?; tone?: 'default'|'raised'; className?; children })` dan `Container({ size?: 'md'|'lg'|'xl'; children })` dengan lebar maks 768 / 1024 / 1200px.
- `Accordion({ items: { q: string; a: React.ReactNode }[] })`. Berbasis `<details>`/`<summary>`, bisa dipakai dengan keyboard.

- [ ] **Step 1:** Implementasikan komponen sesuai interface di atas, hanya memakai kelas token dari Task 3.
- [ ] **Step 2:** Buat halaman uji sementara `src/app/_ui-preview/page.tsx` yang menampilkan semua varian. Cek di browser dalam tema gelap dan terang, juga fokus keyboard (ring accent terlihat).
- [ ] **Step 3:** Hapus `_ui-preview`, lalu jalankan `npm run lint && npm run build`.
- [ ] **Step 4: Commit.** `git commit -m "feat(ui): komponen dasar Button, Card, Badge, Field, Section, Accordion" -- frontend/src/components/ui frontend/src/components/Skeleton.tsx`

### Task 5: Komponen animasi

**Files:**
- Create: `frontend/src/components/motion/Reveal.tsx`, `frontend/src/components/motion/ScrollScene.tsx`, `frontend/src/components/motion/CountUp.tsx`, `frontend/src/lib/gsap.ts`

**Interfaces (Produces):**
- `src/lib/gsap.ts`: export `gsap`, `ScrollTrigger`, `useGSAP`. Plugin di-register sekali di sini (`gsap.registerPlugin(ScrollTrigger, useGSAP)`).
- `Reveal({ delay?: number; y?: number = 14; as?: keyof JSX.IntrinsicElements; children })` dan `RevealGroup({ stagger?: number = 0.06; children })`.
  - Motion `whileInView`, `viewport={{ once: true, margin: '-10% 0px' }}`.
  - Jika `useReducedMotion()`, render tanpa animasi.
- `ScrollScene({ className?; children; setup: (ctx: { root: HTMLElement; isMobile: boolean; gsap; ScrollTrigger }) => void })`.
  - Memanggil `useGSAP` dengan `scope` = root.
  - Tidak memanggil `setup` jika reduced-motion.
  - `isMobile = matchMedia('(max-width: 767px)').matches`.
  - Memakai `gsap.matchMedia()` supaya animasi dibangun ulang saat breakpoint berubah. Cleanup otomatis lewat `useGSAP`.
- `CountUp({ to: number; suffix?: string; duration?: number = 1.2 })`. Motion `animate` saat terlihat. Reduced-motion langsung menampilkan `to`.

- [ ] **Step 1:** Implementasikan keempat file.
- [ ] **Step 2: Uji pembersihan (Review Focus #2).**
  - Halaman sementara `_motion-preview` berisi satu `ScrollScene` dengan pin 100vh.
  - Navigasi client ke `/faq` lalu kembali (Back) sebanyak 3 kali.
  - `document.querySelectorAll('.pin-spacer').length` harus `1` saat di preview dan `0` di `/faq`.
  - Dengan emulasi reduced-motion, tidak ada `.pin-spacer` sama sekali.
- [ ] **Step 3:** Hapus preview, jalankan `npm run lint && npm run build`, lalu commit `feat(ui): komponen Reveal, ScrollScene, CountUp`.

### Task 6: Route group, header, dan footer

**Files:**
- Create:
  - `frontend/src/app/(marketing)/layout.tsx`, `frontend/src/app/(customer)/layout.tsx`
  - `frontend/src/components/chrome/MarketingNav.tsx`, `MarketingFooter.tsx`, `CustomerHeader.tsx`, `CustomerFooter.tsx`, `ThemeToggle.tsx`
  - `frontend/src/context/StudioChromeContext.tsx`
- Move (git mv, isi tidak diubah di task ini):
  - `app/page.tsx`, `how-it-works/`, `pricing/`, `tentang/`, `faq/`, `daftar/` → `app/(marketing)/…`
  - `app/studio/`, `app/pesanan/` → `app/(customer)/…`
- Delete: `frontend/src/components/Navbar.tsx`, `frontend/src/components/Footer.tsx`

**Interfaces:**
- Produces:
  - `StudioChromeProvider` (dipasang di `(customer)/layout.tsx`).
  - `useStudioChrome(): { studio: { name: string; slug: string } | null; setStudio(s: { name: string; slug: string } | null): void }`.
  - View pelanggan memanggil `setStudio` setelah data studio termuat (Task 7–9).
- `MarketingNav`:
  - Isi: wordmark (`font-logo`), link Fitur (`/#fitur`), Cara Kerja (`/how-it-works`), Harga (`/pricing`), Tentang (`/tentang`), FAQ (`/faq`), lalu "Cek Pesanan" (`/pesanan`, ghost), `Button` "Daftar Studio" (`/daftar`), dan `ThemeToggle`.
  - Mobile: tombol menu membuka panel penuh.
  - Sticky dengan latar canvas 90% + blur ringan, border bawah tampil setelah scroll lebih dari 8px.
- `CustomerHeader`:
  - Kiri: `studio?.name` yang menaut ke `/studio/{slug}`, atau wordmark AndStudio jika `studio` null.
  - Kanan: "Cek Pesanan" dan `ThemeToggle`. Tanpa link marketing.
- `MarketingFooter`: wordmark, deskripsi satu kalimat, kolom tautan (Produk, Perusahaan, Bantuan), dan hak cipta.
- `CustomerFooter`: satu baris "Didukung AndStudio" yang menaut ke `/`.

- [ ] **Step 1:** Pindahkan rute dengan `git mv`, lalu buat kedua layout group. Masing-masing berisi header, `<main className="flex-1 animate-page-enter">`, dan footer.
- [ ] **Step 2:** Implementasikan komponen chrome dan context. Hapus `Navbar.tsx` dan `Footer.tsx` lama, berikut import `PillNav`, `TechText`, dan `StarBorder` di dalamnya.
- [ ] **Step 3: Verifikasi URL.** Ke-12 URL di §5 masih merespons 200 lewat `curl -s -o /dev/null -w "%{http_code}"`, memakai slug `kaviagraduation` dan id paket dari `GET /api/studio/kaviagraduation`. `/` menampilkan MarketingNav, `/studio/kaviagraduation` menampilkan CustomerHeader dengan wordmark (nama studio muncul setelah Task 7).
- [ ] **Step 4:** `npm run lint && npm run build`, lalu commit `feat(ui): route group marketing/customer dengan header & footer baru`.

### Task 7: Katalog dan profil studio

**Files:**
- Modify: `frontend/src/app/(customer)/studio/[slug]/studio-view.tsx`, `.../profil/profil-view.tsx`
- Create: `frontend/src/lib/placeholder.ts`, `frontend/public/placeholders/` (6–8 foto stok `.jpg` ≤ 200KB, lebar 1200px, lisensi Unsplash/Pexels; catat sumbernya di `public/placeholders/CREDITS.md`)

**Interfaces:**
- Produces: `placeholderFor(key: string | number, kind?: 'studio'|'package'): string`. Mengembalikan path `/placeholders/…`, dipilih stabil dengan hash sederhana dari `key`.
- Consumes: `Card`, `Badge`, `Button`, `Container`, `Section`, `Reveal`, `RevealGroup`, `Skeleton` (Task 4–5), `useStudioChrome().setStudio` (Task 6).

- [ ] **Step 1: `studio-view`.** Logika tidak disentuh.
  - Ganti JSX: header studio (nama, rating, jam buka, lokasi, jumlah paket) → baris filter kategori (chip, sticky di bawah header saat scroll) → grid kartu paket.
  - Kartu paket: foto (API atau `placeholderFor(pkg.id,'package')`), kategori, nama, durasi, kapasitas, harga, DP minimal, tombol "Pilih jadwal".
  - Panggil `setStudio({ name, slug })` saat data termuat dan `setStudio(null)` saat unmount.
  - Hapus `StudioDecor`.
- [ ] **Step 2: `profil-view`.** Sama perlakuannya: tampilan baru, logika tetap, handle Instagram ditampilkan sebagai tautan.
- [ ] **Step 3: Verifikasi (Review Focus #4).**
  - `/studio/kaviagraduation` desktop dan 375px, gelap dan terang.
  - Filter kategori berfungsi.
  - Paket tanpa foto menampilkan foto placeholder.
  - `/studio/tidak-ada` menampilkan state "Studio tidak ditemukan" dengan tautan ke `/`.
  - Saat backend dimatikan sementara (`preview_stop` backend), muncul pesan gagal memuat dengan tombol coba lagi. Nyalakan kembali setelahnya.
- [ ] **Step 4:** `npm run lint && npm run build`, lalu commit `feat(ui): redesign katalog & profil studio`.

### Task 8: Detail paket dan booking

**Files:**
- Modify: `frontend/src/app/(customer)/studio/[slug]/package/[id]/package-view.tsx`
- Create: `frontend/src/components/PackageGallery.tsx`

**Interfaces:**
- Produces: `PackageGallery({ images: { src: string; alt: string }[] })`.
  - Gambar utama rasio 4:3, deretan thumbnail yang bisa di-scroll horizontal, dan tombol panah.
  - Keyboard ←/→ berfungsi saat galeri difokus.
  - Jika `images` kosong, menampilkan satu `placeholderFor`.
- Consumes: komponen Task 4–5, `placeholderFor` (Task 7), `setStudio` (Task 6).

- [ ] **Step 1:** Ganti `DepthCarousel` dengan `PackageGallery`, lalu tata ulang JSX:
  - Kiri: galeri + deskripsi.
  - Kanan: panel ringkasan sticky (harga, DP minimal, durasi, kapasitas) + form jadwal yang sudah ada (pilih tanggal, slot, data diri, opsi bayar), memakai `Field`/`Input`/`Select`/`Button`.
  - Mobile: panel ringkasan menjadi bar bawah sticky berisi harga + tombol "Pilih jadwal" yang scroll ke form.
- [ ] **Step 2:** Opsi bayar tetap memakai nilai `dp` dan `full` yang dikirim ke API. Labelnya "DP 30%" dan "Lunas".
- [ ] **Step 3: Verifikasi (Review Focus #1).**
  - Buat booking nyata untuk paket "Graduation Basic" dengan opsi DP.
  - Popup Midtrans Snap sandbox harus terbuka, lalu tutup popup.
  - Halaman sukses atau pesanan harus muncul dengan kode pesanan.
  - Cek juga di 375px: bar bawah tidak menutupi tombol submit form.
- [ ] **Step 4:** `npm run lint && npm run build`, lalu commit `feat(ui): redesign detail paket & form booking`.

### Task 9: Cek pesanan, detail pesanan, dan bayar

**Files:**
- Modify: `frontend/src/app/(customer)/pesanan/page.tsx`, `.../pesanan/[code]/order-view.tsx`, `.../pesanan/[code]/bayar/bayar-view.tsx`, `frontend/src/components/Countdown.tsx` (gaya saja)

**Interfaces:**
- Consumes: komponen Task 4, `setStudio` (Task 6). Data studio diambil dari respons pesanan jika tersedia, kalau tidak `null`.

- [ ] **Step 1: `pesanan/page.tsx`.**
  - Satu kartu terpusat berisi `Field` kode pesanan + `Button` "Cek".
  - Hasil cari tampil di bawahnya.
  - Ganti `SpecularButton` dan `StarBorder`.
- [ ] **Step 2: `order-view.tsx`.**
  - Urutan dari atas:
    1. Blok status: `Badge` status bayar, sisa tagihan (`tabular-nums`), `Countdown` deadline, tombol "Bayar sisa" dan "Perpanjang" sesuai kondisi yang sudah ada.
    2. Kode pesanan (`font-mono`) dengan tombol salin.
    3. Detail jadwal dan paket.
    4. Riwayat pembayaran.
    5. Ulasan, jika fitur itu ada di view sekarang.
  - Tanpa `Reveal` dan tanpa animasi dekoratif.
- [ ] **Step 3: `bayar-view.tsx`.** Ringkasan jumlah + `Button` bayar yang memanggil handler Snap yang sudah ada. Tanpa animasi dekoratif.
- [ ] **Step 4: Verifikasi.**
  - Pakai kode pesanan dari Task 8: `/pesanan` cari kode itu, buka detail.
  - "Bayar sisa" membuka Snap. "Perpanjang" mengubah deadline (jika masih dalam kondisi yang diizinkan).
  - Kode salah menampilkan "Pesanan tidak ditemukan".
  - Status lunas dan kedaluwarsa tampil benar. Untuk mengujinya, ubah status booking lokal via `php artisan tinker` lalu kembalikan.
- [ ] **Step 5:** `npm run lint && npm run build`, lalu commit `feat(ui): redesign cek pesanan, detail pesanan, dan pembayaran`.

### Task 10: Beranda dengan momen 3D

**Files:**
- Modify: `frontend/src/app/(marketing)/page.tsx`
- Create: `frontend/src/components/marketing/HeroScene.tsx`, `HowItWorksStepper.tsx`, `PhoneMockup.tsx`, `PartnerGrid.tsx`

**Interfaces:**
- Produces:
  - `HowItWorksStepper({ steps: { title: string; desc: string; screen: 'slots'|'payment'|'reminder'|'delivery' }[] })`, dipakai juga di Task 11.
  - `PhoneMockup({ screen: same union })`: layar HTML/CSS statis per langkah.
  - `HeroScene()`: tanpa props.
  - `PartnerGrid({ studios })`: memakai bentuk data studio yang sudah dipakai `page.tsx` sekarang.
- Consumes: `ScrollScene`, `Reveal`, `CountUp` (Task 5), komponen Task 4, `placeholderFor` (Task 7).

- [ ] **Step 1: `HeroScene` (§8.1).**
  - Tiga kartu mockup HTML (slot kalender, struk Midtrans "DP 30%", notifikasi WA konfirmasi booking) di dalam wadah `perspective: 1200px`. Tiap kartu punya `rotateX`/`rotateY` dan `translateZ` berbeda.
  - Di `ScrollScene.setup`: timeline `scrub: true`, `start: 'top top'`, `end: '+=60%'`, yang meratakan rotasi ke 0 dan menyebarkan kartu.
  - Mobile: tanpa ScrollTrigger, hanya kemiringan statis ≤ 8°.
  - Wadah diberi `overflow: clip`.
- [ ] **Step 2: Isi beranda, berurutan:**
  1. Hero: judul satu font, subjudul, CTA "Mulai Trial 14 Hari" + "Lihat Contoh Studio", lalu `HeroScene`.
  2. Fitur `#fitur`: 4 kartu dengan copy hasil audit §10a:
     - Kalender slot real-time
     - Pembayaran Midtrans DP 30% atau lunas
     - Konfirmasi dan link foto via WhatsApp
     - Laporan keuangan & pengeluaran
     - Tag berupa label deskriptif, tanpa angka.
  3. `HowItWorksStepper` dengan 4 langkah sisi studio dari §8.2 (menggantikan `WORKFLOW_STEPS`). Pin GSAP di desktop, tumpukan + `Reveal` di mobile.
  4. `PartnerGrid`: kartu masuk dengan `rotateX` 8°→0 dan stagger. Ini GSAP `ScrollScene` (bukan scrub), sebagai pengecualian dari Motion karena berupa 3D batch. Kartu tidak boleh sekaligus dibungkus `Reveal`.
  5. Statistik: `CountUp` dari data API `/stats` yang sudah ada.
  6. CTA penutup.
  - Hapus `SpotlightCard`, `AnimatedBorder`, `StarBorder`, dan `StudioDecor` dari file ini.
- [ ] **Step 3: Verifikasi (Review Focus #2 & #3).**
  - Desktop: scroll hero merata dengan halus, stepper ter-pin dan layar HP berganti 4 kali.
  - 375px: `document.documentElement.scrollWidth === window.innerWidth`, dan tidak ada pin.
  - Reduced-motion: semua konten langsung tampil.
  - Navigasi `/` → `/pricing` → Back: stepper masih berfungsi dan tidak ada `.pin-spacer` ganda.
  - Tidak ada error konsol baru.
- [ ] **Step 4:** `npm run lint && npm run build`, lalu commit `feat(ui): beranda baru dengan hero 3D dan stepper cara kerja`.

### Task 11: Halaman Cara Kerja

**Files:**
- Modify: `frontend/src/app/(marketing)/how-it-works/page.tsx`

**Interfaces:**
- Consumes: `HowItWorksStepper` (Task 10), komponen Task 4–5.

- [ ] **Step 1:** Susun halaman:
  1. Hero singkat
  2. `HowItWorksStepper` (4 langkah yang sama dengan beranda)
  3. Daftar 6 langkah lengkap
  4. Benefits
  5. CTA
- [ ] **Step 2: Copy 6 langkah dan benefits mengikuti §10a.**
  - Langkah 2: "DP 30% atau lunas".
  - Langkah 3: notifikasi in-app untuk tim, tanpa WA.
  - Langkah 5: diganti "Tempel link Google Drive" tanpa klaim upload, kompresi, atau backup.
  - Langkah 6: "sistem mengirim link ke WhatsApp klien".
  - Benefits: hapus "3-5x" dan klaim enkripsi/cloud. Pertahankan Efisiensi Waktu, Pembayaran Terjamin, dan Klien Puas dengan kalimat tanpa angka.
- [ ] **Step 3:** Verifikasi di desktop dan 375px seperti Task 10 Step 3. Lalu `npm run lint && npm run build` dan commit `feat(ui): redesign halaman cara kerja`.

### Task 12: Harga, Tentang, FAQ, Daftar

**Files:**
- Modify: `frontend/src/app/(marketing)/pricing/page.tsx`, `tentang/page.tsx`, `faq/page.tsx`, `daftar/page.tsx`

**Interfaces:**
- Consumes: komponen Task 4–5 (`Accordion` untuk FAQ).

- [ ] **Step 1: `pricing`.**
  - Dua kartu plan (Free Rp 0, Pro Rp 299.000/bulan).
  - Tabel fitur hanya berisi: Jumlah paket foto, Booking per bulan, Kirim link foto via WA, Laporan keuangan, Prioritas support.
  - FAQ: hapus "custom domain" dan "downgrade". Pertahankan trial habis, cara bayar, biaya per transaksi, dan grace 7 hari.
- [ ] **Step 2: `tentang`.**
  - Pertahankan nilai-nilai (4 kartu) dan cerita asal ("Dimulai dari masalah pribadi…").
  - Hapus milestone "50 Studio Partner" dan "Platform Nasional" beserta klaim multi-region.
- [ ] **Step 3: `faq`.** Pakai `Accordion` dan terapkan §10a:
  - Fitur utama: hanya fitur di daftar "Tetap".
  - Instagram: "tampilkan akun Instagram di profil".
  - Upload: "tempel link Google Drive, terkirim ke WA klien".
  - Biaya: Rp 299.000, Free 50 booking/bulan dan 3 paket.
  - Pembayaran: tanpa cicilan.
  - Keamanan: cukup HTTPS dan pembayaran diproses Midtrans, tanpa PCI, enkripsi, atau multi-region.
  - Uptime: hapus pertanyaannya.
  - Setup: tanpa "warna".
  - Training: hapus pertanyaannya.
  - Bahasa: pertahankan, tanpa "chat".
- [ ] **Step 4: `daftar`.** Form tetap (logika tidak disentuh), tampilan memakai `Field`/`Button`. Hapus kartu "Multi-Staff" dan ganti dengan "Laporan Keuangan".
- [ ] **Step 5:** Verifikasi tiap halaman di desktop dan 375px. Kirim form daftar dengan data uji, dan pastikan respons sukses atau error validasi tampil seperti sebelumnya. Lalu `npm run lint && npm run build` dan commit `feat(ui): redesign harga, tentang, FAQ, daftar + koreksi klaim`.

### Task 13: Bersih-bersih dan dokumentasi

**Files:**
- Delete (dari `frontend/src/components/`): `ShaderBackground.tsx`, `StarBorder.tsx`, `StarBorder.css`, `SpecularButton.tsx`, `SpecularButton.css`, `ui/pill-nav.tsx`, `ui/PillNav.css`, `DepthCarousel.tsx`, `DepthCarousel.css`, `SpotlightCard.tsx`, `AnimatedBorder.tsx`, `TechText.tsx`, `StudioDecor.tsx`, `SplitText.jsx`, `Reveal.tsx` (versi lama), `Badge.tsx` (versi lama, setelah semua import pindah ke `ui/Badge`)
- Modify: `frontend/DESIGN.md` (tulis ulang sesuai §6–§8 dan pembagian GSAP/Motion), `README.md` (DP "30% atau lunas", link GDrive ditempel admin, hapus klaim multi-staff dan pengingat H-1)

- [ ] **Step 1:** `grep -rn "<NamaKomponen>" frontend/src` untuk tiap file yang akan dihapus harus kosong. Setelah itu hapus file-filenya.
- [ ] **Step 2:** Perbarui `DESIGN.md` dan `README.md`.
- [ ] **Step 3: Gerbang akhir.**
  - Run: `cd frontend && npm run lint && npm run build && npm run check:claims`. Expected: ketiganya exit 0.
  - Run: `php artisan test`. Expected: semua PASS.
- [ ] **Step 4: Ronde browser untuk semua 12 rute.**
  - Desktop dan 375px, gelap dan terang, reduced-motion.
  - `scrollWidth === innerWidth` di 375px.
  - Tidak ada error konsol baru.
  - Satu alur penuh: booking → Snap → cek pesanan → bayar sisa.
- [ ] **Step 5:** Commit `chore(ui): hapus komponen dekoratif lama, perbarui DESIGN.md & README`.
