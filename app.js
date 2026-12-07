const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sh=a=>[...a].sort(()=>Math.random()-.5);
const KEY="shorofland.v1";
let S={name:"",coins:0,unlocked:1,best:{},right:0,wrong:0,log:[],badges:[],puz:0,sel:1};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}hud()};
function speak(t){try{const u=new SpeechSynthesisUtterance(t);u.lang="ar-SA";u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function hud(){$("#coins").textContent=S.coins;$("#lvl").textContent=S.unlocked;
 const done=LEVELS.reduce((a,l)=>a+Math.min(100,S.best[l.n]||0),0)/LEVELS.length;
 $("#bar").style.width=done+"%";$("#barText").textContent="Penguasaan materi: "+Math.round(done)+"%"}
function badge(b){if(!S.badges.includes(b))S.badges.push(b)}

// Karakter 2D penjelajah (SVG)
const CHAR=`<svg viewBox="0 0 120 170" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="164" rx="34" ry="5" fill="#0003"/>
<rect x="38" y="112" width="18" height="46" rx="8" fill="#6b4a2b"/><rect x="64" y="112" width="18" height="46" rx="8" fill="#6b4a2b"/>
<rect x="34" y="150" width="24" height="12" rx="6" fill="#3d2a17"/><rect x="62" y="150" width="24" height="12" rx="6" fill="#3d2a17"/>
<rect x="30" y="68" width="60" height="52" rx="16" fill="#e8a735"/><rect x="18" y="72" width="16" height="42" rx="8" fill="#e8a735"/><rect x="86" y="72" width="16" height="42" rx="8" fill="#e8a735"/>
<path d="M30 74l60 36" stroke="#6b4a2b" stroke-width="7"/><rect x="52" y="104" width="30" height="20" rx="5" fill="#a9703a"/>
<circle cx="60" cy="46" r="30" fill="#f3cba5"/><ellipse cx="46" cy="52" rx="5" ry="3.5" fill="#f0a08c"/><ellipse cx="74" cy="52" rx="5" ry="3.5" fill="#f0a08c"/>
<circle cx="49" cy="44" r="4" fill="#222"/><circle cx="71" cy="44" r="4" fill="#222"/><circle cx="50.5" cy="42.5" r="1.4" fill="#fff"/><circle cx="72.5" cy="42.5" r="1.4" fill="#fff"/>
<path d="M50 56q10 9 20 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="26" rx="44" ry="9" fill="#b98545"/><path d="M30 26q0-26 30-26t30 26z" fill="#c99a56"/><rect x="30" y="20" width="60" height="7" fill="#1f6b4f"/></svg>`;
$("#heroChar").innerHTML=CHAR;
$("#hello").onclick=()=>speak("مَرْحَبًا يَا بَطَلُ! هَلْ أَنْتَ مُسْتَعِدٌّ؟");

// Router
function route(){let h=location.hash.slice(1);if(!$("#"+h)||!$("#"+h).classList.contains("page"))h="home";
 $$(".page").forEach(p=>p.classList.toggle("on",p.id===h));$$("#nav a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+h));
 ({map:drawMap,learn:drawLearn,lab:drawLab,arena:drawArena,progress:drawProgress,teacher:drawTeacher}[h]||(()=>{}))()}
addEventListener("hashchange",route);

// Beranda
const DAILY=["Selesaikan 1 kuis level hari ini.","Coba 3 kata baru di Laboratorium Tashrif.","Menangkan satu Tashrif Race.","Susun 2 kata di Puzzle Wazan.","Ulangi level dengan nilai terendah."];
$("#daily").textContent=DAILY[new Date().getDate()%DAILY.length];
$("#pname").value=S.name;$("#pname").oninput=e=>{S.name=e.target.value.slice(0,20);save()};

// Peta
const NODES=[[11,80],[25,64],[18,40],[34,26],[50,42],[65,60],[80,44],[89,22]];
function drawMap(){
 const lines=NODES.map(n=>n.map(v=>v*8).join(",")).map((p,i)=>{const [x,y]=NODES[i];return `${x*8},${y*5}`}).join(" ");
 $("#mapBox").innerHTML=`<svg class="sea" viewBox="0 0 800 500"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe0e6"/><stop offset="1" stop-color="#3fb0c4"/></linearGradient></defs>
 <rect width="800" height="500" fill="url(#g)"/><path d="M40 360Q20 220 130 130T380 70 650 120 770 250 700 430 400 470 120 450Z" fill="#7bd36b" stroke="#f4e3b5" stroke-width="14"/>
 <circle cx="560" cy="70" r="34" fill="#fff" opacity=".7"/><circle cx="600" cy="80" r="26" fill="#fff" opacity=".7"/><path d="M300 150l35-55 35 55z" fill="#8b7355"/><path d="M590 330l30-45 30 45z" fill="#8b7355"/>
 <polyline points="${lines}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/></svg>`+
 LEVELS.map((l,i)=>{const lock=l.n>S.unlocked,done=(S.best[l.n]||0)>=60;
  return `<button class="node ${lock?"lock":done?"done":""}" style="left:${NODES[i][0]}%;top:${NODES[i][1]}%" data-n="${l.n}" ${lock?"disabled":""} aria-label="Level ${l.n}: ${l.t}">${done?"✓":l.n}<span>${l.t}</span></button>`}).join("")+
 `<div id="avatar" style="left:${NODES[Math.min(S.unlocked,8)-1][0]}%;top:${NODES[Math.min(S.unlocked,8)-1][1]}%">${CHAR}</div>`;
 $$("#mapBox .node").forEach(b=>b.onclick=()=>{S.sel=+b.dataset.n;save();location.hash="learn"})}

// Ruang Belajar
const COLS={2:["m"],3:["m","d"],4:["d","a"],5:["m","d","s"],7:["w","m"],8:["m","f","o"]};
const HEAD={m:"Madhi",d:"Mudhari'",a:"Amr",s:"Mashdar",f:"Fa'il",o:"Maf'ul",w:"Wazan"};
function drawLearn(){
 $("#levelTabs").innerHTML=LEVELS.map(l=>`<button data-n="${l.n}" class="${S.sel===l.n?"on":""}" ${l.n>S.unlocked?"disabled":""}>Level ${l.n}</button>`).join("");
 $$("#levelTabs button").forEach(b=>b.onclick=()=>{S.sel=+b.dataset.n;drawLearn()});
 const l=LEVELS[S.sel-1];let tb="";
 if(COLS[l.n])tb=`<div style="overflow-x:auto"><table><tr>${COLS[l.n].map(c=>`<th>${HEAD[c]}</th>`).join("")}<th>Arti</th></tr>${VERBS.map(v=>`<tr class="click" data-s="${v[COLS[l.n][0]]}">${COLS[l.n].map(c=>`<td class="ar">${v[c]}</td>`).join("")}<td>${v.t}</td></tr>`).join("")}</table></div>`;
 if(l.n===6)tb=`<table><tr><th>Dhamir</th><th>Madhi</th></tr>${lughawi(VERBS[0]).map((w,i)=>`<tr class="click" data-s="${w}"><td class="ar">${PRON[i][0]} <small>${PRON[i][1]}</small></td><td class="ar">${w}</td></tr>`).join("")}</table>`;
 $("#lesson").innerHTML=`<h3>${l.n}. ${l.t} <span class="ar" lang="ar">${l.ar}</span></h3><p>${l.p}</p><p class="big ar" lang="ar">${l.ex}</p>${tb}<p><a class="btn" href="#arena" id="toQuiz">Mulai latihan level ${l.n}</a></p>`;
 $$("#lesson tr.click").forEach(r=>r.onclick=()=>speak(r.dataset.s));
 $("#toQuiz").onclick=()=>{arenaMode="level";save()}}

// Laboratorium
let curV=VERBS[0];
const norm=t=>t.replace(/[\u064B-\u0652\u0640\s]/g,"");
function drawLab(){
 $("#chips").innerHTML=VERBS.map((v,i)=>`<button data-i="${i}" lang="ar" class="${v===curV?"on":""}">${v.m}</button>`).join("");
 $$("#chips button").forEach(b=>b.onclick=()=>{curV=VERBS[b.dataset.i];drawLab()});
 const v=curV;
 $("#labOut").innerHTML=`<div class="card"><h3>${v.m} — ${v.t} <small>(wazan ${v.w})</small></h3><table>${FORMS.map(f=>`<tr class="click" data-f="${f[0]}"><th>${f[1]}</th><td class="ar" lang="ar">${v[f[0]]}</td></tr>`).join("")}</table><p id="expl" class="hint">Klik sebuah bentuk untuk penjelasan dan suara.</p></div>
 <div class="card"><h3>Tashrif lughawi (madhi)</h3><div style="overflow-x:auto"><table>${lughawi(v).map((w,i)=>`<tr class="click" data-s="${w}"><td class="ar">${PRON[i][0]}</td><td>${PRON[i][1]}</td><td class="ar">${w}</td></tr>`).join("")}</table></div></div>`;
 $$("#labOut tr[data-f]").forEach(r=>r.onclick=()=>{const f=FORMS.find(x=>x[0]===r.dataset.f);$("#expl").innerHTML=`<b>${f[1]}:</b> ${f[2]}`;speak(v[f[0]])});
 $$("#labOut tr[data-s]").forEach(r=>r.onclick=()=>speak(r.dataset.s))}
$("#goRoot").onclick=()=>{const q=norm($("#root").value),v=VERBS.find(v=>v.r.join("")===q);
 if(v){curV=v;drawLab()}else alert("Akar kata belum tersedia. Pilih salah satu kata di bawah.")};

// Mesin soal
function mk(q,ar,right,wrong){const o=sh([...new Set([right,...sh(wrong.filter(w=>w!==right))].slice(0,4))]);return{q,ar,opts:o,a:o.indexOf(right)}}
const pick=(n=1)=>sh(VERBS).slice(0,n);
function gen(n){const v=pick()[0],others=k=>VERBS.filter(x=>x!==v&&x[k]!=="—").map(x=>x[k]);
 switch(n){
 case 2:return mk("Bentuk madhi dari kata kerja “"+v.t+"” adalah…","",v.m,others("m"));
 case 3:return mk("Bentuk mudhari' dari","  "+v.m,v.d,others("d"));
 case 4:return mk("Bentuk amr dari",v.d,v.a,others("a"));
 case 5:return mk("Mashdar dari",v.m,v.s,others("s"));
 case 6:{const i=[0,1,2,3,5,6,8,12,13][Math.floor(Math.random()*9)],L=lughawi(v);return mk(`Bentuk madhi ${v.m} untuk ${PRON[i][0]} (${PRON[i][1]}) adalah…`,"",L[i],L)}
 case 7:return mk("Wazan dari",v.m,v.w,["فَعَلَ","فَعِلَ","فَعُلَ","فَاعِلٌ"]);
 case 8:{const w=VERBS.filter(x=>x.o!=="—"),u=sh(w)[0];return Math.random()<.5?mk("Isim fa'il dari",u.m,u.f,w.map(x=>x.f)):mk("Isim maf'ul dari",u.m,u.o,w.map(x=>x.o))}}}
function gen1(){const all=[
 mk("Ilmu shorof mempelajari…","","perubahan bentuk kata",["susunan kalimat","tanda baca","cara membaca syair"]),
 mk("Manakah yang termasuk fi'il?","","كَتَبَ",["كِتَابٌ","قَلَمٌ","بَابٌ"]),
 mk("Huruf asli dari كَتَبَ adalah…","","ك – ت – ب",["ي – ك – ت","أ – ك – ت","ك – ت – ا"]),
 mk("Manakah yang termasuk isim?","","قَلَمٌ",["ذَهَبَ","يَكْتُبُ","اُكْتُبْ"]),
 mk("Shorof membahas perubahan…","","bentuk kata",["urutan kalimat","tanda baca","gaya tulisan"])];return all}
function levelQs(n){if(n===1)return gen1();return Array.from({length:5},()=>gen(n))}

// Sesi kuis
function runQuiz(title,qs,sec,end){
 let i=0,ok=0,t=null;const box=$("#arenaBox");
 function show(){clearInterval(t);if(i>=qs.length)return end(ok,qs.length);
  const q=qs[i];let left=sec;
  box.innerHTML=`<h3>${title} <small>${i+1}/${qs.length}</small></h3>${sec?`<div class="bar"><i id="tm" style="width:100%"></i></div>`:""}<p class="q">${esc(q.q)}<span class="ar" lang="ar">${q.ar||""}</span></p><div class="opts">${q.opts.map((o,k)=>`<button data-k="${k}" lang="ar">${esc(o)}</button>`).join("")}</div>`;
  const ans=k=>{clearInterval(t);const good=k===q.a;S[good?"right":"wrong"]++;S.log.unshift({q:q.q+" "+(q.ar||""),ok:good});S.log=S.log.slice(0,20);if(good)ok++;
   $$("#arenaBox .opts button").forEach((b,j)=>{b.disabled=true;if(j===q.a)b.classList.add("ok");else if(j===k)b.classList.add("no")});save();i++;setTimeout(show,900)};
  $$("#arenaBox .opts button").forEach(b=>b.onclick=()=>ans(+b.dataset.k));
  if(sec)t=setInterval(()=>{left-=.1;$("#tm").style.width=(left/sec*100)+"%";if(left<=0)ans(-1)},100)}
 show()}
function result(ok,n,msg){return `<h3>Hasil: ${ok} / ${n} benar</h3><p>${msg}</p><button class="btn" id="again">Main lagi</button>`}

// Arena
let arenaMode="level";
function drawArena(){
 $$("#arenaTabs button").forEach(b=>{b.classList.toggle("on",b.dataset.m===arenaMode);b.onclick=()=>{arenaMode=b.dataset.m;drawArena()}});
 const box=$("#arenaBox");
 if(arenaMode==="level"){const n=Math.min(S.sel,S.unlocked),l=LEVELS[n-1];
  box.innerHTML=`<h3>Level ${n}: ${l.t}</h3><p>5 soal. Nilai minimal 60 untuk membuka level berikutnya. Nilai terbaikmu: ${S.best[n]||0}.</p><button class="btn" id="go">Mulai</button>`;
  $("#go").onclick=()=>runQuiz("Level "+n,levelQs(n),0,(ok,t)=>{const sc=Math.round(ok/t*100);S.best[n]=Math.max(S.best[n]||0,sc);let m="Belum lulus. Pelajari lagi materinya, lalu coba kembali.";
   if(sc>=60){S.coins+=sc/10;badge("Penguasa "+l.t);m="Lulus! +"+sc/10+" koin.";if(n===S.unlocked&&n<8){S.unlocked++;m+=" Level "+S.unlocked+" terbuka.";S.sel=S.unlocked}}
   save();box.innerHTML=result(ok,t,m)+` <a class="btn ghost" href="#map">Ke peta</a>`;$("#again").onclick=drawArena})}
 if(arenaMode==="race"){box.innerHTML=`<h3>Tashrif Race</h3><p>5 soal, 10 detik tiap soal.</p><button class="btn" id="go">Mulai balapan</button>`;
  $("#go").onclick=()=>runQuiz("Tashrif Race",Array.from({length:5},()=>gen(2+Math.floor(Math.random()*Math.min(S.unlocked,4)))),10,(ok,t)=>{S.coins+=ok;if(ok===t)badge("Kilat Tashrif");save();box.innerHTML=result(ok,t,"+"+ok+" koin.");$("#again").onclick=drawArena})}
 if(arenaMode==="puzzle")puzzle(box);
 if(arenaMode==="match")match(box)}
function puzzle(box){const v=pick()[0];let pos=0;
 box.innerHTML=`<h3>Puzzle Wazan</h3><p>Pola: <span class="ar big" lang="ar">فَعَلَ</span> (ف = huruf 1, ع = 2, ل = 3). Susun huruf asli untuk membentuk fi'il madhi yang berarti “${v.t}”.</p><div id="sl">${v.r.map(()=>`<span class="slot"></span>`).join("")}</div><div id="tl">${sh(v.r.map((c,i)=>[c,i])).map(([c,i])=>`<button class="tile" data-i="${i}">${c}</button>`).join("")}</div><p id="pm"></p>`;
 $$("#tl .tile").forEach(b=>b.onclick=()=>{if(+b.dataset.i===pos){$$("#sl .slot")[pos].textContent=b.textContent;b.remove();pos++;
  if(pos===3){S.puz++;S.coins++;if(S.puz>=3)badge("Penyusun Huruf");save();$("#pm").innerHTML=`<b>Benar!</b> <span class="big ar" lang="ar">${v.m}</span> <button class="btn" id="nx">Soal baru</button>`;speak(v.m);$("#nx").onclick=()=>puzzle(box)}}
  else{$("#pm").textContent="Belum tepat, urutkan sesuai ف‑ع‑ل.";S.wrong++;save()}})}
function match(box){const vs=pick(4);let sel=null,left=4;
 const A=sh(vs),B=sh(vs);
 box.innerHTML=`<h3>Pasangkan kata dan artinya</h3><div class="opts">${A.map(v=>`<button data-k="${v.m}" data-c="a" lang="ar">${v.m}</button>`).join("")}</div><div class="opts">${B.map(v=>`<button data-k="${v.m}" data-c="b">${v.t}</button>`).join("")}</div><p id="mm"></p>`;
 $$("#arenaBox .opts button").forEach(b=>b.onclick=()=>{if(b.classList.contains("ok"))return;
  if(!sel||sel.dataset.c===b.dataset.c){sel=b;return}
  if(sel.dataset.k===b.dataset.k){sel.classList.add("ok");b.classList.add("ok");S.right++;left--;if(!left){S.coins+=2;save();$("#mm").innerHTML=`Mantap! +2 koin. <button class="btn" id="nx">Main lagi</button>`;$("#nx").onclick=()=>match(box)}}
  else{S.wrong++;b.classList.add("no");setTimeout(()=>b.classList.remove("no"),500)}sel=null;save()})}

// Perkembangan
function drawProgress(){const tot=S.right+S.wrong,acc=tot?Math.round(S.right/tot*100):0;
 const redo=LEVELS.filter(l=>l.n<=S.unlocked&&(S.best[l.n]||0)<60);
 $("#progBox").innerHTML=`<div class="stat"><div><b>${Math.round(LEVELS.reduce((a,l)=>a+(S.best[l.n]||0),0)/8)}%</b>penguasaan</div><div><b>${S.right}</b>jawaban benar</div><div><b>${S.wrong}</b>jawaban salah</div><div><b>${acc}%</b>akurasi</div></div>
 <div class="card"><h3>Nilai tiap level</h3><table>${LEVELS.map(l=>`<tr><td>${l.n}. ${l.t}</td><td>${S.best[l.n]??"—"}</td></tr>`).join("")}</table></div>
 <div class="card"><h3>Perlu diulang</h3><p>${redo.length?redo.map(l=>`<a href="#learn" data-n="${l.n}">${l.t}</a>`).join(", "):"Belum ada. Bagus!"}</p></div>
 <div class="card"><h3>Lencana</h3>${S.badges.length?S.badges.map(b=>`<span class="badge">🏅 ${esc(b)}</span>`).join(""):"Belum ada lencana."}</div>
 <div class="card"><h3>Riwayat jawaban</h3><ul>${S.log.map(e=>`<li>${e.ok?"✅":"❌"} ${esc(e.q)}</li>`).join("")||"<li>Belum ada.</li>"}</ul></div>`;
 $$("#progBox a[data-n]").forEach(a=>a.onclick=()=>{S.sel=+a.dataset.n})}

// Ruang Guru
function drawTeacher(){$("#tBox").innerHTML=`<table><tr><th>Nama</th><th>Level</th><th>Koin</th><th>Benar</th><th>Salah</th></tr><tr><td>${esc(S.name||"—")}</td><td>${S.unlocked}</td><td>${S.coins}</td><td>${S.right}</td><td>${S.wrong}</td></tr></table>`}
$("#csv").onclick=()=>{const rows=[["nama","level","koin","benar","salah",...LEVELS.map(l=>"nilai_L"+l.n)],[S.name,S.unlocked,S.coins,S.right,S.wrong,...LEVELS.map(l=>S.best[l.n]||0)]];
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n")],{type:"text/csv"}));a.download="rekap-shorofland.csv";a.click()};
$("#reset").onclick=()=>{if(confirm("Hapus semua data di perangkat ini?")){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}};
hud();route();
