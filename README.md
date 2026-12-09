# Shorof Land — Avatar Plus, Sortir Koper Wazan & Wazan Bubble

Versi ini memakai satu Arena Game. Pembaruan utama:
- Avatar Studio: 16 karakter, nama panggilan, pilihan model dan warna pakaian, rambut, jilbab, sepatu dan aksesori; avatar berjalan pada semua halaman arena.
- Word Builder: **Sortir Koper Wazan** (10 soal enam bab Tsulatsi Mujarrad) menggantikan Word X-Ray. Wazan Garden tetap tersedia. Latihan Ruba’i pada Word X-Ray lama tidak lagi ditampilkan.
- Wazan Explorer: penembak bergerak kiri/kanan, garis bidik, kontrol keyboard dan sentuhan, animasi peluru menuju sasaran.
- Shighat Fishing solo tiga level, Shighat Express, Kereta Huruf Fi’il, empat klasifikasi Bina’, Dhamir Match, Arabic Movie Maker, XP, penyimpanan lokal, dan audio lama dipertahankan.

## Instalasi dan pengujian
Baca `PANDUAN-PEMBARUAN-AVATAR-KOPER-BUBBLE.txt`. Panduan ini menggantikan petunjuk yang masih menyebut Word X-Ray pada dokumen lama. Website Vercel belum diubah langsung.

## Riwayat versi sebelumnya (arsip, bukan petunjuk fitur saat ini)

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
- Kontrol kamera dan Sound ON/OFF tidak ditampilkan. Efek suara jawaban tetap otomatis.

## Instalasi
Ekstrak ZIP dan unggah seluruh ISI ke root repository Shorof Land, timpa file dengan nama sama. Pertahankan folder arena, arena-gabungan, assets dan konfigurasi deployment yang memang sudah ada. Commit ke branch Vercel. Jangan unggah ZIP sebagai satu file. Setelah deploy selesai, buka website dan tekan Ctrl+F5.

## Pengujian
Sintaks JavaScript diperiksa dengan Node. Pengujian logika dan antarmuka dilakukan pada Chromium menggunakan HTML dan script paket yang disisipkan ke halaman uji, dengan localStorage simulasi (navigasi ke URL lokal diblokir lingkungan pengujian). Enam tanaman berhasil ditanam dan dipanen, 90 XP, penyimpanan status panen, alur pemindaian Word X-Ray, akses ke rute arena lama, dan awal permainan Fishing Normal berhasil. Deployment Vercel dan penyimpanan browser nyata belum diuji. Tidak ada perubahan langsung pada website online.


### Pembaruan Wazan Garden — suara dan panduan
- Efek air terdengar saat tombol “Tanam & siram” ditekan.
- Jawaban benar memainkan bunyi keberhasilan; jawaban salah memiliki bunyi berbeda.
- Panen berhasil memainkan bunyi kemenangan dan memberi +15 XP.
- Panel petunjuk enam langkah tampil di halaman Wazan Garden.
- Tidak menambahkan kontrol Sound ON/OFF.


## Pembaruan 9 Desember — Wazan Bubble & Arabic Movie Maker
- Bina’ Detective hanya menampilkan empat materi klasifikasi (Mudha’af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif).
- Word Builder > Rakit Akar Kata menjadi Word X-Ray dengan pemindaian huruf dan penentuan posisi huruf asli.
- Wazan Explorer menjadi Wazan Bubble, permainan tembak gelembung harakat untuk enam bab.
- Susun Kalimat Arab menjadi Arabic Movie Maker: susun enam adegan cerita Arab dan animasikan karakter setelah jawaban benar.
- Musik latar orisinal otomatis setelah interaksi pertama, efek jawaban benar/salah, confetti, star burst, particle burst, dan sparkle.
- Dhamir Match dan Wazan Bubble memiliki pemilihan suara pemandu laki-laki/perempuan.
