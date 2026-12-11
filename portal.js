(async () => {
  'use strict';
  const KEY = 'shorofland-profile-v1';
  const root = document.getElementById('portal-root');
  const userbar = document.getElementById('portal-userbar');
  const $ = (s, p=document) => p.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const readProfile = () => { try { const p=JSON.parse(localStorage.getItem(KEY)||'null'); return p && ['siswa','guru'].includes(p.role) && p.name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email||'')) ? p : null; } catch (_) { return null; } };
  const readStats = () => { try { return window.ShoroStudentStore ? window.ShoroStudentStore.summary(profile) : {xp:Math.max(0,Number(localStorage.getItem('shorof-game-xp'))||0),score:0,totalCorrect:0,totalAnswered:0,coins:0,stars:0,level:1,nilai:0}; } catch (_) { return {xp:0,score:0,totalCorrect:0,totalAnswered:0,coins:0,stars:0,level:1,nilai:0}; } };
  const readXP = () => readStats().xp;
  const safeNext = () => {
    const raw = new URLSearchParams(location.search).get('next');
    if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '';
    try { const u = new URL(raw, location.origin); return u.origin === location.origin ? u.pathname + u.search + u.hash : ''; } catch (_) { return ''; }
  };
  let role = 'siswa';
  let authMode = 'signin';
  let calendarYear = new Date().getFullYear();
  let lastActivityMap = {};
  let profile = readProfile();
  const cloudConfigured = !!window.ShoroCloud?.isConfigured?.();
  if (cloudConfigured) {
    // When cloud auth is configured, a cached local profile is not enough to open protected pages.
    profile = await window.ShoroCloud.restoreSession().catch(() => null);
  }
  const games = [
    {id:'shighat-match',icon:'🎣',name:'Shighat Match',house:'Shighat Match',desc:'Berlatih mengenali bentuk dan makna kata Arab melalui Shighat Fishing.',href:'/arena/?launch=1#sh0',tag:'Shighat'},
    {id:'shighat-express',icon:'🚂',name:'Shighat Express',house:'Shighat Express',desc:'Masuki perjalanan kereta tashrif: tiga stasiun, tiga gerbong, enam shighat.',href:'/arena/?launch=1&portalExpress=1#sh1',tag:'Kereta tashrif'},
    {id:'wazan-puzzle',icon:'⚖️',name:'Wazan Puzzle',house:'Wazan Puzzle',desc:'Susun huruf Fa’, ‘Ain, dan Lam Fi’il dalam tantangan singkat.',href:'/arena/?launch=1#g1',tag:'Akar kata'},
    {id:'tebak-bina',icon:'🔎',name:'Tebak Bina’',house:'Tebak Bina’',desc:'Latihan Mudha’af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif.',href:'/arena/?launch=1#g2',tag:'Klasifikasi'},
    {id:'word-builder',icon:'🌻',name:'Word Builder',house:'Word Builder',desc:'Rawat kebun kata dan pelajari enam bab Tsulatsi Mujarrad.',href:'/arena/?launch=1#g3',tag:'Kebun'},
    {id:'wazan-explorer',icon:'🌿',name:'Wazan Explorer: Jungle Adventure',house:'Wazan Explorer',desc:'Jelajahi enam zona bab wazan, lempar dadu, dan selesaikan 5 tantangan.',href:'/arena/?launch=1#g4',tag:'Petualangan'},
    {id:'dhamir-match',icon:'👥',name:'Dhamir Match',house:'Dhamir Match',desc:'Cocokkan dhamir dengan ilustrasi pelaku dalam lima soal.',href:'/arena/?launch=1#g6',tag:'Dhamir'},
    {id:'arabic-movie-maker',icon:'🎬',name:'Arabic Movie Maker',house:'Arabic Movie Maker',desc:'Susun kalimat Arab untuk menghidupkan adegan cerita.',href:'/arena/?launch=1#movie-maker',tag:'Cerita'},
  ];
  const badgeCatalog = [
    {id:'first_mission',icon:'🌱',title:'Langkah Pertama',desc:'Menyelesaikan soal pertamamu.'},
    {id:'streak_3',icon:'🔥',title:'Api Mulai Menyala',desc:'Streak 3 hari berturut-turut.'},
    {id:'streak_7',icon:'🏅',title:'Pekan Konsisten',desc:'Streak 7 hari berturut-turut.'},
    {id:'streak_14',icon:'🌟',title:'Dua Pekan Hebat',desc:'Streak 14 hari berturut-turut.'},
    {id:'streak_30',icon:'🏆',title:'Penjaga Api Bulanan',desc:'Streak 30 hari berturut-turut.'},
    {id:'streak_100',icon:'💎',title:'Seratus Hari Gemilang',desc:'Streak 100 hari berturut-turut.'},
    {id:'streak_365',icon:'👑',title:'Legenda Istiqamah',desc:'Streak 365 hari berturut-turut.'},
    {id:'correct_10',icon:'✨',title:'Sepuluh Jawaban Benar',desc:'Mengumpulkan 10 jawaban benar.'},
    {id:'correct_25',icon:'💎',title:'Pembelajar Tangguh',desc:'Mengumpulkan 25 jawaban benar.'},
    {id:'correct_50',icon:'👑',title:'Ahli Tashrif',desc:'Mengumpulkan 50 jawaban benar.'}
  ];
  const dateKey = (d) => window.ShoroStudentStore?.localDayKey?.(d) || window.ShoroCloud?.jakartaDateKey?.(d) || `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const dateLabel = (key, options={day:'numeric',month:'short'}) => { const [y,m,d]=key.split('-').map(Number); return new Intl.DateTimeFormat('id-ID',{...options,timeZone:'Asia/Jakarta'}).format(new Date(Date.UTC(y,m-1,d,5))); };
  const formatDateTime = value => value ? new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(new Date(value)) : 'Belum pernah';
  const safeText = (value) => esc(value);
  function avatarSVG(stats={}, label='Avatar', options={}) {
    const cfg = stats.avatarCustom || {};
    const character = String(stats.avatar || 'Zaid');
    if (window.ShoroAvatarRenderer) return window.ShoroAvatarRenderer.render(cfg, character, label, options);
    return `<svg class="shoro-chibi" viewBox="0 0 120 156" role="img" aria-label="Avatar ${esc(label)}"><circle cx="60" cy="48" r="31" fill="#f1c5a0"/><path d="M31 40Q30 7 60 7Q90 7 89 40Z" fill="#34404b"/><path d="M35 83Q60 70 85 83L90 128H30Z" fill="#44866b"/><circle cx="48" cy="49" r="4"/><circle cx="72" cy="49" r="4"/><path d="M52 64Q60 72 68 64" stroke="#874e43" fill="none" stroke-width="3"/></svg>`;
  }

  function header() {
    if (!profile) { userbar.innerHTML=''; userbar.hidden = true; return; }
    userbar.hidden = false;
    const stats = readStats();
    const avatarName = stats.avatarCustom?.name || stats.avatar || 'Zaid';
    const level = Math.floor((Number(stats.xp)||0)/100)+1;
    const roleLabel = profile.role === 'guru' ? 'GURU' : 'SISWA';
    userbar.innerHTML = `
      <div class="portal-player-mini" title="${esc(profile.email||'')}">
        <span class="portal-player-mini-avatar">${avatarSVG(stats,avatarName)}</span>
        <span class="portal-player-mini-copy"><strong>${esc(profile.name)}</strong><small>Lv. ${level} · ${Number(stats.xp)||0} XP · ${roleLabel}${profile.role==='siswa'?` · 🔥 ${Number(stats.streak?.current)||0}`:''}</small></span>
      </div>
      <div class="portal-currencies"><span class="portal-currency">🪙 ${Number(stats.coins)||0}</span><span class="portal-currency">💎 ${Number(stats.gems)||0}</span></div>
      <div class="portal-quick-actions" aria-label="Menu akun">
        ${profile.role==='guru'?'<button type="button" data-portal-action="teacher-dashboard" aria-label="Dashboard Guru">📊<small>Dashboard</small></button>':''}
        <button type="button" data-portal-action="mission" aria-label="Misi">🎯<small>Misi</small></button>
        <button type="button" data-portal-action="rank" aria-label="Peringkat">🏆<small>Peringkat</small></button>
        <button type="button" data-portal-action="inventory" aria-label="Inventori">🎒<small>Inventori</small></button>
        <button type="button" data-portal-action="messages" aria-label="Pesan">💬<small>Pesan</small></button>
        <button type="button" data-portal-action="settings" aria-label="Pengaturan">⚙️<small>Pengaturan</small></button>
      </div>
      <button type="button" class="portal-logout" data-portal-action="logout">Keluar</button>`;
  }

  function page(html, view, animate=true) {
    const render = () => { root.innerHTML = html; root.dataset.view = view; if (window.ShoroPlaza && root.querySelector('[data-plaza-world]')) window.ShoroPlaza.mount(root, profile); };
    if (animate && window.ShoroBookTurn) window.ShoroBookTurn.change(render); else render();
    header();
    root.scrollIntoView({block:'start',behavior:'smooth'});
  }
  function setAuthMode(next) {
    authMode = next === 'signup' && role === 'siswa' ? 'signup' : 'signin';
    const signup = authMode === 'signup';
    const student = $('#student-fields'), teacher = $('#teacher-fields');
    if (student) student.hidden = role !== 'siswa';
    if (teacher) teacher.hidden = role !== 'guru';
    const setRow = (id, visible) => { const row=$(id); if(row) { row.hidden=!visible; row.querySelectorAll('input,select').forEach(x=>{x.disabled=!visible;}); } };
    setRow('#student-name-row', role==='siswa' && (!cloudConfigured || signup));
    setRow('#student-email-row', role==='siswa');
    setRow('#student-class-row', role==='siswa' && (!cloudConfigured || signup));
    setRow('#student-school-row', role==='siswa' && (!cloudConfigured || signup));
    setRow('#student-join-row', role==='siswa' && cloudConfigured);
    setRow('#teacher-name-row', role==='guru' && !cloudConfigured);
    setRow('#teacher-email-row', role==='guru');
    setRow('#teacher-subject-row', role==='guru' && !cloudConfigured);
    setRow('#password-row', cloudConfigured);
    document.querySelectorAll('[data-auth-mode]').forEach(b=>{
      const selected=b.dataset.authMode===authMode;
      b.classList.toggle('selected',selected); b.setAttribute('aria-pressed',String(selected));
    });
    const submit=$('.portal-submit');
    if(submit) submit.innerHTML = `${cloudConfigured ? (signup?'Buat Akun Siswa':'Masuk dengan Supabase') : 'Masuk ke Shorof Land'} <span aria-hidden="true">→</span>`;
    const note=$('#portal-auth-note');
    if(note) note.textContent = cloudConfigured
      ? (role==='guru' ? 'Akun guru dibuat dan disetujui oleh administrator. Masuk dengan email dan password yang diberikan sekolah.' : signup ? 'Buat akun siswa satu kali. Konfirmasi email jika diminta, lalu masuk dengan akun yang sama dari perangkat mana pun.' : 'Masuk dengan email dan password. XP, streak, kalender, serta progres akan diambil dari akun Supabase.')
      : 'Mode pratinjau lokal: Supabase belum dikonfigurasi. Profil hanya tersimpan di browser ini dan belum aman untuk penggunaan kelas lintas perangkat.';
  }
  function selectRole(next) {
    role = next === 'guru' ? 'guru' : 'siswa';
    if(role==='guru') authMode='signin';
    document.querySelectorAll('[data-role]').forEach(b=>{
      const selected=b.dataset.role===role; b.classList.toggle('selected',selected); b.setAttribute('aria-pressed',String(selected));
    });
    setAuthMode(authMode);
  }
  function renderLogin(animate=false) {
    profile = null; header();
    page(`<div class="portal-login-layout">
      <section class="portal-welcome">
        <div class="portal-eyebrow">عَالَمُ الصَّرْفِ · Interactive Learning Book</div>
        <h1>Buka halamanmu.<br><em>Mulai petualangan.</em></h1>
        <p>Selamat datang di Shorof Land. Jelajahi dunia tashrif, pecahkan tantangan wazan, dan kumpulkan pengalaman belajar melalui permainan yang seru.</p>
        <div class="portal-welcome-points"><span>📚 Belajar sambil bermain</span><span>🔥 Streak dan kalender</span><span>⭐ XP dan progres tersimpan</span></div>
        <div class="book-illustration" aria-label="Ilustrasi buku Shorof Land yang terbuka">
          <div class="book-back"></div><div class="book-pages"><div class="book-page-left"><span class="book-stamp">SHOROF LAND</span><div class="book-arabic">صَرْفٌ</div><div class="book-lines"></div><div class="book-lines short"></div><div class="book-lines"></div><div class="book-lines short"></div></div><div class="book-page-right"><div class="book-arabic">اِفْتَحْ</div><div class="book-lines"></div><div class="book-lines short"></div><div class="book-lines"></div><div class="book-lines short"></div></div></div>
        </div>
      </section>
      <section class="portal-login-card">
        <div class="portal-eyebrow">GERBANG MASUK</div><h2>Siapa yang akan belajar?</h2><p>Pilih peran agar beranda dan fitur yang tampil sesuai hak akses akun.</p>
        <div class="role-choice" role="group" aria-label="Pilih peran">
          <button type="button" class="role-option selected" data-role="siswa" aria-pressed="true"><span class="role-icon">🎒</span><span><strong>Siswa</strong><small>Jelajahi permainan</small></span></button>
          <button type="button" class="role-option" data-role="guru" aria-pressed="false"><span class="role-icon">🧑‍🏫</span><span><strong>Guru</strong><small>Pantau kelas</small></span></button>
        </div>
        ${cloudConfigured?`<div class="auth-mode-switch"><button type="button" class="selected" data-auth-mode="signin" aria-pressed="true">Masuk</button><button type="button" data-auth-mode="signup" aria-pressed="false">Daftar siswa</button></div>`:''}
        <form class="portal-form" id="portal-login-form" novalidate>
          <div id="student-fields">
            <div id="student-name-row"><label>Nama siswa<input name="name" autocomplete="name" placeholder="Contoh: Aisyah Putri"></label></div>
            <div id="student-email-row"><label>Email siswa<input name="email" type="email" autocomplete="email" placeholder="nama@email.com" required></label></div>
            <div id="student-class-row"><label>Kelas<select name="className"><option value="">Pilih kelas</option><option>VII</option><option>VIII</option><option>IX</option></select></label></div>
            <div id="student-school-row"><label>Nama sekolah <span style="font-weight:500;color:#8a9588">(opsional)</span><input name="school" placeholder="Nama sekolah"></label></div>
            <div id="student-join-row"><label>Kode kelas dari guru <span style="font-weight:500;color:#8a9588">(opsional)</span><input name="joinCode" placeholder="Contoh: A1B2C3D4" maxlength="12" autocomplete="off"></label></div>
          </div>
          <div id="teacher-fields" hidden>
            <div id="teacher-name-row"><label>Nama guru<input name="name" autocomplete="name" placeholder="Nama lengkap guru"></label></div>
            <div id="teacher-email-row"><label>Email guru<input name="email" type="email" autocomplete="email" placeholder="nama@sekolah.sch.id" required></label></div>
            <div id="teacher-subject-row"><label>Mata pelajaran<input name="subject" placeholder="Contoh: Bahasa Arab"></label></div>
          </div>
          <div id="password-row"><label>Password akun<input name="password" type="password" autocomplete="current-password" minlength="8" placeholder="Minimal 8 karakter"></label></div>
          <div id="portal-error" class="portal-error" aria-live="polite"></div>
          <button class="portal-submit" type="submit">Masuk ke Shorof Land <span aria-hidden="true">→</span></button>
        </form>
        <div class="portal-note" id="portal-auth-note"></div>
      </section>
    </div>`, 'login', animate);
    role = 'siswa'; authMode='signin';
    document.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>selectRole(b.dataset.role)));
    document.querySelectorAll('[data-auth-mode]').forEach(b=>b.addEventListener('click',()=>setAuthMode(b.dataset.authMode)));
    setAuthMode('signin');
    const form=$('#portal-login-form');
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      const fd=new FormData(form),name=String(fd.get('name')||'').trim(),email=String(fd.get('email')||'').trim();
      const className=String(fd.get('className')||'').trim(),password=String(fd.get('password')||''),joinCode=String(fd.get('joinCode')||'').trim();
      const error=$('#portal-error'),submit=$('.portal-submit'); error.textContent=''; submit.disabled=true;
      try {
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(role==='siswa'?'Masukkan email siswa yang valid.':'Masukkan email guru yang valid.');
        if(cloudConfigured){
          if(password.length<8) throw new Error('Password minimal 8 karakter.');
          if(authMode==='signup'){
            if(role!=='siswa') throw new Error('Pendaftaran mandiri hanya tersedia untuk siswa.');
            if(!name) throw new Error('Nama siswa harus diisi.');
            if(!className) throw new Error('Pilih kelas terlebih dahulu.');
            const created=await window.ShoroCloud.signUpStudent({name,email,password,className,school:String(fd.get('school')||'').trim()});
            if(created.needsEmailConfirmation){error.textContent='Akun berhasil dibuat. Buka email untuk konfirmasi, lalu kembali ke sini dan pilih Masuk.';return;}
            profile=await window.ShoroCloud.getMyProfile();
            if(!profile) throw new Error('Akun dibuat, tetapi profil belum siap. Coba masuk setelah beberapa saat.');
          }else{
            profile=await window.ShoroCloud.signIn(email,password);
            if(profile.role!==role){const actualRole=profile.role;await window.ShoroCloud.signOut();profile=null;throw new Error(`Akun ini terdaftar sebagai ${actualRole==='guru'?'guru':'siswa'}. Pilih peran yang sesuai dengan akunmu.`);}
            if(role==='siswa'&&joinCode){try{await window.ShoroCloud.joinClass(joinCode);}catch(joinError){error.textContent=`Berhasil masuk, tetapi kode kelas belum terhubung: ${joinError.message}`;}}
          }
          if(profile?.role==='siswa'&&authMode==='signup'&&joinCode){try{await window.ShoroCloud.joinClass(joinCode);}catch(joinError){error.textContent=`Akun berhasil dibuat, tetapi kode kelas belum terhubung: ${joinError.message}`;}}
        }else{
          if(authMode==='signup') throw new Error('Pendaftaran online belum aktif. Isi URL dan anon key Supabase terlebih dahulu.');
          if(!name) throw new Error('Nama harus diisi pada mode pratinjau lokal.');
          if(role==='siswa'&&!className) throw new Error('Pilih kelasmu terlebih dahulu.');
          profile={role,name,email:email.toLowerCase(),className:role==='siswa'?className:'',school:String(fd.get('school')||'').trim(),subject:String(fd.get('subject')||'').trim(),createdAt:new Date().toISOString()};
          if(window.ShoroStudentStore){window.ShoroStudentStore.migrateLegacy(profile);window.ShoroStudentStore.ensure(profile);}
          localStorage.setItem(KEY,JSON.stringify(profile));
        }
        if(!profile) throw new Error('Profil akun tidak ditemukan.');
        header(); const next=safeNext();
        if(next&&window.ShoroBookTurn) window.ShoroBookTurn.navigate(next);
        else if(profile.role==='guru'&&new URLSearchParams(location.search).get('teacher')==='1') renderTeacherDashboard(true);
        else if(new URLSearchParams(location.search).get('streak')==='1') renderStreakPage(true);
        else renderDashboard(true);
      }catch(err){error.textContent=err?.message||'Tidak dapat masuk. Periksa kembali data akun.';}
      finally{submit.disabled=false;}
    });
  }
  function gameCards() {
    return games.map(g => `<article class="portal-game-card portal-game-card-reference" aria-label="${esc(g.name)} — katalog permainan"><span class="portal-game-tag">${g.tag}</span><span class="portal-game-icon">${g.icon}</span><h3>${esc(g.name)}</h3><p>${esc(g.desc)}</p><span class="portal-game-cta">🏠 Datangi rumah permainan di plaza</span></article>`).join('');
  }
  function plazaGameHouses() {
    const positions = [
      [32,36],[50,36],[68,36],
      [39,54],[61,54],
      [32,72],[43,72],[68,72]
    ];
    const colors=[['#e7b96b','#9c633c'],['#9bc6dc','#527f91'],['#a9ca8c','#557d4d'],['#e9a1a0','#a65f59'],['#d7b6df','#795b8d'],['#d7b77d','#8b693e'],['#9dc9ba','#4d7b6c'],['#e4a96e','#a96842']];
    return games.map((g,i)=>{
      const [x,y]=positions[i],palette=colors[i];
      return `<button type="button" class="plaza-game-house" data-game-house="${g.id}" data-game-href="${g.href}" data-house-x="${x}" data-house-y="${y}" style="left:${x}%;top:${y}%;--house-wall:${palette[0]};--house-roof:${palette[1]};z-index:${Math.round(y*10)}" aria-label="Rumah ${esc(g.house)}. Dekatkan avatar lalu tekan untuk masuk."><span class="plaza-house-name">${esc(g.house)}</span><span class="plaza-house-roof" aria-hidden="true"></span><span class="plaza-house-front" aria-hidden="true"><i class="plaza-house-window left"></i><i class="plaza-house-window right"></i><i class="plaza-house-door"></i></span><span class="plaza-house-icon" aria-hidden="true">${g.icon}</span><span class="plaza-house-enter">Masuk</span></button>`;
    }).join('');
  }
  const plazaPeople = [
    {name:'Zaid',x:16,y:28,sprite:'zaid.png'},
    {name:'Maryam',x:24,y:28,sprite:'maryam.png'},
    {name:'Fatimah',x:76,y:28,sprite:'fatimah.png'},
    {name:'Aisyah',x:84,y:28,sprite:'aisyah.png'},
    {name:'Bilal',x:16,y:70,sprite:'bilal.png'},
    {name:'Ali',x:84,y:70,sprite:'ali.png'},
    {name:'Rafi',x:16,y:87,sprite:'rafi.png'},
    {name:'Salma',x:84,y:87,sprite:'salma.png'},
    {name:'Nabila',x:24,y:70,avatar:'Nabila',color:1},
    {name:'Zakiyah',x:76,y:70,avatar:'Zakiyah',color:7},
    {name:'Hafiz',x:24,y:87,avatar:'Hafiz',color:5,cap:1},
    {name:'Guru Ahmad',x:76,y:87,avatar:'Guru Ahmad',color:8,cap:1,teacher:true}
  ];
  function plazaNPCs() {
    return plazaPeople.map(person => {
      const art = person.sprite
        ? `<img class="plaza-character-sprite" src="/assets/plaza/characters/${person.sprite}" alt="" loading="lazy">`
        : avatarSVG({avatar:person.avatar,avatarCustom:{shirtColor:person.color,hijabColor:person.color,cap:person.cap||0}},person.name);
      return `<button type="button" class="plaza-character plaza-npc ${person.teacher?'is-teacher':''}" data-npc="${esc(person.name)}" style="left:${person.x}%;top:${person.y}%" aria-label="Sapa ${esc(person.name)}"><span class="plaza-character-name">${person.teacher?'★ ':''}${esc(person.name)}</span>${art}</button>`;
    }).join('');
  }
  function plazaRosterCards() {
    return plazaPeople.map(person => {
      const art = person.sprite ? `<img src="/assets/plaza/characters/${person.sprite}" alt="" loading="lazy">` : avatarSVG({avatar:person.avatar,avatarCustom:{shirtColor:person.color,hijabColor:person.color,cap:person.cap||0}},person.name);
      return `<article class="plaza-roster-card">${art}<strong>${esc(person.name)}</strong><small>${person.teacher?'Guru pendamping · NPC':'Siswa pendamping · NPC'}</small></article>`;
    }).join('');
  }
  function plazaSection(statsData, isTeacher, profile) {
    const avatarName = statsData.avatarCustom?.name || statsData.avatar || 'Zaid';
    return `<section class="plaza-section" id="plaza">
      <div class="portal-section-head"><div><span class="portal-eyebrow">BAGIAN 2 · SĀḤAT AL-LUGHAH</span><h2>Sāḥat al-Lughah · Plaza Bahasa</h2><p>Jelajahi plaza, sapa teman, dan datangi salah satu dari delapan rumah permainan.</p></div><span class="plaza-section-note">🏠 8 rumah destinasi</span></div>
      <div class="plaza-world" data-plaza-world tabindex="0" role="application" aria-label="Sāḥat al-Lughah. Gerakkan avatar dengan tombol panah atau WASD, dekati rumah permainan, lalu tekan rumah untuk masuk.">
        <div class="plaza-top-hud"><strong>🌿 Sāḥat al-Lughah</strong><p>${isTeacher?'Dampingi siswa dan gunakan rumah permainan untuk membuka latihan kelas.':'Gerakkan avatar menuju rumah permainan. Dekati pintu rumah, lalu tekan untuk mulai bermain.'}<br><b>${isTeacher?'Selamat mengajar!':'Pilih rumah petualanganmu!'}</b></p></div>
        <span class="plaza-npc-count">👥 12 karakter pendamping · NPC</span>
        <span class="plaza-world-label">✦ Sāḥat al-Lughah · Desa Shorofland</span>
        <svg class="plaza-destination-trail" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><path d="M320 205 C390 170 445 175 500 205 S630 245 680 205 C650 285 570 325 500 345 S390 390 390 455 C420 520 500 540 680 520" fill="none" stroke="#e8c77f" stroke-width="22" stroke-linecap="round" opacity=".30"/><path d="M320 205 C390 170 445 175 500 205 S630 245 680 205 C650 285 570 325 500 345 S390 390 390 455 C420 520 500 540 680 520" fill="none" stroke="#fff4d7" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 18" opacity=".8"/></svg>
        <div class="plaza-game-houses" id="plaza-destinations" aria-label="Delapan rumah destinasi permainan">${plazaGameHouses()}</div>
        ${plazaNPCs()}
        <button type="button" class="plaza-shop-kiosk" data-plaza-action="shop" style="left:50%;top:84%" aria-label="Buka Kios Kostum dan Toko Shorofland"><span class="plaza-shop-sign">🛍️ Toko Shorofland</span><span class="plaza-shop-roof" aria-hidden="true"></span><span class="plaza-shop-front" aria-hidden="true"><i></i><b>SHOP</b><i></i></span><span class="plaza-shop-counter" aria-hidden="true"></span><span class="plaza-shop-enter">Belanja</span></button>
        <button type="button" class="plaza-character plaza-player" data-plaza-player style="left:59%;top:88%" aria-label="Avatar pemain ${esc(profile.name)}"><span class="plaza-character-name">${esc(profile.name)}</span>${avatarSVG(statsData,avatarName)}<span class="plaza-player-marker" aria-hidden="true">▼</span></button>
        <div class="plaza-chat" data-plaza-chat role="status" aria-live="polite">${isTeacher?'Selamat datang, Guru! Arahkan siswa untuk mendatangi rumah permainan.':'Halo '+esc(profile.name)+'! Gunakan tombol arah atau W A S D untuk mendatangi rumah permainan.'}</div>
        <div class="plaza-gate-assembly" aria-hidden="true"><div class="plaza-gate-sign"><strong>GERBANG PLAZA</strong><small>SHOROFLAND</small></div><span class="plaza-gate-door left"></span><span class="plaza-gate-door right"></span></div>
        <div class="plaza-gate-status" data-gate-label>🔒 Gerbang tertutup</div>
        <div class="plaza-bottom-actions">
          <button type="button" data-plaza-action="roster">👥 Daftar Siswa (12)</button>
          <button type="button" class="primary" data-plaza-action="quiz">▶ <span>${isTeacher?'Mulai Quiz':'Petunjuk Kelas'}</span></button>
          <button type="button" data-plaza-action="gate">🔓 <span>Buka Gerbang</span></button>
        </div>
        <div class="plaza-dpad" aria-label="Kontrol gerak avatar"><button type="button" data-move="up" aria-label="Bergerak ke atas">↑</button><button type="button" data-move="left" aria-label="Bergerak ke kiri">←</button><button type="button" data-move="down" aria-label="Bergerak ke bawah">↓</button><button type="button" data-move="right" aria-label="Bergerak ke kanan">→</button></div>
        <div class="portal-modal-backdrop" data-roster-modal hidden><section class="portal-modal" role="dialog" aria-modal="true" aria-labelledby="plaza-roster-title"><div class="portal-modal-head"><h2 id="plaza-roster-title">Daftar Siswa & Guru Pendamping</h2><button type="button" class="portal-modal-close" data-roster-close aria-label="Tutup">×</button></div><p>Karakter berikut adalah NPC pendamping yang tersedia secara lokal, bukan pemain yang sedang online.</p><div class="plaza-roster-grid">${plazaRosterCards()}</div></section></div>
      </div>
      <p class="plaza-hint">Gerakkan avatar dengan tombol panah atau W A S D. Di HP, gunakan tombol arah. Jika sudah dekat pintu rumah permainan, tekan rumah tersebut untuk masuk. NPC akan berjalan menyusuri jalur plaza.</p>
      <div class="plaza-social-strip" aria-label="Sapaan untuk teman di plaza"><strong>💬 Sapaan teman</strong><div class="plaza-social"><button type="button" data-emote="💬" aria-label="Chat">💬</button><button type="button" data-emote="😊" aria-label="Senyum">😊</button><button type="button" data-emote="👍" aria-label="Jempol">👍</button><button type="button" data-emote="👋" aria-label="Lambaian">👋</button></div></div>
    </section>`;
  }

  function dailyReminderCard(statsData, streak, activeProfile, avatarName) {
    if (!activeProfile || activeProfile.role !== 'siswa' || streak.completedToday) return '';
    const reminderKey = `shorof-reminder-dismissed:${String(activeProfile.email||'').trim().toLowerCase()}:${dateKey(new Date())}`;
    try { if (localStorage.getItem(reminderKey) === '1') return ''; } catch (_) {}
    const hour = Number(new Intl.DateTimeFormat('en-US',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Jakarta'}).format(new Date()));
    const current = Math.max(0, Number(streak.current) || 0);
    let tone = 'morning', mood = '😊', headline = `Selamat pagi, ${activeProfile.name}!`;
    if (hour >= 11 && hour < 16) { tone='day'; mood='🤗'; headline=`Hei, ${activeProfile.name}! Sudah siap latihan?`; }
    else if (hour >= 16 && hour < 20) { tone='afternoon'; mood='🥺'; headline=`Yuk, luangkan 5 menit, ${activeProfile.name}!`; }
    else if (hour >= 20 || hour < 5) { tone='night'; mood='😴'; headline=`Sudah malam, ${activeProfile.name}...`; }
    if (current > 0) {
      tone = hour >= 20 || hour < 5 ? 'urgent-night' : 'urgent';
      mood = hour >= 20 || hour < 5 ? '🥺' : '🔥';
      headline = `Jangan biarkan api ${current} harimu padam, ${activeProfile.name}!`;
    }
    const copy = current > 0
      ? `Kamu sudah menjaga streak ${current} hari berturut-turut. Selesaikan minimal satu soal hari ini agar api belajarmu tetap menyala.`
      : `Belum ada aktivitas belajar hari ini. Mulai satu misi singkat berisi 5 soal untuk menyalakan streak pertamamu.`;
    return `<section class="shoro-daily-reminder tone-${tone}" data-daily-reminder data-reminder-key="${esc(reminderKey)}" role="status" aria-live="polite">
      <button type="button" class="shoro-reminder-close" data-reminder-dismiss aria-label="Tutup pengingat">×</button>
      <div class="shoro-reminder-avatar"><div class="shoro-reminder-avatar-art">${avatarSVG(statsData,avatarName)}</div><span class="shoro-reminder-mood" aria-hidden="true">${mood}</span></div>
      <div class="shoro-reminder-copy"><div class="shoro-reminder-count"><span aria-hidden="true">🔥</span><strong>${current}</strong><small>${current ? 'hari berturut-turut' : 'streak dimulai hari ini'}</small></div><span class="shoro-reminder-kicker">🌿 PENGINGAT BELAJAR HARIAN</span><h2>${esc(headline)}</h2><p>${esc(copy)}</p>
        <div class="shoro-reminder-meta"><span>${current ? `🔥 ${current} hari beruntun` : '🔥 Ayo mulai streak pertamamu'}</span><span>🎯 1 misi · 5 soal</span></div>
        <a href="#plaza" data-plaza-nav>Mulai belajar sekarang <span aria-hidden="true">→</span></a>
      </div>
    </section>`;
  }

  function renderDashboard(animate=false) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const statsData = readStats();
    const xp = Number(statsData.xp)||0, level = Math.floor(xp/100)+1, progress = xp%100;
    const score = Number(statsData.score)||0, nilai = Number(statsData.nilai)||0;
    const coins = Number(statsData.coins)||0;
    const isTeacher = profile.role === 'guru';
    const avatarName = statsData.avatarCustom?.name || statsData.avatar || 'Zaid';
    const streak = statsData.streak || {current:0, longest:0, completedToday:false};
    const dailyReminder = isTeacher ? '' : dailyReminderCard(statsData, streak, profile, avatarName);
    const roleLabel = isTeacher ? 'Guru' : 'Siswa';
    const learningMode = isTeacher ? 'Mengajar' : 'Mandiri';
    const hero = `
      <section class="portal-dash-hero portal-profile-hero">
        <div class="portal-hero-avatar-wrap"><div class="portal-hero-avatar">${avatarSVG(statsData,avatarName)}</div><span class="portal-hero-avatar-label">${esc(avatarName)}</span></div>
        <div class="portal-profile-copy"><div class="portal-eyebrow">BAGIAN 1 · SAMBUTAN · ${isTeacher?'RUANG GURU':'PETUALANGAN SISWA'}</div>
          <h1>Halo, ${esc(profile.name)}! 👋<br><span class="welcome-gold">${isTeacher?'Kelas Shorofland siap dimulai!':'Petualangan belajarmu dimulai!'}</span></h1>
          <p>${isTeacher?'Kelola sesi belajar, dampingi siswa, dan gunakan permainan sebagai media pembelajaran shorof.':'Jelajahi dunia Shorofland, temukan pola kata Arab, kumpulkan XP, dan tingkatkan levelmu.'}</p>
          <div class="portal-profile-meta"><span>👤 Peran aktif: <b>${roleLabel}</b></span><span>📚 Mode belajar: <b>${learningMode}</b></span>${profile.className?`<span>🏫 Kelas: <b>${esc(profile.className)}</b></span>`:''}</div>
          <a class="portal-primary-link" href="${isTeacher?'/arena/?present=1&launch=1#g0':'#plaza-destinations'}" ${isTeacher?'':'data-plaza-nav'}>${isTeacher?'🧑‍🏫 Masuk ke Mode Kelas':'🏠 Jelajahi Rumah Permainan'} <span>→</span></a>
          <a class="portal-secondary" href="/arena/?launch=1#avatars">☺ Avatar Studio</a>
        </div><div class="portal-hero-level"><span>LEVEL</span><strong>${level}</strong><small>${xp} XP</small></div>
      </section>`;
    const gems = Number(statsData.gems)||0, stars = Number(statsData.stars)||0;
    const stats = `<section class="portal-stats">
      <div class="portal-stat"><span>XP terkumpul</span><strong>${xp}</strong><small>Poin pengalaman</small></div>
      <div class="portal-stat"><span>Level</span><strong>${level}</strong><small>${progress}/100 XP menuju level berikutnya</small><div class="portal-level-track"><span style="width:${progress}%"></span></div></div>
      <div class="portal-stat"><span>Skor</span><strong>${score}</strong><small>Akumulasi poin jawaban benar</small></div>
      <div class="portal-stat"><span>Nilai</span><strong>${nilai}%</strong><small>${Number(statsData.totalCorrect)||0}/${Number(statsData.totalAnswered)||0} jawaban benar</small></div>
      <div class="portal-stat"><span>Koin</span><strong>🪙 ${coins}</strong><small>Untuk item Avatar Studio</small></div>
      <div class="portal-stat"><span>Permata</span><strong>💎 ${gems}</strong><small>Hadiah pencapaian khusus</small></div>
      <div class="portal-stat"><span>Bintang</span><strong>⭐ ${stars}</strong><small>Penghargaan belajar</small></div>
    </section>`;
    const streakPreview = isTeacher ? '' : `<section class="portal-streak-preview"><div class="portal-streak-flame">🔥</div><div class="portal-streak-copy"><span class="portal-eyebrow">STREAK HARIAN</span><strong>${Number(streak.current)||0} hari berturut-turut</strong><p>${streak.completedToday?'Misi hari ini sudah selesai. Api tetap menyala!':'Selesaikan minimal satu soal hari ini agar api tetap menyala.'}</p></div><a href="#streak" data-open-streak>Lihat kalender streak →</a></section>`;
    const mission = isTeacher ? `<section class="portal-mission"><span class="mission-icon">🧭</span><div><strong>Rancang alur belajar hari ini</strong><p>Pilih satu permainan untuk pembuka, latihan inti, atau penguatan materi di kelas.</p></div><a href="/arena/">Pilih permainan →</a></section>` : `<section class="portal-mission"><span class="mission-icon">🌟</span><div><strong>Misi hari ini: selesaikan satu tantangan shorof</strong><p>Setiap permainan berisi 5 soal per misi. Mulai dari permainan favoritmu dan kumpulkan XP untuk menaikkan level.</p></div><a href="#plaza-destinations" data-plaza-nav>Ke rumah permainan →</a></section>`;
    const teacherPanel = isTeacher
      ? `<section class="portal-two-col"><div class="portal-panel"><h3>🧑‍🏫 Dashboard guru</h3><p>Pantau streak, XP, nilai, akurasi per permainan, dan aktivitas siswa yang tergabung di kelasmu.</p><a class="portal-primary-link" href="#teacher-dashboard" data-teacher-dashboard>Buka dashboard kelas →</a><div class="teacher-tools"><div class="teacher-tool"><strong>📊 Analitik belajar</strong><small>Rekap harian, mingguan, dan bulanan</small></div><div class="teacher-tool"><strong>🔥 Pantau streak</strong><small>Kenali siswa yang konsisten dan yang mulai tidak aktif</small></div></div></div><div class="portal-panel portal-guide"><h3>📘 Kelola kelas</h3><p>Buat kelas dan bagikan kode bergabung kepada siswa. Hanya siswa yang terdaftar di kelasmu yang dapat kamu pantau.</p><form id="teacher-create-class" class="portal-inline-form"><input name="className" maxlength="80" placeholder="Nama kelas, mis. VII A" required><button type="submit">Buat kelas</button></form><small class="portal-muted">Akun guru harus lebih dahulu disetujui administrator Supabase.</small></div></section>`
      : `<section class="portal-two-col"><div class="portal-panel"><h3>📖 Jalur belajar yang bisa kamu pilih</h3><p>Mulai dari bentuk kata, lanjutkan ke wazan dan bina’, lalu gunakan dhamir untuk mengenali pelaku dalam kalimat.</p><div class="teacher-tools"><div class="teacher-tool"><strong>01 · Kenali shighat</strong><small>Madhi, mudhari’, amr, dan bentuk lainnya</small></div><div class="teacher-tool"><strong>02 · Temukan wazan</strong><small>Enam bab Tsulatsi Mujarrad</small></div><div class="teacher-tool"><strong>03 · Klasifikasi bina’</strong><small>Shahih dan mu’tal</small></div><div class="teacher-tool"><strong>04 · Cocokkan dhamir</strong><small>Pelaku dan kata ganti</small></div></div></div><div class="portal-panel"><h3>✨ Tips petualangan</h3><p>Jangan terburu-buru memilih jawaban. Perhatikan harakat ‘ain fi’il, posisi huruf asli, dan perubahan bentuk kata. Setiap jawaban yang dikirim membantu menjaga streak harian.</p><a class="portal-secondary" href="#plaza-destinations" data-plaza-nav>Kunjungi rumah permainan →</a></div><div class="portal-panel"><h3>🏫 Gabung kelas guru</h3><p>Minta kode kepada guru. Guru dapat melihat dan menyalinnya di Dashboard Guru → Kode kelas untuk siswa.</p><form id="student-join-class" class="portal-inline-form"><input name="joinCode" maxlength="12" placeholder="Kode kelas" required><button type="submit">Gabung kelas</button></form></div></section>`;
    const plaza = plazaSection(statsData,isTeacher,profile);
    const adventures = `<section class="portal-adventures" id="adventures"><div class="portal-section-head"><div><h2>${isTeacher?'Katalog permainan untuk kelas':'Pilihan halaman petualangan'}</h2><p>${isTeacher?'Daftar permainan yang tersedia di delapan rumah destinasi.':'Kartu ini adalah katalog bergambar. Untuk bermain, gerakkan avatar di Sāḥat al-Lughah dan datangi rumah permainan.'}</p></div><span class="plaza-section-note">🔒 Akses melalui plaza</span></div><div class="portal-game-grid">${gameCards()}</div></section>`;
    const html = `<div class="portal-dashboard">${hero}${dailyReminder}${stats}${plaza}${adventures}${streakPreview}${mission}${teacherPanel}</div>`;
    page(html, isTeacher?'teacher-home':'student-home', animate);
  }
  function buildYearCalendar(year, rows, options={}) {
    const map={}; (rows||[]).forEach(row=>{ if(row?.activity_date) map[row.activity_date]=row; });
    const today=dateKey(new Date());
    const weekdayLabels=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
    const months=[];
    for(let month=0;month<12;month++){
      const firstDow=new Date(Date.UTC(year,month,1)).getUTCDay();
      const daysInMonth=new Date(Date.UTC(year,month+1,0)).getUTCDate();
      const cells=[];
      for(let blank=0;blank<firstDow;blank++) cells.push('<span class="streak-day is-empty" aria-hidden="true"></span>');
      for(let day=1;day<=daysInMonth;day++){
        const key=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
        const row=map[key],done=!!row,isToday=key===today;
        const title=done?`${dateLabel(key,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${Number(row.question_count)||0} soal`:`${dateLabel(key,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · belum ada aktivitas`;
        const classes=`streak-day ${done?'is-done':'is-empty-day'} ${isToday?'is-today':''}`;
        cells.push(`<button type="button" class="${classes}" data-calendar-day="${key}" data-calendar-student="${esc(options.studentId||'')}" title="${esc(title)}" aria-label="${esc(title)}"><strong>${day}</strong><span>${done?'🔥':isToday?'•':''}</span></button>`);
      }
      months.push(`<section class="streak-month"><h3>${new Intl.DateTimeFormat('id-ID',{month:'long',timeZone:'Asia/Jakarta'}).format(new Date(Date.UTC(year,month,15,5)))}</h3><div class="streak-weekdays">${weekdayLabels.map(d=>`<span>${d}</span>`).join('')}</div><div class="streak-month-grid">${cells.join('')}</div></section>`);
    }
    return {html:`<div class="streak-year-grid">${months.join('')}</div>`,map};
  }
  function renderStreakPage(animate=true, year=calendarYear) {
    profile=readProfile(); if(!profile) return renderLogin(animate);
    if(profile.role==='guru') return renderTeacherDashboard(animate);
    calendarYear=Number(year)||new Date().getFullYear();
    header();
    page(`<div class="portal-streak-page"><section class="portal-panel"><p>Memuat kalender aktivitas ${calendarYear}…</p></section></div>`,'streak-page',animate);
    (async()=>{
      let stats=readStats(),rows=[];
      try {
        if(window.ShoroCloud?.isReady?.()) rows=await window.ShoroCloud.getActivityYear(calendarYear);
        else rows=(stats.streak?.activityDays||[]).filter(k=>k.startsWith(`${calendarYear}-`)).map(k=>({activity_date:k,question_count:1,correct_count:0,xp_earned:0,score_earned:0,game_ids:[]}));
      }catch(error){console.warn('[Shorofland] activity calendar:',error);}
      stats=readStats();
      const calendar=buildYearCalendar(calendarYear,rows),map=calendar.map; lastActivityMap=map;
      const streak=stats.streak||{current:0,longest:0,lastActivity:'',completedToday:false};
      const today=dateKey(new Date()),yesterday=(()=>{const [y,m,d]=today.split('-').map(Number);return new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10);})();
      const completedToday=!!map[today]||!!streak.completedToday;
      const current=Number(streak.current)||0, gap=streak.lastActivity?((window.ShoroCloud?.dayDistance?.(streak.lastActivity,today))??Infinity):Infinity;
      const mood=completedToday?([7,14,30,100,365].includes(current)?'excited':'happy'):(gap===1&&current>0?'remind':'sad');
      const message=completedToday?([7,14,30,100,365].includes(current)?`Luar biasa, ${profile.name}! Kamu mencapai pencapaian streak ${current} hari!`:`Hebat, ${profile.name}! Kamu sudah belajar ${current} hari berturut-turut!`):gap===1&&current>0?`Ayo, ${profile.name}! Selesaikan satu soal hari ini agar api ${current} harimu tetap menyala.`:`Tidak apa-apa, ${profile.name}. Mulai lagi hari ini dan nyalakan api belajarmu!`;
      const totalQuestions=rows.reduce((n,r)=>n+(Number(r.question_count)||0),0);
      const totalCorrect=rows.reduce((n,r)=>n+(Number(r.correct_count)||0),0);
      const activeDays=rows.length;
      const weekRows=rows.filter(r=>{const diff=window.ShoroCloud?.dayDistance?.(r.activity_date,today);return Number.isFinite(diff)&&diff>=0&&diff<=6;});
      const monthRows=rows.filter(r=>String(r.activity_date||'').slice(0,7)===today.slice(0,7));
      const todayQuestions=Number(map[today]?.question_count)||0;
      const weekQuestions=weekRows.reduce((n,r)=>n+(Number(r.question_count)||0),0);
      const monthQuestions=monthRows.reduce((n,r)=>n+(Number(r.question_count)||0),0);
      const earned=new Set(stats.achievements||[]);
      const badgeCards=badgeCatalog.map(b=>`<article class="streak-badge ${earned.has(b.id)?'is-earned':'is-locked'}"><span>${b.icon}</span><div><strong>${b.title}</strong><small>${b.desc}</small></div><em>${earned.has(b.id)?'Terbuka':'Belum terbuka'}</em></article>`).join('');
      const milestones=[3,7,14,30,100,365],nextGoal=milestones.find(n=>n>current&&!earned.has(`streak_${n}`));
      const progress=nextGoal?Math.min(100,Math.round(current/nextGoal*100)):100;
      const yearStats=`<section class="streak-summary-grid streak-year-stats"><div><small>STREAK SAAT INI</small><strong>🔥 ${current} hari</strong></div><div><small>REKOR TERBAIK</small><strong>🏆 ${Number(streak.longest)||0} hari</strong></div><div><small>HARI AKTIF ${calendarYear}</small><strong>📅 ${activeDays}</strong></div><div><small>SOAL SELESAI ${calendarYear}</small><strong>✏️ ${totalQuestions}</strong></div><div><small>SOAL HARI INI</small><strong>☀️ ${todayQuestions}</strong></div><div><small>SOAL 7 HARI</small><strong>🗓️ ${weekQuestions}</strong></div><div><small>SOAL BULAN INI</small><strong>🌙 ${monthQuestions}</strong></div><div><small>HARI AKTIF 7 HARI</small><strong>${weekRows.length}</strong></div><div><small>HARI AKTIF BULAN INI</small><strong>${monthRows.length}</strong></div></section>`;
      const html=`<div class="portal-streak-page">
        <a href="/" class="portal-secondary streak-back">← Kembali ke beranda</a>
        <section class="streak-hero streak-hero-personal"><div class="streak-mascot mood-${mood}">${avatarSVG(stats,stats.avatarCustom?.name||stats.avatar||profile.name,{mood:mood==='sad'?'bad':mood==='remind'?'concerned':mood==='excited'?'excited':'idle'})}</div><div class="streak-hero-copy"><div class="portal-eyebrow">KEBIASAAN BELAJAR HARIAN</div><h1>🔥 ${current} hari streak</h1><p>${esc(message)}</p><small>${completedToday?'✓ Misi hari ini sudah selesai. Api aman sampai besok.':gap===1?'Satu soal hari ini cukup untuk menjaga streak.':'Selesaikan satu soal hari ini untuk memulai streak baru.'}</small></div><div class="streak-best"><small>REKOR TERBAIK</small><strong>${Number(streak.longest)||0} hari</strong></div></section>
        ${yearStats}
        <section class="portal-panel streak-calendar-panel"><div class="streak-section-head"><div><h2>Kalender aktivitas tahunan</h2><p>Setiap api menandakan minimal satu soal selesai pada tanggal tersebut.</p></div><div class="streak-year-control"><button type="button" data-calendar-prev aria-label="Tahun sebelumnya">‹</button><strong>${calendarYear}</strong><button type="button" data-calendar-next aria-label="Tahun berikutnya">›</button></div></div><div class="streak-calendar-legend"><span><i class="is-done"></i> Ada aktivitas</span><span><i class="is-empty-day"></i> Belum belajar</span><span>• Hari ini</span></div>${calendar.html}<div class="streak-day-detail" id="streak-day-detail">Pilih tanggal pada kalender untuk melihat permainan dan jumlah soal.</div></section>
        <section class="portal-panel streak-next-panel"><div><h2>🎯 Target berikutnya</h2><p>${nextGoal?`Capai streak ${nextGoal} hari untuk membuka penghargaan berikutnya.`:'Semua target streak utama sudah kamu capai. Pertahankan kebiasaan hebatmu!'}</p><div class="streak-progress-track"><span style="width:${progress}%"></span></div><small>${nextGoal?`${current} dari ${nextGoal} hari`:'Target lengkap'}</small></div><a class="portal-primary-link" href="#plaza-destinations" data-plaza-nav>Ke rumah permainan hari ini →</a></section>
        <section class="portal-panel"><div class="streak-section-head"><div><h2>🏅 Koleksi penghargaan</h2><p>Pencapaian streak 7, 14, 30, 100, dan 365 hari tersimpan pada akunmu.</p></div><span class="streak-earned-count">${earned.size}/${badgeCatalog.length} terbuka</span></div><div class="streak-badge-grid">${badgeCards}</div></section>
        <section class="portal-reward-note"><strong>🎁 Hadiah misi harian</strong><p>Soal pertama setiap hari memberi +5 koin dan +1 bintang. Pencapaian streak membuka bonus koin, bintang, dan permata.</p></section>
      </div>`;
      page(html,'streak-page',false);
    })();
  }
  let lastTeacherFilters={};
  let teacherStudentNames={};
  function gameLabel(id){return ({shighat_match:'Shighat Match',shighat_express:'Shighat Express',wazan_puzzle:'Wazan Puzzle',tebak_bina:'Tebak Bina’',word_builder:'Word Builder',wazan_explorer:'Wazan Explorer',dhamir_match:'Dhamir Match',arabic_movie_maker:'Arabic Movie Maker',general_practice:'Latihan Umum',legacy_import:'Riwayat sebelum sinkronisasi'})[id]||String(id||'Permainan');}
  function renderTeacherDashboard(animate=true,filters=lastTeacherFilters){
    profile=readProfile(); if(!profile) return renderLogin(animate); if(profile.role!=='guru') return renderDashboard(animate);
    lastTeacherFilters={...filters}; header();
    page(`<div class="portal-action-page"><section class="portal-panel"><p>Memuat dashboard kelas dari Supabase…</p></section></div>`,'teacher-dashboard',animate);
    (async()=>{
      if(!window.ShoroCloud?.isReady?.()){
        page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">RUANG GURU</span><h1>📊 Dashboard Guru</h1><p>Hubungkan Supabase untuk memuat daftar siswa, streak, nilai, dan riwayat aktivitas lintas perangkat. Setelah aktif, bagian “Kode kelas untuk siswa” akan muncul di bagian atas dashboard ini.</p></section><section class="portal-panel"><strong>Supabase belum aktif.</strong><p>Isi URL proyek dan anon key pada <code>supabase-config.js</code>, jalankan migrasi SQL, lalu masuk kembali dengan akun guru yang telah disetujui administrator. Kode kelas dibuat otomatis oleh Supabase setelah guru membuat kelas.</p></section><a class="portal-secondary" href="/">← Kembali</a></div>`,'teacher-dashboard',false);return;
      }
      let data;
      try{data=await window.ShoroCloud.getTeacherDashboard(filters);}catch(error){page(`<div class="portal-action-page"><section class="portal-panel"><h2>Dashboard belum dapat dimuat</h2><p>${esc(error.message||'Periksa koneksi dan hak akses guru.')}</p><a class="portal-secondary" href="/">Kembali ke beranda</a></section></div>`,'teacher-dashboard',false);return;}
      const classes=data.classes||[],students=data.students||[],activities=data.activities||[],gameStats=data.student_game_stats||[];
      teacherStudentNames={}; students.forEach(s=>teacherStudentNames[s.id]=s.name);
      const today=dateKey(new Date()),activeToday=students.filter(s=>s.last_activity_date===today).length,inactive=students.length-activeToday;
      const totalXP=students.reduce((n,s)=>n+(Number(s.xp)||0),0),avgAccuracy=students.length?Math.round(students.reduce((n,s)=>n+(Number(s.accuracy)||0),0)/students.length):0;
      const daily={}; activities.forEach(a=>{const k=String(a.activity_date||'').slice(0,10);if(k)daily[k]=(daily[k]||0)+1;});
      const chartDays=[]; for(let i=13;i>=0;i--){const [y,m,d]=today.split('-').map(Number);const key=new Date(Date.UTC(y,m-1,d-i)).toISOString().slice(0,10);chartDays.push({key,count:daily[key]||0,label:key.slice(8,10)});}
      const weekStart=key=>{const [y,m,d]=key.split('-').map(Number),dt=new Date(Date.UTC(y,m-1,d));dt.setUTCDate(dt.getUTCDate()-((dt.getUTCDay()+6)%7));return dt.toISOString().slice(0,10);};
      const currentWeek=weekStart(today),chartWeeks=[];for(let i=7;i>=0;i--){const dt=new Date(Date.parse(currentWeek+'T00:00:00Z')-i*7*86400000),key=dt.toISOString().slice(0,10);chartWeeks.push({key,count:activities.filter(a=>weekStart(String(a.activity_date||'').slice(0,10))===key).length,label:'M'+(8-i)});}
      const chartMonths=[];for(let i=11;i>=0;i--){const [y,m]=today.split('-').map(Number),dt=new Date(Date.UTC(y,m-1-i,1)),key=dt.toISOString().slice(0,7);chartMonths.push({key,count:activities.filter(a=>String(a.activity_date||'').slice(0,7)===key).length,label:new Intl.DateTimeFormat('id-ID',{month:'short',timeZone:'Asia/Jakarta'}).format(dt)});}
      const makeChart=items=>{const max=Math.max(1,...items.map(x=>x.count));return `<div class="teacher-chart">${items.map(x=>`<div class="teacher-chart-col" title="${esc(x.key)}: ${x.count} aktivitas"><span style="height:${Math.max(4,Math.round(x.count/max*100))}%"></span><small>${esc(x.label)}</small></div>`).join('')}</div>`;};
      const dailyChart=makeChart(chartDays),weeklyChart=makeChart(chartWeeks),monthlyChart=makeChart(chartMonths);
      const classOptions=classes.map(c=>`<option value="${c.id}" ${filters.classId===c.id?'selected':''}>${esc(c.name)}</option>`).join('');
      const gameOptions=[['shighat_match','Shighat Match'],['shighat_express','Shighat Express'],['wazan_puzzle','Wazan Puzzle'],['tebak_bina','Tebak Bina’'],['word_builder','Word Builder'],['wazan_explorer','Wazan Explorer'],['dhamir_match','Dhamir Match'],['arabic_movie_maker','Arabic Movie Maker']].map(([id,name])=>`<option value="${id}" ${filters.gameId===id?'selected':''}>${name}</option>`).join('');
      const studentRows=students.map(s=>`<tr><td><strong>${esc(s.name)}</strong><small>${esc(s.email||'')}</small></td><td>${esc(s.class_name||'')}</td><td>${Number(s.current_streak)||0} 🔥 <small>rekor ${Number(s.longest_streak)||0}</small></td><td>${Number(s.xp)||0} XP · Lv ${Number(s.level)||1}</td><td>${Number(s.score)||0}</td><td>${Number(s.accuracy)||0}% <small>${Number(s.total_correct)||0}/${Number(s.total_answered)||0}</small></td><td>${esc(formatDateTime(s.last_login_at))}</td><td>${esc(s.last_activity_date?dateLabel(s.last_activity_date,{day:'numeric',month:'short',year:'numeric'}):'Belum ada')}</td><td><button type="button" class="portal-mini-button" data-student-calendar="${s.id}">Kalender</button></td></tr>`).join('');
      const gameRows=gameStats.map(g=>`<tr><td>${esc(g.student_name||teacherStudentNames[g.student_id]||'Siswa')}</td><td>${esc(gameLabel(g.game_id))}</td><td>${Number(g.total_answered)||0}</td><td>${Number(g.total_correct)||0}</td><td>${Number(g.accuracy)||0}%</td></tr>`).join('');
      const activityRows=activities.slice(0,60).map(a=>`<tr><td>${esc(a.student_name||'Siswa')}</td><td>${esc(gameLabel(a.game_id))}</td><td><span class="teacher-result ${a.is_correct?'is-correct':'is-wrong'}">${a.is_correct?'Benar':'Perlu latihan'}</span></td><td>${Number(a.points)||0}</td><td>${esc(formatDateTime(a.created_at))}</td></tr>`).join('');
      const classCodeCards=classes.map(c=>`<article class="teacher-join-code-card"><div><small>KODE BERGABUNG SISWA</small><strong>${esc(c.join_code||'Belum tersedia')}</strong><span>${esc(c.name)}</span></div>${c.join_code?`<button type="button" data-copy-code="${esc(c.join_code)}">Salin kode</button>`:''}</article>`).join('');
      const joinCodePanel=`<section class="portal-panel teacher-join-code-panel"><div class="portal-section-head"><div><h2>🔑 Kode kelas untuk siswa</h2><p>Bagikan kode ini kepada siswa agar mereka dapat bergabung ke kelas yang benar.</p></div><span class="streak-earned-count">${classes.length} kelas</span></div><div class="teacher-join-code-grid">${classCodeCards||'<div class="teacher-join-code-empty"><strong>Belum ada kelas.</strong><p>Buat kelas terlebih dahulu. Kode bergabung akan dibuat otomatis dan tampil di sini.</p></div>'}</div><div class="teacher-code-instructions"><strong>Cara membagikan kode</strong><ol><li>Buat kelas menggunakan nama kelas di bawah.</li><li>Salin kode yang muncul pada kartu kelas.</li><li>Kirim kode tersebut kepada siswa untuk diisikan pada bagian “Gabung kelas guru”.</li></ol></div><form id="teacher-create-class" class="portal-inline-form teacher-create-class-form"><input name="className" maxlength="80" placeholder="Nama kelas baru, mis. VII A" required><button type="submit">＋ Buat kelas & kode</button></form></section>`;
      const html=`<div class="portal-action-page teacher-dashboard-page">
        <a href="/" class="portal-secondary">← Kembali ke beranda</a>
        <section class="portal-action-hero"><span class="portal-eyebrow">RUANG GURU · ANALITIK KELAS</span><h1>📊 Dashboard Guru</h1><p>Pantau kebiasaan belajar dan perkembangan siswa yang terdaftar pada kelas yang kamu kelola.</p></section>
        ${joinCodePanel}
        <section class="portal-stats teacher-metric-grid"><div class="portal-stat"><span>Siswa terdaftar</span><strong>${students.length}</strong><small>Anggota kelas yang dikelola</small></div><div class="portal-stat"><span>Aktif hari ini</span><strong>${activeToday}</strong><small>${inactive} belum aktif hari ini</small></div><div class="portal-stat"><span>Total XP kelas</span><strong>${totalXP}</strong><small>Akumulasi XP siswa</small></div><div class="portal-stat"><span>Rata-rata akurasi</span><strong>${avgAccuracy}%</strong><small>Jawaban benar seluruh siswa</small></div></section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>Filter laporan</h2><p>Pilih kelas, nama siswa, permainan, dan periode.</p></div></div><form id="teacher-filter-form" class="teacher-filter-form"><label>Kelas<select name="classId"><option value="">Semua kelas</option>${classOptions}</select></label><label>Nama siswa<input name="search" value="${esc(filters.search||'')}" placeholder="Cari nama atau email"></label><label>Permainan<select name="gameId"><option value="">Semua permainan</option>${gameOptions}</select></label><label>Dari tanggal<input type="date" name="from" value="${esc(filters.from||'')}"></label><label>Sampai tanggal<input type="date" name="to" value="${esc(filters.to||'')}"></label><button type="submit">Terapkan filter</button></form></section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>📈 Perkembangan harian</h2><p>Jumlah soal per hari dalam 14 hari terakhir.</p></div></div>${dailyChart}</section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>🗓️ Perkembangan mingguan</h2><p>Jumlah soal per minggu dalam 8 minggu terakhir.</p></div></div>${weeklyChart}</section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>📅 Perkembangan bulanan</h2><p>Jumlah soal per bulan dalam 12 bulan terakhir.</p></div></div>${monthlyChart}</section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>👩‍🎓 Daftar perkembangan siswa</h2><p>Login terakhir, streak, XP, level, skor, dan akurasi.</p></div><span class="streak-earned-count">${students.length} siswa</span></div><div class="portal-table-wrap"><table class="teacher-data-table"><thead><tr><th>Siswa</th><th>Kelas</th><th>Streak</th><th>XP / Level</th><th>Skor</th><th>Akurasi</th><th>Login terakhir</th><th>Aktivitas terakhir</th><th>Kalender</th></tr></thead><tbody>${studentRows||'<tr><td colspan="9">Belum ada siswa pada kelas ini. Buat kelas dan bagikan kode bergabung.</td></tr>'}</tbody></table></div></section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>🎮 Nilai per permainan</h2><p>Akurasi dihitung dari jawaban siswa pada setiap permainan dalam periode filter.</p></div></div><div class="portal-table-wrap"><table class="teacher-data-table"><thead><tr><th>Siswa</th><th>Permainan</th><th>Soal</th><th>Benar</th><th>Akurasi</th></tr></thead><tbody>${gameRows||'<tr><td colspan="5">Belum ada data permainan pada filter ini.</td></tr>'}</tbody></table></div></section>
        <section class="portal-panel"><div class="portal-section-head"><div><h2>🕘 Riwayat aktivitas terbaru</h2><p>Catatan pengiriman jawaban dan hasil permainan.</p></div></div><div class="portal-table-wrap"><table class="teacher-data-table"><thead><tr><th>Siswa</th><th>Permainan</th><th>Hasil</th><th>Skor</th><th>Waktu</th></tr></thead><tbody>${activityRows||'<tr><td colspan="5">Belum ada aktivitas.</td></tr>'}</tbody></table></div></section>
        <section class="portal-panel"><h2>🏫 Kelas yang dikelola</h2><div class="teacher-class-list">${classes.map(c=>`<div class="teacher-class-chip"><strong>${esc(c.name)}</strong><span>${esc(c.join_code||'Kode belum tersedia')}</span></div>`).join('')||'<p>Belum ada kelas yang dikelola.</p>'}</div></section>
      </div>`;
      page(html,'teacher-dashboard',false);
    })();
  }
  async function renderTeacherStudentCalendar(studentId,year=new Date().getFullYear()){
    if(!profile||profile.role!=='guru') return renderLogin(true);
    const studentName=teacherStudentNames[studentId]||'Siswa';
    page(`<div class="portal-action-page"><section class="portal-panel"><p>Memuat kalender ${esc(studentName)}…</p></section></div>`,'teacher-student-calendar',true);
    try{
      const rows=await window.ShoroCloud.getStudentActivityYear(studentId,year),calendar=buildYearCalendar(year,rows,{studentId});
      lastActivityMap=calendar.map;
      const activeDays=rows.length,questions=rows.reduce((n,r)=>n+(Number(r.question_count)||0),0),correct=rows.reduce((n,r)=>n+(Number(r.correct_count)||0),0);
      page(`<div class="portal-action-page"><a href="#teacher-dashboard" class="portal-secondary" data-teacher-dashboard>← Kembali ke dashboard guru</a><section class="portal-action-hero"><span class="portal-eyebrow">KALENDER AKTIVITAS SISWA</span><h1>${esc(studentName)}</h1><p>Rekap belajar tahunan ${year}.</p></section><section class="streak-summary-grid"><div><small>HARI AKTIF</small><strong>${activeDays}</strong></div><div><small>SOAL SELESAI</small><strong>${questions}</strong></div><div><small>JAWABAN BENAR</small><strong>${correct}</strong></div><div><small>AKURASI</small><strong>${questions?Math.round(correct/questions*100):0}%</strong></div></section><section class="portal-panel"><div class="streak-section-head"><div><h2>Kalender tahunan</h2><p>Setiap api menunjukkan hari siswa menyelesaikan soal.</p></div><div class="streak-year-control"><button type="button" data-teacher-year-prev data-student-id="${studentId}" data-year="${year}">‹</button><strong>${year}</strong><button type="button" data-teacher-year-next data-student-id="${studentId}" data-year="${year}">›</button></div></div>${calendar.html}<div class="streak-day-detail" id="streak-day-detail">Pilih tanggal untuk melihat detail aktivitas siswa.</div></section></div>`,'teacher-student-calendar',false);
    }catch(error){page(`<div class="portal-action-page"><section class="portal-panel"><h2>Kalender tidak dapat dimuat</h2><p>${esc(error.message||'Akses kalender siswa ditolak.')}</p><a href="#teacher-dashboard" data-teacher-dashboard>Kembali</a></section></div>`,'teacher-student-calendar',false);}
  }

  function renderLeaderboardPage(animate=true) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const stats = readStats();
    const entries = (profile.role==='siswa' && window.ShoroCloud?.isReady?.()) ? [{name:profile.name,className:profile.className,xp:stats.xp,score:stats.score,level:stats.level}] : (window.ShoroStudentStore?.leaderboard ? window.ShoroStudentStore.leaderboard(profile.className) : [{name:profile.name,className:profile.className,xp:stats.xp,score:stats.score,level:stats.level}]);
    const list = entries.length ? entries.map((entry,index)=>`<div class="portal-rank-row"><span class="portal-rank-medal">${index===0?'🥇':index===1?'🥈':index===2?'🥉':index+1}</span><div><strong>${esc(entry.name||'Siswa')}</strong><small>${esc(entry.className||'Kelas belum diatur')} · Level ${Math.floor((Number(entry.xp)||0)/100)+1}</small></div><b>${Number(entry.xp)||0} XP</b></div>`).join('') : '<p>Belum ada catatan siswa pada perangkat ini.</p>';
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">RUANG PRESTASI</span><h1>🏆 Peringkat Belajar</h1><p>${window.ShoroCloud?.isReady?.()&&profile.role==='siswa'?'Halaman siswa hanya menampilkan progres akunmu sendiri. Data siswa lain tidak dibuka pada akun siswa.':'Peringkat ini merupakan ringkasan profil pada browser/perangkat ini.'}</p></section><section class="portal-panel"><div class="portal-section-head"><div><h2>${window.ShoroCloud?.isReady?.()&&profile.role==='siswa'?'Ringkasan pribadimu':'Peringkat lokal'}</h2><p>${profile.className?'Kelas '+esc(profile.className):'Semua kelas pada perangkat ini'}</p></div><a class="portal-secondary" href="${profile.role==='guru'?'/arena/':'#plaza-destinations'}" ${profile.role==='guru'?'':'data-plaza-nav'}>${profile.role==='guru'?'Buka mode kelas':'Ke rumah permainan'} →</a></div><div class="portal-rank-list">${list}</div></section><a class="portal-secondary" href="/">← Kembali ke beranda</a></div>`, 'leaderboard-page', animate);
  }
  const localMessages = [
    {name:'Guru Ahmad',icon:'🧑‍🏫',text:'Assalamu’alaikum! Sudah siap belajar shorof hari ini?'},
    {name:'Maryam',icon:'🧕',text:'Ayo selesaikan satu tantangan bersama!'},
    {name:'Bilal',icon:'🧢',text:'Jangan lupa kumpulkan XP dan jaga streak-mu.'}
  ];
  function renderMessagesPage(animate=true) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const rows = localMessages.map(m=>`<div class="portal-message"><span>${m.icon}</span><div><b>${esc(m.name)}</b><p>${esc(m.text)}</p></div></div>`).join('');
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">RUANG PESAN</span><h1>💬 Pesan & Sapaan</h1><p>Ruang percakapan latihan dengan karakter pendamping (NPC). Pesan tidak dikirim ke siswa lain atau ke internet.</p></section><section class="portal-panel"><div class="portal-message-list" id="portal-message-list">${rows}</div><form class="portal-message-compose" id="portal-message-form"><input id="portal-message-input" maxlength="180" placeholder="Tulis sapaan untuk karakter pendamping…" aria-label="Tulis pesan"><button type="submit">Kirim</button></form></section><a class="portal-secondary" href="/">← Kembali ke beranda</a></div>`, 'messages-page', animate);
  }
  async function renderSettingsPage(animate=true) {
    profile=readProfile(); if(!profile) return renderLogin(animate); header();
    const music=window.ShoroAudio?.isMusicEnabled?.()??true;
    let prefs={email_activity:true,email_reminder:true,push_enabled:false,teacher_digest:true};
    let prefsError='';
    if(window.ShoroCloud?.isReady?.()){try{prefs=await window.ShoroCloud.getNotificationPreferences();}catch(error){prefsError=error.message||'Pengaturan notifikasi belum dapat dibaca.';}}
    const cloudNote=window.ShoroCloud?.isReady?.()?'Pengaturan disimpan pada akun Supabase.':'Notifikasi cloud belum aktif. Konfigurasikan Supabase dan layanan email/push terlebih dahulu.';
    const pushPermission=('Notification' in window)?Notification.permission:'tidak didukung';
    const preference=(key,label,desc)=>`<label class="portal-notif-option"><span><strong>${label}</strong><small>${desc}</small></span><input type="checkbox" data-notif-pref="${key}" ${prefs[key]?'checked':''} ${window.ShoroCloud?.isReady?.()?'':'disabled'}></label>`;
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">PENGATURAN AKUN</span><h1>⚙️ Pengaturan</h1><p>Atur pengingat belajar dan notifikasi untuk akun Shorofland.</p></section>
      <section class="portal-panel"><div class="portal-setting-row"><div><strong>Musik latar</strong><small>Musik beranda dan gameplay. Efek jawaban tetap terpisah.</small></div><button type="button" class="portal-toggle" data-setting-music aria-pressed="${music}">${music?'Musik ON':'Musik OFF'}</button></div>
      <div class="portal-setting-row"><div><strong>Profil aktif</strong><small>${esc(profile.name)} · ${profile.role==='guru'?'Guru':'Siswa'} · ${esc(profile.email||'')}</small></div><span>✓ Aktif</span></div>
      <div class="portal-setting-row"><div><strong>Avatar Studio</strong><small>Ganti karakter, kostum, dan simpan outfit.</small></div><a class="portal-action-button" href="/arena/?launch=1#avatars">Buka Avatar Studio →</a></div></section>
      <section class="portal-panel"><div class="portal-section-head"><div><h2>🔔 Notifikasi aktivitas</h2><p>${esc(cloudNote)}</p></div></div>${prefsError?`<p class="portal-error">${esc(prefsError)}</p>`:''}
        <div class="portal-notification-settings">${profile.role==='siswa'?preference('email_activity','Email aktivitas belajar','Kirim ringkasan setelah soal pertama selesai pada hari tersebut.')+preference('email_reminder','Pengingat harian','Ingatkan melalui email jika belum ada aktivitas belajar hari ini.'):preference('teacher_digest','Laporan harian guru','Kirim rekap kelas dan daftar siswa yang belum aktif.')}${preference('push_enabled','Web Push pada perangkat ini',`Izin browser: ${pushPermission}. Notifikasi tampil di HP/desktop yang mengizinkan.`)}</div>
        <p class="portal-muted">Di iPhone/iPad, Web Push umumnya memerlukan Shorofland ditambahkan ke Layar Utama. Browser harus mendukung notifikasi dan situs dibuka melalui HTTPS.</p>
      </section>
      <section class="portal-panel"><div class="portal-setting-row"><div><strong>Keluar akun</strong><small>Sesi Supabase ditutup. Progres cloud tetap tersimpan pada akunmu.</small></div><button type="button" class="portal-action-button" data-portal-action="logout">Keluar</button></div></section>
      <a class="portal-secondary" href="/">← Kembali ke beranda</a></div>`, 'settings-page', animate);
  }

  async function logout() {
    try { if(window.ShoroCloud?.isReady?.()) await window.ShoroCloud.signOut(); } catch(error) { console.warn('[Shorofland] logout:',error); }
    try { localStorage.removeItem(KEY); } catch (_) {}
    profile = null; window.SHOROF_PROFILE=null;
    renderLogin(true);
  }
  document.addEventListener('click', (event) => {
    const dismissReminder = event.target.closest('[data-reminder-dismiss]');
    if (dismissReminder) {
      const card = dismissReminder.closest('[data-daily-reminder]');
      try { if (card?.dataset.reminderKey) localStorage.setItem(card.dataset.reminderKey, '1'); } catch (_) {}
      card?.remove();
      return;
    }
    const portalAction = event.target.closest('[data-portal-action]');
    if (portalAction) {
      const action = portalAction.dataset.portalAction;
      if (action === 'mission') { event.preventDefault(); renderStreakPage(true); return; }
      if (action === 'teacher-dashboard') { event.preventDefault(); renderTeacherDashboard(true); return; }
      if (action === 'rank') { event.preventDefault(); renderLeaderboardPage(true); return; }
      if (action === 'messages') { event.preventDefault(); renderMessagesPage(true); return; }
      if (action === 'settings') { event.preventDefault(); renderSettingsPage(true); return; }
      if (action === 'inventory') { event.preventDefault(); if(window.ShoroBookTurn?.navigate) window.ShoroBookTurn.navigate('/arena/?launch=1#avatars'); else location.href='/arena/?launch=1#avatars'; return; }
      if (action === 'logout') { event.preventDefault(); logout(); return; }
    }
    const teacherDashboardLink=event.target.closest('[data-teacher-dashboard]');
    if(teacherDashboardLink){event.preventDefault();renderTeacherDashboard(true);return;}
    const studentCalendar=event.target.closest('[data-student-calendar]');
    if(studentCalendar){event.preventDefault();renderTeacherStudentCalendar(studentCalendar.dataset.studentCalendar);return;}
    const calendarPrev=event.target.closest('[data-calendar-prev]');
    if(calendarPrev){event.preventDefault();renderStreakPage(true,calendarYear-1);return;}
    const calendarNext=event.target.closest('[data-calendar-next]');
    if(calendarNext){event.preventDefault();renderStreakPage(true,calendarYear+1);return;}
    const calendarDay=event.target.closest('[data-calendar-day]');
    if(calendarDay){
      event.preventDefault();const key=calendarDay.dataset.calendarDay,row=lastActivityMap[key],detail=$('#streak-day-detail');
      if(detail){detail.textContent=row?`${dateLabel(key,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}: ${Number(row.question_count)||0} soal, ${Number(row.correct_count)||0} jawaban benar, ${Number(row.xp_earned)||0} XP. Permainan: ${(row.game_ids||[]).map(gameLabel).join(', ')||'Latihan shorof'}.`:`${dateLabel(key,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}: belum ada aktivitas belajar.`;}
      document.querySelectorAll('[data-calendar-day]').forEach(b=>b.classList.toggle('is-selected',b===calendarDay));return;
    }
    const copyCode=event.target.closest('[data-copy-code]');
    if(copyCode){event.preventDefault();const code=copyCode.dataset.copyCode;if(navigator.clipboard?.writeText){navigator.clipboard.writeText(code).then(()=>{copyCode.textContent='Tersalin ✓';}).catch(()=>window.prompt('Salin kode kelas:',code));}else window.prompt('Salin kode kelas:',code);return;}
    const teacherYearPrev=event.target.closest('[data-teacher-year-prev]');
    if(teacherYearPrev){event.preventDefault();renderTeacherStudentCalendar(teacherYearPrev.dataset.studentId,Number(teacherYearPrev.dataset.year)-1);return;}
    const teacherYearNext=event.target.closest('[data-teacher-year-next]');
    if(teacherYearNext){event.preventDefault();renderTeacherStudentCalendar(teacherYearNext.dataset.studentId,Number(teacherYearNext.dataset.year)+1);return;}
    const streakLink = event.target.closest('[data-portal-streak], [data-open-streak]');
    if (streakLink) { event.preventDefault(); renderStreakPage(true); return; }
    const arenaNav = event.target.closest('[data-arena-nav]');
    if (arenaNav) {
      event.preventDefault();
      if (profile?.role==='guru') { location.href='/arena/?present=1&launch=1#g0'; return; }
      if (!document.getElementById('plaza')) renderDashboard(true);
      setTimeout(()=>document.getElementById('plaza-destinations')?.scrollIntoView({behavior:'smooth',block:'center'}),80);
      return;
    }
    const plazaLink = event.target.closest('[data-plaza-nav]');
    if (plazaLink) {
      event.preventDefault();
      if (!document.getElementById('plaza')) renderDashboard(true);
      setTimeout(()=>document.getElementById('plaza-destinations')?.scrollIntoView({behavior:'smooth',block:'center'}),80);
      return;
    }
  });
  document.addEventListener('submit', async event => {
    const form=event.target;
    if(form.id==='teacher-filter-form'){
      event.preventDefault();const fd=new FormData(form);renderTeacherDashboard(true,{classId:String(fd.get('classId')||''),search:String(fd.get('search')||''),gameId:String(fd.get('gameId')||''),from:String(fd.get('from')||''),to:String(fd.get('to')||'')});return;
    }
    if(form.id==='teacher-create-class'){
      event.preventDefault();const input=form.querySelector('[name="className"]'),name=String(input?.value||'').trim();if(!name)return;
      try{const result=await window.ShoroCloud.createClass(name);window.alert(`Kelas ${result.name} berhasil dibuat.\nKode bergabung siswa: ${result.join_code}\nKode juga ditampilkan di bagian atas Dashboard Guru.`);renderTeacherDashboard(true,lastTeacherFilters);}catch(error){window.alert(error.message||'Kelas belum dapat dibuat.');}return;
    }
    if(form.id==='student-join-class'){
      event.preventDefault();const code=String(new FormData(form).get('joinCode')||'').trim();if(!code)return;
      try{const joined=await window.ShoroCloud.joinClass(code);profile={...profile,className:joined.class_name||profile.className};window.SHOROF_PROFILE=profile;localStorage.setItem(KEY,JSON.stringify(profile));window.alert(`Berhasil bergabung ke kelas ${joined.class_name}.`);renderDashboard(true);}catch(error){window.alert(error.message||'Kode kelas tidak dapat digunakan.');}return;
    }
    if(form.id!=='portal-message-form')return;
    event.preventDefault();
    const input=document.getElementById('portal-message-input'),value=String(input?.value||'').trim();if(!value)return;
    const list=document.getElementById('portal-message-list');
    if(list){
      const item=document.createElement('div');item.className='portal-message';const icon=document.createElement('span');icon.textContent='🙂';
      const body=document.createElement('div'),name=document.createElement('b');name.textContent=profile?.name||'Pemain';const msg=document.createElement('p');msg.textContent=value;body.append(name,msg);item.append(icon,body);list.append(item);list.scrollTop=list.scrollHeight;
      const reply=document.createElement('div');reply.className='portal-message';const replyIcon=document.createElement('span');replyIcon.textContent='🧑‍🏫';
      const replyBody=document.createElement('div'),replyName=document.createElement('b');replyName.textContent='Guru Ahmad · NPC';const replyText=document.createElement('p');replyText.textContent='Terima kasih sudah menyapa! Yuk lanjutkan petualangan belajarmu.';replyBody.append(replyName,replyText);reply.append(replyIcon,replyBody);list.append(reply);list.scrollTop=list.scrollHeight;
    }
    input.value='';
  });
  document.addEventListener('change', async event => {
    const input=event.target.closest('[data-notif-pref]');if(!input)return;
    const key=input.dataset.notifPref,enabled=!!input.checked;
    input.disabled=true;
    try{
      if(key==='push_enabled'){
        if(enabled) await window.ShoroCloud.enablePush(); else await window.ShoroCloud.disablePush();
      }else await window.ShoroCloud.saveNotificationPreferences({[key]:enabled});
      const note=document.createElement('p');note.className='portal-inline-success';note.textContent='Pengaturan notifikasi berhasil disimpan.';input.closest('.portal-panel')?.append(note);setTimeout(()=>note.remove(),2600);
    }catch(error){input.checked=!enabled;window.alert(error.message||'Pengaturan notifikasi gagal disimpan.');}
    finally{input.disabled=false;}
  });
  document.addEventListener('click', event => {
    const musicButton = event.target.closest('[data-setting-music]');
    if (musicButton) {
      const enabled = window.ShoroAudio?.toggleMusic?.() ?? false;
      musicButton.setAttribute('aria-pressed', String(enabled)); musicButton.textContent=enabled?'Musik ON':'Musik OFF';
    }
  });

  const guide = $('[data-portal-guide]');
  if (guide) guide.addEventListener('click', (e) => {
    e.preventDefault();
    if (!profile) { renderLogin(true); return; }
    const target = document.querySelector('.portal-guide') || document.querySelector('.portal-panel');
    if (target) { target.scrollIntoView({behavior:'smooth',block:'center'}); target.style.outline='3px solid rgba(207,169,97,.45)'; setTimeout(()=>target.style.outline='',1400); }
  });
  const next = safeNext();
  if (profile && next) { location.replace(next); return; }
  const bootNext = profile ? safeNext() : null;
  if(bootNext&&window.ShoroBookTurn) window.ShoroBookTurn.navigate(bootNext);
  else if (profile && new URLSearchParams(location.search).get('streak') === '1') renderStreakPage(false);
  else if(profile && profile.role==='guru' && new URLSearchParams(location.search).get('teacher')==='1') renderTeacherDashboard(false);
  else if (profile) renderDashboard(false); else renderLogin(false);
})();
