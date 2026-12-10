/* Shorof Land audio manager: persistent music control + independent answer effects. */
(() => {
  'use strict';
  const AUDIO_ROOT = '/assets/audio/';
  const HOME_TRACK = AUDIO_ROOT + '01-ceria-beranda-destinasi.mp3';
  const GAME_TRACK = AUDIO_ROOT + '02-ceria-gameplay.mp3';
  const EFFECTS = {
    correct: AUDIO_ROOT + '01-jawaban-benar.mp3',
    wrong: AUDIO_ROOT + 'jawaban-salah-tetott-tegas.mp3'
  };
  const MUSIC_KEY = 'shorof-audio-music-enabled-v2';
  const music = new Audio();
  music.preload = 'auto'; music.loop = true; music.volume = 0.24; music.playsInline = true;
  let currentTrack = '';
  let unlocked = false;
  let musicEnabled = true;
  try {
    unlocked = sessionStorage.getItem('shorof-audio-unlocked-v1') === '1';
    const saved = localStorage.getItem(MUSIC_KEY);
    if (saved === '0') musicEnabled = false;
  } catch (_) {}
  const effectPlayers = Object.fromEntries(Object.entries(EFFECTS).map(([key, src]) => {
    const audio = new Audio(src); audio.preload = 'auto'; audio.volume = 0.92; audio.playsInline = true;
    return [key, audio];
  }));
  let toggle = null;
  function desiredTrack() {
    const inArena = /^\/arena(?:\/|$)/.test(location.pathname);
    const hasGameRoute = inArena && Boolean(location.hash && location.hash !== '#');
    return hasGameRoute ? GAME_TRACK : HOME_TRACK;
  }
  function updateToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(musicEnabled));
    toggle.setAttribute('aria-label', musicEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar');
    toggle.title = musicEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar';
    toggle.innerHTML = `<span class="shoro-music-symbol" aria-hidden="true">${musicEnabled ? '♫' : '🔇'}</span><span>Musik ${musicEnabled ? 'ON' : 'OFF'}</span>`;
    toggle.classList.toggle('is-off', !musicEnabled);
  }
  function selectTrack() {
    const next = desiredTrack();
    if (next !== currentTrack) {
      currentTrack = next; music.pause(); music.src = next; music.load();
    }
    if (musicEnabled && unlocked && !document.hidden) {
      const attempt = music.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
    } else music.pause();
    updateToggle();
  }
  function unlock() {
    unlocked = true;
    try { sessionStorage.setItem('shorof-audio-unlocked-v1', '1'); } catch (_) {}
    if (musicEnabled) selectTrack();
  }
  function setMusicEnabled(enabled) {
    musicEnabled = !!enabled;
    try { localStorage.setItem(MUSIC_KEY, musicEnabled ? '1' : '0'); } catch (_) {}
    if (musicEnabled) {
      if (!unlocked) unlock(); else selectTrack();
    } else music.pause();
    updateToggle();
    try { window.dispatchEvent(new CustomEvent('shorof:music-toggle', { detail: { enabled: musicEnabled } })); } catch (_) {}
    return musicEnabled;
  }
  function createToggle() {
    if (!document.body || toggle) return;
    toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'shoro-music-toggle';
    toggle.addEventListener('click', () => setMusicEnabled(!musicEnabled));
    document.body.appendChild(toggle); updateToggle();
  }
  function playEffect(kind) {
    const audio = effectPlayers[kind]; if (!audio) return false;
    try { audio.pause(); audio.currentTime = 0; const attempt = audio.play(); if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {}); return true; }
    catch (_) { return false; }
  }
  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('hashchange', selectTrack);
  window.addEventListener('pageshow', selectTrack);
  window.addEventListener('pagehide', () => music.pause());
  document.addEventListener('visibilitychange', () => { if (document.hidden) music.pause(); else selectTrack(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', createToggle, { once: true }); else createToggle();
  window.ShoroAudio = { playEffect, refresh: selectTrack, setMusicEnabled, isMusicEnabled: () => musicEnabled, toggleMusic: () => setMusicEnabled(!musicEnabled) };
  selectTrack();
})();
