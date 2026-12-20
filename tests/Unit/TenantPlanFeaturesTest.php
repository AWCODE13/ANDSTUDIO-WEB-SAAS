<?php

namespace Tests\Unit;

use App\Models\Tenant;
use PHPUnit\Framework\TestCase;

class TenantPlanFeaturesTest extends TestCase
{
    public function test_plan_features_hanya_fitur_yang_ada(): void
    {
        $this->assertSame(
            [
                ['label' => 'Jumlah paket foto', 'free' => '3 paket', 'pro' => 'Tanpa batas'],
                ['label' => 'Booking per bulan', 'free' => '50 booking', 'pro' => 'Tanpa batas'],
                ['label' => 'Akun staf', 'free' => '1 akun (pemilik)', 'pro' => 'Tanpa batas'],
                ['label' => 'Kirim link foto via WA', 'free' => true, 'pro' => true],
                ['label' => 'Laporan keuangan', 'free' => true, 'pro' => true],
            ],
            Tenant::planFeatures('pro')
        );
    }
}
