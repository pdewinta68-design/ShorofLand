/* Wazan Puzzle — Kereta Huruf Fi'il only.
   The former multiple-choice Wazan Puzzle is no longer routed or selectable. */
(() => {
  const trainQuestions = [
    { word:"فَتَحَ", root:["ف","ت","ح"], label:"membuka" },
    { word:"حَسِبَ", root:["ح","س","ب"], label:"menghitung" },
    { word:"حَمِدَ", root:["ح","م","د"], label:"memuji" },
    { word:"كَتَبَ", root:["ك","ت","ب"], label:"menulis" },
    { word:"نَصَرَ", root:["ن","ص","ر"], label:"menolong" },
    { word:"ضَرَبَ", root:["ض","ر","ب"], label:"memukul" },
    { word:"جَلَسَ", root:["ج","ل","س"], label:"duduk" },
    { word:"دَخَلَ", root:["د","خ","ل"], label:"masuk" },
    { word:"سَمِعَ", root:["س","م","ع"], label:"mendengar" },
    { word:"خَرَجَ", root:["خ","ر","ج"], label:"keluar" }
  ];
  const positionNames = ["Fa' fi'il","'Ain fi'il","Lam fi'il"];
  let state = null;

  function bestKey() {
    const email = encodeURIComponent(String(window.SHOROF_PROFILE?.email || 'guest').trim().toLowerCase());
    return `shorof-wazan-train-best-5q:${email}`;
  }
  function bestScore() {
    try { return Number(localStorage.getItem(bestKey())) || 0; }
    catch { return 0; }
  }
  function toolbar() {
    return `<div class="toolbar">
      <button onclick="location.hash=''">← Kembali ke Arena</button>
      <button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button>
    </div>`;
  }
  function home() {
    const best = bestScore();
    main.innerHTML = `${toolbar()}
      <section class="hero wt-hero">
        <small>WAZAN PUZZLE • MODE KERETA</small>
        <h1>🚂 Kereta Huruf Fi'il</h1>
        <p>Masukkan tiga huruf asli ke gerbong sesuai urutan Fa' fi'il, 'Ain fi'il, dan Lam fi'il. Kereta akan berjalan jika susunannya benar.</p>
      </section>
      <section class="panel wt-intro">
        <div class="wt-best">🏆 Rekor terbaik: <strong>${best}/50</strong></div>
        <div class="wt-position-grid">
          <article><b>1. Fa' fi'il</b><span>Huruf pertama dari akar kata.</span></article>
          <article><b>2. 'Ain fi'il</b><span>Huruf kedua dari akar kata.</span></article>
          <article><b>3. Lam fi'il</b><span>Huruf ketiga dari akar kata.</span></article>
        </div>
        <p>5 soal per perjalanan. Seret kartu huruf ke gerbong, atau klik kartu lalu klik gerbong.</p>
        <button class="wt-start" onclick="wazanTrainStart()">Mulai perjalanan →</button>
      </section>`;
  }
  function start() {
    epoch++;
    state = {
      questions: shuffle(trainQuestions).slice(0,5),
      n: 0, score: 0, errors: 0, selected: null,
      slots: [null,null,null], cards: [], locked: false, notice: ""
    };
    state.cards = shuffle([...state.questions[0].root]);
    render();
  }
  function render() {
    if (!state) return home();
    if (state.n >= state.questions.length) return finish();
    const q = state.questions[state.n];
    const filled = state.slots.filter(x => x !== null).length;
    const slots = state.slots.map((letter,i) => `
      <button class="wt-wagon ${letter!==null?'filled':''}" data-slot="${i}"
        onclick="wazanTrainPlace(${i})" ondragover="event.preventDefault()"
        ondrop="wazanTrainDrop(event,${i})">
        <span class="wt-wagon-label">${positionNames[i]}</span>
        <strong class="arabic" lang="ar" dir="rtl">${letter===null?'؟':esc(letter)}</strong>
      </button>`).join("");
    const cards = state.cards.map((letter,i) => {
      const used = state.slots.includes(i);
      return `<button class="wt-letter ${state.selected===i?'selected':''}" draggable="${!used}"
        ${used?'disabled':''} onclick="wazanTrainPickCard(${i})"
        ondragstart="wazanTrainDragStart(event,${i})">
        <span class="arabic" lang="ar" dir="rtl">${esc(letter)}</span>
      </button>`;
    }).join("");
    main.innerHTML = `${toolbar()}
      <section class="wt-game-head">
        <div><small>KERETA HURUF FI'IL</small><h1>Perjalanan ${state.n+1}/5</h1></div>
        <div class="wt-score">★ ${state.score} poin</div>
      </section>
      <progress class="wt-progress" max="5" value="${state.n}"></progress>
      <section class="wt-board">
        <div class="wt-question">
          <span class="wt-station">STASIUN ${state.n+1}</span>
          <h2 class="arabic" lang="ar" dir="rtl">${esc(q.word)}</h2>
          <p>Tentukan huruf asli dari kata yang berarti <b>${esc(q.label)}</b>.</p>
        </div>
        <div class="wt-track ${state.locked?'wt-moving':''}"><div class="wt-engine">🚂</div><div class="wt-wagons">${slots}</div></div>
        <p class="wt-instruction">Pilih kartu huruf, lalu pilih gerbong yang sesuai. Kamu juga bisa menyeret kartu ke gerbong.</p>
        <div class="wt-cards">${cards}</div>
        ${!state.locked?`<div class="wt-actions">
          <button class="alt" onclick="wazanTrainReset()">Kosongkan gerbong</button>
          <button onclick="wazanTrainCheck()" ${filled!==3?'disabled':''}>Periksa susunan</button>
        </div>`:''}
        ${state.notice?`<p class="wt-feedback ${state.locked?'good':'bad'}" role="status">${state.notice}</p>`:''}
        ${state.locked?`<button class="wt-next" onclick="wazanTrainNext()">Lanjut soal →</button>`:''}
      </section>`;
  }
  function pickCard(i) {
    if (!state || state.locked || state.slots.includes(i)) return;
    state.selected = i;
    render();
  }
  function place(slot, cardIndex=state?.selected) {
    if (!state || state.locked || cardIndex===null || cardIndex===undefined) return;
    if (state.slots.includes(cardIndex)) return;
    state.slots[slot] = cardIndex;
    state.selected = null;
    render();
  }
  function dragStart(event,i) {
    if (!state || state.locked || state.slots.includes(i)) return;
    event.dataTransfer.setData("text/plain",String(i));
    event.dataTransfer.effectAllowed = "move";
  }
  function drop(event,slot) {
    event.preventDefault();
    const i = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(i)) place(slot,i);
  }
  function reset() {
    if (!state || state.locked) return;
    state.slots = [null,null,null];
    state.selected = null;
    state.notice = "";
    render();
  }
  function check() {
    if (!state || state.locked || state.slots.some(x=>x===null)) return;
    const q = state.questions[state.n];
    const answer = state.slots.map(i=>state.cards[i]);
    const ok = answer.join("|") === q.root.join("|");
    playSfx(ok ? "correct" : "wrong");
    if (ok) {
      state.locked = true;
      state.notice = "✓ Tepat! Kereta bergerak. +10 poin dan +10 XP.";
      state.score += 10;
      xp += 10;
      points();
      render();
    } else {
      state.errors++;
      state.notice = "Belum tepat. Perhatikan posisi huruf pertama, kedua, dan ketiga. Susun ulang gerbong.";
      render();
    }
  }
  function next() {
    if (!state || !state.locked) return;
    state.n++;
    state.selected = null;
    state.slots = [null,null,null];
    state.notice = "";
    state.locked = false;
    if (state.n < state.questions.length) state.cards = shuffle([...state.questions[state.n].root]);
    render();
  }
  function finish() {
    const old = bestScore();
    const best = Math.max(old,state.score);
    try { localStorage.setItem(bestKey(),String(best)); } catch {}
    main.innerHTML = `${toolbar()}
      <section class="wt-result">
        <div class="wt-result-train">🚂</div>
        <small>PERJALANAN SELESAI</small>
        <h1>Kereta tiba di tujuan!</h1>
        <div class="wt-final-score">${state.score}<span>/50 poin</span></div>
        <p>Jawaban benar: ${state.score/10} dari 5 soal • Kesalahan susunan: ${state.errors}</p>
        <p>Rekor terbaik: <strong>${best}/50</strong></p>
        <button onclick="wazanTrainStart()">Main lagi</button>
        <button class="alt" onclick="location.hash=''">Kembali ke Arena</button>
      </section>`;
  }

  window.wazanTrainHome = home;
  window.wazanTrainStart = start;
  window.wazanTrainPickCard = pickCard;
  window.wazanTrainPlace = place;
  window.wazanTrainDragStart = dragStart;
  window.wazanTrainDrop = drop;
  window.wazanTrainReset = reset;
  window.wazanTrainCheck = check;
  window.wazanTrainNext = next;

  const previousRoute = route;
  window.removeEventListener("hashchange",previousRoute);
  route = function() {
    if (location.hash === "#g1") {
      epoch++;
      games = [];
      home();
    } else {
      previousRoute();
    }
  };
  window.addEventListener("hashchange",route);
  route();
})();
