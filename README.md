# SHOROF LAND — ZIP Gabungan Terbaru

Paket ini menggabungkan website utama Shorof Land, Arena Game, fitur Bina' Detective Pasangkan Klasifikasi, Kereta Huruf Fi'il, dan Shighat Express empat stasiun.

## Isi utama
- `index.html`, `app.js`, `data.js`, `style.css`: website utama, materi, peta akademi, navigasi, dan progres belajar.
- `assets/`: ilustrasi akademi.
- `arena/`: permainan reguler Shorof Land, avatar, bank soal, XP, dan semua modul permainan.
- `arena-gabungan/`: menu Arena Game Terpadu dan permainan Susun Kalimat Arab satu pemain.

## Perubahan sesuai permintaan terbaru

### 1. Wazan Puzzle — Kereta Huruf Fi'il saja
- Latihan pilihan ganda Wazan Puzzle dihapus dari rute permainan.
- Wazan Puzzle langsung membuka Kereta Huruf Fi'il.
- 10 soal per perjalanan.
- Pemain menyusun huruf akar kata ke gerbong Fa' fi'il, 'Ain fi'il, dan Lam fi'il.
- Mendukung klik, sentuh, dan drag-and-drop.
- Jawaban benar memberi +10 poin dan +10 XP.
- Rekor terbaik disimpan terpisah pada `shorof-wazan-train-best`.
- Wazan Puzzle juga dikeluarkan dari pilihan bank soal Mixed Battle agar latihan pilihan ganda lamanya tidak muncul melalui jalur lain.

### 2. Shighat Fishing — solo dengan pilihan level
- Mode VS NPC dihapus.
- Pemilih Materi dihapus.
- Tidak ada panel, skor, timer, atau karakter lawan NPC.
- Pemain hanya memilih tingkat soal: **Easy, Normal, atau Hard**.
- Setiap sesi berisi 10 soal.
- Easy berisi latihan bentuk shighat dasar.
- Normal berisi latihan wazan dan pembentukan kata.
- Hard berisi latihan klasifikasi bina' dan dhamir.

### 3. Shighat Express — Kereta Tashrif
- Empat stasiun tantangan dan enam gerbong.
- Stasiun 1: mengenali enam bentuk shighat.
- Stasiun 2: menyusun enam kartu ke gerbong dengan label.
- Stasiun 3: melengkapi bentuk tashrif yang hilang.
- Stasiun 4: menyusun enam bentuk tanpa label petunjuk.
- Mendukung klik/sentuh dan drag-and-drop.
- Menampilkan waktu, skor, kesalahan, bintang, dan progres stasiun.
- XP terhubung ke penyimpanan XP Arena lama (`shorof-game-xp`).
- Progres tersimpan pada `shorof-shighat-express-progress`.

### 4. Tebak Bina' — Pasangkan Klasifikasi
- Mode Pasangkan Klasifikasi tetap tersedia di Bina' Detective.
- Materi: Mudha'af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif.
- Menampilkan benar/salah, akar kata, dan penjelasan klasifikasi.
- Kuis Tebak Bina' yang lama tetap dipertahankan; penghapusan pilihan ganda hanya berlaku pada Wazan Puzzle.

## Fitur lama yang tetap dipertahankan
- Shighat Match.
- Word Builder.
- Wazan Explorer.
- Tashrif Lab.
- Dhamir Match dan Avatar Studio.
- Materi dan navigasi website utama.
- Galeri kosakata, Ruang Prestasi, serta aset akademi.
- Susun Kalimat Arab Player 1 saja di Arena Game Terpadu.
- Penyimpanan progres dan XP lama.

## Kontrol kamera dan suara
Tombol Aktifkan Kamera, Matikan Kamera, dan Sound ON/OFF tidak ditambahkan. Kontrol kembali/pilih mode dan layar penuh tetap tersedia. Efek audio jawaban yang sudah ada tetap berjalan otomatis.

## Struktur paket
- `/index.html`
- `/app.js`
- `/data.js`
- `/style.css`
- `/assets/`
- `/arena/`
- `/arena-gabungan/`

## Instalasi
Lihat `PANDUAN-INSTALASI.txt`. Unggah isi ZIP ke root repository GitHub, pertahankan struktur folder, lalu commit dan tunggu deployment Vercel selesai. ZIP tidak mengubah website online secara otomatis.
