<?php

namespace Database\Seeders;

use App\Models\Package;
use App\Models\PackagePhoto;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

/**
 * Data demo untuk halaman publik: dua studio contoh + paket, dan foto paket
 * Kaviagraduation dari album yang sudah diizinkan.
 *
 * Hanya untuk lingkungan lokal/demo. Hapus kedua studio ini sebelum produksi
 * (slug: ruang-senja, lensa-nusantara).
 */
class DemoStudioSeeder extends Seeder
{
    private const STUDIOS = [
        [
            'tenant' => [
                'name'              => 'Ruang Senja Studio',
                'slug'              => 'ruang-senja',
                'email'             => 'halo@ruangsenja.test',
                'address'           => 'Bandung, Jawa Barat',
                'operational_start' => '10:00:00',
                'operational_end'   => '20:00:00',
                'booking_policy'    => 'Bayar sebagian 30% untuk mengunci jadwal.',
            ],
            'admin' => 'admin@ruangsenja.test',
            'packages' => [
                ['Foto Keluarga Klasik', 'family', 'Sesi keluarga 45 menit di studio, latar polos atau taman kecil.', 350000, 45, 6, ['keluarga-1', 'keluarga-2', 'keluarga-3']],
                ['Wisuda Berdua', 'graduation', 'Sesi wisuda untuk dua orang, toga dari klien.', 200000, 30, 2, ['wisuda-1', 'wisuda-3', 'wisuda-5']],
                ['Self Photo Kilat', 'self-photo', 'Sesi self photo 20 menit dengan remote shutter.', 100000, 20, 3, ['wisuda-2', 'keluarga-2']],
            ],
        ],
        [
            'tenant' => [
                'name'              => 'Lensa Nusantara',
                'slug'              => 'lensa-nusantara',
                'email'             => 'halo@lensanusantara.test',
                'address'           => 'Surabaya, Jawa Timur',
                'operational_start' => '09:00:00',
                'operational_end'   => '18:00:00',
                'booking_policy'    => 'Bayar sebagian 30% atau lunas. Pembatalan H-2 tidak dapat dikembalikan.',
            ],
            'admin' => 'admin@lensanusantara.test',
            'packages' => [
                ['Wisuda Keluarga', 'graduation', 'Sesi wisuda bersama keluarga, 60 menit, dua latar.', 400000, 60, 8, ['wisuda-4', 'wisuda-6', 'keluarga-1']],
                ['Pre-Wedding Studio', 'prewedding', 'Sesi pre-wedding 90 menit di studio dengan dua kali ganti busana.', 850000, 90, 2, ['keluarga-3', 'wisuda-2']],
                ['Self Photo Grup', 'self-photo', 'Self photo untuk teman atau saudara, 30 menit.', 180000, 30, 5, ['keluarga-2', 'wisuda-5']],
            ],
        ],
    ];

    public function run(): void
    {
        // Studio demo berisi akun admin dengan sandi bawaan: hanya untuk lingkungan lokal.
        if (! app()->environment('local')) {
            $this->command?->warn('DemoStudioSeeder dilewati: hanya untuk APP_ENV=local.');

            return;
        }

        foreach (self::STUDIOS as $studio) {
            $this->seedStudio($studio);
        }

        $this->attachKaviaPhotos();
    }

    private function seedStudio(array $studio): void
    {
        if (Tenant::where('slug', $studio['tenant']['slug'])->exists()) {
            $this->command?->info("Studio demo {$studio['tenant']['slug']} sudah ada, dilewati.");
            return;
        }

        $tenant = Tenant::create($studio['tenant'] + [
            'subscription_plan'   => 'free',
            'subscription_status' => 'active',
            'is_partner'          => false,
            'trial_ends_at'       => now()->addDays(14),
        ]);

        User::create([
            'tenant_id' => $tenant->id,
            'name'      => "Admin {$tenant->name}",
            'email'     => $studio['admin'],
            'password'  => Hash::make('password123'),
            'role'      => 'tenant_admin',
        ]);

        foreach ($studio['packages'] as [$name, $category, $description, $price, $minutes, $persons, $photos]) {
            $package = Package::withoutGlobalScopes()->create([
                'tenant_id'        => $tenant->id,
                'name'             => $name,
                'category'         => $category,
                'description'      => $description,
                'price'            => $price,
                'down_payment_min' => (int) round($price * 0.3),
                'duration_minutes' => $minutes,
                'max_persons'      => $persons,
                'is_active'        => true,
            ]);

            $this->copyPhotos($package, array_map(fn ($p) => "placeholders/{$p}.jpg", $photos));
        }

        Artisan::call('studio:generate-slots', ['tenant' => $tenant->slug, '--days' => 14]);

        $this->command?->info("Studio demo {$tenant->name} dibuat.");
    }

    /** Foto paket Kaviagraduation dari album (izin dikonfirmasi pemilik, 13 Des 2026). */
    private function attachKaviaPhotos(): void
    {
        $tenant = Tenant::where('slug', 'kaviagraduation')->first();
        if (! $tenant) {
            return;
        }

        $packages = Package::withoutGlobalScopes()->where('tenant_id', $tenant->id)->orderBy('id')->get();
        $offset = 1;
        foreach ($packages as $package) {
            $files = [];
            for ($i = 0; $i < 5; $i++) {
                $files[] = sprintf('album/kavia-%02d.jpg', $offset++);
            }
            if (PackagePhoto::withoutGlobalScopes()->where('package_id', $package->id)->doesntExist()) {
                $this->copyPhotos($package, $files);
            }
        }
    }

    /** Salin foto dari frontend/public ke disk public, sama seperti unggahan dari dashboard. */
    private function copyPhotos(Package $package, array $relativePaths): void
    {
        foreach ($relativePaths as $sort => $relative) {
            $source = base_path("frontend/public/{$relative}");
            if (! is_file($source)) {
                continue;
            }
            $path = "packages/{$package->id}/" . basename($relative);
            Storage::disk('public')->put($path, file_get_contents($source));

            PackagePhoto::withoutGlobalScopes()->create([
                'tenant_id'  => $package->tenant_id,
                'package_id' => $package->id,
                'photo_url'  => $path,
                'sort_order' => $sort,
            ]);
        }
    }
}
