<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingSlot;
use App\Models\Payment;
use App\Models\StudioReview;
use App\Services\BookingExpiryService;
use App\Services\BookingWANotificationService;
use App\Services\MidtransService;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * Cari order berdasarkan kode, email, atau telepon.
     *
     * - Pencarian dengan kode booking menghasilkan tepat 1 order (kode unik)
     * - Pencarian dengan email/telepon menghasilkan daftar semua order
     */
    public function lookup(Request $request)
    {
        $request->validate([
            'query' => 'required|string|max:100',
        ]);

        // Catatan: $request->query adalah InputBag, gunakan input() untuk ambil nilainya
        $query = trim((string) $request->input('query'));

        // Kode di pesan WhatsApp dan admin ditulis "*#FS-XXXX*"; buang tanda baca itu.
        $code = strtoupper(trim($query, " \t*#"));

        // 1. Exact match kode booking (unik, 1 hasil)
        $byCode = Booking::withoutGlobalScopes()->with(['package', 'tenant', 'review'])->where('booking_code', $code)->first();

        if ($byCode) {
            return response()->json([
                'success' => true,
                'data' => [
                    'found'        => true,
                    'orders_count' => 1,
                    'orders'       => [$byCode->summary()],
                ],
            ]);
        }

        // 2. Pencarian via email / telepon (bisa banyak hasil)
        $bookings = Booking::withoutGlobalScopes()->with(['package', 'tenant', 'review'])
            ->where(function ($q) use ($query) {
                $q->where('customer_email', $query)
                    ->orWhere('customer_phone', $query);

                // Nomor WA bisa ditulis "0812 3456 7890", "081234567890", atau "+62 812-...".
                $phones = $this->phoneVariants($query);
                if ($phones !== []) {
                    $q->orWhereIn(
                        DB::raw("REPLACE(REPLACE(REPLACE(REPLACE(customer_phone, ' ', ''), '-', ''), '+', ''), '.', '')"),
                        $phones
                    );
                }
            })
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();
        if ($bookings->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Order tidak ditemukan. Periksa kembali kode booking, email, atau nomor telepon Anda.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'found'        => true,
                'orders_count' => $bookings->count(),
                'orders'       => $bookings->map(fn ($b) => $b->summary())->values(),
            ],
        ]);
    }

    /**
     * Bentuk 08xx dan 628xx dari isian yang berupa nomor telepon, atau [] kalau bukan nomor.
     *
     * @return list<string>
     */
    private function phoneVariants(string $input): array
    {
        if (! preg_match('/^[\d\s+().-]+$/', $input)) {
            return [];
        }

        $digits = preg_replace('/\D/', '', $input);
        if (str_starts_with($digits, '62')) {
            $digits = '0'.substr($digits, 2);
        }

        if (strlen($digits) < 9 || ! str_starts_with($digits, '0')) {
            return [];
        }

        return [$digits, '62'.substr($digits, 1)];
    }

    /**
     * Detail order + status pembayaran + snap token untuk pembayaran yang pending.
     */
    public function show(string $code)
    {
        $booking = Booking::withoutGlobalScopes()->with(['package', 'bookingSlot', 'payments'])->where('booking_code', $code)->firstOrFail();

        $total = $booking->totalTagihan();
        $paid = $booking->verifiedTotal();
        $remaining = max(0, $total - $paid);
        $isFullyPaid = $remaining <= 0;

        $pendingPayment = $booking->pendingPayment();

        // Snap token hanya relevan kalau ada pembayaran awal yang masih pending (DP / Lunas)
        $snapToken = null;
        if ($pendingPayment && ! $isFullyPaid) {
            $snapToken = MidtransService::snapTokenFor($pendingPayment, $booking);
        }

        $isCanceled = $booking->booking_status === 'canceled';
        $isExpired = $booking->isExpired();

        // Ulasan pelanggan (1 per booking)
        $review = StudioReview::where('booking_id', $booking->id)->first();

        return response()->json([
            'success' => true,
            'data' => [
                'booking_code'    => $booking->booking_code,
                'package'         => $booking->package,
                'booking_date'    => $booking->booking_date?->format('Y-m-d'),
                'booking_date_label' => $booking->booking_date?->translatedFormat('d M Y'),
                'start_time'      => substr($booking->start_time, 0, 5),
                'end_time'        => substr($booking->end_time, 0, 5),
                'customer_name'   => $booking->customer_name,
                // Email & WA dimasking: halaman status pesanan bisa dibuka siapa pun
                // yang punya kode booking, jadi data kontak tidak boleh bocor.
                'customer_email'  => $this->maskEmail($booking->customer_email),
                'customer_phone'  => $this->maskPhone($booking->customer_phone),
                'notes'           => $booking->notes,
                'result_link'     => $booking->drive_archive_url ?? null,
                'booking_status'  => $booking->booking_status,
                'payment_status'  => $booking->payment_status,
                'total_amount'    => $total,
                'total_paid'      => $paid,
                'remaining'       => $remaining,
                'is_fully_paid'   => $isFullyPaid,
                'payments'        => $booking->payments,

                // Tombol bayar pembayaran awal (DP / Lunas)
                'pending_payment' => $pendingPayment ? [
                    'id'           => $pendingPayment->id,
                    'amount'       => (float) $pendingPayment->amount,
                    'payment_type' => $pendingPayment->payment_type,
                ] : null,
                'snap_token'      => $snapToken,
                'can_pay_initial' => $booking->canPayInitial(),

                // Tombol bayar pelunasan sisa
                'can_pay_balance' => $booking->canPayBalance(),

                // Batas waktu pembayaran
                'payment_deadline'    => $booking->payment_deadline?->toIso8601String(),
                'is_expired'          => $isExpired,
                'can_extend_deadline' => ! $isFullyPaid && ! $isCanceled && ! $isExpired && $pendingPayment !== null,

                // Rating: hanya boleh setelah booking selesai & belum pernah dirating
                'review'     => $review ? [
                    'id'            => $review->id,
                    'customer_name' => $review->maskedName(),
                    'rating'        => $review->rating,
                    'comment'       => $review->comment,
                    'created_at'    => $review->created_at?->toIso8601String(),
                ] : null,
                // Pindah jadwal mandiri (maks 1x, paling lambat 24 jam sebelum sesi)
                'can_reschedule'      => $booking->rescheduleBlocker() === null,
                'reschedule_used'     => (int) $booking->reschedule_count >= Booking::MAX_RESCHEDULES,
                'reschedule_deadline' => $booking->rescheduleDeadline()?->toIso8601String(),

                'can_review' => ($booking->booking_status === 'completed' || ($isFullyPaid && !empty($booking->drive_archive_url))) && ! $review,
            ],
        ]);
    }

    /**
     * Bayar pelunasan sisa via Midtrans (user FE).
     *
     * Syarat:
     * - Sudah ada minimal satu pembayaran terverifikasi (DP sudah dibayar)
     * - Belum ada pembayaran pending yang menggantung
     * - Sisa tagihan > 0
     */
    public function payBalance(string $code)
    {
        $booking = Booking::withoutGlobalScopes()->with('package')->where('booking_code', $code)->firstOrFail();

        if ($booking->booking_status === 'canceled') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ini sudah dibatalkan.',
            ], 422);
        }

        if ($booking->pendingPayment()) {
            return response()->json([
                'success' => false,
                'message' => 'Masih ada pembayaran yang belum diselesaikan. Selesaikan dulu pembayaran sebelumnya.',
            ], 422);
        }

        if (! $booking->hasVerifiedPayment()) {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran awal (DP) belum lunas. Selesaikan DP terlebih dahulu.',
            ], 422);
        }

        $remaining = $booking->remainingAmount();

        if ($remaining <= 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tagihan sudah lunas.',
            ], 422);
        }

        // Payment pelunasan (settlement), bukan "full"
        $payment = Payment::create([
            'tenant_id'             => $booking->tenant_id,
            'booking_id'            => $booking->id,
            'payment_type'          => 'settlement',
            'payment_method'        => 'midtrans',
            'amount'                => $remaining,
            'proof_attachment_path' => null,
            'status'                => 'pending',
        ]);

        $snapToken = MidtransService::snapTokenFor($payment, $booking);

        return response()->json([
            'success' => true,
            'data' => [
                'snap_token' => $snapToken,
                'amount'     => $remaining,
                'pay_url'    => route('api.order.pay-success', ['code' => $booking->booking_code]),
            ],
        ]);
    }

    /**
     * Perpanjang batas waktu pembayaran (maks 1x per booking pending).
     */
    public function extendDeadline(string $code)
    {
        $booking = Booking::withoutGlobalScopes()->where('booking_code', $code)->firstOrFail();

        if ($booking->booking_status === 'canceled') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ini sudah dibatalkan.',
            ], 422);
        }

        if ($booking->isFullyPaid()) {
            return response()->json([
                'success' => false,
                'message' => 'Tagihan sudah lunas.',
            ], 422);
        }

        if (! $booking->pendingPayment()) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ada pembayaran yang menunggu.',
            ], 422);
        }

        $booking->update([
            'payment_deadline' => now()->addMinutes(15),
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'payment_deadline' => $booking->payment_deadline->toIso8601String(),
                'message'          => 'Waktu pembayaran diperpanjang 15 menit.',
            ],
        ]);
    }

    /**
     * Email dimasking supaya tidak bocor lewat halaman status pesanan.
     */
    private function maskEmail(?string $email): ?string
    {
        if (! $email) {
            return $email;
        }

        [$user, $domain] = array_pad(explode('@', $email, 2), 2, '');

        if ($domain === '') {
            return $user;
        }

        $hidden = max(3, min(mb_strlen($user) - 1, 6));

        return mb_substr($user, 0, 1).str_repeat('*', $hidden).'@'.$domain;
    }

    /**
     * Nomor WA dimasking (4 digit depan + 2 digit belakang).
     */
    /**
     * Jam kosong untuk pindah jadwal (paket yang sama, mulai besok-lusa ke depan).
     */
    public function rescheduleSlots(string $code)
    {
        $booking = Booking::withoutGlobalScopes()->where('booking_code', $code)->firstOrFail();

        if ($booking->rescheduleBlocker() !== null) {
            return response()->json(['success' => true, 'data' => ['slots' => (object) []]]);
        }

        BookingExpiryService::releaseExpired($booking->tenant_id, $booking->package_id);

        $slots = BookingSlot::withoutGlobalScopes()
            ->where('tenant_id', $booking->tenant_id)
            ->where('package_id', $booking->package_id)
            ->where('status', 'available')
            ->where('date', '>=', now('Asia/Jakarta')->toDateString())
            ->orderBy('date')->orderBy('start_time')
            ->get()
            ->filter(fn (BookingSlot $s) => $this->slotStartsInFuture($s))
            ->groupBy(fn (BookingSlot $s) => Carbon::parse($s->date)->format('Y-m-d'))
            ->map(fn ($group) => $group->map(fn (BookingSlot $s) => [
                'id' => $s->id,
                'start_time' => substr((string) $s->start_time, 0, 5),
                'end_time' => substr((string) $s->end_time, 0, 5),
            ])->values());

        return response()->json(['success' => true, 'data' => ['slots' => (object) $slots->all()]]);
    }

    /**
     * Klien memindah jadwal sendiri. Wajib 4 digit terakhir nomor WhatsApp pemesan,
     * karena kode pesanan saja bisa dibagikan/ditebak.
     */
    public function reschedule(Request $request, string $code)
    {
        $validated = $request->validate([
            'booking_slot_id' => 'required|integer',
            'phone_last4'     => 'required|digits:4',
        ]);

        $booking = Booking::withoutGlobalScopes()->with(['package', 'tenant'])->where('booking_code', $code)->firstOrFail();

        // Batasi tebakan 4 digit per pesanan (bukan per IP, karena IP di balik proxy bisa sama).
        $limiterKey = 'reschedule:' . $booking->id;
        if (RateLimiter::tooManyAttempts($limiterKey, 5)) {
            return response()->json([
                'success' => false,
                'code'    => 'too_many_attempts',
                'message' => 'Terlalu banyak percobaan. Coba lagi dalam ' . ceil(RateLimiter::availableIn($limiterKey) / 60) . ' menit.',
            ], 429);
        }

        $digits = preg_replace('/\D/', '', (string) $booking->customer_phone);
        if (! hash_equals(substr($digits, -4), $validated['phone_last4'])) {
            RateLimiter::hit($limiterKey, 600);

            return response()->json([
                'success' => false,
                'code'    => 'wrong_phone',
                'message' => '4 digit terakhir nomor WhatsApp tidak cocok dengan pesanan ini.',
            ], 403);
        }

        $messages = [
            'not_allowed'     => 'Pesanan ini belum bisa dipindah jadwalnya. Pindah jadwal hanya untuk pesanan yang sudah dibayar.',
            'reschedule_used' => 'Jadwal pesanan ini sudah pernah dipindah. Hubungi studio untuk perubahan berikutnya.',
            'too_late'        => 'Pindah jadwal paling lambat 24 jam sebelum sesi. Hubungi studio untuk bantuan.',
        ];

        return DB::transaction(function () use ($booking, $validated, $messages) {
            $booking = Booking::withoutGlobalScopes()->whereKey($booking->id)->lockForUpdate()->first();

            if ($blocker = $booking->rescheduleBlocker()) {
                return response()->json(['success' => false, 'code' => $blocker, 'message' => $messages[$blocker]], 422);
            }

            $slot = BookingSlot::withoutGlobalScopes()->whereKey($validated['booking_slot_id'])->lockForUpdate()->first();

            if (! $slot || $slot->tenant_id !== $booking->tenant_id || $slot->package_id !== $booking->package_id
                || $slot->id === $booking->booking_slot_id || ! $this->slotStartsInFuture($slot)) {
                return response()->json(['success' => false, 'code' => 'invalid_slot', 'message' => 'Jam yang dipilih tidak tersedia untuk paket ini.'], 422);
            }

            if ($slot->status !== 'available') {
                return response()->json([
                    'success' => false,
                    'code'    => 'slot_taken',
                    'message' => 'Maaf, jam ini baru saja dipesan orang lain. Silakan pilih jam lain.',
                ], 409);
            }

            $oldDate = $booking->booking_date?->format('Y-m-d');
            $oldStart = substr((string) $booking->start_time, 0, 5);

            if ($booking->booking_slot_id) {
                BookingSlot::withoutGlobalScopes()->whereKey($booking->booking_slot_id)->update(['status' => 'available']);
            }
            $slot->update(['status' => 'reserved']);

            $booking->forceFill([
                'booking_slot_id'  => $slot->id,
                'booking_date'     => Carbon::parse($slot->date)->format('Y-m-d'),
                'start_time'       => $slot->start_time,
                'end_time'         => $slot->end_time,
                'reschedule_count' => (int) $booking->reschedule_count + 1,
                'reminder_sent_at' => null,
            ])->saveQuietly();

            DB::afterCommit(fn () => BookingWANotificationService::sendRescheduleNotices($booking->fresh(['package', 'tenant']), $oldDate, $oldStart));

            return response()->json([
                'success' => true,
                'message' => 'Jadwal berhasil dipindah.',
                'data'    => [
                    'booking_date' => $booking->booking_date->format('Y-m-d'),
                    'start_time'   => substr((string) $booking->start_time, 0, 5),
                    'end_time'     => substr((string) $booking->end_time, 0, 5),
                ],
            ]);
        });
    }

    private function slotStartsInFuture(BookingSlot $slot): bool
    {
        $start = Carbon::parse(Carbon::parse($slot->date)->format('Y-m-d') . ' ' . substr((string) $slot->start_time, 0, 5), 'Asia/Jakarta');

        return $start->isFuture();
    }

    private function maskPhone(?string $phone): ?string
    {
        if (! $phone) {
            return $phone;
        }

        $digits = (string) preg_replace('/\D/', '', $phone);

        if (mb_strlen($digits) <= 6) {
            return $digits;
        }

        // Ekor nomor disembunyikan penuh: 4 digit terakhir dipakai untuk verifikasi pindah jadwal.
        return mb_substr($digits, 0, 4).str_repeat('*', mb_strlen($digits) - 4);
    }

    /**
     * Halaman pembayaran Midtrans (return snap token untuk Next.js).
     */
    public function paySuccess(string $code, Request $request)
    {
        $booking = Booking::withoutGlobalScopes()->with(['package', 'bookingSlot', 'payments'])->where('booking_code', $code)->firstOrFail();
        $snapToken = $request->query('snapToken');

        return response()->json([
            'success' => true,
            'data' => [
                'booking_code' => $booking->booking_code,
                'snap_token'   => $snapToken,
                'remaining'    => $booking->remainingAmount(),
                'redirect_url' => route('api.order.show', ['code' => $booking->booking_code]),
            ],
        ]);
    }

    /**
     * POST /api/pesanan/{code}/cek-bayar
     * Tanya Midtrans langsung untuk pembayaran yang masih "menunggu".
     * Cadangan saat notifikasi Midtrans tidak sampai (localhost, URL notifikasi salah, gangguan jaringan).
     */
    public function syncPayment(string $code, \App\Services\MidtransStatusClient $client)
    {
        $booking = Booking::withoutGlobalScopes()->where('booking_code', $code)->firstOrFail();

        // Batas per pesanan (bukan per IP: di belakang proxy Vercel semua pengunjung bisa berbagi IP).
        $key = 'sync-payment:'.$booking->id;
        if (\Illuminate\Support\Facades\RateLimiter::tooManyAttempts($key, 10)) {
            return response()->json(['success' => false, 'message' => 'Terlalu sering. Coba lagi sebentar.'], 429);
        }
        \Illuminate\Support\Facades\RateLimiter::hit($key, 60);

        $pending = Payment::withoutGlobalScopes()
            ->where('booking_id', $booking->id)
            ->where('status', 'pending')
            ->whereNotNull('midtrans_order_id')
            ->latest('id')
            ->limit(3)
            ->get();

        foreach ($pending as $payment) {
            $result = $client->status((string) $payment->midtrans_order_id);
            $status = (string) ($result['transaction_status'] ?? '');

            if ($status === '') {
                continue;
            }

            // Nominal harus sama dengan yang ditagih; kalau beda, jangan diterima otomatis.
            if (in_array($status, ['capture', 'settlement'], true)
                && round((float) ($result['gross_amount'] ?? 0)) !== round((float) $payment->amount)) {
                continue;
            }

            \App\Services\MidtransService::applyBookingStatus($payment, $status);
        }

        $booking->refresh();

        return response()->json([
            'success' => true,
            'data'    => [
                'payment_status' => $booking->payment_status,
                'booking_status' => $booking->booking_status,
            ],
        ]);
    }
}
