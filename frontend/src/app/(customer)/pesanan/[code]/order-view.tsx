   "use client";

import { use, useCallback, useEffect, useState } from "react";
import { api, isNotFound } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Copy, RefreshCw, Star, Timer, XCircle } from "lucide-react";
import Countdown from "@/components/Countdown";
import { Skeleton } from "@/components/Skeleton";
import { RescheduleSection } from "@/components/booking/RescheduleSection";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Container } from "@/components/ui/Section";
import { StateMessage } from "@/components/ui/StateMessage";
import { cn } from "@/components/ui/cn";
import { rupiah } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Pembayaran",
  confirmed: "Dikonfirmasi",
  in_progress: "Sedang Berjalan",
  completed: "Selesai",
  canceled: "Dibatalkan",
};

const PAYMENT_TYPE_LABEL: Record<string, string> = {
  dp: "Bayar sebagian (30%)",
  full: "Bayar lunas",
  settlement: "Bayar sisa",
};

const POLL_INTERVAL = 20000;
  const MAX_POLL_RETRIES = 20; // Temuan #10: batas maksimal polling retry

const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/**
 * Format tanggal sesi tanpa pergeseran zona waktu.
 * API mengirim "2026-10-21T00:00:00.000000Z" -> "21 Okt 2026".
 */
function formatSessionDate(raw?: string | null): string {
  if (!raw) return "-";

  const [year, month, day] = String(raw).slice(0, 10).split("-");

  if (!year || !month || !day) return String(raw);

  return `${day} ${MONTHS_ID[Number(month) - 1] ?? month} ${year}`;
}

