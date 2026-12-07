# SHOROF LAND — رِحْلَةٌ فِي عَالَمِ الصَّرْفِ

Website pembelajaran shorof (perubahan bentuk kata Arab) untuk siswa MTs kelas VII–VIII.
Konsep: game-based learning, petualangan 2D. Situs statis (HTML/CSS/JS), tanpa build.

## Halaman
Beranda · Peta Petualangan (8 level) · Ruang Belajar · Laboratorium Tashrif · Arena (kuis level, Tashrif Race, Puzzle Wazan, Pasangkan kata) · Papan Perkembangan · Ruang Guru

## Level
1 Pengenalan shorof · 2 Fi'il madhi · 3 Mudhari' · 4 Amr · 5 Tashrif istilahi · 6 Tashrif lughawi · 7 Wazan dasar · 8 Isim fa'il & maf'ul
(fi'il tsulatsi mujarrad saja; tanpa nahwu, fi'il mazid, i'lal, ibdal, idgham)

## Deploy
1. Unggah semua file ke repositori GitHub baru.
2. Vercel → Add New → Project → impor repositori. Framework: **Other**, tanpa Build/Output Directory → Deploy.

## Menambah kata
Edit array `VERBS` di `data.js` (madhi, mudhari', amr, mashdar, fa'il, maf'ul, arti, wazan, huruf asli).

## Catatan
- Progres siswa disimpan di `localStorage` perangkat masing-masing. Untuk rekap seluruh kelas secara terpusat diperlukan backend (mis. Supabase/Firebase).
- Audio memakai Web Speech API (`ar-SA`); ketersediaan suara Arab tergantung perangkat.
- Harakat dan isi materi sebaiknya diperiksa guru sebelum dipakai.
