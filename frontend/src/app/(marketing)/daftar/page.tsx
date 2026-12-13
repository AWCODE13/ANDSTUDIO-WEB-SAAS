"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { api } from "@/lib/api";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CalendarCheck, CreditCard, MessageCircle, ReceiptText } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Container } from "@/components/ui/Section";

const FEATURES = [
  { icon: CalendarCheck, title: "Kalender slot real-time", desc: "Klien hanya bisa memesan slot yang masih kosong." },
  { icon: CreditCard, title: "Pembayaran Midtrans", desc: "DP 30% atau lunas, dibayar klien sendiri." },
  { icon: MessageCircle, title: "Link foto via WhatsApp", desc: "Tempel link Google Drive, terkirim ke klien." },
  { icon: ReceiptText, title: "Laporan keuangan", desc: "Pemasukan dan pengeluaran di satu laporan." },
];

function DaftarContent() {
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan") === "pro" ? "pro" : "free";

  const [formData, setFormData] = useState({
    studio_name: "",
    address: "",
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
    terms: false,
    plan: plan,
    instagram_url: "",
    operational_start: "09:00",
    operational_end: "21:00",
    logo_file: null, // File object untuk logo studio
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // Pesan error ada di atas form; bawa ke layar saat muncul.
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);

  useEffect(() => {
    setFormData((prev) => ({ ...prev, plan }));
  }, [plan]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type, files } = e.target as HTMLInputElement & {
      files?: FileList;
    };
    if (type === "file" && files && files[0]) {
      const file = files[0];
      setFormData((prev) => ({ ...prev, [name]: file }));
      // Preview logo
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // Temuan #12: Validasi URL Instagram
  const validateInstagramUrl = (url: string): string | null => {
    if (!url || url.trim() === "") return null; // Opsional
    const trimmed = url.trim();
    const validPrefixes = ["https://instagram.com/", "https://www.instagram.com/"];
    if (!validPrefixes.some((prefix) => trimmed.startsWith(prefix))) {
      return "URL Instagram harus diawali dengan https://instagram.com/ atau https://www.instagram.com/";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validasi Instagram URL client-side
    const igError = validateInstagramUrl(formData.instagram_url);
    if (igError) {
      setError(igError);
      return;
    }

    setLoading(true);

    try {
      // Prepare FormData untuk mengirim file logo jika ada
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          // File check untuk TypeScript: typeof File === 'object' + name property
          if (typeof value === "object" && value !== null && "name" in value) {
            formDataToSend.append(key, value as File);
          } else if (typeof value === "boolean") {
            formDataToSend.append(key, value ? "1" : "0");
          } else {
            formDataToSend.append(key, String(value));
          }
        }
      });

      const res = await api.registerTenant(formDataToSend);
      if (res.success) {
        // Redirect ke dashboard Laravel pakai origin terpercaya + path statis.
        // Jangan pakai res.data.dashboard_url (server-controlled) — open redirect.
        const appUrl =
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8000";
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = `${appUrl}/app/dashboard`;
      }
    } catch (err: any) {
      setError(err.message || "Gagal mendaftar. Silakan coba lagi.");
      setLoading(false);
    }
  };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8000";

  return (
    <Container className="py-12 sm:py-16">
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,560px)]">
        {/* Panel kiri */}
        <div className="lg:sticky lg:top-24">
          <Badge tone="accent">{plan === "pro" ? "Plan Pro · trial 14 hari" : "Plan Free"}</Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-ink text-balance sm:text-5xl">Daftarkan studio Anda.</h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            Halaman booking, pembayaran Midtrans, dan pengiriman hasil foto via WhatsApp, siap dipakai hari ini.
          </p>
          <ul className="mt-8 space-y-4">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-3">
                <f.icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block text-sm font-medium text-ink">{f.title}</span>
                  <span className="block text-sm text-muted">{f.desc}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm text-muted">Tanpa kartu kredit.</p>
        </div>

        {/* Form */}
        <Card className="p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Data studio & akun</h2>
          <p className="mt-1 text-sm text-muted">Kolom bertanda * wajib diisi.</p>

          {error && (
            <div ref={errorRef} role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-8">
            <fieldset className="space-y-4">
              <legend className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-muted">Studio</legend>
              <Field label="Nama studio *" htmlFor="studio_name" hint="Dipakai untuk alamat halaman booking studio Anda.">
                <Input
                  id="studio_name"
                  type="text"
                  name="studio_name"
                  value={formData.studio_name}
                  onChange={handleChange}
                  required
                  placeholder="Contoh: Kaviagraduation"
                />
              </Field>
              <Field label="Alamat studio *" htmlFor="address" hint="Ditampilkan di profil studio dan dipakai untuk invoice.">
                <Textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Jalan, kelurahan, kecamatan, kota, provinsi, kode pos"
                />
              </Field>
              <Field label="Akun Instagram (opsional)" htmlFor="instagram_url">
                <Input
                  id="instagram_url"
                  type="text"
                  name="instagram_url"
                  value={formData.instagram_url}
                  onChange={handleChange}
                  placeholder="https://instagram.com/studioanda"
                />
              </Field>
              <Field label="Logo studio (opsional)" htmlFor="logo_file" hint="JPG, PNG, atau WebP. Maksimal 2 MB.">
                <div className="flex items-center gap-3">
                  <Input
                    id="logo_file"
                    type="file"
                    name="logo_file"
                    accept="image/*"
                    onChange={handleChange}
                    className="py-2 file:mr-3 file:rounded-lg file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-sm file:text-ink"
                  />
                  {logoPreview && (
                    <img src={logoPreview} alt="Pratinjau logo" className="size-11 shrink-0 rounded-lg border border-line object-cover" />
                  )}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Jam buka" htmlFor="operational_start">
                  <Input id="operational_start" type="time" name="operational_start" value={formData.operational_start} onChange={handleChange} />
                </Field>
                <Field label="Jam tutup" htmlFor="operational_end">
                  <Input id="operational_end" type="time" name="operational_end" value={formData.operational_end} onChange={handleChange} />
                </Field>
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-muted">Akun pemilik</legend>
              <Field label="Nama Anda *" htmlFor="name">
                <Input id="name" type="text" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required placeholder="Nama lengkap" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email *" htmlFor="email">
                  <Input id="email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} required placeholder="studio@email.com" />
                </Field>
                <Field label="WhatsApp *" htmlFor="phone">
                  <Input id="phone" type="tel" name="phone" autoComplete="tel" inputMode="tel" value={formData.phone} onChange={handleChange} required placeholder="08xxxxxxxxxx" />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Kata sandi *" htmlFor="password">
                  <Input
                    id="password"
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    placeholder="Min. 8 karakter"
                  />
                </Field>
                <Field label="Ulangi kata sandi *" htmlFor="password_confirmation">
                  <Input
                    id="password_confirmation"
                    type="password"
                    name="password_confirmation"
                    autoComplete="new-password"
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    required
                    minLength={8}
                    placeholder="Ulangi kata sandi"
                  />
                </Field>
              </div>
            </fieldset>

            <label className="flex items-start gap-3 text-sm text-muted">
              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
                required
                className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]"
              />
              <span>Saya menyetujui Syarat & Ketentuan AndStudio, dan data saya diproses sesuai Kebijakan Privasi.</span>
            </label>

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              {loading ? "Memproses…" : plan === "pro" ? "Daftar & mulai trial Pro" : "Daftar gratis"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Sudah punya akun?{" "}
            <a href={`${appUrl}/login`} className="font-medium text-accent hover:text-accent-hover">
              Masuk di sini
            </a>
          </p>
        </Card>
      </div>
    </Container>
  );
}

export default function DaftarPage() {
  return (
    <Suspense fallback={<Container className="py-16 text-sm text-muted">Memuat…</Container>}>
      <DaftarContent />
    </Suspense>
  );
}
