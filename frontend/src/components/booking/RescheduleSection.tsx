"use client";

import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { AlertCircle, CalendarClock } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { cn } from "@/components/ui/cn";
import { MonthCalendar } from "./MonthCalendar";

type Slot = { id: number; start_time: string; end_time: string };

const longDate = (d: string) => format(parseISO(d), "EEEE, d MMMM yyyy", { locale: idLocale });
// Server mengirim ISO dengan +07:00; ambil tanggal & jamnya apa adanya agar selalu WIB, apa pun zona waktu perangkat.
const deadlineLabel = (iso: string) => `${longDate(iso.slice(0, 10))} pukul ${iso.slice(11, 16)}`;

/**
 * Pindah jadwal mandiri di halaman pesanan.
 * Aturan (dari server): sudah dibayar, maks 1 kali, paling lambat 24 jam sebelum sesi.
 */
export function RescheduleSection({
  code,
  canReschedule,
  used,
  deadline,
  paid,
  onDone,
}: {
  code: string;
  canReschedule: boolean;
  used: boolean;
  deadline: string | null;
  paid: boolean;
  onDone: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState<Record<string, Slot[]> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [last4, setLast4] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSlots = () => {
    setLoadError(null);
    setSlots(null);
    api
      .getRescheduleSlots(code)
      .then((res) => setSlots(res.data.slots ?? {}))
      .catch(() => setLoadError("Gagal memuat jam kosong. Coba lagi sebentar lagi."));
  };

  useEffect(() => {
    if (open) loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const dates = useMemo(() => Object.keys(slots ?? {}).sort(), [slots]);

  if (!paid) return null;

  if (!canReschedule) {
    return (
      <p className="mt-4 flex items-start gap-2 border-t border-line pt-4 text-sm text-muted">
        <CalendarClock className="mt-0.5 size-4 shrink-0" aria-hidden />
        {used
          ? "Jadwal pesanan ini sudah pernah dipindah. Untuk perubahan lagi, hubungi studio."
          : "Pindah jadwal sendiri hanya bisa sampai 24 jam sebelum sesi. Untuk perubahan sekarang, hubungi studio."}
      </p>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot) return;
    setSaving(true);
    setError(null);
    try {
      const res = await api.reschedule(code, { booking_slot_id: slot.id, phone_last4: last4 });
      setOpen(false);
      onDone(`Jadwal dipindah ke ${longDate(res.data.booking_date)}, ${res.data.start_time} WIB.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal memindah jadwal.";
      setError(message);
      if (err instanceof ApiError && err.status === 409) {
        setSlot(null);
        loadSlots();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4 border-t border-line pt-4">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Bisa pindah jadwal 1 kali{deadline ? `, paling lambat ${deadlineLabel(deadline)} WIB` : ""}.
          </p>
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            <CalendarClock className="size-4" aria-hidden />
            Pindah jadwal
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5" aria-labelledby="reschedule-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="reschedule-title" className="text-base font-semibold text-ink">
              Pilih jadwal baru
            </h2>
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Batal
            </Button>
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-[10px] border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </div>
          )}

          {loadError ? (
            <div className="space-y-3">
              <p className="text-sm text-danger">{loadError}</p>
              <Button type="button" variant="secondary" size="sm" onClick={loadSlots}>
                Coba lagi
              </Button>
            </div>
          ) : slots === null ? (
            <p className="text-sm text-muted" aria-live="polite">
              Memuat jam kosong…
            </p>
          ) : dates.length === 0 ? (
            <p className="rounded-[10px] border border-line bg-surface p-4 text-sm text-ink">
              Belum ada jam kosong lain untuk paket ini. Hubungi studio untuk mengatur jadwal.
            </p>
          ) : (
            <>
              <MonthCalendar
                availableDates={dates}
                value={date}
                onChange={(d) => {
                  setDate(d);
                  setSlot(null);
                }}
              />

              {date && (
                <fieldset>
                  <legend className="mb-3 text-sm text-muted">{longDate(date)}</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {(slots[date] ?? []).map((s) => {
                      const active = slot?.id === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSlot(s)}
                          className={cn(
                            "min-h-14 rounded-[10px] border text-center text-base font-semibold tabular-nums transition-colors",
                            active ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface text-ink hover:border-line-strong",
                          )}
                        >
                          {s.start_time}
                          <span className={cn("block text-xs font-normal", active ? "opacity-85" : "text-muted")}>sampai {s.end_time}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              <Field label="4 digit terakhir nomor WhatsApp pemesan" htmlFor="reschedule-last4" hint="Untuk memastikan yang memindah jadwal adalah pemesan.">
                <Input
                  id="reschedule-last4"
                  inputMode="numeric"
                  autoComplete="off"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  required
                  value={last4}
                  onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="Contoh: 7890"
                  className="max-w-40"
                />
              </Field>

              <Button type="submit" size="lg" className="w-full sm:w-auto" loading={saving} disabled={!slot || last4.length !== 4}>
                {slot && date ? `Pindah ke ${format(parseISO(date), "d MMM", { locale: idLocale })}, ${slot.start_time}` : "Pilih jam dulu"}
              </Button>
              <p className="text-xs text-muted">Jadwal hanya bisa dipindah 1 kali. Jam lama akan dibuka untuk orang lain.</p>
            </>
          )}
        </form>
      )}
    </div>
  );
}
