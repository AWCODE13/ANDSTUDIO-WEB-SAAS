<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingSlot;
use App\Models\Package;
use App\Models\Payment;
use App\Models\Tenant;
use App\Services\MidtransStatusClient;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PaymentStatusSyncTest extends TestCase
{
    use RefreshDatabase;

    private Booking $booking;
    private Payment $payment;
    public array $statuses = [];
    public array $asked = [];

    protected function setUp(): void
    {
        parent::setUp();
        Http::fake(['api.fonnte.com/*' => Http::response(['status' => true])]);

        $tenant = Tenant::create(['name' => 'Studio P', 'slug' => 'studio-p', 'email' => 'p@p.test']);
        $package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Paket', 'category' => 'self-photo',
            'price' => 250000, 'down_payment_min' => 75000, 'duration_minutes' => 60, 'max_persons' => 2, 'is_active' => true,
        ]);
        $slot = BookingSlot::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'package_id' => $package->id,
            'date' => now()->addDays(3)->toDateString(), 'start_time' => '09:00', 'end_time' => '10:00', 'status' => 'reserved',
        ]);
        $this->booking = Booking::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'package_id' => $package->id, 'booking_slot_id' => $slot->id,
            'booking_code' => 'FS-SYNC1', 'customer_name' => 'Ana', 'customer_email' => 'a@x.test', 'customer_phone' => '089612345678',
            'booking_date' => now()->addDays(3)->toDateString(), 'start_time' => '09:00', 'end_time' => '10:00',
            'total_amount' => 250000, 'total_price' => 250000, 'paid_amount' => 0,
            'payment_status' => 'unpaid', 'booking_status' => 'pending',
        ]);
        $this->payment = Payment::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'booking_id' => $this->booking->id, 'amount' => 75000,
            'status' => 'pending', 'payment_method' => 'midtrans', 'midtrans_order_id' => 'PAY-X-TEST',
        ]);

        $test = $this;
        $this->app->instance(MidtransStatusClient::class, new class($test) extends MidtransStatusClient {
            public function __construct(private $t) {}
            public function status(string $orderId): ?array
            {
                $this->t->asked[] = $orderId;
                return $this->t->statuses[$orderId] ?? null;
            }
        });
    }

    private function sync()
    {
        return $this->postJson('/api/pesanan/FS-SYNC1/cek-bayar');
    }

    public function test_settled_payment_confirms_booking(): void
    {
        $this->statuses['PAY-X-TEST'] = ['transaction_status' => 'settlement', 'gross_amount' => '75000.00'];

        $this->sync()->assertOk()->assertJsonPath('data.payment_status', 'partially_paid');

        $this->assertSame('verified', $this->payment->fresh()->status);
        $this->assertSame('confirmed', $this->booking->fresh()->booking_status);
    }

    public function test_still_pending_changes_nothing(): void
    {
        $this->statuses['PAY-X-TEST'] = ['transaction_status' => 'pending', 'gross_amount' => '75000.00'];

        $this->sync()->assertOk()->assertJsonPath('data.payment_status', 'unpaid');
        $this->assertSame('pending', $this->payment->fresh()->status);
    }

    public function test_unknown_transaction_changes_nothing(): void
    {
        $this->sync()->assertOk()->assertJsonPath('data.payment_status', 'unpaid');
        $this->assertSame('pending', $this->payment->fresh()->status);
    }

    public function test_amount_mismatch_is_not_accepted(): void
    {
        $this->statuses['PAY-X-TEST'] = ['transaction_status' => 'settlement', 'gross_amount' => '1000.00'];

        $this->sync()->assertOk();
        $this->assertSame('pending', $this->payment->fresh()->status);
    }

    public function test_only_pending_midtrans_payments_are_checked(): void
    {
        $this->payment->update(['status' => 'verified']);
        $this->sync()->assertOk();
        $this->assertSame([], $this->asked);
    }

    public function test_unknown_code_is_404(): void
    {
        $this->postJson('/api/pesanan/FS-NOPE/cek-bayar')->assertNotFound();
    }

    public function test_opening_order_page_keeps_the_same_midtrans_order(): void
    {
        $this->payment->update(['snap_token' => 'tok-lama', 'snap_token_created_at' => now()->subMinutes(5)]);

        $this->getJson('/api/pesanan/FS-SYNC1')->assertOk()->assertJsonPath('data.snap_token', 'tok-lama');
        $this->getJson('/api/pesanan/FS-SYNC1')->assertOk()->assertJsonPath('data.snap_token', 'tok-lama');

        $this->assertSame('PAY-X-TEST', $this->payment->fresh()->midtrans_order_id);
    }
}
