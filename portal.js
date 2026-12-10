(() => {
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
  let profile = readProfile();
  const games = [
    {icon:'🎣',name:'Shighat Match',desc:'Pilih Shighat Fishing atau susun tashrif melalui Shighat Express.',href:'/arena/?launch=1#g0',tag:'Shighat'},
    {icon:'🚂',name:'Shighat Express',desc:'Masuki perjalanan kereta tashrif: tiga stasiun, tiga gerbong, enam shighat.',href:'/arena/?launch=1&portalExpress=1#sh1',tag:'Kereta tashrif'},
    {icon:'⚖️',name:'Wazan Puzzle',desc:'Susun huruf Fa’, ‘Ain, dan Lam Fi’il dalam tantangan singkat.',href:'/arena/?launch=1#g1',tag:'Akar kata'},
    {icon:'🔎',name:'Tebak Bina’',desc:'Latihan Mudha’af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif.',href:'/arena/?launch=1#g2',tag:'Klasifikasi'},
    {icon:'🌻',name:'Word Builder',desc:'Rawat kebun kata dan pelajari enam bab Tsulatsi Mujarrad.',href:'/arena/?launch=1#g3',tag:'Kebun'},
    {icon:'🌿',name:'Wazan Explorer: Jungle Adventure',desc:'Jelajahi enam zona bab wazan, lempar dadu, dan selesaikan 10 tantangan.',href:'/arena/?launch=1#g4',tag:'Petualangan'},
    {icon:'👥',name:'Dhamir Match',desc:'Cocokkan dhamir dengan ilustrasi pelaku dalam lima soal.',href:'/arena/?launch=1#g6',tag:'Dhamir'},
    {icon:'🎬',name:'Arabic Movie Maker',desc:'Susun kalimat Arab untuk menghidupkan adegan cerita.',href:'/arena/?launch=1#movie-maker',tag:'Cerita'},
  ];
  const badgeCatalog = [
    {id:'first_mission',icon:'🌱',title:'Langkah Pertama',desc:'Menyelesaikan soal pertamamu.'},
    {id:'streak_3',icon:'🔥',title:'Api Mulai Menyala',desc:'Streak 3 hari berturut-turut.'},
    {id:'streak_7',icon:'🏅',title:'Pekan Konsisten',desc:'Streak 7 hari berturut-turut.'},
    {id:'streak_14',icon:'🌟',title:'Dua Pekan Hebat',desc:'Streak 14 hari berturut-turut.'},
    {id:'streak_30',icon:'🏆',title:'Legenda Shorof',desc:'Streak 30 hari berturut-turut.'},
    {id:'correct_10',icon:'✨',title:'Sepuluh Jawaban Benar',desc:'Mengumpulkan 10 jawaban benar.'},
    {id:'correct_25',icon:'💎',title:'Pembelajar Tangguh',desc:'Mengumpulkan 25 jawaban benar.'},
    {id:'correct_50',icon:'👑',title:'Ahli Tashrif',desc:'Mengumpulkan 50 jawaban benar.'}
  ];
  const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const dateLabel = (key, options={day:'numeric',month:'short'}) => { const [y,m,d]=key.split('-').map(Number); return new Intl.DateTimeFormat('id-ID',options).format(new Date(y,m-1,d,12)); };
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
        <span class="portal-player-mini-copy"><strong>${esc(profile.name)}</strong><small>Lv. ${level} · ${Number(stats.xp)||0} XP · ${roleLabel}</small></span>
      </div>
      <div class="portal-currencies"><span class="portal-currency">🪙 ${Number(stats.coins)||0}</span><span class="portal-currency">💎 ${Number(stats.gems)||0}</span></div>
      <div class="portal-quick-actions" aria-label="Menu akun">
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
  function selectRole(next) {
    role = next;
    document.querySelectorAll('[data-role]').forEach(b => {
      const selected = b.dataset.role === role;
      b.classList.toggle('selected', selected);
      b.setAttribute('aria-pressed', String(selected));
    });
    const student = $('#student-fields'), teacher = $('#teacher-fields');
    if (student && teacher) {
      student.hidden = role !== 'siswa'; teacher.hidden = role !== 'guru';
      student.querySelectorAll('input,select').forEach(x => { x.disabled = role !== 'siswa'; x.required = role === 'siswa' && x.name !== 'school'; });
      teacher.querySelectorAll('input').forEach(x => { x.disabled = role !== 'guru'; x.required = role === 'guru' && ['name','email'].includes(x.name); });
    }
  }
  function renderLogin(animate=false) {
    profile = null; header();
    page(`<div class="portal-login-layout">
      <section class="portal-welcome">
        <div class="portal-eyebrow">عَالَمُ الصَّرْفِ · Interactive Learning Book</div>
        <h1>Buka halamanmu.<br><em>Mulai petualangan.</em></h1>
        <p>Selamat datang di Shorof Land. Jelajahi dunia tashrif, pecahkan tantangan wazan, dan kumpulkan pengalaman belajar melalui permainan yang seru.</p>
        <div class="portal-welcome-points"><span>📚 Belajar sambil bermain</span><span>⭐ XP dan progres</span><span>🎮 Banyak arena</span></div>
        <div class="book-illustration" aria-label="Ilustrasi buku Shorof Land yang terbuka">
          <div class="book-back"></div><div class="book-pages"><div class="book-page-left"><span class="book-stamp">SHOROF LAND</span><div class="book-arabic">صَرْفٌ</div><div class="book-lines"></div><div class="book-lines short"></div><div class="book-lines"></div><div class="book-lines short"></div></div><div class="book-page-right"><div class="book-arabic">اِفْتَحْ</div><div class="book-lines"></div><div class="book-lines short"></div><div class="book-lines"></div><div class="book-lines short"></div></div></div>
        </div>
      </section>
      <section class="portal-login-card">
        <div class="portal-eyebrow">GERBANG MASUK</div><h2>Siapa yang akan belajar?</h2><p>Pilih peran agar beranda dan fitur yang tampil sesuai kebutuhanmu.</p>
        <div class="role-choice" role="group" aria-label="Pilih peran">
          <button type="button" class="role-option selected" data-role="siswa" aria-pressed="true"><span class="role-icon">🎒</span><span><strong>Siswa</strong><small>Jelajahi permainan</small></span></button>
          <button type="button" class="role-option" data-role="guru" aria-pressed="false"><span class="role-icon">🧑‍🏫</span><span><strong>Guru</strong><small>Kelola sesi belajar</small></span></button>
        </div>
        <form class="portal-form" id="portal-login-form" novalidate>
          <div id="student-fields">
            <label>Nama siswa<input name="name" autocomplete="name" placeholder="Contoh: Aisyah Putri" required></label>
            <label>Email siswa<input name="email" type="email" autocomplete="email" placeholder="nama@email.com" required></label>
            <label>Kelas<select name="className" required><option value="">Pilih kelas</option><option>VII</option><option>VIII</option><option>IX</option></select></label>
            <label>Nama sekolah <span style="font-weight:500;color:#8a9588">(opsional)</span><input name="school" placeholder="Nama sekolah"></label>
          </div>
          <div id="teacher-fields" hidden>
            <label>Nama guru<input name="name" autocomplete="name" placeholder="Nama lengkap guru" disabled></label>
            <label>Email guru<input name="email" type="email" autocomplete="email" placeholder="nama@sekolah.sch.id" disabled></label>
            <label>Mata pelajaran<input name="subject" placeholder="Contoh: Bahasa Arab" disabled></label>
          </div>
          <div id="portal-error" class="portal-error" aria-live="polite"></div>
          <button class="portal-submit" type="submit">Masuk ke Shorof Land <span aria-hidden="true">→</span></button>
        </form>
        <div class="portal-note"><b>Info akun siswa:</b> gunakan email yang sama setiap kali masuk agar XP, skor, level, nilai, koin, permata, bintang, dan outfit kembali ke profilmu. Email menjadi identitas profil yang berbeda untuk setiap siswa pada browser/perangkat ini. Versi ini belum memverifikasi email dan belum menyinkronkan akun antarperangkat; untuk login online yang aman diperlukan Supabase Auth.</div>
      </section>
    </div>`, 'login', animate);
    role = 'siswa';
    document.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => selectRole(b.dataset.role)));
    const form = $('#portal-login-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name')||'').trim();
      const email = String(fd.get('email')||'').trim();
      const className = String(fd.get('className')||'').trim();
      const error = $('#portal-error');
      if (!name) { error.textContent = 'Nama harus diisi terlebih dahulu.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = role === 'siswa' ? 'Masukkan email siswa yang valid.' : 'Masukkan email guru yang valid.'; return; }
      if (role === 'siswa' && !className) { error.textContent = 'Pilih kelasmu terlebih dahulu.'; return; }
      profile = { role, name, email: String(email).trim().toLowerCase(), className: role==='siswa'?className:'', school: String(fd.get('school')||'').trim(), subject: String(fd.get('subject')||'').trim(), createdAt: new Date().toISOString() };
      try {
        if (window.ShoroStudentStore) window.ShoroStudentStore.migrateLegacy(profile);
        localStorage.setItem(KEY, JSON.stringify(profile));
        if (window.ShoroStudentStore) window.ShoroStudentStore.ensure(profile);
      } catch (_) { error.textContent = 'Browser tidak mengizinkan penyimpanan profil. Coba aktifkan penyimpanan lokal.'; return; }
      header();
      const next = safeNext();
      if (next && window.ShoroBookTurn) window.ShoroBookTurn.navigate(next);
      else renderDashboard(true);
    });
  }
  function gameCards() {
    return games.map(g => `<a class="portal-game-card" href="${g.href}"><span class="portal-game-tag">${g.tag}</span><span class="portal-game-icon">${g.icon}</span><h3>${g.name}</h3><p>${g.desc}</p><span class="portal-game-cta">Mulai Bermain <i aria-hidden="true">→</i></span></a>`).join('');
  }
  const plazaPeople = [
    {name:'Zaid',x:43,y:63,sprite:'zaid.png'},
    {name:'Maryam',x:35,y:51,sprite:'maryam.png'},
    {name:'Fatimah',x:29,y:61,sprite:'fatimah.png'},
    {name:'Aisyah',x:68,y:52,sprite:'aisyah.png'},
    {name:'Bilal',x:23,y:72,sprite:'bilal.png'},
    {name:'Ali',x:59,y:65,sprite:'ali.png'},
    {name:'Rafi',x:39,y:73,sprite:'rafi.png'},
    {name:'Salma',x:74,y:67,sprite:'salma.png'},
    {name:'Nabila',x:83,y:70,avatar:'Nabila',color:1},
    {name:'Zakiyah',x:80,y:55,avatar:'Zakiyah',color:7},
    {name:'Hafiz',x:64,y:76,avatar:'Hafiz',color:5,cap:1},
    {name:'Guru Ahmad',x:53,y:46,avatar:'Guru Ahmad',color:8,cap:1,teacher:true}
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
      <div class="portal-section-head"><div><span class="portal-eyebrow">BAGIAN 2 · ARENA UTAMA</span><h2>Plaza Belajar Virtual</h2><p>Jelajahi plaza, sapa karakter pendamping, dan buka pintu menuju permainan.</p></div><a class="portal-secondary" href="/arena/?launch=1">Masuk Arena Game →</a></div>
      <div class="plaza-world" data-plaza-world tabindex="0" role="application" aria-label="Plaza Belajar interaktif. Gunakan tombol panah atau WASD untuk menggerakkan avatar.">
        <nav class="plaza-side-nav" aria-label="Navigasi plaza">
          <button type="button" data-plaza-jump="home">🏡<small>Beranda</small></button>
          <button type="button" data-plaza-jump="games">🎮<small>Arena Game</small></button>
          <button type="button" data-plaza-action="class">👥<small>Kelas</small></button>
          <button type="button" data-plaza-jump="plaza">📍<small>Destinasi</small></button>
          <button type="button" data-plaza-action="shop">🛍️<small>Toko</small></button>
        </nav>
        <div class="plaza-top-hud"><strong>ℹ️ Area Tunggu Kelas</strong><p>${isTeacher?'Atur sesi belajar dan mulai kuis proyektor untuk kelas.':'Sapa teman-temanmu. Setelah siap, pilih permainan atau tunggu arahan guru.'}<br><b>${isTeacher?'Mulai Quiz':'Ayo belajar bersama!'}</b></p></div>
        <span class="plaza-npc-count">👥 12 karakter pendamping · NPC</span>
        <button type="button" class="plaza-hotspot plaza-hotspot-room" data-plaza-action="room" aria-label="Masuk Plaza Belajar"></button>
        <button type="button" class="plaza-hotspot plaza-hotspot-class" data-plaza-action="class" aria-label="Masuk area kelas Wazan"></button>
        <button type="button" class="plaza-hotspot plaza-hotspot-board" data-plaza-action="board" aria-label="Buka papan informasi Wazan"></button>
        <span class="plaza-world-label">✦ Plaza Belajar Shorofland</span>
        <div class="plaza-gate-open-visual" aria-hidden="true"><span class="gate-leaf left"></span><span class="gate-leaf right"></span></div>
        ${plazaNPCs()}
        <button type="button" class="plaza-character plaza-player" data-plaza-player style="left:50%;top:81%" aria-label="Avatar pemain ${esc(profile.name)}"><span class="plaza-character-name">${esc(profile.name)}</span>${avatarSVG(statsData,avatarName)}<span class="plaza-player-marker" aria-hidden="true">▼</span></button>
        <div class="plaza-social" aria-label="Emote plaza"><button type="button" data-emote="💬" aria-label="Chat">💬</button><button type="button" data-emote="😊" aria-label="Senyum">😊</button><button type="button" data-emote="👍" aria-label="Jempol">👍</button><button type="button" data-emote="👋" aria-label="Lambaian">👋</button></div>
        <div class="plaza-chat" data-plaza-chat role="status" aria-live="polite">${isTeacher?'Selamat datang, Guru! Ruang tunggu ini menampilkan karakter pendamping (NPC).':'Halo '+esc(profile.name)+'! Gunakan tombol arah untuk menjelajahi plaza.'}</div>
        <div class="plaza-gate-status" data-gate-label>🔒 Gerbang tertutup</div>
        <div class="plaza-bottom-actions">
          <button type="button" data-plaza-action="roster">👥 Daftar Siswa (12)</button>
          <button type="button" class="primary" data-plaza-action="quiz">▶ <span>Mulai Quiz</span></button>
          <button type="button" data-plaza-action="gate">🔓 <span>Buka Pintu</span></button>
        </div>
        <div class="plaza-dpad" aria-label="Kontrol gerak avatar"><button type="button" data-move="up" aria-label="Bergerak ke atas">↑</button><button type="button" data-move="left" aria-label="Bergerak ke kiri">←</button><button type="button" data-move="down" aria-label="Bergerak ke bawah">↓</button><button type="button" data-move="right" aria-label="Bergerak ke kanan">→</button></div>
        <div class="portal-modal-backdrop" data-roster-modal hidden><section class="portal-modal" role="dialog" aria-modal="true" aria-labelledby="plaza-roster-title"><div class="portal-modal-head"><h2 id="plaza-roster-title">Daftar Siswa & Guru Pendamping</h2><button type="button" class="portal-modal-close" data-roster-close aria-label="Tutup">×</button></div><p>Karakter berikut adalah NPC pendamping yang tersedia secara lokal, bukan pemain yang sedang online.</p><div class="plaza-roster-grid">${plazaRosterCards()}</div></section></div>
      </div>
      <p class="plaza-hint">Gerakkan avatar dengan tombol panah atau W A S D. Di HP, gunakan tombol arah. Ketuk karakter untuk menyapa dan gunakan emote di sisi kanan. Karakter selain akunmu adalah NPC pendamping.</p>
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
    const resume = '/arena/';
    const avatarName = statsData.avatarCustom?.name || statsData.avatar || 'Zaid';
    const roleLabel = isTeacher ? 'Guru' : 'Siswa';
    const learningMode = isTeacher ? 'Mengajar' : 'Mandiri';
    const hero = `
      <section class="portal-dash-hero portal-profile-hero">
        <div class="portal-hero-avatar-wrap"><div class="portal-hero-avatar">${avatarSVG(statsData,avatarName)}</div><span class="portal-hero-avatar-label">${esc(avatarName)}</span></div>
        <div class="portal-profile-copy"><div class="portal-eyebrow">BAGIAN 1 · SAMBUTAN · ${isTeacher?'RUANG GURU':'PETUALANGAN SISWA'}</div>
          <h1>Halo, ${esc(profile.name)}! 👋<br><span class="welcome-gold">${isTeacher?'Kelas Shorofland siap dimulai!':'Petualangan belajarmu dimulai!'}</span></h1>
          <p>${isTeacher?'Kelola sesi belajar, dampingi siswa, dan gunakan permainan sebagai media pembelajaran shorof.':'Jelajahi dunia Shorofland, temukan pola kata Arab, kumpulkan XP, dan tingkatkan levelmu.'}</p>
          <div class="portal-profile-meta"><span>👤 Peran aktif: <b>${roleLabel}</b></span><span>📚 Mode belajar: <b>${learningMode}</b></span>${profile.className?`<span>🏫 Kelas: <b>${esc(profile.className)}</b></span>`:''}</div>
          <a class="portal-primary-link" href="${isTeacher?'/arena/?present=1&launch=1#g0':'/arena/?launch=1'}">${isTeacher?'🧑‍🏫 Masuk ke Mode Kelas':'🎮 Masuk ke Arena Game'} <span>→</span></a>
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
    const streak = statsData.streak || {current:0, longest:0, completedToday:false};
    const streakPreview = isTeacher ? '' : `<section class="portal-streak-preview"><div class="portal-streak-flame">🔥</div><div class="portal-streak-copy"><span class="portal-eyebrow">STREAK HARIAN</span><strong>${Number(streak.current)||0} hari berturut-turut</strong><p>${streak.completedToday?'Misi hari ini sudah selesai. Api tetap menyala!':'Selesaikan minimal satu soal hari ini agar api tetap menyala.'}</p></div><a href="#streak" data-open-streak>Lihat kalender streak →</a></section>`;
    const mission = isTeacher ? `<section class="portal-mission"><span class="mission-icon">🧭</span><div><strong>Rancang alur belajar hari ini</strong><p>Pilih satu permainan untuk pembuka, latihan inti, atau penguatan materi di kelas.</p></div><a href="/arena/">Pilih permainan →</a></section>` : `<section class="portal-mission"><span class="mission-icon">🌟</span><div><strong>Misi hari ini: selesaikan satu tantangan shorof</strong><p>Mulai dari permainan favoritmu dan kumpulkan XP untuk menaikkan level.</p></div><a href="/arena/">Ambil misi →</a></section>`;
    const teacherPanel = isTeacher ? `<section class="portal-two-col"><div class="portal-panel"><h3>🧑‍🏫 Peralatan mengajar</h3><p>Gunakan permainan sebagai pemantik, latihan bersama, atau evaluasi cepat. Pilih satu arena lalu tampilkan di layar kelas.</p><div class="teacher-tools"><a class="teacher-tool" href="/arena/?present=1&launch=1#g0"><strong>🎣 Pemanasan shighat</strong><small>Mulai dengan pengenalan bentuk kata</small></a><a class="teacher-tool" href="/arena/?present=1&launch=1#g1"><strong>🚂 Akar kata & wazan</strong><small>Latihan Fa’, ‘Ain, dan Lam Fi’il</small></a><a class="teacher-tool" href="/arena/?present=1&launch=1#g2"><strong>🔎 Klasifikasi bina’</strong><small>Identifikasi jenis bina’</small></a><a class="teacher-tool" href="/arena/?present=1&launch=1#movie-maker"><strong>🎬 Susun adegan Arab</strong><small>Aktivitas kalimat kontekstual</small></a></div></div><div class="portal-panel portal-guide"><h3>📘 Panduan guru</h3><details open><summary>Alur sesi 15–20 menit</summary><p>Awali dengan contoh kata, demonstrasikan cara bermain, beri waktu siswa mencoba, lalu minta siswa menjelaskan alasan pemilihan wazan atau klasifikasi.</p></details><details><summary>Ide penguatan materi</summary><p>Gunakan Wazan Jungle Adventure untuk enam bab, Kereta Huruf Fi’il untuk posisi huruf akar, dan Dhamir Match untuk menghubungkan pelaku dengan kata ganti.</p></details><details><summary>Catatan penggunaan</summary><p>Profil guru saat ini tersimpan lokal. Belum ada sinkronisasi daftar siswa atau rekap nilai ant perangkat.</p></details></div></section>` : `<section class="portal-two-col"><div class="portal-panel"><h3>📖 Jalur belajar yang bisa kamu pilih</h3><p>Mulai dari bentuk kata, lanjutkan ke wazan dan bina’, lalu gunakan dhamir untuk mengenali pelaku dalam kalimat.</p><div class="teacher-tools"><div class="teacher-tool"><strong>01 · Kenali shighat</strong><small>Madhi, mudhari’, amr, dan bentuk lainnya</small></div><div class="teacher-tool"><strong>02 · Temukan wazan</strong><small>Enam bab Tsulatsi Mujarrad</small></div><div class="teacher-tool"><strong>03 · Klasifikasi bina’</strong><small>Shahih dan mu’tal</small></div><div class="teacher-tool"><strong>04 · Cocokkan dhamir</strong><small>Pelaku dan kata ganti</small></div></div></div><div class="portal-panel"><h3>✨ Tips petualangan</h3><p>Jangan terburu-buru memilih jawaban. Perhatikan harakat ‘ain fi’il, posisi huruf asli, dan perubahan bentuk kata. Setiap jawaban benar membantumu mengumpulkan XP.</p><a class="portal-secondary" href="/arena/">Masuk ke semua permainan →</a></div></section>`;
    const plaza = plazaSection(statsData,isTeacher,profile);
    const adventures = `<section class="portal-adventures" id="adventures"><div class="portal-section-head"><div><h2>${isTeacher?'Pilih permainan untuk kelas':'Pilih halaman petualangan'}</h2><p>${isTeacher?'Mulai atau tampilkan permainan untuk peserta didik.':'Pilih salah satu dari delapan permainan dan mulai kumpulkan XP.'}</p></div><a class="portal-secondary" href="/arena/">Buka arena lengkap →</a></div><div class="portal-game-grid">${gameCards()}</div></section>`;
    const html = `<div class="portal-dashboard">${hero}${stats}${plaza}${adventures}${streakPreview}${mission}${teacherPanel}</div>`;
    page(html, isTeacher?'teacher-home':'student-home', animate);
  }
  function renderStreakPage(animate=true) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const stats = readStats();
    const streak = stats.streak || {current:0,longest:0,lastActivity:'',activityDays:[],completedToday:false};
    const days = new Set(streak.activityDays || []);
    const today = new Date();
    const cells = [];
    for (let offset = 27; offset >= 0; offset--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset, 12);
      const key = dateKey(d);
      const isToday = key === dateKey(today);
      const done = days.has(key);
      const weekday = new Intl.DateTimeFormat('id-ID',{weekday:'short'}).format(d);
      cells.push(`<div class="streak-day ${done?'is-done':''} ${isToday?'is-today':''}" title="${safeText(dateLabel(key,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}"><small>${safeText(weekday.slice(0,2))}</small><strong>${d.getDate()}</strong><span>${done?'🔥':isToday?'•':''}</span></div>`);
    }
    const status = profile.role === 'guru'
      ? 'Fitur streak ditujukan untuk akun siswa. Guru dapat melihat halaman ini sebagai contoh pemantauan kebiasaan belajar.'
      : streak.completedToday
        ? 'Hebat! Kamu sudah menyelesaikan minimal satu soal hari ini. Api streak-mu aman sampai besok.'
        : streak.current > 0
          ? 'Api masih menyala dari kemarin. Selesaikan satu soal hari ini agar streak tidak terputus.'
          : 'Api sedang padam. Selesaikan satu soal hari ini untuk menyalakan kembali streak-mu.';
    const earned = new Set(stats.achievements || []);
    const badgeCards = badgeCatalog.map(b => `<article class="streak-badge ${earned.has(b.id)?'is-earned':'is-locked'}"><span>${b.icon}</span><div><strong>${b.title}</strong><small>${b.desc}</small></div><em>${earned.has(b.id)?'Terbuka':'Belum terbuka'}</em></article>`).join('');
    const nextGoal = [3,7,14,30].find(n => n > (Number(streak.current)||0) && !earned.has(`streak_${n}`));
    const progress = nextGoal ? Math.min(100, Math.round((Number(streak.current)||0)/nextGoal*100)) : 100;
    const html = `<div class="portal-streak-page">
      <a href="/" class="portal-secondary streak-back">← Kembali ke beranda</a>
      <section class="streak-hero"><div class="streak-hero-flame">🔥</div><div><div class="portal-eyebrow">KEBIASAAN BELAJAR HARIAN</div><h1>${Number(streak.current)||0} hari streak</h1><p>${safeText(status)}</p></div><div class="streak-best"><small>REKOR TERBAIK</small><strong>${Number(streak.longest)||0} hari</strong></div></section>
      <section class="streak-summary-grid"><div><small>STREAK SAAT INI</small><strong>🔥 ${Number(streak.current)||0} hari</strong></div><div><small>REKOR TERBAIK</small><strong>🏆 ${Number(streak.longest)||0} hari</strong></div><div><small>SOAL DIJAWAB</small><strong>✏️ ${Number(stats.totalAnswered)||0}</strong></div><div><small>JAWABAN BENAR</small><strong>⭐ ${Number(stats.totalCorrect)||0}</strong></div></section>
      <section class="portal-panel streak-calendar-panel"><div class="streak-section-head"><div><h2>Kalender aktivitas</h2><p>Api menyala pada hari ketika kamu menyelesaikan minimal satu soal.</p></div><span class="streak-legend">🔥 Misi selesai</span></div><div class="streak-calendar">${cells.join('')}</div><div class="streak-status-line ${streak.completedToday?'is-complete':''}">${streak.completedToday?'✓ Misi hari ini sudah selesai':'○ Belum ada misi yang selesai hari ini'}</div></section>
      <section class="portal-panel streak-next-panel"><div><h2>🎯 Target berikutnya</h2><p>${nextGoal?`Capai streak ${nextGoal} hari untuk membuka penghargaan berikutnya.`:'Semua target streak utama sudah kamu capai. Pertahankan kebiasaan hebatmu!'}</p><div class="streak-progress-track"><span style="width:${progress}%"></span></div><small>${nextGoal?`${Number(streak.current)||0} dari ${nextGoal} hari`:'Target lengkap'}</small></div><a class="portal-primary-link" href="/arena/">Kerjakan soal hari ini →</a></section>
      <section class="portal-panel"><div class="streak-section-head"><div><h2>🏅 Koleksi penghargaan</h2><p>Setiap pencapaian akan tersimpan di profil belajarmu.</p></div><span class="streak-earned-count">${earned.size}/${badgeCatalog.length} terbuka</span></div><div class="streak-badge-grid">${badgeCards}</div></section>
      <section class="portal-reward-note"><strong>🎁 Hadiah misi harian</strong><p>Setelah menyelesaikan soal pertama setiap hari, kamu memperoleh +5 koin dan +1 bintang. Pencapaian streak dan target jawaban benar tertentu juga membuka permata.</p></section>
    </div>`;
    page(html, 'streak-page', animate);
  }

  function renderLeaderboardPage(animate=true) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const stats = readStats();
    const entries = window.ShoroStudentStore?.leaderboard ? window.ShoroStudentStore.leaderboard(profile.className) : [{name:profile.name,className:profile.className,xp:stats.xp,score:stats.score,level:stats.level}];
    const list = entries.length ? entries.map((entry,index)=>`<div class="portal-rank-row"><span class="portal-rank-medal">${index===0?'🥇':index===1?'🥈':index===2?'🥉':index+1}</span><div><strong>${esc(entry.name||'Siswa')}</strong><small>${esc(entry.className||'Kelas belum diatur')} · Level ${Math.floor((Number(entry.xp)||0)/100)+1}</small></div><b>${Number(entry.xp)||0} XP</b></div>`).join('') : '<p>Belum ada catatan siswa pada perangkat ini.</p>';
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">RUANG PRESTASI</span><h1>🏆 Peringkat Belajar</h1><p>Peringkat ini dihitung dari profil siswa yang tersimpan di browser/perangkat ini. Data tidak mewakili peringkat online lintas perangkat.</p></section><section class="portal-panel"><div class="portal-section-head"><div><h2>Peringkat lokal</h2><p>${profile.className?'Kelas '+esc(profile.className):'Semua kelas pada perangkat ini'}</p></div><a class="portal-secondary" href="/arena/">Mulai tantangan →</a></div><div class="portal-rank-list">${list}</div></section><a class="portal-secondary" href="/">← Kembali ke beranda</a></div>`, 'leaderboard-page', animate);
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
  function renderSettingsPage(animate=true) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const music = window.ShoroAudio?.isMusicEnabled?.() ?? true;
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">PENGATURAN AKUN</span><h1>⚙️ Pengaturan</h1><p>Atur pengalaman belajar Shorofland pada browser ini.</p></section><section class="portal-panel"><div class="portal-setting-row"><div><strong>Musik latar</strong><small>Musik beranda dan gameplay. Efek jawaban tetap terpisah.</small></div><button type="button" class="portal-toggle" data-setting-music aria-pressed="${music}">${music?'Musik ON':'Musik OFF'}</button></div><div class="portal-setting-row"><div><strong>Profil aktif</strong><small>${esc(profile.name)} · ${profile.role==='guru'?'Guru':'Siswa'} · ${esc(profile.email||'')}</small></div><span>✓ Aktif</span></div><div class="portal-setting-row"><div><strong>Avatar Studio</strong><small>Ganti karakter, kostum, dan simpan outfit.</small></div><a class="portal-action-button" href="/arena/?launch=1#avatars">Buka Avatar Studio →</a></div><div class="portal-setting-row"><div><strong>Keluar akun</strong><small>Profil lokal tetap tersimpan di browser, tetapi sesi aktif akan ditutup.</small></div><button type="button" class="portal-action-button" data-portal-action="logout">Keluar</button></div></section><a class="portal-secondary" href="/">← Kembali ke beranda</a></div>`, 'settings-page', animate);
  }

  function logout() {
    try { localStorage.removeItem(KEY); } catch (_) {}
    profile = null;
    renderLogin(true);
  }
  document.addEventListener('click', (event) => {
    const portalAction = event.target.closest('[data-portal-action]');
    if (portalAction) {
      const action = portalAction.dataset.portalAction;
      if (action === 'mission') { event.preventDefault(); renderStreakPage(true); return; }
      if (action === 'rank') { event.preventDefault(); renderLeaderboardPage(true); return; }
      if (action === 'messages') { event.preventDefault(); renderMessagesPage(true); return; }
      if (action === 'settings') { event.preventDefault(); renderSettingsPage(true); return; }
      if (action === 'inventory') { event.preventDefault(); if(window.ShoroBookTurn?.navigate) window.ShoroBookTurn.navigate('/arena/?launch=1#avatars'); else location.href='/arena/?launch=1#avatars'; return; }
      if (action === 'logout') { event.preventDefault(); logout(); return; }
    }
    const streakLink = event.target.closest('[data-portal-streak], [data-open-streak]');
    if (streakLink) { event.preventDefault(); renderStreakPage(true); return; }
    const plazaLink = event.target.closest('[data-plaza-nav]');
    if (plazaLink) {
      event.preventDefault();
      if (!document.getElementById('plaza')) renderDashboard(true);
      setTimeout(()=>document.getElementById('plaza')?.scrollIntoView({behavior:'smooth',block:'start'}),40);
      return;
    }
  });
  document.addEventListener('submit', event => {
    if (event.target.id !== 'portal-message-form') return;
    event.preventDefault();
    const input = document.getElementById('portal-message-input');
    const value = String(input?.value||'').trim();
    if (!value) return;
    const list = document.getElementById('portal-message-list');
    if (list) {
      const item = document.createElement('div'); item.className='portal-message';
      const icon = document.createElement('span'); icon.textContent='🙂';
      const body = document.createElement('div'); const name=document.createElement('b'); name.textContent=profile?.name||'Pemain';
      const msg=document.createElement('p'); msg.textContent=value; body.append(name,msg); item.append(icon,body); list.append(item); list.scrollTop=list.scrollHeight;
      const reply=document.createElement('div'); reply.className='portal-message';
      const replyIcon=document.createElement('span'); replyIcon.textContent='🧑‍🏫';
      const replyBody=document.createElement('div'); const replyName=document.createElement('b'); replyName.textContent='Guru Ahmad · NPC'; const replyText=document.createElement('p'); replyText.textContent='Terima kasih sudah menyapa! Yuk lanjutkan petualangan belajarmu.'; replyBody.append(replyName,replyText); reply.append(replyIcon,replyBody); list.append(reply); list.scrollTop=list.scrollHeight;
    }
    input.value='';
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
  if (profile && new URLSearchParams(location.search).get('streak') === '1') renderStreakPage(false);
  else if (profile) renderDashboard(false); else renderLogin(false);
})();
