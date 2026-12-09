(() => {
  'use strict';
  const addRoleContext=()=>{
    if (location.hash) return;
    const main=document.getElementById('main');
    const hero=main&&main.querySelector('.hero');
    const p=window.SHOROF_PROFILE;
    if(!hero||!p||hero.querySelector('.arena-role-context'))return;
    const label=p.role==='guru'?'MODE GURU · RUANG MENGAJAR':'MODE SISWA · PETUALANGAN BELAJAR';
    const tag=document.createElement('div');tag.className='arena-role-context';
    tag.textContent=label+' · '+p.name;
    tag.style.cssText='display:inline-block;margin:0 0 10px;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.14);font-size:11px;font-weight:850;letter-spacing:.7px;color:inherit';
    hero.prepend(tag);
  };
  const main=document.getElementById('main');
  if(main){new MutationObserver(()=>addRoleContext()).observe(main,{childList:true,subtree:true});addRoleContext();}
})();
