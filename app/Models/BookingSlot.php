<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo; // Tambahkan import ini

class BookingSlot extends Model
{
    use BelongsToTenant;

    protected $guarded = ['id'];

    // Relasi ke tabel bookings (sudah ada sebelumnya)
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    // TAMBAHKAN INI: Relasi ke tabel packages
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    /** Waktu mulai sesi dalam WIB (jam studio). */
    public function startsAt(): Carbon
    {
        $date = $this->date instanceof \DateTimeInterface ? $this->date->format('Y-m-d') : substr((string) $this->date, 0, 10);

        return Carbon::parse($date.' '.substr((string) $this->start_time, 0, 8), 'Asia/Jakarta');
    }

    /** Jam sesi sudah lewat, jadi tidak bisa dipesan lagi. */
    public function hasStarted(): bool
    {
        return $this->startsAt()->lte(now('Asia/Jakarta'));
    }
}