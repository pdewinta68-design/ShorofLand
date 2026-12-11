/* Wazan Explorer — Wazan Jungle Adventure.
   Original Shorof Land board-game experience; uses the active profile, XP and local rewards. */
(() => {
  'use strict';
  const mainEl = document.getElementById('main');
  const chapters = [
    { bab:1, madhi:'نَصَرَ', mudhari:'يَنْصُرُ', pattern:'فَعَلَ – يَفْعُلُ', meaning:'menolong', zone:'Hutan Dhammah', color:'emerald' },
    { bab:2, madhi:'ضَرَبَ', mudhari:'يَضْرِبُ', pattern:'فَعَلَ – يَفْعِلُ', meaning:'memukul', zone:'Lembah Kasrah', color:'blue' },
    { bab:3, madhi:'فَتَحَ', mudhari:'يَفْتَحُ', pattern:'فَعَلَ – يَفْعَلُ', meaning:'membuka', zone:'Gerbang Fathah', color:'gold' },
    { bab:4, madhi:'حَمِدَ', mudhari:'يَحْمَدُ', pattern:'فَعِلَ – يَفْعَلُ', meaning:'memuji', zone:'Bukit Hamd', color:'rose' },
    { bab:5, madhi:'كَرُمَ', mudhari:'يَكْرُمُ', pattern:'فَعُلَ – يَفْعُلُ', meaning:'mulia', zone:'Hutan Kemuliaan', color:'violet' },
    { bab:6, madhi:'حَسِبَ', mudhari:'يَحْسِبُ', pattern:'فَعِلَ – يَفْعِلُ', meaning:'menghitung', zone:'Puncak Hikmah', color:'teal' }
  ];
  const difficulty = {
    easy:   { label:'Easy', xp:10, score:10, coins:4, stars:1, hint:true },
    normal: { label:'Normal', xp:15, score:15, coins:7, stars:1, hint:false },
    hard:   { label:'Hard', xp:20, score:20, coins:10, stars:2, hint:false }
  };
  const specialTiles = {
    2:'bonus', 4:'gate', 5:'trap', 8:'chest', 9:'gate',
    12:'bonus', 14:'gate', 15:'trap', 18:'chest', 19:'gate',
    22:'bonus', 24:'gate', 25:'trap', 28:'chest', 29:'gate'
  };
  const specialInfo = {
    bonus:{icon:'✨',label:'Petak bonus'},
    trap:{icon:'🕸️',label:'Jebakan'},
    chest:{icon:'🧰',label:'Peti harta'},
    gate:{icon:'🚪',label:'Gerbang bab'}
  };
  const diceFaces = ['','⚀','⚁','⚂','⚃','⚄','⚅'];
  const typeNames = ['Tebak Mudhari’','Tentukan Bab','Lengkapi Pola','Cocokkan Pasangan','Temukan Kesalahan'];
  let selectedDifficulty = 'normal';
  let game = null;
  let motionId = 0;

  const escHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const shuffleLocal = arr => {
    const a = [...arr];
    for (let i=a.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  };
  const activeProfile = () => window.SHOROF_PROFILE || (()=>{try{return JSON.parse(localStorage.getItem('shorofland-profile-v1')||'null')}catch{return null}})();
  const playerName = () => activeProfile()?.name || 'Penjelajah';
  const studentStats = () => window.ShoroStudentStore?.summary(activeProfile()) || {xp:0,coins:0,stars:0};
  const storeCoins = n => window.ShoroStudentStore?.addCoins(n,activeProfile());
  const storeStars = n => window.ShoroStudentStore?.addStars(n,activeProfile());
  const bestKeyFor = level => `wazan-jungle-${level}`;
  const storeBest = (n,level=selectedDifficulty) => window.ShoroStudentStore?.setBest(bestKeyFor(level),n,activeProfile());
  const bestScore = (level=selectedDifficulty) => window.ShoroStudentStore?.getBest(bestKeyFor(level),activeProfile()) || 0;
  const toolbar = () => `<div class="toolbar wj-toolbar"><button type="button" onclick="location.hash=''">← Kembali ke Arena</button><button type="button" onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button></div>`;
  const avatarToken = () => {
    try {
      const allowed = ['Zaid','Aisyah','Umar','Maryam','Hasan','Fatimah','Ali','Khadijah','Yusuf','Hafshah','Bilal','Salma','Hamzah','Nadia','Faris','Hana'];
      const saved = (typeof avatar !== 'undefined' && avatar) || localStorage.getItem('shorof-avatar') || 'Zaid';
      const avatarName = allowed.includes(saved) ? saved : 'Zaid';
      if (typeof window.person === 'function') return `<span class="wj-avatar">${window.person(14,'idle',avatarName)}</span>`;
    } catch (_) {}
    return '<span class="wj-avatar-fallback">🧭</span>';
  };

  function home() {
    game = null;
    const best = bestScore(selectedDifficulty);
    const bestMax = game ? game.total * difficulty[game.difficulty].score : 5 * difficulty[selectedDifficulty].score;
    const stats = studentStats();
    mainEl.innerHTML = `${toolbar()}
      <section class="hero wj-hero">
        <small>WAZAN EXPLORER • PETUALANGAN ENAM BAB</small>
        <h1>🌿 Wazan Jungle Adventure</h1>
        <p>Jelajahi enam zona wazan, lempar dadu, gerakkan pion, dan taklukkan tantangan shorof di setiap petak.</p>
      </section>
      <section class="wj-intro panel">
        <div class="wj-intro-art"><span>🌴</span><span>🗺️</span><span>🦜</span><span>🌳</span></div>
        <h2>Siap memasuki hutan wazan?</h2>
        <p>Setiap zona mewakili satu bab Tsulatsi Mujarrad. Setiap lemparan dadu membawamu ke petak baru dan membuka soal sesuai bab yang kamu singgahi.</p>
        <div class="wj-difficulty" role="group" aria-label="Pilih tingkat kesulitan">
          ${Object.entries(difficulty).map(([key,d])=>`<button type="button" class="${selectedDifficulty===key?'selected':''}" onclick="wazanJungleDifficulty('${key}')"><strong>${d.label}</strong><small>${d.xp} XP per jawaban benar</small></button>`).join('')}
        </div>
        <div class="wj-home-stats">
          <span>🏆 Rekor ${difficulty[selectedDifficulty].label} <b>${best}/${bestMax}</b></span>
          <span>⭐ Bintang <b>${stats.stars||0}</b></span>
          <span>🪙 Koin <b>${stats.coins||0}</b></span>
        </div>
        <button class="wj-start" type="button" onclick="wazanJungleStart()">Mulai petualangan →</button>
      </section>
      <section class="wj-zone-preview">
        <h2>Enam zona perjalanan</h2>
        <div class="wj-zone-list">${chapters.map(c=>`<article class="wj-zone-card ${c.color}"><small>BAB ${c.bab}</small><b>${c.pattern}</b><span>${c.zone}</span></article>`).join('')}</div>
      </section>
      <section class="panel wj-rules">
        <h2>📖 Cara bermain</h2>
        <ol>
          <li>Pilih tingkat kesulitan Easy, Normal, atau Hard.</li>
          <li>Tekan tombol dadu. Pion akan berjalan sesuai angka 1–6.</li>
          <li>Perhatikan zona dan bab wazan pada petak tempat pion berhenti.</li>
          <li>Jawab satu soal yang muncul. Soal dapat berupa tebak mudhari’, menentukan bab, melengkapi pola, mencocokkan pasangan, atau menemukan kesalahan.</li>
          <li>Kumpulkan XP, skor, koin, dan bintang. Perhatikan petak bonus, jebakan, gerbang bab, dan peti harta.</li>
          <li>Selesaikan 5 soal untuk menuntaskan perjalanan. Pembahasan pola ditampilkan setelah setiap jawaban.</li>
        </ol>
      </section>`;
  }

  function makeQuestion(chapterIndex, turn) {
    const c = chapters[chapterIndex];
    const type = turn % 5;
    const allPairs = chapters.map(x => `${x.madhi} – ${x.mudhari}`);
    let prompt='', options=[], answer='', explanation='';
    if (type === 0) {
      prompt = `Apa bentuk mudhari’ dari ${c.madhi}?`;
      answer = c.mudhari;
      options = chapters.map(x=>x.mudhari);
      explanation = `${c.madhi} menjadi ${c.mudhari}. Pasangan polanya adalah ${c.pattern} (Bab ${c.bab}).`;
    } else if (type === 1) {
      prompt = `Pasangan ${c.madhi} – ${c.mudhari} termasuk bab wazan ke berapa?`;
      answer = String(c.bab);
      options = ['1','2','3','4','5','6'];
      explanation = `Ini Bab ${c.bab}: ${c.pattern}. Contohnya ${c.madhi} – ${c.mudhari} yang berarti ${c.meaning}.`;
    } else if (type === 2) {
      const isMadhiFirst = turn % 2 === 0;
      prompt = isMadhiFirst ? `Lengkapi pola mudhari’ untuk ${c.pattern.split(' – ')[0]} – …` : `Lengkapi pola madhi untuk … – ${c.pattern.split(' – ')[1]}`;
      answer = isMadhiFirst ? c.pattern.split(' – ')[1] : c.pattern.split(' – ')[0];
      options = [...new Set(chapters.map(x=>isMadhiFirst?x.pattern.split(' – ')[1]:x.pattern.split(' – ')[0]))];
      explanation = `Pola Bab ${c.bab} adalah ${c.pattern}. Perhatikan harakat ‘ain fi’il pada madhi dan mudhari’.`;
    } else if (type === 3) {
      prompt = `Pilih pasangan madhi–mudhari’ yang tepat untuk arti “${c.meaning}”.`;
      answer = `${c.madhi} – ${c.mudhari}`;
      options = allPairs;
      explanation = `${answer} merupakan pasangan Bab ${c.bab} dengan pola ${c.pattern}.`;
    } else {
      prompt = `Temukan pasangan madhi–mudhari’ yang keliru.`;
      const other = chapters[(chapterIndex+1)%chapters.length];
      answer = `${c.madhi} – ${other.mudhari}`;
      options = shuffleLocal([
        `${chapters[(chapterIndex+2)%6].madhi} – ${chapters[(chapterIndex+2)%6].mudhari}`,
        `${chapters[(chapterIndex+3)%6].madhi} – ${chapters[(chapterIndex+3)%6].mudhari}`,
        `${chapters[(chapterIndex+4)%6].madhi} – ${chapters[(chapterIndex+4)%6].mudhari}`,
        answer
      ]);
      explanation = `Pasangan yang keliru adalah ${answer}. Pasangan yang benar untuk Bab ${c.bab} ialah ${c.madhi} – ${c.mudhari}, berpola ${c.pattern}.`;
    }
    const unique = [...new Set(options)];
    let arranged = shuffleLocal(unique);
    const level = game?.difficulty || selectedDifficulty;
    const maxOptions = level === 'easy' ? 3 : level === 'normal' ? 4 : 6;
    if (arranged.length > maxOptions) {
      const correctOption = arranged.find(value => value === answer);
      arranged = shuffleLocal([correctOption, ...arranged.filter(value => value !== answer).slice(0,maxOptions-1)]);
    }
    return {
      chapter:c, typeName:typeNames[type], prompt, answer,
      options:arranged.map(value=>({value,label:value})),
      explanation,
      hint: type===0 ? 'Ingat bentuk mudhari’ pada contoh bab ini.' : `Perhatikan harakat ‘ain fi’il pada pola Bab ${c.bab}.`
    };
  }

  function start() {
    motionId++;
    game = {
      turn:0, total:5, position:-1, dice:0, status:'ready',
      difficulty:selectedDifficulty, score:0, errors:0, correct:0,
      question:null, chapterIndex:0, selected:null, special:'',
      specialMessage:'', coinsEarned:0, starsEarned:0, moveTarget:-1
    };
    render();
  }

  function boardMarkup() {
    const cells = [];
    for (let i=0;i<30;i++) {
      const row = Math.floor(i/6);
      const col = row%2===0 ? i%6 : 5-(i%6);
      const zone = Math.floor(i/5);
      const special = specialTiles[i] || '';
      const info = special ? specialInfo[special] : null;
      const isPawn = game.position === i;
      const cellContent = `
        <span class="wj-cell-no">${i+1}</span>
        ${info ? `<span class="wj-cell-special" title="${info.label}">${info.icon}</span>` : `<span class="wj-cell-leaf">🍃</span>`}
        ${isPawn ? avatarToken() : ''}
      `;
      cells.push(`<div class="wj-cell zone-${zone+1} ${special?'special-'+special:''} ${isPawn?'has-pawn':''}" style="grid-row:${row+1};grid-column:${col+1}" aria-label="Petak ${i+1}, Bab ${zone+1}">${cellContent}</div>`);
    }
    return `<div class="wj-board-wrap"><div class="wj-start-point"><b>START</b><span>🚩</span></div><div class="wj-board">${cells.join('')}</div><div class="wj-finish-point"><b>FINISH</b><span>🏆</span></div></div>`;
  }

  function zonesMarkup() {
    return `<div class="wj-zone-strip">${chapters.map((c,i)=>`<div class="wj-zone-pill ${c.color} ${game && game.chapterIndex===i && game.status!=='ready'?'active':''}"><small>BAB ${c.bab}</small><b>${c.pattern}</b></div>`).join('')}</div>`;
  }

  function render() {
    if (!game) return home();
    const stats = studentStats();
    const q = game.question;
    const d = difficulty[game.difficulty];
    let body = '';
    if (game.status === 'ready') {
      body = `<section class="wj-turn-panel panel">
        <div class="wj-turn-copy"><small>GILIRAN ${game.turn+1} DARI ${game.total}</small><h2>Lempar dadu untuk melangkah!</h2><p>Angka dadu menentukan jumlah petak yang dilalui pionmu.</p></div>
        <div class="wj-dice-area"><div class="wj-dice ${game.rolling?'rolling':''}">${game.dice?diceFaces[game.dice]:'🎲'}</div><button type="button" class="wj-roll" onclick="wazanJungleRoll()" ${game.rolling?'disabled':''}>${game.rolling?'Mengocok…':'Lempar dadu'}</button></div>
      </section>`;
    } else if (game.status === 'moving') {
      body = `<section class="wj-turn-panel panel"><div><small>GILIRAN ${game.turn+1} DARI ${game.total}</small><h2>🧭 Pion sedang menjelajah…</h2><p>Angka dadu: <b>${game.dice}</b>. Ikuti jalur menuju petak berikutnya.</p></div><div class="wj-dice rolling">${diceFaces[game.dice]}</div></section>`;
    } else if (game.status === 'question' || game.status === 'answered') {
      const answered = game.status === 'answered';
      const opts = q.options.map((opt,i)=>{
        const chosen = game.selected===i;
        const isAnswer = opt.value===q.answer;
        const cls = answered ? (isAnswer?'correct-option':chosen?'wrong-option':'') : (chosen?'chosen':'');
        return `<button type="button" class="wj-option ${cls}" onclick="wazanJungleAnswer(${i})" ${answered?'disabled':''}><span>${String.fromCharCode(65+i)}</span><b>${escHtml(opt.label)}</b></button>`;
      }).join('');
      body = `<section class="wj-question-panel panel">
        <div class="wj-question-top"><span>SOAL ${game.turn+1}/${game.total}</span><span>${q.typeName}</span><span>Bab ${q.chapter.bab}</span></div>
        ${game.specialMessage?`<p class="wj-special-message">${escHtml(game.specialMessage)}</p>`:''}
        <h2>${escHtml(q.prompt)}</h2>
        <div class="wj-options">${opts}</div>
        ${!answered && d.hint?`<p class="wj-hint">💡 Petunjuk: ${escHtml(q.hint)}</p>`:''}
        ${answered?`<div class="wj-explanation ${game.selectedCorrect?'is-correct':'is-wrong'}"><strong>${game.selectedCorrect?'✓ Jawaban benar!':'Belum tepat, tetap semangat!'}</strong><p>${escHtml(q.explanation)}</p><small>${game.selectedCorrect?`+${d.xp} XP · +${d.score} skor · +${d.coins} koin · +${d.stars} bintang`:'Cermati kembali pola wazan sebelum melanjutkan.'}</small></div><button type="button" class="wj-next" onclick="wazanJungleNext()">${game.turn===9?'Lihat hasil perjalanan':'Lanjutkan perjalanan →'}</button>`:''}
      </section>`;
    } else if (game.status === 'finished') {
      const nilai = Math.round((game.correct/game.total)*100);
      const best = Math.max(bestScore(game.difficulty),game.score);
      const bestMax = game.total * difficulty[game.difficulty].score;
      body = `<section class="wj-finish panel">
        <div class="wj-finish-art">🏆🌿✨</div><small>PETUALANGAN SELESAI</small><h2>Hebat, ${escHtml(playerName())}!</h2><p>Kamu telah menyelesaikan ${game.total} tantangan di Wazan Jungle.</p>
        <div class="wj-results"><div><small>SKOR</small><b>${game.score}</b></div><div><small>JAWABAN BENAR</small><b>${game.correct}/${game.total}</b></div><div><small>NILAI SESI</small><b>${nilai}%</b></div><div><small>XP DIDAPAT</small><b>${game.xpEarned||0}</b></div></div>
        <p>Hadiah sesi: 🪙 ${game.coinsEarned} koin · ⭐ ${game.starsEarned} bintang</p><p>Rekor terbaik ${difficulty[game.difficulty].label}: <b>${best}/${bestMax}</b></p>
        <button type="button" onclick="wazanJungleStart()">Main lagi</button><button type="button" class="secondary" onclick="location.hash=''">Kembali ke Arena</button>
      </section>`;
    }
    mainEl.innerHTML = `${toolbar()}
      <section class="wj-game-header"><div><small>WAZAN EXPLORER • JUNGLE ADVENTURE</small><h1>🌿 Wazan Jungle Adventure</h1><p>Penjelajah: <b>${escHtml(playerName())}</b> · Kesulitan: <b>${d.label}</b></p></div><div class="wj-live-stats"><span>🏆 ${game.score}</span><span>⭐ ${stats.stars||0}</span><span>🪙 ${stats.coins||0}</span></div></section>
      <section class="wj-chapter-key">${zonesMarkup()}</section>
      ${boardMarkup()}
      <section class="wj-board-legend"><span>✨ Bonus</span><span>🕸️ Jebakan</span><span>🧰 Peti harta</span><span>🚪 Gerbang bab</span></section>
      ${body}
      <p class="wj-session-note">Sesi ini berisi 5 soal. Saat kamu keluar dari permainan, sesi berikutnya dimulai kembali dari awal; progres akun dan hadiah tetap tersimpan.</p>`;
  }

  function applyLanding() {
    const special = specialTiles[game.position] || '';
    game.special = special;
    game.specialMessage = '';
    game.bonusChest = false;
    game.gateBonus = false;
    game.trap = false;
    if (special === 'bonus') {
      storeCoins(5); game.coinsEarned += 5;
      game.specialMessage = '✨ Petak bonus! Kamu langsung mendapat 5 koin.';
      try{window.playSfx?.('combo')}catch{}
    } else if (special === 'chest') {
      game.bonusChest = true;
      game.specialMessage = '🧰 Peti harta! Jawab benar untuk membuka dan mendapat 10 koin tambahan.';
    } else if (special === 'gate') {
      game.gateBonus = true;
      game.specialMessage = `🚪 Gerbang Bab ${Math.floor(game.position/5)+1}! Jawab benar untuk mendapat 1 bintang tambahan.`;
    } else if (special === 'trap') {
      game.trap = true;
      game.specialMessage = '🕸️ Awas jebakan! Jika jawaban salah, 5 koin akan terpotong.';
    }
  }

  function roll() {
    if (!game || game.status !== 'ready' || game.turn >= game.total) return;
    const run = ++motionId;
    game.rolling = true;
    game.dice = Math.floor(Math.random()*6)+1;
    game.status = 'moving';
    const target = Math.min(29, game.position + game.dice);
    try{window.playSfx?.('roll')}catch{}
    render();
    setTimeout(()=>{
      if (!game || run!==motionId) return;
      game.rolling = false;
      const step = () => {
        if (!game || run!==motionId) return;
        if (game.position < target) {
          game.position++;
          render();
          setTimeout(step,150);
        } else {
          game.chapterIndex = Math.floor(game.position/5);
          game.question = makeQuestion(game.chapterIndex,game.turn);
          game.selected = null;
          game.status = 'question';
          applyLanding();
          render();
        }
      };
      step();
    },520);
  }

  function magicDust() {
    const layer = document.createElement('div');
    layer.className = 'wj-magic-dust';
    layer.setAttribute('aria-hidden','true');
    for (let i=0;i<22;i++) {
      const dot = document.createElement('i');
      dot.textContent = ['✦','✧','•','✨'][i%4];
      dot.style.left = (Math.random()*100)+'%';
      dot.style.setProperty('--wj-dx',((Math.random()-.5)*190)+'px');
      dot.style.setProperty('--wj-dy',(-35-Math.random()*160)+'px');
      dot.style.animationDelay = (Math.random()*.18)+'s';
      layer.appendChild(dot);
    }
    mainEl.appendChild(layer);
    setTimeout(()=>layer.remove(),1150);
  }

  function answer(index) {
    if (!game || game.status!=='question' || !game.question) return;
    const option = game.question.options[index];
    if (!option) return;
    game.selected = index;
    const ok = option.value === game.question.answer;
    game.selectedCorrect = ok;
    game.status = 'answered';
    const d = difficulty[game.difficulty];
    if (ok) {
      game.correct++;
      game.score += d.score;
      game.xpEarned = (game.xpEarned||0) + d.xp;
      try {
        xp += d.xp;
        points();
        storeCoins(d.coins);
        storeStars(d.stars);
        game.coinsEarned += d.coins;
        game.starsEarned += d.stars;
        if (game.bonusChest) { storeCoins(10); game.coinsEarned += 10; }
        if (game.gateBonus) { storeStars(1); game.starsEarned += 1; }
      } catch (_) {}
      window.__shorofAnswerPoints = d.score;
      try{window.playSfx?.('correct')}catch{}
      delete window.__shorofAnswerPoints;
      magicDust();
    } else {
      game.errors++;
      if (game.trap) {
        const availableCoins = Number(studentStats().coins) || 0;
        const lostCoins = Math.min(5,availableCoins);
        storeCoins(-5);
        game.coinsEarned -= lostCoins;
        game.specialMessage += lostCoins ? ` Penalti jebakan: −${lostCoins} koin.` : ' Kamu aman karena belum memiliki koin.';
      }
      try{window.playSfx?.('wrong')}catch{}
    }
    render();
  }

  function next() {
    if (!game || game.status!=='answered') return;
    if (game.turn >= game.total-1) {
      game.status='finished';
      storeBest(game.score,game.difficulty);
      try{window.playSfx?.('win')}catch{}
      render();
      return;
    }
    game.turn++;
    game.status='ready';
    game.question=null;
    game.selected=null;
    game.special='';
    game.specialMessage='';
    game.rolling=false;
    render();
  }

  window.wazanJungleDifficulty = key => {
    if (!difficulty[key]) return;
    selectedDifficulty=key;
    home();
  };
  window.wazanJungleStart = start;
  window.wazanJungleRoll = roll;
  window.wazanJungleAnswer = answer;
  window.wazanJungleNext = next;
  window.wazanJungleHome = home;

  // Override only Wazan Explorer (#g4). All other routes continue through the existing router.
  const previousRoute = window.route;
  if (typeof previousRoute === 'function') {
    window.removeEventListener('hashchange',previousRoute);
    window.route = function() {
      if (location.hash === '#g4') {
        try { epoch++; games=[]; } catch (_) {}
        home();
      } else {
        motionId++;
        game = null;
        previousRoute();
      }
    };
    window.addEventListener('hashchange',window.route);
    window.route();
  } else {
    home();
  }
})();
