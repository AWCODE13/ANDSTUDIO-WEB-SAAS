<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Foto paket yang diunggah sebelum kolom tenant_id ada masih bernilai NULL,
 * sehingga tidak terlihat (dan tidak bisa dihapus/diurutkan) di dashboard studio.
 * Isi dari tenant pemilik paketnya. Aman dijalankan ulang.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('package_photos')
            ->whereNull('tenant_id')
            ->update([
                'tenant_id' => DB::raw('(select packages.tenant_id from packages where packages.id = package_photos.package_id)'),
            ]);
    }

    public function down(): void
    {
        // Tidak dibalik: tenant_id yang benar tidak perlu dikosongkan lagi.
    }
};
