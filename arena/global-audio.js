/* Original procedural Shorof Land background music, universal answer sounds and celebration effects. */
(() => {
  let musicTimer=null, musicStep=0, musicGain=null, fxCycle=0;
  const musicNotes=[392,440,523.25,587.33,523.25,440,349.23,392,493.88,587.33,659.25,587.33,493.88,440,392,330];
  function audioContext(){
    try {
      if(typeof soundCtx!=='undefined' && soundCtx) return soundCtx;
      const C=window.AudioContext||window.webkitAudioContext;
      if(!C)return null;
      window.__shorofAudioContext ||= new C();
      return window.__shorofAudioContext;
    } catch { return null; }
  }
  function playNote(ctx,hz,when,duration,volume,type='sine'){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(hz,when);
    gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.035);gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(gain);gain.connect(musicGain||ctx.destination);osc.start(when);osc.stop(when+duration+.02);
  }
  function startMusic(){
    const ctx=audioContext();if(!ctx)return;
    const resume=ctx.state==='suspended'?ctx.resume():Promise.resolve();
    Promise.resolve(resume).then(()=>{
      if(musicTimer||document.hidden)return;
      musicGain=ctx.createGain();musicGain.gain.value=.22;musicGain.connect(ctx.destination);
      const tick=()=>{
        const t=ctx.currentTime+.03,n=musicNotes[musicStep%musicNotes.length];
        playNote(ctx,n,t,.42,.025,'sine');
        if(musicStep%4===0)playNote(ctx,n/2,t,.75,.012,'triangle');
        if(musicStep%8===4)playNote(ctx,n*1.5,t+.08,.25,.008,'sine');
        musicStep++;
      };
      tick();musicTimer=setInterval(tick,520);
    }).catch(()=>{});
  }
  function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}if(musicGain){try{musicGain.disconnect()}catch{}musicGain=null;}}
  document.addEventListener('pointerdown',startMusic,{passive:true});
  document.addEventListener('keydown',startMusic);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMusic();else startMusic()});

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
    if(typeof baseSfx==='function')baseSfx(kind);
    if(kind==='correct'||kind==='wrong'){
      try{window.ShoroStudentStore?.recordAnswer(kind==='correct',Number(window.__shorofAnswerPoints)||10)}catch{}
    }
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
  window.addEventListener('beforeunload',stopMusic);
})();
