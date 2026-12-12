(async () => {
  'use strict';
  const KEY = 'shorofland-profile-v1';
  const root = document.getElementById('portal-root');
  const userbar = document.getElementById('portal-userbar');
  const $ = (s, p=document) => p.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const readProfile = () => { try { const p=JSON.parse(localStorage.getItem(KEY)||'null'); return p && p.role === 'siswa' && p.name && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email||'')) ? p : null; } catch (_) { return null; } };
  const readStats = () => { try { return window.ShoroStudentStore ? window.ShoroStudentStore.summary(profile) : {xp:Math.max(0,Number(localStorage.getItem('shorof-game-xp'))||0),score:0,totalCorrect:0,totalAnswered:0,coins:0,stars:0,level:1,nilai:0}; } catch (_) { return {xp:0,score:0,totalCorrect:0,totalAnswered:0,coins:0,stars:0,level:1,nilai:0}; } };
  const readXP = () => readStats().xp;
  const safeNext = () => {
    const raw = new URLSearchParams(location.search).get('next');
    if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '';
    try { const u = new URL(raw, location.origin); return u.origin === location.origin ? u.pathname + u.search + u.hash : ''; } catch (_) { return ''; }
  };
  let authMode = 'signin';
  let calendarYear = new Date().getFullYear();
  let lastActivityMap = {};
  let chatPeers = [], selectedChatPeerId = '', chatCleanup = null, presenceCleanup = null, chatOnlineIds = new Set(), chatRenderToken = 0;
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
    userbar.innerHTML = `
      <div class="portal-player-mini" title="${esc(profile.email||'')}">
        <span class="portal-player-mini-avatar">${avatarSVG(stats,avatarName)}</span>
        <span class="portal-player-mini-copy"><strong>${esc(profile.name)}</strong><small>Lv. ${level} · ${Number(stats.xp)||0} XP · SISWA · 🔥 ${Number(stats.streak?.current)||0}</small></span>
      </div>
      <div class="portal-currencies"><span class="portal-currency">🪙 ${Number(stats.coins)||0}</span><span class="portal-currency">💎 ${Number(stats.gems)||0}</span></div>
      <div class="portal-quick-actions" aria-label="Menu akun">
        <button type="button" data-portal-action="mission" aria-label="Misi">🎯<small>Misi</small></button>
        <button type="button" data-portal-action="rank" aria-label="Perkembangan">🏆<small>Perkembangan</small></button>
        <button type="button" data-portal-action="inventory" aria-label="Inventori">🎒<small>Inventori</small></button>
        <button type="button" data-portal-action="messages" aria-label="Pesan">💬<small>Pesan</small></button>
        <button type="button" data-portal-action="settings" aria-label="Pengaturan">⚙️<small>Pengaturan</small></button>
      </div>
      <button type="button" class="portal-logout" data-portal-action="logout">Keluar</button>`;
  }
  function page(html, view, animate=true) {
    if(view!=='messages-page'){
      chatRenderToken++;
      chatCleanup?.();chatCleanup=null;presenceCleanup?.();presenceCleanup=null;chatOnlineIds=new Set();selectedChatPeerId='';
    }
    const render = () => { root.innerHTML = html; root.dataset.view = view; if (window.ShoroPlaza && root.querySelector('[data-plaza-world]')) window.ShoroPlaza.mount(root, profile); };
    if (animate && window.ShoroBookTurn) window.ShoroBookTurn.change(render); else render();
    header();
    root.scrollIntoView({block:'start',behavior:'smooth'});
  }
  function setAuthMode(next) {
    authMode = cloudConfigured && next === 'signup' ? 'signup' : 'signin';
    const signup = authMode === 'signup';
    const setRow = (id, visible) => {
      const row = $(id);
      if (row) {
        row.hidden = !visible;
        row.querySelectorAll('input,select').forEach(x => { x.disabled = !visible; });
      }
    };
    setRow('#student-name-row', !cloudConfigured || signup);
    setRow('#student-email-row', true);
    setRow('#password-row', cloudConfigured);
    document.querySelectorAll('[data-auth-mode]').forEach(b => {
      const selected = b.dataset.authMode === authMode;
      b.classList.toggle('selected', selected);
      b.setAttribute('aria-pressed', String(selected));
    });
    const submit = $('.portal-submit');
    if (submit) submit.innerHTML = `${cloudConfigured ? (signup ? 'Buat Akun Siswa' : 'Masuk sebagai Siswa') : 'Mulai sebagai Siswa'} <span aria-hidden="true">→</span>`;
    const note = $('#portal-auth-note');
    if (note) note.textContent = cloudConfigured
      ? (signup
        ? 'Buat akun siswa dengan nama, email, dan password. Konfirmasi email jika diminta, lalu masuk untuk menyimpan progres di akunmu.'
        : 'Masuk dengan akun siswa. XP, koin, level, streak, dan progres pribadimu tersimpan pada akunmu.')
      : 'Mode lokal: masukkan nama dan email untuk mulai bermain. Progres tersimpan di perangkat ini; login lintas perangkat memerlukan koneksi Supabase.';
  }
  function renderLogin(animate=false) {
    profile = null; header();
    page(`<div class="portal-login-layout">
      <section class="portal-welcome">
        <div class="portal-eyebrow">عَالَمُ الصَّرْفِ · Interactive Learning Book</div>
        <h1>Buka halamanmu.<br><em>Mulai petualangan.</em></h1>
        <p>Selamat datang di Shorof Land. Jelajahi dunia tashrif, pecahkan tantangan wazan, dan kumpulkan pengalaman belajar melalui permainan yang seru.</p>
        <div class="portal-welcome-points"><span>📚 Belajar sambil bermain</span><span>🔥 Streak dan kalender</span><span>⭐ XP dan progres pribadi</span></div>
        <div class="book-illustration" aria-label="Ilustrasi buku Shorof Land yang terbuka">
          <div class="book-back"></div><div class="book-pages"><div class="book-page-left"><span class="book-stamp">SHOROF LAND</span><div class="book-arabic">صَرْفٌ</div><div class="book-lines"></div><div class="book-lines short"></div><div class="book-lines"></div><div class="book-lines short"></div></div><div class="book-page-right"><div class="book-arabic">اِفْتَحْ</div><div class="book-lines"></div><div class="book-lines short"></div><div class="book-lines"></div><div class="book-lines short"></div></div></div>
      </section>
      <section class="portal-login-card">
        <div class="portal-eyebrow">RUANG BELAJAR SISWA</div><h2>Masuk sebagai siswa</h2><p>Semua orang dapat membuat akun siswa dan langsung menjelajahi permainan Shorofland. Tidak perlu kode kelas.</p>
        ${cloudConfigured ? `<div class="auth-mode-switch"><button type="button" class="selected" data-auth-mode="signin" aria-pressed="true">Masuk</button><button type="button" data-auth-mode="signup" aria-pressed="false">Daftar siswa</button></div>` : ''}
        <form class="portal-form" id="portal-login-form" novalidate>
          <div id="student-name-row"><label>Nama siswa<input name="name" autocomplete="name" placeholder="Contoh: Aisyah Putri"></label></div>
          <div id="student-email-row"><label>Email siswa<input name="email" type="email" autocomplete="email" placeholder="nama@email.com" required></label></div>
          <div id="password-row"><label>Password akun<input name="password" type="password" autocomplete="current-password" minlength="8" placeholder="Minimal 8 karakter"></label></div>
          <div id="portal-error" class="portal-error" aria-live="polite"></div>
          <button class="portal-submit" type="submit">Masuk sebagai Siswa <span aria-hidden="true">→</span></button>
        </form>
        <div class="portal-note" id="portal-auth-note"></div>
      </section>
    </div>`, 'login', animate);
    authMode = 'signin';
    document.querySelectorAll('[data-auth-mode]').forEach(b => b.addEventListener('click', () => setAuthMode(b.dataset.authMode)));
    setAuthMode('signin');
    const form = $('#portal-login-form');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const password = String(fd.get('password') || '');
      const error = $('#portal-error'), submit = $('.portal-submit');
      error.textContent = ''; submit.disabled = true;
      try {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Masukkan email yang valid.');
        if (cloudConfigured) {
          if (password.length < 8) throw new Error('Password minimal 8 karakter.');
          if (authMode === 'signup') {
            if (!name) throw new Error('Nama siswa harus diisi.');
            const created = await window.ShoroCloud.signUpStudent({name,email,password,className:'',school:''});
            if (created.needsEmailConfirmation) {
              error.textContent = 'Akun siswa berhasil dibuat. Buka email untuk konfirmasi, lalu kembali ke sini dan pilih Masuk.';
              return;
            }
            profile = await window.ShoroCloud.getMyProfile();
            if (!profile || profile.role !== 'siswa') throw new Error('Akun siswa belum siap. Coba masuk kembali.');
          } else {
            profile = await window.ShoroCloud.signIn(email,password);
            if (!profile || profile.role !== 'siswa') throw new Error('Akun ini bukan akun siswa. Silakan masuk dengan akun siswa.');
          }
        } else {
          if (!name) throw new Error('Nama siswa harus diisi.');
          profile = {role:'siswa',name,email:email.toLowerCase(),className:'',school:'',createdAt:new Date().toISOString()};
          if (window.ShoroStudentStore) { window.ShoroStudentStore.migrateLegacy(profile); window.ShoroStudentStore.ensure(profile); }
          localStorage.setItem(KEY,JSON.stringify(profile));
        }
        if (!profile || profile.role !== 'siswa') throw new Error('Hanya akun siswa yang dapat masuk.');
        header();
        const next = safeNext();
        if (next && window.ShoroBookTurn) window.ShoroBookTurn.navigate(next);
        else if (new URLSearchParams(location.search).get('streak') === '1') renderStreakPage(true);
        else renderDashboard(true);
      } catch (err) {
        error.textContent = err?.message || 'Tidak dapat masuk. Periksa kembali data akun.';
      } finally {
        submit.disabled = false;
      }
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
    {name:'Ahmad',x:76,y:87,avatar:'Ahmad',color:8,cap:1}
  ];
  function plazaNPCs() {
    return plazaPeople.map(person => {
      const art = person.sprite
        ? `<img class="plaza-character-sprite" src="/assets/plaza/characters/${person.sprite}" alt="" loading="lazy">`
        : avatarSVG({avatar:person.avatar,avatarCustom:{shirtColor:person.color,hijabColor:person.color,cap:person.cap||0}},person.name);
      return `<button type="button" class="plaza-character plaza-npc" data-npc="${esc(person.name)}" style="left:${person.x}%;top:${person.y}%" aria-label="Sapa ${esc(person.name)}"><span class="plaza-character-name">${esc(person.name)}</span>${art}</button>`;
    }).join('');
  }
  function plazaRosterCards() {
    return plazaPeople.map(person => {
      const art = person.sprite ? `<img src="/assets/plaza/characters/${person.sprite}" alt="" loading="lazy">` : avatarSVG({avatar:person.avatar,avatarCustom:{shirtColor:person.color,hijabColor:person.color,cap:person.cap||0}},person.name);
      return `<article class="plaza-roster-card">${art}<strong>${esc(person.name)}</strong><small>Karakter pendamping · NPC</small></article>`;
    }).join('');
  }
  function plazaSection(statsData, profile) {
    const avatarName = statsData.avatarCustom?.name || statsData.avatar || 'Zaid';
    return `<section class="plaza-section" id="plaza">
      <div class="portal-section-head"><div><span class="portal-eyebrow">BAGIAN 2 · SĀḤAT AL-LUGHAH</span><h2>Sāḥat al-Lughah · Plaza Bahasa</h2><p>Jelajahi plaza, sapa teman, dan datangi salah satu dari delapan rumah permainan.</p></div><span class="plaza-section-note">🏠 8 rumah destinasi</span></div>
      <div class="plaza-world" data-plaza-world tabindex="0" role="application" aria-label="Sāḥat al-Lughah. Gerakkan avatar dengan tombol panah atau WASD, dekati rumah permainan, lalu tekan rumah untuk masuk.">
        <div class="plaza-top-hud"><strong>🌿 Sāḥat al-Lughah</strong><p>Gerakkan avatar menuju rumah permainan. Dekati pintu rumah, lalu tekan untuk mulai bermain.<br><b>Pilih rumah petualanganmu!</b></p></div>
        <span class="plaza-npc-count">👥 12 karakter pendamping · NPC</span>
        <span class="plaza-world-label">✦ Sāḥat al-Lughah · Desa Shorofland</span>
        <svg class="plaza-destination-trail" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><path d="M320 205 C390 170 445 175 500 205 S630 245 680 205 C650 285 570 325 500 345 S390 390 390 455 C420 520 500 540 680 520" fill="none" stroke="#e8c77f" stroke-width="22" stroke-linecap="round" opacity=".30"/><path d="M320 205 C390 170 445 175 500 205 S630 245 680 205 C650 285 570 325 500 345 S390 390 390 455 C420 520 500 540 680 520" fill="none" stroke="#fff4d7" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 18" opacity=".8"/></svg>
        <div class="plaza-game-houses" id="plaza-destinations" aria-label="Delapan rumah destinasi permainan">${plazaGameHouses()}</div>
        ${plazaNPCs()}
        <button type="button" class="plaza-shop-kiosk" data-plaza-action="shop" style="left:50%;top:84%" aria-label="Buka Kios Kostum dan Toko Shorofland"><span class="plaza-shop-sign">🛍️ Toko Shorofland</span><span class="plaza-shop-roof" aria-hidden="true"></span><span class="plaza-shop-front" aria-hidden="true"><i></i><b>SHOP</b><i></i></span><span class="plaza-shop-counter" aria-hidden="true"></span><span class="plaza-shop-enter">Belanja</span></button>
        <button type="button" class="plaza-character plaza-player" data-plaza-player style="left:59%;top:88%" aria-label="Avatar pemain ${esc(profile.name)}"><span class="plaza-character-name">${esc(profile.name)}</span>${avatarSVG(statsData,avatarName)}<span class="plaza-player-marker" aria-hidden="true">▼</span></button>
        <div class="plaza-chat" data-plaza-chat role="status" aria-live="polite">Halo ${esc(profile.name)}! Gunakan tombol arah atau W A S D untuk mendatangi rumah permainan.</div>
        <div class="plaza-gate-assembly" aria-hidden="true"><div class="plaza-gate-sign"><strong>GERBANG PLAZA</strong><small>SHOROFLAND</small></div><span class="plaza-gate-door left"></span><span class="plaza-gate-door right"></span></div>
        <div class="plaza-gate-status" data-gate-label>🔒 Gerbang tertutup</div>
        <div class="plaza-bottom-actions">
          <button type="button" data-plaza-action="roster">👥 Karakter Plaza</button>
          <button type="button" class="primary" data-plaza-action="quiz">▶ <span>Petunjuk bermain</span></button>
          <button type="button" data-plaza-action="gate">🔓 <span>Buka Gerbang</span></button>
        </div>
        <div class="plaza-dpad" aria-label="Kontrol gerak avatar"><button type="button" data-move="up" aria-label="Bergerak ke atas">↑</button><button type="button" data-move="left" aria-label="Bergerak ke kiri">←</button><button type="button" data-move="down" aria-label="Bergerak ke bawah">↓</button><button type="button" data-move="right" aria-label="Bergerak ke kanan">→</button></div>
        <div class="portal-modal-backdrop" data-roster-modal hidden><section class="portal-modal" role="dialog" aria-modal="true" aria-labelledby="plaza-roster-title"><div class="portal-modal-head"><h2 id="plaza-roster-title">Karakter Pendamping Plaza</h2><button type="button" class="portal-modal-close" data-roster-close aria-label="Tutup">×</button></div><p>Karakter berikut adalah NPC pendamping yang tersedia secara lokal, bukan pemain yang sedang online.</p><div class="plaza-roster-grid">${plazaRosterCards()}</div></section></div>
      </div>
      <p class="plaza-hint">Gerakkan avatar dengan tombol panah atau W A S D. Di HP, gunakan tombol arah. Jika sudah dekat pintu rumah permainan, tekan rumah tersebut untuk masuk. NPC akan berjalan menyusuri jalur plaza.</p>
      <div class="plaza-social-strip" aria-label="Chat antar avatar"><div class="plaza-social-copy"><strong>💬 Chat antar Avatar</strong><small>Kirim pesan langsung kepada siswa lain</small></div><button type="button" class="plaza-chat-launch" data-portal-action="messages">Buka Chat <span>→</span></button><div class="plaza-social" aria-label="Sapaan cepat"><button type="button" data-emote="😊" aria-label="Senyum">😊</button><button type="button" data-emote="👍" aria-label="Jempol">👍</button><button type="button" data-emote="👋" aria-label="Lambaian">👋</button></div></div>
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
    const avatarName = statsData.avatarCustom?.name || statsData.avatar || 'Zaid';
    const streak = statsData.streak || {current:0, longest:0, completedToday:false};
    const dailyReminder = dailyReminderCard(statsData, streak, profile, avatarName);
    const hero = `
      <section class="portal-dash-hero portal-profile-hero">
        <div class="portal-hero-avatar-wrap"><div class="portal-hero-avatar">${avatarSVG(statsData,avatarName)}</div><span class="portal-hero-avatar-label">${esc(avatarName)}</span></div>
        <div class="portal-profile-copy"><div class="portal-eyebrow">BAGIAN 1 · PETUALANGAN SISWA</div>
          <h1>Halo, ${esc(profile.name)}! 👋<br><span class="welcome-gold">Petualangan belajarmu dimulai!</span></h1>
          <p>Jelajahi dunia Shorofland, temukan pola kata Arab, kumpulkan XP, dan tingkatkan levelmu.</p>
          <div class="portal-profile-meta"><span>🎒 Akun siswa</span><span>📚 Belajar mandiri</span></div>
          <a class="portal-primary-link" href="#plaza-destinations" data-plaza-nav>🏠 Jelajahi Rumah Permainan <span>→</span></a>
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
    const streakPreview = `<section class="portal-streak-preview"><div class="portal-streak-flame">🔥</div><div class="portal-streak-copy"><span class="portal-eyebrow">STREAK HARIAN</span><strong>${Number(streak.current)||0} hari berturut-turut</strong><p>${streak.completedToday?'Misi hari ini sudah selesai. Api tetap menyala!':'Selesaikan minimal satu soal hari ini agar api tetap menyala.'}</p></div><a href="#streak" data-open-streak>Lihat kalender streak →</a></section>`;
    const mission = `<section class="portal-mission"><span class="mission-icon">🌟</span><div><strong>Misi hari ini: selesaikan satu tantangan shorof</strong><p>Setiap permainan berisi 5 soal per misi. Mulai dari permainan favoritmu dan kumpulkan XP untuk menaikkan level.</p></div><a href="#plaza-destinations" data-plaza-nav>Ke rumah permainan →</a></section>`;
    const learningPanel = `<section class="portal-two-col"><div class="portal-panel"><h3>📖 Jalur belajar yang bisa kamu pilih</h3><p>Mulai dari bentuk kata, lanjutkan ke wazan dan bina’, lalu gunakan dhamir untuk mengenali pelaku dalam kalimat.</p><div class="learning-tip-grid"><div class="learning-tip"><strong>01 · Kenali shighat</strong><small>Madhi, mudhari’, amr, dan bentuk lainnya</small></div><div class="learning-tip"><strong>02 · Temukan wazan</strong><small>Enam bab Tsulatsi Mujarrad</small></div><div class="learning-tip"><strong>03 · Klasifikasi bina’</strong><small>Shahih dan mu’tal</small></div><div class="learning-tip"><strong>04 · Cocokkan dhamir</strong><small>Pelaku dan kata ganti</small></div></div></div><div class="portal-panel"><h3>✨ Tips petualangan</h3><p>Jangan terburu-buru memilih jawaban. Perhatikan harakat ‘ain fi’il, posisi huruf asli, dan perubahan bentuk kata. Setiap jawaban yang dikirim membantu menjaga streak harian.</p><a class="portal-secondary" href="#plaza-destinations" data-plaza-nav>Kunjungi rumah permainan →</a></div></section>`;
    const plaza = plazaSection(statsData,profile);
    const adventures = `<section class="portal-adventures" id="adventures"><div class="portal-section-head"><div><h2>Pilihan halaman petualangan</h2><p>Kartu ini adalah katalog bergambar. Untuk bermain, gerakkan avatar di Sāḥat al-Lughah dan datangi rumah permainan.</p></div><span class="plaza-section-note">🔒 Akses melalui plaza</span></div><div class="portal-game-grid">${gameCards()}</div></section>`;
    const html = `<div class="portal-dashboard">${hero}${dailyReminder}${stats}${plaza}${adventures}${streakPreview}${mission}${learningPanel}</div>`;
    page(html,'student-home',animate);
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
  function gameLabel(id){return ({shighat_match:'Shighat Match',shighat_express:'Shighat Express',wazan_puzzle:'Wazan Puzzle',tebak_bina:'Tebak Bina’',word_builder:'Word Builder',wazan_explorer:'Wazan Explorer',dhamir_match:'Dhamir Match',arabic_movie_maker:'Arabic Movie Maker',general_practice:'Latihan Umum',legacy_import:'Riwayat sebelum sinkronisasi'})[id]||String(id||'Permainan');}
  function renderLeaderboardPage(animate=true) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const stats = readStats();
    const entry = {name:profile.name,className:'',xp:stats.xp,score:stats.score,level:stats.level};
    const list = `<div class="portal-rank-row"><span class="portal-rank-medal">🏅</span><div><strong>${esc(entry.name)}</strong><small>Perkembangan akun pribadimu · Level ${Math.floor((Number(entry.xp)||0)/100)+1}</small></div><b>${Number(entry.xp)||0} XP</b></div>`;
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">RUANG PRESTASI PRIBADI</span><h1>🏆 Perkembangan Belajar</h1><p>Halaman ini hanya menampilkan progres akunmu sendiri.</p></section><section class="portal-panel"><div class="portal-section-head"><div><h2>Ringkasan pribadimu</h2><p>XP, level, dan hasil belajarmu.</p></div><a class="portal-secondary" href="#plaza-destinations" data-plaza-nav>Ke rumah permainan →</a></div><div class="portal-rank-list">${list}</div></section><a class="portal-secondary" href="/">← Kembali ke beranda</a></div>`, 'leaderboard-page', animate);
  }
  function chatAvatar(peer) {
    return avatarSVG({avatar:peer.avatar||'Zaid',avatarCustom:peer.avatar_custom||{}},peer.display_name||'Teman');
  }
  function chatTime(value) {
    const date=new Date(value||Date.now());
    return Number.isNaN(date.getTime())?'':date.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
  }
  function appendChatMessage(row) {
    const thread=$('#chat-thread');
    if(!thread || !row?.id || [...thread.children].some(node=>node.dataset.chatMessage===row.id)) return;
    const outgoing=row.sender_id===profile?.id;
    const article=document.createElement('article');
    article.className=`chat-message ${outgoing?'is-outgoing':'is-incoming'}`;
    article.dataset.chatMessage=row.id;
    const bubble=document.createElement('div');bubble.className='chat-message-bubble';
    const body=document.createElement('p');body.textContent=String(row.body||'');
    const meta=document.createElement('div');meta.className='chat-message-meta';
    const time=document.createElement('time');time.textContent=chatTime(row.created_at);
    meta.append(time);
    if(outgoing){const status=document.createElement('span');status.textContent=row.read_at?'✓✓':'✓';status.title=row.read_at?'Dibaca':'Terkirim';meta.append(status);}
    bubble.append(body,meta);article.append(bubble);thread.append(article);
    thread.scrollTop=thread.scrollHeight;
  }
  function renderChatThread(rows) {
    const thread=$('#chat-thread');if(!thread)return;
    thread.innerHTML='';
    if(!rows?.length){
      const empty=document.createElement('div');empty.className='chat-thread-empty';
      empty.innerHTML='<span>🌷</span><strong>Mulai percakapan!</strong><p>Kirim salam atau ajak temanmu belajar shorof bersama.</p>';
      thread.append(empty);return;
    }
    rows.forEach(appendChatMessage);
    thread.scrollTop=thread.scrollHeight;
  }
  function renderChatPeerList() {
    const list=$('#chat-peer-list');if(!list)return;
    const count=$('#chat-contact-count');if(count)count.textContent=String(chatPeers.length);
    if(!chatPeers.length){
      list.innerHTML='<div class="chat-no-peers"><span>🫧</span><strong>Belum ada teman di sini</strong><p>Temanmu akan muncul setelah siswa lain membuat akun ShorofLand.</p></div>';
      return;
    }
    list.innerHTML=chatPeers.map(peer=>{
      const id=esc(peer.user_id),name=esc(peer.display_name||'Siswa ShorofLand'),unread=Number(peer.unread_count)||0;
      const online=chatOnlineIds.has(peer.user_id);
      return `<button type="button" class="chat-peer ${peer.user_id===selectedChatPeerId?'is-selected':''}" data-chat-peer="${id}">
        <span class="chat-peer-avatar">${chatAvatar(peer)}</span><span class="chat-peer-copy"><strong>${name}</strong><small><i class="chat-status-dot ${online?'is-online':''}"></i>${online?'Sedang online':'Siswa ShorofLand'}</small></span>
        ${unread?`<span class="chat-unread-count">${unread>99?'99+':unread}</span>`:'<span class="chat-peer-arrow">›</span>'}
      </button>`;
    }).join('');
  }
  async function refreshChatPeers() {
    if(!window.ShoroCloud?.isReady?.())return;
    try{chatPeers=await window.ShoroCloud.listChatStudents();renderChatPeerList();}
    catch(error){console.warn('[Shorofland] refresh chat contacts:',error);}
  }
  async function openChatConversation(peerId) {
    const peer=chatPeers.find(item=>item.user_id===peerId);
    if(!peer || !window.ShoroCloud?.isReady?.())return;
    selectedChatPeerId=peerId;
    renderChatPeerList();
    const empty=$('#chat-empty-state'),conversation=$('#chat-active-conversation'),header=$('#chat-peer-header'),thread=$('#chat-thread');
    if(empty)empty.hidden=true;if(conversation)conversation.hidden=false;
    if(header)header.innerHTML=`<span class="chat-peer-avatar chat-peer-avatar-large">${chatAvatar(peer)}</span><span><strong>${esc(peer.display_name||'Siswa ShorofLand')}</strong><small>Chat pribadi · hanya kamu dan teman ini</small></span><span class="chat-live-dot" title="Chat realtime"></span>`;
    if(thread)thread.innerHTML='<div class="chat-loading">Menghubungkan percakapan…</div>';
    chatCleanup?.();chatCleanup=null;
    try{
      chatCleanup=window.ShoroCloud.subscribeChatMessages(peerId,row=>{
        if(selectedChatPeerId!==peerId)return;
        appendChatMessage(row);
        if(row.sender_id!==profile?.id){
          window.ShoroCloud.markChatRead(peerId).then(refreshChatPeers).catch(error=>console.warn('[Shorofland] mark chat read:',error));
        }
      },status=>{
        const live=$('.chat-live-dot');
        if(live){live.dataset.state=status==='SUBSCRIBED'?'connected':'connecting';live.title=status==='SUBSCRIBED'?'Terhubung langsung':'Menghubungkan chat…';}
      });
      const rows=await window.ShoroCloud.getChatMessages(peerId);
      if(selectedChatPeerId!==peerId)return;
      renderChatThread(rows);
      await window.ShoroCloud.markChatRead(peerId);
      await refreshChatPeers();
    }catch(error){
      if(thread){thread.innerHTML=`<div class="chat-load-error">${esc(error.message||'Percakapan belum dapat dimuat. Pastikan migrasi chat Supabase sudah dijalankan.')}</div>`;}
    }
  }
  async function renderMessagesPage(animate=true, preferredPeerId='') {
    profile=readProfile();
    if(!profile)return renderLogin(animate);
    chatCleanup?.();chatCleanup=null;presenceCleanup?.();presenceCleanup=null;chatOnlineIds=new Set();chatPeers=[];selectedChatPeerId='';
    const token=++chatRenderToken;
    page(`<div class="portal-action-page chat-page">
      <section class="portal-action-hero chat-hero"><span class="portal-eyebrow">RUANG TEMAN SHOROFLAND</span><h1>💬 Chat Antar Avatar</h1><p>Sapa teman, berbagi semangat, dan belajar bersama. Pesan pribadi hanya dapat dibaca oleh pengirim dan penerimanya.</p></section>
      <section class="chat-workspace">
        <aside class="chat-contact-panel"><div class="chat-contact-heading"><div><h2>Teman Belajar</h2><p>Pilih avatar untuk memulai chat.</p></div><span id="chat-contact-count" class="chat-contact-count">…</span></div>
          <div id="chat-peer-list" class="chat-peer-list"><div class="chat-loading">Memuat daftar teman…</div></div>
        </aside>
        <section class="chat-dialog-panel" aria-label="Percakapan pribadi">
          <div id="chat-empty-state" class="chat-empty-state"><span class="chat-empty-art">💌</span><h2>Ruang ngobrolmu</h2><p>Pilih salah satu avatar di sebelah kiri untuk mulai mengirim pesan.</p><div class="chat-empty-chips"><span>😊 Saling menyapa</span><span>📚 Belajar bersama</span><span>✨ Berbagi semangat</span></div></div>
          <div id="chat-active-conversation" hidden><div id="chat-peer-header" class="chat-dialog-header"></div><div id="chat-thread" class="chat-thread" aria-live="polite"></div>
            <form id="chat-compose-form" class="chat-compose"><textarea id="chat-compose-input" maxlength="500" rows="2" placeholder="Tulis pesan untuk temanmu…" aria-label="Tulis pesan" required></textarea><button type="submit"><span>Kirim</span> <b>➤</b></button></form>
            <p class="chat-privacy-note">🔒 Percakapan ini bersifat pribadi antara dua siswa.</p>
          </div>
        </section>
      </section>
      <a class="portal-secondary" href="/">← Kembali ke beranda</a>
    </div>`, 'messages-page', animate);
    if(!window.ShoroCloud?.isReady?.()){
      const list=$('#chat-peer-list');if(list)list.innerHTML='<div class="chat-load-error">Fitur chat memerlukan koneksi akun siswa melalui Supabase.</div>';
      return;
    }
    try{
      presenceCleanup=window.ShoroCloud.subscribeChatPresence(ids=>{chatOnlineIds=new Set(ids||[]);renderChatPeerList();});
      chatPeers=await window.ShoroCloud.listChatStudents();
      if(token!==chatRenderToken)return;
      renderChatPeerList();
      if(preferredPeerId && chatPeers.some(peer=>peer.user_id===preferredPeerId)) await openChatConversation(preferredPeerId);
    }catch(error){
      const list=$('#chat-peer-list');if(list)list.innerHTML=`<div class="chat-load-error">${esc(error.message||'Daftar teman belum dapat dimuat. Jalankan migrasi chat di Supabase terlebih dahulu.')}</div>`;
    }
  }
  async function renderSettingsPage(animate=true) {
    profile=readProfile(); if(!profile) return renderLogin(animate); header();
    const music=window.ShoroAudio?.isMusicEnabled?.()??true;
    let prefs={email_activity:true,email_reminder:true,push_enabled:false};
    let prefsError='';
    if(window.ShoroCloud?.isReady?.()){try{prefs=await window.ShoroCloud.getNotificationPreferences();}catch(error){prefsError=error.message||'Pengaturan notifikasi belum dapat dibaca.';}}
    const cloudNote=window.ShoroCloud?.isReady?.()?'Pengaturan notifikasi disimpan pada akun siswa.':'Notifikasi cloud belum aktif. Pengaturan lokal tetap tersedia.';
    const pushPermission=('Notification' in window)?Notification.permission:'tidak didukung';
    const preference=(key,label,desc)=>`<label class="portal-notif-option"><span><strong>${label}</strong><small>${desc}</small></span><input type="checkbox" data-notif-pref="${key}" ${prefs[key]?'checked':''} ${window.ShoroCloud?.isReady?.()?'':'disabled'}></label>`;
    page(`<div class="portal-action-page"><section class="portal-action-hero"><span class="portal-eyebrow">PENGATURAN AKUN SISWA</span><h1>⚙️ Pengaturan</h1><p>Atur musik, pengingat belajar, dan notifikasi untuk akunmu.</p></section>
      <section class="portal-panel"><div class="portal-setting-row"><div><strong>Musik latar</strong><small>Musik beranda dan gameplay. Efek jawaban tetap terpisah.</small></div><button type="button" class="portal-toggle" data-setting-music aria-pressed="${music}">${music?'Musik ON':'Musik OFF'}</button></div>
      <div class="portal-setting-row"><div><strong>Profil aktif</strong><small>${esc(profile.name)} · Siswa · ${esc(profile.email||'')}</small></div><span>✓ Aktif</span></div>
      <div class="portal-setting-row"><div><strong>Avatar Studio</strong><small>Ganti karakter, kostum, dan simpan outfit.</small></div><a class="portal-action-button" href="/arena/?launch=1#avatars">Buka Avatar Studio →</a></div></section>
      <section class="portal-panel"><div class="portal-section-head"><div><h2>🔔 Notifikasi pribadi</h2><p>${esc(cloudNote)}</p></div></div>${prefsError?`<p class="portal-error">${esc(prefsError)}</p>`:''}
        <div class="portal-notification-settings">${preference('email_activity','Email aktivitas belajar','Kirim ringkasan setelah kamu menyelesaikan latihan.')+preference('email_reminder','Pengingat harian','Ingatkan melalui email jika belum ada aktivitas belajar hari ini.')+preference('push_enabled','Web Push pada perangkat ini',`Izin browser: ${pushPermission}. Notifikasi hanya dikirim ke perangkat dan akunmu.`)}</div>
        <p class="portal-muted">Progres dan pengingat ini bersifat pribadi dan hanya ditampilkan pada akunmu.</p>
      </section>
      <section class="portal-panel"><div class="portal-setting-row"><div><strong>Keluar akun</strong><small>Sesi Supabase ditutup. Progres pribadimu tetap tersimpan pada akunmu.</small></div><button type="button" class="portal-action-button" data-portal-action="logout">Keluar</button></div></section>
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
    const chatPeerButton=event.target.closest('[data-chat-peer]');
    if(chatPeerButton){event.preventDefault();openChatConversation(chatPeerButton.dataset.chatPeer);return;}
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
    const streakLink = event.target.closest('[data-portal-streak], [data-open-streak]');
    if (streakLink) { event.preventDefault(); renderStreakPage(true); return; }
    const arenaNav = event.target.closest('[data-arena-nav]');
    if (arenaNav) {
      event.preventDefault();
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
    if(form.id!=='chat-compose-form')return;
    event.preventDefault();
    const input=$('#chat-compose-input'),value=String(input?.value||'').trim(),peerId=selectedChatPeerId;
    if(!value||!peerId)return;
    const button=form.querySelector('button');if(button)button.disabled=true;
    try{
      const row=await window.ShoroCloud.sendChatMessage(peerId,value);
      appendChatMessage(row);input.value='';
    }catch(error){
      const thread=$('#chat-thread');if(thread){const note=document.createElement('div');note.className='chat-load-error';note.textContent=error.message||'Pesan belum dapat dikirim.';thread.append(note);thread.scrollTop=thread.scrollHeight;}
    }finally{if(button)button.disabled=false;input?.focus();}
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
  else if (profile) renderDashboard(false); else renderLogin(false);
})();
