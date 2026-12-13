<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StaffAccessTest extends TestCase
{
    use RefreshDatabase;

    private Tenant $tenant;
    private User $owner;
    private User $staff;

    protected function setUp(): void
    {
        parent::setUp();
        $this->tenant = Tenant::create([
            'name' => 'Studio Staf', 'slug' => 'studio-staf', 'email' => 'staf@s.test',
            'subscription_plan' => 'pro', 'subscription_status' => 'active', 'plan_expires_at' => now()->addMonth(),
        ]);
        $this->owner = User::create(['name' => 'Pemilik', 'email' => 'owner@s.test', 'password' => bcrypt('rahasia123'), 'tenant_id' => $this->tenant->id, 'role' => 'tenant_admin']);
        $this->staff = User::create(['name' => 'Staf', 'email' => 'staf1@s.test', 'password' => bcrypt('rahasia123'), 'tenant_id' => $this->tenant->id, 'role' => 'staff']);
    }

    public function test_staff_can_open_operational_pages(): void
    {
        foreach (['/app/bookings', '/app/booking-slots', '/app/packages', '/app/pelanggan', '/app/ulasan', '/app/profile', '/app/settings'] as $url) {
            $this->actingAs($this->staff)->get($url)->assertOk();
        }
    }

    public function test_staff_is_kept_out_of_owner_only_pages(): void
    {
        foreach (['/app/expenses', '/app/billing', '/app/withdrawals', '/app/analytics', '/app/login-activity', '/app/staf'] as $url) {
            $this->actingAs($this->staff)->get($url)->assertRedirect(route('tenant.bookings.index'));
        }
        $this->actingAs($this->staff)->put('/app/settings/bank', ['bank_name' => 'X'])->assertForbidden();
        $this->actingAs($this->staff)->put('/app/profile', ['name' => 'Ganti'])->assertForbidden();
        $this->actingAs($this->staff)->post('/app/withdrawals', ['amount' => 1000])->assertForbidden();
    }

    public function test_staff_lands_on_bookings_instead_of_finance_dashboard(): void
    {
        $this->actingAs($this->staff)->get('/app/dashboard')->assertRedirect(route('tenant.bookings.index'));
        $this->actingAs($this->owner)->get('/app/dashboard')->assertOk();
    }

    public function test_owner_adds_and_removes_staff(): void
    {
        $this->actingAs($this->owner)->post('/app/staf', [
            'name' => 'Rina Kasir', 'email' => 'rina@s.test', 'phone' => '081211112222',
            'password' => 'katasandi123', 'password_confirmation' => 'katasandi123',
        ])->assertRedirect();

        $rina = User::where('email', 'rina@s.test')->first();
        $this->assertSame('staff', $rina->role);
        $this->assertSame($this->tenant->id, $rina->tenant_id);

        $this->actingAs($this->owner)->delete("/app/staf/{$rina->id}")->assertRedirect();
        $this->assertNull(User::find($rina->id));
    }

    public function test_owner_cannot_remove_self_or_other_studios_users(): void
    {
        $other = Tenant::create(['name' => 'Lain', 'slug' => 'lain', 'email' => 'l@l.test']);
        $otherStaff = User::create(['name' => 'X', 'email' => 'x@l.test', 'password' => bcrypt('x12345678'), 'tenant_id' => $other->id, 'role' => 'staff']);

        $this->actingAs($this->owner)->delete("/app/staf/{$otherStaff->id}")->assertNotFound();
        $this->actingAs($this->owner)->delete("/app/staf/{$this->owner->id}")->assertNotFound();
        $this->assertNotNull(User::find($otherStaff->id));
        $this->assertNotNull(User::find($this->owner->id));
    }

    public function test_free_plan_cannot_add_staff(): void
    {
        $this->tenant->update(['subscription_plan' => 'free', 'subscription_status' => 'active', 'trial_ends_at' => null, 'plan_expires_at' => null]);

        $this->actingAs($this->owner)->post('/app/staf', [
            'name' => 'Baru', 'email' => 'baru@s.test', 'phone' => '081233334444',
            'password' => 'katasandi123', 'password_confirmation' => 'katasandi123',
        ])->assertSessionHasErrors('staff');

        $this->assertNull(User::where('email', 'baru@s.test')->first());
    }

    public function test_staff_login_goes_straight_to_bookings_without_error(): void
    {
        $this->post('/login', ['email' => 'staf1@s.test', 'password' => 'rahasia123'])
            ->assertRedirect(route('tenant.bookings.index'));
        $this->get('/login')->assertRedirect(route('tenant.bookings.index'));
    }

    public function test_canceled_studio_does_not_loop_staff_or_owner(): void
    {
        $this->tenant->update(['subscription_plan' => 'free', 'subscription_status' => 'canceled', 'trial_ends_at' => null, 'plan_expires_at' => null]);
        $this->assertTrue($this->tenant->fresh()->isCanceled());

        $this->actingAs($this->owner)->get('/app/billing')->assertOk();
        $this->actingAs($this->owner)->get('/app/bookings')->assertRedirect(route('tenant.billing.index'));

        $this->actingAs($this->staff)->get('/app/bookings')->assertRedirect(route('login'));
        $this->assertGuest();
    }

    public function test_staff_cannot_use_billing_api(): void
    {
        $this->actingAs($this->staff)->getJson('/api/tenant/billing')->assertForbidden();
        $this->actingAs($this->staff)->postJson('/api/tenant/billing/checkout')->assertForbidden();
    }

    public function test_theme_toggle_saves_as_json_without_redirect(): void
    {
        $this->actingAs($this->owner)
            ->putJson('/app/settings', ['theme' => 'light', 'locale' => 'id', 'country' => 'ID'])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertSame('light', $this->owner->fresh()->theme);
    }
}
