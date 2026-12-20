"use client";

import { BackLink } from "@/components/ui/BackLink";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, isNotFound } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, RefreshCw, Search } from "lucide-react";
import { SkeletonList } from "@/components/Skeleton";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { Container } from "@/components/ui/Section";
import { cn } from "@/components/ui/cn";
import { rupiah } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Pembayaran",
  confirmed: "Dikonfirmasi",
  in_progress: "Sedang Berjalan",
  completed: "Selesai",
  canceled: "Dibatalkan",
};

const POLL_INTERVAL = 20000;

export default function PesananPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const lastQuery = useRef("");

  const fetchOrders = useCallback(
    async (q: string, silent = false): Promise<any[]> => {
      if (!q) return [];

      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await api.lookupOrder(q);
        const result = res.data.orders || [];
        setOrders(result);
        setError(null);
        return result;
      } catch (err: any) {
        // Polling diam-diam yang gagal jangan menghapus pesanan yang sudah tampil.
        if (silent) return [];
        setOrders([]);
        const status = err instanceof ApiError ? err.status : 0;
        setError(
          isNotFound(err)
            ? "Pesanan tidak ditemukan. Periksa lagi kode pesanan, email, atau nomor WhatsApp Anda."
            : status === 429
              ? "Terlalu banyak percobaan. Tunggu sekitar 1 menit, lalu coba lagi."
              : status === 422
                ? "Isian terlalu panjang. Masukkan kode pesanan, email, atau nomor WhatsApp saja (maksimal 100 karakter)."
                : "Koneksi ke server sedang bermasalah. Coba lagi sebentar lagi."
        );
        return [];
      } finally {
        setLoading(false);
        setRefreshing(false);
        setSearched(true);
      }
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    lastQuery.current = query;

    const result = await fetchOrders(query);

    if (result.length === 1) {
      router.push(`/pesanan/${result[0].booking_code}`);
    }
  };

  const handleRefresh = () => {
    if (lastQuery.current) fetchOrders(lastQuery.current, true);
  };

  // Polling saat ada pesanan menunggu & tab aktif
  const hasPending = orders.some(
    (o) => o.can_pay_initial || o.can_pay_balance
  );

  useEffect(() => {
    if (!searched || !lastQuery.current || !hasPending) return;

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOrders(lastQuery.current, true);
      }
    }, POLL_INTERVAL);

    return () => clearInterval(interval);
  }, [searched, hasPending, fetchOrders]);

  return (
    <Container size="md" className="py-12 sm:py-16">
      <div className="mx-auto max-w-xl">
        <BackLink href="/" label="Kembali" className="mb-4" />
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Cek pesanan</h1>
        <p className="mt-2 text-sm text-muted">
          Masukkan kode booking, email, atau nomor WhatsApp yang dipakai saat memesan.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-2 sm:flex-row" role="search">
          <label htmlFor="order-query" className="sr-only">
            Kode booking, email, atau nomor WhatsApp
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              id="order-query"
              type="text"
              name="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kode, email, atau nomor WA"
              aria-describedby="order-query-hint"
              maxLength={100}
              required
              className="pl-10"
            />
          </div>
          <Button type="submit" loading={loading}>
            {loading ? "Mencari…" : "Cari pesanan"}
          </Button>
        </form>
        <p id="order-query-hint" className="mt-2 text-xs text-muted">
          Contoh: <span className="font-mono">FS-ABCD-141226</span>, nama@contoh.com, atau <span className="whitespace-nowrap">0812 3456 7890</span>
        </p>

        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </div>
        )}

        {searched && loading && (
          <div className="mt-8">
            <SkeletonList count={2} />
          </div>
        )}

        {searched && !loading && orders.length > 0 && (
          <section className="mt-10" aria-labelledby="hasil-pesanan">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="hasil-pesanan" className="text-sm font-medium text-ink">
                {orders.length} pesanan ditemukan
              </h2>
              <button
                type="button"
                onClick={refreshing ? undefined : handleRefresh}
                className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink"
              >
                <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} aria-hidden /> Muat ulang
              </button>
            </div>
            <ul className="space-y-3">
              {orders.map((order) => (
                <li key={order.booking_code}>
                  <OrderRow order={order} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {searched && !loading && orders.length === 0 && !error && (
          <p className="mt-8 rounded-card border border-line p-6 text-center text-sm text-muted">
            Tidak ada pesanan yang cocok. Periksa lagi kode booking, email, atau nomor WhatsApp Anda.
          </p>
        )}
      </div>
    </Container>
  );
}

/* Baris pesanan */
function OrderRow({ order }: { order: any }) {
  const isCanceled = order.booking_status === "canceled";
  const isCompleted = order.booking_status === "completed" || (order.is_fully_paid && Boolean(order.result_link));
  const hasReviewed = order.has_reviewed || (order.review && order.review.id);

  const badge: { tone: BadgeTone; text: string } = isCompleted
    ? { tone: "success", text: "Selesai" }
    : order.is_fully_paid
      ? { tone: "success", text: "Lunas" }
      : isCanceled
        ? { tone: "neutral", text: "Dibatalkan" }
        : order.payment_status === "partially_paid"
          ? { tone: "accent", text: "Sudah bayar sebagian" }
          : { tone: "warning", text: "Menunggu bayar" };

  const action = order.can_pay_initial
    ? `Bayar ${order.pending_type === "full" ? "lunas" : "sebagian (30%)"}`
    : order.can_pay_balance
      ? "Bayar sisa"
      : isCompleted && !hasReviewed
        ? "Beri ulasan"
        : "Lihat detail";

  return (
    <Card as="article" interactive className="relative p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted">{order.booking_code}</span>
        <Badge tone={badge.tone} dot>
          {badge.text}
        </Badge>
      </div>
      <h3 className="mt-2 font-medium text-ink">{order.package_name}</h3>
      <p className="text-sm text-muted">
        {order.tenant_name && <>{order.tenant_name} · </>}
        {order.booking_date_label} · {order.start_time} WIB
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
        <dl className="flex gap-5 text-sm">
          <div>
            <dt className="text-xs text-muted">Total</dt>
            <dd className="tabular-nums text-ink">{rupiah(order.total_amount)}</dd>
          </div>
          {!order.is_fully_paid && !isCanceled && (
            <div>
              <dt className="text-xs text-muted">Sisa</dt>
              <dd className="tabular-nums text-warning">{rupiah(order.remaining)}</dd>
            </div>
          )}
        </dl>
        <Link
          href={`/pesanan/${order.booking_code}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-accent after:absolute after:inset-0 hover:text-accent-hover"
        >
          {action} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </Card>
  );
}
