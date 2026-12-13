<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Halaman khusus pemilik studio (keuangan, langganan, rekening, staf, profil studio).
 * Staf yang membuka halaman diarahkan ke daftar reservasi; aksi ubah data ditolak 403.
 */
class OwnerOnly
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->isStaff()) {
            if ($request->isMethod('GET') && ! $request->expectsJson()) {
                return redirect()->route('tenant.bookings.index')
                    ->with('error', 'Halaman ini khusus pemilik studio.');
            }

            abort(403, 'Khusus pemilik studio.');
        }

        return $next($request);
    }
}
