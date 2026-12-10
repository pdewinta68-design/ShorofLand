# Shorofland — Portal Petualangan Belajar

Paket ini melanjutkan proyek Shorofland yang sudah berisi login peran Siswa/Guru, Arena permainan, audio, streak, apresiasi, Wazan Jungle Adventure, dan Avatar Studio. Pembaruan terbaru menambahkan Plaza Belajar virtual dan Avatar Studio tiga panel tanpa membuat website baru dari nol.

## Fitur portal terbaru
- Beranda personal: sapaan nama, avatar, XP, level, skor, nilai, peran, mode belajar, koin, permata, dan bintang.
- Header akun: Misi, Peringkat, Inventori, Pesan, Pengaturan, dan Keluar.
- Plaza Belajar original: gedung Plaza Belajar, tenda kelas Wazan, air mancur, taman, jalan setapak, bangku, papan kelas, pagar, dan gerbang.
- Dua belas karakter pendamping dengan label nama. Karakter pendamping ditandai sebagai NPC, bukan pemain online.
- Avatar pemain dapat berjalan dengan panah/WASD atau D-pad pada HP, menyapa NPC, dan mengirim emote.
- Delapan kartu petualangan, termasuk Shighat Match dan Shighat Express sebagai dua kartu terpisah.
- Avatar Studio Plus: preview langsung, kategori kostum ikhwan/akhwat, warna, inventori, pembelian memakai koin akun, pakai/lepas item, random outfit, reset, dan tiga slot outfit.
- Avatar renderer yang sama dipakai pada beranda/plaza dan Arena.

## Halaman permainan
1. Shighat Match
2. Shighat Express
3. Wazan Puzzle
4. Tebak Bina’
5. Word Builder
6. Wazan Explorer: Jungle Adventure
7. Dhamir Match
8. Arabic Movie Maker

## Batasan data dan multiplayer
Login email pada paket ini tetap berupa profil lokal browser yang menggunakan email sebagai kunci record, bukan autentikasi online yang memverifikasi email/password. XP, koin, bintang, permata, inventori kostum, dan outfit disimpan pada record lokal akun yang sama. Untuk sinkronisasi lintas perangkat dan keamanan akun diperlukan Supabase Auth, database, serta Row Level Security.

NPC plaza, daftar siswa pendamping, dan pesan NPC berjalan lokal; belum ada multiplayer/chat real-time. Peringkat juga hanya memakai profil siswa yang tersimpan pada browser/perangkat ini. Tombol Mulai Quiz untuk Guru membuka permainan dalam mode proyektor, bukan mengirim kuis ke perangkat siswa lain.

## Menjalankan dan deploy ke Vercel
Proyek berupa HTML/CSS/JavaScript statis; tidak memerlukan `npm install` atau build command.
1. Ekstrak ZIP.
2. Unggah seluruh isi ZIP ke root repository GitHub.
3. Pertahankan folder `arena/`, `arena-gabungan/`, dan `assets/`.
4. Deploy repository pada Vercel dengan root directory berisi `index.html` dan tanpa build command khusus.
5. Setelah deploy, lakukan hard refresh (`Ctrl+F5`).

Panduan lebih lengkap: `PANDUAN-PLAZA-BELAJAR-INTERAKTIF.txt` dan `PANDUAN-INSTALASI.txt`.
