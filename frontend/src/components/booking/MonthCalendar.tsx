"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/components/ui/cn";

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/**
 * Kalender sebulan (Senin sampai Minggu). Hanya tanggal yang punya jam kosong yang bisa dipilih.
 * Tidak bisa mundur sebelum bulan ini dan tidak bisa maju melewati bulan tanggal kosong terakhir.
 */
export function MonthCalendar({
  availableDates,
  value,
  onChange,
}: {
  availableDates: string[];
  value: string | null;
  onChange: (date: string) => void;
}) {
  const available = useMemo(() => new Set(availableDates), [availableDates]);
  const sorted = useMemo(() => [...availableDates].sort(), [availableDates]);
  const thisMonth = startOfMonth(new Date());
  const lastMonth = sorted.length ? startOfMonth(parseISO(sorted[sorted.length - 1])) : thisMonth;
  const firstMonth = sorted.length ? startOfMonth(parseISO(sorted[0])) : thisMonth;

  const [month, setMonth] = useState(() => (value ? startOfMonth(parseISO(value)) : firstMonth < thisMonth ? thisMonth : firstMonth));

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  const canPrev = month > thisMonth;
  const canNext = month < lastMonth;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          disabled={!canPrev}
          aria-label="Bulan sebelumnya"
          className="grid size-11 place-items-center rounded-[10px] border border-line text-ink hover:bg-surface-2 disabled:opacity-40"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p className="text-base font-bold capitalize text-ink" aria-live="polite">
          {format(month, "MMMM yyyy", { locale: idLocale })}
        </p>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          disabled={!canNext}
          aria-label="Bulan berikutnya"
          className="grid size-11 place-items-center rounded-[10px] border border-line text-ink hover:bg-surface-2 disabled:opacity-40"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label="Pilih tanggal">
        {WEEKDAYS.map((d) => (
          <span key={d} aria-hidden className="pb-1 text-xs font-medium text-muted">
            {d}
          </span>
        ))}
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          if (!isSameMonth(day, month)) return <span key={key} aria-hidden />;
          const open = available.has(key);
          const selected = value === key;
          const fullLabel = format(day, "EEEE, d MMMM yyyy", { locale: idLocale });
          return (
            <button
              key={key}
              type="button"
              disabled={!open}
              onClick={() => onChange(key)}
              aria-pressed={selected}
              aria-label={`${fullLabel}, ${open ? "ada jam kosong" : "tidak ada jam kosong"}`}
              className={cn(
                "aspect-square min-h-11 rounded-[10px] text-sm font-semibold tabular-nums transition-colors",
                selected
                  ? "bg-accent text-accent-ink"
                  : open
                    ? "border border-success/40 bg-success/10 text-ink hover:border-success"
                    : "text-muted/60 line-through decoration-muted/40",
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <span aria-hidden className="inline-block size-3 rounded-[4px] border border-success/40 bg-success/10" />
        Tanggal hijau masih punya jam kosong.
      </p>
    </div>
  );
}
