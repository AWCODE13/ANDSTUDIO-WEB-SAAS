const idr = new Intl.NumberFormat("id-ID");

/** "Rp 250.000" */
export function rupiah(value: number | string | null | undefined): string {
  return `Rp ${idr.format(Number(value ?? 0))}`;
}

export const CATEGORY_LABEL: Record<string, string> = {
  wisuda: "Wisuda",
  "self-photo": "Self Photo",
  portrait: "Potret",
  keluarga: "Keluarga",
  produk: "Produk",
  akad: "Akad",
  prewedding: "Pre-wedding",
  engagement: "Engagement",
  maternity: "Maternity",
  newborn: "Newborn",
  birthday: "Ulang Tahun",
  corporate: "Korporat",
  event: "Event",
  lain: "Lainnya",
};

export function categoryLabel(c?: string | null): string {
  if (!c) return "";
  return CATEGORY_LABEL[c] ?? c;
}
