<?php

namespace Tests\Feature;

use App\Models\BookingSlot;
use App\Models\Package;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class BookingSlotConflictTest extends TestCase
{
    use RefreshDatabase;

    public function test_taken_slot_returns_409_with_slot_taken_code(): void
    {
        Http::fake();
        $tenant = Tenant::create(['name' => 'Studio K', 'slug' => 'studio-k', 'email' => 'k@k.test']);
        $package = Package::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'name' => 'Paket', 'category' => 'self-photo',
            'price' => 100000, 'down_payment_min' => 30000, 'duration_minutes' => 30, 'max_persons' => 2, 'is_active' => true,
        ]);
        $slot = BookingSlot::withoutGlobalScopes()->create([
            'tenant_id' => $tenant->id, 'package_id' => $package->id, 'date' => now()->addDays(2)->toDateString(),
            'start_time' => '10:00', 'end_time' => '10:30', 'status' => 'reserved',
        ]);

        $this->postJson("/api/studio/studio-k/package/{$package->id}/book", [
            'booking_slot_id' => $slot->id, 'customer_name' => 'Budi', 'customer_email' => 'budi@x.test',
            'customer_phone' => '081200000000', 'payment_option' => 'dp',
        ])->assertStatus(409)->assertJson(['code' => 'slot_taken']);
    }
}
