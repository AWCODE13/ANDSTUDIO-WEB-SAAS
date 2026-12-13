<?php

/*
 * Kata sandi akun awal yang dibuat seeder (superadmin platform & admin Kaviagraduation).
 * Wajib diisi lewat env di produksi; jangan tulis kata sandi di kode.
 * Di produksi tanpa nilai ini, seeder memakai kata sandi acak (pakai "Lupa kata sandi" untuk masuk).
 */
return [
    'superadmin_password'   => env('SEED_SUPERADMIN_PASSWORD', ''),
    'tenant_admin_password' => env('SEED_TENANT_ADMIN_PASSWORD', ''),
];
