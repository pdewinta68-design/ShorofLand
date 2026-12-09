/* Shorof Land MP3 audio manager. Music begins after the first user gesture (browser autoplay policy). */
(() => {
  'use strict';
  const AUDIO_ROOT = '/assets/audio/';
  const HOME_TRACK = AUDIO_ROOT + '01-ceria-beranda-destinasi.mp3';
  const GAME_TRACK = AUDIO_ROOT + '02-ceria-gameplay.mp3';
  const EFFECTS = {
    correct: AUDIO_ROOT + '01-jawaban-benar.mp3',
    wrong: AUDIO_ROOT + 'jawaban-salah-tetott-tegas.mp3'
  };
  const music = new Audio();
  music.preload = 'auto';
  music.loop = true;
  music.volume = 0.24;
  music.playsInline = true;
  let currentTrack = '';
  let unlocked = false;
  try { unlocked = sessionStorage.getItem('shorof-audio-unlocked-v1') === '1'; } catch (_) {}

  const effectPlayers = Object.fromEntries(Object.entries(EFFECTS).map(([key, src]) => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = 0.92;
    audio.playsInline = true;
    return [key, audio];
  }));

  function desiredTrack() {
    const inArena = /^\/arena(?:\/|$)/.test(location.pathname);
    const hasGameRoute = inArena && Boolean(location.hash && location.hash !== '#');
    return hasGameRoute ? GAME_TRACK : HOME_TRACK;
  }
  function selectTrack() {
    const next = desiredTrack();
    if (next !== currentTrack) {
      currentTrack = next;
      music.pause();
      music.src = next;
      music.load();
    }
    if (unlocked && !document.hidden) {
      const attempt = music.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
    }
  }
  function unlock() {
    unlocked = true;
    try { sessionStorage.setItem('shorof-audio-unlocked-v1', '1'); } catch (_) {}
    selectTrack();
  }
  function playEffect(kind) {
    const audio = effectPlayers[kind];
    if (!audio) return false;
    try {
      audio.pause();
      audio.currentTime = 0;
      const attempt = audio.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
      return true;
    } catch (_) { return false; }
  }

  document.addEventListener('pointerdown', unlock, {capture:true, passive:true});
  document.addEventListener('keydown', unlock, {capture:true});
  document.addEventListener('touchstart', unlock, {capture:true, passive:true});
  window.addEventListener('hashchange', selectTrack);
  window.addEventListener('pageshow', selectTrack);
  window.addEventListener('pagehide', () => music.pause());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) music.pause();
    else selectTrack();
  });
  window.ShoroAudio = { playEffect, refresh:selectTrack };
  selectTrack();
})();
