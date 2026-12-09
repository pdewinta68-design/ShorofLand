# SHOROF LAND — Paket Gabungan Lengkap

Paket ini menggabungkan website utama Shorof Land, Arena Game reguler, aset akademi, dan halaman permainan tambahan.

## Isi paket

- `index.html`, `app.js`, `data.js`, `style.css` — website utama, materi, navigasi, dan progres belajar.
- `assets/` — ilustrasi ruang akademi.
- `arena/` — permainan Shorof Land versi reguler, termasuk Shighat Match, Wazan Puzzle, Bina’ Detective, Word Builder, Wazan Explorer, Tashrif Lab, Dhamir Match visual, dan permainan lain yang sudah ada.
- `arena-gabungan/` — halaman menu Arena Game terpadu.
  - `shighat.html` mengarahkan ke Shighat Express reguler di `arena/`.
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

2. **Shighat Express reguler**
   - Tombol Shighat Express membuka permainan reguler di `arena/`.
   - Halaman lama `arena-gabungan/shighat.html` tetap tersedia sebagai pengarah ke arena reguler.
   - Mode Shighat Express Gesture tambahan tidak disertakan pada paket ini.

3. **Website dan Arena lama**
   - Materi, navigasi, progres belajar, dan aset akademi dari file utama tetap disertakan.
   - Folder `arena/` dan `assets/` disertakan agar tautan dan permainan lama tetap berfungsi.

## Pemasangan ke GitHub dan Vercel

Lihat `PANDUAN-INSTALASI.txt`. Paket ini berisi file statis HTML, CSS, dan JavaScript. Jangan mengganti konfigurasi build atau file proyek lain yang tidak berkaitan dengan Shorof Land tanpa memeriksanya terlebih dahulu.

## Catatan

- Progres website utama menggunakan penyimpanan lokal browser.
- Skor pada permainan Susun Kalimat Arab tidak otomatis ditambahkan ke XP/Ruang Prestasi lama.
- Tombol Aktifkan kamera, Matikan kamera, dan Sound ON/OFF dihapus dari permainan Arena yang disebutkan pada catatan perubahan. Kontrol Kembali/Pilih mode dan Layar penuh tetap tersedia. Efek audio jawaban tetap berjalan otomatis.
- ZIP ini adalah paket sumber untuk diunggah ke repository; perubahan pada website online baru terlihat setelah file diunggah dan deployment Vercel berhasil.
