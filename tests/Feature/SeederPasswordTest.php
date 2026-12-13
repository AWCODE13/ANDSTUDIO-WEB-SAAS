<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\TenantSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SeederPasswordTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_accounts_use_password_from_config(): void
    {
        config()->set('seeding.superadmin_password', 'rahasia-superadmin-123');
        config()->set('seeding.tenant_admin_password', 'rahasia-studio-123');

        $this->seed(TenantSeeder::class);

        $this->assertTrue(Hash::check('rahasia-superadmin-123', User::where('role', 'superadmin')->first()->password));
        $this->assertTrue(Hash::check('rahasia-studio-123', User::where('role', 'tenant_admin')->first()->password));
    }

    public function test_without_configured_password_outside_local_a_random_one_is_used(): void
    {
        config()->set('seeding.superadmin_password', '');
        config()->set('seeding.tenant_admin_password', '');

        $this->seed(TenantSeeder::class);

        $admin = User::where('role', 'superadmin')->first();
        $this->assertNotNull($admin);
        $this->assertFalse(Hash::check('password', $admin->password));
        $this->assertFalse(Hash::check('', $admin->password));
    }
}
