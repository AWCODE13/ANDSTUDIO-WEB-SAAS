<?php

namespace App\Http\Controllers\TenantAdmin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

/**
 * Pemilik studio mengelola akun staf. Staf bisa: pesanan, jadwal, pelanggan, ulasan, paket & foto.
 * Tidak bisa: keuangan, penarikan dana, rekening, langganan, profil studio, kelola staf.
 */
class StaffController extends Controller
{
    public function index(Request $request)
    {
        $tenant = $request->user()->tenant;
        $staff = User::where('tenant_id', $tenant->id)->where('role', 'staff')->orderBy('name')->get();

        return view('tenant.staff.index', [
            'staff'    => $staff,
            'canAdd'   => $this->canAddStaff($tenant),
        ]);
    }

    public function store(Request $request)
    {
        $tenant = $request->user()->tenant;

        if (! $this->canAddStaff($tenant)) {
            return back()->withErrors(['staff' => 'Plan Free hanya untuk 1 akun (pemilik). Upgrade ke Pro untuk menambah staf.'])->withInput();
        }

        $data = $request->validate([
            'name'     => 'required|string|max:100',
            'email'    => 'required|email|max:150|unique:users,email',
            'phone'    => 'nullable|string|max:20',
            'password' => ['required', 'confirmed', Password::min(8)],
        ], [
            'email.unique' => 'Email ini sudah dipakai akun lain.',
        ]);

        User::create([
            'tenant_id' => $tenant->id,
            'name'      => $data['name'],
            'email'     => $data['email'],
            'phone'     => $data['phone'] ?? null,
            'password'  => Hash::make($data['password']),
            'role'      => 'staff',
        ]);

        return redirect()->route('tenant.staff.index')->with('success', "Akun staf {$data['name']} dibuat. Berikan email dan kata sandinya ke staf tersebut.");
    }

    public function destroy(Request $request, int $id)
    {
        $staff = User::where('tenant_id', $request->user()->tenant_id)
            ->where('role', 'staff')
            ->findOrFail($id);

        $name = $staff->name;
        $staff->delete();

        return redirect()->route('tenant.staff.index')->with('success', "Akun staf {$name} dihapus.");
    }

    /** Plan Free: max_staff = total akun (termasuk pemilik). Pro/trial/partner: tanpa batas. */
    private function canAddStaff($tenant): bool
    {
        $max = $tenant->quota()['max_staff'] ?? null;

        return $max === null || User::where('tenant_id', $tenant->id)->count() < $max;
    }
}
