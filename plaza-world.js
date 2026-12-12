/* Shorof Land Plaza — eight walk-up game houses, collision-safe player movement and local NPCs. */
(() => {
  'use strict';
  let cleanup = null;
  const messages = {
    'Guru Ahmad':'Assalamu’alaikum! Silakan arahkan siswa ke rumah permainan yang ingin dipelajari.',
    'Maryam':'Ayo belajar shorof bersama! Datangi rumah permainan yang kamu pilih.',
    'Fatimah':'Perhatikan harakat ‘ain fi’il, ya. Itu membantu menentukan bab wazan.',
    'Aisyah':'Semangat! Selesaikan satu misi agar api streak-mu tetap menyala.',
    'Bilal':'Aku suka Wazan Puzzle. Yuk susun huruf Fa’, ‘Ain, dan Lam Fi’il!',
    'Ali':'Kalau sudah siap, coba tantangan Wazan Explorer!',
    'Rafi':'Jangan lupa kumpulkan XP dari setiap jawaban yang benar.',
    'Salma':'Ayo rawat kebun kata di Word Builder!',
    'Nabila':'Kita bisa belajar sambil bermain. Semangat!',
    'Zakiyah':'Aku suka belajar dhamir dengan gambar karakter.',
    'Hafiz':'Ayo mulai petualangan kita di Shorofland!'
  };
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  const parsePct = (value,fallback=0) => { const n=parseFloat(String(value||'').replace('%','')); return Number.isFinite(n)?n:fallback; };
  const rectContains = (r,p,margin=0) => p.x>r.x1-margin&&p.x<r.x2+margin&&p.y>r.y1-margin&&p.y<r.y2+margin;
  const near = (a,b,dx=6,dy=8) => Math.abs(a.x-b.x)<=dx&&Math.abs(a.y-b.y)<=dy;
  const layer = value => 5 + Math.round(value / 100 * 8);
  const ACCESS_KEY = 'shorof-plaza-active-game';
  const EXPRESS_KEY = 'shorof-express-from-match';
  const HOUSE_ROUTES = {
    'shighat-match':'#sh0',
    'shighat-express':'#sh1',
    'wazan-puzzle':'#g1',
    'tebak-bina':'#g2',
    'word-builder':'#g3',
    'wazan-explorer':'#g4',
    'dhamir-match':'#g6',
    'arabic-movie-maker':'#movie-maker'
  };

  function mount(root, profile) {
    cleanup?.();
    const world=root?.querySelector('[data-plaza-world]');
    if(!world) return;
    const plazaSection=world.closest('.plaza-section')||world;
    const player=world.querySelector('[data-plaza-player]');
    const chat=world.querySelector('[data-plaza-chat]');
    const modal=world.querySelector('[data-roster-modal]');
    const gateLabel=world.querySelector('[data-gate-label]');
    const gateButton=world.querySelector('[data-plaza-action="gate"]');
    if(!player) return;

    const npcNodes=[...world.querySelectorAll('[data-npc]')];
    const npcState=npcNodes.map(node=>{
      const base={x:parsePct(node.style.left),y:parsePct(node.style.top)};
      const span=base.y<35?2.6:base.y<80?2.5:3.1;
      const lane={minX:clamp(base.x-span,9,89),maxX:clamp(base.x+span,11,91),minY:Math.max(24,base.y-(base.y<35?.7:base.y<80?1:0.8)),maxY:Math.min(89,base.y+(base.y<35?.7:base.y<80?1:0.8))};
      node.style.zIndex=String(layer(base.y));
      return {node,name:node.dataset.npc||'Teman',base,lane,direction:Math.random()<.5?-1:1,step:Math.random()*6};
    });
    const houses=[...world.querySelectorAll('[data-game-house]')].map(node=>({
      node,id:node.dataset.gameHouse,name:node.querySelector('.plaza-house-name')?.textContent||node.dataset.gameHouse,
      href:node.dataset.gameHref,x:parsePct(node.dataset.houseX),y:parsePct(node.dataset.houseY),entryY:parsePct(node.dataset.houseY)+4.5
    }));

    let x=59,y=88,facing='down',walkTimer=0,emoteTimer=0,roamTimer=0,gateOpen=false,navigating=false;
    const step=2.7;
    const directions={up:[0,-step],down:[0,step],left:[-step,0],right:[step,0]};
    const faceScale={left:-1,right:1,up:1,down:1};
    const staticBlockers=[
      {name:'rumah-kiri',x1:3,x2:28,y1:30,y2:64},
      {name:'rumah-kanan',x1:72,x2:97,y1:30,y2:64},
      {name:'air-mancur',x1:0,x2:16,y1:78,y2:100},
      {name:'bangku-kiri',x1:21,x2:33,y1:76,y2:85},
      {name:'bangku-kanan',x1:76,x2:89,y1:76,y2:85},
      {name:'papan-kelas',x1:82,x2:96,y1:44,y2:62},
      {name:'kios-kostum',x1:44,x2:56,y1:73,y2:83},
      {name:'gerbang-bawah',x1:42,x2:58,y1:92,y2:100}
    ];
    const houseBlockers=houses.map(h=>({name:h.name,x1:h.x-4.1,x2:h.x+4.1,y1:h.y-14.5,y2:h.y-1.2}));

    function say(text){if(chat)chat.textContent=text;}
    function npcPoints(){return npcState.map(entry=>({node:entry.node,name:entry.name,x:parsePct(entry.node.style.left,entry.base.x),y:parsePct(entry.node.style.top,entry.base.y)}));}
    function blockedByCharacter(point,ignoreNode=null){
      return npcPoints().some(npc=>npc.node!==ignoreNode&&near(point,npc,5.8,8.8));
    }
    function canOccupy(point,{ignoreNpc=null,ignoreStatic=false}={}){
      if(point.x<8||point.x>92||point.y<24||point.y>89)return false;
      if(!ignoreStatic&&staticBlockers.some(rect=>rectContains(rect,point,.4)))return false;
      if(houseBlockers.some(rect=>rectContains(rect,point,.2)))return false;
      if(blockedByCharacter(point,ignoreNpc))return false;
      return true;
    }
    function render(){
      player.style.left=`${x}%`;player.style.top=`${y}%`;
      player.style.setProperty('--plaza-face-scale',faceScale[facing]||1);
      player.dataset.facing=facing;
      player.style.zIndex=String(layer(y)+1);
      updateNearbyHouse();
    }
    function nearestHouse(){
      let best=null,bestScore=Infinity;
      for(const h of houses){
        const dx=Math.abs(x-h.x),dy=Math.abs(y-h.entryY),score=Math.hypot(dx,dy);
        if(dx<=7&&dy<=9&&score<bestScore){best=h;bestScore=score;}
      }
      return best;
    }
    function updateNearbyHouse(){
      const target=nearestHouse();
      houses.forEach(h=>h.node.classList.toggle('is-near',h===target));
      if(target) say(`Rumah ${target.name} siap dibuka. Klik nama rumah atau tombol Masuk untuk langsung bermain.`);
    }
    function move(direction){
      const delta=directions[direction];if(!delta||(modal&&!modal.hidden))return;
      facing=direction;
      const next={x:clamp(x+delta[0],8,92),y:clamp(y+delta[1],24,89)};
      if(!canOccupy(next)){
        render();say('Ada teman atau bangunan di depanmu. Coba arah lain agar avatar tidak menabrak atau bertumpuk.');return;
      }
      x=next.x;y=next.y;render();
      player.classList.add('is-walking');window.clearTimeout(walkTimer);
      walkTimer=window.setTimeout(()=>player.classList.remove('is-walking'),320);
      const target=nearestHouse();
      if(target)say(`Rumah ${target.name} siap dibuka. Klik nama rumah atau tombol Masuk untuk langsung bermain.`);
      else say('Kamu bisa langsung klik nama rumah atau tombol Masuk tanpa perlu mendekatkan avatar. Avatar tetap bisa digerakkan untuk menjelajahi plaza.');
    }
    function enterHouse(houseNode){
      if(navigating)return;
      const h=houses.find(item=>item.node===houseNode);if(!h)return;
      const expectedHash=HOUSE_ROUTES[h.id];
      if(!expectedHash){say(`Tujuan permainan ${h.name} belum terdaftar. Silakan hubungi pengelola Shorofland.`);return;}
      let target;
      try{target=new URL(String(h.href||''),window.location.origin);}catch(_){target=null;}
      if(!target||target.origin!==window.location.origin||target.pathname!=='/arena/'||target.hash!==expectedHash){
        say(`Tautan Rumah ${h.name} belum sesuai. Permainan belum dibuka agar tidak masuk ke halaman yang keliru.`);return;
      }
      try{
        const access={id:h.id,at:Date.now()};
        sessionStorage.setItem(ACCESS_KEY,JSON.stringify(access));
        if(h.id==='shighat-express')sessionStorage.setItem(EXPRESS_KEY,'1');
        else sessionStorage.removeItem(EXPRESS_KEY);
        const saved=JSON.parse(sessionStorage.getItem(ACCESS_KEY)||'null');
        if(!saved||saved.id!==h.id)throw new Error('Sesi akses tidak tersimpan.');
      }catch(_){
        say('Browser belum mengizinkan penyimpanan sesi. Aktifkan penyimpanan situs untuk Shorofland, lalu coba lagi.');return;
      }
      navigating=true;
      houseNode.classList.remove('is-too-far');
      say(`Membuka Rumah ${h.name}…`);
      try{window.location.assign(target.pathname+target.search+target.hash);}
      catch(_){navigating=false;say(`Permainan ${h.name} belum dapat dibuka. Silakan coba sekali lagi.`);}
    }
    function showRoster(){if(modal){modal.hidden=false;modal.querySelector('[data-roster-close]')?.focus();}}
    function hideRoster(){if(modal)modal.hidden=true;}
    function emote(symbol){
      player.dataset.emote=symbol;player.classList.remove('is-emoting');void player.offsetWidth;player.classList.add('is-emoting');
      window.clearTimeout(emoteTimer);emoteTimer=window.setTimeout(()=>player.classList.remove('is-emoting'),1200);
      say(symbol==='👋'?'Kamu melambaikan tangan kepada teman-teman.':symbol==='👍'?'Kamu memberi jempol. Semangat belajar!':symbol==='😊'?'Kamu tersenyum kepada teman-teman.':'Kamu membuka sapaan untuk teman-teman.');
    }
    function action(name){
      if(name==='roster'){showRoster();return;}
      if(name==='gate'){
        gateOpen=!gateOpen;world.dataset.gate=gateOpen?'open':'closed';
        if(gateLabel){gateLabel.textContent=gateOpen?'🔓 Gerbang terbuka':'🔒 Gerbang tertutup';gateLabel.classList.toggle('is-open',gateOpen);}
        if(gateButton)gateButton.innerHTML=gateOpen?'🔒 <span>Tutup Gerbang</span>':'🔓 <span>Buka Gerbang</span>';
        say(gateOpen?'Dua daun gerbang terbuka ke samping. Silakan lanjutkan petualangan.':'Gerbang plaza ditutup kembali.');return;
      }
      if(name==='quiz'){
        if(profile?.role==='guru'){say('Membuka mode proyektor untuk guru.');window.location.assign('/arena/?present=1&launch=1#g0');}
        else say('Siswa dapat menunggu arahan guru atau mulai belajar dengan mendatangi salah satu rumah permainan.');
        return;
      }
      if(name==='class'){
        if(profile?.role==='guru')window.location.assign('/?teacher=1');
        else{say('Untuk bergabung ke kelas, masukkan kode dari guru pada bagian “Gabung kelas guru” di beranda.');root.querySelector('#student-join-class')?.scrollIntoView({behavior:'smooth',block:'center'});}
        return;
      }
      if(name==='room'||name==='board'){say('Pilih salah satu dari delapan rumah permainan. Klik nama rumah atau tombol Masuk untuk langsung membuka permainan.');return;}
      if(name==='shop'){say('Membuka ruang ganti Avatar Studio. Kostum tersimpan pada profil aktif.');window.location.assign('/arena/?launch=1#avatars');return;}
    }
    function moveNpc(entry){
      const current={x:parsePct(entry.node.style.left,entry.base.x),y:parsePct(entry.node.style.top,entry.base.y)};
      const lane=entry.lane;
      let direction=entry.direction||1;
      let nextX=current.x+direction*1.65;
      if(nextX>lane.maxX||nextX<lane.minX){direction*=-1;nextX=current.x+direction*1.65;}
      entry.step=(entry.step||0)+1;
      const bob=Math.sin(entry.step*.75)*.45;
      const next={x:clamp(nextX,lane.minX,lane.maxX),y:clamp(entry.base.y+bob,lane.minY,lane.maxY)};
      if(near(next,{x,y},5.8,8.8)||!canOccupy(next,{ignoreNpc:entry.node})){
        entry.direction*=-1;
        return;
      }
      entry.direction=direction;
      entry.node.style.setProperty('--plaza-face-scale',direction<0?-1:1);
      entry.node.dataset.facing=direction<0?'left':'right';
      entry.node.classList.add('is-walking');
      entry.node.style.left=`${next.x}%`;
      entry.node.style.top=`${next.y}%`;
      entry.node.style.zIndex=String(layer(next.y));
      window.setTimeout(()=>entry.node.classList.remove('is-walking'),1250);
    }
    function startNpcRoaming(){
      roamTimer=window.setInterval(()=>{
        const pool=npcState.filter(entry=>!entry.node.matches(':hover,:focus-visible'));
        if(!pool.length)return;
        const chosen=[];
        while(chosen.length<Math.min(3,pool.length)){
          const next=pool[Math.floor(Math.random()*pool.length)];
          if(!chosen.includes(next))chosen.push(next);
        }
        chosen.forEach(moveNpc);
      },1450);
    }
    function click(event){
      const close=event.target.closest('[data-roster-close]');if(close){hideRoster();return;}
      if(modal&&event.target===modal){hideRoster();return;}
      const house=event.target.closest('[data-game-house]');if(house){enterHouse(house);return;}
      const npc=event.target.closest('[data-npc]');
      if(npc){const name=npc.dataset.npc||'Teman';say(`${name}: ${messages[name]||'Ayo belajar bersama di Shorofland!'}`);return;}
      const emoteButton=event.target.closest('[data-emote]');if(emoteButton){emote(emoteButton.dataset.emote);return;}
      const control=event.target.closest('[data-move]');if(control){move(control.dataset.move);return;}
      const actionButton=event.target.closest('[data-plaza-action]');if(actionButton){action(actionButton.dataset.plazaAction);return;}
      const jump=event.target.closest('[data-plaza-jump]');
      if(jump){
        const target=jump.dataset.plazaJump;
        if(target==='home'){window.scrollTo({top:0,behavior:'smooth'});return;}
        if(target==='games'){world.querySelector('#plaza-destinations')?.scrollIntoView({behavior:'smooth',block:'center'});say('Delapan rumah permainan ada di tengah plaza. Datangi rumah yang kamu inginkan.');return;}
        if(target==='plaza'){world.focus({preventScroll:true});say('Kamu berada di Sāḥat al-Lughah, Plaza Bahasa Shorofland.');return;}
      }
      if(event.target.closest('[data-plaza-player]'))say('Itu avatarmu! Gunakan tombol arah atau W A S D untuk berjalan.');
    }
    function keydown(event){
      if(!world.isConnected)return;
      if(modal&&!modal.hidden){if(String(event.key||'').toLowerCase()==='escape')hideRoster();return;}
      const target=event.target;if(target&&target.closest&&target.closest('input,textarea,select,[contenteditable="true"]'))return;
      if(!(world===document.activeElement||world.contains(document.activeElement)))return;
      const key=String(event.key||'').toLowerCase();
      const direction=key==='arrowup'||key==='w'?'up':key==='arrowdown'||key==='s'?'down':key==='arrowleft'||key==='a'?'left':key==='arrowright'||key==='d'?'right':'';
      if(direction){event.preventDefault();move(direction);}if(key==='escape')hideRoster();
    }
    function focusWorld(){world.focus({preventScroll:true});}

    houses.forEach(h=>{
      h.node.style.zIndex=String(layer(h.y));
      h.node.setAttribute('aria-label',`Buka permainan ${h.name}. Klik untuk langsung masuk tanpa perlu mendekatkan avatar.`);
      h.node.title=`Klik untuk langsung membuka ${h.name}`;
    });
    const hint=plazaSection.querySelector('.plaza-hint');
    if(hint)hint.textContent='Klik nama rumah atau tombol Masuk untuk langsung membuka permainan yang dipilih. Avatar tetap dapat digerakkan dengan tombol panah atau W A S D untuk menjelajahi plaza.';
    const topHint=world.querySelector('.plaza-top-hud p');
    if(topHint)topHint.innerHTML='Klik nama rumah atau tombol <b>Masuk</b> untuk membuka permainan secara langsung. Avatar tetap bisa digerakkan untuk menjelajahi plaza.';
    say('Pilih salah satu rumah permainan. Klik nama rumah atau tombol Masuk untuk langsung bermain.');
    plazaSection.addEventListener('click',click);
    world.addEventListener('pointerdown',focusWorld);
    document.addEventListener('keydown',keydown);
    render();startNpcRoaming();
    cleanup=()=>{
      plazaSection.removeEventListener('click',click);world.removeEventListener('pointerdown',focusWorld);document.removeEventListener('keydown',keydown);
      window.clearTimeout(walkTimer);window.clearTimeout(emoteTimer);window.clearInterval(roamTimer);
    };
  }
  window.ShoroPlaza={mount};
})();
