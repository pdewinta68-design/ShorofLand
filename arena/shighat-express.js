/* Shighat Express — four-station tashrif train challenge. */
(() => {
  const labels = ["Fi'il Madhi","Fi'il Mudhari'","Mashdar","Isim Fa'il","Isim Maf'ul","Fi'il Amr"];
  const families = {
    kataba: {root:"كَتَبَ", meaning:"menulis", forms:["كَتَبَ","يَكْتُبُ","كِتَابَةً","كَاتِبٌ","مَكْتُوبٌ","اُكْتُبْ"]},
    nasara: {root:"نَصَرَ", meaning:"menolong", forms:["نَصَرَ","يَنْصُرُ","نَصْرًا","نَاصِرٌ","مَنْصُورٌ","اُنْصُرْ"]},
    fataha: {root:"فَتَحَ", meaning:"membuka", forms:["فَتَحَ","يَفْتَحُ","فَتْحًا","فَاتِحٌ","مَفْتُوحٌ","اِفْتَحْ"]},
    daraba: {root:"ضَرَبَ", meaning:"memukul", forms:["ضَرَبَ","يَضْرِبُ","ضَرْبًا","ضَارِبٌ","مَضْرُوبٌ","اِضْرِبْ"]}
  };
  const familyKeys = Object.keys(families);
  let state = null;

  function readProgress() {
    try { return JSON.parse(localStorage.getItem("shorof-shighat-express-progress") || "{}"); }
    catch { return {}; }
  }
  function saveProgress(completedStations=0, final=false) {
    if (!state) return;
    const all = readProgress();
    const old = all[state.key] || {};
    all[state.key] = {
      completedStations: Math.max(old.completedStations || 0, completedStations),
      bestScore: Math.max(old.bestScore || 0, state.score),
      stars: final ? Math.max(old.stars || 0, state.stars || 0) : (old.stars || 0),
      completed: Boolean(old.completed || final)
    };
    try { localStorage.setItem("shorof-shighat-express-progress", JSON.stringify(all)); } catch {}
  }
  function toolbar() {
    return `<div class="toolbar">
      <button onclick="location.hash='#g0'">← Pilih mode</button>
      <button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button>
    </div>`;
  }
  function home() {
    const progress = readProgress();
    main.innerHTML = `${toolbar()}
      <section class="sx-hero">
        <small>ARENA 01 • KERETA TASHRIF</small>
        <h1>🚂 Shighat Express</h1>
        <p>Naiki kereta tashrif dan selesaikan empat stasiun untuk menyusun enam bentuk kata.</p>
      </section>
      <section class="sx-select panel">
        <h2>Pilih kata dasar</h2>
        <p>Setiap kata akan melewati empat stasiun tantangan.</p>
        <div class="sx-root-grid">${familyKeys.map(key=>{
          const f=families[key], p=progress[key]||{};
          return `<button class="sx-root-card" onclick="shighatExpressStart('${key}')">
            <strong class="arabic" lang="ar" dir="rtl">${f.root}</strong>
            <span>${f.meaning}</span>
            <small>${p.completed?'✓ Pernah diselesaikan':(p.completedStations?`Progres ${p.completedStations}/4 stasiun`:'4 stasiun • 6 gerbong')}</small>
            <b>Berangkat →</b>
          </button>`;
        }).join("")}</div>
      </section>`;
  }
  function start(key) {
    if (!families[key]) return home();
    epoch++;
    state = {
      key, family:families[key], station:0, question:0,
      score:0, mistakes:0, started:Date.now(), locked:false, correct:false, currentOptions:null,
      feedback:"", selected:null, slots:Array(6).fill(null),
      cards:[], missingIndex:familyKeys.indexOf(key)%6
    };
    state.cards = shuffle(state.family.forms.map((value,index)=>({value,index})));
    render();
  }
  function header() {
    const names=["Stasiun 1 • Kenali Shighat","Stasiun 2 • Susun Gerbong","Stasiun 3 • Lengkapi Bentuk","Stasiun 4 • Tanpa Petunjuk"];
    return `${toolbar()}
      <section class="sx-game-head">
        <div><small>SHIGHAT EXPRESS • ${esc(state.family.meaning.toUpperCase())}</small><h1>${names[state.station]}</h1></div>
        <div class="sx-score">★ ${state.score} poin</div>
      </section>
      <div class="sx-station-progress">${[0,1,2,3].map(i=>`<span class="${i<state.station?'done':i===state.station?'active':''}">${i+1}</span>`).join("")}</div>
      <div class="sx-train-track ${state.correct?'sx-moving':''}"><div class="sx-train-engine">🚂</div>${[0,1,2,3,4,5].map(()=>'<div class="sx-track-car">▰</div>').join("")}</div>`;
  }
  function render() {
    if (!state) return home();
    if (state.station===0) return renderIdentify();
    if (state.station===1) return renderArrange(true);
    if (state.station===2) return renderMissing();
    if (state.station===3) return renderArrange(false);
  }
  function renderIdentify() {
    const i=state.question, q=state.family.forms[i];
    const options = state.currentOptions || shuffle([
      q,
      ...familyKeys.filter(k=>k!==state.key).map(k=>families[k].forms[i])
    ]);
    state.currentOptions=options;
    main.innerHTML = `${header()}
      <section class="sx-panel panel">
        <div class="sx-stage-tag">SOAL ${i+1}/6</div>
        <h2>Manakah bentuk <b>${labels[i]}</b> dari kata dasar <span class="arabic" lang="ar" dir="rtl">${state.family.root}</span>?</h2>
        <div class="sx-options">${options.map((v,j)=>`<button class="sx-option arabic" lang="ar" dir="rtl" onclick="shighatExpressAnswer(${j})" ${state.locked?'disabled':''}>${v}</button>`).join("")}</div>
        ${state.feedback?`<p class="sx-feedback ${state.locked?'good':'bad'}" role="status">${state.feedback}</p>`:""}
        ${state.locked?`<button class="sx-next" onclick="shighatExpressContinue()">Lanjut →</button>`:""}
      </section>`;
  }
  function renderArrange(showLabels) {
    const stage = state.station===1 ? "Susun enam kartu ke gerbong sesuai urutan tashrif." : "Tantangan akhir! Susun tanpa petunjuk nama shighat.";
    const cards = state.cards.map((card,i)=>{
      const used=state.slots.includes(i);
      return `<button class="sx-card ${state.selected===i?'selected':''}" draggable="${!used}" ${used?'disabled':''}
        onclick="shighatExpressPick(${i})" ondragstart="shighatExpressDragStart(event,${i})">
        <span class="arabic" lang="ar" dir="rtl">${card.value}</span>
      </button>`;
    }).join("");
    const slots = state.slots.map((cardIndex,i)=>{
      const value=cardIndex===null?"؟":state.cards[cardIndex].value;
      return `<button class="sx-wagon ${cardIndex!==null?'filled':''}" onclick="shighatExpressPlace(${i})"
        ondragover="event.preventDefault()" ondrop="shighatExpressDrop(event,${i})">
        ${showLabels?`<small>${labels[i]}</small>`:`<small>GERBONG ${i+1}</small>`}
        <strong class="arabic" lang="ar" dir="rtl">${value}</strong>
      </button>`;
    }).join("");
    main.innerHTML = `${header()}
      <section class="sx-panel panel">
        <h2>${stage}</h2>
        <p>${showLabels?"Susun mulai dari Fi'il Madhi sampai Fi'il Amr. Nama shighat tersedia pada setiap gerbong.":"Urutkan dari Fi'il Madhi, Mudhari', Mashdar, Isim Fa'il, Isim Maf'ul, hingga Fi'il Amr. Nama gerbong disembunyikan."}</p>
        <div class="sx-wagons">${slots}</div>
        <div class="sx-cards">${cards}</div>
        <div class="sx-actions">
          <button class="alt" onclick="shighatExpressReset()">Kosongkan gerbong</button>
          <button onclick="shighatExpressCheckArrange()" ${state.slots.some(x=>x===null)?'disabled':''}>Periksa susunan</button>
        </div>
        ${state.feedback?`<p class="sx-feedback ${state.locked?'good':'bad'}" role="status">${state.feedback}</p>`:""}
        ${state.locked?`<button class="sx-next" onclick="shighatExpressContinue()">Kereta lanjut →</button>`:""}
      </section>`;
  }
  function renderMissing() {
    const i=state.missingIndex, f=state.family.forms;
    const options=state.currentOptions || shuffle([f[i],...familyKeys.filter(k=>k!==state.key).map(k=>families[k].forms[i])]);
    state.currentOptions=options;
    const sequence=f.map((value,j)=>`<div class="sx-missing-cell ${j===i?'missing':''}">
      <small>${labels[j]}</small><strong class="arabic" lang="ar" dir="rtl">${j===i?'؟':value}</strong>
    </div>`).join("");
    main.innerHTML = `${header()}
      <section class="sx-panel panel">
        <h2>Lengkapi bentuk tashrif yang hilang</h2>
        <p>Perhatikan urutan enam shighat. Pilih bentuk yang tepat untuk bagian kosong.</p>
        <div class="sx-missing-grid">${sequence}</div>
        <div class="sx-options">${options.map((v,j)=>`<button class="sx-option arabic" lang="ar" dir="rtl" onclick="shighatExpressMissing(${j})" ${state.locked?'disabled':''}>${v}</button>`).join("")}</div>
        ${state.feedback?`<p class="sx-feedback ${state.locked?'good':'bad'}" role="status">${state.feedback}</p>`:""}
        ${state.locked?`<button class="sx-next" onclick="shighatExpressContinue()">Lanjut →</button>`:""}
      </section>`;
  }
  function addXP(amount) {
    state.score += amount;
    xp += amount;
    points();
  }
  function answer(index) {
    if (!state || state.locked) return;
    const ok = state.currentOptions[index] === state.family.forms[state.question];
    if (ok) {
      addXP(10);
      state.feedback = "✓ Tepat! +10 poin dan +10 XP.";
    } else {
      state.mistakes++;
      state.feedback = `Belum tepat. Jawaban yang benar: ${state.family.forms[state.question]}.`;
    }
    state.locked = true;
    state.correct = ok;
    playSfx(ok ? "correct" : "wrong");
    renderIdentify();
  }
  function missing(index) {
    if (!state || state.locked) return;
    const ok = state.currentOptions[index] === state.family.forms[state.missingIndex];
    if (ok) {
      addXP(10);
      state.feedback = "✓ Bentuk yang hilang berhasil ditemukan! +10 XP.";
    } else {
      state.mistakes++;
      state.feedback = `Belum tepat. Bentuk yang benar adalah ${state.family.forms[state.missingIndex]}.`;
    }
    state.locked = true;
    state.correct = ok;
    playSfx(ok ? "correct" : "wrong");
    renderMissing();
  }
  function pick(i) {
    if (!state || state.locked || state.slots.includes(i)) return;
    state.selected=i; renderArrange(state.station===1);
  }
  function place(slot,cardIndex=state?.selected) {
    if (!state || state.locked || cardIndex===null || cardIndex===undefined) return;
    if (state.slots.includes(cardIndex) || state.slots[slot]!==null) return;
    state.slots[slot]=cardIndex; state.selected=null;
    renderArrange(state.station===1);
  }
  function dragStart(event,i) {
    if (!state || state.locked || state.slots.includes(i)) return;
    event.dataTransfer.setData("text/plain",String(i));
    event.dataTransfer.effectAllowed="move";
  }
  function drop(event,slot) {
    event.preventDefault();
    const i=Number(event.dataTransfer.getData("text/plain"));
    if (Number.isInteger(i)) place(slot,i);
  }
  function resetArrange() {
    if (!state || state.locked) return;
    state.slots=Array(6).fill(null); state.selected=null; state.feedback=""; state.correct=false;
    renderArrange(state.station===1);
  }
  function checkArrange() {
    if (!state || state.locked || state.slots.some(x=>x===null)) return;
    const result=state.slots.map(i=>state.cards[i].index);
    const ok=result.every((v,i)=>v===i);
    playSfx(ok ? "correct" : "wrong");
    if (ok) {
      addXP(60);
      state.locked=true;
      state.correct=true;
      state.feedback="✓ Semua gerbong tersambung! Kereta bergerak. +60 XP.";
    } else {
      state.mistakes++;
      state.correct=false;
      state.feedback="Urutan belum tepat. Periksa kembali susunan enam shighat, lalu coba lagi.";
    }
    renderArrange(state.station===1);
  }
  function continueStation() {
    if (!state || !state.locked) return;
    if (state.station===0) {
      if (state.question<5) {
        state.question++; state.locked=false; state.correct=false; state.currentOptions=null; state.feedback=""; renderIdentify(); return;
      }
      saveProgress(1);
      state.station=1;
    } else if (state.station===1) {
      saveProgress(2);
      state.station=2;
    } else if (state.station===2) {
      saveProgress(3);
      state.station=3;
    } else {
      return finish();
    }
    state.locked=false; state.correct=false; state.currentOptions=null; state.feedback=""; state.selected=null;
    state.slots=Array(6).fill(null);
    state.cards=shuffle(state.family.forms.map((value,index)=>({value,index})));
    render();
  }
  function finish() {
    const seconds=Math.max(1,Math.round((Date.now()-state.started)/1000));
    state.stars=state.mistakes===0?3:state.mistakes<=3?2:1;
    saveProgress(4,true);
    main.innerHTML = `${toolbar()}
      <section class="sx-result panel">
        <div class="sx-result-train">🚂</div>
        <small>SEMUA STASIUN SELESAI</small>
        <h1>Kereta tiba di tujuan!</h1>
        <div class="sx-stars">${"★".repeat(state.stars)}${"☆".repeat(3-state.stars)}</div>
        <div class="sx-result-score">${state.score}<small>poin</small></div>
        <div class="sx-result-stats">
          <span>⏱ Waktu <b>${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}</b></span>
          <span>✎ Kesalahan <b>${state.mistakes}</b></span>
          <span>🚉 Stasiun <b>4/4</b></span>
        </div>
        <p>${state.stars===3?"Luar biasa! Semua stasiun selesai tanpa kesalahan.":state.stars===2?"Bagus! Terus berlatih agar bisa meraih tiga bintang.":"Perjalanan selesai. Coba lagi untuk meningkatkan bintang."}</p>
        <button onclick="shighatExpressStart('${state.key}')">Ulangi kata ini</button>
        <button class="alt" onclick="shighatExpressHome()">Pilih kata lain</button>
      </section>`;
  }

  window.shighatExpressHome=home;
  window.shighatExpressStart=start;
  window.shighatExpressAnswer=answer;
  window.shighatExpressMissing=missing;
  window.shighatExpressPick=pick;
  window.shighatExpressPlace=place;
  window.shighatExpressDragStart=dragStart;
  window.shighatExpressDrop=drop;
  window.shighatExpressReset=resetArrange;
  window.shighatExpressCheckArrange=checkArrange;
  window.shighatExpressContinue=continueStation;

  const previousRoute=route;
  window.removeEventListener("hashchange",previousRoute);
  route=function(){
    if(location.hash==="#sh1"){
      epoch++;
      games=[];
      home();
    }else{
      previousRoute();
    }
  };
  window.addEventListener("hashchange",route);
  route();
})();
