import { Check, Link2 } from "lucide-react";
import { cn } from "@/components/ui/cn";
import type { PhoneScreen } from "./steps";

/** Bingkai HP berisi layar HTML/CSS statis untuk tiap langkah. Dekoratif: aria-hidden. */
export function PhoneMockup({ screen, className }: { screen: PhoneScreen; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[9/18.5] w-[260px] rounded-[2.4rem] border border-line-strong bg-surface p-2.5 shadow-float",
        className,
      )}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[1.9rem] bg-canvas">
        <div className="mx-auto mt-2 h-5 w-20 rounded-full bg-surface-2" />
        <div key={screen} className="flex flex-1 flex-col p-4 animate-page-enter">
          {screen === "slots" && <SlotsScreen />}
          {screen === "payment" && <PaymentScreen />}
          {screen === "confirmation" && (
            <ChatScreen
              lines={["Halo Rina, pembayaran DP untuk Graduation Basic sudah kami terima.", "Jadwal Anda: Sabtu, 20 Des · 10:00 WIB."]}
            />
          )}
          {screen === "delivery" && <ChatScreen lines={["Hasil foto sesi Anda sudah siap. Silakan unduh di sini:"]} link />}
        </div>
      </div>
    </div>
  );
}

function SlotsScreen() {
  const slots = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00"];
  return (
    <>
      <p className="text-[11px] text-muted">Kaviagraduation</p>
      <p className="text-sm font-semibold text-ink">Graduation Basic</p>
      <div className="mt-3 flex gap-1.5">
        {["Jum 19", "Sab 20", "Min 21"].map((d, i) => (
          <span
            key={d}
            className={cn("flex-1 rounded-lg border py-1.5 text-center text-[10px]", i === 1 ? "border-accent text-ink" : "border-line text-muted")}
          >
            {d}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {slots.map((s, i) => (
          <span
            key={s}
            className={cn(
              "rounded-lg border py-2 text-center text-[11px] tabular-nums",
              i === 1 ? "border-accent bg-accent text-accent-ink" : i === 0 ? "border-line text-muted line-through" : "border-line text-ink",
            )}
          >
            {s}
          </span>
        ))}
      </div>
      <span className="mt-auto rounded-xl bg-accent py-2.5 text-center text-xs font-medium text-accent-ink">Pilih 10:00</span>
    </>
  );
}

function PaymentScreen() {
  return (
    <>
      <p className="text-[11px] text-muted">Pembayaran via Midtrans</p>
      <p className="text-sm font-semibold text-ink">DP 30%</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">Rp 75.000</p>
      <div className="mt-4 space-y-1.5">
        {["QRIS", "Transfer bank", "Kartu"].map((m, i) => (
          <span
            key={m}
            className={cn("flex items-center justify-between rounded-lg border px-3 py-2 text-[11px]", i === 0 ? "border-accent text-ink" : "border-line text-muted")}
          >
            {m}
            {i === 0 && <span className="size-2 rounded-full bg-accent" />}
          </span>
        ))}
      </div>
      <span className="mt-auto flex items-center justify-center gap-1.5 rounded-xl bg-success/15 py-2.5 text-xs font-medium text-success">
        <Check className="size-3.5" /> Pembayaran diterima
      </span>
    </>
  );
}

function ChatScreen({ lines, link }: { lines: string[]; link?: boolean }) {
  return (
    <>
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <span className="grid size-7 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-ink">K</span>
        <span>
          <span className="block text-xs font-medium text-ink">Kaviagraduation</span>
          <span className="block text-[10px] text-muted">WhatsApp</span>
        </span>
      </div>
      <div className="mt-4 space-y-2">
        {lines.map((l) => (
          <p key={l} className="max-w-[90%] rounded-2xl rounded-tl-sm bg-surface-2 px-3 py-2 text-[11px] leading-relaxed text-ink">
            {l}
          </p>
        ))}
        {link && (
          <p className="flex max-w-[90%] items-center gap-1.5 rounded-2xl rounded-tl-sm bg-surface-2 px-3 py-2 text-[11px] text-accent">
            <Link2 className="size-3.5 shrink-0" /> drive.google.com/…
          </p>
        )}
      </div>
    </>
  );
}
