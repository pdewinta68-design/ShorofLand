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
    {icon:'🎣',name:'Shighat Match',desc:'Dua permainan: Shighat Fishing dan Shighat Express.',hash:'#g0',tag:'Shighat'},
    {icon:'🚂',name:'Wazan Puzzle',desc:'5 soal singkat menyusun huruf Fa’, ‘Ain, dan Lam Fi’il.',hash:'#g1',tag:'Akar kata'},
    {icon:'🔎',name:'Tebak Bina’',desc:'Latihan Mudha’af, Mahmuz, Mitsal/Ajwaf, Naqis/Lafif.',hash:'#g2',tag:'Klasifikasi'},
    {icon:'🌻',name:'Word Builder',desc:'Rawat kebun kata dan pelajari enam bab Tsulatsi Mujarrad.',hash:'#g3',tag:'Kebun'},
    {icon:'🌿',name:'Wazan Explorer: Jungle Adventure',desc:'Jelajahi enam zona bab wazan, lempar dadu, dan selesaikan 10 tantangan.',hash:'#g4',tag:'Petualangan'},
    {icon:'👥',name:'Dhamir Match',desc:'5 soal acak mencocokkan dhamir dengan pelaku.',hash:'#g6',tag:'Dhamir'},
    {icon:'🎬',name:'Arabic Movie Maker',desc:'Susun kalimat dan hidupkan enam adegan.',hash:'#movie-maker',tag:'Cerita'},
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

  function header() {
    if (!profile) { userbar.innerHTML=''; return; }
    const label = profile.role === 'guru' ? 'GURU' : 'SISWA';
    userbar.innerHTML = `<span class="portal-user-chip" title="${esc(profile.email||'')}"><i class="portal-role-dot"></i><b>${label}</b> · ${esc(profile.name)} <small>${esc(profile.email||'')}</small></span><button type="button" data-logout>Keluar</button>`;
    const out = $('[data-logout]', userbar);
    if (out) out.addEventListener('click', logout);
  }
  function page(html, view, animate=true) {
    const render = () => { root.innerHTML = html; root.dataset.view = view; };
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
        <div class="portal-note"><b>Info akun siswa:</b> gunakan email yang sama setiap kali masuk agar XP, skor, level, nilai, koin, dan bintang kembali ke profilmu. Email menjadi identitas profil yang berbeda untuk setiap siswa pada browser/perangkat ini. Versi ini belum memverifikasi email dan belum menyinkronkan akun antarperangkat; untuk login online yang aman diperlukan Supabase Auth.</div>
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
    return games.map(g => `<a class="portal-game-card" href="/arena/?launch=1${g.hash}"><span class="portal-game-tag">${g.tag}</span><span class="portal-game-icon">${g.icon}</span><h3>${g.name}</h3><p>${g.desc}</p><strong>Mulai bermain →</strong></a>`).join('');
  }
  function renderDashboard(animate=false) {
    profile = readProfile();
    if (!profile) return renderLogin(animate);
    header();
    const statsData = readStats();
    const xp = Number(statsData.xp)||0, level = Math.floor(xp/100)+1, progress = xp%100;
    const score = Number(statsData.score)||0, nilai = Number(statsData.nilai)||0;
    const coins = Number(statsData.coins)||0, stars = Number(statsData.stars)||0;
    const isTeacher = profile.role === 'guru';
    const resume = '/arena/';
    const hero = isTeacher ? `
      <section class="portal-dash-hero"><div><div class="portal-eyebrow">RUANG GURU · TEACHING MODE</div><h1>Selamat datang,<br>${esc(profile.name)}.</h1><p>Siapkan sesi belajar, tampilkan permainan di layar kelas, dan gunakan arena sebagai media pembelajaran shorof yang interaktif.</p><a class="portal-primary-link" href="/arena/?present=1">🖥 Buka mode presentasi <span>→</span></a></div><div class="portal-book-badge">🧑‍🏫</div></section>` : `
      <section class="portal-dash-hero"><div><div class="portal-eyebrow">PETUALANGAN BELAJAR · SISWA ${profile.className||''}</div><h1>Halo, ${esc(profile.name)}!<br><span style="color:#f2d28d">Buku petualanganmu menunggu.</span></h1><p>Jelajahi permainan, temukan pola kata Arab, kumpulkan XP, dan naikkan levelmu satu halaman demi satu halaman.</p><a class="portal-primary-link" href="${resume}">📖 Masuk ke Arena Game <span>→</span></a></div><div class="portal-book-badge">📚</div></section>`;
    const stats = `<section class="portal-stats">
      <div class="portal-stat"><span>XP terkumpul</span><strong>${xp}</strong><small>Poin pengalaman</small></div>
      <div class="portal-stat"><span>Level</span><strong>${level}</strong><small>${progress}/100 XP menuju level berikutnya</small><div class="portal-level-track"><span style="width:${progress}%"></span></div></div>
      <div class="portal-stat"><span>Skor</span><strong>${score}</strong><small>Akumulasi poin jawaban benar</small></div>
      <div class="portal-stat"><span>Nilai</span><strong>${nilai}%</strong><small>${Number(statsData.totalCorrect)||0}/${Number(statsData.totalAnswered)||0} jawaban benar</small></div>
      <div class="portal-stat"><span>Koin</span><strong>🪙 ${coins}</strong><small>Hadiah petualangan</small></div>
      <div class="portal-stat"><span>Bintang</span><strong>⭐ ${stars}</strong><small>Pencapaian terkumpul</small></div>
    </section>`;
    const streak = statsData.streak || {current:0, longest:0, completedToday:false};
    const streakPreview = isTeacher ? '' : `<section class="portal-streak-preview"><div class="portal-streak-flame">🔥</div><div class="portal-streak-copy"><span class="portal-eyebrow">STREAK HARIAN</span><strong>${Number(streak.current)||0} hari berturut-turut</strong><p>${streak.completedToday?'Misi hari ini sudah selesai. Api tetap menyala!':'Selesaikan minimal satu soal hari ini agar api tetap menyala.'}</p></div><a href="#streak" data-open-streak>Lihat kalender streak →</a></section>`;
    const mission = isTeacher ? `<section class="portal-mission"><span class="mission-icon">🧭</span><div><strong>Rancang alur belajar hari ini</strong><p>Pilih satu permainan untuk pembuka, latihan inti, atau penguatan materi di kelas.</p></div><a href="/arena/">Pilih permainan →</a></section>` : `<section class="portal-mission"><span class="mission-icon">🌟</span><div><strong>Misi hari ini: selesaikan satu tantangan shorof</strong><p>Mulai dari permainan favoritmu dan kumpulkan XP untuk menaikkan level.</p></div><a href="/arena/">Ambil misi →</a></section>`;
    const teacherPanel = isTeacher ? `<section class="portal-two-col"><div class="portal-panel"><h3>🧑‍🏫 Peralatan mengajar</h3><p>Gunakan permainan sebagai pemantik, latihan bersama, atau evaluasi cepat. Pilih satu arena lalu tampilkan di layar kelas.</p><div class="teacher-tools"><a class="teacher-tool" href="/arena/?present=1&launch=1#g0"><strong>🎣 Pemanasan shighat</strong><small>Mulai dengan pengenalan bentuk kata</small></a><a class="teacher-tool" href="/arena/?present=1&launch=1#g1"><strong>🚂 Akar kata & wazan</strong><small>Latihan Fa’, ‘Ain, dan Lam Fi’il</small></a><a class="teacher-tool" href="/arena/?present=1&launch=1#g2"><strong>🔎 Klasifikasi bina’</strong><small>Identifikasi jenis bina’</small></a><a class="teacher-tool" href="/arena/?present=1&launch=1#movie-maker"><strong>🎬 Susun adegan Arab</strong><small>Aktivitas kalimat kontekstual</small></a></div></div><div class="portal-panel portal-guide"><h3>📘 Panduan guru</h3><details open><summary>Alur sesi 15–20 menit</summary><p>Awali dengan contoh kata, demonstrasikan cara bermain, beri waktu siswa mencoba, lalu minta siswa menjelaskan alasan pemilihan wazan atau klasifikasi.</p></details><details><summary>Ide penguatan materi</summary><p>Gunakan Wazan Jungle Adventure untuk enam bab, Kereta Huruf Fi’il untuk posisi huruf akar, dan Dhamir Match untuk menghubungkan pelaku dengan kata ganti.</p></details><details><summary>Catatan penggunaan</summary><p>Profil guru saat ini tersimpan lokal. Belum ada sinkronisasi daftar siswa atau rekap nilai ant perangkat.</p></details></div></section>` : `<section class="portal-two-col"><div class="portal-panel"><h3>📖 Jalur belajar yang bisa kamu pilih</h3><p>Mulai dari bentuk kata, lanjutkan ke wazan dan bina’, lalu gunakan dhamir untuk mengenali pelaku dalam kalimat.</p><div class="teacher-tools"><div class="teacher-tool"><strong>01 · Kenali shighat</strong><small>Madhi, mudhari’, amr, dan bentuk lainnya</small></div><div class="teacher-tool"><strong>02 · Temukan wazan</strong><small>Enam bab Tsulatsi Mujarrad</small></div><div class="teacher-tool"><strong>03 · Klasifikasi bina’</strong><small>Shahih dan mu’tal</small></div><div class="teacher-tool"><strong>04 · Cocokkan dhamir</strong><small>Pelaku dan kata ganti</small></div></div></div><div class="portal-panel"><h3>✨ Tips petualangan</h3><p>Jangan terburu-buru memilih jawaban. Perhatikan harakat ‘ain fi’il, posisi huruf asli, dan perubahan bentuk kata. Setiap jawaban benar membantumu mengumpulkan XP.</p><a class="portal-secondary" href="/arena/">Masuk ke semua permainan →</a></div></section>`;
    const html = `<div class="portal-dashboard">${hero}${stats}${streakPreview}${mission}${teacherPanel}<section><div class="portal-section-head"><div><h2>${isTeacher?'Pilih permainan untuk kelas':'Pilih halaman petualangan'}</h2><p>${isTeacher?'Mulai atau tampilkan permainan untuk peserta didik.':'Pilih salah satu permainan dan mulai kumpulkan XP.'}</p></div><a class="portal-secondary" href="/arena/">Lihat semua →</a></div><div class="portal-game-grid">${gameCards()}</div></section></div>`;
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
      <section class="portal-reward-note"><strong>🎁 Hadiah misi harian</strong><p>Setelah menyelesaikan soal pertama setiap hari, kamu memperoleh +5 koin dan +1 bintang. Pencapaian streak tertentu memberikan bonus tambahan.</p></section>
    </div>`;
    page(html, 'streak-page', animate);
  }

  function logout() {
    try { localStorage.removeItem(KEY); } catch (_) {}
    profile = null;
    renderLogin(true);
  }
  document.addEventListener('click', (event) => {
    const streakLink = event.target.closest('[data-portal-streak], [data-open-streak]');
    if (streakLink) { event.preventDefault(); renderStreakPage(true); return; }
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
