<?php

namespace Tests\Unit;

use App\Models\Tenant;
use PHPUnit\Framework\TestCase;

class TenantPlanFeaturesTest extends TestCase
{
    public function test_plan_features_hanya_fitur_yang_ada(): void
    {
        $labels = array_column(Tenant::planFeatures('pro'), 'label');

        $this->assertSame(
            ['Jumlah paket foto', 'Booking per bulan', 'Kirim link foto via WA', 'Laporan keuangan'],
            $labels
        );
    }
}
