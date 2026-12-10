# Shorof Land — Interactive Learning Book (Login Peran & Page Turn)

Paket ini mempertahankan seluruh permainan dari `ShorofLand_Final.zip` dan menambahkan gerbang masuk Siswa/Guru, beranda baru, serta animasi perpindahan halaman buku 3D.

## Fitur baru
- **Halaman pertama adalah login peran.** Pengguna memilih Siswa (nama + kelas) atau Guru (nama + email + mata pelajaran).
- **Beranda Siswa:** sapaan personal, XP, level, target harian, jalur belajar, dan kartu permainan. Saat masuk kembali, pemain diarahkan ke Arena awal, bukan soal terakhir.
- **Beranda Guru:** mode mengajar, tautan mode proyektor, pemilihan permainan untuk kelas, dan panduan alur pembelajaran.
- **Arena terlindungi oleh gerbang profil:** akses langsung ke `/arena/` akan diarahkan ke login jika belum ada profil. Header Arena menampilkan peran dan nama, serta tombol keluar.
- **Efek buka halaman buku 3D:** digunakan saat login menuju beranda, beranda menuju Arena, perpindahan hash antarpermainan, dan navigasi kembali. Pengguna yang mengaktifkan pengurangan animasi mendapat transisi sederhana/tanpa gerakan.
- **Mode proyektor Guru:** menyembunyikan panel samping dan header Arena untuk menampilkan permainan lebih luas.

## Catatan autentikasi penting
Login pada paket ini adalah **profil lokal di browser** (`localStorage`), bukan autentikasi akun online. Profil peran dapat dipilih di perangkat tersebut dan tidak memverifikasi bahwa seseorang benar-benar guru. Tidak ada password, sinkronisasi lintas perangkat, atau proteksi data kelas. Untuk autentikasi sungguhan, pendaftaran akun, verifikasi email, dan otorisasi peran Siswa/Guru yang aman, hubungkan proyek ke Supabase Auth + Row Level Security. Jangan memakai profil lokal sebagai pengamanan data sensitif.

## Permainan lama yang dipertahankan
Shighat Fishing, Shighat Express, Kereta Huruf Fi’il, Bina’ Detective empat materi, Word Builder dengan Wazan Garden, Wazan Bubble, Dhamir Match, Avatar Studio, dan Arabic Movie Maker tetap berada dalam Arena Game. Word X-Ray/pemindai akar kata tidak lagi ditampilkan. Data XP/permainan lama tidak dihapus.

## Catatan versi dan sumber
Paket revisi ini dibangun dari ZIP gabungan sebelumnya yang tersedia pada percakapan. Dokumen Avatar Plus/Sortir Koper lama merupakan catatan versi terdahulu; panduan terbaru untuk batas soal, penghapusan avatar penjelajah, Wazan Garden saja, dan reset sesi adalah `PANDUAN-REVISI-RINGKAS-PERMAINAN.txt`. Panduan tersebut mengesampingkan petunjuk lama yang menyebut 10 soal, empat stasiun Shighat Express, atau Word X-Ray.

## Instalasi GitHub → Vercel
1. Cadangkan repository GitHub.
2. Ekstrak ZIP ini.
3. Unggah seluruh **isi** ZIP ke root repository, bukan ZIP sebagai satu file.
4. Timpa file yang bernama sama dan pertahankan folder `arena/`, `arena-gabungan/`, `assets/`, serta konfigurasi deployment yang sudah ada.
5. Commit perubahan, tunggu Vercel selesai deploy, lalu buka `https://shorofland.vercel.app/` dan tekan `Ctrl+F5`.

## Pengujian
File JavaScript diperiksa dengan `node --check`. Pengujian browser lokal tidak dapat dijalankan di lingkungan ini, sehingga interaksi akhir perlu diperiksa setelah ZIP dipasang pada repository. Deployment Vercel, Supabase Auth, dan sinkronisasi lintas perangkat belum dilakukan.


