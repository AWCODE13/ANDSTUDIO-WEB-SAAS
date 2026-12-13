"use client";

import { use, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Script from "next/script";
import { AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Section";
import { rupiah } from "@/lib/format";
import { getBaseUrl, api } from "@/lib/api";

const MIDTRANS_CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;

export default function BayarView({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: pathCode } = use(params);
  const searchParams = useSearchParams();
  const code = searchParams.get("code") || pathCode;
  const amountParam = searchParams.get("amount");

  const router = useRouter();
  const [amount, setAmount] = useState<number | null>(
    amountParam ? Number(amountParam) : null
  );
  const [snapReady, setSnapReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [snapToken, setSnapToken] = useState<string | null>(null);

  // Temuan #6: Ambil Snap Token dari sessionStorage (bukan URL)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = sessionStorage.getItem("midtrans_snap_token");
      if (token) {
        setSnapToken(token);
        sessionStorage.removeItem("midtrans_snap_token");
      } else {
        // Fallback ke URL jika ada (backward compatibility / refresh)
        const urlToken = searchParams.get("snapToken");
        if (urlToken) setSnapToken(urlToken);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    if (!code || amountParam) return;

    const fetchOrder = async () => {
      try {
        // Temuan #7: Gunakan api wrapper agar CSRF & credentials otomatis
        const res = await api.getOrder(code);
        if (res.success) setAmount(Number(res.data.remaining));
      } catch {
        // Non-blocking, nominal bersifat opsional
      }
    };

    fetchOrder();
  }, [code, amountParam]);

  const handlePay = () => {
    if (!snapToken) {
      setError("Token pembayaran tidak ditemukan. Silakan ulangi proses pembayaran.");
      return;
    }

    // @ts-expect-error snap.js dimuat via <script> global
    if (typeof window.snap === "undefined") {
      setError("Modul Midtrans belum siap. Muat ulang halaman.");
      return;
    }

    setPaying(true);

    // @ts-expect-error snap.js dimuat via <script> global
    window.snap.pay(snapToken, {
      onSuccess: () => {
        alert("Pembayaran berhasil! Pesanan Anda sudah dikonfirmasi.");
        router.push(`/pesanan/${code}`);
      },
      onPending: () => {
        alert("Menunggu pembayaran Anda diselesaikan.");
        router.push(`/pesanan/${code}`);
      },
      onError: () => {
        setPaying(false);
        alert("Pembayaran gagal. Silakan coba lagi.");
      },
      onClose: () => {
        setPaying(false);
        console.log("Pop-up Midtrans ditutup tanpa menyelesaikan pembayaran");
      },
    });
  };

  return (
    <Container size="md" className="flex min-h-[70vh] items-center justify-center py-12">
      {/* Script Midtrans Snap.
          WAJIB pakai next/script: React 19 tidak mengeksekusi <script> raw
          di dalam komponen, jadi snap.js tidak akan pernah ke-load. */}
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={MIDTRANS_CLIENT_KEY}
        strategy="afterInteractive"
        onLoad={() => setSnapReady(true)}
        onError={() =>
          setError("Gagal memuat modul Midtrans. Cek koneksi internet Anda.")
        }
      />

      <Card className="w-full max-w-md overflow-hidden">
        <div className="space-y-1 border-b border-line p-6">
          <p className="font-mono text-xs text-muted">{code}</p>
          <h1 className="text-xl font-semibold text-ink">Selesaikan pembayaran</h1>
          <p className="text-sm text-muted">Anda akan diarahkan ke jendela pembayaran Midtrans.</p>
        </div>

        <div className="space-y-5 p-6">
          {amount !== null && (
            <div className="flex items-baseline justify-between rounded-xl bg-surface-2 p-4">
              <span className="text-sm text-muted">Total pembayaran</span>
              <span className="text-2xl font-semibold tabular-nums text-ink">{rupiah(amount)}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Button
              size="lg"
              className="w-full"
              onClick={handlePay}
              loading={paying || (!snapReady && !error)}
              disabled={!snapToken || !snapReady || paying}
            >
              {paying ? "Memproses…" : snapReady ? "Bayar sekarang" : "Memuat modul pembayaran…"}
            </Button>
            <Button variant="ghost" className="w-full" onClick={() => router.push(`/pesanan/${code}`)}>
              <ArrowLeft className="size-4" aria-hidden /> Kembali ke detail pesanan
            </Button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
            <ShieldCheck className="size-4" aria-hidden />
            Pembayaran diproses dan diverifikasi otomatis oleh Midtrans
          </p>
        </div>
      </Card>
    </Container>
  );
}
