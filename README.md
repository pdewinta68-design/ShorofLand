# Shorof Land — Arena Game + Wazan Garden

Paket gabungan dari ZIP terakhir (41 file) dan pembaruan Word Builder. Beranda langsung menuju `/arena/`. Alamat lama `/arena-gabungan/` dialihkan ke arena yang sama; Susun Kalimat Arab masih bisa dimainkan dari kartu di Arena Game. Menu Ruang Belajar, Laboratorium, Galeri, Studio Bahasa, Perkembangan, Ruang Guru, dan peta akademik lama tidak ditampilkan. Data dan aset lama dipertahankan agar tidak mengganggu sumber/pembaruan berikutnya, tetapi tidak dimuat sebagai halaman akademik.

## Word Builder
- Rakit Akar Kata: 10 soal, 5 Tsulatsi Mujarrad dan 5 Ruba'i Mujarrad. Susun huruf asli dengan klik atau drag, kemudian klasifikasikan. +10 XP per jawaban benar. Bank soal Word Builder lama yang berisi mazid tidak dipakai.
- Wazan Garden: pilih pot (Bab 1–6), lihat contoh pasangan madhi–mudhari', pilih benih pola madhi dan air pola mudhari', lalu tanam. Jika benar, bunga mekar dan buah dapat dipanen. Panen pertama setiap bab bernilai 15 XP, total 90 XP. Kebun dan status panen tersimpan dalam `shorof-word-garden-v1`. XP lama tetap memakai `shorof-game-xp`. Enam bab khusus Tsulatsi Mujarrad; Ruba'i Mujarrad dilatih pada Rakit Akar Kata.
- Bunga dan buah merupakan hadiah visual permainan, bukan hubungan botani literal.

## Permainan yang dipertahankan
- Shighat Fishing: solo, Easy/Normal/Hard, 10 soal, tanpa VS NPC dan pemilih materi. Bank Normal ditambah agar tetap memiliki minimal 10 soal sesudah bank Word Builder lama tidak dipakai.
- Shighat Express: kereta enam gerbong, empat stasiun.
- Wazan Puzzle: hanya Kereta Huruf Fi'il, 10 soal.
- Tebak Bina': kuis lama dan Pasangkan Klasifikasi (Mudha'af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif).
- Wazan Explorer, Dhamir Match visual, Avatar Studio, Susun Kalimat Arab (Player 1).
- Kontrol kamera dan Sound ON/OFF tidak ditampilkan. Efek suara jawaban tetap otomatis.

## Instalasi
Ekstrak ZIP dan unggah seluruh ISI ke root repository Shorof Land, timpa file dengan nama sama. Pertahankan folder arena, arena-gabungan, assets dan konfigurasi deployment yang memang sudah ada. Commit ke branch Vercel. Jangan unggah ZIP sebagai satu file. Setelah deploy selesai, buka website dan tekan Ctrl+F5.

## Pengujian
Sintaks JavaScript diperiksa dengan Node. Pengujian logika dan antarmuka dilakukan pada Chromium menggunakan HTML dan script paket yang disisipkan ke halaman uji, dengan localStorage simulasi (navigasi ke URL lokal diblokir lingkungan pengujian). Enam tanaman berhasil ditanam dan dipanen, 90 XP, penyimpanan status panen, 10/10 soal Rakit Akar Kata, akses ke rute arena lama, dan awal permainan Fishing Normal berhasil. Deployment Vercel dan penyimpanan browser nyata belum diuji. Tidak ada perubahan langsung pada website online.


### Pembaruan Wazan Garden — suara dan panduan
- Efek air terdengar saat tombol “Tanam & siram” ditekan.
- Jawaban benar memainkan bunyi keberhasilan; jawaban salah memiliki bunyi berbeda.
- Panen berhasil memainkan bunyi kemenangan dan memberi +15 XP.
- Panel petunjuk enam langkah tampil di halaman Wazan Garden.
- Tidak menambahkan kontrol Sound ON/OFF.
