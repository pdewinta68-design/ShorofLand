SHOROFLAND — PATCH MODE SISWA SAJA
=================================

Tujuan:
- Halaman awal hanya menyediakan Masuk Siswa dan Daftar Siswa.
- Tidak ada pilihan/login Guru, Dashboard Guru, mode proyektor, kode kelas, atau laporan pemantauan guru.
- Semua pengunjung dapat mendaftar sebagai siswa dan bermain mandiri.
- XP, koin, level, streak, inventori, avatar, dan kalender pribadi tetap tersedia.
- Data kelas lama tidak dihapus, tetapi akses aplikasi ke daftar kelas dan data lintas siswa dinonaktifkan.
- Pengingat email/push tetap bersifat pribadi untuk akun siswa; ringkasan guru dihentikan.

FILE PATCH:
- index.html
- portal.js
- portal.css
- cloud-dashboard.css
- plaza-world.js
- student-data.js
- supabase-client.js
- avatar-renderer.js
- plaza.css
- arena/index.html
- arena/portal-gate.js
- arena/role-home.js
- arena/global-audio.js
- arena/portal-ui.css
- supabase/functions/shorof-send-reminders/index.ts
- supabase/migrations/20261212_shorofland_student_only.sql

PENTING:
1. Jangan mengganti atau mengosongkan supabase-config.js. Pertahankan URL dan anon/publishable key proyek Supabase yang sudah diisi di repository.
2. Unggah/replace file patch sesuai struktur foldernya ke root repository GitHub ShorofLand.
3. Deploy Edge Function shorof-send-reminders yang baru agar laporan guru benar-benar berhenti; pengingat pribadi siswa tetap berjalan.
4. Buka Supabase SQL Editor, jalankan isi migration 20261212_shorofland_student_only.sql satu kali.
5. Tunggu Vercel selesai deploy, lalu buka https://shorofland.vercel.app/ dan tekan Ctrl+F5.

Catatan keamanan:
- Migrasi membuat data profil, progres, streak, kalender, percobaan, dan penghargaan hanya dapat dibaca oleh pemilik akun masing-masing.
- Tabel kelas dan keanggotaan lama tetap disimpan tetapi tidak dapat diakses oleh akun biasa.
- Profil akun lama yang sebelumnya ber-role guru diubah menjadi role siswa; akun Auth dan password tidak dihapus. Setelah migrasi, akun tersebut dapat masuk sebagai siswa.
