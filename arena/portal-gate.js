/* Protect Arena routes and require students to enter each game through its Plaza destination house. */
(async () => {
  'use strict';
  const KEY='shorofland-profile-v1';
  const ACCESS_KEY='shorof-plaza-active-game';
  const MAX_AGE=4*60*60*1000;
  const localProfile=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(_){return null;}};
  const valid=p=>p&&p.name&&p.email&&['siswa','guru'].includes(p.role);
  const routeMap={
    '#g0':'shighat-match','#sh0':'shighat-match','#sh1':'shighat-express',
    '#g1':'wazan-puzzle','#g2':'tebak-bina','#g3':'word-builder','#word-garden':'word-builder','#word-root':'word-builder',
    '#g4':'wazan-explorer','#g6':'dhamir-match','#movie-maker':'arabic-movie-maker'
  };
  const isGameHash=hash=>/^#(?:g\d+|sh\d+|movie-maker|word-garden|word-root)$/.test(String(hash||''));
  const routeId=hash=>routeMap[String(hash||'')]||'';
  const readAccess=()=>{try{const value=JSON.parse(sessionStorage.getItem(ACCESS_KEY)||'null');return value&&value.id&&Date.now()-Number(value.at||0)<=MAX_AGE?value:null;}catch(_){return null;}};
  let profile=localProfile();
  if(window.ShoroCloud?.isConfigured?.()){
    document.documentElement.style.visibility='hidden';
    try{profile=await window.ShoroCloud.restoreSession();}catch(_){profile=null;}
    if(!valid(profile)){
      const next=location.pathname+location.search+location.hash;
      location.replace('/?next='+encodeURIComponent(next));
      return;
    }
  }else if(!valid(profile)){
    const next=location.pathname+location.search+location.hash;
    location.replace('/?next='+encodeURIComponent(next));
    return;
  }
  window.SHOROF_PROFILE=profile;
  window.syncStudentXP?.();
  document.body.dataset.role=profile.role;
  if(profile.role==='guru'&&new URLSearchParams(location.search).get('present')==='1')document.body.classList.add('presentation-mode');

  if(profile.role==='siswa'){
    const access=readAccess();
    const requested=location.hash;
    if(isGameHash(requested)&&(!routeId(requested)||!access||access.id!==routeId(requested))){
      location.replace('/?needPlaza=1#plaza');
      return;
    }
    window.__SHOROF_ACTIVE_GAME_ID=access?.id||'';
    let lastAllowedHash=location.hash;
    const showNotice=()=>{
      const main=document.getElementById('main');if(!main)return;
      let notice=main.querySelector('.arena-access-notice');
      if(!notice){notice=document.createElement('div');notice.className='arena-access-notice';main.prepend(notice);}
      notice.textContent='Untuk membuka permainan lain, kembali ke Beranda Shorofland dan datangi rumah destinasi permainan tersebut.';
    };
    window.addEventListener('hashchange',event=>{
      const hash=location.hash;
      if(!isGameHash(hash)){lastAllowedHash=hash;return;}
      const id=routeId(hash);
      if(!id||id!==window.__SHOROF_ACTIVE_GAME_ID){
        history.replaceState(null,'',location.pathname+location.search+lastAllowedHash);
        showNotice();
        event.stopImmediatePropagation();
        return;
      }
      lastAllowedHash=hash;
    },true);
    document.addEventListener('click',event=>{
      const link=event.target.closest('a[href^="#"]');if(!link)return;
      const hash=link.getAttribute('href');if(!isGameHash(hash))return;
      const id=routeId(hash);
      if(!id||id!==window.__SHOROF_ACTIVE_GAME_ID){
        event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();showNotice();
      }
    },true);
  }

  const header=document.querySelector('header');
  if(header){
    const bar=document.createElement('div');bar.id='arena-userbar';
    const chip=document.createElement('span');chip.className='arena-role-chip';
    const b=document.createElement('b');b.textContent=profile.role==='guru'?'GURU':'SISWA';
    const name=document.createElement('span');name.textContent=profile.name;chip.append(b,name);
    const home=document.createElement('a');home.className='arena-home-link';home.href='/';home.textContent='⌂ Beranda';bar.append(chip,home);
    if(profile.role==='guru'){
      const dash=document.createElement('a');dash.className='arena-home-link';dash.href='/?teacher=1';dash.textContent='Dashboard Guru';bar.append(dash);
      const present=document.createElement('button');present.type='button';present.className='arena-session-button';present.textContent=document.body.classList.contains('presentation-mode')?'Keluar presentasi':'Mode proyektor';
      present.addEventListener('click',async()=>{const was=document.body.classList.contains('presentation-mode');document.body.classList.toggle('presentation-mode');present.textContent=was?'Mode proyektor':'Keluar presentasi';try{if(was&&document.fullscreenElement)await document.exitFullscreen();else if(!was&&!document.fullscreenElement)await document.documentElement.requestFullscreen();}catch(_){}});bar.append(present);
    }
    const logout=document.createElement('button');logout.type='button';logout.className='arena-session-button';logout.textContent='Keluar';
    logout.addEventListener('click',async()=>{try{await window.ShoroCloud?.signOut?.();}catch(_){}try{localStorage.removeItem(KEY);sessionStorage.removeItem(ACCESS_KEY);}catch(_){}location.href='/';});
    bar.append(logout);header.append(bar);
  }
  document.documentElement.style.visibility='';
})();
