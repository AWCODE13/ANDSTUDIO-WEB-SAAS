const COUNT = 6;

/**
 * Gambar pengganti stabil untuk studio/paket tanpa foto (spec §9).
 * Kunci yang sama selalu mendapat gambar yang sama.
 */
export function placeholderFor(key: string | number, kind: "studio" | "package" = "package"): string {
  const s = `${kind}:${key}`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return `/placeholders/backdrop-${(h % COUNT) + 1}.svg`;
}
