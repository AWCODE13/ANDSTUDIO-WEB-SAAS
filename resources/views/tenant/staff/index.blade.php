@extends('layouts.tenant')

@section('title', 'Staf')
@section('page_title', 'Akun Staf')

@section('content')
    <div class="mb-6">
        <h1 class="text-2xl font-bold text-base-content">Akun Staf</h1>
        <p class="text-base-content/60 text-sm mt-1 max-w-2xl">
            Staf bisa mengelola reservasi, jadwal, pelanggan, ulasan, serta paket dan foto paket.
            Keuangan, penarikan dana, rekening bank, langganan, profil studio, dan pengelolaan staf tetap khusus pemilik.
        </p>
    </div>

    @if (session('success'))
        <div role="status" class="mb-5 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-base-content">{{ session('success') }}</div>
    @endif
    @error('staff')
        <div role="alert" class="mb-5 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-base-content">{{ $message }}</div>
    @enderror

    <div class="grid lg:grid-cols-5 gap-6">
        <section class="lg:col-span-3 bg-base-100 rounded-2xl border border-base-300 p-6" aria-labelledby="staff-list-title">
            <h2 id="staff-list-title" class="text-lg font-bold text-base-content mb-4">Daftar staf</h2>

            @if ($staff->isEmpty())
                <p class="text-sm text-base-content/60">Belum ada staf. Tambahkan lewat formulir di samping.</p>
            @else
                <ul class="divide-y divide-base-300">
                    @foreach ($staff as $member)
                        <li class="flex flex-wrap items-center justify-between gap-3 py-3">
                            <div class="min-w-0">
                                <p class="font-semibold text-base-content">{{ $member->name }}</p>
                                <p class="text-sm text-base-content/60 break-all">{{ $member->email }}@if ($member->phone) · {{ $member->phone }}@endif</p>
                            </div>
                            <form method="POST" action="{{ route('tenant.staff.destroy', $member->id) }}"
                                  onsubmit="return confirm('Hapus akun staf {{ addslashes($member->name) }}? Staf tidak bisa masuk lagi.');">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="min-h-11 px-4 rounded-xl border border-error/40 text-error text-sm font-semibold hover:bg-error/10 transition">
                                    Hapus
                                </button>
                            </form>
                        </li>
                    @endforeach
                </ul>
            @endif
        </section>

        <section class="lg:col-span-2 bg-base-100 rounded-2xl border border-base-300 p-6" aria-labelledby="staff-add-title">
            <h2 id="staff-add-title" class="text-lg font-bold text-base-content mb-1">Tambah staf</h2>

            @if (! $canAdd)
                <p class="text-sm text-base-content/70 mt-2">
                    Plan Free hanya untuk 1 akun (pemilik).
                    <a href="{{ route('tenant.billing.index') }}" class="font-semibold text-primary underline underline-offset-4">Upgrade ke Pro</a>
                    untuk menambah staf.
                </p>
            @else
                <p class="text-sm text-base-content/60 mb-4">Buat akun, lalu berikan email dan kata sandinya ke staf. Staf bisa mengganti kata sandi sendiri di menu Profil.</p>
                <form method="POST" action="{{ route('tenant.staff.store') }}" class="space-y-4">
                    @csrf
                    @foreach ([
                        ['name', 'Nama', 'text', 'name'],
                        ['email', 'Email untuk masuk', 'email', 'email'],
                        ['phone', 'Nomor WhatsApp (opsional)', 'tel', 'tel'],
                        ['password', 'Kata sandi awal (min. 8 karakter)', 'password', 'new-password'],
                        ['password_confirmation', 'Ulangi kata sandi', 'password', 'new-password'],
                    ] as [$field, $label, $type, $auto])
                        <div>
                            <label for="staff-{{ $field }}" class="block text-sm font-medium text-base-content mb-1">{{ $label }}</label>
                            <input id="staff-{{ $field }}" name="{{ $field }}" type="{{ $type }}" autocomplete="{{ $auto }}"
                                   value="{{ str_starts_with($field, 'password') ? '' : old($field) }}"
                                   @if ($field !== 'phone') required @endif
                                   class="w-full min-h-11 rounded-xl border border-base-300 bg-base-100 px-3 text-sm text-base-content focus:outline-none focus:ring-2 focus:ring-primary">
                            @error($field)
                                <p class="mt-1 text-xs text-error">{{ $message }}</p>
                            @enderror
                        </div>
                    @endforeach
                    <button type="submit" class="w-full min-h-11 bg-neutral text-white text-sm font-semibold rounded-xl hover:bg-neutral/90 transition">
                        Buat akun staf
                    </button>
                </form>
            @endif
        </section>
    </div>
@endsection
