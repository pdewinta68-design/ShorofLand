# Shorofland — Sāḥat al-Lughah + 5 Soal per Misi

Pembaruan ini meneruskan arsip Shorofland lengkap dan patch 8 rumah permainan sebelumnya.

## Perubahan yang dikerjakan
1. Pengingat belajar harian personal untuk siswa yang belum beraktivitas hari ini. Nama mengikuti akun login, angka streak mengikuti data siswa, dan kartu berubah sesuai waktu Jakarta serta kondisi streak.
2. Setiap misi berbasis soal dibatasi menjadi 5 soal: Shighat Fishing, Shighat Express, kuis umum (termasuk Wazan Puzzle dan Tebak Bina), Rakit Akar, Word X-Ray, Wazan Bubble, Wazan Explorer, Dhamir Match, dan Arabic Movie Maker.
3. Shighat Express tetap mempertahankan 3 stasiun dan 3 gerbong, tetapi total perjalanan menjadi 5 soal.
4. Wazan Garden tetap menyimpan enam bab Tsulatsi Mujarrad sebagai koleksi materi; enam bab tidak dihapus atau dipotong.
5. Gerbang plaza memakai dua daun pintu kecil yang berayun ke samping dengan animasi 3D; panel pintu besar diagonal yang lama dihilangkan.
6. NPC berjalan bolak-balik pada jalur patroli yang dibatasi tabrakan dengan bangunan, rumah game, kios, dan karakter lain.
7. Navigasi ikon vertikal di sisi kiri area plaza dihapus sesuai permintaan.
8. Kios Kostum dipindahkan ke area tengah plaza.
9. Delapan rumah permainan disebar dalam formasi 3–2–3 mengikuti jalur plaza.
10. Bar sapaan/chat dipindahkan ke bawah area plaza dan tepat di atas katalog permainan.
11. Nama area diperbarui menjadi **Sāḥat al-Lughah (سَاحَةُ اللُّغَةِ) — Plaza Bahasa**.
12. Kartu katalog permainan tetap tampil sebagai katalog; akses bermain siswa tetap melalui rumah destinasi.

## Cara upload
Arsip proyek dibagi menjadi dua ZIP agar masing-masing berisi kurang dari 100 file. Ekstrak **kedua ZIP** ke folder/repository GitHub yang sama, dengan mempertahankan struktur folder. Jika diminta, pilih Replace/Overwrite. Jangan mengunggah file ZIP sebagai pengganti folder proyek.

Baca `PANDUAN_UPLOAD_GITHUB_SAHAT_AL_LUGHAH.txt` untuk urutan upload dan daftar isi setiap bagian.

## Catatan pengujian
Pemeriksaan sintaks JavaScript dan integritas arsip dilakukan pada file yang diubah. Uji visual dan alur interaksi akhir tetap perlu dilakukan pada deployment Vercel karena perilaku avatar, animasi pintu, Supabase, dan notifikasi bergantung pada browser serta konfigurasi akun yang aktif.
