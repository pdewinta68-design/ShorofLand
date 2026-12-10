# Panduan ringkas: Supabase, Daily Streak, Notifikasi, dan Dashboard Guru

## Cara kerja streak

- Satu soal yang dikirim dalam tanggal kalender Asia/Jakarta akan menandai hari itu aktif.
- Jawaban benar/salah sama-sama membuktikan siswa menyelesaikan soal; hasilnya tetap dicatat untuk akurasi.
- Soal pertama pada hari itu menambah streak satu kali, +5 koin, +1 bintang, dan membuka hadiah milestone jika tercapai.
- Soal berikutnya pada hari yang sama tetap menambah riwayat jumlah soal, tetapi tidak menambah streak/bonus harian lagi.
- Jika tidak ada aktivitas satu hari penuh, streak aktif menjadi 0; rekor terbaik tidak hilang.

## Pengaturan notifikasi siswa

Di Beranda → Pengaturan:
- **Email aktivitas belajar**: satu email saat misi pertama hari itu selesai.
- **Pengingat harian**: email pengingat jika siswa belum belajar sampai jadwal reminder.
- **Web Push**: notifikasi perangkat/browser. Aktifkan izin di browser; matikan melalui toggle yang sama.

## Pengaturan guru

- Admin membuat akun guru di Supabase Auth lalu mengubah `shorof_profiles.role` menjadi `guru` melalui SQL administrator.
- Guru login, membuat kelas, lalu membagikan kode kelas.
- Siswa login dan memasukkan kode tersebut untuk menjadi anggota kelas.
- Dashboard guru hanya mengembalikan kelas yang dimiliki guru tersebut dan anggota yang terdaftar di dalamnya.
- Guru dapat memilih kelas, nama, game, tanggal awal, dan tanggal akhir. Kalender per siswa dibuka dari tabel daftar siswa.
- Email digest guru dikirim harian jika `teacher_digest` aktif dan guru mempunyai kelas.

## Uji keamanan

- Jangan pernah menaruh service role key, Resend API key, VAPID private key, atau cron secret pada file JS/HTML.
- Role siswa/guru dibaca dari tabel `shorof_profiles`, bukan dipercaya dari pilihan role pada browser.
- RLS pada migration membatasi akses siswa ke record sendiri dan guru ke anggota kelasnya.
- Jangan memberi role guru melalui form publik.
