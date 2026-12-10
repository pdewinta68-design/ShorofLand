/* Shorof Land Plaza — local NPC interactions, gate, emotes and four-direction movement. */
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
    let x = 50, y = 78, facing = 'down', walkTimer = 0, emoteTimer = 0, gateOpen = false;
    const positions = { up:[0,-3.2], down:[0,3.2], left:[-3.2,0], right:[3.2,0] };
    const faceScale = {left:-1,right:1,up:1,down:1};
    function say(text) { if (chat) chat.textContent = text; }
    function render() {
      player.style.left = `${x}%`;
      player.style.top = `${y}%`;
      player.style.setProperty('--plaza-face-scale', faceScale[facing] || 1);
      player.dataset.facing = facing;
    }
    function move(direction) {
      const delta = positions[direction];
      if (!delta || (modal && !modal.hidden)) return;
      facing = direction;
      x = Math.max(8, Math.min(92, x + delta[0]));
      y = Math.max(28, Math.min(86, y + delta[1]));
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
    cleanup = () => {
      world.removeEventListener('click', click);
      world.removeEventListener('pointerdown', focusWorld);
      document.removeEventListener('keydown', keydown);
      window.clearTimeout(walkTimer); window.clearTimeout(emoteTimer);
    };
  }
  window.ShoroPlaza = { mount };
})();
