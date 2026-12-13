<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Booking;
use App\Models\TenantInvoice;
use App\Services\MidtransService;
use Illuminate\Http\Request;

class MidtransWebhookController extends Controller
{
    /**
     * Callback notifikasi dari Midtrans.
     */
    public function callback(Request $request)
    {
        $serverKey = (string) config('services.midtrans.server_key');

        // 1. Validasi keamanan: pastikan yang mengirim ini benar-benar Midtrans.
        //    Tanpa server key, tanda tangan bisa dipalsukan siapa saja: tolak.
        $hashed = hash(
            'sha512',
            $request->order_id . $request->status_code . $request->gross_amount . $serverKey
        );

        if ($serverKey === '' || ! hash_equals($hashed, (string) $request->signature_key)) {
            return response()->json(['message' => 'Signature tidak valid'], 403);
        }

        $status = (string) $request->transaction_status;
        $orderId = (string) $request->order_id;

        // Order berawalan INV- = tagihan langganan (bukan pembayaran booking)
        if (str_starts_with($orderId, 'INV-')) {
            return in_array($status, ['capture', 'settlement'], true)
                ? $this->handleSubscriptionInvoice($orderId)
                : response()->json(['message' => 'Callback diterima']);
        }

        $payment = MidtransService::findPaymentByOrderId($orderId);

        if (! $payment) {
            return in_array($status, ['capture', 'settlement'], true)
                ? response()->json(['message' => 'Payment tidak ditemukan'], 404)
                : response()->json(['message' => 'Callback diterima']);
        }

        MidtransService::applyBookingStatus($payment, $status);

        return response()->json(['message' => 'Callback diterima']);
    }

    /**
     * Handle callback untuk tagihan langganan (order_id berawalan INV-).
     */
    private function handleSubscriptionInvoice(string $orderId): \Illuminate\Http\JsonResponse
    {
        $invoice = TenantInvoice::where('midtrans_order_id', $orderId)->first();

        // Fallback: parse id dari format INV-{invoice_id}-{random}
        if (! $invoice) {
            $parts = explode('-', $orderId);
            if (isset($parts[1]) && is_numeric($parts[1])) {
                $invoice = TenantInvoice::find((int) $parts[1]);
            }
        }

        if (! $invoice) {
            return response()->json(['message' => 'Invoice tidak ditemukan'], 404);
        }

        // Idempoten
        if ($invoice->status === 'paid') {
            return response()->json(['message' => 'Invoice sudah lunas']);
        }

        $invoice->update([
            'status'  => 'paid',
            'paid_at' => now(),
        ]);

        $tenant = $invoice->tenant;

        if ($tenant) {
            $tenant->update([
                'subscription_plan'   => 'pro',
                'subscription_status' => 'active',
                'trial_ends_at'       => null,
                'next_payment_at'     => now()->addMonth(),
                'plan_expires_at'     => now()->addMonth(),
            ]);
        }

        return response()->json(['message' => 'Tagihan langganan berhasil diproses']);
    }
}
