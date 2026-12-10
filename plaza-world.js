/* Shorof Land Plaza — local NPC interactions, gate, emotes, NPC wandering, and collision-safe movement. */
(() => {
  'use strict';
  let cleanup = null;
  const messages = {
    'Guru Ahmad':'Assalamu’alaikum! Siap mengerjakan tantangan hari ini? Pilih permainan setelah gerbang dibuka.',
    'Maryam':'Ayo kita belajar shorof bersama! Aku sedang berlatih mengenali shighat.',
    'Fatimah':'Perhatikan harakat ‘ain fi’il, ya. Itu membantu menentukan bab wazan.',
    'Aisyah':'Semangat! Selesaikan satu misi agar api streak-mu tetap menyala.',
    'Bilal':'Aku suka Wazan Puzzle. Yuk susun huruf Fa’, ‘Ain, dan Lam Fi’il!',
    'Ali':'Kalau sudah siap, coba tantangan Wazan Jungle Adventure!',
    'Rafi':'Jangan lupa kumpulkan XP dari setiap jawaban yang benar.',
    'Salma':'Ayo rawat kebun kata di Word Builder!',
    'Nabila':'Kita bisa belajar sambil bermain. Semangat!',
    'Zakiyah':'Aku suka belajar dhamir dengan gambar karakter.',
    'Hafiz':'Ayo mulai petualangan kita di Shorofland!'
  };

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function distance(a, b) { return Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0)); }
  function parsePercent(value, fallback = 0) {
    const num = parseFloat(String(value || '').replace('%', ''));
    return Number.isFinite(num) ? num : fallback;
  }
  function rectContains(rect, point, margin = 0) {
    return point.x > rect.x1 - margin && point.x < rect.x2 + margin && point.y > rect.y1 - margin && point.y < rect.y2 + margin;
  }

  function mount(root, profile) {
    cleanup?.();
    const world = root?.querySelector('[data-plaza-world]');
    if (!world) return;
    const player = world.querySelector('[data-plaza-player]');
    const chat = world.querySelector('[data-plaza-chat]');
    const modal = world.querySelector('[data-roster-modal]');
    const gateLabel = world.querySelector('[data-gate-label]');
    const gateButton = world.querySelector('[data-plaza-action="gate"]');
    if (!player) return;

    const npcNodes = [...world.querySelectorAll('[data-npc]')];
    const npcState = npcNodes.map((node, index) => {
      const base = { x: parsePercent(node.style.left), y: parsePercent(node.style.top) };
      node.dataset.baseX = String(base.x);
      node.dataset.baseY = String(base.y);
      node.style.transition = 'left .42s ease, top .42s ease';
      node.style.zIndex = String(Math.round(base.y * 10));
      return { node, name: node.dataset.npc || `NPC ${index+1}`, base };
    });

    let x = 50, y = 78, facing = 'down', walkTimer = 0, emoteTimer = 0, gateOpen = false, roamTimer = 0;
    const positions = { up:[0,-2.9], down:[0,2.9], left:[-2.9,0], right:[2.9,0] };
    const faceScale = {left:-1,right:1,up:1,down:1};

    const blockers = [
      { name:'rumah-kiri', x1: 5, x2: 28, y1: 31, y2: 70 },
      { name:'tenda-kanan', x1: 78, x2: 95, y1: 33, y2: 64 },
      { name:'air-mancur', x1: 0, x2: 16, y1: 77, y2: 96 },
      { name:'bangku-kiri', x1: 21, x2: 33, y1: 73, y2: 84 },
      { name:'bangku-kanan', x1: 76, x2: 89, y1: 73, y2: 84 },
      { name:'papan-kelas', x1: 81, x2: 94, y1: 43, y2: 58 },
      { name:'gerbang-bawah', x1: 42, x2: 61, y1: 83, y2: 96 }
    ];

    function say(text) { if (chat) chat.textContent = text; }

    function currentNpcPoints() {
      return npcState.map(entry => ({
        name: entry.name,
        node: entry.node,
        x: parsePercent(entry.node.style.left, entry.base.x),
        y: parsePercent(entry.node.style.top, entry.base.y)
      }));
    }

    function validPosition(next) {
      if (next.x < 8 || next.x > 92 || next.y < 29 || next.y > 86) return false;
      if (blockers.some(rect => rectContains(rect, next, 1.4))) return false;
      const collision = currentNpcPoints().some(npc => distance(npc, next) < 7.5);
      if (collision) return false;
      return true;
    }

    function updatePlayerLayer() {
      player.style.zIndex = String(Math.round(y * 10));
    }

    function render() {
      player.style.left = `${x}%`;
      player.style.top = `${y}%`;
      player.style.setProperty('--plaza-face-scale', faceScale[facing] || 1);
      player.dataset.facing = facing;
      updatePlayerLayer();
    }

    function blockedFeedback() {
      say('Jalan tertutup. Coba geser ke arah lain agar tidak menabrak teman atau bangunan plaza.');
    }

    function move(direction) {
      const delta = positions[direction];
      if (!delta || (modal && !modal.hidden)) return;
      facing = direction;
      const candidate = { x: clamp(x + delta[0], 8, 92), y: clamp(y + delta[1], 29, 86) };
      if (!validPosition(candidate)) {
        render();
        blockedFeedback();
        return;
      }
      x = candidate.x;
      y = candidate.y;
      render();
      player.classList.add('is-walking');
      window.clearTimeout(walkTimer);
      walkTimer = window.setTimeout(() => player.classList.remove('is-walking'), 310);
      say('Kamu sedang menjelajahi plaza. Ketuk teman untuk menyapa atau pilih pintu tujuan.');
    }

    function showRoster() { if (modal) { modal.hidden = false; modal.querySelector('[data-roster-close]')?.focus(); } }
    function hideRoster() { if (modal) modal.hidden = true; }

    function emote(symbol) {
      player.dataset.emote = symbol;
      player.classList.remove('is-emoting');
      void player.offsetWidth;
      player.classList.add('is-emoting');
      window.clearTimeout(emoteTimer);
      emoteTimer = window.setTimeout(() => player.classList.remove('is-emoting'), 1200);
      const text = symbol === '👋' ? 'Kamu melambaikan tangan kepada teman-teman.' : symbol === '👍' ? 'Kamu memberi jempol. Semangat belajar!' : symbol === '😊' ? 'Kamu tersenyum kepada teman-teman.' : 'Kamu membuka sapaan untuk teman-teman.';
      say(text);
    }

    function navigate(url) { if (window.ShoroBookTurn?.navigate) window.ShoroBookTurn.navigate(url); else location.href = url; }
    function navigateGame(hash, present = false) {
      const role = profile?.role === 'guru';
      const query = present && role ? '?present=1&launch=1' : '?launch=1';
      navigate(`/arena/${query}${hash || '#g0'}`);
    }

    function action(name) {
      if (name === 'roster') { showRoster(); return; }
      if (name === 'gate') {
        gateOpen = !gateOpen;
        world.dataset.gate = gateOpen ? 'open' : 'closed';
        if (gateLabel) { gateLabel.textContent = gateOpen ? '🔓 Gerbang terbuka' : '🔒 Gerbang tertutup'; gateLabel.classList.toggle('is-open', gateOpen); }
        if (gateButton) gateButton.innerHTML = gateOpen ? '🔒 <span>Tutup Pintu</span>' : '🔓 <span>Buka Pintu</span>';
        say(gateOpen ? 'Gerbang terbuka! Kamu bisa masuk ke Arena Game melalui kartu petualangan.' : 'Gerbang ditutup kembali.');
        return;
      }
      if (name === 'quiz') {
        if (profile?.role === 'guru') { say('Kuis kelas dibuka dalam mode proyektor. Karakter plaza tetap berupa NPC lokal.'); navigateGame('#g0', true); }
        else say('Area tunggu kelas siap. Guru dapat memulai kuis; kamu juga bisa berlatih mandiri dari kartu Arena Game.');
        return;
      }
      if (name === 'room') { say('Pintu Plaza Belajar terbuka. Mari mulai dari Shighat Match.'); navigateGame('#g0', profile?.role === 'guru'); return; }
      if (name === 'class') { say('Area kelas Wazan siap. Pilih tantangan enam bab wazan.'); navigateGame('#g4', profile?.role === 'guru'); return; }
      if (name === 'board') { say('Papan informasi: enam bab Tsulatsi Mujarrad tersedia di Wazan Jungle Adventure.'); navigateGame('#g4', profile?.role === 'guru'); return; }
      if (name === 'shop') { say('Membuka ruang ganti Avatar Studio. Kostum tersimpan pada profil aktif.'); navigate('/arena/?launch=1#avatars'); return; }
    }

    function moveNpc(entry) {
      const base = entry.base;
      const current = { x: parsePercent(entry.node.style.left, base.x), y: parsePercent(entry.node.style.top, base.y) };
      const tries = [
        { x: base.x + (Math.random() * 5 - 2.5), y: base.y + (Math.random() * 3 - 1.5) },
        { x: base.x, y: base.y },
        { x: current.x + (Math.random() * 3 - 1.5), y: current.y + (Math.random() * 2 - 1) }
      ];
      const target = tries.find(candidate => {
        const point = { x: clamp(candidate.x, 10, 90), y: clamp(candidate.y, 34, 84) };
        if (distance(point, { x, y }) < 8.5) return false;
        if (blockers.some(rect => rectContains(rect, point, 1.2))) return false;
        return npcState.every(other => other === entry || distance(point, {
          x: parsePercent(other.node.style.left, other.base.x),
          y: parsePercent(other.node.style.top, other.base.y)
        }) >= 6.4);
      });
      if (!target) return;
      const next = { x: clamp(target.x, 10, 90), y: clamp(target.y, 34, 84) };
      entry.node.classList.add('is-walking');
      entry.node.style.left = `${next.x}%`;
      entry.node.style.top = `${next.y}%`;
      entry.node.style.zIndex = String(Math.round(next.y * 10));
      window.setTimeout(() => entry.node.classList.remove('is-walking'), 420);
    }

    function startNpcRoaming() {
      roamTimer = window.setInterval(() => {
        const pool = npcState.filter(entry => !entry.node.matches(':hover,:focus-visible'));
        if (!pool.length) return;
        const steps = Math.max(1, Math.min(3, Math.floor(Math.random() * 3) + 1));
        for (let i = 0; i < steps; i += 1) moveNpc(pool[Math.floor(Math.random() * pool.length)]);
      }, 2200);
    }

    function click(event) {
      const close = event.target.closest('[data-roster-close]');
      if (close) { hideRoster(); return; }
      if (modal && event.target === modal) { hideRoster(); return; }
      const npc = event.target.closest('[data-npc]');
      if (npc) {
        const name = npc.dataset.npc || 'Teman';
        say(`${name}: ${messages[name] || 'Ayo belajar bersama di Shorofland!'}`);
        return;
      }
      const emoteButton = event.target.closest('[data-emote]');
      if (emoteButton) { emote(emoteButton.dataset.emote); return; }
      const control = event.target.closest('[data-move]');
      if (control) { move(control.dataset.move); return; }
      const actionButton = event.target.closest('[data-plaza-action]');
      if (actionButton) { action(actionButton.dataset.plazaAction); return; }
      const jump = event.target.closest('[data-plaza-jump]');
      if (jump) {
        const target = jump.dataset.plazaJump;
        if (target === 'home') { window.scrollTo({top:0,behavior:'smooth'}); return; }
        if (target === 'games') { root.querySelector('#adventures')?.scrollIntoView({behavior:'smooth',block:'start'}); return; }
        if (target === 'plaza') { world.focus({preventScroll:true}); say('Kamu berada di Plaza Belajar Shorofland.'); return; }
      }
      if (event.target.closest('[data-plaza-player]')) say('Itu avatarmu! Gunakan tombol arah atau WASD untuk berjalan.');
    }

    function keydown(event) {
      if (!world.isConnected) return;
      if (modal && !modal.hidden) { if (String(event.key||'').toLowerCase()==='escape') hideRoster(); return; }
      const target = event.target;
      if (target && target.closest && target.closest('input,textarea,select,[contenteditable="true"]')) return;
      if (!(world === document.activeElement || world.contains(document.activeElement))) return;
      const key = String(event.key || '').toLowerCase();
      const direction = key === 'arrowup' || key === 'w' ? 'up' : key === 'arrowdown' || key === 's' ? 'down' : key === 'arrowleft' || key === 'a' ? 'left' : key === 'arrowright' || key === 'd' ? 'right' : '';
      if (direction) { event.preventDefault(); move(direction); }
      if (key === 'escape') hideRoster();
    }

    function focusWorld() { world.focus({preventScroll:true}); }

    world.addEventListener('click', click);
    world.addEventListener('pointerdown', focusWorld);
    document.addEventListener('keydown', keydown);
    render();
    startNpcRoaming();

    cleanup = () => {
      world.removeEventListener('click', click);
      world.removeEventListener('pointerdown', focusWorld);
      document.removeEventListener('keydown', keydown);
      window.clearTimeout(walkTimer);
      window.clearTimeout(emoteTimer);
      window.clearInterval(roamTimer);
    };
  }

  window.ShoroPlaza = { mount };
})();
