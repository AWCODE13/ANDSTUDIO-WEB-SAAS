<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Support\Str;
use Midtrans\Config;
use Midtrans\Snap;

class MidtransService
{
    /**
     * Konfigurasi global Midtrans.
     */
    public static function config(): void
    {
        Config::$serverKey = (string) config('services.midtrans.server_key');
        Config::$isProduction = (bool) config('services.midtrans.is_production');
        Config::$isSanitized = true;
        Config::$is3ds = true;
    }

    /**
     * Generate Snap Token untuk sebuah payment.
     *
     * Catatan: order_id di-generate ulang per percobaan (Midtrans menolak
     * order_id duplikat), TAPI record Payment yang sama tetap dipakai.
     * Ini mencegah user refresh halaman tidak menghasilkan data payment sampah.
     */
    public static function snapTokenFor(Payment $payment, Booking $booking): string
    {
        // Pakai ulang token yang masih berlaku (Snap token berlaku 24 jam). Membuat order baru
        // setiap halaman dibuka membuat order_id yang sudah dibayar pelanggan tertimpa.
        if ($payment->snap_token && $payment->midtrans_order_id && $payment->snap_token_created_at
            && $payment->snap_token_created_at->gt(now()->subHours(23))) {
            return $payment->snap_token;
        }

        self::config();

        $orderId = 'PAY-' . $payment->id . '-' . strtoupper(Str::random(8));

        $params = [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => (int) $payment->amount,
            ],
            'customer_details' => [
                'first_name' => $booking->customer_name,
                'email' => $booking->customer_email,
                'phone' => $booking->customer_phone,
            ],
        ];

        $token = Snap::getSnapToken($params);

        // Simpan order_id + token sekaligus, hanya setelah Midtrans menerimanya
        $payment->update([
            'midtrans_order_id'     => $orderId,
            'snap_token'            => $token,
            'snap_token_created_at' => now(),
        ]);

        return $token;
    }

    /**
     * Cari payment berdasarkan order_id dari Midtrans.
     *
     * Format order_id: PAY-{payment_id}-{random}
     */
    public static function findPaymentByOrderId(string $orderId): ?Payment
    {
        // 1. Coba parse payment id dari order_id (paling andal)
        $parts = explode('-', $orderId);
        if (isset($parts[1]) && is_numeric($parts[1])) {
            $payment = Payment::find((int) $parts[1]);
            if ($payment) {
                return $payment;
            }
        }

        // 2. Fallback: cari via kolom midtrans_order_id
        return Payment::where('midtrans_order_id', $orderId)->first();
    }

    /**
     * Terapkan status transaksi booking dari Midtrans ke payment & booking. Idempoten.
     * Dipakai webhook dan pengecekan langsung (saat webhook tidak sampai, mis. di localhost).
     */
    public static function applyBookingStatus(Payment $payment, string $status): void
    {
        if (in_array($status, ['capture', 'settlement'], true)) {
            if ($payment->status !== 'verified') {
                $payment->update(['status' => 'verified', 'paid_at' => now(), 'verified_at' => now()]);
                // recalculatePayment() memicu BookingObserver untuk kirim WA (DP maupun lunas)
                \App\Models\Booking::with('package')->find($payment->booking_id)?->recalculatePayment();
            }

            return;
        }

        if (in_array($status, ['deny', 'cancel', 'expire'], true) && $payment->status === 'pending') {
            $payment->update(['status' => 'rejected']);
        }
    }
}
