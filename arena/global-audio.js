/* Shared answer reactions, visual celebrations, and Arabic voice selector. MP3 playback is handled by ../audio-manager.js. */
(() => {
  let fxCycle=0;
  function fxLayer(kind){
    const layer=document.createElement('div');layer.className='shorof-fx-layer';layer.setAttribute('aria-hidden','true');
    const count=kind==='confetti'?42:kind==='stars'?24:kind==='particles'?30:18;
    const symbols=kind==='stars'?['★','✦','✧','⭐']:kind==='sparkles'?['✧','✦','✨']:['•','✦','✧','★'];
    for(let i=0;i<count;i++){
      const p=document.createElement('span');p.className='shorof-fx '+kind;
      p.textContent=kind==='confetti'?'':symbols[i%symbols.length];
      p.style.left=(Math.random()*100)+'%';p.style.setProperty('--dx',((Math.random()-.5)*240)+'px');p.style.setProperty('--dy',(-40-Math.random()*220)+'px');p.style.setProperty('--rot',(Math.random()*720-360)+'deg');p.style.animationDelay=(Math.random()*.22)+'s';p.style.fontSize=(10+Math.random()*20)+'px';layer.appendChild(p);
    }
    document.body.appendChild(layer);setTimeout(()=>layer.remove(),1500);
  }
  function successFx(){fxLayer('sparkles');fxCycle++;fxLayer(['confetti','stars','particles'][fxCycle%3]);}
  function winFx(){fxLayer('sparkles');fxLayer('confetti');fxLayer('stars');fxLayer('particles');}
  function wrongFx(){const target=document.querySelector('main');if(target){target.classList.remove('shorof-wrong-shake');void target.offsetWidth;target.classList.add('shorof-wrong-shake');setTimeout(()=>target.classList.remove('shorof-wrong-shake'),420);}}

  const baseSfx=window.playSfx;
  window.playSfx=function(kind){
    if(kind==='correct'||kind==='wrong'){
      const played=window.ShoroAudio?.playEffect(kind);
      if(!played&&typeof baseSfx==='function')baseSfx(kind);
      try{window.ShoroStudentStore?.recordAnswer(kind==='correct',Number(window.__shorofAnswerPoints)||10)}catch{}
    }else if(typeof baseSfx==='function')baseSfx(kind);
    if(kind==='correct')successFx();
    else if(kind==='win'||kind==='combo')winFx();
    else if(kind==='wrong')wrongFx();
  };



  // Daily streak shortcut remains visible in the arena and opens the dedicated streak page.
  let streakChip = null;
  function updateStreakChip() {
    const store = window.ShoroStudentStore;
    const profile = store?.activeProfile?.();
    if (!document.body) return;
    if (!streakChip) {
      streakChip = document.createElement('a');
      streakChip.className = 'shoro-streak-chip';
      streakChip.href = '/?streak=1';
      streakChip.setAttribute('aria-label', 'Buka halaman streak harian');
      streakChip.innerHTML = '<span aria-hidden="true">🔥</span><b>0</b><small>hari</small>';
      document.body.appendChild(streakChip);
    }
    if (!profile || profile.role === 'guru') { streakChip.hidden = true; return; }
    streakChip.hidden = false;
    const streak = store.summary(profile).streak || { current: 0, completedToday: false };
    streakChip.querySelector('b').textContent = String(streak.current || 0);
    streakChip.classList.toggle('is-lit', !!streak.current);
    streakChip.title = streak.completedToday ? 'Streak hari ini sudah aman. Lanjutkan besok!' : 'Selesaikan satu soal hari ini untuk menjaga api streak.';
  }
  function showMissionReward(detail) {
    if (!detail || (!detail.dailyMissionCompleted && !(detail.newAchievements || []).length)) return;
    document.querySelector('.shoro-mission-toast')?.remove();
    const toast = document.createElement('section');
    toast.className = 'shoro-mission-toast';
    toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
    const head = document.createElement('div'); head.className = 'shoro-toast-head';
    const title = document.createElement('strong');
    title.textContent = detail.newAchievements?.length ? '🏅 Penghargaan baru terbuka!' : '🔥 Misi harian selesai!';
    const close = document.createElement('button'); close.type = 'button'; close.className = 'shoro-toast-close'; close.textContent = '×'; close.setAttribute('aria-label', 'Tutup notifikasi');
    close.addEventListener('click', () => toast.remove()); head.append(title, close); toast.appendChild(head);
    const message = document.createElement('p');
    const count = Number(detail.streak?.current) || 0;
    const playerName = window.SHOROF_PROFILE?.name || window.ShoroStudentStore?.activeProfile?.()?.name || 'Sahabat Shorofland';
    message.textContent = detail.dailyMissionCompleted
      ? `Hebat, ${playerName}! Kamu sudah belajar ${count} hari berturut-turut. Hadiah harian: +${detail.dailyReward?.coins || 0} koin dan +${detail.dailyReward?.stars || 0} bintang.`
      : `Terima kasih, ${playerName}! Kamu sudah menjaga streak ${count} hari. Teruskan kebiasaan baikmu!`;
    toast.appendChild(message);
    (detail.newAchievements || []).forEach(item => {
      const badge = document.createElement('div'); badge.className = 'shoro-toast-badge';
      badge.textContent = `${item.icon || '🏅'} ${item.title || 'Pencapaian baru'} · +${item.coins || 0} koin · +${item.stars || 0} bintang`;
      toast.appendChild(badge);
    });
    document.body.appendChild(toast);
    if (detail.newAchievements?.length) winFx(); else successFx();
    window.setTimeout(() => toast.remove(), 6500);
    updateStreakChip();
  }
  window.addEventListener('shorof:mission-update', event => showMissionReward(event.detail));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateStreakChip, { once: true }); else updateStreakChip();

  // Shared voice gender selector: uses available Arabic system voices, with pitch fallback.
  let voiceGender='female';
  try{voiceGender=localStorage.getItem('shorof-voice-gender')||'female'}catch{}
  window.shorofVoiceGender=voiceGender;
  window.setShorofVoice=function(g){voiceGender=g==='male'?'male':'female';window.shorofVoiceGender=voiceGender;try{localStorage.setItem('shorof-voice-gender',voiceGender)}catch{};document.querySelectorAll('[data-voice-gender]').forEach(b=>b.classList.toggle('active',b.dataset.voiceGender===voiceGender));};
  window.shorofSpeak=function(text,gender=voiceGender){
    if(!('speechSynthesis' in window)||!window.SpeechSynthesisUtterance){
      const el=document.querySelector('.voice-note');if(el)el.textContent='Fitur suara teks tidak tersedia di browser ini.';return;
    }
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(String(text));u.lang='ar-SA';u.rate=.82;u.pitch=gender==='male'?.78:1.18;u.volume=1;
    const voices=window.speechSynthesis.getVoices();
    const arabic=voices.filter(v=>/^ar([_-]|$)/i.test(v.lang));
    const preferred=arabic.find(v=>gender==='female'?/female|woman|girl|zira|samantha/i.test(v.name):/male|man|david|omar|hoda/i.test(v.name));
    if(preferred)u.voice=preferred;else if(arabic[0])u.voice=arabic[0];
    window.speechSynthesis.speak(u);
  };
})();
