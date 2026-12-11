/* Shorof Land: Wazan Bubble, Word X-Ray, Arabic Movie Maker, and Bina' menu refinements. */
(() => {
  const $ = id => document.getElementById(id);
  const escHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toolbar = (back = "") => `<div class="toolbar"><button onclick="location.hash='${back}'">← Kembali</button><button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button></div>`;

  // Keep each classification mission concise (five balanced examples).
  if (typeof binaMatchGroups !== 'undefined') {
    binaMatchGroups.mudhaaf.items = binaMatchGroups.mudhaaf.items.slice(0, 5);
    binaMatchGroups.mahmuz.items = binaMatchGroups.mahmuz.items.slice(0, 5);
    binaMatchGroups.mitsalajwaf.items = [
      binaMatchGroups.mitsalajwaf.items[0], binaMatchGroups.mitsalajwaf.items[1],
      binaMatchGroups.mitsalajwaf.items[2], binaMatchGroups.mitsalajwaf.items[3],
      binaMatchGroups.mitsalajwaf.items[5]
    ];
    binaMatchGroups.naqislafif.items = [
      binaMatchGroups.naqislafif.items[0], binaMatchGroups.naqislafif.items[2],
      binaMatchGroups.naqislafif.items[4], binaMatchGroups.naqislafif.items[6],
      binaMatchGroups.naqislafif.items[7]
    ];
  }

  // ---------- BINA' DETECTIVE: retain only the four classification study cards ----------
  window.binaShowHome = function () {
    const topics = [
      ['mudhaaf','Mudha\'af','Pengulangan huruf asli pada fi’il tsulatsi dan ruba’i.','مَدَّ • زَلْزَلَ'],
      ['mahmuz','Mahmuz','Hamzah asli berada pada fa’, ‘ain, atau lam fi’il.','أَكَلَ • سَأَلَ • قَرَأَ'],
      ['mitsalajwaf','Mitsal dan Ajwaf','Huruf illat berada pada awal atau tengah akar kata.','وَعَدَ • قَالَ • بَاعَ'],
      ['naqislafif','Naqis dan Lafif','Huruf illat berada di akhir atau dua posisi dalam akar kata.','رَمَى • شَوَى • وَقَى']
    ];
    main.innerHTML = `${toolbar()}<section class="hero bina-hero"><small>ARENA 03 • DETEKTIF KLASIFIKASI</small><h1>🔎 Materi Latihan Klasifikasi</h1><p>Pilih materi bina’, amati ciri kata, lalu selesaikan latihan pada setiap kelompok.</p></section>${typeof npc==='function'?npc(13,'idle','Pilih salah satu materi penyelidikan. Perhatikan huruf asli dan letaknya!'):''}<div class="bina-topic-grid bina-only-topics">${topics.map(([id,title,desc,examples],i)=>`<article class="bina-topic-card"><small>MATERI 0${i+1}</small><h3>${title}</h3><p>${desc}</p><div class="bina-topic-examples arabic" lang="ar" dir="rtl">${examples}</div><span>${binaMatchGroups[id].items.length} contoh latihan</span><button onclick="binaOpenMatch('${id}')">Mulai latihan →</button></article>`).join('')}</div>`;
  };
  if (typeof window.binaRenderMatch === 'function') {
    const oldBinaRender = window.binaRenderMatch;
    window.binaRenderMatch = function(groupId) {
      oldBinaRender(groupId);
      const title = main.querySelector('.bina-match-header h1');
      if (title) title.textContent = 'Latihan Materi: ' + (binaMatchGroups[groupId]?.title || 'Klasifikasi');
      const back = main.querySelector('.bina-match-panel')?.previousElementSibling;
      const backButton = main.querySelector('.toolbar button');
      if (backButton) backButton.textContent = '← Materi Klasifikasi';
    };
  }
  if (typeof window.binaCheckMatch === 'function') {
    const oldBinaCheck = window.binaCheckMatch;
    window.binaCheckMatch = function (groupId) {
      oldBinaCheck(groupId);
      const st = binaMatchState?.[groupId];
      if (st?.checked) playSfx(st.correct === binaMatchGroups[groupId].items.length ? 'correct' : 'wrong');
    };
  }

  // ---------- WORD BUILDER: Word X-Ray scanner replaces drag-to-build root exercise ----------
  const scannerWords = [
    {word:'نَصَرَ',root:['ن','ص','ر'],meaning:'menolong',type:'Tsulatsi Mujarrad'},
    {word:'فَتَحَ',root:['ف','ت','ح'],meaning:'membuka',type:'Tsulatsi Mujarrad'},
    {word:'كَتَبَ',root:['ك','ت','ب'],meaning:'menulis',type:'Tsulatsi Mujarrad'},
    {word:'حَمِدَ',root:['ح','م','د'],meaning:'memuji',type:'Tsulatsi Mujarrad'},
    {word:'جَلَسَ',root:['ج','ل','س'],meaning:'duduk',type:'Tsulatsi Mujarrad'},
    {word:'دَحْرَجَ',root:['د','ح','ر','ج'],meaning:'menggelindingkan',type:'Ruba’i Mujarrad'},
    {word:'زَلْزَلَ',root:['ز','ل','ز','ل'],meaning:'mengguncangkan',type:'Ruba’i Mujarrad'},
    {word:'بَعْثَرَ',root:['ب','ع','ث','ر'],meaning:'menghamburkan',type:'Ruba’i Mujarrad'},
    {word:'زَخْرَفَ',root:['ز','خ','ر','ف'],meaning:'menghias',type:'Ruba’i Mujarrad'},
    {word:'بَسْمَلَ',root:['ب','س','م','ل'],meaning:'mengucapkan basmalah',type:'Ruba’i Mujarrad'}
  ];
  const scannerPositions = n => n===3 ? ["Fa’ fi’il","‘Ain fi’il","Lam fi’il"] : ["Fa’ fi’il","‘Ain fi’il","Lam fi’il pertama","Lam fi’il kedua"];
  let scanner = null;
  function scannerHome() {
    main.innerHTML = `${toolbar('#g3')}<section class="wg-banner xray-banner"><div><small>WORD BUILDER • MESIN PEMINDAI</small><h1>🔬 Word X-Ray</h1><p>Kenali huruf asli kata Arab melalui mesin pemindai. Temukan jumlah huruf dan jenis mujarradnya.</p></div><div class="wg-count">5 kata</div></section><section class="panel xray-guide"><h2>Petunjuk pemindaian</h2><ol><li>Perhatikan kata Arab yang masuk ke mesin.</li><li>Tekan huruf akar satu per satu.</li><li>Pilih posisi setiap huruf: fa’, ‘ain, atau lam fi’il.</li><li>Setelah semua huruf dikenali, tekan <b>Jalankan pemindaian</b>.</li><li>Mesin menampilkan jumlah huruf asli dan jenis kata.</li></ol><p>Latihan berisi 5 kata campuran Tsulatsi dan Ruba’i Mujarrad. Tidak ada materi Mazid.</p><button class="xray-start" onclick="xrayStart()">Nyalakan mesin →</button></section>`;
  }
  function scannerStart() {
    scanner = {list:shuffle([...shuffle(scannerWords.filter(q=>q.type==='Tsulatsi Mujarrad')).slice(0,3),...shuffle(scannerWords.filter(q=>q.type==='Ruba’i Mujarrad')).slice(0,2)]),n:0,score:0,selected:null,assignments:[],scanIndex:1,result:null,message:''};
    scannerQuestion();
  }
  function scannerQuestion() {
    const q=scanner.list[scanner.n];
    scanner.assignments=Array(q.root.length).fill(null); scanner.selected=null; scanner.scanIndex=1; scanner.result=null; scanner.message='';
    scannerRender();
  }
  function scannerRender() {
    if (!scanner) return scannerHome();
    if (scanner.n>=scanner.list.length) {
      main.innerHTML=`${toolbar('#g3')}<section class="panel xray-result"><div class="xray-machine-icon">🔬</div><h1>Hasil pemindaian selesai!</h1><div class="xray-score">${scanner.score}/50 poin</div><p>${scanner.score/10} dari 5 kata berhasil dikenali dengan tepat.</p><button onclick="xrayStart()">Pindai lagi</button><button class="alt" onclick="location.hash='#g3'">Kembali ke Word Builder</button></section>`;
      playSfx('win'); return;
    }
    const q=scanner.list[scanner.n], positions=scannerPositions(q.root.length);
    const letters=q.root.map((ch,i)=>i<scanner.scanIndex?`<button class="xray-letter ${scanner.selected===i?'selected':''} ${scanner.assignments[i]!==null?'assigned':''}" onclick="xraySelect(${i})" ${scanner.result?'disabled':''}><span>${escHtml(ch)}</span><small>${scanner.assignments[i]===null?'Tekan huruf':escHtml(positions[scanner.assignments[i]])}</small></button>`:`<span class="xray-letter hidden-letter"><span>؟</span><small>Belum dipindai</small></span>`).join('');
    const positionButtons=scanner.selected===null?'':`<div class="xray-position-picker"><b>Tentukan posisi huruf <span class="arabic" lang="ar">${escHtml(q.root[scanner.selected])}</span></b><div>${positions.map((p,i)=>`<button onclick="xrayAssign(${i})">${p}</button>`).join('')}</div></div>`;
    const allAssigned=scanner.assignments.every(x=>x!==null);
    const answer=q.root.map((_,i)=>i);
    main.innerHTML=`${toolbar('#g3')}<section class="wg-banner xray-banner"><div><small>WORD BUILDER • RAKIT AKAR • WORD X-RAY</small><h1>🔬 Mesin Pemindai Kata</h1><p>SOAL ${scanner.n+1}/5 · Skor ${scanner.score}</p></div><div class="wg-count">${scanner.n+1}/5</div></section><progress class="xray-progress" max="5" value="${scanner.n}"></progress><section class="panel xray-machine"><div class="xray-machine-top"><span>WORD SCANNER 2.0</span><span class="xray-led"></span></div><div class="xray-display"><small>KATA YANG DIPINDAI</small><div class="arabic xray-word" lang="ar" dir="rtl">${escHtml(q.word)}</div><p>Arti: ${escHtml(q.meaning)}</p><div class="xray-beam"></div></div><h2>Mesin menampilkan huruf satu per satu</h2><p class="xray-scan-count">Huruf terdeteksi: ${scanner.assignments.filter(x=>x!==null).length}/${q.root.length} · Terlihat: ${scanner.scanIndex}/${q.root.length}</p><div class="xray-letters" dir="rtl">${letters}</div>${positionButtons}<div class="xray-controls">${scanner.result?`<div class="xray-result-card"><strong>${scanner.result.ok?'✓ Pemindaian berhasil':'Hasil pemindaian'}</strong><p>Jumlah huruf asli: <b>${q.root.length}</b></p><p>Jenis kata: <b>${q.type}</b></p><p>Urutan akar: <span class="arabic" lang="ar" dir="rtl">${q.root.join('')}</span></p><p>${scanner.result.ok?'Hebat! Kamu mengenali semua posisi huruf.':'Perhatikan kembali urutan huruf aslinya. Jawaban yang benar ditampilkan di atas.'}</p><button onclick="xrayNext()">Kata berikutnya →</button></div>`:`<button class="xray-start" onclick="xrayCheck()" ${!allAssigned?'disabled':''}>Jalankan pemindaian</button><button class="alt" onclick="xrayReset()">Ulangi identifikasi</button>`}</div><p class="status" aria-live="polite">${scanner.message}</p></section>`;
  }
  window.xrayStart=scannerStart;
  window.xraySelect=i=>{if(!scanner||scanner.result)return;scanner.selected=i;scannerRender()};
  window.xrayAssign=p=>{if(!scanner||scanner.result||scanner.selected===null)return;const justScanned=scanner.selected;scanner.assignments[justScanned]=p;scanner.selected=null;if(justScanned===scanner.scanIndex-1)scanner.scanIndex=Math.min(scanner.list[scanner.n].root.length,scanner.scanIndex+1);scannerRender()};
  window.xrayReset=()=>{if(!scanner||scanner.result)return;scanner.assignments.fill(null);scanner.selected=null;scanner.scanIndex=1;scannerRender()};
  window.xrayCheck=()=>{if(!scanner||scanner.result||scanner.assignments.some(x=>x===null))return;const q=scanner.list[scanner.n],ok=scanner.assignments.every((v,i)=>v===i);scanner.result={ok};if(ok){scanner.score+=10;xp+=10;points();playSfx('correct')}else playSfx('wrong');scanner.message=ok?'Semua posisi huruf berhasil dikenali!':'Masih ada posisi yang belum tepat. Pelajari hasil pemindaian, lalu lanjutkan.';scannerRender()};
  window.xrayNext=()=>{if(!scanner?.result)return;scanner.n++;scannerQuestion()};

  // ---------- WAZAN EXPLORER: bubble-shooter learning game ----------
  const babData=[
    {madhi:'نَصَرَ',mudhari:'يَنْصُرُ',pattern:'فَعَلَ – يَفْعُلُ',harakat:'damma',symbol:'ُ',label:'Dhammah',bab:1},
    {madhi:'ضَرَبَ',mudhari:'يَضْرِبُ',pattern:'فَعَلَ – يَفْعِلُ',harakat:'kasra',symbol:'ِ',label:'Kasrah',bab:2},
    {madhi:'فَتَحَ',mudhari:'يَفْتَحُ',pattern:'فَعَلَ – يَفْعَلُ',harakat:'fatha',symbol:'َ',label:'Fathah',bab:3},
    {madhi:'حَمِدَ',mudhari:'يَحْمَدُ',pattern:'فَعِلَ – يَفْعَلُ',harakat:'fatha',symbol:'َ',label:'Fathah',bab:4},
    {madhi:'كَرُمَ',mudhari:'يَكْرُمُ',pattern:'فَعُلَ – يَفْعُلُ',harakat:'damma',symbol:'ُ',label:'Dhammah',bab:5},
    {madhi:'حَسِبَ',mudhari:'يَحْسِبُ',pattern:'فَعِلَ – يَفْعِلُ',harakat:'kasra',symbol:'ِ',label:'Kasrah',bab:6}
  ];
  const bubbleTypes=[{id:'fatha',symbol:'بَ',name:'Fathah'},{id:'kasra',symbol:'بِ',name:'Kasrah'},{id:'damma',symbol:'بُ',name:'Dhammah'}];
  let bubble=null;
  function makeBubbles(target) {
    const arr=[];
    for(let i=0;i<35;i++) arr.push(bubbleTypes[Math.floor(Math.random()*3)].id);
    // Ensure every target has a visible cluster to pop.
    for(let i=0;i<5;i++) arr[i]=target;
    return shuffle(arr);
  }
  function bubbleHome() {
    main.innerHTML=`${toolbar()}<section class="wb-hero"><small>WAZAN EXPLORER • WAZAN BUBBLE</small><h1>🫧 Wazan Bubble</h1><p>Tembakkan gelembung harakat yang tepat untuk memecahkan kelompok gelembung dan membuka enam bab wazan.</p></section><section class="panel wb-how"><h2>🎯 Cara bermain</h2><ol><li>Amati pasangan kata Madhi dan Mudhari’ serta pola bab yang ditampilkan.</li><li>Pilih gelembung Fathah, Kasrah, atau Dhammah sebagai peluru.</li><li>Tekan <b>Tembak gelembung</b>. Jawaban tepat memecahkan gelembung sewarna dan memberi +10 XP.</li><li>Jawaban salah mengurangi satu nyawa. Kamu punya tiga nyawa.</li><li>Selesaikan 5 ronde untuk menuntaskan permainan.</li></ol><p>Petunjuk utama: perhatikan harakat ‘ain fi’il pada pola Mudhari’.</p><button onclick="wazanBubbleStart()">Mulai permainan →</button></section>`;
  }
  function bubbleRender() {
    if(!bubble)return bubbleHome();
    if(bubble.round>=bubble.total||bubble.lives<=0)return bubbleFinish();
    const q=bubble.questions[bubble.round];
    const balls=bubble.balls.map((type,i)=>{const t=bubbleTypes.find(x=>x.id===type);return `<span class="wb-ball ${type}" aria-label="Gelembung ${t.name}">${t.symbol}</span>`}).join('');
    const ammo=bubbleTypes.map(t=>`<button class="wb-ammo ${bubble.selected===t.id?'selected':''} ${t.id}" onclick="wazanBubbleSelect('${t.id}')"><span>${t.symbol}</span><small>${t.name}</small></button>`).join('');
    main.innerHTML=`${toolbar()}<section class="wb-game-head"><div><small>WAZAN BUBBLE • RONDE ${bubble.round+1}/${bubble.total}</small><h1>Gelembung Harakat</h1></div><div class="wb-score">★ ${bubble.score} XP</div></section><div class="wb-stats"><span>❤️ ${'♥'.repeat(bubble.lives)}${'♡'.repeat(3-bubble.lives)}</span><span>Bab ${q.bab}</span><span>Rekor ${bubble.score/10}/${bubble.total}</span></div><section class="wb-arena"><div class="wb-target"><small>TEMUKAN HARAKAT ‘AIN FI’IL PADA MUDHARI’</small><div class="wb-words"><span class="arabic" lang="ar">${q.madhi}</span><b>→</b><span class="arabic" lang="ar">${q.mudhari}</span></div><p>Pola: <b class="arabic" lang="ar">${q.pattern}</b></p><button class="wb-listen" onclick="shorofSpeak('${q.madhi} ${q.mudhari}',window.shorofVoiceGender||'female')">🔊 Dengarkan petunjuk</button><div class="wb-voice"><span>Suara pemandu:</span><button data-voice-gender="male" class="${(window.shorofVoiceGender||'female')==='male'?'active':''}" onclick="setShorofVoice('male')">Laki-laki</button><button data-voice-gender="female" class="${(window.shorofVoiceGender||'female')==='female'?'active':''}" onclick="setShorofVoice('female')">Perempuan</button></div></div><div class="wb-bubble-field"><div class="wb-bubble-grid">${balls}</div><div class="wb-mascot" aria-hidden="true">🐙</div><div class="wb-launcher"><div class="wb-launch-bubble ${bubble.selected||'empty'}">${bubble.selected?bubbleTypes.find(t=>t.id===bubble.selected).symbol:'?'}</div><div class="wb-ammo-options">${ammo}</div><button class="wb-shoot" onclick="wazanBubbleShoot()" ${!bubble.selected?'disabled':''}>🚀 Tembak gelembung</button></div></div></section><p class="wb-feedback" role="status">${bubble.message||'Pilih peluru dengan harakat yang cocok, lalu tembak!'}</p>`;
  }
  function bubbleStart(){const questions=shuffle([...babData]).slice(0,5);bubble={round:0,total:5,questions,score:0,lives:3,selected:null,balls:makeBubbles(questions[0].harakat),message:''};bubbleRender()}
  window.wazanBubbleStart=bubbleStart;
  window.wazanBubbleSelect=id=>{if(!bubble||bubble.lives<=0)return;bubble.selected=id;bubbleRender()};
  window.wazanBubbleShoot=()=>{
    if(!bubble||!bubble.selected||bubble.lives<=0)return;
    const q=bubble.questions[bubble.round],shot=bubble.selected;bubble.selected=null;
    playSfx('splash');
    if(shot===q.harakat){bubble.score+=10;xp+=10;points();bubble.balls=bubble.balls.filter(x=>x!==shot);bubble.message=`Mantap! Gelembung ${q.label} pecah. +10 XP.`;playSfx('correct');bubble.round++;if(bubble.round<bubble.total)bubble.balls=makeBubbles(bubble.questions[bubble.round].harakat);}
    else{bubble.lives--;bubble.message=`Belum tepat. Harakat yang dicari adalah ${q.label} (${q.symbol}). Coba lagi.`;playSfx('wrong');bubble.balls.push(shot);}
    bubbleRender();
  };
  function bubbleFinish(){
    if(!bubble)return;
    const won=bubble.round>=bubble.total;
    main.innerHTML=`${toolbar()}<section class="panel wb-finish"><div class="wb-mascot-large">${won?'🐙🏆':'🐙'}</div><h1>${won?'Wazan Bubble selesai!':'Nyawa habis!'}</h1><div class="wb-score-final">${bubble.score}/50 XP</div><p>${bubble.round} dari 5 ronde berhasil diselesaikan.</p><button onclick="wazanBubbleStart()">Main lagi</button><button class="alt" onclick="location.hash=''">Kembali ke Arena</button></section>`;
    if(won)playSfx('win');
  }

  // ---------- Arabic Movie Maker: arrange words to animate a story scene ----------
  const movieScenes=[
    {hint:'Maryam sedang makan apel.',emoji:'👧🍎🍽️',actor:'👧',action:'makan apel',object:'🍎',words:['أَكَلَتْ','مَرْيَمُ','التُّفَّاحَةَ']},
    {hint:'Anak laki-laki sedang minum air.',emoji:'👦🥤💧',actor:'👦',action:'minum air',object:'🥤',words:['شَرِبَ','الْوَلَدُ','الْمَاءَ']},
    {hint:'Siswa sedang membaca buku.',emoji:'🧑‍🎓📖',actor:'🧑‍🎓',action:'membaca buku',object:'📖',words:['قَرَأَ','الطَّالِبُ','الْكِتَابَ']},
    {hint:'Guru sedang membuka pintu.',emoji:'👨‍🏫🚪',actor:'👨‍🏫',action:'membuka pintu',object:'🚪',words:['فَتَحَ','الْمُعَلِّمُ','الْبَابَ']},
    {hint:'Fatimah sedang menulis surat.',emoji:'👩✍️✉️',actor:'👩',action:'menulis surat',object:'✉️',words:['كَتَبَتْ','فَاطِمَةُ','رِسَالَةً']},
    {hint:'Anak kecil sedang bermain di taman.',emoji:'🧒🌳⚽',actor:'🧒',action:'bermain di taman',object:'⚽',words:['لَعِبَ','الطِّفْلُ','فِي','الْحَدِيقَةِ']}
  ];
  let movie=null;
  const normalizeMovieWord = value => String(value ?? '').normalize('NFC').replace(/\u0640/g,'').replace(/\s+/g,' ').trim();
  function movieAnswerIsValid(q, placedWords) {
    const actual = placedWords.map(normalizeMovieWord).join('|');
    const verbFirst = q.words.map(normalizeMovieWord).join('|');
    // Arabic accepts both fi'il-fa'il-maf'ul (VSO) and fa'il-fi'il-maf'ul (SVO) here.
    const subjectFirst = q.words.length >= 3
      ? [q.words[1], q.words[0], ...q.words.slice(2)].map(normalizeMovieWord).join('|')
      : verbFirst;
    return actual === verbFirst || actual === subjectFirst;
  }
  function movieHome(){main.innerHTML=`${toolbar()}<section class="movie-hero"><small>ARABIC MOVIE MAKER • SUTRADARA CERITA</small><h1>🎬 Susun Adegan Cerita</h1><p>Jadilah sutradara. Susun kartu kata Arab untuk menghidupkan ilustrasi menjadi sebuah adegan.</p></section><section class="panel movie-guide"><h2>🎞️ Cara bermain</h2><ol><li>Amati ilustrasi dan petunjuk bahasa Indonesia.</li><li>Susun kartu kata Arab sesuai urutan kalimat.</li><li>Tekan Periksa adegan.</li><li>Jika benar, karakter bergerak sesuai cerita dan adegan berikutnya terbuka.</li><li>Selesaikan lima adegan untuk menamatkan film.</li></ol><button onclick="movieMakerStart()">Mulai membuat film →</button></section>`}
  function movieStart(){movie={n:0,score:0,slots:[],cards:[],checked:false,success:false,message:''};movieQuestion()}
  function movieQuestion(){const q=movieScenes[movie.n];movie.slots=Array(q.words.length).fill(null);movie.cards=shuffle(q.words.map((w,i)=>({w,i})));movie.checked=false;movie.success=false;movie.message='';movieRender()}
  function movieRender(){
    if(!movie)return movieHome();
    if(movie.n>=movieScenes.length){main.innerHTML=`${toolbar()}<section class="panel movie-finish"><div class="movie-film">🎬🏆</div><h1>Film selesai diproduksi!</h1><div class="movie-score">${movie.score}/${movieScenes.length*10} poin</div><p>Kamu berhasil menyusun dan menghidupkan kelima adegan cerita.</p><button onclick="movieMakerStart()">Buat film baru</button><button class="alt" onclick="location.hash=''">Kembali ke Arena</button></section>`;playSfx('win');return}
    const q=movieScenes[movie.n],slots=movie.slots.map((v,i)=>`<button class="movie-slot ${v!==null?'filled':''}" data-slot="${i}" onclick="movieRemove(${i})" ondragover="event.preventDefault()" ondrop="movieDrop(event,${i})" ${movie.checked?'disabled':''}>${v===null?'…':escHtml(movie.cards[v].w)}</button>`).join('');
    const cards=movie.cards.map((c,i)=>`<button class="movie-word" draggable="true" ondragstart="movieDrag(event,${i})" onclick="moviePlace(${i})" ${movie.checked||movie.slots.includes(i)?'disabled':''}>${escHtml(c.w)}</button>`).join('');
    main.innerHTML=`${toolbar()}<section class="movie-hero"><small>ARABIC MOVIE MAKER • ADEGAN ${movie.n+1}/${movieScenes.length}</small><h1>🎬 Arabic Movie Maker</h1><p>Susun kalimat untuk menghidupkan cerita.</p></section><div class="movie-progress"><span>Film ${movie.n+1} dari ${movieScenes.length}</span><b>${movie.score} poin</b></div><progress max="${movieScenes.length}" value="${movie.n}"></progress><section class="panel movie-board"><div class="movie-scene ${movie.success?'is-playing':''}"><div class="movie-scene-art"><span class="movie-actor">${q.actor}</span><span class="movie-object">${q.object}</span><span class="movie-spark">✨</span></div><div class="movie-scene-caption"><small>ILUSTRASI ADEGAN</small><h2>${q.emoji}</h2><p>${q.hint}</p></div></div><p class="movie-instruction">Kartu kata Arab — susun dari kanan:</p><p class="movie-order-note">Dua susunan kalimat yang benar diterima: fi’il–pelaku–objek atau pelaku–fi’il–objek.</p><div class="movie-slots" dir="rtl">${slots}</div><div class="movie-cards" dir="rtl">${cards}</div><div class="movie-actions">${movie.checked?`<div class="movie-feedback ${movie.success?'good':'bad'}">${movie.message}</div>${movie.success?`<button onclick="movieNext()">${movie.n===movieScenes.length-1?'Lihat hasil film':'Adegan berikutnya'} →</button>`:`<button onclick="movieRetry()">Coba susun lagi</button>`}`:`<button onclick="movieCheck()" ${movie.slots.some(x=>x===null)?'disabled':''}>Periksa adegan</button><button class="alt" onclick="movieReset()">Kosongkan susunan</button>`}</div></section>`;
  }
  window.movieMakerStart=movieStart;
  window.moviePlace=i=>{if(!movie||movie.checked||movie.slots.includes(i))return;const slot=movie.slots.indexOf(null);if(slot<0)return;movie.slots[slot]=i;movieRender()};
  window.movieRemove=i=>{if(!movie||movie.checked)return;movie.slots[i]=null;movieRender()};
  window.movieDrag=(e,i)=>{if(movie&&!movie.checked)e.dataTransfer.setData('text/plain',String(i))};
  window.movieDrop=(e,slot)=>{e.preventDefault();if(!movie||movie.checked||movie.slots[slot]!==null)return;const i=Number(e.dataTransfer.getData('text/plain'));if(!Number.isInteger(i)||!movie.cards[i]||movie.slots.includes(i))return;movie.slots[slot]=i;movieRender()};
  window.movieReset=()=>{if(!movie||movie.checked)return;movie.slots.fill(null);movieRender()};
  window.movieCheck=()=>{if(!movie||movie.checked||movie.slots.some(x=>x===null))return;const q=movieScenes[movie.n],placed=movie.slots.map(i=>movie.cards[i].w),ok=movieAnswerIsValid(q,placed);movie.checked=true;movie.success=ok;if(ok){movie.score+=10;xp+=10;points();movie.message='🎉 Susunan kalimat benar! Adegan berhasil direkam dan karakter bergerak sesuai cerita. +10 XP.';playSfx('correct')}else{movie.message='Urutan belum tepat. Susun dari kanan ke kiri, lalu perhatikan pelaku, fi’il, dan objek.';playSfx('wrong')}movieRender()};
  window.movieRetry=()=>{if(!movie)return;movie.slots.fill(null);movie.checked=false;movie.success=false;movie.message='';movieRender()};
  window.movieNext=()=>{if(!movie?.success)return;movie.n++;if(movie.n>=movieScenes.length){movieRender();return;}movieQuestion()};

  // Add selectable male/female Arabic voice to the visual Dhamir Match game.
  if (typeof window.render === 'function') {
    const previousRenderForVoice = window.render;
    window.render = function (g) {
      previousRenderForVoice(g);
      const q = g?.qs?.[g.n];
      if (!q?.visual || typeof visualDhamir === 'undefined') return;
      const el = $('board'+g.i); if (!el) return;
      const word = visualDhamir[q.i][0];
      const current = window.shorofVoiceGender || 'female';
      el.insertAdjacentHTML('afterbegin', `<div class="voice-panel"><strong>🔊 Suara pelafalan:</strong><button data-voice-gender="male" class="${current==='male'?'active':''}" onclick="setShorofVoice('male')">Laki-laki</button><button data-voice-gender="female" class="${current==='female'?'active':''}" onclick="setShorofVoice('female')">Perempuan</button><button onclick="shorofSpeak('${word}',window.shorofVoiceGender||'female')">▶ Dengarkan dhamir</button><span class="voice-note">Pilih suara lalu dengarkan pelafalan.</span></div>`);
    };
  }

  // ---------- Arena home and routes ----------
  function renderWordBuilderHome(){main.innerHTML=`${toolbar()}<section class="hero wg-hero"><small>WORD BUILDER • MUJARRAD</small><h1>Word Builder</h1><p>Rawat kebun kata dan pelajari enam bab Tsulatsi Mujarrad melalui permainan menanam.</p></section><div class="grid"><a class="tile wg-mode" href="#word-garden"><div class="emoji" style="background:#d4eac5">🌻</div><h3>Wazan Garden</h3><p>Pilih benih pola Madhi, siram dengan pola Mudhari’, tumbuhkan enam bunga, lalu panen buah dan XP.</p><strong>Masuk kebun →</strong></a></div>`}
  function renderArenaHome(){
    const keep=[0,1,2,3,4,6];
    main.innerHTML=`<section class="hero"><small>GAME BASED LEARNING • MTs</small><h1>Shorof Land</h1><p>Pilih permainan, kumpulkan XP, dan hidupkan cerita bahasa Arab. Musik latar mulai setelah interaksi pertama.</p></section><h2>Pilih arena permainan</h2><div class="grid">${keep.map(i=>`<a class="tile" href="#g${i}"><div class="emoji">${icons[i]}</div><h3>${escHtml(names[i])}</h3><p>${i===1?'Kereta Huruf Fi’il — 5 soal singkat':i===4?'Wazan Jungle Adventure — jelajahi enam zona bab wazan':i===3?'Wazan Garden — kebun enam bab Tsulatsi Mujarrad':i===2?'Mudha’af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif':i===6?'Cocokkan dhamir dengan pelaku visual':escHtml(desc[i])}</p><strong>Main →</strong></a>`).join('')}<a class="tile movie-home-tile" href="#movie-maker"><div class="emoji">🎬</div><h3>Arabic Movie Maker</h3><p>Susun adegan cerita dengan kartu kata Arab dan gerakkan karakter.</p><strong>Mulai menyutradarai →</strong></a></div>`;
  }
  window.home=renderArenaHome;
  if (typeof window.route==='function') {
    const previousRoute=window.route;
    window.removeEventListener('hashchange',previousRoute);
    window.route=function(){
      const h=location.hash;
      if(h==='#g4'){epoch++;games=[];bubbleHome();}
      else if(h==='#g3'){epoch++;games=[];renderWordBuilderHome();}
      else if(h==='#word-root'){location.hash='#word-garden';}
      else if(h==='#movie-maker'){epoch++;games=[];movieHome();}
      else previousRoute();
    };
    window.addEventListener('hashchange',window.route);
    window.route();
  }
  // The menu already contains all retained games; append the new story studio entry.
  const menu=$('menu');
  if(menu){
    menu.querySelectorAll('a').forEach(a=>{if(a.textContent.includes('Susun Kalimat Arab')||String(a.getAttribute('href')).includes('versus.html'))a.remove();});
    if(!menu.querySelector('[href="#movie-maker"]'))menu.insertAdjacentHTML('beforeend','<a href="#movie-maker">🎬 Arabic Movie Maker</a>');
  }

})();
