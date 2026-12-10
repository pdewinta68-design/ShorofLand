# Shorofland — Plaza Belajar, Daily Streak, Kalender, dan Dashboard Guru

Paket ini melanjutkan proyek Shorofland yang tersedia di percakapan sebelumnya. Halaman portal, Plaza Belajar, Avatar Studio, aset, dan delapan permainan lama tetap dipertahankan. Pembaruan ini menambahkan lapisan Supabase untuk autentikasi akun, progres cloud, Daily Streak, kalender tahunan, pengaturan notifikasi, Web Push, pengingat harian, dan dashboard guru.

## Fitur yang ditambahkan

### Daily Streak siswa
- Streak hanya bertambah setelah siswa mengirim/menyelesaikan minimal satu soal, bukan karena login.
- Aktivitas dihitung menurut tanggal `Asia/Jakarta`; satu hari hanya memberi satu kenaikan streak dan satu hadiah harian.
- Jawaban benar maupun salah tetap dihitung sebagai aktivitas mengerjakan soal. Nilai/akurasi tetap dihitung terpisah.
- Ikon api tampil pada bar profil, halaman streak, dan pintasan di Arena.
- Pesan motivasi menyebut nama akun siswa.
- Kalender tahunan Januari–Desember dengan tanda aktivitas per tanggal, detail permainan, jumlah soal, dan jawaban benar.
- Rekap harian, 7 hari, bulanan, dan tahunan.
- Rekor streak terpanjang dan penghargaan 3, 7, 14, 30, 100, dan 365 hari.
- Hadiah harian +5 koin dan +1 bintang; bonus milestone menggunakan tabel penghargaan di database.

### Email dan Web Push
- Email aktivitas dikirim sekali pada soal pertama yang diselesaikan setiap hari agar tidak membanjiri inbox.
- Pengingat siswa yang belum aktif dijadwalkan pada pukul 17.00 WIB.
- Web Push dapat diaktifkan/dinonaktifkan pada Pengaturan. Setiap perangkat/browser perlu memberikan izin sendiri.
- Laporan email harian guru merangkum siswa yang aktif dan belum aktif pada kelas yang dikelola.
- Email memakai Resend; Web Push memakai VAPID dan Service Worker.

### Dashboard guru
- Guru hanya melihat kelas yang dibuatnya dan siswa yang bergabung dengan kode kelasnya.
- Filter kelas, nama siswa, permainan, dan periode.
- Memantau login terakhir, tanggal aktivitas terakhir, streak saat ini/terpanjang, XP, level, skor, nilai, serta akurasi.
- Rekap akurasi per siswa dan per permainan.
- Grafik aktivitas harian, mingguan, dan bulanan.
- Kalender aktivitas per siswa.
- Guru dapat membuat kelas dan membagikan kode bergabung.

### Hak akses dan keamanan
- Login online menggunakan Supabase Auth.
- Role `siswa` dibuat otomatis saat registrasi. Role `guru` harus disetujui administrator; pengguna tidak dapat menaikkan role sendiri.
- Row Level Security (RLS) membatasi siswa pada data miliknya sendiri.
- Guru hanya dapat membaca siswa yang menjadi anggota kelas miliknya.
- Perubahan progres dilakukan melalui RPC yang dibatasi, bukan update bebas ke tabel progres.
- Service role key, Resend API key, VAPID private key, dan cron secret hanya berada pada Supabase Edge Function secrets/Vault; jangan pernah memasukkannya ke file frontend.

## Struktur tambahan penting

- `supabase-config.js` — konfigurasi publik browser (URL, anon key, VAPID public key).
- `supabase/migrations/20261210_shorofland_daily_streak.sql` — tabel, RPC, trigger, indeks, dan RLS.
- `supabase/functions/shorof-notify-activity/` — email/push setelah aktivitas harian.
- `supabase/functions/shorof-send-reminders/` — pengingat siswa dan digest guru.
- `supabase/cron/daily-reminders.sql` — contoh jadwal harian pukul 17.00 WIB.
- `service-worker.js` dan `manifest.webmanifest` — Web Push/PWA.
- `supabase-client.js` — client auth, sinkronisasi, kalender, dashboard, dan pengaturan push.
- `cloud-dashboard.css` — tampilan kalender dan dashboard.

