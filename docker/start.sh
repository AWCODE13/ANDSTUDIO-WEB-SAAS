#!/usr/bin/env bash
set -e

PORT="${PORT:-8080}"
echo "Listen ${PORT}" > /etc/apache2/ports.conf
sed -E -i "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

mkdir -p /var/www/html/storage/framework/sessions \
         /var/www/html/storage/framework/views \
         /var/www/html/storage/framework/cache/data \
         /var/www/html/storage/logs \
         /var/www/html/storage/app/public \
         /var/www/html/bootstrap/cache
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

rm -rf /var/www/html/public/storage
php artisan storage:link

# Wait up to 10 attempts for MySQL to accept connections
attempts=0
until php artisan migrate --force; do
  attempts=$((attempts + 1))
  if [ "$attempts" -ge 10 ]; then
    echo "Database migration failed after ${attempts} attempts."
    exit 1
  fi
  echo "Waiting for database... (${attempts}/10)"
  sleep 2
done

php artisan db:seed --force
php artisan optimize:clear

# Penjadwal Laravel (kedaluwarsa booking tiap menit, langganan harian, pengingat WA H-1).
# Tanpa ini tidak ada tugas terjadwal yang jalan di produksi.
# Dijalankan sebagai www-data agar file log/cache tetap bisa ditulis Apache.
(
  cd /var/www/html
  while true; do
    su -s /bin/sh www-data -c "php artisan schedule:run --no-interaction" || true
    sleep 60
  done
) &

# mod_php hanya jalan dengan mpm_prefork. Kalau image dasar ikut mengaktifkan MPM lain,
# Apache menolak start ("More than one MPM loaded"), jadi pastikan hanya prefork yang aktif.
rm -f /etc/apache2/mods-enabled/mpm_event.* /etc/apache2/mods-enabled/mpm_worker.*
a2enmod mpm_prefork >/dev/null 2>&1 || true

exec apache2-foreground
