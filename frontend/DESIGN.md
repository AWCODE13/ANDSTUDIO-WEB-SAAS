# AndStudio: Sistem Desain UI Publik

Berlaku untuk semua halaman publik Next.js (marketing dan alur pelanggan). Portal admin Laravel tidak termasuk.
Sumber keputusan: `docs/superpowers/specs/2026-12-13-public-ui-glass-revision-design.md` (bagian §3a mengalahkan §3).

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2. Marketing boleh bergerak saat di-scroll; alur pesanan dan bayar tenang.

## 1. Karakter

Rapi, terang, dan mudah dipakai orang awam. Foto studio asli jadi isi utama, bukan hiasan.
Motif khas: foto berbingkai putih seperti foto cetak (`.print`), dipakai di hero, dinding album, carousel, dan kartu.

## 2. Token warna

| Token | Terang | Gelap |
|---|---|---|
| canvas | #f4f5f9 | #0f1120 |
| surface | #ffffff | #181b2e |
| surface-2 | #eceef5 | (lihat globals.css) |
| line | #dadde8 | (lihat globals.css) |
| ink | #151a30 | #eef0fa |
| muted | #4a5170 | #aeb4d2 |
| accent | #4350c8 | #8b95f5 |
| accent-ink | #ffffff | #0f1120 |

- Satu aksen indigo. Hijau, kuning, merah hanya untuk status (tersedia, menunggu, gagal).
- Tema mengikuti setelan perangkat sampai pengunjung memilih manual (disimpan di localStorage `theme`). Skrip di `app/layout.tsx` mencegah kedipan.
- Semua pasangan teks lulus WCAG AA: jalankan `node scripts/contrast.mjs`.

## 3. Tipografi

- Plus Jakarta Sans untuk semua teks: huruf Indonesia terbaca jelas dan berkarakter ramah.
- Playfair Display hanya untuk logo `andstudio.`.
- Label kecil di atas judul memakai huruf biasa (bukan kapital berjarak lebar), warna aksen.

## 4. Bentuk dan kedalaman

- Tombol dan input radius 10px, kartu 14px (`--radius-card`), foto cetak 4px.
- Kaca (`.glass`) hanya di header dan kartu tengah dinding album.
- Gradasi tipis satu warna hanya di hero (`.wash-hero`) dan blok ajakan daftar (`.wash-cta`).
- Bayangan hanya untuk foto cetak dan elemen yang melayang (catatan "Booking baru", dialog).

## 5. Komponen

- `ui/Button`, `ui/Field`, `ui/Section`, `ui/WhatsAppButton` (hilang jika studio tidak punya nomor).
- `PhotoCarousel`: foto tengah besar, samping miring 3D, geser/tombol/panah keyboard, tanpa autoplay, klik untuk perbesar.
- `booking/BookingWizard` + `booking/MonthCalendar`: 4 langkah (tanggal, jam, data diri, bayar). Di HP layar penuh, tombol kembali perangkat menutupnya.
- `marketing/AlbumWall`, `marketing/PartnerGrid`, `marketing/HowItWorksStepper`.
- Header: `MarketingNav` (menu situs lama) dan `CustomerHeader` (nama studio, Cek Pesanan, tema).
- Setiap tampilan data punya keadaan memuat, kosong, dan galat. Galat 404 dibedakan dari server bermasalah.

## 6. Gerak

- GSAP ScrollTrigger: dinding album (foto muncul dari kedalaman lalu terbang keluar) dan HP berputar di Cara Kerja.
- Motion: muncul halus saat masuk layar dan hover.
- Keduanya tidak boleh menganimasikan elemen yang sama.
- `prefers-reduced-motion`: dinding album jadi grid diam, efek scroll mati.
- Halaman pesanan dan bayar tanpa animasi dekoratif.

## 7. Copy

- Bahasa sehari-hari: "Bayar sebagian (30%)" bukan "DP", "Bayar sisa" bukan "pelunasan".
- Tanpa tanda pisah panjang (em dash), tanpa emoji, tanpa panah hiasan di tombol.
- Klaim fitur harus benar-benar ada di sistem. `npm run check:claims` memblokir frasa yang tidak benar.
- Angka statistik hanya dari `/api/stats`, angka 0 disembunyikan.

## 8. Foto

- `public/album/`: foto Kaviagraduation dengan izin (lihat `CREDITS.md`).
- `public/placeholders/`: foto stok Pexels untuk studio yang belum mengunggah foto, selalu diberi keterangan "foto contoh".