## Setup Supabase sebelum fitur cloud diaktifkan

> ZIP ini sengaja tidak berisi kredensial akun Supabase. Isi konfigurasi proyek milik Anda sendiri. Jika `supabase-config.js` masih kosong, situs tetap dapat dibuka dalam mode pratinjau lokal, tetapi login lintas perangkat, kalender cloud, dashboard guru online, email, dan push belum aktif.

### 1. Jalankan migrasi database

1. Buka Supabase Dashboard → SQL Editor.
2. Buka file `supabase/migrations/20261210_shorofland_daily_streak.sql`.
3. Jalankan seluruh SQL satu kali pada proyek Supabase yang dipakai Shorofland.
4. Migrasi menggunakan tabel berawalan `shorof_`; tabel aplikasi lain tidak dihapus atau diubah.

### 2. Isi konfigurasi browser

Edit `supabase-config.js`:

```js
window.SHOROF_SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT-REF.supabase.co',
  anonKey: 'YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY',
  vapidPublicKey: 'YOUR_VAPID_PUBLIC_KEY',
  timezone: 'Asia/Jakarta'
};
```

Hanya URL, anon/publishable key, dan VAPID public key yang boleh berada di browser. RLS wajib aktif (sudah disiapkan dalam migrasi).

### 3. Atur akun guru

1. Buat akun guru melalui Supabase Authentication → Users (atau biarkan guru mendaftar sebagai siswa terlebih dahulu).
2. Setelah profil terbentuk, jalankan SQL berikut dari SQL Editor sebagai administrator, ganti alamat emailnya:

```sql
update public.shorof_profiles
set role = 'guru'
where lower(email) = lower('guru@sekolah.sch.id');
```

3. Guru masuk dengan email/password yang sama dan memilih peran **Guru** pada halaman login.
4. Guru membuat kelas dari beranda/dashboard, lalu membagikan kode kelas kepada siswa.
5. Siswa masuk dengan akunnya dan mengisi kode kelas pada beranda untuk bergabung.

Role guru tidak dapat dipilih melalui pendaftaran siswa dan tidak dapat diubah sendiri oleh pengguna.

### 4. Konfigurasikan email Resend

1. Buat/siapkan akun Resend dan verifikasi domain pengirim.
2. Tentukan alamat pengirim, misalnya `Shorofland <belajar@domain-anda.id>`.
3. Simpan secret hanya di Supabase Edge Functions:

```bash
supabase secrets set RESEND_API_KEY="re_..." MAIL_FROM="Shorofland <belajar@domain-anda.id>" APP_URL="https://shorofland.vercel.app"
```

### 5. Konfigurasikan Web Push

1. Buat VAPID key pair, misalnya menggunakan:

```bash
npx web-push generate-vapid-keys
```

2. Masukkan **public key** ke `supabase-config.js`.
3. Simpan private key dan detail VAPID di Supabase, bukan di browser:

```bash
supabase secrets set VAPID_PUBLIC_KEY="..." VAPID_PRIVATE_KEY="..." VAPID_SUBJECT="mailto:admin@domain-anda.id"
```

4. Pastikan situs dibuka melalui HTTPS. Siswa mengaktifkan Web Push dari Pengaturan dan menyetujui izin browser pada setiap perangkat.
5. Pada iOS/iPadOS, Web Push umumnya membutuhkan aplikasi web ditambahkan ke Layar Utama.

### 6. Deploy Edge Functions

Dari root proyek yang sudah dihubungkan ke Supabase CLI:

```bash
supabase login
supabase link --project-ref YOUR-PROJECT-REF
supabase functions deploy shorof-notify-activity
supabase functions deploy shorof-send-reminders
```

