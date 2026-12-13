import { categoryLabel as baseCategoryLabel } from "./format";

/** Label kategori yang rapi untuk semua halaman ("self-photo" -> "Self Photo", "graduation" -> "Wisuda"). */
export function categoryLabel(c?: string | null): string {
  if (!c) return "";
  const known: Record<string, string> = { graduation: "Wisuda", family: "Keluarga", product: "Produk" };
  if (known[c]) return known[c];
  const base = baseCategoryLabel(c);
  if (base !== c) return base;
  return c.replace(/[-_]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

/** Bahasa sehari-hari untuk opsi bayar. */
export function paymentLabel(option?: string | null): string {
  switch (option) {
    case "dp":
      return "Bayar sebagian (30%)";
    case "full":
      return "Bayar lunas";
    case "settlement":
      return "Bayar sisa";
    default:
      return option ?? "";
  }
}
