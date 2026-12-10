/* Protect Arena routes with Supabase Auth when configured; local profile is a preview-only fallback. */
(async () => {
  'use strict';
  const KEY='shorofland-profile-v1';
  const localProfile=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(_){return null;}};
  const valid=p=>p&&p.name&&p.email&&['siswa','guru'].includes(p.role);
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
  const header=document.querySelector('header');
  if(header){
    const bar=document.createElement('div');bar.id='arena-userbar';
    const chip=document.createElement('span');chip.className='arena-role-chip';
    const b=document.createElement('b');b.textContent=profile.role==='guru'?'GURU':'SISWA';
    const name=document.createElement('span');name.textContent=profile.name;chip.append(b,name);
    const home=document.createElement('a');home.className='arena-home-link';home.href='/';home.textContent='⌂ Beranda';
    bar.append(chip,home);
    if(profile.role==='guru'){
      const dash=document.createElement('a');dash.className='arena-home-link';dash.href='/?teacher=1';dash.textContent='Dashboard Guru';bar.append(dash);
      const present=document.createElement('button');present.type='button';present.className='arena-session-button';present.textContent=document.body.classList.contains('presentation-mode')?'Keluar presentasi':'Mode proyektor';
      present.addEventListener('click',async()=>{const was=document.body.classList.contains('presentation-mode');document.body.classList.toggle('presentation-mode');present.textContent=was?'Mode proyektor':'Keluar presentasi';try{if(was&&document.fullscreenElement)await document.exitFullscreen();else if(!was&&!document.fullscreenElement)await document.documentElement.requestFullscreen();}catch(_){}});bar.append(present);
    }
    const logout=document.createElement('button');logout.type='button';logout.className='arena-session-button';logout.textContent='Keluar';
    logout.addEventListener('click',async()=>{try{await window.ShoroCloud?.signOut?.();}catch(_){}try{localStorage.removeItem(KEY);}catch(_){}location.href='/';});
    bar.append(logout);header.append(bar);
  }
  document.documentElement.style.visibility='';
})();
