(() => {
  'use strict';
  const KEY='shorofland-profile-v1';
  let profile=null;
  try { profile=JSON.parse(localStorage.getItem(KEY)||'null'); } catch (_) {}
  if (!profile || !profile.name || !profile.email || !['siswa','guru'].includes(profile.role)) {
    const next=location.pathname+location.search+location.hash;
    location.replace('/?next='+encodeURIComponent(next));
    return;
  }
  window.SHOROF_PROFILE=profile;
  document.body.dataset.role=profile.role;
  if (profile.role==='guru' && new URLSearchParams(location.search).get('present')==='1') document.body.classList.add('presentation-mode');
  const header=document.querySelector('header');
  if (!header) return;
  const bar=document.createElement('div');
  bar.id='arena-userbar';
  const role=profile.role==='guru'?'GURU':'SISWA';
  const chip=document.createElement('span'); chip.className='arena-role-chip';
  const b=document.createElement('b'); b.textContent=role;
  const name=document.createElement('span'); name.textContent=profile.name;
  chip.append(b,name);
  const home=document.createElement('a'); home.className='arena-home-link'; home.href='/'; home.textContent='⌂ Beranda';
  const present=document.createElement('button'); present.type='button'; present.className='arena-session-button'; present.textContent=document.body.classList.contains('presentation-mode')?'Keluar presentasi':'Mode proyektor';
  const logout=document.createElement('button'); logout.type='button'; logout.className='arena-session-button'; logout.textContent='Keluar';
  present.addEventListener('click',async()=>{
    const wasPresent=document.body.classList.contains('presentation-mode');
    if(wasPresent){document.body.classList.remove('presentation-mode');present.textContent='Mode proyektor';}
    else{document.body.classList.add('presentation-mode');present.textContent='Keluar presentasi';}
    try { if(wasPresent){if(document.fullscreenElement) await document.exitFullscreen();}else if(!document.fullscreenElement){await document.documentElement.requestFullscreen();} } catch (_) {}
  });
  logout.addEventListener('click',()=>{try{localStorage.removeItem(KEY);}catch(_){};if(window.ShoroBookTurn)window.ShoroBookTurn.navigate('/');else location.href='/';});
  bar.append(chip,home);
  if(profile.role==='guru')bar.append(present);
  bar.append(logout);
  header.append(bar);
})();
