<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Package;
use App\Models\Payment;
use App\Models\Tenant;
use App\Models\TenantInvoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MidtransWebhookTest extends TestCase
{
    use RefreshDatabase;

    private const KEY = 'SB-Mid-server-test-key';

    private Tenant $tenant;
    private Booking $booking;
    private bool $fonnteOk = false;

    protected function setUp(): void
    {
        parent::setUp();
        config()->set('services.midtrans.server_key', self::KEY);
        // Jangan pernah kirim WA sungguhan dari tes; status kiriman bisa diatur per tes.
        Http::fake(fn () => Http::response(['status' => $this->fonnteOk]));

        $this->tenant = Tenant::create(['name' => 'Studio T', 'slug' => 'studio-t', 'email' => 't@t.test', 'subscription_plan' => 'pro', 'subscription_status' => 'active', 'plan_expires_at' => now()->addMonth()]);
        $package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'name' => 'Paket', 'category' => 'self-photo',
            'price' => 200000, 'down_payment_min' => 60000, 'duration_minutes' => 30, 'max_persons' => 2, 'is_active' => true,
        ]);
        $this->booking = Booking::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'package_id' => $package->id, 'booking_code' => 'AND-TEST01',
            'customer_name' => 'Rina', 'customer_email' => 'rina@x.test', 'customer_phone' => '081234567890',
            'booking_date' => now()->addDays(3)->toDateString(), 'start_time' => '10:00', 'end_time' => '10:30',
            'total_amount' => 200000, 'total_price' => 200000,
        ]);
    }

    private function payment(string $type, int $amount): Payment
    {
        $p = Payment::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'booking_id' => $this->booking->id, 'payment_type' => $type,
            'payment_method' => 'midtrans', 'amount' => $amount, 'status' => 'pending',
        ]);
        $p->update(['midtrans_order_id' => "PAY-{$p->id}-ABCDEFGH"]);

        return $p->fresh();
    }

    private function notify(string $orderId, string $status, string $gross, ?string $signature = null)
    {
        $code = $status === 'settlement' || $status === 'capture' ? '200' : '202';

        return $this->postJson('/api/midtrans/callback', [
            'order_id' => $orderId, 'status_code' => $code, 'gross_amount' => $gross,
            'transaction_status' => $status,
            'signature_key' => $signature ?? hash('sha512', $orderId . $code . $gross . self::KEY),
        ]);
    }

    public function test_rejects_invalid_signature(): void
    {
        $p = $this->payment('dp', 60000);

        $this->notify($p->midtrans_order_id, 'settlement', '60000.00', 'palsu')->assertStatus(403);
        $this->assertSame('pending', $p->fresh()->status);
    }

    public function test_rejects_when_server_key_is_not_configured(): void
    {
        config()->set('services.midtrans.server_key', '');
        $p = $this->payment('dp', 60000);
        $forged = hash('sha512', $p->midtrans_order_id . '200' . '60000.00');

        $this->notify($p->midtrans_order_id, 'settlement', '60000.00', $forged)->assertStatus(403);
        $this->assertSame('pending', $p->fresh()->status);
    }

    public function test_settlement_verifies_dp_and_confirms_booking(): void
    {
        $p = $this->payment('dp', 60000);

        $this->notify($p->midtrans_order_id, 'settlement', '60000.00')->assertOk();

        $this->assertSame('verified', $p->fresh()->status);
        $b = $this->booking->fresh();
        $this->assertSame('partially_paid', $b->payment_status);
        $this->assertSame('confirmed', $b->booking_status);
        $this->assertEquals(60000, $b->paid_amount);
    }

    public function test_replayed_settlement_is_idempotent(): void
    {
        $p = $this->payment('dp', 60000);

        $this->notify($p->midtrans_order_id, 'settlement', '60000.00')->assertOk();
        $this->notify($p->midtrans_order_id, 'settlement', '60000.00')->assertOk();

        $this->assertEquals(60000, $this->booking->fresh()->paid_amount);
    }

    public function test_dp_then_remaining_payment_ends_fully_paid(): void
    {
        $dp = $this->payment('dp', 60000);
        $this->notify($dp->midtrans_order_id, 'settlement', '60000.00')->assertOk();

        $rest = $this->payment('settlement', 140000);
        $this->notify($rest->midtrans_order_id, 'capture', '140000.00')->assertOk();

        $b = $this->booking->fresh();
        $this->assertSame('paid', $b->payment_status);
        $this->assertEquals(200000, $b->paid_amount);
    }

    public function test_expire_marks_pending_payment_rejected(): void
    {
        $p = $this->payment('full', 200000);

        $this->notify($p->midtrans_order_id, 'expire', '200000.00')->assertOk();

        $this->assertSame('rejected', $p->fresh()->status);
        $this->assertSame('unpaid', $this->booking->fresh()->payment_status);
    }

    public function test_unknown_order_returns_404(): void
    {
        $this->notify('PAY-999999-XXXX', 'settlement', '1000.00')->assertStatus(404);
    }

    public function test_subscription_invoice_activates_pro_plan(): void
    {
        $this->tenant->update(['subscription_plan' => 'free', 'subscription_status' => 'past_due']);
        $invoice = TenantInvoice::create([
            'tenant_id' => $this->tenant->id, 'invoice_number' => 'INV-TEST-0001', 'period_month' => now()->format('Y-m'),
            'period_start' => now()->toDateString(), 'period_end' => now()->addMonth()->toDateString(),
            'amount' => 299000, 'status' => 'unpaid',
            'midtrans_order_id' => 'INV-1-TESTTEST'
        ]);

        $this->notify('INV-1-TESTTEST', 'settlement', '299000.00')->assertOk();

        $this->assertSame('paid', $invoice->fresh()->status);
        $t = $this->tenant->fresh();
        $this->assertSame('pro', $t->subscription_plan);
        $this->assertSame('active', $t->subscription_status);
    }

    public function test_successful_whatsapp_confirmation_is_sent_once_not_in_a_loop(): void
    {
        config()->set('services.fonnte.token', 'test-token');
        $this->fonnteOk = true;
        $p = $this->payment('dp', 60000);

        $this->notify($p->midtrans_order_id, 'settlement', '60000.00')->assertOk();

        $toCustomer = collect(Http::recorded())->filter(fn ($pair) => ($pair[0]['target'] ?? null) === '6281234567890');
        $this->assertCount(1, $toCustomer);
        $this->assertNotNull($this->booking->fresh()->customer_wa_sent_at);
    }
}
