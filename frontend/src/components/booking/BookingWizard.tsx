"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { AlertCircle, ArrowLeft, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { cn } from "@/components/ui/cn";
import { rupiah } from "@/lib/format";
import { MonthCalendar } from "./MonthCalendar";

export type Slot = { id: number; date: string; start_time: string; end_time: string; status: string };

export type BookingForm = {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  payment_option: "dp" | "full";
  notes: string;
};

const TITLES = ["Mau foto tanggal berapa?", "Jam berapa?", "Data diri Anda", "Pilih cara bayar"];

/**
 * Tampilan booking 4 langkah: tanggal, jam, data diri, bayar.
 * Hanya tampilan; state dan pengiriman dipegang halaman paket.
 */
export function BookingWizard({
  packageName,
  price,
  dates,
  slotsByDate,
  selectedDate,
  onSelectDate,
  selectedSlot,
  onSelectSlot,
  form,
  setForm,
  step,
  setStep,
  loading,
  error,
  success,
  onSubmit,
  onClose,
}: {
  packageName: string;
  price: number;
  dates: string[];
  slotsByDate: Record<string, Slot[]>;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  selectedSlot: Slot | null;
  onSelectSlot: (slot: Slot) => void;
  form: BookingForm;
  setForm: Dispatch<SetStateAction<BookingForm>>;
  step: number;
  setStep: (step: number) => void;
  loading: boolean;
  error: string | null;
  success: boolean;
  onSubmit: (e: FormEvent) => void;
  onClose?: () => void;
}) {
  const dp = Math.round(price * 0.3);
  const rest = price - dp;
  const payNow = form.payment_option === "full" ? price : dp;
  const longDate = (d: string) => format(parseISO(d), "EEEE, d MMMM yyyy", { locale: idLocale });

  const back = () => (step > 1 ? setStep(step - 1) : onClose?.());

  const nextFromData = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Validasi bawaan browser sebelum lanjut, karena field langkah 3 tersembunyi saat form dikirim.
    const formEl = e.currentTarget.form;
    const ids = ["customer_name", "customer_phone", "customer_email"];
    if (ids.every((name) => formEl?.querySelector<HTMLInputElement>(`#${name}`)?.reportValidity())) setStep(4);
  };

  if (success) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center p-8 text-center">
        <CheckCircle2 className="mb-3 size-12 text-success" aria-hidden />
        <h2 className="text-xl font-bold text-ink">Pesanan dibuat</h2>
        <p className="mt-1 text-sm text-muted">Membuka halaman pembayaran…</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col lg:max-w-none">
      <div className="border-b border-line px-5 pb-4 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={back}
            disabled={step === 1 && !onClose}
            aria-label={step === 1 ? "Tutup booking" : "Kembali ke langkah sebelumnya"}
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-[10px] border border-line text-ink hover:bg-surface-2 disabled:invisible",
              step === 1 && onClose ? "lg:invisible" : "",
            )}
          >
            {step === 1 ? <X className="size-5" aria-hidden /> : <ArrowLeft className="size-5" aria-hidden />}
          </button>
          <p className="text-sm font-medium text-muted" aria-live="polite">
            Langkah {step} dari 4
          </p>
          <span className="size-11 shrink-0" aria-hidden />
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${step * 25}%` }} />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">{TITLES[step - 1]}</h2>
        <p className="text-sm text-muted">{packageName}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {error && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </div>
        )}

        {/* Langkah 1: tanggal */}
        <div hidden={step !== 1}>
          {dates.length === 0 ? (
            <p className="rounded-[10px] border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
              Belum ada jadwal kosong untuk paket ini. Tanyakan ke studio lewat WhatsApp.
            </p>
          ) : (
            <MonthCalendar availableDates={dates} value={selectedDate} onChange={onSelectDate} />
          )}
        </div>

        {/* Langkah 2: jam */}
        <div hidden={step !== 2}>
          {selectedDate && (
            <>
              <p className="mb-3 text-sm text-muted">{longDate(selectedDate)}</p>
              <fieldset>
                <legend className="sr-only">Pilih jam sesi</legend>
                <div className="grid grid-cols-3 gap-2">
                  {(slotsByDate[selectedDate] ?? []).map((slot) => {
                    const active = selectedSlot?.id === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelectSlot(slot)}
                        className={cn(
                          "min-h-14 rounded-[10px] border text-center text-base font-semibold tabular-nums transition-colors",
                          active ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface text-ink hover:border-line-strong",
                        )}
                      >
                        {slot.start_time.substring(0, 5)}
                        <span className={cn("block text-xs font-normal", active ? "opacity-85" : "text-muted")}>
                          sampai {slot.end_time.substring(0, 5)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {(slotsByDate[selectedDate] ?? []).length === 0 ? (
                <p className="rounded-[10px] border border-line bg-surface p-4 text-sm text-ink">
                  Semua jam di tanggal ini sudah penuh. Tekan tombol kembali di atas untuk memilih tanggal lain.
                </p>
              ) : (
                <p className="mt-3 text-xs text-muted">Hanya jam yang masih kosong yang ditampilkan.</p>
              )}
            </>
          )}
        </div>

        {/* Langkah 3: data diri */}
        <div hidden={step !== 3} className="space-y-4">
          <Field label="Nama lengkap" htmlFor="customer_name">
            <Input
              id="customer_name"
              type="text"
              autoComplete="name"
              value={form.customer_name}
              onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" })}
              required
              placeholder="Contoh: Siti Rahma"
            />
          </Field>
          <Field label="Nomor WhatsApp" htmlFor="customer_phone" hint="Kode pesanan dan konfirmasi dikirim ke nomor ini.">
            <Input
              id="customer_phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              pattern="[0-9+ \-]{10,}"
              title="Nomor WhatsApp minimal 10 angka"
              value={form.customer_phone}
              onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" })}
              required
              placeholder="0812 3456 7890"
            />
          </Field>
          <Field label="Email" htmlFor="customer_email" hint="Untuk bukti pembayaran.">
            <Input
              id="customer_email"
              type="email"
              autoComplete="email"
              value={form.customer_email}
              onChange={(e) => setForm((f) => ({ ...f, customer_email: e.target.value }))}
              onFocus={(e) => e.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" })}
              required
              placeholder="nama@email.com"
            />
          </Field>
          <Field label="Catatan untuk studio (boleh dikosongkan)" htmlFor="notes">
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={3}
              className="resize-none"
              placeholder="Misal: datang berlima, bawa toga sendiri"
            />
          </Field>
        </div>

        {/* Langkah 4: bayar */}
        <div hidden={step !== 4} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="sr-only">Cara bayar</legend>
            {[
              { value: "dp" as const, title: "Bayar sebagian dulu", amount: dp, desc: `Sisa ${rupiah(rest)} dibayar online sebelum sesi.` },
              { value: "full" as const, title: "Bayar lunas", amount: price, desc: "Tidak ada tagihan lagi." },
            ].map((opt) => {
              const active = form.payment_option === opt.value;
              return (
                <label
                  key={opt.value}
                  className={cn(
                    "flex items-start gap-3 rounded-[10px] border p-4 transition-colors",
                    active ? "border-accent bg-accent/5" : "border-line bg-surface hover:border-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name="payment_option"
                    value={opt.value}
                    checked={active}
                    onChange={() => setForm((f) => ({ ...f, payment_option: opt.value }))}
                    className="mt-1 size-5 accent-[var(--accent)]"
                  />
                  <span className="flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-base font-semibold text-ink">{opt.title}</span>
                      <span className="text-base font-bold tabular-nums text-ink">{rupiah(opt.amount)}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{opt.desc}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          {selectedSlot && (
            <dl className="space-y-2 rounded-[10px] bg-surface-2 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Jadwal</dt>
                <dd className="text-right font-medium text-ink">
                  {longDate(selectedSlot.date)}, {selectedSlot.start_time.substring(0, 5)} WIB
                </dd>
              </div>
              {form.customer_name && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Atas nama</dt>
                  <dd className="text-right font-medium text-ink">{form.customer_name}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 border-t border-line pt-2">
                <dt className="font-semibold text-ink">Dibayar sekarang</dt>
                <dd className="text-lg font-bold tabular-nums text-ink">{rupiah(payNow)}</dd>
              </div>
            </dl>
          )}
          <p className="text-xs text-muted">
            Pembayaran lewat Midtrans: QRIS, transfer bank, atau e-wallet. Jadwal Anda dikunci 15 menit setelah pesanan dibuat.
          </p>
        </div>
      </div>

      <div className="border-t border-line bg-surface px-5 py-4">
        {step === 1 && (
          <Button className="w-full" size="lg" disabled={!selectedDate} onClick={() => setStep(2)}>
            {selectedDate ? `Lanjut, ${format(parseISO(selectedDate), "d MMMM", { locale: idLocale })}` : "Pilih tanggal dulu"}
          </Button>
        )}
        {step === 2 && (
          <Button className="w-full" size="lg" disabled={!selectedSlot} onClick={() => setStep(3)}>
            {selectedSlot ? `Lanjut, jam ${selectedSlot.start_time.substring(0, 5)}` : "Pilih jam dulu"}
          </Button>
        )}
        {step === 3 && (
          <Button className="w-full" size="lg" onClick={nextFromData}>
            Lanjut ke pembayaran
          </Button>
        )}
        {step === 4 && (
          <Button type="submit" className="w-full" size="lg" loading={loading} disabled={!selectedSlot}>
            {loading ? "Memproses…" : `Bayar ${rupiah(payNow)}`}
          </Button>
        )}
        {step === 4 && (
          <p className="mt-2 text-center text-xs text-muted">
            Dengan membayar, Anda menyetujui{" "}
            <a href="/syarat" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-ink">
              Syarat & Ketentuan
            </a>{" "}
            dan{" "}
            <a href="/pembatalan" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-ink">
              aturan pembatalan
            </a>
            .
          </p>
        )}
      </div>
    </form>
  );
}
