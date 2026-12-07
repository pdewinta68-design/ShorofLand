// Kosakata fi'il tsulatsi mujarrad sederhana
const VERBS=[
 {m:"كَتَبَ",d:"يَكْتُبُ",a:"اُكْتُبْ",s:"كِتَابَةٌ",f:"كَاتِبٌ",o:"مَكْتُوبٌ",t:"menulis",w:"فَعَلَ",r:["ك","ت","ب"]},
 {m:"نَصَرَ",d:"يَنْصُرُ",a:"اُنْصُرْ",s:"نَصْرٌ",f:"نَاصِرٌ",o:"مَنْصُورٌ",t:"menolong",w:"فَعَلَ",r:["ن","ص","ر"]},
 {m:"ضَرَبَ",d:"يَضْرِبُ",a:"اِضْرِبْ",s:"ضَرْبٌ",f:"ضَارِبٌ",o:"مَضْرُوبٌ",t:"memukul",w:"فَعَلَ",r:["ض","ر","ب"]},
 {m:"فَتَحَ",d:"يَفْتَحُ",a:"اِفْتَحْ",s:"فَتْحٌ",f:"فَاتِحٌ",o:"مَفْتُوحٌ",t:"membuka",w:"فَعَلَ",r:["ف","ت","ح"]},
 {m:"قَرَأَ",d:"يَقْرَأُ",a:"اِقْرَأْ",s:"قِرَاءَةٌ",f:"قَارِئٌ",o:"مَقْرُوءٌ",t:"membaca",w:"فَعَلَ",r:["ق","ر","أ"]},
 {m:"عَلِمَ",d:"يَعْلَمُ",a:"اِعْلَمْ",s:"عِلْمٌ",f:"عَالِمٌ",o:"مَعْلُومٌ",t:"mengetahui",w:"فَعِلَ",r:["ع","ل","م"]},
 {m:"حَسُنَ",d:"يَحْسُنُ",a:"اُحْسُنْ",s:"حُسْنٌ",f:"حَاسِنٌ",o:"—",t:"menjadi baik",w:"فَعُلَ",r:["ح","س","ن"]}
];
const FORMS=[
 ["m","Fi'il madhi","Kata kerja lampau (sudah dilakukan)."],
 ["d","Fi'il mudhari'","Kata kerja sedang/akan dilakukan; diawali huruf mudhara'ah (ي)."],
 ["a","Fi'il amr","Kata kerja perintah; diawali hamzah wasal."],
 ["s","Mashdar","Kata benda dari perbuatan (kegiatan menulis, dsb.)."],
 ["f","Isim fa'il","Pelaku perbuatan; wazan فَاعِلٌ."],
 ["o","Isim maf'ul","Objek/yang dikenai perbuatan; wazan مَفْعُولٌ."]
];
// Tashrif lughawi madhi: 14 shighat
const PRON=[["هُوَ","dia (lk)"],["هُمَا","mereka (2, lk)"],["هُمْ","mereka (lk)"],["هِيَ","dia (pr)"],["هُمَا","mereka (2, pr)"],["هُنَّ","mereka (pr)"],["أَنْتَ","kamu (lk)"],["أَنْتُمَا","kamu (2)"],["أَنْتُمْ","kalian (lk)"],["أَنْتِ","kamu (pr)"],["أَنْتُمَا","kamu (2, pr)"],["أَنْتُنَّ","kalian (pr)"],["أَنَا","saya"],["نَحْنُ","kami"]];
function lughawi(v){const x=v.m.slice(0,-1),s=v.m; // x = kata tanpa fathah akhir
 return[s,x+"َا",x+"ُوا",x+"َتْ",x+"َتَا",x+"ْنَ",x+"ْتَ",x+"ْتُمَا",x+"ْتُمْ",x+"ْتِ",x+"ْتُمَا",x+"ْتُنَّ",x+"ْتُ",x+"ْنَا"]}
const LEVELS=[
 {n:1,t:"Pengenalan Shorof",ar:"مَدْخَلٌ إِلَى الصَّرْفِ",ex:"Perubahan bentuk kata",
  p:"<b>Shorof</b> adalah ilmu tentang perubahan bentuk kata Arab. Kata terdiri atas <b>huruf asli</b> (akar, mis. ك‑ت‑ب) dan tambahan. Jenis kata: <b>fi'il</b> (kata kerja), <b>isim</b> (kata benda), dan huruf. Shorof mengubah bentuk, bukan susunan kalimat."},
 {n:2,t:"Fi'il Madhi",ar:"الفِعْلُ المَاضِي",ex:"كَتَبَ",p:"Fi'il madhi menunjukkan perbuatan yang sudah terjadi. Contoh: <b lang=ar>كَتَبَ</b> = telah menulis. Bentuk dasarnya berakhir fathah untuk dia (lk)."},
 {n:3,t:"Fi'il Mudhari'",ar:"الفِعْلُ المُضَارِعُ",ex:"يَكْتُبُ",p:"Fi'il mudhari' menunjukkan perbuatan sedang atau akan terjadi. Diawali salah satu huruf <b lang=ar>أ ن ي ت</b>. Contoh: <b lang=ar>يَكْتُبُ</b> = sedang/akan menulis."},
 {n:4,t:"Fi'il Amr",ar:"فِعْلُ الأَمْرِ",ex:"اُكْتُبْ",p:"Fi'il amr adalah perintah. Dibentuk dari mudhari' dengan membuang huruf awal, memberi hamzah wasal, dan mensukun akhir. Contoh: <b lang=ar>اُكْتُبْ</b> = tulislah!"},
 {n:5,t:"Tashrif Istilahi",ar:"التَّصْرِيفُ الاِصْطِلَاحِيُّ",ex:"كَتَبَ – يَكْتُبُ – كِتَابَةً",p:"Tashrif istilahi adalah rangkaian bentuk dasar: madhi → mudhari' → mashdar. Contoh: <b lang=ar>كَتَبَ – يَكْتُبُ – كِتَابَةً</b>."},
 {n:6,t:"Tashrif Lughawi",ar:"التَّصْرِيفُ اللُّغَوِيُّ",ex:"كَتَبَ، كَتَبَا، كَتَبُوا",p:"Tashrif lughawi adalah perubahan satu kata mengikuti pelaku (dhamir): 14 bentuk, dari <b lang=ar>هُوَ</b> sampai <b lang=ar>نَحْنُ</b>. Lihat tabelnya di Laboratorium."},
 {n:7,t:"Wazan Dasar",ar:"الأَوْزَانُ الأَسَاسِيَّةُ",ex:"فَعَلَ، فَعِلَ، فَعُلَ",p:"Wazan (pola) memakai <b lang=ar>ف ع ل</b> sebagai kerangka. Tiga wazan dasar madhi: <b lang=ar>فَعَلَ</b> (كَتَبَ), <b lang=ar>فَعِلَ</b> (عَلِمَ), <b lang=ar>فَعُلَ</b> (حَسُنَ)."},
 {n:8,t:"Isim Fa'il & Maf'ul",ar:"اسْمُ الفَاعِلِ وَاسْمُ المَفْعُولِ",ex:"كَاتِبٌ، مَكْتُوبٌ",p:"Isim fa'il = pelaku, wazan <b lang=ar>فَاعِلٌ</b> (كَاتِبٌ = penulis). Isim maf'ul = yang dikenai, wazan <b lang=ar>مَفْعُولٌ</b> (مَكْتُوبٌ = yang ditulis)."}
];
