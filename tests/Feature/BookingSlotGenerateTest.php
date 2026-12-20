<?php

namespace Tests\Feature;

use App\Models\BookingSlot;
use App\Models\Package;
use App\Models\Tenant;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingSlotGenerateTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private Package $package;

    protected function setUp(): void
    {
        parent::setUp();
        // 20 Des 2026 pukul 18.45 WIB (11.45 UTC)
        Carbon::setTestNow(Carbon::parse('2026-12-20 18:45', 'Asia/Jakarta'));

        $tenant = Tenant::create(['name' => 'Studio G', 'slug' => 'studio-g', 'email' => 'g@g.test']);
        $this->owner = User::create([
            'name' => 'Owner', 'email' => 'owner@g.test', 'password' => bcrypt('password'), 'tenant_id' => $tenant->id,
        ]);
        $this->package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Paket', 'category' => 'self-photo',
            'price' => 200000, 'down_payment_min' => 60000, 'duration_minutes' => 60, 'max_persons' => 2, 'is_active' => true,
        ]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function generate(string $start = '2026-12-20', string $end = '2026-12-20')
    {
        return $this->actingAs($this->owner)
            ->from('/app/booking-slots?month=2027-01')
            ->post('/app/booking-slots/generate', [
                'package_id' => (string) $this->package->id,
                'start_date' => $start, 'end_date' => $end,
                'start_time' => '09:00', 'end_time' => '21:00', 'interval' => 60,
            ]);
    }

    public function test_jam_yang_sudah_lewat_hari_ini_tidak_dibuat(): void
    {
        $this->generate();

        $times = BookingSlot::withoutGlobalScopes()->orderBy('start_time')->pluck('start_time')
            ->map(fn ($t) => substr((string) $t, 0, 5))->all();
        $this->assertSame(['19:00', '20:00'], $times);
    }

    public function test_hari_berikutnya_dibuat_penuh(): void
    {
        $this->generate('2026-12-21', '2026-12-21');

        $this->assertSame(12, BookingSlot::withoutGlobalScopes()->count());
    }

    public function test_setelah_generate_daftar_menampilkan_bulan_tanggal_mulai(): void
    {
        $this->generate()->assertRedirect(route('tenant.booking-slots.index', ['month' => '2026-12']));
    }

    public function test_generate_ulang_memberi_tahu_jadwal_sudah_ada(): void
    {
        $this->generate('2026-12-21', '2026-12-21');
        $this->generate('2026-12-21', '2026-12-21')->assertSessionHas('success', function (string $msg) {
            return str_contains($msg, 'Tidak ada slot baru') && str_contains($msg, '12 slot sudah ada');
        });
        $this->assertSame(12, BookingSlot::withoutGlobalScopes()->count());
    }
}
