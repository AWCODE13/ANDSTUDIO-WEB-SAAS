# Revisi UI Publik: Gaya Kaca + Alur Booking untuk Orang Awam

Revisi atas `2026-12-13-public-ui-redesign-design.md` (branch `feat/redesign-ui-publik`, 15 commit). Semua yang tidak disebut di
sini tetap berlaku dari dokumen itu: logika data, klaim fitur (§10a), pembagian GSAP/Motion, halaman yang dicakup.

## 1. Kenapa revisi

Masukan pemilik setelah melihat hasil pertama: **"terlalu polos dan UX-nya masih terlalu sulit buat awam."**

Temuan saat dicoba di HP 375px:
- Foto paket berupa gradasi buram; semua gelap satu warna. Halaman terasa kosong.
- Form booking ada di satu kartu di bawah lipatan layar. Label langkah terpotong, deretan tanggal harus digeser (dan sebagian
  tanggal tidak bisa dijangkau sama sekali, temuan reviewer #1), bagian jam kosong tanpa penjelasan.
- Istilah teknis: "DP minimal", "Kapasitas", kategori huruf kecil "graduation".

Referensi: alur Booksy/Fresha (layanan → jam → data → konfirmasi, satu hal per langkah), kartu paket IGNOS Studio Bali (durasi,
isi paket, harga per sesi langsung terlihat), halaman booking Untitled Studios (foto hangat sebagai pembangun kepercayaan).

## 2. Keputusan pemilik

- **Gaya kaca (glassmorphism), tanpa oranye.** Panel transparan buram di atas latar gradasi lembut biru-ungu-biru langit.
- **Dua tema: kaca terang untuk mode terang, kaca gelap untuk mode malam.** Tombol ganti tema tetap ada.
- **Alur booking satu pertanyaan per layar** (disetujui lewat mockup).
- **Foto dari internet** untuk galeri dan foto yang dibutuhkan. Pinterest tidak dipakai (hak cipta); sumbernya Pexels yang
  berlisensi gratis untuk komersial. Foto final dipilih pemilik dari lembar kandidat.

## 3. Sistem visual

**Latar:** gradasi radial lembut, dipasang sekali di `body` (bukan per halaman).
- Terang: `#EEF1FA` + cahaya `#C7D2FE` (indigo muda), `#BAE6FD` (biru langit), `#DDD6FE` (ungu muda).
- Gelap: `#0B0D1A` + cahaya indigo, biru langit, dan ungu pada opasitas 40–55%.

**Panel kaca** (utility `.glass` di `globals.css`):
- Terang: `rgba(255,255,255,.62)`, `backdrop-filter: blur(18px) saturate(160%)`, border putih 75%, bayangan lembut kebiruan.
- Gelap: `rgba(255,255,255,.08)`, blur 18px, border putih 14%.
- Fallback tanpa `backdrop-filter` (`@supports not`): panel dibuat lebih pekat (terang 92%, gelap `#161A2E`) supaya teks tetap terbaca.
- **Teks tidak pernah langsung di atas foto atau gradasi**, selalu di atas panel kaca atau latar polos.

**Aksen:** indigo `#4F5BD5` (terang) / `#818CF8` (gelap), tombol utama bergradasi indigo → biru (`#5B6CF0 → #4049C7` terang,
`#818CF8 → #38BDF8` gelap). Tidak ada oranye/tembaga lagi. Hijau, kuning, merah tetap hanya untuk status.

**Kontras:** semua pasangan teks/latar wajib WCAG AA (4,5:1 teks normal), diukur di kedua tema termasuk teks di atas panel kaca
dan teks putih di tombol. Ini juga menutup temuan reviewer #3.

**Tema default:** kalau pengunjung belum pernah memilih, **ikut setelan perangkat** (`prefers-color-scheme`), karena sekarang kedua
tema sama-sama jadi. Pilihan manual disimpan di `localStorage.theme` dan menang. Script anti-kedip di `<head>` diperbarui; `viewport.themeColor`
diberi dua nilai sesuai media query. *(Panggilan saya; mengganti keputusan lama "gelap selalu default".)*

**Bentuk:** radius kartu 18px, tombol 14px, chip `rounded-full`. Huruf tetap Plus Jakarta Sans; judul lebih tebal (800) dan lebih besar
di HP (18–20px untuk judul langkah).

## 3a. Revisi antislop (13 Des 2026, permintaan pemilik: "terapkan anti slop sederhana saja")

Mockup acuan: `mockup-sederhana-v7.html` (companion). Keputusan ini mengalahkan bagian §3 yang bertentangan.
- **Kaca hanya 2 elemen:** menu atas dan kartu tengah dinding album (kaca di atas foto memang perlu agar teks terbaca). Kartu, layar HP,
  langkah, dan panel lain memakai permukaan solid + garis 1px.
- **Gradasi tipis satu warna** (indigo memudar ke latar) hanya di hero dan blok ajakan daftar, untuk menandai titik masuk dan titik
  aksi. Tidak ada teks bergradasi, tombol bergradasi, atau cahaya warna-warni di seluruh halaman.
- **Warna:** latar netral, satu aksen indigo (#4350C8 terang / #8B95F5 gelap), hijau hanya untuk status sukses. Tombol solid, radius 10px
  (bukan pil), kartu 14px.
- **Motif identitas:** foto berbingkai putih seperti cetakan foto, dipakai konsisten di hero, dinding album, carousel, dan kartu paket.
- **Font:** Plus Jakarta Sans (dibuat desainer Indonesia, cocok untuk produk lokal).
- **Tanpa:** ikon emoji, label huruf besar berjarak lebar, panah dekoratif di tombol, badge klaim ("Akurasi 100%", "Konversi tinggi"),
  autoplay carousel.
- **Teks situs lama dipertahankan** (permintaan pemilik): menu Beranda, Fitur Unggulan, Studio Partner, Cara Kerja, Statistik, Cek
  Pesanan, Daftar Studio; tagline "SAAS PHOTOGRAPHY MANAGEMENT"; judul "Fitur Operasional Siap Pakai", "Pengalaman Reservasi Mulus",
  "Studio yang Menggunakan And Studio", "Siap Mengoperasikan Studio Tanpa Ribet Chat?" beserta subjudulnya. Isi kartu fitur dan
  langkah dikoreksi sesuai audit klaim (DP 30%/lunas, tanpa add-on, tanpa pengingat H-1, tanpa multi-staff; kartu ke-6 diganti
  "Cek Pesanan Mandiri" yang memang ada). Empat langkah alur menjadi judul di atas empat layar HP.
- **Statistik:** angka asli dari `/api/stats`; angka 0 (mis. kepuasan klien sebelum ada ulasan) disembunyikan.
- **Fitur:** daftar dua kolom bergaris, fitur pertama lebih besar, bukan 6 kartu identik.
- **WhatsApp:** tombol "Tanya studio lewat WhatsApp" di kartu info studio, bukan tombol mengambang yang menutupi paket.

## 4. Foto dan carousel

**Sumber foto, urutan prioritas:**
1. **Foto asli studio** yang diunggah lewat dashboard (foto paket, `PackagePhoto`). Selalu menang.
2. **Foto asli Kaviagraduation** (izin Kavia sudah dikonfirmasi pemilik, 13 Des 2026). 48 foto dari 5 postingan IG Kavia sudah ada di
   `~/Desktop/foto-kavia/semua/` (1080–2160 px). Dipakai dua cara: (a) diunggah sebagai foto paket Kavia lewat dashboard lokal untuk
   data demo; (b) ±26 foto terpilih jadi aset situs `frontend/public/album/kavia-*.jpg` (lebar 1080 px) khusus untuk dinding album
   beranda, dengan `CREDITS.md` menyebut @kaviagraduation dan izinnya.
3. **Foto stok Indonesia** dari Pexels (lisensi gratis komersial, resolusi asli 2.600–5.800 px) untuk paket/studio tanpa foto dan
   untuk hero beranda. Dipilih pemilik dari lembar kandidat, diunduh sekali (dengan izin) ke `frontend/public/placeholders/` dengan
   lebar 1.600 px, kredit di `CREDITS.md`. Pinterest tidak dipakai (hak cipta).

`placeholderFor(key, kind, category?)` memilih dari foto stok secara deterministik, dikelompokkan per kategori (wisuda → foto
wisuda, keluarga → foto keluarga, lain → campuran).

**Carousel (pemilik: "foto studio bisa beberapa, jadi carousel kaya code sebelumnya"):**
- Sistem belum punya galeri foto khusus studio (tenant hanya punya logo). Carousel studio diisi **gabungan foto dari semua paket**
  studio itu (maks 10, urut sesuai paket), fallback ke foto stok bila kosong. Tidak ada perubahan backend.
- Komponen `DepthCarousel` lama (3D, foto tengah besar, foto samping mundur dan miring) dikembalikan dari git (`d1b1e61`) dan
  digayakan ulang: bingkai kaca, tombol panah kaca, titik indikator, geser dengan jari, panah keyboard, autoplay pelan yang berhenti saat
  disentuh/hover dan mati saat `prefers-reduced-motion`.
- Dipakai di: **sampul halaman studio** (foto gabungan) dan **halaman paket** (foto paket; ketuk foto = perbesar, menggantikan foto
  utama datar di `PackageGallery`, thumbnail dan dialog zoom tetap).
- Di HP: 1 foto penuh + intip foto samping; di desktop: 3 foto dalam kedalaman.

## 4a. Dinding album (efek scroll, permintaan pemilik)

Referensi pemilik: kumpulan foto tersebar yang bertambah saat di-scroll lalu hilang. Di AndStudio artinya "kumpulan album semua studio".
- **Letak:** beranda, satu bagian setelah hero ("Dari studio partner"). Opsional versi kecil di halaman studio (foto paket studio itu).
- **Perilaku:** bagian setinggi ±4 layar, isi menempel di layar (sticky). Saat di-scroll, ±26 foto muncul satu per satu dari
  kedalaman (3D `translateZ`, miring → lurus, pudar → tampak) di posisi tersebar yang tidak menutupi kartu kaca di tengah. Setelah
  ±75% bagian, foto terbang ke arah layar dan memudar; kartu tengah ikut pudar di akhir. Scroll ke atas memutar balik.
- **Kartu tengah (kaca):** label "DARI STUDIO PARTNER", judul "Banyak momen. Satu tempat booking.", satu kalimat, tombol "Lihat studio".
- **Teknis:** GSAP ScrollTrigger scrub lewat `ScrollScene` (aturan animasi yang sudah ada). Foto lewat `next/image` ukuran kecil
  (`sizes` ≤ 200px), lazy. HP: ±14 foto, lebih kecil. `prefers-reduced-motion`: foto tampil diam dalam grid, tanpa pin.
- **Mockup:** `dinding-album-v2.html` (companion) sudah disetujui arahnya oleh pemilik melalui gambar referensi.

## 5. Alur booking baru (halaman paket)

Pemicu: tombol **Booking** di kartu paket (halaman studio) atau tombol "Pilih jadwal" di halaman paket.

**Bentuk:** di HP, wizard tampil **layar penuh** (`fixed inset-0`, panel kaca atas berisi tombol kembali + "Langkah N dari 4" + bilah
progres, panel kaca bawah berisi ringkasan harga + tombol lanjut). Di desktop, wizard berada di kartu kaca sticky di sisi kanan
seperti sekarang, dengan isi langkah yang sama. Tombol kembali di langkah 1 menutup wizard.

| Langkah | Judul | Isi |
|---|---|---|
| 1 | Mau foto tanggal berapa? | Kalender sebulan (grid 7 kolom, navigasi bulan). Tanggal yang ada di `availableSlots` = hijau dan bisa dipilih; lainnya abu dan dicoret. Keterangan warna di bawahnya. Bulan pertama = bulan tanggal kosong terdekat. |
| 2 | Jam berapa? | Daftar jam besar "09.00 – 09.30" dari slot tanggal terpilih, label "Kosong" / "✓ Dipilih". |
| 3 | Booking atas nama siapa? | Nama, Nomor WhatsApp, Email, dengan contoh isian dan kalimat "Bukti booking dikirim ke WhatsApp ini." Validasi tetap `reportValidity()`. |
| 4 | Mau bayar berapa sekarang? | Dua kartu pilihan besar: **Bayar sebagian dulu** Rp X ("Sisa Rp Y dibayar online kapan saja sebelum sesi") dan **Bayar lunas** Rp Z ("Tidak perlu bayar lagi"). Ringkasan pesanan. Baris "Dibayar lewat Midtrans: QRIS, transfer bank, e-wallet". Tombol "Bayar Rp …". |

Catatan:
- **API publik hanya mengirim slot yang masih kosong** (`StudioController` memfilter `status = available`). Jadi tidak ada label "Penuh";
  tanggal tanpa slot otomatis abu. Tidak ada perubahan backend.
- Nilai `payment_option` tetap `dp` / `full`; `handleSubmit`, payload, dan alur Snap tidak berubah.
- Pilihan tanggal/jam/data/pembayaran tetap di state yang sama; wizard hanya mengganti tampilan.

## 6. Bahasa sehari-hari

| Sekarang | Jadi |
|---|---|
| DP 30% / DP minimal | Bayar sebagian dulu (Rp …) |
| Lunas | Bayar lunas |
| Kapasitas | Maks N orang |
| Mulai dari | Harga |
| graduation / self-photo | Wisuda / Self photo (huruf kapital awal, tanda hubung jadi spasi) |
| Pilih jadwal | Booking |
| Pelunasan | Bayar sisa |

**Tombol "Tanya studio"** (WhatsApp) mengambang di halaman studio, paket, dan wizard, hanya bila studio punya nomor telepon
(`wa.me/<phone>` seperti di halaman profil). Posisinya tidak menutupi bar bawah.

## 7. Halaman lain

- **Studio:** kartu paket horizontal (foto kiri, nama, durasi · orang · isi, harga, tombol Booking). Header nama studio di atas foto
  sampul dengan panel kaca. Filter kategori jadi tombol `aria-pressed` (reviewer #11). Pesan kosong dibedakan: "Studio ini belum
  punya paket" vs "Belum ada paket di kategori ini" (#12).
- **Pesanan/bayar:** gaya kaca, istilah sehari-hari, status dalam kalimat ("Menunggu pembayaran — selesaikan sebelum 14.30").
  Pesan gagal dibedakan: kode tidak ditemukan vs gangguan koneksi + tombol "Coba lagi" (#6).
- **Marketing:** latar dan panel kaca, hero dengan foto asli miring 3D + kartu kaca "Booking baru" dan "WhatsApp" mengambang di
  kedalaman berbeda (GSAP scrub tetap). Judul hero "Klien booking & bayar sendiri. Anda tinggal memotret." Tiga langkah bergambar.
  Stepper Cara Kerja tetap, dibungkus panel kaca. Menu mobile menutup saat tautan diklik, termasuk `/#fitur` (#5).
- **Komponen kecil:** `ScrollToTop` pakai token dan disembunyikan saat bar bawah tampil (#7); fallback Suspense pakai `Skeleton`
  (#8); `Button href` meneruskan atribut lain (#10); `Field` memasang `aria-describedby` dan `aria-invalid` (#10); dialog zoom
  galeri mengunci fokus dan scroll, dan foto utama bisa diketuk untuk memperbesar (#9); nama studio tidak berkedip saat pindah
  dari halaman studio ke paket (#15).

## 8. Butuh keputusan pemilik

1. **Angka DP di halaman publik** (reviewer #2): paket punya field "DP minimal" (misalnya Rp50.000), tapi API booking publik selalu
   menagih 30% (misalnya Rp45.000). Saran: **tampilkan hanya angka 30% yang benar-benar ditagih**, sembunyikan "DP minimal" di
   halaman publik.
2. **Bagian Tim di /tentang** (reviewer #4): 4 nama dan bio tidak bisa diverifikasi. Saran: **hapus**, kecuali pemilik memberi nama asli.
3. **Klaim dukungan "WhatsApp dan email" di FAQ** (#13): benar atau tidak?
4. **Foto mana yang dipakai** dari lembar kandidat, dan izin mengunduhnya.

## 9. Bukan bagian revisi ini

Portal admin Laravel, perubahan backend, label DP untuk booking yang dibuat admin (reviewer #14), fitur baru.

## Approaches

1. **Restyle di atas branch yang ada (dipilih).** Token, primitives, dan halaman yang sudah dirombak dipakai ulang; hanya lapisan
   visual dan alur booking yang diganti. Logika pembayaran yang sudah diuji tetap. Paling cepat dan paling aman.
2. **Mulai lagi dari `main`.** Membuang 15 commit termasuk koreksi klaim dan perbaikan yang sudah diuji. Tidak ada keuntungan.
3. **Pakai library UI kaca siap jadi.** Menambah dependensi dan tampilan "template"; utility `.glass` sendiri cukup.
