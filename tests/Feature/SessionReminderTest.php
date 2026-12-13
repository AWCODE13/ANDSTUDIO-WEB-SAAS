<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Package;
use App\Models\Tenant;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SessionReminderTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private Package $package;
    private bool $fonnteOk = true;

    protected function setUp(): void
    {
        parent::setUp();
        config()->set('services.fonnte.token', 'test-token');
        config()->set('app.public_url', 'https://andstudio.test');
        Http::fake(['api.fonnte.com/*' => fn () => Http::response(['status' => $this->fonnteOk])]);

        // 20.00 WIB, 13 Des → "besok" = 14 Des (di UTC masih 13.00 tanggal 13)
        Carbon::setTestNow(Carbon::parse('2026-12-13 20:00', 'Asia/Jakarta'));

        $this->tenant = Tenant::create(['name' => 'Studio R', 'slug' => 'studio-r', 'email' => 'r@r.test', 'address' => 'Jl. Kaliurang 5']);
        $this->package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'name' => 'Wisuda Duo', 'category' => 'graduation',
            'price' => 300000, 'down_payment_min' => 90000, 'duration_minutes' => 60, 'max_persons' => 2, 'is_active' => true,
        ]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function booking(string $date, string $payment, string $status, string $code): Booking
    {
        return Booking::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'package_id' => $this->package->id, 'booking_code' => $code,
            'customer_name' => 'Sari', 'customer_email' => 'sari@x.test', 'customer_phone' => '0812-3456-7890',
            'booking_date' => $date, 'start_time' => '10:00', 'end_time' => '11:00',
            'total_amount' => 300000, 'total_price' => 300000, 'paid_amount' => $payment === 'unpaid' ? 0 : 90000,
            'payment_status' => $payment, 'booking_status' => $status,
        ]);
    }

    public function test_sends_reminder_only_for_tomorrows_paid_or_dp_bookings(): void
    {
        $dp = $this->booking('2026-12-14', 'partially_paid', 'confirmed', 'FS-DP01');
        $lunas = $this->booking('2026-12-14', 'paid', 'confirmed', 'FS-LN01');
        $unpaid = $this->booking('2026-12-14', 'unpaid', 'pending', 'FS-UP01');
        $canceled = $this->booking('2026-12-14', 'paid', 'canceled', 'FS-CX01');
        $lusa = $this->booking('2026-12-15', 'paid', 'confirmed', 'FS-LS01');

        $this->artisan('bookings:remind')->assertSuccessful();

        Http::assertSentCount(2);
        $this->assertNotNull($dp->fresh()->reminder_sent_at);
        $this->assertNotNull($lunas->fresh()->reminder_sent_at);
        $this->assertNull($unpaid->fresh()->reminder_sent_at);
        $this->assertNull($canceled->fresh()->reminder_sent_at);
        $this->assertNull($lusa->fresh()->reminder_sent_at);
    }

    public function test_message_has_schedule_studio_remaining_balance_and_order_link(): void
    {
        $this->booking('2026-12-14', 'partially_paid', 'confirmed', 'FS-DP02');

        $this->artisan('bookings:remind')->assertSuccessful();

        Http::assertSent(function (Request $r) {
            $m = $r['message'];

            return $r['target'] === '6281234567890'
                && str_contains($m, 'besok')
                && str_contains($m, 'Studio R')
                && str_contains($m, 'Wisuda Duo')
                && str_contains($m, '10:00')
                && str_contains($m, 'Jl. Kaliurang 5')
                && str_contains($m, 'Rp 210.000')
                && str_contains($m, 'https://andstudio.test/pesanan/FS-DP02');
        });
    }

    public function test_running_twice_does_not_send_twice(): void
    {
        $this->booking('2026-12-14', 'paid', 'confirmed', 'FS-LN02');

        $this->artisan('bookings:remind')->assertSuccessful();
        $this->artisan('bookings:remind')->assertSuccessful();

        Http::assertSentCount(1);
    }

    public function test_failed_send_is_retried_on_next_run(): void
    {
        $this->fonnteOk = false;
        $b = $this->booking('2026-12-14', 'paid', 'confirmed', 'FS-LN03');

        $this->artisan('bookings:remind')->assertSuccessful();

        $this->assertNull($b->fresh()->reminder_sent_at);
    }

    public function test_reminder_is_scheduled_daily_in_jakarta_time(): void
    {
        $event = collect(app(\Illuminate\Console\Scheduling\Schedule::class)->events())
            ->first(fn ($e) => str_contains((string) $e->command, 'bookings:remind'));

        $this->assertNotNull($event);
        $this->assertSame('Asia/Jakarta', $event->timezone);
    }
}