Tambahkan secret cron khusus (gunakan string acak yang panjang):

```bash
supabase secrets set SHOROF_CRON_SECRET="GANTI_DENGAN_SECRET_ACAK_PANJANG"
```

`SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` biasanya tersedia otomatis di Edge Functions Supabase. Jika project Anda tidak menyediakannya, atur melalui Supabase secrets. Jangan masukkan service role key ke `supabase-config.js`.

### 7. Jadwalkan pengingat pukul 17.00 WIB

1. Pastikan ekstensi `pg_cron`, `pg_net`, dan Vault tersedia pada proyek Supabase.
2. Buka `supabase/cron/daily-reminders.sql`.
3. Ganti `YOUR-PROJECT-REF` dan `REPLACE-WITH-A-LONG-RANDOM-CRON-SECRET` dengan nilai proyek Anda. Secret di Vault harus sama dengan `SHOROF_CRON_SECRET` pada Edge Functions.
4. Jalankan SQL satu kali. Jadwal menggunakan `0 10 * * *` UTC, setara dengan 17.00 Asia/Jakarta.
5. Jika ekstensi/akses Vault tidak tersedia, buat scheduled invocation melalui fasilitas scheduler yang tersedia di proyek Anda dengan header `x-shorof-cron-secret`.

## Uji fungsi setelah konfigurasi

1. Daftarkan akun siswa dengan email dan password, lalu konfirmasi email jika Supabase meminta konfirmasi.
2. Masuk dan selesaikan satu soal di salah satu game. Pastikan streak menjadi 1 dan aktivitas muncul di kalender.
3. Selesaikan soal kedua pada hari yang sama. Pastikan streak tidak bertambah dua kali dan bonus harian tidak diberikan dua kali.
4. Aktifkan Email aktivitas dan Web Push pada Pengaturan. Selesaikan soal pertama hari berikutnya untuk menguji notifikasi harian.
5. Uji Edge Function `shorof-send-reminders` secara manual dengan `x-shorof-cron-secret` setelah memastikan ada siswa tanpa aktivitas hari ini.
6. Buat akun guru, ubah role melalui SQL administrator, login sebagai guru, buat kelas, dan salin kode kelas.
7. Login sebagai siswa dan gabung kelas. Kembali ke akun guru dan periksa dashboard, filter, grafik, tabel per-game, dan kalender siswa.
8. Login siswa lain dan pastikan dashboard guru/siswa tidak dapat membuka data kelas yang bukan haknya.

## Build dan deploy Vercel

- Portal dan game berupa HTML/CSS/JavaScript statis; tidak membutuhkan `npm install` atau build command.
- Unggah seluruh isi ZIP ke root repository GitHub yang berisi `index.html`.
- Pada Vercel gunakan root directory tersebut dan biarkan build command kosong untuk deployment static.
- Supabase database migration, Edge Functions, secrets, dan cron dijalankan/diatur di Supabase secara terpisah; deployment Vercel tidak otomatis memasang backend Supabase.

## Catatan kompatibilitas dan batasan

- Fitur lama Portal, Plaza, Avatar Studio, aset, dan permainan tidak dihapus oleh pembaruan streak ini.
- Progres lokal yang sudah ada dicoba diimpor satu kali ke akun Supabase baru berdasarkan email yang sama. Hari aktivitas lama dapat dimigrasikan ke kalender sebagai `legacy_import`; riwayat jawaban per soal sebelum Supabase aktif tidak dapat direkonstruksi karena tidak tersimpan sebagai attempt cloud.
- Mode lokal tetap tersedia jika konfigurasi Supabase kosong, tetapi mode lokal tidak menyediakan email, Web Push, dashboard guru lintas perangkat, atau keamanan akun online.
- Email aktivitas dikirim satu kali pada aktivitas pertama setiap hari untuk menghindari spam. Pengingat otomatis dijalankan oleh cron yang perlu diaktifkan sendiri.
- NPC plaza tetap NPC; fitur ini tidak mengklaim adanya multiplayer real-time.
