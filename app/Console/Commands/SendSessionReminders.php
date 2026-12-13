<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Services\BookingWANotificationService;
use Illuminate\Console\Command;

/**
 * Kirim pengingat WhatsApp H-1 ke klien yang sesinya besok (zona WIB).
 * Hanya pesanan yang sudah dibayar sebagian/lunas dan tidak dibatalkan.
 * Idempoten lewat kolom reminder_sent_at; yang gagal terkirim dicoba lagi di putaran berikutnya.
 */
class SendSessionReminders extends Command
{
    protected $signature = 'bookings:remind';

    protected $description = 'Kirim pengingat WhatsApp ke klien yang sesinya besok';

    public function handle(): int
    {
        $tomorrow = now('Asia/Jakarta')->addDay()->toDateString();

        $bookings = Booking::withoutGlobalScopes()
            ->with(['package', 'tenant'])
            ->whereDate('booking_date', $tomorrow)
            ->whereIn('payment_status', ['partially_paid', 'paid'])
            ->whereNotIn('booking_status', ['canceled', 'completed'])
            ->whereNull('reminder_sent_at')
            ->get();

        $sent = 0;
        foreach ($bookings as $booking) {
            if (BookingWANotificationService::sendSessionReminder($booking)) {
                $booking->forceFill(['reminder_sent_at' => now()])->saveQuietly();
                $sent++;
            }
        }

        $this->info("Pengingat terkirim: {$sent} dari {$bookings->count()} pesanan untuk {$tomorrow}.");

        return self::SUCCESS;
    }
}
