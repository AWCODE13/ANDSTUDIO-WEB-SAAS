<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            TenantSeeder::class,
        ]);

        // Studio demo hanya untuk lokal; jangan ikut ke produksi.
        if (app()->environment('local')) {
            $this->call(DemoStudioSeeder::class);
        }
    }
}