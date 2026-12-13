"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import { api, resolveMediaUrl } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { AlertCircle, ArrowLeft, CalendarDays, Check, CheckCircle2, Clock, User, Users, Wallet } from "lucide-react";
import { Skeleton } from "@/components/Skeleton";
import { PackageGallery } from "@/components/PackageGallery";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Container } from "@/components/ui/Section";
import { StateMessage } from "@/components/ui/StateMessage";
import { cn } from "@/components/ui/cn";
import { placeholderFor } from "@/lib/placeholder";
import { rupiah } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { useStudioChrome } from "@/context/StudioChromeContext";

type Slot = {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
};

const STEPS = [
  { id: 1, label: "Tanggal & Waktu", icon: CalendarDays },
  { id: 2, label: "Data Pemesan", icon: User },
  { id: 3, label: "Pembayaran", icon: Wallet },
];

export default function PackageView({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = use(params);
  const router = useRouter();
  const { setStudio } = useStudioChrome();
  const formRef = useRef<HTMLDivElement>(null);
  const [formVisible, setFormVisible] = useState(false);

  const [data, setData] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    payment_option: "dp" as "dp" | "full",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Muat detail paket dari API.
  useEffect(() => {
    api
      .getPackage(slug, id)
      .then((res: any) => setData(res.data))
      .catch(() => setError("Gagal memuat detail paket"));
  }, [slug, id]);

  // Group slot per tanggal
  const slotsByDate = useMemo(() => {
    const out: Record<string, Slot[]> = {};
    if (data?.availableSlots) {
      Object.entries(data.availableSlots as Record<string, Slot[]>).forEach(
        ([date, slots]) => {
          out[date] = slots;
        }
      );
    }
    return out;
  }, [data]);

  const galleryImages = useMemo(() => {
    const photos = data?.package?.photos || [];
    const packageName = data?.package?.name || "Foto paket";
    const list = photos
      .map((p: any) => ({ src: resolveMediaUrl(p.photo_url) || "", alt: packageName }))
      .filter((p: { src: string }) => p.src);
    return list.length ? list : [{ src: placeholderFor(id, "package"), alt: packageName }];
  }, [data, id]);

  // Nama studio di header pelanggan (respons paket tidak memuat nama studio).
  useEffect(() => {
    let alive = true;
    api
      .getStudio(slug)
      .then((res: any) => {
        if (alive && res?.data?.tenant?.name) setStudio({ name: res.data.tenant.name, slug });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      setStudio(null);
    };
  }, [slug, setStudio]);

  // Bar bawah (mobile) disembunyikan saat form sudah terlihat agar tidak menutupi tombol.
  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -20% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [data]);

  const dates = Object.keys(slotsByDate);

  // Auto pilih tanggal & slot pertama saat data paket sudah tersedia.
  useEffect(() => {
    if (dates.length > 0 && !selectedDate) {
      setSelectedDate(dates[0]);
      setSelectedSlot(slotsByDate[dates[0]][0]);
    }
  }, [dates, slotsByDate, selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setLoading(true);
    setError(null);

    try {
      const res = await api.createBooking(slug, id, {
        ...formData,
        booking_slot_id: selectedSlot.id,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push(`/pesanan/${res.data.booking_code}`);
        }, 1600);
      }
    } catch (err: any) {
      setError(err.message || "Gagal membuat booking");
      setLoading(false);
    }
  };



  if (error && !data) {
    return (
      <StateMessage
        icon={AlertCircle}
        title="Paket tidak dapat dimuat"
        description={error}
        actions={<Button href={`/studio/${slug}`}>Kembali ke katalog</Button>}
      />
    );
  }

  if (!data) {
    return (
      <Container size="lg" className="py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
          <Skeleton className="aspect-[4/3] w-full rounded-card" />
          <Skeleton className="h-96 w-full rounded-card" />
        </div>
      </Container>
    );
  }

  const pkg = data.package;
  const amountToPay =
    formData.payment_option === "full"
      ? Number(pkg.price)
      : Number(pkg.price) * 0.3;

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const facts = [
    { icon: Clock, label: "Durasi", value: `${pkg.duration_minutes} menit` },
    { icon: Users, label: "Kapasitas", value: `Maks ${pkg.max_persons} orang` },
    { icon: Wallet, label: "DP minimal", value: rupiah(pkg.down_payment_min) },
  ];

  return (
    <>
      <Container size="lg" className="pb-28 pt-8 lg:pb-16">
        <Link href={`/studio/${slug}`} className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Kembali ke katalog
        </Link>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
          {/* Kiri: galeri + info */}
          <div className="min-w-0 space-y-8">
            <PackageGallery images={galleryImages} />

            <div className="space-y-3">
              {pkg.category && <Badge>{categoryLabel(pkg.category)}</Badge>}
              <h1 className="text-3xl font-semibold tracking-tight text-ink">{pkg.name}</h1>
              {pkg.description && <p className="max-w-prose text-base leading-relaxed text-muted">{pkg.description}</p>}
            </div>

            <dl className="grid grid-cols-3 divide-x divide-line rounded-card border border-line">
              {facts.map((f) => (
                <div key={f.label} className="space-y-1 p-4">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <f.icon className="size-3.5" aria-hidden /> {f.label}
                  </dt>
                  <dd className="text-sm font-medium tabular-nums text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Kanan: ringkasan + form booking */}
          <div ref={formRef} id="booking" className="min-w-0 scroll-mt-20 lg:sticky lg:top-20">
            <Card className="overflow-hidden">
              <div className="flex items-end justify-between gap-4 border-b border-line p-5">
                <div>
                  <span className="block text-xs text-muted">Harga paket</span>
                  <span className="text-2xl font-semibold tabular-nums text-ink">{rupiah(pkg.price)}</span>
                </div>
                <span className="text-right text-xs text-muted">
                  DP 30%
                  <br />
                  <span className="tabular-nums text-ink">{rupiah(Number(pkg.price) * 0.3)}</span>
                </span>
              </div>

              {/* Langkah */}
              <ol className="flex border-b border-line text-xs">
                {STEPS.map((s) => {
                  const done = step > s.id;
                  const active = step === s.id;
                  return (
                    <li
                      key={s.id}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 py-3",
                        active ? "font-medium text-ink" : done ? "text-accent" : "text-muted",
                        active && "shadow-[inset_0_-2px_0_var(--accent)]",
                      )}
                    >
                      {done ? <Check className="size-3.5" aria-hidden /> : <span className="tabular-nums">{s.id}.</span>}
                      {s.label}
                    </li>
                  );
                })}
              </ol>

              <div className="p-5">
                {error && (
                  <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {error}
                  </div>
                )}

                {success ? (
                  <div className="py-8 text-center">
                    <CheckCircle2 className="mx-auto mb-3 size-10 text-success" aria-hidden />
                    <h2 className="text-lg font-semibold text-ink">Booking berhasil dibuat</h2>
                    <p className="mt-1 text-sm text-muted">Mengalihkan ke halaman pembayaran…</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    {/* ===== STEP 1: Tanggal & Waktu ===== */}
                    <div className={step === 1 ? "block space-y-5" : "hidden"}>
                      <fieldset>
                        <legend className="mb-2.5 text-sm font-medium text-ink">Tanggal</legend>
                        {dates.length === 0 ? (
                          <p className="rounded-xl border border-warning/25 bg-warning/10 p-3 text-sm text-warning">
                            Belum ada jadwal tersedia untuk paket ini. Silakan hubungi studio.
                          </p>
                        ) : (
                          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
                            {dates.map((date) => {
                              const active = selectedDate === date;
                              return (
                                <button
                                  key={date}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => {
                                    setSelectedDate(date);
                                    setSelectedSlot(slotsByDate[date][0]);
                                  }}
                                  className={cn(
                                    "w-16 shrink-0 rounded-xl border py-2 text-center transition-colors",
                                    active ? "border-accent bg-accent/10 text-ink" : "border-line text-muted hover:border-line-strong hover:text-ink",
                                  )}
                                >
                                  <span className="block text-[11px] uppercase tracking-wide">{format(new Date(date), "EEE", { locale: idLocale })}</span>
                                  <span className="block text-sm font-semibold">{format(new Date(date), "dd MMM", { locale: idLocale })}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </fieldset>

                      {selectedDate && (
                        <fieldset>
                          <legend className="mb-2.5 text-sm font-medium text-ink">Waktu sesi</legend>
                          <div className="grid grid-cols-3 gap-2">
                            {slotsByDate[selectedDate].map((slot: Slot) => {
                              const active = selectedSlot?.id === slot.id;
                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setSelectedSlot(slot)}
                                  className={cn(
                                    "rounded-xl border py-2 text-center text-sm tabular-nums transition-colors",
                                    active ? "border-accent bg-accent text-accent-ink" : "border-line text-ink hover:border-line-strong",
                                  )}
                                >
                                  {slot.start_time.substring(0, 5)}
                                  <span className={cn("block text-[10px]", active ? "opacity-80" : "text-muted")}>
                                    s/d {slot.end_time.substring(0, 5)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>
                      )}

                      <Button className="w-full" disabled={!selectedSlot} onClick={() => setStep(2)}>
                        Lanjut isi data pemesan
                      </Button>
                    </div>

                    {/* ===== STEP 2: Data Pemesan ===== */}
                    <div className={step === 2 ? "block space-y-4" : "hidden"}>
                      <Field label="Nama lengkap" htmlFor="customer_name">
                        <Input
                          id="customer_name"
                          type="text"
                          autoComplete="name"
                          value={formData.customer_name}
                          onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                          required
                          placeholder="Nama sesuai KTP"
                        />
                      </Field>
                      <Field label="Email" htmlFor="customer_email">
                        <Input
                          id="customer_email"
                          type="email"
                          autoComplete="email"
                          value={formData.customer_email}
                          onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                          required
                          placeholder="email@contoh.com"
                        />
                      </Field>
                      <Field label="Nomor WhatsApp" htmlFor="customer_phone" hint="Konfirmasi dan link hasil foto dikirim ke nomor ini.">
                        <Input
                          id="customer_phone"
                          type="tel"
                          autoComplete="tel"
                          inputMode="tel"
                          value={formData.customer_phone}
                          onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                          required
                          placeholder="08xxxxxxxxxx"
                        />
                      </Field>
                      <Field label="Catatan untuk studio (opsional)" htmlFor="notes">
                        <Textarea
                          id="notes"
                          value={formData.notes}
                          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                          rows={3}
                          className="resize-none"
                          placeholder="Misal: request kostum tertentu"
                        />
                      </Field>
                      <div className="flex gap-2 pt-1">
                        <Button variant="secondary" onClick={() => setStep(1)}>
                          Kembali
                        </Button>
                        <Button
                          className="flex-1"
                          onClick={(e) => {
                            // Validasi bawaan browser (wajib isi, format email) sebelum lanjut,
                            // karena field langkah 2 tersembunyi saat form dikirim di langkah 3.
                            const form = e.currentTarget.form;
                            const fields = ["customer_name", "customer_email", "customer_phone"].map((name) =>
                              form?.querySelector<HTMLInputElement>(`#${name}`),
                            );
                            if (fields.every((f) => f?.reportValidity())) setStep(3);
                          }}
                        >
                          Lanjut ke pembayaran
                        </Button>
                      </div>
                    </div>

                    {/* ===== STEP 3: Pembayaran ===== */}
                    <div className={step === 3 ? "block space-y-5" : "hidden"}>
                      <fieldset className="space-y-2">
                        <legend className="mb-2.5 text-sm font-medium text-ink">Opsi pembayaran</legend>
                        {[
                          {
                            value: "dp" as const,
                            title: "DP 30%",
                            amount: Number(pkg.price) * 0.3,
                            desc: "Sisa 70% dilunasi lewat Midtrans atau di studio.",
                          },
                          {
                            value: "full" as const,
                            title: "Lunas",
                            amount: Number(pkg.price),
                            desc: "Bayar penuh sekarang, tanpa sisa tagihan.",
                          },
                        ].map((opt) => {
                          const active = formData.payment_option === opt.value;
                          return (
                            <label
                              key={opt.value}
                              className={cn(
                                "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                                active ? "border-accent bg-accent/5" : "border-line hover:border-line-strong",
                              )}
                            >
                              <input
                                type="radio"
                                name="payment_option"
                                value={opt.value}
                                checked={active}
                                onChange={() => setFormData({ ...formData, payment_option: opt.value })}
                                className="mt-1 size-4 accent-[var(--accent)]"
                              />
                              <span className="flex-1">
                                <span className="flex items-baseline justify-between gap-3">
                                  <span className="text-sm font-medium text-ink">{opt.title}</span>
                                  <span className="text-sm font-semibold tabular-nums text-ink">{rupiah(opt.amount)}</span>
                                </span>
                                <span className="mt-0.5 block text-xs text-muted">{opt.desc}</span>
                              </span>
                            </label>
                          );
                        })}
                      </fieldset>

                      {selectedSlot && (
                        <div className="space-y-2 rounded-xl bg-surface-2 p-4 text-sm">
                          <div className="flex items-center gap-2 text-muted">
                            <CalendarDays className="size-4" aria-hidden />
                            <span className="text-ink">
                              {format(new Date(selectedSlot.date), "EEEE, d MMM yyyy", { locale: idLocale })} · {selectedSlot.start_time.substring(0, 5)} WIB
                            </span>
                          </div>
                          {formData.customer_name && (
                            <div className="flex items-center gap-2 text-muted">
                              <User className="size-4" aria-hidden />
                              <span className="text-ink">{formData.customer_name}</span>
                            </div>
                          )}
                          {formData.payment_option === "dp" && (
                            <div className="flex justify-between border-t border-line pt-2 text-muted">
                              <span>Sisa dibayar nanti</span>
                              <span className="tabular-nums">{rupiah(Number(pkg.price) * 0.7)}</span>
                            </div>
                          )}
                          <div className="flex items-baseline justify-between border-t border-line pt-2">
                            <span className="font-medium text-ink">Dibayar sekarang</span>
                            <span className="text-lg font-semibold tabular-nums text-ink">{rupiah(amountToPay)}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setStep(2)}>
                          Kembali
                        </Button>
                        <Button type="submit" className="flex-1" loading={loading} disabled={!selectedSlot}>
                          {loading ? "Memproses…" : `Bayar ${rupiah(amountToPay)}`}
                        </Button>
                      </div>
                      <p className="text-center text-xs text-muted">
                        Pembayaran diproses lewat Midtrans. Slot dikunci 15 menit setelah booking dibuat.
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </Card>
          </div>
        </div>
      </Container>

      {/* Bar bawah mobile */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 backdrop-blur-md transition-transform duration-300 ease-out-soft lg:hidden",
          formVisible ? "translate-y-full" : "translate-y-0",
        )}
        aria-hidden={formVisible}
      >
        <Container className="flex items-center justify-between gap-4 py-3">
          <div>
            <span className="block text-[11px] text-muted">Harga paket</span>
            <span className="text-lg font-semibold tabular-nums text-ink">{rupiah(pkg.price)}</span>
          </div>
          <Button onClick={scrollToForm} tabIndex={formVisible ? -1 : 0}>
            Pilih jadwal
          </Button>
        </Container>
      </div>
    </>
  );
}
