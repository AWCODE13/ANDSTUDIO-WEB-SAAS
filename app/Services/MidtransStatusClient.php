<?php

namespace App\Services;

use Midtrans\Transaction;

/**
 * Tanya status transaksi langsung ke Midtrans (pakai server key, jadi hasilnya bisa dipercaya).
 * Dipisah agar bisa diganti di tes tanpa memanggil internet.
 */
class MidtransStatusClient
{
    /** @return array{transaction_status:?string, gross_amount:?string}|null  null bila transaksi belum ada di Midtrans */
    public function status(string $orderId): ?array
    {
        MidtransService::config();

        try {
            $res = (array) Transaction::status($orderId);
        } catch (\Throwable $e) {
            // 404 = pelanggan belum memilih metode bayar; error lain dianggap "belum tahu".
            return null;
        }

        return [
            'transaction_status' => $res['transaction_status'] ?? null,
            'gross_amount'       => isset($res['gross_amount']) ? (string) $res['gross_amount'] : null,
        ];
    }
}
