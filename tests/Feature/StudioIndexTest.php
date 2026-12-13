<?php

namespace Tests\Feature;

use App\Models\Package;
use App\Models\PackagePhoto;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudioIndexTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_includes_package_count_min_price_and_cover_photos(): void
    {
        $tenant = Tenant::create(['name' => 'Studio A', 'slug' => 'studio-a', 'email' => 'a@a.test']);

        $cheap = Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Murah', 'category' => 'self-photo',
            'price' => 150000, 'down_payment_min' => 45000, 'duration_minutes' => 30, 'max_persons' => 2, 'is_active' => true,
        ]);
        Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Mahal', 'category' => 'graduation',
            'price' => 400000, 'down_payment_min' => 120000, 'duration_minutes' => 60, 'max_persons' => 5, 'is_active' => true,
        ]);
        Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Nonaktif', 'category' => 'graduation',
            'price' => 10000, 'down_payment_min' => 3000, 'duration_minutes' => 30, 'max_persons' => 1, 'is_active' => false,
        ]);
        foreach (['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'] as $i => $file) {
            PackagePhoto::withoutGlobalScopes()->create([
                'tenant_id' => $tenant->id, 'package_id' => $cheap->id, 'photo_url' => "packages/{$cheap->id}/{$file}", 'sort_order' => $i,
            ]);
        }

        $studio = $this->getJson('/api/studios')->assertOk()->json('data.studios.0');

        $this->assertSame(2, $studio['packages_count']);
        $this->assertEquals(150000, $studio['min_price']);
        $this->assertCount(3, $studio['cover_photos']);
        $this->assertStringEndsWith("packages/{$cheap->id}/a.jpg", $studio['cover_photos'][0]);
    }
}
