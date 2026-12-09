/* Shorof Land: Wazan Bubble, Sortir Koper Wazan, Arabic Movie Maker, and Bina' menu refinements. */
(() => {
  const $ = id => document.getElementById(id);
  const escHtml = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toolbar = (back = "") => `<div class="toolbar"><button onclick="location.hash='${back}'">← Kembali</button><button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button></div>`;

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

  // Airport conveyor: six bab, one animated suitcase per challenge.
  let baggage=null;
  function scannerHome(){
    main.innerHTML=`${toolbar('#g3')}<section class="airport-hero"><small>WORD BUILDER • BANDARA WAZAN</small><h1>✈️ Sortir Koper Wazan</h1><p>Jadilah petugas bandara. Baca pasangan madhi–mudhari’, lalu kirim koper ke jalur bab yang benar.</p></section><section class="panel"><h2>Cara bermain</h2><p>10 koper datang lewat konveyor. Baca harakat ‘ain fi’il pada kedua bentuk, pilih jalur 1–6, dan koper meluncur menuju gerbang. +10 XP untuk jawaban benar pada percobaan pertama. Koper yang salah dapat dicoba lagi.</p><p>Latihan khusus enam bab Tsulatsi Mujarrad.</p><button onclick="airportStart()">Mulai sortir →</button></section>`;
  }
  function airportStart(){const extra=[{madhi:'كَتَبَ',mudhari:'يَكْتُبُ',bab:1},{madhi:'جَلَسَ',mudhari:'يَجْلِسُ',bab:2},{madhi:'ذَهَبَ',mudhari:'يَذْهَبُ',bab:3},{madhi:'سَمِعَ',mudhari:'يَسْمَعُ',bab:4},{madhi:'حَسُنَ',mudhari:'يَحْسُنُ',bab:5},{madhi:'وَرِثَ',mudhari:'يَرِثُ',bab:6}];baggage={list:shuffle([...babData,...shuffle(extra).slice(0,4)]),n:0,score:0,attempts:0,selected:null,done:false,busy:false,msg:''};airportRender()}
  function airportRender(){
    if(baggage.n===10){main.innerHTML=`${toolbar('#g3')}<section class="panel airport-result"><h1>🏆 Semua koper sampai!</h1><p>Skor ${baggage.score}/100 • 10 koper tersortir</p><button onclick="airportStart()">Main lagi</button></section>`;playSfx('win');return}
    const q=baggage.list[baggage.n];
    main.innerHTML=`${toolbar('#g3')}<section class="airport-hero"><small>TERMINAL SHOROF • KOPER ${baggage.n+1}/10</small><h1>Sortir Koper Wazan</h1><p>Skor ${baggage.score} • Temukan bab kata ini.</p></section><progress max="10" value="${baggage.n}"></progress><section class="airport-scene"><div class="airport-wall"><span>✈️ DEPARTURES</span><span>TERMINAL 06</span></div><div class="airport-machine"><div class="airport-screen"><small>MONITOR KOPER</small><div lang="ar" class="arabic">${q.madhi} — ${q.mudhari}</div><div>Perhatikan harakat ‘ain fi’il</div></div><div class="airport-lights"><i></i><i></i></div></div><div class="airport-belt"><div class="airport-suitcase ${baggage.done?'arrived':''}"><i></i><span lang="ar">${q.madhi}</span></div></div><div class="airport-gates">${babData.map(d=>`<button class="airport-gate ${baggage.selected===d.bab?(baggage.done?'good':'wrong'):''}" onclick="airportChoose(${d.bab})" ${baggage.done||baggage.busy?'disabled':''}><small>JALUR ${d.bab}</small><span lang="ar">${d.pattern}</span></button>`).join('')}</div></section><section class="panel"><p role="status">${baggage.msg||'Pilih jalur koper yang sesuai.'}</p>${baggage.done?'<button onclick="airportNext()">Koper berikutnya →</button>':''}</section>`;
  }
  window.airportStart=airportStart;
  window.airportChoose=i=>{if(!baggage||baggage.done||baggage.busy)return;const q=baggage.list[baggage.n];baggage.selected=i;baggage.attempts++;if(i!==q.bab){baggage.msg='Jalur belum sesuai. Bandingkan harakat ‘ain fi’il pada madhi dan mudhari’.';playSfx('wrong');airportRender();return}baggage.busy=true;const bag=main.querySelector('.airport-suitcase'),gate=main.querySelectorAll('.airport-gate')[i-1];const st=baggage,e=epoch;const a=bag.getBoundingClientRect(),b=gate.getBoundingClientRect();bag.animate([{transform:'translate(0,0)'},{transform:`translate(${b.x+b.width/2-a.x-a.width/2}px,${b.y+b.height/2-a.y-a.height/2}px) scale(.55)`,opacity:.3}],{duration:650,fill:'forwards'});main.querySelectorAll('.airport-gate').forEach(x=>x.disabled=true);setTimeout(()=>{if(e!==epoch||st!==baggage)return;baggage.busy=false;baggage.done=true;if(baggage.attempts===1){baggage.score+=10;xp+=10;points()}baggage.msg=`✓ Bab ${q.bab} — ${babData[q.bab-1].pattern}. ${baggage.attempts===1?'+10 XP':'Koper berhasil dikoreksi.'}`;playSfx('correct');airportRender()},650)};
  window.airportNext=()=>{if(!baggage?.done)return;baggage.n++;baggage.attempts=0;baggage.selected=null;baggage.done=false;baggage.msg='';airportRender()};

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
    const board=shuffle(arr);
    const bottom=shuffle([target,...bubbleTypes.map(t=>t.id),target,target,target]);
    board.splice(28,7,...bottom);return board;
  }
  function bubbleHome() {
    main.innerHTML=`${toolbar()}<section class="wb-hero"><small>WAZAN EXPLORER • WAZAN BUBBLE</small><h1>🫧 Wazan Bubble</h1><p>Tembakkan gelembung harakat yang tepat untuk memecahkan kelompok gelembung dan membuka enam bab wazan.</p></section><section class="panel wb-how"><h2>🎯 Cara bermain</h2><ol><li>Amati pasangan kata Madhi dan Mudhari’ serta pola bab yang ditampilkan.</li><li>Pilih gelembung Fathah, Kasrah, atau Dhammah sebagai peluru.</li><li>Arahkan gurita dengan ← / →, tombol layar, atau klik kolom. Tekan ↑ / Enter / Spasi atau tombol Tembak. Peluru harus cocok dengan harakat soal dan gelembung terbawah kolom. Salah sasaran dengan peluru benar bisa diulang tanpa kehilangan nyawa.</li><li>Jawaban salah mengurangi satu nyawa. Kamu punya tiga nyawa.</li><li>Selesaikan 10 ronde untuk menuntaskan permainan.</li></ol><p>Petunjuk utama: perhatikan harakat ‘ain fi’il pada pola Mudhari’.</p><button onclick="wazanBubbleStart()">Mulai permainan →</button></section>`;
  }
  function bubbleRender() {
    if(!bubble)return bubbleHome();
    if(bubble.round>=10||bubble.lives<=0)return bubbleFinish();
    const q=babData[bubble.round%6];
    const balls=bubble.balls.map((type,i)=>{const t=bubbleTypes.find(x=>x.id===type);return `<button type="button" class="wb-ball ${type} ${i%7===bubble.col?'aimed':''}" data-col="${i%7}" onclick="wazanBubbleAim(${i%7})" aria-label="Kolom ${i%7+1}, ${t.name}">${t.symbol}</button>`}).join('');
    const ammo=bubbleTypes.map(t=>`<button class="wb-ammo ${bubble.selected===t.id?'selected':''} ${t.id}" onclick="wazanBubbleSelect('${t.id}')"><span>${t.symbol}</span><small>${t.name}</small></button>`).join('');
    main.innerHTML=`${toolbar()}<section class="wb-game-head"><div><small>WAZAN BUBBLE • RONDE ${bubble.round+1}/10</small><h1>Gelembung Harakat</h1></div><div class="wb-score">★ ${bubble.score} XP</div></section><div class="wb-stats"><span>❤️ ${'♥'.repeat(bubble.lives)}${'♡'.repeat(3-bubble.lives)}</span><span>Bab ${q.bab}</span><span>Rekor ${bubble.score/10}/10</span></div><section class="wb-arena"><div class="wb-target"><small>TEMUKAN HARAKAT ‘AIN FI’IL PADA MUDHARI’</small><div class="wb-words"><span class="arabic" lang="ar">${q.madhi}</span><b>→</b><span class="arabic" lang="ar">${q.mudhari}</span></div><p>Pola: <b class="arabic" lang="ar">${q.pattern}</b></p><button class="wb-listen" onclick="shorofSpeak('${q.madhi} ${q.mudhari}',window.shorofVoiceGender||'female')">🔊 Dengarkan petunjuk</button><div class="wb-voice"><span>Suara pemandu:</span><button data-voice-gender="male" class="${(window.shorofVoiceGender||'female')==='male'?'active':''}" onclick="setShorofVoice('male')">Laki-laki</button><button data-voice-gender="female" class="${(window.shorofVoiceGender||'female')==='female'?'active':''}" onclick="setShorofVoice('female')">Perempuan</button></div></div><div class="wb-bubble-field"><div class="wb-aim-board"><div class="wb-bubble-grid">${balls}</div><div class="wb-aim-lane"><div class="wb-aim-marker" style="left:${(bubble.col+.5)*100/7}%"><span class="wb-aim-line"></span><span class="wb-mascot" aria-hidden="true">🐙</span></div></div></div><div class="wb-direction"><button onclick="wazanBubbleMove(-1)" aria-label="Geser kiri">← Kiri</button><span id="wb-column">Kolom ${bubble.col+1}/7</span><button onclick="wazanBubbleMove(1)" aria-label="Geser kanan">Kanan →</button></div><div class="wb-launcher"><div class="wb-launch-bubble ${bubble.selected||'empty'}">${bubble.selected?bubbleTypes.find(t=>t.id===bubble.selected).symbol:'?'}</div><div class="wb-ammo-options">${ammo}</div><button class="wb-shoot" onclick="wazanBubbleShoot()" ${!bubble.selected?'disabled':''}>🚀 Tembak gelembung</button></div></div></section><p class="wb-feedback" role="status">${bubble.message||'Pilih peluru, arahkan ke gelembung terbawah yang sewarna, lalu tembak. ← → arah, ↑ tembak, ↓ ganti peluru.'}</p>`;
  }
  function bubbleStart(){bubble={round:0,score:0,lives:3,selected:null,col:3,busy:false,balls:makeBubbles(babData[0].harakat),message:''};bubbleRender()}
  window.wazanBubbleStart=bubbleStart;
  window.wazanBubbleSelect=id=>{if(!bubble||bubble.lives<=0||bubble.busy)return;bubble.selected=id;bubbleRender()};
  window.wazanBubbleAim=col=>{if(!bubble||bubble.busy||!main.querySelector('.wb-aim-marker'))return;bubble.col=Math.max(0,Math.min(6,col));main.querySelector('.wb-aim-marker').style.left=(bubble.col+.5)*100/7+'%';main.querySelector('#wb-column').textContent=`Kolom ${bubble.col+1}/7`;main.querySelectorAll('.wb-ball').forEach(el=>el.classList.toggle('aimed',Number(el.dataset.col)===bubble.col))};
  window.wazanBubbleMove=dir=>{if(bubble)window.wazanBubbleAim(bubble.col+dir)};
  document.addEventListener('keydown',e=>{if(location.hash!=='#g4'||!main.querySelector('.wb-aim-marker')||e.altKey||e.ctrlKey||e.metaKey)return;if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)){if((e.key==='Enter'||e.key===' ')&&e.target.closest('button,a')&&!e.target.closest('.wb-direction'))return;e.preventDefault();if(e.key==='ArrowLeft')window.wazanBubbleMove(-1);else if(e.key==='ArrowRight')window.wazanBubbleMove(1);else if(e.key==='ArrowDown'){const ids=bubbleTypes.map(x=>x.id);window.wazanBubbleSelect(ids[(ids.indexOf(bubble.selected)+1)%3])}else if(!e.repeat)window.wazanBubbleShoot()}});
  window.wazanBubbleShoot=()=>{
    if(!bubble||!bubble.selected||bubble.lives<=0||bubble.busy||!main.querySelector('.wb-aim-marker'))return;
    const q=babData[bubble.round%6],shot=bubble.selected,hit=28+bubble.col,st=bubble,e=epoch;
    bubble.busy=true; const marker=main.querySelector('.wb-aim-marker'),target=main.querySelectorAll('.wb-ball')[hit];const a=marker.getBoundingClientRect(),b=target.getBoundingClientRect(),pellet=document.createElement('span');pellet.className='wb-ball wb-projectile '+shot;pellet.textContent=bubbleTypes.find(t=>t.id===shot).symbol;pellet.style.left=(a.x+a.width/2)+'px';pellet.style.top=(a.y+a.height/2)+'px';document.body.append(pellet);pellet.animate([{transform:'translate(-50%,-50%)'},{transform:`translate(calc(-50% + ${b.x+b.width/2-a.x-a.width/2}px),calc(-50% + ${b.y+b.height/2-a.y-a.height/2}px))`}],{duration:300,fill:'forwards'});playSfx('splash');
    setTimeout(()=>{pellet.remove();if(st!==bubble||e!==epoch)return; bubble.busy=false;
    if(shot!==q.harakat){bubble.lives--;bubble.selected=null;bubble.message=`Belum tepat. Harakat yang dicari adalah ${q.label}.`;playSfx('wrong');bubbleRender();return}
    if(bubble.balls[hit]!==shot){bubble.message='Peluru benar, tetapi sasaran berbeda. Geser ke gelembung sewarna di baris terbawah.';playSfx('wrong');bubbleRender();return}
    target.classList.add('wb-pop');bubble.score+=10;xp+=10;points();bubble.message=`Mantap! Gelembung ${q.label} pecah. +10 XP.`;playSfx('correct');bubble.busy=true;setTimeout(()=>{if(st!==bubble||e!==epoch)return;bubble.busy=false;bubble.selected=null;bubble.round++;if(bubble.round<10)bubble.balls=makeBubbles(babData[bubble.round%6].harakat);bubbleRender()},250)},310);
  };
  function bubbleFinish(){
    if(!bubble)return;
    const won=bubble.round>=10;
    main.innerHTML=`${toolbar()}<section class="panel wb-finish"><div class="wb-mascot-large">${won?'🐙🏆':'🐙'}</div><h1>${won?'Wazan Bubble selesai!':'Nyawa habis!'}</h1><div class="wb-score-final">${bubble.score}/100 XP</div><p>${bubble.round} dari 10 ronde berhasil diselesaikan.</p><button onclick="wazanBubbleStart()">Main lagi</button><button class="alt" onclick="location.hash=''">Kembali ke Arena</button></section>`;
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
  function movieHome(){main.innerHTML=`${toolbar()}<section class="movie-hero"><small>ARABIC MOVIE MAKER • SUTRADARA CERITA</small><h1>🎬 Susun Adegan Cerita</h1><p>Jadilah sutradara. Susun kartu kata Arab untuk menghidupkan ilustrasi menjadi sebuah adegan.</p></section><section class="panel movie-guide"><h2>🎞️ Cara bermain</h2><ol><li>Amati ilustrasi dan petunjuk bahasa Indonesia.</li><li>Susun kartu kata Arab sesuai urutan kalimat.</li><li>Tekan Periksa adegan.</li><li>Jika benar, karakter bergerak sesuai cerita dan adegan berikutnya terbuka.</li><li>Selesaikan enam adegan untuk menamatkan film.</li></ol><button onclick="movieMakerStart()">Mulai membuat film →</button></section>`}
  function movieStart(){movie={n:0,score:0,slots:[],cards:[],checked:false,success:false,message:''};movieQuestion()}
  function movieQuestion(){const q=movieScenes[movie.n];movie.slots=Array(q.words.length).fill(null);movie.cards=shuffle(q.words.map((w,i)=>({w,i})));movie.checked=false;movie.success=false;movie.message='';movieRender()}
  function movieRender(){
    if(!movie)return movieHome();
    if(movie.n>=movieScenes.length){main.innerHTML=`${toolbar()}<section class="panel movie-finish"><div class="movie-film">🎬🏆</div><h1>Film selesai diproduksi!</h1><div class="movie-score">${movie.score}/${movieScenes.length*10} poin</div><p>Kamu berhasil menyusun dan menghidupkan keenam adegan cerita.</p><button onclick="movieMakerStart()">Buat film baru</button><button class="alt" onclick="location.hash=''">Kembali ke Arena</button></section>`;playSfx('win');return}
    const q=movieScenes[movie.n],slots=movie.slots.map((v,i)=>`<button class="movie-slot ${v!==null?'filled':''}" data-slot="${i}" onclick="movieRemove(${i})" ondragover="event.preventDefault()" ondrop="movieDrop(event,${i})" ${movie.checked?'disabled':''}>${v===null?'…':escHtml(movie.cards[v].w)}</button>`).join('');
    const cards=movie.cards.map((c,i)=>`<button class="movie-word" draggable="true" ondragstart="movieDrag(event,${i})" onclick="moviePlace(${i})" ${movie.checked||movie.slots.includes(i)?'disabled':''}>${escHtml(c.w)}</button>`).join('');
    main.innerHTML=`${toolbar()}<section class="movie-hero"><small>ARABIC MOVIE MAKER • ADEGAN ${movie.n+1}/${movieScenes.length}</small><h1>🎬 Arabic Movie Maker</h1><p>Susun kalimat untuk menghidupkan cerita.</p></section><div class="movie-progress"><span>Film ${movie.n+1} dari ${movieScenes.length}</span><b>${movie.score} poin</b></div><progress max="${movieScenes.length}" value="${movie.n}"></progress><section class="panel movie-board"><div class="movie-scene ${movie.success?'is-playing':''}"><div class="movie-scene-art"><span class="movie-actor">${q.actor}</span><span class="movie-object">${q.object}</span><span class="movie-spark">✨</span></div><div class="movie-scene-caption"><small>ILUSTRASI ADEGAN</small><h2>${q.emoji}</h2><p>${q.hint}</p></div></div><p class="movie-instruction">Kartu kata Arab — susun dari kanan:</p><div class="movie-slots" dir="rtl">${slots}</div><div class="movie-cards" dir="rtl">${cards}</div><div class="movie-actions">${movie.checked?`<div class="movie-feedback ${movie.success?'good':'bad'}">${movie.message}</div>${movie.success?`<button onclick="movieNext()">${movie.n===movieScenes.length-1?'Lihat hasil film':'Adegan berikutnya'} →</button>`:`<button onclick="movieRetry()">Coba susun lagi</button>`}`:`<button onclick="movieCheck()" ${movie.slots.some(x=>x===null)?'disabled':''}>Periksa adegan</button><button class="alt" onclick="movieReset()">Kosongkan susunan</button>`}</div></section>`;
  }
  window.movieMakerStart=movieStart;
  window.moviePlace=i=>{if(!movie||movie.checked||movie.slots.includes(i))return;const slot=movie.slots.indexOf(null);if(slot<0)return;movie.slots[slot]=i;movieRender()};
  window.movieRemove=i=>{if(!movie||movie.checked)return;movie.slots[i]=null;movieRender()};
  window.movieDrag=(e,i)=>{if(movie&&!movie.checked)e.dataTransfer.setData('text/plain',String(i))};
  window.movieDrop=(e,slot)=>{e.preventDefault();if(!movie||movie.checked||movie.slots[slot]!==null)return;const i=Number(e.dataTransfer.getData('text/plain'));if(!Number.isInteger(i)||!movie.cards[i]||movie.slots.includes(i))return;movie.slots[slot]=i;movieRender()};
  window.movieReset=()=>{if(!movie||movie.checked)return;movie.slots.fill(null);movieRender()};
  window.movieCheck=()=>{if(!movie||movie.checked||movie.slots.some(x=>x===null))return;const q=movieScenes[movie.n],ok=movie.slots.map(i=>movie.cards[i].w).join('|')===q.words.join('|');movie.checked=true;movie.success=ok;if(ok){movie.score+=10;xp+=10;points();movie.message='🎉 Adegan berhasil direkam! Karakter bergerak sesuai kalimat. +10 XP.';playSfx('correct')}else{movie.message='Urutan kalimat belum tepat. Perhatikan siapa pelaku dan apa yang dilakukan.';playSfx('wrong')}movieRender()};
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
  function renderWordBuilderHome(){main.innerHTML=`${toolbar()}<section class="hero wg-hero"><small>WORD BUILDER • MUJARRAD</small><h1>Word Builder</h1><p>Sortir koper berdasarkan enam bab wazan dan rawat kebun kata.</p></section><div class="grid"><a class="tile wg-mode" href="#word-root"><div class="emoji" style="background:#dce9f7">✈️</div><h3>Sortir Koper Wazan</h3><p>Antarkan koper Arab ke enam jalur bab wazan yang benar.</p><strong>Masuk bandara →</strong></a><a class="tile wg-mode" href="#word-garden"><div class="emoji" style="background:#d4eac5">🌻</div><h3>Wazan Garden</h3><p>Tanam benih Madhi, siram dengan Mudhari’, lalu panen bunga dan buah.</p><strong>Masuk kebun →</strong></a></div>`}
  function renderArenaHome(){
    const keep=[0,1,2,3,4,6];
    main.innerHTML=`<section class="hero"><small>GAME BASED LEARNING • MTs</small><h1>Shorof Land</h1><p>Pilih permainan, kumpulkan XP, dan hidupkan cerita bahasa Arab. Musik latar mulai setelah interaksi pertama.</p></section><div class="avatar-picker">${typeof person==='function'?person(3,'idle',avatar):'🌟'}<div><strong>Halo, ${escHtml(avatar||'Pemain')}!</strong><p><a href="#avatars">Buka Avatar Studio →</a></p></div></div><h2>Pilih arena permainan</h2><div class="grid">${keep.map(i=>`<a class="tile" href="#g${i}"><div class="emoji">${icons[i]}</div><h3>${escHtml(names[i])}</h3><p>${i===4?'Wazan Bubble — tembak gelembung harakat':i===3?'Sortir Koper Wazan dan Wazan Garden':i===2?'Mudha’af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif':i===6?'Cocokkan dhamir dengan pelaku visual':escHtml(desc[i])}</p><strong>Main →</strong></a>`).join('')}<a class="tile movie-home-tile" href="#movie-maker"><div class="emoji">🎬</div><h3>Arabic Movie Maker</h3><p>Susun adegan cerita dengan kartu kata Arab dan gerakkan karakter.</p><strong>Mulai menyutradarai →</strong></a></div>`;
  }
  window.home=renderArenaHome;
  if (typeof window.route==='function') {
    const previousRoute=window.route;
    window.removeEventListener('hashchange',previousRoute);
    window.route=function(){
      const h=location.hash;
      if(h==='#g4'){epoch++;games=[];bubbleHome();}
      else if(h==='#g3'){epoch++;games=[];renderWordBuilderHome();}
      else if(h==='#word-root'){epoch++;games=[];scannerHome();}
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
