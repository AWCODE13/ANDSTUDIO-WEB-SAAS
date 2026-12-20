<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Package;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Pelanggan menyalin kode dari pesan WhatsApp ("*#FS-ABCD-141226*") atau
 * menulis nomor WA dengan format berbeda dari yang tersimpan.
 */
class OrderLookupFormatTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $tenant = Tenant::create(['name' => 'Studio L', 'slug' => 'studio-l', 'email' => 'l@l.test']);
        $package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Paket', 'category' => 'self-photo',
            'price' => 200000, 'down_payment_min' => 60000, 'duration_minutes' => 60, 'max_persons' => 2, 'is_active' => true,
        ]);
        Booking::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'package_id' => $package->id,
            'booking_code' => 'FS-ABCD-141226', 'customer_name' => 'Rina', 'customer_email' => 'rina@x.test',
            'customer_phone' => '0812 3456 7890',
            'booking_date' => '2026-12-16', 'start_time' => '10:00', 'end_time' => '11:00',
            'total_amount' => 200000, 'total_price' => 200000, 'paid_amount' => 0,
            'payment_status' => 'unpaid', 'booking_status' => 'pending',
        ]);
    }

    private function lookup(string $q)
    {
        return $this->getJson('/api/pesanan?query='.rawurlencode($q));
    }

    #[DataProvider('codeVariants')]
    public function test_kode_dari_whatsapp_atau_admin_tetap_ketemu(string $q): void
    {
        $this->lookup($q)->assertOk()->assertJsonPath('data.orders.0.booking_code', 'FS-ABCD-141226');
    }

    public static function codeVariants(): array
    {
        return [
            'polos' => ['FS-ABCD-141226'],
            'pakai pagar' => ['#FS-ABCD-141226'],
            'tebal WhatsApp' => ['*#FS-ABCD-141226*'],
            'huruf kecil + spasi' => ['  fs-abcd-141226 '],
        ];
    }

    #[DataProvider('phoneVariants')]
    public function test_nomor_wa_beda_format_tetap_ketemu(string $q): void
    {
        $this->lookup($q)->assertOk()->assertJsonPath('data.orders.0.booking_code', 'FS-ABCD-141226');
    }

    public static function phoneVariants(): array
    {
        return [
            'sama persis' => ['0812 3456 7890'],
            'tanpa spasi' => ['081234567890'],
            'pakai 62' => ['6281234567890'],
            'pakai +62 dan strip' => ['+62 812-3456-7890'],
        ];
    }

    public function test_kode_lain_tetap_tidak_ketemu(): void
    {
        $this->lookup('#FS-ZZZZ-141226')->assertNotFound();
        $this->lookup('0812345')->assertNotFound();
    }

    public function test_admin_cari_pelanggan_pakai_kode_pesanan(): void
    {
        $owner = User::create([
            'name' => 'Owner', 'email' => 'owner@l.test', 'password' => bcrypt('password'),
            'tenant_id' => Tenant::where('slug', 'studio-l')->value('id'),
        ]);

        $this->actingAs($owner)->get('/app/pelanggan?q='.rawurlencode('#FS-ABCD-141226'))
            ->assertOk()
            ->assertSee('Rina');
    }
}
