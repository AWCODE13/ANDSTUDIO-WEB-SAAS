<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingSlot;
use App\Models\Package;
use App\Models\Tenant;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class RescheduleTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private Package $package;
    private BookingSlot $old;
    private BookingSlot $new;
    private Booking $booking;

    protected function setUp(): void
    {
        parent::setUp();
        Http::fake(['api.fonnte.com/*' => Http::response(['status' => true])]);
        Carbon::setTestNow(Carbon::parse('2026-12-13 10:00', 'Asia/Jakarta'));

        $this->tenant = Tenant::create(['name' => 'Studio S', 'slug' => 'studio-s', 'email' => 's@s.test']);
        $this->package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'name' => 'Paket', 'category' => 'self-photo',
            'price' => 200000, 'down_payment_min' => 60000, 'duration_minutes' => 60, 'max_persons' => 2, 'is_active' => true,
        ]);
        $this->old = $this->slot('2026-12-16', '10:00', 'reserved');
        $this->new = $this->slot('2026-12-18', '14:00', 'available');
        $this->booking = Booking::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'package_id' => $this->package->id, 'booking_slot_id' => $this->old->id,
            'booking_code' => 'FS-RS01', 'customer_name' => 'Dina', 'customer_email' => 'dina@x.test', 'customer_phone' => '081298765432',
            'booking_date' => '2026-12-16', 'start_time' => '10:00', 'end_time' => '11:00',
            'total_amount' => 200000, 'total_price' => 200000, 'paid_amount' => 60000,
            'payment_status' => 'partially_paid', 'booking_status' => 'confirmed', 'reminder_sent_at' => now(),
        ]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function slot(string $date, string $start, string $status, ?int $packageId = null): BookingSlot
    {
        return BookingSlot::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'package_id' => $packageId ?? $this->package->id, 'date' => $date,
            'start_time' => $start, 'end_time' => Carbon::parse($start)->addHour()->format('H:i'), 'status' => $status,
        ]);
    }

    private function move(int $slotId, string $last4 = '5432')
    {
        return $this->postJson('/api/pesanan/FS-RS01/reschedule', ['booking_slot_id' => $slotId, 'phone_last4' => $last4]);
    }

    public function test_moves_booking_frees_old_slot_and_reserves_new_one(): void
    {
        $this->move($this->new->id)->assertOk()->assertJsonPath('data.booking_date', '2026-12-18');

        $b = $this->booking->fresh();
        $this->assertSame($this->new->id, $b->booking_slot_id);
        $this->assertSame('2026-12-18', $b->booking_date->format('Y-m-d'));
        $this->assertSame('14:00', substr($b->start_time, 0, 5));
        $this->assertSame(1, (int) $b->reschedule_count);
        $this->assertNull($b->reminder_sent_at, 'pengingat dikirim ulang untuk jadwal baru');
        $this->assertSame('available', $this->old->fresh()->status);
        $this->assertSame('reserved', $this->new->fresh()->status);
    }

    public function test_only_once(): void
    {
        $this->move($this->new->id)->assertOk();
        $third = $this->slot('2026-12-19', '09:00', 'available');

        $this->move($third->id)->assertStatus(422)->assertJson(['code' => 'reschedule_used']);
    }

    public function test_not_allowed_less_than_24_hours_before_session(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-15 10:30', 'Asia/Jakarta'));

        $this->move($this->new->id)->assertStatus(422)->assertJson(['code' => 'too_late']);
        $this->assertSame($this->old->id, $this->booking->fresh()->booking_slot_id);
    }

    public function test_wrong_phone_digits_are_rejected(): void
    {
        $this->move($this->new->id, '0000')->assertStatus(403);
        $this->assertSame('reserved', $this->old->fresh()->status);
    }

    public function test_unpaid_or_canceled_booking_cannot_reschedule(): void
    {
        $this->booking->update(['payment_status' => 'unpaid', 'paid_amount' => 0, 'booking_status' => 'pending']);
        $this->move($this->new->id)->assertStatus(422)->assertJson(['code' => 'not_allowed']);

        $this->booking->update(['payment_status' => 'paid', 'booking_status' => 'canceled']);
        $this->move($this->new->id)->assertStatus(422)->assertJson(['code' => 'not_allowed']);
    }

    public function test_taken_or_other_package_slot_is_rejected(): void
    {
        $taken = $this->slot('2026-12-18', '16:00', 'reserved');
        $this->move($taken->id)->assertStatus(409)->assertJson(['code' => 'slot_taken']);

        $otherPackage = Package::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'name' => 'Lain', 'category' => 'self-photo',
            'price' => 100000, 'down_payment_min' => 30000, 'duration_minutes' => 30, 'max_persons' => 1, 'is_active' => true,
        ]);
        $foreign = $this->slot('2026-12-18', '17:00', 'available', $otherPackage->id);
        $this->move($foreign->id)->assertStatus(422);

        $past = $this->slot('2026-12-12', '10:00', 'available');
        $this->move($past->id)->assertStatus(422);
    }

    public function test_order_detail_exposes_reschedule_state_and_slot_list(): void
    {
        $this->getJson('/api/pesanan/FS-RS01')->assertOk()
            ->assertJsonPath('data.can_reschedule', true)
            ->assertJsonPath('data.reschedule_deadline', '2026-12-15T10:00:00+07:00');

        $slots = $this->getJson('/api/pesanan/FS-RS01/jadwal')->assertOk()->json('data.slots');
        $this->assertArrayHasKey('2026-12-18', $slots);
        $this->assertSame($this->new->id, $slots['2026-12-18'][0]['id']);
        $this->assertArrayNotHasKey('2026-12-16', $slots, 'slot lama yang terpakai tidak ikut');
    }

    public function test_order_page_does_not_reveal_verification_digits(): void
    {
        $booking = $this->booking;
        $phone = $this->getJson("/api/pesanan/{$booking->booking_code}")->assertOk()->json('data.customer_phone');
        $this->assertStringNotContainsString(substr(preg_replace('/\D/', '', $booking->customer_phone), -4, 2), substr($phone, -4));
        $this->assertStringEndsWith('****', $phone);
    }
}
