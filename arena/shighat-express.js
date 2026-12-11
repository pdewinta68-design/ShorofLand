/* Shighat Express — compact train: five questions across three stations and three carriages. */
(() => {
  const labels = ["Fi'il Madhi","Fi'il Mudhari'","Mashdar","Isim Fa'il","Isim Maf'ul","Fi'il Amr"];
  const families = {
    kataba: {root:"كَتَبَ", meaning:"menulis", forms:["كَتَبَ","يَكْتُبُ","كِتَابَةً","كَاتِبٌ","مَكْتُوبٌ","اُكْتُبْ"]},
    nasara: {root:"نَصَرَ", meaning:"menolong", forms:["نَصَرَ","يَنْصُرُ","نَصْرًا","نَاصِرٌ","مَنْصُورٌ","اُنْصُرْ"]},
    fataha: {root:"فَتَحَ", meaning:"membuka", forms:["فَتَحَ","يَفْتَحُ","فَتْحًا","فَاتِحٌ","مَفْتُوحٌ","اِفْتَحْ"]},
    daraba: {root:"ضَرَبَ", meaning:"memukul", forms:["ضَرَبَ","يَضْرِبُ","ضَرْبًا","ضَارِبٌ","مَضْرُوبٌ","اِضْرِبْ"]}
  };
  const familyKeys = Object.keys(families);
  const carriages = [
    {name:"Gerbong 1", indices:[0,1], title:"Fi'il Madhi + Fi'il Mudhari'"},
    {name:"Gerbong 2", indices:[2,3], title:"Mashdar + Isim Fa'il"},
    {name:"Gerbong 3", indices:[4,5], title:"Isim Maf'ul + Fi'il Amr"}
  ];
  const stationNames = ["Kenali Shighat","Susun Tiga Gerbong","Lengkapi Tashrif"];
  const totalQuestions = 5;
  const stationForQuestion = question => question < 2 ? 0 : question < 4 ? 1 : 2;
  let state = null;

  function toolbar() {
    return `<div class="toolbar"><button onclick="location.hash='#g0'">← Pilih mode</button><button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button></div>`;
  }
  function home() {
    main.innerHTML = `${toolbar()}
      <section class="sx-hero"><small>ARENA 01 • KERETA TASHRIF</small><h1>🚂 Shighat Express</h1>
        <p>Latihan ringkas tiga stasiun. Enam shighat tetap lengkap, dikelompokkan ke dalam tiga gerbong.</p></section>
      <section class="sx-select panel"><h2>Pilih kata dasar</h2>
        <p>Setiap perjalanan berisi 5 soal dalam 3 stasiun. Enam shighat tetap lengkap dan dikelompokkan ke dalam tiga gerbong.</p>
        <div class="sx-root-grid">${familyKeys.map(key=>{const f=families[key];return `<button class="sx-root-card" onclick="shighatExpressStart('${key}')">
          <strong class="arabic" lang="ar" dir="rtl">${f.root}</strong><span>${f.meaning}</span>
          <small>5 soal • 3 stasiun • 3 gerbong</small><b>Berangkat →</b></button>`}).join("")}</div>
      </section>`;
  }
  function start(key) {
    if (!families[key]) return home();
    epoch++;
    state = {key, family:families[key], station:0, question:0, carriageOrder:shuffle([0,1,2,0,1]), score:0, mistakes:0, started:Date.now(),
      locked:false, feedback:"", answers:["",""], selected:null, slots:[null,null], cards:shuffle([0,1,2,3,4,5])};
    render();
  }
  function header() {
    const done=state.station;
    return `${toolbar()}<section class="sx-game-head"><div><small>SHIGHAT EXPRESS • ${esc(state.family.meaning.toUpperCase())}</small>
      <h1>Stasiun ${state.station+1}/3 • ${stationNames[state.station]}</h1></div><div class="sx-score">★ ${state.score} poin</div></section>
      <div class="sx-station-progress">${[0,1,2].map(i=>`<span class="${i<done?'done':i===done?'active':''}">${i+1}</span>`).join("")}</div>
      <div class="sx-train-track"><div class="sx-train-engine">🚂</div>${carriages.map((c,i)=>`<div class="sx-track-car" title="${c.title}">🚃<small>${i+1}</small></div>`).join("")}</div>
      <div class="sx-compact-progress"><span>Soal ${state.question+1}/${totalQuestions}</span><progress max="${totalQuestions}" value="${state.question}"></progress></div>`;
  }
  function pair() { return carriages[state.carriageOrder[state.question] ?? (state.question % carriages.length)].indices; }
  function render() {
    if (!state) return home();
    if (state.station===0) return renderIdentify();
    if (state.station===1) return renderArrange();
    return renderMissing();
  }
  function renderIdentify() {
    const indices=pair();
    const forms=indices.map((i,slot)=>`<article class="sx-identify-card"><small>${carriages[state.question].name} • Bentuk ${slot+1}</small>
      <strong class="arabic" lang="ar" dir="rtl">${state.family.forms[i]}</strong>
      <label>Nama shighat<select onchange="shighatExpressSetLabel(${slot},this.value)" ${state.locked?'disabled':''}>
        <option value="">Pilih shighat</option>${labels.map((label,j)=>`<option value="${j}" ${state.answers[slot]===String(j)?'selected':''}>${label}</option>`).join("")}
      </select></label></article>`).join("");
    main.innerHTML=`${header()}<section class="sx-panel panel"><div class="sx-stage-tag">SOAL ${state.question+1}/${totalQuestions}</div>
      <h2>Kenali dua bentuk pada ${carriages[state.question].name}</h2>
      <p>Perhatikan harakat dan bentuk katanya, lalu pilih nama shighat yang tepat untuk masing-masing.</p>
      <div class="sx-identify-grid">${forms}</div>
      ${state.feedback?`<p class="sx-feedback ${state.locked?'good':'bad'}">${state.feedback}</p>`:''}
      ${state.locked?`<button class="sx-next" onclick="shighatExpressContinue()">Lanjut soal →</button>`:`<button class="sx-next" onclick="shighatExpressCheckIdentify()" ${state.answers.some(x=>x==='')?'disabled':''}>Periksa jawaban</button>`}
    </section>`;
  }
  function setLabel(slot,value) { if(!state||state.locked)return; state.answers[slot]=value; state.feedback=""; renderIdentify(); }
  function renderArrange() {
    const indices=pair(), carriage=carriages[state.question];
    const slots=state.slots.map((cardIndex,i)=>`<button class="sx-mini-wagon ${cardIndex!==null?'filled':''}" onclick="shighatExpressPlace(${i})"
      ondragover="event.preventDefault()" ondrop="shighatExpressDrop(event,${i})">
      <small>${labels[indices[i]]}</small><strong class="arabic" lang="ar" dir="rtl">${cardIndex===null?'؟':state.family.forms[state.cards[cardIndex]]}</strong></button>`).join("");
    const cards=state.cards.map((formIndex,i)=>`<button class="sx-card ${state.selected===i?'selected':''}" draggable="${!state.slots.includes(i)}"
      ${state.slots.includes(i)?'disabled':''} onclick="shighatExpressPick(${i})" ondragstart="shighatExpressDragStart(event,${i})">
      <span class="arabic" lang="ar" dir="rtl">${state.family.forms[formIndex]}</span></button>`).join("");
    main.innerHTML=`${header()}<section class="sx-panel panel"><div class="sx-stage-tag">SOAL ${state.question+1}/${totalQuestions}</div>
      <h2>Rangkai ${carriage.name}</h2><p>Masukkan dua kartu shighat yang tepat ke gerbong ini. Enam bentuk tersedia, tetapi hanya dua yang menjadi pasangan gerbong ini.</p>
      <div class="sx-mini-wagons">${slots}</div><div class="sx-cards">${cards}</div>
      <div class="sx-actions"><button class="alt" onclick="shighatExpressReset()">Kosongkan gerbong</button>
      ${state.locked?`<button onclick="shighatExpressContinue()">Lanjut soal →</button>`:`<button onclick="shighatExpressCheckArrange()" ${state.slots.some(x=>x===null)?'disabled':''}>Periksa gerbong</button>`}</div>
      ${state.feedback?`<p class="sx-feedback ${state.locked?'good':'bad'}">${state.feedback}</p>`:''}
    </section>`;
  }
  function renderMissing() {
    const indices=pair(), missingSet=new Set(indices);
    const sequence=state.family.forms.map((form,i)=>`<div class="sx-missing-cell ${missingSet.has(i)?'missing':''}">
      <small>${labels[i]}</small><strong class="arabic" lang="ar" dir="rtl">${missingSet.has(i)?'؟':form}</strong></div>`).join("");
    const selectors=indices.map((idx,slot)=>`<label>${labels[idx]}<select onchange="shighatExpressSetMissing(${slot},this.value)" ${state.locked?'disabled':''}>
      <option value="">Pilih bentuk</option>${state.family.forms.map((form,j)=>`<option value="${j}" ${state.answers[slot]===String(j)?'selected':''}>${form}</option>`).join("")}
    </select></label>`).join("");
    main.innerHTML=`${header()}<section class="sx-panel panel"><div class="sx-stage-tag">SOAL ${state.question+1}/${totalQuestions}</div>
      <h2>Lengkapi dua bentuk yang hilang</h2><p>Perhatikan urutan enam shighat. Pilih dua bentuk yang tepat untuk melengkapi bagian kosong.</p>
      <div class="sx-missing-grid">${sequence}</div><div class="sx-missing-selectors">${selectors}</div>
      ${state.feedback?`<p class="sx-feedback ${state.locked?'good':'bad'}">${state.feedback}</p>`:''}
      ${state.locked?`<button class="sx-next" onclick="shighatExpressContinue()">Lanjut soal →</button>`:`<button class="sx-next" onclick="shighatExpressCheckMissing()" ${state.answers.some(x=>x==='')?'disabled':''}>Periksa jawaban</button>`}
    </section>`;
  }
  function markResult(ok,successText,wrongText) {
    if(!state||state.locked)return;
    if(ok){state.locked=true;state.score+=10;xp+=10;points();state.feedback="✓ "+successText+" +10 XP.";}
    else{state.mistakes++;state.feedback="Belum tepat. "+wrongText;}
    playSfx(ok?'correct':'wrong');
    render();
  }
  function checkIdentify() {
    const expected=pair();
    const ok=expected.every((idx,slot)=>state.answers[slot]===String(idx));
    markResult(ok,"Dua shighat dikenali","Periksa kembali nama shighat dan bentuk katanya.");
  }
  function checkArrange() {
    const expected=pair();
    const actual=state.slots.map(i=>i===null?null:state.cards[i]);
    const ok=actual.every((value,i)=>value===expected[i]);
    markResult(ok,"Gerbong tersambung dan kereta berjalan","Susun dua bentuk sesuai label gerbong.");
  }
  function checkMissing() {
    const expected=pair();
    const ok=expected.every((idx,slot)=>state.answers[slot]===String(idx));
    markResult(ok,"Tashrif lengkap","Pilih dua bentuk yang belum muncul pada urutan.");
  }
  function continueStation() {
    if(!state||!state.locked)return;
    if(state.question>=totalQuestions-1)return finish();
    state.question++;
    state.station=stationForQuestion(state.question);
    state.locked=false;state.feedback="";state.answers=["",""];state.selected=null;state.slots=[null,null];
    state.cards=shuffle([0,1,2,3,4,5]);render();
  }
  function pick(i){if(!state||state.locked||state.slots.includes(i))return;state.selected=i;renderArrange();}
  function place(slot,cardIndex=state?.selected){
    if(!state||state.locked||cardIndex===null||cardIndex===undefined||state.slots[slot]!==null||state.slots.includes(cardIndex))return;
    state.slots[slot]=cardIndex;state.selected=null;renderArrange();
  }
  function dragStart(event,i){if(!state||state.locked||state.slots.includes(i))return;event.dataTransfer.setData("text/plain",String(i));event.dataTransfer.effectAllowed="move";}
  function drop(event,slot){event.preventDefault();const i=Number(event.dataTransfer.getData("text/plain"));if(Number.isInteger(i))place(slot,i);}
  function reset(){if(!state||state.locked)return;state.slots=[null,null];state.selected=null;state.feedback="";renderArrange();}
  function finish(){
    const seconds=Math.max(1,Math.round((Date.now()-state.started)/1000));
    const total=totalQuestions,correct=state.score/10,stars=state.mistakes===0?3:state.mistakes<=2?2:1;
    main.innerHTML=`${toolbar()}<section class="sx-result panel"><div class="sx-result-train">🚂</div><small>PERJALANAN SELESAI</small>
      <h1>Kereta tiba di tujuan!</h1><div class="sx-stars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</div>
      <div class="sx-result-score">${state.score}<small>/50 poin</small></div>
      <div class="sx-result-stats"><span>✓ Benar <b>${correct}/${total} soal</b></span><span>✎ Kesalahan <b>${state.mistakes}</b></span>
      <span>🚉 Stasiun <b>3/3</b></span><span>⏱ Waktu <b>${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,"0")}</b></span></div>
      <p>Enam shighat telah dilatih melalui 5 soal dalam tiga gerbong dan tiga stasiun.</p>
      <button onclick="shighatExpressStart('${state.key}')">Ulangi perjalanan</button><button class="alt" onclick="shighatExpressHome()">Pilih kata lain</button>
    </section>`;
  }
  window.shighatExpressHome=home;
  window.shighatExpressStart=start;
  window.shighatExpressSetLabel=setLabel;
  window.shighatExpressCheckIdentify=checkIdentify;
  window.shighatExpressPick=pick;
  window.shighatExpressPlace=place;
  window.shighatExpressDragStart=dragStart;
  window.shighatExpressDrop=drop;
  window.shighatExpressReset=reset;
  window.shighatExpressCheckArrange=checkArrange;
  window.shighatExpressSetMissing=(slot,value)=>{if(!state||state.locked)return;state.answers[slot]=value;state.feedback="";renderMissing();};
  window.shighatExpressCheckMissing=checkMissing;
  window.shighatExpressContinue=continueStation;

  const previousRoute=route;
  window.removeEventListener("hashchange",previousRoute);
  route=function(){
    if(location.hash==="#sh1"){
      let fromMatch=window.__shorofExpressFromMatch===true;
      window.__shorofExpressFromMatch=false;
      try{
        fromMatch=fromMatch||sessionStorage.getItem("shorof-express-from-match")==="1";
        sessionStorage.removeItem("shorof-express-from-match");
      }catch{}
      const url=new URL(location.href);
      if(url.searchParams.get("portalExpress")==="1"){
        fromMatch=true;url.searchParams.delete("portalExpress");history.replaceState(null,"",url.pathname+url.search+url.hash);
      }
      if(fromMatch){epoch++;games=[];home();}else{location.hash="#g0";}
    }else previousRoute();
  };
  window.addEventListener("hashchange",route);
  route();
})();
