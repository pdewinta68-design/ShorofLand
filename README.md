# SHOROF LAND — Paket Gabungan Lengkap

Paket ini menggabungkan website utama Shorof Land, Arena Game reguler, aset akademi, dan halaman permainan tambahan.

## Isi paket

- `index.html`, `app.js`, `data.js`, `style.css` — website utama, materi, navigasi, dan progres belajar.
- `assets/` — ilustrasi ruang akademi.
- `arena/` — permainan Shorof Land versi reguler, termasuk Shighat Match, Wazan Puzzle, Bina’ Detective, Word Builder, Wazan Explorer, Tashrif Lab, Dhamir Match visual, dan permainan lain yang sudah ada.
  - Wazan Puzzle kini memiliki mode tambahan **Kereta Huruf Fi'il** dengan 10 soal untuk mengenali fa' fi'il, 'ain fi'il, dan lam fi'il. Mode pilihan ganda lama tetap tersedia.
- `arena-gabungan/` — halaman menu Arena Game terpadu.
  - `shighat.html` mengarahkan ke Shighat Express Kereta Tashrif di `arena/#sh1`.
  - `versus.html` menampilkan permainan **Susun Kalimat Arab** satu pemain (Player 1 saja).
  - `versus-asli.html` dipertahankan sebagai alamat lama dan dialihkan ke `versus.html`.

## Fitur revisi

1. **Susun Kalimat Arab — Player 1 saja**
   - Satu pemain, 10 soal acak per permainan.
   - Arti kalimat ditampilkan sebagai petunjuk.
   - Pemain menyusun kartu kosakata ke dalam slot.
   - Jawaban benar memperoleh +10 poin.
   - Bisa digunakan dengan klik, sentuh, atau drag.
   - Tidak memerlukan kamera dan tidak menampilkan panel kamera, Player 2, atau pengantar Arabic Gesture Versus.

2. **Shighat Express — Kereta Tashrif**
   - Empat stasiun tantangan, enam gerbong tashrif, drag-and-drop/klik, petunjuk, animasi kereta, timer, skor, bintang, dan progres tersimpan.
   - Alamat permainan: `arena/#sh1`.

3. **Website dan Arena lama**
   - Materi, navigasi, progres belajar, dan aset akademi dari file utama tetap disertakan.
   - Folder `arena/` dan `assets/` disertakan agar tautan dan permainan lama tetap berfungsi.

## Kereta Huruf Fi'il — Wazan Puzzle

- Contoh lafadz: فَتَحَ، حَسِبَ، حَمِدَ، كَتَبَ، نَصَرَ، ضَرَبَ، dan جَلَسَ.
- Pemain mengisi gerbong kosong sesuai posisi huruf akar kata.
- Mendukung drag-and-drop, klik, dan layar sentuh.
- Terdiri dari 10 soal per sesi; jawaban benar memberi +10 poin dan +10 XP.
- Jawaban salah menampilkan petunjuk agar pemain dapat memperbaiki susunan.
- Skor terbaik disimpan pada kunci terpisah `shorof-wazan-train-best`; XP tetap menggunakan `shorof-game-xp` yang lama.
- Tidak menggunakan kamera, mikrofon, atau kontrol suara.

## Pemasangan ke GitHub dan Vercel

Lihat `PANDUAN-INSTALASI.txt`. Paket ini berisi file statis HTML, CSS, dan JavaScript. Jangan mengganti konfigurasi build atau file proyek lain yang tidak berkaitan dengan Shorof Land tanpa memeriksanya terlebih dahulu.

## Catatan

- Progres website utama menggunakan penyimpanan lokal browser.
- Skor pada permainan Susun Kalimat Arab tidak otomatis ditambahkan ke XP/Ruang Prestasi lama.
- Tombol Aktifkan kamera, Matikan kamera, dan Sound ON/OFF dihapus dari permainan Arena yang disebutkan pada catatan perubahan. Kontrol Kembali/Pilih mode dan Layar penuh tetap tersedia. Efek audio jawaban tetap berjalan otomatis.
- ZIP ini adalah paket sumber untuk diunggah ke repository; perubahan pada website online baru terlihat setelah file diunggah dan deployment Vercel berhasil.


## Shighat Express — Kereta Tashrif
- Menyusun enam shighat: fi'il madhi, fi'il mudhari', mashdar, isim fa'il, isim maf'ul, dan fi'il amr.
- Empat stasiun: mengenali shighat, menyusun tashrif, melengkapi bentuk hilang, dan tantangan tanpa petunjuk.
- Modul tetap tersedia melalui `arena/#sh1`; fitur lama Arena lainnya tetap disertakan.

## Kereta Huruf Fi'il — Wazan Puzzle
- Wazan Puzzle menampilkan dua pilihan: latihan pilihan ganda lama dan Kereta Huruf Fi'il.
- Mode kereta terdiri dari 10 soal untuk menyusun fa' fi'il, 'ain fi'il, dan lam fi'il.
- Contoh kata: فَتَحَ، حَسِبَ، حَمِدَ، كَتَبَ، نَصَرَ، ضَرَبَ، جَلَسَ.
- Drag-and-drop atau klik kartu lalu pilih gerbong. Jawaban benar memberi +10 poin dan +10 XP; jawaban salah menghentikan kereta dan menampilkan petunjuk.
- Skor terbaik disimpan dengan kunci `shorof-wazan-train-best`; XP memakai `shorof-game-xp` lama.
- Mode baru dibuka dari Arena → Wazan Puzzle.
