<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingSlot;
use App\Models\Package;
use App\Models\Tenant;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Jam yang sudah lewat (WIB) tidak boleh ditawarkan atau dipesan. */
class PastSlotTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private Package $package;

    protected function setUp(): void
    {
        parent::setUp();
        // 21 Des 2026 pukul 06.30 WIB = 20 Des 23.30 UTC
        Carbon::setTestNow(Carbon::parse('2026-12-21 06:30', 'Asia/Jakarta'));

        $this->tenant = Tenant::create(['name' => 'Studio P', 'slug' => 'studio-p', 'email' => 'p@p.test']);
        $this->package = $this->makePackage('Paket A');
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function makePackage(string $name): Package
    {
        return Package::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'name' => $name, 'category' => 'self-photo',
            'price' => 200000, 'down_payment_min' => 60000, 'duration_minutes' => 60, 'max_persons' => 2, 'is_active' => true,
        ]);
    }

    private function slot(string $date, string $start, ?Package $package = null): BookingSlot
    {
        return BookingSlot::withoutGlobalScopes()->create([
            'tenant_id' => $this->tenant->id, 'package_id' => ($package ?? $this->package)->id,
            'date' => $date, 'start_time' => $start.':00', 'end_time' => Carbon::parse($start)->addHour()->format('H:i:s'),
            'status' => 'available',
        ]);
    }

    private function book(BookingSlot $slot)
    {
        return $this->postJson("/api/studio/studio-p/package/{$this->package->id}/book", [
            'booking_slot_id' => $slot->id, 'customer_name' => 'Rina', 'customer_email' => 'rina@contoh.com',
            'customer_phone' => '081234567890', 'payment_option' => 'dp',
        ]);
    }

    public function test_halaman_paket_hanya_menawarkan_jam_yang_belum_lewat(): void
    {
        $this->slot('2026-12-20', '20:00'); // kemarin (WIB)
        $this->slot('2026-12-21', '06:00'); // hari ini, sudah lewat
        $this->slot('2026-12-21', '09:00'); // hari ini, belum
        $this->slot('2026-12-22', '09:00'); // besok

        $slots = $this->getJson("/api/studio/studio-p/package/{$this->package->id}")
            ->assertOk()->json('data.availableSlots');

        $offered = [];
        foreach ($slots as $date => $list) {
            foreach ($list as $s) {
                $offered[] = substr($date, 0, 10).' '.substr($s['start_time'], 0, 5);
            }
        }
        $this->assertSame(['2026-12-21 09:00', '2026-12-22 09:00'], $offered);
    }

    public function test_pesan_jam_yang_sudah_lewat_ditolak(): void
    {
        $this->book($this->slot('2026-12-21', '06:00'))->assertStatus(409);
        $this->assertSame(0, Booking::withoutGlobalScopes()->count());
    }

    public function test_pesan_slot_paket_lain_ditolak(): void
    {
        $other = $this->slot('2026-12-22', '09:00', $this->makePackage('Paket B'));

        $this->book($other)->assertNotFound();
        $this->assertSame(0, Booking::withoutGlobalScopes()->count());
    }
}
