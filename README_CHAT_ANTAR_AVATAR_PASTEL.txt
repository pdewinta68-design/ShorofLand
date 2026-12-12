SHOROFLAND — CHAT ANTAR AVATAR + TEMA PASTEL + MODE SISWA SAJA
================================================================

ISI PEMBARUAN
- Menambahkan chat pribadi antar akun siswa (bukan balasan NPC).
- Daftar teman menampilkan nama dan avatar siswa lain.
- Status online tampil saat siswa sedang membuka halaman Chat.
- Pesan diperbarui secara langsung menggunakan Supabase Realtime.
- Indikator jumlah pesan belum dibaca per teman.
- Pesan pribadi hanya dapat dibaca oleh pengirim dan penerima melalui Row Level Security (RLS).
- Direktori teman hanya mengembalikan nama dan data avatar; email, sekolah, kelas, dan progres belajar tidak ditampilkan.
- Mengubah tampilan portal dari hijau menjadi pastel lavender, biru langit, peach, dan cream.
- Tombol Chat Antar Avatar ditambahkan pada bagian Sapaan Teman di plaza.
- Paket juga mempertahankan perubahan Mode Siswa Saja (tanpa login/dashboard guru).

CARA MEMASANG
1. Ekstrak ZIP ini.
2. Upload dan replace file-file di GitHub ke lokasi folder yang sama seperti di dalam ZIP.
3. Jangan hapus atau menimpa supabase-config.js. Pertahankan URL Supabase dan anon/publishable key yang sudah ada.
4. Jika migrasi Mode Siswa Saja belum pernah dijalankan, jalankan file:
   supabase/migrations/20261212_shorofland_student_only.sql
5. Setelah itu jalankan file:
   supabase/migrations/20261212_shorofland_student_chat.sql
   Jika migrasi Mode Siswa Saja sudah pernah dijalankan sebelumnya, cukup jalankan migrasi chat pada langkah 5.
6. Tunggu deployment Vercel dari GitHub selesai.
7. Buka https://shorofland.vercel.app/ lalu tekan Ctrl + F5.

CATATAN CHAT
- Chat hanya tersedia setelah siswa login dengan akun Supabase.
- Siswa lain akan muncul jika sudah membuat akun ShorofLand.
- Status online menunjukkan siswa yang sedang membuka halaman Chat.
- Pesan yang dikirim saat penerima offline tetap tersimpan dan akan muncul saat penerima membuka chat.
- Maksimal 500 karakter per pesan.
- Supabase Realtime ditambahkan ke publication supabase_realtime oleh migrasi SQL.
- Tidak ada dashboard guru atau fitur pemantauan percakapan guru.

VALIDASI YANG DILAKUKAN PADA PAKET
- Pemeriksaan sintaks JavaScript dengan Node.js.
- Pemeriksaan struktur stylesheet CSS.
- File SQL dan perubahan kode disertakan; deployment dan uji kirim pesan langsung tetap harus dilakukan pada proyek Supabase/Vercel milik pengguna.
