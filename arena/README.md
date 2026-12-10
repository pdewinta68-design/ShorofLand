PENTING: Panduan ini adalah arsip versi sebelumnya. Batas soal, tiga stasiun Shighat Express, penghapusan avatar penjelajah, Wazan Garden saja, dan reset sesi mengikuti `../PANDUAN-REVISI-RINGKAS-PERMAINAN.txt`.

# Shorof Land — Arena Game + Wazan Garden

Paket gabungan dari ZIP terakhir (41 file) dan pembaruan Word Builder. Beranda langsung menuju `/arena/`. Alamat lama `/arena-gabungan/` dialihkan ke arena yang sama; Susun Kalimat Arab telah ditingkatkan menjadi Arabic Movie Maker yang tersedia sebagai kartu di Arena Game. Menu Ruang Belajar, Laboratorium, Galeri, Studio Bahasa, Perkembangan, Ruang Guru, dan peta akademik lama tidak ditampilkan. Data dan aset lama dipertahankan agar tidak mengganggu sumber/pembaruan berikutnya, tetapi tidak dimuat sebagai halaman akademik.

## Word Builder
- Rakit Akar Kata / Word X-Ray: mesin memindai huruf satu per satu; pemain memilih posisi huruf asli, lalu melihat jumlah huruf dan jenis Tsulatsi/Ruba'i Mujarrad. 10 kata, tanpa materi Mazid.
- Wazan Garden: pilih pot (Bab 1–6), lihat contoh pasangan madhi–mudhari', pilih benih pola madhi dan air pola mudhari', lalu tanam. Jika benar, bunga mekar dan buah dapat dipanen. Panen pertama setiap bab bernilai 15 XP, total 90 XP. Kebun dan status panen tersimpan dalam `shorof-word-garden-v1`. XP lama tetap memakai `shorof-game-xp`. Enam bab khusus Tsulatsi Mujarrad; Ruba'i Mujarrad dilatih pada Rakit Akar Kata.
- Bunga dan buah merupakan hadiah visual permainan, bukan hubungan botani literal.

## Permainan yang dipertahankan
- Shighat Fishing: solo, Easy/Normal/Hard, 10 soal, tanpa VS NPC dan pemilih materi. Bank Normal ditambah agar tetap memiliki minimal 10 soal sesudah bank Word Builder lama tidak dipakai.
- Shighat Express: kereta enam gerbong, empat stasiun.
- Wazan Puzzle: hanya Kereta Huruf Fi'il, 10 soal.
- Tebak Bina': hanya empat materi latihan klasifikasi — Mudha'af, Mahmuz, Mitsal/Ajwaf, dan Naqis/Lafif. Kartu Kuis Tebak Bina' dan Pasangkan Klasifikasi tidak ditampilkan.
- Wazan Explorer (Wazan Bubble), Dhamir Match visual dengan suara pemandu laki-laki/perempuan, Avatar Studio, dan Arabic Movie Maker enam adegan.
- Kontrol kamera tidak ditampilkan. Tombol Musik ON/OFF tersedia; efek suara jawaban tetap otomatis dan tidak ikut dimatikan.

## Instalasi
Ekstrak ZIP dan unggah seluruh ISI ke root repository Shorof Land, timpa file dengan nama sama. Pertahankan folder arena, arena-gabungan, assets dan konfigurasi deployment yang memang sudah ada. Commit ke branch Vercel. Jangan unggah ZIP sebagai satu file. Setelah deploy selesai, buka website dan tekan Ctrl+F5.

## Pengujian
Sintaks JavaScript diperiksa dengan Node. Pengujian logika dan antarmuka dilakukan pada Chromium menggunakan HTML dan script paket yang disisipkan ke halaman uji, dengan localStorage simulasi (navigasi ke URL lokal diblokir lingkungan pengujian). Enam tanaman berhasil ditanam dan dipanen, 90 XP, penyimpanan status panen, alur pemindaian Word X-Ray, akses ke rute arena lama, dan awal permainan Fishing Normal berhasil. Deployment Vercel dan penyimpanan browser nyata belum diuji. Tidak ada perubahan langsung pada website online.


## New game experiences
- `new-features.js` and `new-features.css` add the Word X-Ray scanner, Wazan Bubble, four-card Bina' classification home, and Arabic Movie Maker.
- `global-audio.js` adds original background music after the first user interaction, shared answer sounds, visual celebrations, and selectable Arabic text-to-speech gender voice.
- The `#g4` route is Wazan Bubble; `#word-root` is the progressive Word X-Ray scanner; `#movie-maker` is the six-scene Arabic Movie Maker.
