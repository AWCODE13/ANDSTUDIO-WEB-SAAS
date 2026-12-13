import { cn } from "./cn";
import { buttonClass } from "./Button";

/** Normalisasi nomor Indonesia ke format wa.me (62...). */
export function waNumber(phone?: string | null): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 9) return null;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

/** Tombol "Tanya studio" ke WhatsApp. Tidak dirender bila studio tidak punya nomor. */
export function WhatsAppButton({
  phone,
  label = "Tanya studio lewat WhatsApp",
  message,
  className,
}: {
  phone?: string | null;
  label?: string;
  message?: string;
  className?: string;
}) {
  const number = waNumber(phone);
  if (!number) return null;
  const href = `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonClass("secondary", "sm"), "text-success", className)}
    >
      {label}
    </a>
  );
}
