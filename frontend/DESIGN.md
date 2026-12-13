# AndStudio — Sistem Desain UI Publik

Berlaku untuk semua halaman publik Next.js (marketing dan alur pelanggan). Portal admin Laravel tidak termasuk.
Latar belakang keputusan: `docs/superpowers/specs/2026-12-13-public-ui-redesign-design.md`.

## 1. Karakter

"Studio gelap yang tenang": kanvas gelap netral yang hangat, satu aksen tembaga seperti lampu studio, ruang kosong lega,
garis tipis 1px, tanpa glow, tanpa gradien dekoratif.

## 2. Token warna

Didefinisikan sebagai CSS variable di `src/app/globals.css` dan diekspos ke Tailwind lewat `@theme inline`
(`bg-canvas`, `text-muted`, `border-line`, dst.). Jangan pakai warna hex langsung di komponen.

| Token | Gelap (default) | Terang | Pakai untuk |
|---|---|---|---|
| `canvas` | `#0e0e0d` | `#f7f5f1` | latar halaman |
| `surface` | `#161614` | `#ffffff` | kartu |
| `surface-2` | `#1e1d1b` | `#efece6` | isian, thumbnail, avatar |
| `line` / `line-strong` | putih 8% / 16% | hitam 10% / 20% | border, pemisah |
| `ink` | `#f2f0ec` | `#1a1917` | teks utama |
| `muted` | `#a19d95` | `#6b675f` | teks sekunder |
| `accent` / `accent-hover` | `#c2773a` / `#d68a4b` | `#b1662b` / `#9a5622` | CTA, tautan, penanda aktif |
| `accent-ink` | `#0e0e0d` | `#ffffff` | teks di atas `accent` |
| `success` / `warning` / `danger` | `#4f9d69` / `#c9a227` / `#c4553f` | `#3d7f53` / `#9a7a12` / `#b04532` | **hanya** badge status dan pesan |

Tema gelap selalu jadi default, juga saat setelan OS pengunjung terang. Tema terang tersedia lewat tombol ganti tema.

## 3. Tipografi

- **Plus Jakarta Sans** untuk semua teks (`next/font`).
- **Playfair Display** hanya untuk wordmark logo.
- **Geist Mono** untuk kode pesanan dan nomor urut kecil.
- Harga, kode, dan angka statistik memakai `tabular-nums`.
- Judul: `font-semibold tracking-tight`, `text-balance`. Eyebrow: `text-xs uppercase tracking-[0.18em] text-accent`.

## 4. Bentuk dan kedalaman

- Radius kartu 12px (`rounded-card`); tombol dan badge `rounded-full`; isian `rounded-xl`.
- Border 1px `line`. Bayangan hanya `shadow-float` untuk elemen mengambang (dropdown, bar bawah mobile).

## 5. Komponen

Komponen dasar ada di `src/components/ui/`. Pakai ini dulu sebelum menulis gaya baru.

- `Button` — `variant` primary / secondary / ghost, `size` sm / md / lg, `loading`, `href` (render sebagai `Link`).
- `Card` — `as`, `interactive` (hover angkat 2px).
- `Badge` — `tone` neutral / accent / success / warning / danger.
- `Field` + `Input` / `Textarea` / `Select` — label, `hint`, `error`; isian otomatis bergaris `danger` saat `aria-invalid`.
- `Container` (`size` md / lg / xl), `Section` (`tone` default / raised), `SectionHeading`.
- `Accordion` — `<details>` native, untuk FAQ.
- `StateMessage` — status kosong / error / tidak ditemukan.

Chrome: `components/chrome/` berisi header + footer marketing dan header ramping untuk halaman pelanggan
(nama studio diisi lewat `useStudioChrome().setStudio`).

## 6. Gerak

Dua library, dengan pembagian tegas. Keduanya **tidak boleh** menganimasikan elemen yang sama.

- **GSAP + ScrollTrigger** — hanya untuk efek 3D yang terikat scroll, selalu lewat `components/motion/ScrollScene`
  (menangani `matchMedia` desktop/mobile, `prefers-reduced-motion`, dan cleanup).
- **Motion** — animasi masuk (`Reveal`, `RevealGroup`/`RevealItem`), hover, dan `CountUp`.

Aturan:
- Easing `cubic-bezier(0.22, 1, 0.36, 1)` (`ease-out-soft`), 200–400ms untuk UI.
- Momen 3D hanya di halaman marketing: hero beranda (`HeroScene`), stepper Cara Kerja (`HowItWorksStepper`, di-pin),
  dan kartu studio partner (`PartnerGrid`). Di mobile tanpa pin dan tanpa scrub.
- Halaman pesanan dan pembayaran tanpa animasi dekoratif; fokus pada harga, jadwal, DP, dan status.
- Semua efek mati saat `prefers-reduced-motion: reduce`.
- Jangan beri `transform` yang tersisa pada pembungkus halaman: elemen `position: fixed` di dalamnya akan ikut bergeser
  (karena itu `animate-page-enter` memakai fill `backwards`).

## 7. Copy

- Bahasa Indonesia, sapaan "Anda", kalimat pendek.
- Jangan mengklaim fitur yang belum dibangun. `npm run check:claims` menolak frasa yang sudah diketahui keliru
  (custom domain, multi-staff, pengingat H-1, DP 50%, add-on, dll.); jalankan sebelum merge.
- Angka di halaman publik berasal dari API (`/api/stats`) atau dari harga plan; jangan menulis angka karangan.