## Pembaruan ringkas sesi dan tampilan (revisi terbaru)
- Banner/avatar penjelajah berjalan di halaman Arena dihapus. Ilustrasi karakter pembelajaran di dalam permainan tetap dipertahankan.
- Shighat Fishing memakai satu ilustrasi latar asli fishing-landscape.webp; avatar pemancing overlay yang membuat gambar ganda dihapus.
- Shighat Express diringkas menjadi 3 stasiun × 3 soal. Enam shighat tetap dipelajari, dikelompokkan dalam 3 gerbong (masing-masing dua bentuk).
- Wazan Puzzle / Kereta Huruf Fi'il berisi 5 soal per perjalanan.
- Tebak Bina' berisi 5 soal seimbang untuk masing-masing dari empat materi.
- Word Builder hanya menampilkan Wazan Garden; permainan sortir koper dan pemindai akar kata tidak ditampilkan.
- Dhamir Match berisi 5 soal acak per sesi.
- Saat situs dibuka kembali atau halaman Arena dimuat ulang, sesi permainan kembali ke halaman awal dan soal aktif dimulai dari nomor 1. XP, rekor, dan hasil koleksi kebun tetap disimpan.
- Tautan permainan dari kartu beranda memakai parameter satu kali `launch=1`; parameter dibersihkan setelah permainan dibuka.


## Pembaruan: Wazan Jungle Adventure dan profil siswa per email

- Wazan Explorer (#g4) dikembangkan menjadi Wazan Jungle Adventure dengan enam zona bab, dadu 1–6, 10 soal, petak khusus, XP, koin, bintang, dan pembahasan.
- Avatar Studio Plus tetap tersedia dengan kostum dan aksesori yang disimpan per email; jalur avatar penjelajah berjalan tidak diaktifkan kembali.
- Login siswa kini meminta email; XP, level, skor, nilai, koin, dan bintang dipisahkan per email pada browser/perangkat yang sama.
- Sesi permainan yang belum selesai dimulai ulang saat dibuka kembali; progres akun tetap tersimpan.
- XP global dari profil lama tanpa email dapat dimigrasikan satu kali jika nama dan kelas cocok dengan profil baru.
- Lihat `PANDUAN-WAZAN-JUNGLE-EMAIL-SISWA.txt` untuk petunjuk dan batasan login lokal.


## Pembaruan audio dan Movie Maker (9 Desember 2026)
- Shighat Fishing memakai satu gambar latar asli; avatar pemancing overlay dihapus agar tidak ada dua karakter.
- Shighat Express hanya dipilih dari dalam Shighat Match (Fishing + Express), bukan kartu terpisah di dashboard; akses langsung diarahkan kembali ke pemilih Shighat Match.
- Arabic Movie Maker menerima urutan VSO maupun SVO yang benar dan memberi petunjuk susunan dari kanan ke kiri.
- MP3 beranda/destinasi dan gameplay dipakai sebagai musik latar; MP3 jawaban benar/salah dipakai sebagai efek respons. Musik mulai setelah interaksi pertama karena autoplay browser.
- Lihat `PANDUAN-AUDIO-MP3.txt`.


PEMBARUAN KONTROL MUSIK, STREAK, DAN APRESIASI
- Tombol Musik ON/OFF tersedia di beranda dan Arena Game; efek jawaban tetap aktif saat musik dimatikan.
- Halaman 🔥 Streak menampilkan api harian, kalender 28 hari, rekor terbaik, dan lencana. Satu soal per hari menjaga streak. Melewatkan satu hari penuh memadamkan streak saat ini.
- Soal pertama setiap hari memberi +5 koin dan +1 bintang. Lencana 3/7/14/30 hari serta 10/25/50 jawaban benar memberi penghargaan tambahan.
- Streak dan lencana tersimpan per profil di browser lokal; belum tersinkron antarperangkat tanpa Supabase.
- Pastikan file engagement.css dan CATATAN-PERUBAHAN-STREAK-AUDIO.txt ikut diunggah.
