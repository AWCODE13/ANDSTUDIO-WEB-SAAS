const WISUDA = ["wisuda-1", "wisuda-2", "wisuda-3", "wisuda-4", "wisuda-5", "wisuda-6"];
const KELUARGA = ["keluarga-1", "keluarga-2", "keluarga-3"];
const ALL = [...WISUDA, ...KELUARGA];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Foto stok pengganti untuk studio/paket yang belum punya foto (spec §4).
 * Kunci yang sama selalu mendapat foto yang sama; kategori memilih kelompok foto yang cocok.
 */
export function placeholderFor(
  key: string | number,
  kind: "studio" | "package" = "package",
  category?: string | null,
): string {
  const c = (category ?? "").toLowerCase();
  const pool = /grad|wisuda/.test(c) ? WISUDA : /famil|keluarga/.test(c) ? KELUARGA : ALL;
  return `/placeholders/${pool[hash(`${kind}:${key}`) % pool.length]}.jpg`;
}

/**
 * onError untuk <img>: ganti ke foto cadangan sekali saja kalau file asli gagal dimuat
 * (misalnya file upload sudah tidak ada di server). Tanpa ini, browser menampilkan ikon gambar rusak.
 */
export function fallbackTo(src: string) {
  return (e: { currentTarget: HTMLImageElement }) => {
    const img = e.currentTarget;
    if (img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.removeAttribute("srcset");
    img.src = src;
  };
}
