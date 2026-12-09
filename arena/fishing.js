function fishArt(i){let c=['#e8b94c','#f28b42','#8bc46b','#8cb9d5','#cba0d9','#e9ce69'][i%6], dark=['#987129','#a94d28','#477b42','#486e91','#77538e','#9b7934'][i%6];let body=i%3===0?'M48 55 Q55 12 112 14 Q168 12 190 48 Q203 78 159 94 Q92 111 48 55Z':i%3===1?'M48 55 Q82 18 136 24 Q181 25 194 54 Q182 88 132 90 Q79 91 48 55Z':'M48 55 Q72 4 130 10 Q184 14 194 55 Q183 103 125 103 Q73 101 48 55Z';return `<svg viewBox="0 0 210 116" aria-hidden="true"><defs><linearGradient id="fg${i}" x2="0" y2="1"><stop stop-color="#fff2b9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${dark}"/></linearGradient><clipPath id="fc${i}"><path d="${body}"/></clipPath></defs><g stroke="#354a43" stroke-width="3" stroke-linejoin="round"><path d="M60 56 Q32 31 12 24 Q22 49 8 56 Q22 63 12 89 Q38 82 60 56Z" fill="${c}"/><path d="M75 28 Q91 4 113 5 L139 24 M90 87 Q108 112 135 105 L150 87" fill="${c}"/><path d="${body}" fill="url(#fg${i})"/><g clip-path="url(#fc${i})" fill="none" stroke="${dark}" opacity=".48">${[65,88,111].map(x=>`<path d="M${x} 13 Q${x+20} 36 ${x+5} 54 Q${x-5} 78 ${x+15} 103" stroke-width="9"/>`).join('')}</g><path d="M153 31 Q140 55 153 77" fill="none" stroke="${dark}"/><path d="M134 64 Q115 57 108 79 Q125 88 134 64Z" fill="${c}"/><ellipse cx="174" cy="43" rx="14" ry="17" fill="#fffdf1"/><ellipse cx="179" cy="45" rx="6" ry="9" fill="#273b39"/><circle cx="181" cy="41" r="2.5" fill="white" stroke="none"/><path d="M178 70 Q188 77 194 65" fill="none" stroke-linecap="round"/><path d="M58 42 Q77 22 101 24" stroke="#fff6ce" stroke-width="4" fill="none" opacity=".8"/></g></svg>`;}
const fishArabic=s=>typeof s==='string'&&/^[\u0600-\u06ff\s]+$/.test(s);const fishBanks=BANK.map(b=>b.filter(q=>typeof q.a==='string'&&q.o.length>=2&&q.o.every(fishArabic)&&q.o.includes(q.a)&&new Set(q.o).size===q.o.length));
const extraFamilies=[['كَتَبَ','يَكْتُبُ','اُكْتُبْ','كِتَابَةً','كَاتِبٌ','مَكْتُوبٌ'],['ضَرَبَ','يَضْرِبُ','اِضْرِبْ','ضَرْبًا','ضَارِبٌ','مَضْرُوبٌ'],...families.map(f=>f.slice(0,6))];extraFamilies.forEach(f=>f.forEach((a,i)=>fishBanks[0].push({p:`Tangkap ${forms[i]} dari ${f[0]}`,a,o:[a,...shuffle(f.filter(x=>x!==a)).slice(0,3)]})));
// Every fish is a playable answer; keep exactly one correct answer.
fishBanks[0]=fishBanks[0].map(q=>q.p.startsWith('Pilih bentuk')?{...q,p:q.p+' dari نَصَرَ'}:q);
function fullFishOptions(q){
 let wrong=[...new Set(q.o.filter(w=>w!==q.a))];
 if(fishBanks[0].includes(q)){
  const root=extraFamilies.find(f=>q.p.includes(f[0]));
  if(root) wrong=[...new Set([...wrong,...root,...shuffle(extraFamilies.filter(f=>f!==root).flat())])].filter(w=>w!==q.a);
 }else if(q.o.every(w=>w.length===1)){
  wrong=[...new Set([...wrong,...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'])].filter(w=>w!==q.a);
 }
 const choices=shuffle(wrong).slice(0,11);let j=0;
 while(choices.length<11)choices.push(wrong[j++%wrong.length]);
 return shuffle([q.a,...choices]);
}

let fishing;
const fishStartBase = shStart;

function fishLevelPool(level) {
  const pools = {
    easy: fishBanks[0],
    normal: [...fishBanks[3], ...fishBanks[4]],
    hard: [...fishBanks[2], ...fishBanks[6]]
  };
  // Preserve ten questions at Normal after retiring the old Word Builder bank.
  const normalExtra = [
    ['نَصَرَ','يَنْصُرُ'],['ضَرَبَ','يَضْرِبُ'],['فَتَحَ','يَفْتَحُ'],
    ['حَمِدَ','يَحْمَدُ'],['كَرُمَ','يَكْرُمُ'],['حَسِبَ','يَحْسِبُ'],
    ['كَتَبَ','يَكْتُبُ'],['جَلَسَ','يَجْلِسُ'],['سَمِعَ','يَسْمَعُ'],['خَرَجَ','يَخْرُجُ']
  ];
  if(level==='normal'){
    const extra=normalExtra.map(([m,u])=>({p:'Bentuk mudhari’ dari '+m+' adalah…',a:u,o:[u,...shuffle(normalExtra.map(x=>x[1]).filter(x=>x!==u)).slice(0,3)]}));
    pools.normal=[...pools.normal,...extra];
  }
  const pool = pools[level] || pools.easy;
  return pool.length ? pool : fishBanks.filter((_, i) => allowedGames.includes(i)).flat();
}

shStart = function(m) {
  if (m !== 0) return fishStartBase(m);
  epoch++;
  main.innerHTML = `
    <div class="toolbar">
      <button onclick="location.hash='#g0'">← Pilih mode</button>
      <button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button>
    </div>
    <section class="hero">
      <small>ARENA 01 • SHIGHAT MATCH</small>
      <h1>🎣 Shighat Fishing</h1>
      <p>Tangkap ikan yang membawa jawaban tepat. Pilih tingkat kesulitan soal untuk memulai.</p>
    </section>
    <section class="panel fish-level-panel">
      <h2>Pilih level soal</h2>
      <label for="fishlevel">Tingkat kesulitan
        <select id="fishlevel">
          <option value="easy">Easy — bentuk shighat dasar</option>
          <option value="normal">Normal — wazan dan pembentukan kata</option>
          <option value="hard">Hard — klasifikasi bina' dan dhamir</option>
        </select>
      </label>
      <button onclick="beginFishing()">Mulai memancing</button>
    </section>`;
}

function beginFishing(levelOverride) {
  unlockSound();
  const level = levelOverride || $('fishlevel')?.value || fishing?.level || 'easy';
  const pool = fishLevelPool(level);
  fishing = {
    qs: shuffle(pool).slice(0, 10),
    n: 0, score: 0, streak: 0, locked: false, level
  };
  epoch++;
  main.innerHTML = `
    <div class="toolbar">
      <button onclick="shStart(0)">← Pilih level</button>
      <button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button>
    </div>
    <section class="panel" id="fishboard"></section>`;
  drawFishing();
}

function drawFishing() {
  const f = fishing, b = $('fishboard');
  if (!b) return;
  if (f.n >= f.qs.length) {
    playSfx("win");
    b.innerHTML = `
      <h1>🏆 Hasil memancing</h1>
      <p>Level ${f.level.toUpperCase()} • ${f.score} XP • ${f.score/10}/${f.qs.length} ikan benar</p>
      <button onclick="beginFishing('${f.level}')">Main lagi</button>
      <button class="alt" onclick="shStart(0)">Pilih level lain</button>`;
    return;
  }
  const q = f.qs[f.n];
  f.opts = fullFishOptions(q);
  f.locked = false;
  b.innerHTML = `
    <small>SHIGHAT FISHING • ${f.level.toUpperCase()} • SOAL ${f.n+1}/${f.qs.length} • SKOR ${f.score}</small>
    <progress max="${f.qs.length}" value="${f.n}"></progress>
    <h2>${esc(q.p)}</h2>
    <div class="pond" id="pond">
      <div class="angler painted-angler" aria-label="Ilustrasi pemancing 2D">
        <svg class="fisher-illustration" viewBox="0 0 180 210" role="img" aria-label="Anak pemancing sederhana">
          <path d="M112 64 L161 12" stroke="#704a2b" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M161 12 Q170 28 160 44" stroke="#f8e9c7" stroke-width="2.5" fill="none"/>
          <path d="M68 44 Q72 17 103 19 Q130 22 132 47 L125 55 L70 55Z" fill="#2b5d70" stroke="#173e4d" stroke-width="3"/>
          <path d="M68 45 Q97 34 132 46" stroke="#e9c46a" stroke-width="5" fill="none"/>
          <circle cx="98" cy="70" r="29" fill="#efc49d" stroke="#9c694e" stroke-width="2"/>
          <path d="M70 66 Q71 35 99 38 Q124 39 127 64 Q111 54 94 56 Q80 56 70 66" fill="#4a3b32"/>
          <circle cx="88" cy="72" r="2.8" fill="#243d38"/><circle cx="108" cy="72" r="2.8" fill="#243d38"/>
          <path d="M90 85 Q99 93 108 84" stroke="#9b5e50" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M70 105 Q98 91 126 105 L139 151 Q99 165 57 151Z" fill="#3e8a70" stroke="#205b4a" stroke-width="3"/>
          <path d="M68 113 L42 145 Q38 153 46 158 L57 155 L80 130" fill="#efc49d" stroke="#9c694e" stroke-width="2"/>
          <path d="M126 113 L145 139 Q151 147 145 153 L135 151 L115 131" fill="#efc49d" stroke="#9c694e" stroke-width="2"/>
          <path d="M72 151 L70 187 L91 187 L97 157 M105 157 L112 187 L132 187 L124 150" fill="#35506a" stroke="#243c50" stroke-width="3"/>
          <path d="M66 187 L92 187 L94 198 L62 198Z M109 187 L134 187 L140 198 L111 198Z" fill="#574535"/>
          <path d="M48 157 Q34 163 28 178" stroke="#efc49d" stroke-width="8" fill="none" stroke-linecap="round"/>
          <path d="M28 178 L17 185" stroke="#704a2b" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="98" cy="204" rx="68" ry="5" fill="#d6e9db" opacity=".8"/>
        </svg>
      </div>
      <svg class="rod" viewBox="0 0 1000 650" preserveAspectRatio="none">
        <path id="fishline" d="M470 72 L480 330" fill="none" stroke="#fff" stroke-width="2"/>
        <circle id="bobber" cx="470" cy="330" r="7" fill="#f4a64b"/>
      </svg>
      ${shuffle([...f.opts.map((w,i)=>({w,i})),...Array.from({length:Math.max(0,12-f.opts.length)},(_,j)=>({w:"",i:-1}))]).map(({w,i},slot)=>`
        <button data-sh class="swimfish fish${slot} ${i<0?'decorfish':''}"
          style="--fishcolor:${['#f8c65b','#f2a077','#a6dca2','#a7c9f4','#e4b4ef','#f4d68e'][slot%6]};--x:${[12,37,66,85,5,28,55,78,16,43,69,87][slot]}%;--y:${[48,53,46,56,65,69,63,73,84,80,87,91][slot]}%;--delay:${-slot*.7}s;--travel:${slot%2?-18:18}px"
          ${i<0?'disabled aria-label="Ikan hias"':`onclick="catchFish(${i},this)"`}>
          ${fishArt(slot)}<span lang="ar" dir="rtl">${esc(w)}</span>
        </button>`).join('')}
      <div class="fishbucket">🪣 ${f.score/10}</div>
    </div>
    <p id="fishmsg" class="status" aria-live="polite">Pilih satu ikan yang membawa jawaban tepat.</p>`;
}
function catchFish(i,el){let f=fishing;if(f.locked)return;f.locked=true;let ok=f.opts[i]===f.qs[f.n].a;let pond=$('pond'),r=pond.getBoundingClientRect(),a=el.getBoundingClientRect(),x=(a.left+a.width/2-r.left)/r.width*1000,y=(a.top+a.height/2-r.top)/r.height*650;$('fishline').setAttribute('d',`M470 72 L${x} ${y}`);$('bobber').setAttribute('cx',x);$('bobber').setAttribute('cy',y);pond.querySelectorAll('button').forEach(b=>b.disabled=true);el.classList.add(ok?'caughtfish':'escapedfish');if(ok){playSfx('splash');playSfx('correct');f.streak++;if(f.streak%3===0){let e=epoch;setTimeout(()=>{if(e===epoch)playSfx('combo')},550)}f.score+=10;xp+=10;points();pond.querySelector('.angler').classList.add('celebrate');pond.querySelector('.fishbucket').textContent='🪣 '+f.score/10}else{f.streak=0;playSfx('wrong');pond.querySelector('.angler').classList.add('disappointed')}$('fishmsg').textContent=ok?'أَحْسَنْتَ! Ikan tertangkap +10 XP':'Ikan terlepas! Jawaban: '+f.qs[f.n].a;let e=epoch;setTimeout(()=>{if(e!==epoch||!$('fishboard'))return;f.n++;drawFishing()},1800)}
route();