export default function OrderView({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [paying, setPaying] = useState(false);
  const [extending, setExtending] = useState(false);

  // Form rating / ulasan
  const [starValue, setStarValue] = useState(0);
  const [starHover, setStarHover] = useState(0);
  const [reviewContact, setReviewContact] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadOrder = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        // Minta server mengecek pembayaran yang masih menunggu langsung ke Midtrans.
        // Gagal di sini tidak menghalangi tampilan pesanan.
        await api.syncPayment(code).catch(() => undefined);
        const res = await api.getOrder(code);
        setOrder(res.data);
        setError(null);
      } catch (err: any) {
        if (!silent) {
          setNotFound(isNotFound(err));
          setError(err.message || "Pesanan tidak ditemukan.");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [code]
  );

  // Fetch data pesanan saat komponen dimuat / kode berubah.
  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  // Polling saat masih menunggu pembayaran
  const hasPending = order?.can_pay_initial === true;

  // Temuan #10: counter retry untuk batasi polling DoS
  const [pollRetryCount, setPollRetryCount] = useState(0);

  // Polling untuk memperbarui status pembayaran dari server.
  useEffect(() => {
    if (!hasPending) return;

    const interval = setInterval(() => {
      // a) Jika tab tidak aktif, skip request
      if (document.visibilityState !== "visible") return;

      // b) Batasi maksimal retry untuk mencegah DoS
      if (pollRetryCount >= MAX_POLL_RETRIES) {
        console.log(`[Polling] Max retries (${MAX_POLL_RETRIES}) reached. Stopping.`);
        clearInterval(interval);
        return;
      }

      loadOrder(true);
      setPollRetryCount((c) => c + 1);
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [hasPending, loadOrder, pollRetryCount]);

  const handlePayInitial = () => {
    if (!order?.snap_token) {
      setError("Token pembayaran tidak tersedia. Muat ulang halaman.");
      return;
    }
    const amount = order.pending_payment?.amount ?? 0;
    
    // Temuan #6: Sembunyikan Snap Token dari URL, gunakan sessionStorage
    if (typeof window !== "undefined") {
      sessionStorage.setItem("midtrans_snap_token", order.snap_token);
    }

    router.push(
      `/pesanan/${code}/bayar?code=${encodeURIComponent(
        code
      )}&amount=${amount}`
    );
  };

  const handlePayBalance = async () => {
    setPaying(true);
    setError(null);

    try {
      const res = await api.payBalance(code);
      if (res.success && res.data?.snap_token) {
        // Temuan #6: Sembunyikan Snap Token dari URL
        if (typeof window !== "undefined") {
          sessionStorage.setItem("midtrans_snap_token", res.data.snap_token);
        }

        router.push(
          `/pesanan/${code}/bayar?code=${encodeURIComponent(
            code
          )}&amount=${res.data.amount}`
        );
        return;
      }
    } catch (err: any) {
      setError(err.message || "Gagal membuat pembayaran.");
    } finally {
      setPaying(false);
    }
  };

  const handleExtend = async () => {
    setExtending(true);
    setError(null);

    try {
      await api.extendDeadline(code);
      loadOrder();
    } catch (err: any) {
      setError(err.message || "Gagal memperpanjang waktu pembayaran.");
    } finally {
      setExtending(false);
    }
  };

  // Kirim ulasan (butuh email/HP yang cocok dengan booking sebagai verifikasi).
  const handleSubmitReview = async () => {
    const contact = reviewContact.trim();

    if (!starValue) {
      setError("Pilih jumlah bintang dulu.");
      return;
    }

    if (!contact) {
      setError("Isi email atau nomor WhatsApp yang dipakai saat booking.");
      return;
    }

    setSubmittingReview(true);
    setError(null);

    try {
      await api.submitReview({
        booking_code: code,
        ...(contact.includes("@") ? { email: contact } : { phone: contact }),
        rating: starValue,
        comment: reviewComment.trim() || null,
      });

      await loadOrder(true);
    } catch (err: any) {
      setError(err.message || "Gagal menyimpan ulasan.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <Container size="md" className="space-y-4 py-10">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </Container>
    );
  }

  if (error && !order) {
    // 404 berarti kodenya salah; selain itu server sedang bermasalah (reviewer #6).
    return notFound ? (
      <StateMessage
        icon={XCircle}
        title="Pesanan tidak ditemukan"
        description="Kode pesanan tidak cocok dengan data mana pun. Periksa lagi kode yang Anda masukkan."
        actions={<Button href="/pesanan">Cari pesanan lain</Button>}
      />
    ) : (
      <StateMessage
        icon={XCircle}
        title="Pesanan belum bisa dimuat"
        description="Koneksi ke server sedang bermasalah. Kode pesanan Anda tetap aman, coba lagi sebentar lagi."
        actions={
          <>
            <Button variant="secondary" href="/pesanan">
              Cari pesanan lain
            </Button>
            <Button onClick={() => loadOrder()}>Coba lagi</Button>
          </>
        }
      />
    );
  }

  const status = order.booking_status || "pending";
  const isCanceled = status === "canceled";
  const isCompleted = status === "completed";

  const paymentLabel =
    order.payment_status === "paid"
      ? "Lunas"
      : order.payment_status === "partially_paid"
        ? "Sudah bayar sebagian"
        : order.payment_status === "unpaid"
          ? "Belum dibayar"
          : order.payment_status;

  const badgeTone: BadgeTone = isCompleted || order.is_fully_paid
    ? "success"
    : isCanceled
      ? "neutral"
      : order.payment_status === "partially_paid"
        ? "accent"
        : "warning";

  // Timeline status
  const timeline = [
    { label: "Booking dibuat", done: true, desc: order.booking_date_label },
    {
      label:
        order.payment_status === "partially_paid" || order.is_fully_paid
          ? "Pembayaran awal diterima"
          : "Menunggu pembayaran",
      done: order.payment_status !== "unpaid",
      desc: order.total_paid > 0 ? rupiah(order.total_paid) : "Belum ada pembayaran",
    },
    {
      label: order.is_fully_paid ? "Lunas" : "Bayar sisa",
      done: order.is_fully_paid,
      desc: order.is_fully_paid ? "Semua tagihan terbayar" : `Sisa ${rupiah(order.remaining)}`,
    },
    {
      label: "Foto dikirim",
      done: isCompleted,
      desc: isCompleted ? "Selesai" : "Menunggu admin studio",
    },
  ];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(order.booking_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard tidak tersedia */
    }
  };

  const initialLabel = order.pending_payment?.payment_type === "full" ? "lunas" : "sebagian (30%)";

  return (
    <Container size="md" className="space-y-6 py-8 sm:py-12">
      {/* Kepala halaman */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/pesanan" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Cek pesanan lain
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 font-mono text-sm text-ink hover:border-line-strong"
            aria-label="Salin kode pesanan"
          >
            {order.booking_code}
            {copied ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5 text-muted" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => loadOrder(true)}
            disabled={refreshing}
            className="grid size-11 place-items-center rounded-[10px] border border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-50"
            aria-label="Muat ulang status"
          >
            <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden />
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </div>
      )}

      {/* 1. Blok status & aksi */}
      <Card className="overflow-hidden">
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge tone={badgeTone} dot>
              {isCanceled ? "Dibatalkan" : isCompleted ? "Selesai" : paymentLabel}
            </Badge>
            <span className="text-xs text-muted">{STATUS_LABEL[status] ?? status}</span>
          </div>

          {isCanceled ? (
            <p className="text-sm text-muted">
              Pesanan ini dibatalkan karena pembayaran tidak diselesaikan dalam batas waktu. Silakan buat pesanan baru.
            </p>
          ) : (
            <dl className="grid grid-cols-3 gap-4">
              <div>
                <dt className="text-xs text-muted">Total</dt>
                <dd className="whitespace-nowrap text-sm font-semibold tabular-nums text-ink sm:text-base">{rupiah(order.total_amount)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Dibayar</dt>
                <dd className="whitespace-nowrap text-sm font-semibold tabular-nums text-ink sm:text-base">{rupiah(order.total_paid)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Sisa</dt>
                <dd className={cn("whitespace-nowrap text-sm font-semibold tabular-nums sm:text-base", Number(order.remaining) > 0 ? "text-warning" : "text-success")}>
                  {rupiah(order.remaining)}
                </dd>
              </div>
            </dl>
          )}

          {order.can_pay_initial && order.payment_deadline && (
            <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Countdown deadline={order.payment_deadline} size={60} />
              {order.can_extend_deadline && (
                <Button variant="ghost" size="sm" onClick={handleExtend} loading={extending}>
                  {!extending && <Timer className="size-4" aria-hidden />} Perpanjang 15 menit
                </Button>
              )}
            </div>
          )}
        </div>

        {order.can_pay_initial && (
          <div className="flex flex-col gap-3 border-t border-line bg-surface-2/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <span className="block text-xs text-muted">Bayar {initialLabel}</span>
              <span className="text-xl font-semibold tabular-nums text-ink">{rupiah(order.pending_payment?.amount ?? 0)}</span>
            </div>
            <Button size="lg" onClick={handlePayInitial}>
              Bayar {initialLabel} sekarang
            </Button>
          </div>
        )}

        {order.can_pay_balance && (
          <div className="flex flex-col gap-3 border-t border-line bg-surface-2/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <span className="block text-xs text-muted">Sisa yang belum dibayar</span>
              <span className="text-xl font-semibold tabular-nums text-ink">{rupiah(order.remaining)}</span>
            </div>
            <Button size="lg" onClick={handlePayBalance} loading={paying}>
              {paying ? "Memproses…" : "Bayar sisa sekarang"}
            </Button>
          </div>
        )}

        {order.is_fully_paid && !isCompleted && (
          <div className="flex items-start gap-3 border-t border-line bg-success/5 p-5 text-sm sm:p-6">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
            <p className="text-muted">
              <span className="font-medium text-ink">Pesanan sudah lunas.</span> Admin studio akan mengirim link hasil foto ke WhatsApp Anda.
            </p>
          </div>
        )}
      </Card>

      {/* 2. Jadwal & paket */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {order.package?.category && <p className="text-xs text-muted">{categoryLabel(order.package.category)}</p>}
            <h1 className="text-xl font-semibold text-ink">{order.package?.name ?? "Paket foto"}</h1>
            {order.package?.description && <p className="mt-1 text-sm text-muted">{order.package.description}</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm">
          <span>
            <span className="text-muted">Jadwal </span>
            <span className="text-ink">
              {order.booking_date_label || formatSessionDate(order.booking_date)} · {order.start_time}
              {order.end_time ? `–${order.end_time}` : ""} WIB
            </span>
          </span>
        </div>
        {notice && (
          <p role="status" className="mt-4 flex items-start gap-2 rounded-[10px] border border-success/30 bg-success/10 p-3 text-sm text-ink">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            {notice}
          </p>
        )}
        <RescheduleSection
          code={code}
          canReschedule={Boolean(order.can_reschedule)}
          used={Boolean(order.reschedule_used)}
          deadline={order.reschedule_deadline ?? null}
          paid={!isCanceled && !isCompleted && (order.payment_status === "partially_paid" || order.payment_status === "paid")}
          onDone={(message) => {
            setNotice(message);
            loadOrder(true);
          }}
        />
      </Card>

      {/* Timeline */}
      <Card className="p-5 sm:p-6">
        <h2 className="mb-4 text-sm font-medium text-ink">Status pesanan</h2>
        <ol className="space-y-0">
          {timeline.map((item, i) => (
            <li key={item.label} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border",
                    item.done ? "border-success bg-success text-canvas" : "border-line-strong text-muted",
                  )}
                >
                  {item.done ? <Check className="size-3.5" aria-hidden /> : <span className="size-1.5 rounded-full bg-current" />}
                </span>
                {i < timeline.length - 1 && <span className={cn("w-px flex-1", item.done ? "bg-success/50" : "bg-line")} />}
              </div>
              <div className="pb-5">
                <p className={cn("text-sm", item.done ? "font-medium text-ink" : "text-muted")}>{item.label}</p>
                {item.desc && <p className="text-xs text-muted">{item.desc}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {/* Data pemesan & riwayat bayar */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="mb-3 text-sm font-medium text-ink">Data pemesan</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Nama</dt>
              <dd className="truncate text-ink">{order.customer_name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Email</dt>
              <dd className="truncate text-ink">{order.customer_email}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">WhatsApp</dt>
              <dd className="text-ink">{order.customer_phone}</dd>
            </div>
            {order.notes && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Catatan</dt>
                <dd className="text-right text-ink">{order.notes}</dd>
              </div>
            )}
          </dl>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="mb-3 text-sm font-medium text-ink">Riwayat pembayaran</h2>
          {!order.payments || order.payments.length === 0 ? (
            <p className="text-sm text-muted">Belum ada pembayaran.</p>
          ) : (
            <ul className="divide-y divide-line">
              {order.payments.map((payment: any) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <span className="text-sm text-ink">{PAYMENT_TYPE_LABEL[payment.payment_type] ?? payment.payment_type}</span>
                    {payment.payment_method && <span className="block text-xs text-muted">{payment.payment_method}</span>}
                  </div>
                  <div className="text-right">
                    <span className="block text-sm tabular-nums text-ink">{rupiah(payment.amount)}</span>
                    <Badge
                      tone={payment.status === "verified" ? "success" : payment.status === "rejected" ? "danger" : "warning"}
                      className="mt-1"
                    >
                      {payment.status === "verified" ? "Terverifikasi" : payment.status === "rejected" ? "Dibatalkan" : "Menunggu"}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Ulasan yang sudah dikirim */}
      {isCompleted && order.review && (
        <Card className="p-5 sm:p-6">
          <h2 className="mb-2 text-sm font-medium text-ink">Ulasan Anda</h2>
          <div className="flex items-center gap-0.5" aria-label={`${order.review.rating} dari 5 bintang`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} aria-hidden className={order.review.rating >= n ? "size-4 fill-accent text-accent" : "size-4 text-line-strong"} />
            ))}
          </div>
          {order.review.comment && <p className="mt-2 text-sm text-muted">“{order.review.comment}”</p>}
        </Card>
      )}

      {/* Form ulasan */}
      {isCompleted && order.can_review && (
        <Card className="space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="text-sm font-medium text-ink">Beri ulasan</h2>
            <p className="text-xs text-muted">Ulasan Anda tampil di profil studio.</p>
          </div>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={starValue === n}
                aria-label={`${n} bintang`}
                onClick={() => setStarValue(n)}
                onMouseEnter={() => setStarHover(n)}
                onMouseLeave={() => setStarHover(0)}
                className="rounded-lg p-1"
              >
                <Star
                  aria-hidden
                  className={cn(
                    "size-7 transition-colors",
                    (starHover || starValue) >= n ? "fill-accent text-accent" : "text-line-strong hover:text-muted",
                  )}
                />
              </button>
            ))}
            {starValue > 0 && <span className="ml-2 text-sm text-muted tabular-nums">{starValue}/5</span>}
          </div>
          <Field label="Email / No. WhatsApp (untuk verifikasi)" htmlFor="review_contact" hint="Harus sama dengan data yang dipakai saat booking.">
            <Input
              id="review_contact"
              type="text"
              value={reviewContact}
              onChange={(e) => setReviewContact(e.target.value)}
              placeholder="nama@email.com atau 0812xxxx"
            />
          </Field>
          <Field label="Komentar (opsional)" htmlFor="review_comment">
            <Textarea
              id="review_comment"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={3}
              maxLength={500}
              className="resize-none"
              placeholder="Ceritakan pengalaman Anda di studio ini"
            />
          </Field>
          <Button onClick={handleSubmitReview} loading={submittingReview} disabled={!starValue}>
            Kirim ulasan
          </Button>
        </Card>
      )}
    </Container>
  );
}
