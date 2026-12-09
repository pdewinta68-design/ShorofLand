/* Shighat Express — train-based tashrif game. Added as an isolated module. */
(function () {
  'use strict';

  const STORAGE_KEY = 'shighat-express-progress-v1';
  const WORDS = {
    kataba: {
      label: 'كَتَبَ',
      forms: ['كَتَبَ', 'يَكْتُبُ', 'كِتَابَةً', 'كَاتِبٌ', 'مَكْتُوبٌ', 'اُكْتُبْ']
    },
    nasara: {
      label: 'نَصَرَ',
      forms: ['نَصَرَ', 'يَنْصُرُ', 'نَصْرًا', 'نَاصِرٌ', 'مَنْصُورٌ', 'اُنْصُرْ']
    },
    fataha: {
      label: 'فَتَحَ',
      forms: ['فَتَحَ', 'يَفْتَحُ', 'فَتْحًا', 'فَاتِحٌ', 'مَفْتُوحٌ', 'اِفْتَحْ']
    },
    daraba: {
      label: 'ضَرَبَ',
      forms: ['ضَرَبَ', 'يَضْرِبُ', 'ضَرْبًا', 'ضَارِبٌ', 'مَضْرُوبٌ', 'اِضْرِبْ']
    }
  };
  const LABELS = ['Fi’il Madhi', 'Fi’il Mudhari’', 'Mashdar', 'Isim Fa’il', 'Isim Maf’ul', 'Fi’il Amr'];
  const STATIONS = [
    { id: 1, name: 'Kenali Shighat', sub: 'Kenali bentuk dan fungsi setiap shighat.', icon: '🔎', detail: 'Pilih nama shighat yang sesuai dengan kata Arab yang muncul.' },
    { id: 2, name: 'Susun Tashrif', sub: 'Masukkan enam kartu ke gerbong sesuai urutan.', icon: '🧩', detail: 'Gunakan drag-and-drop atau klik kartu lalu pilih gerbong.' },
    { id: 3, name: 'Gerbong Hilang', sub: 'Lengkapi bentuk tashrif yang kosong.', icon: '🚃', detail: 'Perhatikan urutan, lalu pilih bentuk yang tepat untuk gerbong kosong.' },
    { id: 4, name: 'Ekspres Mandiri', sub: 'Susun enam gerbong tanpa petunjuk.', icon: '🏁', detail: 'Tantangan akhir. Tidak ada tombol bantuan.' }
  ];

  let progress = loadProgress();
  let state = null;
  let timerId = null;
  let advanceId = null;
  let selectedCard = null;
  let currentWordKey = 'kataba';

  function loadProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (_) { return {}; }
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) { /* local storage may be disabled */ }
  }

  function html(value) {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function wordData() { return WORDS[currentWordKey] || WORDS.kataba; }
  function stationData(id) { return STATIONS.find(s => s.id === id) || STATIONS[0]; }
  function stationProgress(id) { return progress[id] || { completed: false, bestStars: 0, bestScore: 0, xpAwarded: 0 }; }
  function unlocked(id) { return id === 1 || !!stationProgress(id - 1).completed; }
  function stopTimers() {
    if (timerId) clearInterval(timerId);
    if (advanceId) clearTimeout(advanceId);
    timerId = null;
    advanceId = null;
  }
  function elapsedSeconds() { return state ? Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000)) : 0; }
  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function xpValue() {
    try { return Number(localStorage.getItem('shorof-game-xp')) || 0; } catch (_) { return 0; }
  }
  function addXP(amount) {
    if (amount <= 0) return;
    try {
      const next = xpValue() + amount;
      localStorage.setItem('shorof-game-xp', String(next));
      // Keep the existing Arena XP counter in sync without resetting its value.
      if (typeof xp !== 'undefined') xp = next;
      if (typeof points === 'function') points();
      else {
        const counter = document.getElementById('points');
        if (counter) counter.textContent = '★ ' + next + ' XP';
      }
    } catch (_) { /* game remains playable without saved XP */ }
  }

  function renderHome() {
    stopTimers();
    state = null;
    selectedCard = null;
    const target = document.getElementById('main');
    if (!target) return;
    const options = Object.keys(WORDS).map(key => `<option value="${key}" ${key === currentWordKey ? 'selected' : ''}>${WORDS[key].label}</option>`).join('');
    const cards = STATIONS.map(s => {
      const p = stationProgress(s.id);
      const open = unlocked(s.id);
      return `<article class="sx-station ${open ? '' : 'is-locked'}">
        <div class="sx-station-icon">${s.icon}</div>
        <div class="sx-station-copy"><small>STASIUN ${s.id}</small><h3>${s.name}</h3><p>${s.sub}</p>
        <div class="sx-best">${p.completed ? `Terbaik: ${'★'.repeat(p.bestStars)}${'☆'.repeat(3 - p.bestStars)} · ${p.bestScore} poin` : (open ? 'Belum diselesaikan' : '🔒 Selesaikan stasiun sebelumnya')}</div></div>
        <button class="sx-start" data-action="start" data-station="${s.id}" ${open ? '' : 'disabled'}>${open ? (p.completed ? 'Main lagi' : 'Mulai') : 'Terkunci'} →</button>
      </article>`;
    }).join('');
    target.innerHTML = `
      <div class="sx-shell">
        <div class="sx-topline"><a href="../">← Kembali ke Shorof Land</a><span class="sx-pill">🚂 GAME TASHRIF</span></div>
        <section class="sx-hero">
          <div class="sx-hero-copy"><small>SHOROF LAND · ARENA PERMAINAN</small><h1>Shighat Express</h1>
          <p>Rangkai enam bentuk tashrif, sambungkan gerbong, dan antarkan kereta ke stasiun tujuan.</p>
          <label class="sx-word-picker">Kata dasar latihan <select id="sx-word-select">${options}</select></label>
          </div><div class="sx-hero-train" aria-hidden="true"><span>🚉</span><span>🚂</span><span>🟨</span><span>🟩</span><span>🟦</span></div>
        </section>
        <div class="sx-route-overview"><span>🚉 STASIUN AWAL</span><i></i><strong>6 GERBONG TASHRIF</strong><i></i><span>🏁 STASIUN TUJUAN</span></div>
        <h2 class="sx-section-title">Pilih stasiun tantangan</h2>
        <div class="sx-station-list">${cards}</div>
        <div class="sx-rule"><strong>⭐ Sistem bintang</strong><span>3 bintang: tanpa kesalahan</span><span>2 bintang: maksimal 2 kesalahan</span><span>1 bintang: menggunakan petunjuk atau lebih dari 2 kesalahan</span></div>
        <p class="sx-footnote">Progres stasiun disimpan di browser ini. XP yang diperoleh ditambahkan ke XP Arena Shorof Land yang sudah ada.</p>
      </div>`;
  }

  function startStation(id) {
    if (!unlocked(id)) return;
    stopTimers();
    const select = document.getElementById('sx-word-select');
    if (select) currentWordKey = select.value;
    const data = stationData(id);
    state = {
      station: id, word: wordData(), round: 0, mistakes: 0, usedHint: false,
      score: 0, startedAt: Date.now(), placed: [null, null, null, null, null, null],
      deck: [], feedback: '', feedbackType: '', lastCorrect: false, selected: null
    };
    state.deck = shuffle([0, 1, 2, 3, 4, 5]);
    selectedCard = null;
    timerId = setInterval(() => {
      const timer = document.getElementById('sx-timer');
      if (timer && state) timer.textContent = formatTime(elapsedSeconds());
    }, 1000);
    renderGame();
  }

  function shuffle(values) {
    const a = values.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function trainMarkup() {
    const connected = state.station === 2 || state.station === 4
      ? state.placed.map(v => v !== null)
      : Array.from({ length: 6 }, (_, i) => i < state.round);
    const wagons = connected.map((isConnected, i) => {
      let value = '—';
      if (state.station === 2 || state.station === 4) value = state.placed[i] === null ? 'Kosong' : state.word.forms[state.placed[i]];
      else value = isConnected ? state.word.forms[i] : 'Kosong';
      return `<div class="sx-wagon ${isConnected ? 'is-connected' : ''}"><small>GERBONG ${i + 1}</small><b lang="ar" dir="rtl">${value === 'Kosong' ? '＋' : html(value)}</b></div>`;
    }).join('');
    return `<div class="sx-route-labels"><span>🚉 Stasiun awal</span><span>Stasiun tujuan 🏁</span></div>
      <div class="sx-track"><div class="sx-train-line"><div class="sx-engine ${state.lastCorrect ? 'is-moving' : ''}"><span>🚂</span><small>MASINIS</small></div>${wagons}</div></div>
      <div class="sx-progress"><span>${connected.filter(Boolean).length} / 6 gerbong tersambung</span><div><i style="width:${connected.filter(Boolean).length / 6 * 100}%"></i></div></div>`;
  }

  function renderGame() {
    if (!state) return;
    const target = document.getElementById('main');
    const station = stationData(state.station);
    const targetForms = state.word.forms;
    let activity = '';
    if (state.station === 1) activity = recognitionMarkup();
    if (state.station === 2 || state.station === 4) activity = sortingMarkup();
    if (state.station === 3) activity = missingMarkup();
    target.innerHTML = `<div class="sx-shell sx-game">
      <div class="sx-game-head"><button class="sx-back" data-action="home">← Daftar stasiun</button><div><small>STASIUN ${station.id}</small><h1>${station.name}</h1></div><div class="sx-metrics"><span>⏱ <b id="sx-timer">${formatTime(elapsedSeconds())}</b></span><span>❌ <b>${state.mistakes}</b></span></div></div>
      <p class="sx-instruction">${station.detail} <strong>Kata dasar: <span lang="ar" dir="rtl">${html(state.word.label)}</span></strong></p>
      ${trainMarkup()}
      <section class="sx-play-panel">${activity}<div id="sx-feedback" class="sx-feedback ${state.feedbackType}" aria-live="polite">${html(state.feedback)}</div></section>
      <div class="sx-game-bottom"><span>Kesalahan: ${state.mistakes}</span><span>${state.usedHint ? 'Petunjuk digunakan' : 'Petunjuk belum digunakan'}</span><button class="sx-exit" data-action="home">Keluar ke daftar stasiun</button></div>
    </div>`;
    state.lastCorrect = false;
  }

  function recognitionMarkup() {
    const index = Math.min(state.round, 5);
    const options = shuffle([0, 1, 2, 3, 4, 5]);
    return `<div class="sx-question-count">SOAL ${index + 1} DARI 6</div>
      <h2>Bentuk apakah kata berikut?</h2><div class="sx-target-word" lang="ar" dir="rtl">${html(state.word.forms[index])}</div>
      <div class="sx-choice-grid">${options.map(i => `<button class="sx-choice" data-answer="${i}">${LABELS[i]}</button>`).join('')}</div>
      <button class="sx-hint" data-action="hint">💡 Minta petunjuk</button>`;
  }

  function sortingMarkup() {
    const noHints = state.station === 4;
    const slots = state.placed.map((value, i) => `<button class="sx-slot ${value !== null ? 'filled' : ''}" data-slot="${i}" aria-label="Pilih gerbong ${i + 1}">
      <small>${i + 1}</small><b lang="ar" dir="rtl">${value === null ? '＋' : html(state.word.forms[value])}</b><span>${value === null ? 'Pilih kartu' : 'Tersambung ✓'}</span></button>`).join('');
    const cards = state.deck.filter(i => !state.placed.includes(i)).map(i => `<button class="sx-card ${selectedCard === i ? 'selected' : ''}" draggable="true" data-card="${i}" aria-label="Kartu ${html(state.word.forms[i])}"><b lang="ar" dir="rtl">${html(state.word.forms[i])}</b><small>${LABELS[i]}</small></button>`).join('');
    return `<div class="sx-question-count">${noHints ? 'TANTANGAN AKHIR · TANPA PETUNJUK' : 'SUSUNAN TASHRIF · DRAG ATAU KLIK'}</div>
      <h2>${noHints ? 'Susun semua gerbong dari ingatanmu.' : 'Masukkan kartu ke gerbong yang sesuai.'}</h2>
      <div class="sx-slots">${slots}</div>
      <div class="sx-card-bank"><strong>Kartu shighat acak</strong><div class="sx-cards">${cards || '<span class="sx-all-placed">Semua kartu sudah dipasang.</span>'}</div></div>
      <p class="sx-select-note">${selectedCard === null ? 'Klik kartu, lalu klik gerbong tujuan. Kamu juga bisa menarik kartu (drag-and-drop).' : `Kartu terpilih: ${state.word.forms[selectedCard]} · sekarang pilih gerbong.`}</p>
      ${noHints ? '' : '<button class="sx-hint" data-action="hint">💡 Petunjuk urutan berikutnya</button>'}`;
  }

  function missingMarkup() {
    const missing = state.round % 6;
    const options = shuffle([0, 1, 2, 3, 4, 5]);
    const sequence = state.word.forms.map((form, i) => `<div class="sx-missing-item ${i === missing ? 'is-missing' : ''}"><small>${i + 1}</small><b lang="ar" dir="rtl">${i === missing ? '؟' : html(form)}</b></div>`).join('');
    return `<div class="sx-question-count">SOAL ${state.round + 1} DARI 6</div><h2>Lengkapi gerbong yang hilang.</h2>
      <div class="sx-missing-sequence">${sequence}</div>
      <div class="sx-choice-grid sx-arabic-choices">${options.map(i => `<button class="sx-choice" data-answer="${i}" lang="ar" dir="rtl">${html(state.word.forms[i])}</button>`).join('')}</div>
      <button class="sx-hint" data-action="hint">💡 Minta petunjuk</button>`;
  }

  function setFeedback(message, type) {
    if (!state) return;
    state.feedback = message;
    state.feedbackType = type || '';
    const el = document.getElementById('sx-feedback');
    if (el) {
      el.textContent = message;
      el.className = 'sx-feedback ' + (type || '');
    }
  }

  function correctStep(message) {
    state.score += 10;
    if (typeof playSfx === 'function') playSfx('correct');
    state.lastCorrect = true;
    setFeedback(message || 'Benar! Gerbong tersambung dan kereta berjalan.', 'good');
    state.round++;
    if (state.round >= 6) { state.locked = true; advanceId = setTimeout(finishStation, 650); }
    else advanceId = setTimeout(() => { if (state) { state.feedback = ''; state.feedbackType = ''; renderGame(); } }, 750);
  }

  function wrongStep(message) {
    state.mistakes++;
    if (typeof playSfx === 'function') playSfx('wrong');
    state.lastCorrect = false;
    setFeedback(message, 'bad');
    const mistakes = document.querySelector('.sx-metrics span:nth-child(2) b');
    if (mistakes) mistakes.textContent = String(state.mistakes);
    const footer = document.querySelector('.sx-game-bottom span:first-child');
    if (footer) footer.textContent = 'Kesalahan: ' + state.mistakes;
    const engine = document.querySelector('.sx-engine');
    if (engine) engine.classList.add('is-stopped');
  }

  function answer(index) {
    if (!state || state.locked) return;
    const expected = state.station === 1 ? state.round : state.round % 6;
    if (index === expected) {
      if (state.station === 1) correctStep('Tepat! Kamu mengenali shighat dengan benar. Gerbong tersambung.');
      else correctStep('Benar! Gerbong tersambung.');
    } else {
      const clue = state.station === 1
        ? `Belum tepat. Petunjuk: ${LABELS[expected]} ${expected === 3 ? 'menunjukkan pelaku pekerjaan.' : expected === 4 ? 'menunjukkan sesuatu yang dikenai pekerjaan.' : expected === 5 ? 'berisi perintah.' : expected === 2 ? 'adalah bentuk kata benda dari suatu pekerjaan.' : expected === 0 ? 'menunjukkan pekerjaan yang telah terjadi.' : 'menunjukkan pekerjaan yang sedang atau akan terjadi.'}`
        : `Belum tepat. Petunjuk: gerbong ${expected + 1} adalah ${LABELS[expected]}.`;
      wrongStep(clue);
    }
  }

  function placeCard(cardIndex, slotIndex) {
    if (!state || state.locked || (state.station !== 2 && state.station !== 4)) return;
    if (state.placed[slotIndex] !== null || state.placed.includes(cardIndex)) return;
    if (cardIndex === slotIndex) {
      state.placed[slotIndex] = cardIndex;
      selectedCard = null;
      state.score += 10;
      if (typeof playSfx === 'function') playSfx('correct');
      state.lastCorrect = true;
      state.feedback = `Benar! Gerbong ${slotIndex + 1} tersambung. Kereta berjalan.`;
      state.feedbackType = 'good';
      if (state.placed.every(v => v !== null)) {
        state.locked = true;
        renderGame();
        setFeedback('Semua gerbong tersambung! Kereta tiba di stasiun tujuan.', 'good');
        advanceId = setTimeout(finishStation, 700);
      } else {
        renderGame();
        setFeedback(`Benar! Gerbong ${slotIndex + 1} tersambung. Kereta berjalan.`, 'good');
      }
    } else {
      const hintText = state.station === 4
        ? 'Kereta berhenti. Tidak ada petunjuk di stasiun ini. Periksa kembali urutan tashrif.'
        : `Kereta berhenti. Gerbong ${slotIndex + 1} membutuhkan ${LABELS[slotIndex]}. Coba kartu lain.`;
      wrongStep(hintText);
      if (state.station === 2) {
        const hint = document.querySelector('.sx-hint');
        if (hint) hint.classList.add('is-attention');
      }
    }
  }

  function useHint() {
    if (!state || state.locked || state.station === 4) return;
    state.usedHint = true;
    if (state.station === 1) {
      const i = state.round;
      setFeedback(`Petunjuk: ${LABELS[i]} — ${i === 0 ? 'kata yang menunjukkan pekerjaan lampau.' : i === 1 ? 'kata yang menunjukkan pekerjaan sedang/akan terjadi.' : i === 2 ? 'kata benda yang berasal dari pekerjaan.' : i === 3 ? 'kata yang menunjukkan pelaku.' : i === 4 ? 'kata yang menunjukkan objek/yang dikenai pekerjaan.' : 'bentuk perintah.'}`, 'hint');
    } else if (state.station === 2) {
      const next = state.placed.findIndex(v => v === null);
      setFeedback(`Petunjuk: gerbong kosong berikutnya adalah nomor ${next + 1} (${LABELS[next]}). Bentuk yang dicari: ${state.word.forms[next]}.`, 'hint');
    } else {
      const i = state.round % 6;
      setFeedback(`Petunjuk: gerbong ${i + 1} adalah ${LABELS[i]}.`, 'hint');
    }
    const footer = document.querySelector('.sx-game-bottom span:nth-child(2)');
    if (footer) footer.textContent = 'Petunjuk digunakan';
  }

  function finishStation() {
    if (!state || state.result) return;
    stopTimers();
    const seconds = elapsedSeconds();
    const stars = state.usedHint || state.mistakes > 2 ? 1 : state.mistakes === 0 ? 3 : 2;
    const timeBonus = Math.max(0, 120 - seconds);
    const score = Math.max(30, 100 + timeBonus - state.mistakes * 12 - (state.usedHint ? 25 : 0));
    const old = stationProgress(state.station);
    const xpAwarded = Math.max(0, stars * 10 - (old.xpAwarded || 0));
    const next = {
      completed: true,
      bestStars: Math.max(old.bestStars || 0, stars),
      bestScore: Math.max(old.bestScore || 0, score),
      xpAwarded: Math.max(old.xpAwarded || 0, stars * 10),
      lastScore: score,
      lastTime: seconds
    };
    progress[state.station] = next;
    saveProgress();
    addXP(xpAwarded);
    state.result = { stars, score, seconds, xpAwarded, bestStars: next.bestStars, bestScore: next.bestScore };
    renderResult();
  }

  function renderResult() {
    if (!state || !state.result) return;
    const r = state.result;
    const station = stationData(state.station);
    const nextStation = state.station + 1;
    const hasNext = nextStation <= 4;
    document.getElementById('main').innerHTML = `<div class="sx-shell sx-result">
      <div class="sx-arrival">🚂✨</div><small>KERETA TIBA DI TUJUAN</small><h1>Hebat! ${station.name} selesai.</h1>
      <div class="sx-star-line" aria-label="${r.stars} bintang">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div>
      <div class="sx-result-grid"><div><small>SKOR</small><strong>${r.score}</strong></div><div><small>WAKTU</small><strong>${formatTime(r.seconds)}</strong></div><div><small>KESALAHAN</small><strong>${state.mistakes}</strong></div><div><small>XP DIDAPAT</small><strong>+${r.xpAwarded}</strong></div></div>
      <p>${r.stars === 3 ? 'Sempurna! Semua jawaban benar tanpa kesalahan.' : r.stars === 2 ? 'Bagus! Kamu berhasil dengan sedikit kesalahan.' : 'Kamu berhasil menyelesaikan stasiun. Terus berlatih agar semakin lancar.'}</p>
      <p class="sx-best-result">Rekor stasiun: ${'★'.repeat(r.bestStars)}${'☆'.repeat(3 - r.bestStars)} · ${r.bestScore} poin</p>
      <div class="sx-result-actions"><button data-action="home">Daftar stasiun</button>${hasNext ? `<button data-action="next" data-station="${nextStation}" ${unlocked(nextStation) ? '' : 'disabled'}>Lanjut ke Stasiun ${nextStation} →</button>` : '<button data-action="home">Selesai</button>'}</div>
    </div>`;
  }

  function handleClick(event) {
    const action = event.target.closest('[data-action]');
    if (action) {
      const name = action.dataset.action;
      if (name === 'home') { renderHome(); return; }
      if (name === 'start') { startStation(Number(action.dataset.station)); return; }
      if (name === 'next') { startStation(Number(action.dataset.station)); return; }
      if (name === 'hint') { useHint(); return; }
    }
    if (!state) return;
    const answerButton = event.target.closest('[data-answer]');
    if (answerButton) { answer(Number(answerButton.dataset.answer)); return; }
    const card = event.target.closest('[data-card]');
    if (card) {
      const index = Number(card.dataset.card);
      selectedCard = selectedCard === index ? null : index;
      renderGame();
      return;
    }
    const slot = event.target.closest('[data-slot]');
    if (slot && selectedCard !== null) placeCard(selectedCard, Number(slot.dataset.slot));
  }

  function handleDragStart(event) {
    const card = event.target.closest('[data-card]');
    if (!card || !state || (state.station !== 2 && state.station !== 4)) return;
    const index = Number(card.dataset.card);
    event.dataTransfer.setData('text/plain', String(index));
    event.dataTransfer.effectAllowed = 'move';
    selectedCard = index;
  }
  function handleDragOver(event) {
    if (event.target.closest('[data-slot]')) event.preventDefault();
  }
  function handleDrop(event) {
    const slot = event.target.closest('[data-slot]');
    if (!slot || !state) return;
    event.preventDefault();
    const cardIndex = Number(event.dataTransfer.getData('text/plain'));
    if (Number.isInteger(cardIndex)) placeCard(cardIndex, Number(slot.dataset.slot));
  }

  const main = document.getElementById('main');
  if (main) {
    main.addEventListener('click', handleClick);
    main.addEventListener('dragstart', handleDragStart);
    main.addEventListener('dragover', handleDragOver);
    main.addEventListener('drop', handleDrop);
  }

  // Route only Shighat Express to this new module; every other existing arena route stays intact.
  const previousRoute = window.route;
  if (previousRoute) window.removeEventListener('hashchange', previousRoute);
  window.route = function () {
    if (location.hash === '#sh1') {
      if (typeof stopCamera === 'function') stopCamera();
      if (typeof epoch !== 'undefined') epoch++;
      if (typeof games !== 'undefined') games = [];
      renderHome();
    } else {
      stopTimers();
      state = null;
      selectedCard = null;
      if (previousRoute) previousRoute();
    }
  };
  window.addEventListener('hashchange', window.route);
  window.route();
})();
