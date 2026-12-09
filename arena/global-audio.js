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
