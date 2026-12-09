/* Kereta Huruf Fi'il — Wazan Puzzle add-on. */
(function () {
  'use strict';

  const BEST_KEY = 'shorof-wazan-train-best';
  const WORDS = [
    { word: 'فَتَحَ', letters: ['ف', 'ت', 'ح'], meaning: 'membuka' },
    { word: 'حَسِبَ', letters: ['ح', 'س', 'ب'], meaning: 'menghitung' },
    { word: 'حَمِدَ', letters: ['ح', 'م', 'د'], meaning: 'memuji' },
    { word: 'كَتَبَ', letters: ['ك', 'ت', 'ب'], meaning: 'menulis' },
    { word: 'نَصَرَ', letters: ['ن', 'ص', 'ر'], meaning: 'menolong' },
    { word: 'ضَرَبَ', letters: ['ض', 'ر', 'ب'], meaning: 'memukul' },
    { word: 'جَلَسَ', letters: ['ج', 'ل', 'س'], meaning: 'duduk' }
  ];
  const LABELS = ["Fa' Fi'il", "'Ain Fi'il", "Lam Fi'il"];
  const $ = id => document.getElementById(id);
  let previousRoute = null;
  let session = null;
  let feedbackTimer = null;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function bestScore() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch (_) { return 0; }
  }
  function saveBest(score) {
    try { localStorage.setItem(BEST_KEY, String(Math.max(bestScore(), score))); } catch (_) {}
  }
  function stopTimer() {
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = null;
  }
  function topbar(backHash) {
    return `<div class="wzt-top"><a href="#g1">← Kembali ke Wazan Puzzle</a><span>🚂 KERETA HURUF FI'IL</span></div>`;
  }
  function renderMenu() {
    stopTimer();
    session = null;
    const main = $('main');
    if (!main) return;
    main.innerHTML = `
      <div class="wzt-shell">
        ${topbar('#g1')}
        <section class="wzt-hero">
          <small>WAZAN PUZZLE · PILIH MODE PERMAINAN</small>
          <h1>⚖️ Wazan Puzzle</h1>
          <p>Kenali posisi huruf asli pada fi'il tsulatsi melalui dua cara latihan. Mode pilihan ganda lama tetap tersedia.</p>
        </section>
        <div class="wzt-mode-grid">
          <article class="wzt-mode">
            <div class="wzt-icon">📝</div>
            <h2>Latihan Pilihan Ganda</h2>
            <p>Gunakan permainan Wazan Puzzle yang sudah ada, dengan 10 soal acak seperti sebelumnya.</p>
            <button type="button" data-wzt="quiz">Mainkan mode lama →</button>
          </article>
          <article class="wzt-mode">
            <div class="wzt-icon">🚂</div>
            <h2>Kereta Huruf Fi'il</h2>
            <p>Susun tiga huruf akar kata ke gerbong Fa' Fi'il, 'Ain Fi'il, dan Lam Fi'il. Selesaikan 10 soal.</p>
            <button type="button" data-wzt="train">Mainkan mode kereta →</button>
          </article>
        </div>
        <section class="wzt-instructions">
          <strong>Petunjuk singkat</strong>
          <p>Fa' Fi'il adalah huruf pertama akar kata, 'Ain Fi'il huruf kedua, dan Lam Fi'il huruf ketiga.</p>
          <p>Contoh: ضَرَبَ → ض (Fa'), ر ('Ain), ب (Lam).</p>
          <p><strong>Skor:</strong> setiap jawaban benar memperoleh +10 poin dan +10 XP. Skor terbaik disimpan di perangkat ini.</p>
        </section>
      </div>`;
    main.querySelector('[data-wzt="quiz"]').addEventListener('click', () => { location.hash = '#wz-quiz'; });
    main.querySelector('[data-wzt="train"]').addEventListener('click', () => { location.hash = '#wz-train'; });
  }
  function startSession() {
    stopTimer();
    // Include all seven words and three additional randomized words: exactly 10 questions.
    const questions = shuffle([...WORDS, ...shuffle(WORDS).slice(0, 3)]);
    session = { questions, index: 0, score: 0, correct: 0, placed: [null, null, null], cards: [], selected: null, locked: false };
    renderQuestion();
  }
  function renderQuestion() {
    const main = $('main');
    if (!main || !session) return;
    if (session.index >= 10) { renderResult(); return; }
    const q = session.questions[session.index];
    const used = session.placed.filter(x => x !== null);
    session.cards = session.cards.length ? session.cards : shuffle(q.letters.map((letter, i) => ({ id: String(i), letter })));
    const percent = session.index / 10 * 100;
    const slots = session.placed.map((id, i) => {
      const token = session.cards.find(c => c.id === id);
      return `<button type="button" class="wzt-wagon ${token ? 'is-target' : ''}" data-slot="${i}" aria-label="Gerbong ${esc(LABELS[i])}">
        <small>${esc(LABELS[i])}</small><strong>${token ? esc(token.letter) : '＋'}</strong>
        <span>${token ? 'Kartu terpasang' : 'Letakkan huruf'}</span>
      </button>`;
    }).join('');
    const cards = session.cards.map(card => {
      const placed = used.includes(card.id);
      return `<button type="button" draggable="true" class="wzt-letter ${session.selected === card.id ? 'is-selected' : ''}" data-card="${card.id}" ${placed ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${esc(card.letter)}</button>`;
    }).join('');
    main.innerHTML = `
      <div class="wzt-shell ${session.moving ? 'wzt-moving' : ''}">
        ${topbar('#g1')}
        <div class="wzt-game-head">
          <div><small>KERETA HURUF FI'IL</small><h1>Soal ${session.index + 1} dari 10</h1></div>
          <div class="wzt-stats"><span class="wzt-stat">⭐ ${session.score} poin</span><span class="wzt-stat">✓ ${session.correct}/10 benar</span></div>
        </div>
        <div class="wzt-progress"><span style="width:${percent}%"></span></div>
        <section class="wzt-question">
          <p>Susun huruf akar kata berikut ke gerbong yang sesuai:</p>
          <div class="wzt-word" lang="ar" dir="rtl">${esc(q.word)}</div>
          <p class="muted" style="text-align:center">Arti: ${esc(q.meaning)}</p>
          <div class="wzt-train-track" id="wzt-track">
            ${slots}<div class="wzt-track-line" aria-hidden="true"></div>
          </div>
          <p class="wzt-cards-title">Kartu huruf — klik kartu lalu pilih gerbong, atau seret kartunya.</p>
          <div class="wzt-cards" id="wzt-cards">${cards}</div>
          <div class="wzt-feedback" id="wzt-feedback" aria-live="polite">Pilih huruf pertama untuk memulai.</div>
          <div class="wzt-actions">
            <button type="button" id="wzt-check" disabled>Periksa susunan</button>
            <button type="button" class="alt" id="wzt-reset">Ulangi susunan</button>
            <button type="button" class="alt" id="wzt-exit">Keluar ke menu mode</button>
          </div>
        </section>
      </div>`;
    wireQuestion();
  }
  function wireQuestion() {
    const main = $('main');
    main.querySelectorAll('[data-card]').forEach(button => {
      button.addEventListener('click', () => {
        if (session.locked) return;
        session.selected = button.dataset.card;
        const feedback = $('wzt-feedback');
        feedback.textContent = 'Sekarang pilih gerbong Fa’, ‘Ain, atau Lam Fi’il.';
        feedback.className = 'wzt-feedback';
        main.querySelectorAll('[data-card]').forEach(b => b.classList.toggle('is-selected', b.dataset.card === session.selected));
      });
      button.addEventListener('dragstart', event => {
        if (session.locked) { event.preventDefault(); return; }
        event.dataTransfer.setData('text/plain', button.dataset.card);
        event.dataTransfer.effectAllowed = 'move';
        session.selected = button.dataset.card;
      });
    });
    main.querySelectorAll('[data-slot]').forEach(slot => {
      slot.addEventListener('click', () => {
        if (session.selected !== null) placeCard(session.selected, Number(slot.dataset.slot));
      });
      slot.addEventListener('dragover', event => { event.preventDefault(); slot.classList.add('is-target'); });
      slot.addEventListener('dragleave', () => slot.classList.remove('is-target'));
      slot.addEventListener('drop', event => {
        event.preventDefault();
        slot.classList.remove('is-target');
        const id = event.dataTransfer.getData('text/plain');
        if (id) placeCard(id, Number(slot.dataset.slot));
      });
    });
    $('wzt-check').addEventListener('click', checkAnswer);
    $('wzt-reset').addEventListener('click', resetQuestion);
    $('wzt-exit').addEventListener('click', () => { location.hash = '#g1'; });
  }
  function placeCard(cardId, slotIndex) {
    if (!session || session.locked) return;
    const existsAt = session.placed.indexOf(cardId);
    if (existsAt >= 0) session.placed[existsAt] = null;
    session.placed[slotIndex] = cardId;
    session.selected = null;
    const full = session.placed.every(x => x !== null);
    renderQuestion();
    $('wzt-check').disabled = !full;
    if (full) {
      $('wzt-feedback').textContent = 'Semua gerbong terisi. Tekan “Periksa susunan”.';
    }
  }
  function resetQuestion() {
    if (!session) return;
    session.placed = [null, null, null];
    session.selected = null;
    session.cards = [];
    renderQuestion();
  }
  function checkAnswer() {
    if (!session || session.locked || !session.placed.every(x => x !== null)) return;
    const q = session.questions[session.index];
    const ordered = session.placed.map(id => session.cards.find(c => c.id === id)?.letter);
    const correct = ordered.every((letter, i) => letter === q.letters[i]);
    const feedback = $('wzt-feedback');
    if (correct) {
      session.locked = true;
      session.score += 10;
      session.correct += 1;
      if (typeof window.addArenaXP === 'function') window.addArenaXP(10);
      else {
        try {
          const xp = Number(localStorage.getItem('shorof-game-xp')) || 0;
          localStorage.setItem('shorof-game-xp', String(xp + 10));
          const counter = $('points');
          if (counter) counter.textContent = '★ ' + (xp + 10) + ' XP';
        } catch (_) {}
      }
      feedback.textContent = '✓ Benar! Gerbong tersambung dan kereta bergerak. +10 poin, +10 XP.';
      feedback.className = 'wzt-feedback good';
      const shell = mainShell();
      if (shell) shell.classList.add('wzt-moving');
      $('wzt-check').disabled = true;
      $('wzt-reset').disabled = true;
      feedbackTimer = setTimeout(() => {
        if (!session) return;
        session.index += 1;
        session.placed = [null, null, null];
        session.cards = [];
        session.selected = null;
        session.locked = false;
        renderQuestion();
      }, 950);
    } else {
      feedback.textContent = `Kereta berhenti. Periksa kembali posisi huruf. Petunjuk: Fa' Fi'il adalah ${q.letters[0]}, 'Ain Fi'il adalah ${q.letters[1]}, dan Lam Fi'il adalah ${q.letters[2]}.`;
      feedback.className = 'wzt-feedback bad';
      const wagons = $('main').querySelectorAll('[data-slot]');
      wagons.forEach((wagon, i) => {
        const letter = ordered[i];
        wagon.classList.toggle('is-correct', letter === q.letters[i]);
        wagon.classList.toggle('is-wrong', letter !== q.letters[i]);
      });
      $('wzt-check').disabled = true;
      $('wzt-reset').textContent = 'Coba susun lagi';
    }
  }
  function mainShell() { return $('main')?.querySelector('.wzt-shell'); }
  function renderResult() {
    stopTimer();
    saveBest(session.score);
    const best = bestScore();
    $('main').innerHTML = `
      <div class="wzt-shell">
        ${topbar('#g1')}
        <section class="wzt-result">
          <div class="wzt-big">🚂 ${session.score}/100</div>
          <h1>Perjalanan selesai!</h1>
          <p>Jawaban benar: ${session.correct} dari 10 soal.</p>
          <p>Skor terbaik: <strong>${best}/100</strong></p>
          <p>XP yang diperoleh: <strong>+${session.correct * 10} XP</strong></p>
          <div class="wzt-actions" style="justify-content:center">
            <button type="button" id="wzt-again">Main lagi</button>
            <button type="button" class="alt" id="wzt-menu">Kembali ke pilihan mode</button>
          </div>
        </section>
      </div>`;
    $('wzt-again').addEventListener('click', startSession);
    $('wzt-menu').addEventListener('click', () => { location.hash = '#g1'; });
  }
  function openLegacyQuiz() {
    if (typeof start !== 'function' || typeof BANK === 'undefined') {
      renderMenu();
      return;
    }
    start(BANK[1]);
    const back = $('main').querySelector('.toolbar button');
    if (back) back.onclick = () => { location.hash = '#g1'; };
  }
  function route() {
    const hash = location.hash;
    if (hash === '#g1') { stopTimer(); renderMenu(); }
    else if (hash === '#wz-quiz') { stopTimer(); openLegacyQuiz(); }
    else if (hash === '#wz-train') startSession();
    else {
      stopTimer();
      if (typeof previousRoute === 'function') previousRoute();
    }
  }
  previousRoute = window.route;
  if (previousRoute) window.removeEventListener('hashchange', previousRoute);
  window.route = route;
  window.addEventListener('hashchange', route);
  if (['#g1', '#wz-quiz', '#wz-train'].includes(location.hash)) route();
})();
