# Shorof Land — Interactive Learning Book (Login Peran & Page Turn)

Paket ini mempertahankan seluruh permainan dari `ShorofLand_Final.zip` dan menambahkan gerbang masuk Siswa/Guru, beranda baru, serta animasi perpindahan halaman buku 3D.

## Fitur baru
- **Halaman pertama adalah login peran.** Pengguna memilih Siswa (nama + kelas) atau Guru (nama + email + mata pelajaran).
- **Beranda Siswa:** sapaan personal, XP, level, target harian, lanjutkan permainan terakhir, jalur belajar, dan kartu permainan.
- **Beranda Guru:** mode mengajar, tautan mode proyektor, pemilihan permainan untuk kelas, dan panduan alur pembelajaran.
- **Arena terlindungi oleh gerbang profil:** akses langsung ke `/arena/` akan diarahkan ke login jika belum ada profil. Header Arena menampilkan peran dan nama, serta tombol keluar.
- **Efek buka halaman buku 3D:** digunakan saat login menuju beranda, beranda menuju Arena, perpindahan hash antarpermainan, dan navigasi kembali. Pengguna yang mengaktifkan pengurangan animasi mendapat transisi sederhana/tanpa gerakan.
- **Mode proyektor Guru:** menyembunyikan panel samping dan header Arena untuk menampilkan permainan lebih luas.

## Catatan autentikasi penting
Login pada paket ini adalah **profil lokal di browser** (`localStorage`), bukan autentikasi akun online. Profil peran dapat dipilih di perangkat tersebut dan tidak memverifikasi bahwa seseorang benar-benar guru. Tidak ada password, sinkronisasi lintas perangkat, atau proteksi data kelas. Untuk autentikasi sungguhan, pendaftaran akun, verifikasi email, dan otorisasi peran Siswa/Guru yang aman, hubungkan proyek ke Supabase Auth + Row Level Security. Jangan memakai profil lokal sebagai pengamanan data sensitif.

## Permainan lama yang dipertahankan
Shighat Fishing, Shighat Express, Kereta Huruf Fi’il, Bina’ Detective empat materi, Word Builder/Word X-Ray, Wazan Garden, Wazan Bubble, Dhamir Match, Avatar Studio, dan Arabic Movie Maker tetap berada dalam Arena Game. Data XP/permainan lama tidak dihapus.

## Status file sumber yang diunggah
File root `index(20261209-130211).html`, `app(9).js`, `data(9).js`, dan `style(9).css` yang diunggah sama persis dengan file root pada ZIP dasar. Dokumen `PANDUAN-PEMBARUAN-AVATAR-KOPER-BUBBLE.txt` berisi panduan deskriptif, bukan kode implementasi. Karena file kode untuk Avatar Plus/Sortir Koper tidak disertakan, paket ini tidak mengklaim memasukkan pembaruan tersebut; implementasi permainan yang dipertahankan adalah yang benar-benar ada di ZIP dasar (termasuk Word X-Ray dan Avatar Studio versi dasarnya).

## Instalasi GitHub → Vercel
1. Cadangkan repository GitHub.
2. Ekstrak ZIP ini.
3. Unggah seluruh **isi** ZIP ke root repository, bukan ZIP sebagai satu file.
4. Timpa file yang bernama sama dan pertahankan folder `arena/`, `arena-gabungan/`, `assets/`, serta konfigurasi deployment yang sudah ada.
5. Commit perubahan, tunggu Vercel selesai deploy, lalu buka `https://shorofland.vercel.app/` dan tekan `Ctrl+F5`.

## Pengujian
File JavaScript diperiksa dengan `node --check`; ZIP diperiksa integritasnya. Login peran, beranda, dan transisi dijalankan di browser lokal. Deployment Vercel, Supabase Auth, serta sinkronisasi lintas perangkat tidak dilakukan oleh paket statis ini.
