/* Shorof Land local student profiles.
   Email is a per-browser profile key, not verified online authentication.
   Supabase Auth is required for secure cross-device accounts and sync. */
(() => {
  'use strict';
  const PROFILE_KEY = 'shorofland-profile-v1';
  const RECORDS_KEY = 'shorofland-student-records-v1';
  const normalizeEmail = value => String(value || '').trim().toLowerCase();
  const defaults = () => ({
    xp: 0, score: 0, totalCorrect: 0, totalAnswered: 0,
    coins: 0, stars: 0, avatar: 'Zaid', bestGames: {}, createdAt: new Date().toISOString()
  });
  function activeProfile() {
    if (window.SHOROF_PROFILE && window.SHOROF_PROFILE.email) return window.SHOROF_PROFILE;
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); }
    catch (_) { return null; }
  }
  function identity(profile) {
    if (!profile || !profile.email) return '';
    const email = normalizeEmail(profile.email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '';
    return `${profile.role || 'siswa'}:${email}`;
  }
  function readAll() {
    try {
      const value = JSON.parse(localStorage.getItem(RECORDS_KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (_) { return {}; }
  }
  function writeAll(records) {
    try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); return true; }
    catch (_) { return false; }
  }
  function ensure(profile) {
    const id = identity(profile);
    if (!id) return defaults();
    const records = readAll();
    const previous = records[id] || defaults();
    const record = {
      ...defaults(), ...previous,
      email: normalizeEmail(profile.email),
      role: profile.role || 'siswa',
      name: String(profile.name || '').trim(),
      className: String(profile.className || ''),
      school: String(profile.school || ''),
      subject: String(profile.subject || ''),
      createdAt: previous.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    records[id] = record;
    writeAll(records);
    return { ...record };
  }

  function migrateLegacy(profile) {
    const id = identity(profile);
    if (!id) return false;
    const records = readAll();
    if (records[id]) return false;
    try {
      if (localStorage.getItem('shorofland-legacy-progress-migrated-v1')) return false;
      let legacy = null;
      let legacyXP = 0;
      let legacyAvatar = 'Zaid';
      let legacyCustomAvatar = null;
      try {
        legacy = JSON.parse(localStorage.getItem('shorofland-legacy-profile-v1') || 'null');
        legacyXP = Math.max(0, Number(localStorage.getItem('shorofland-legacy-xp-v1')) || 0);
        legacyAvatar = localStorage.getItem('shorofland-legacy-avatar-v1') || 'Zaid';
        legacyCustomAvatar = JSON.parse(localStorage.getItem('shorofland-legacy-avatar-custom-v1') || 'null');
      } catch (_) {}
      if (!legacy) {
        legacy = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
        legacyXP = Math.max(0, Number(localStorage.getItem('shorof-game-xp')) || 0);
        legacyAvatar = localStorage.getItem('shorof-avatar') || 'Zaid';
        try { legacyCustomAvatar = JSON.parse(localStorage.getItem('shorof-avatar-custom-v2') || 'null'); } catch (_) {}
        if (legacy) {
          localStorage.setItem('shorofland-legacy-profile-v1', JSON.stringify(legacy));
          localStorage.setItem('shorofland-legacy-xp-v1', String(legacyXP));
          localStorage.setItem('shorofland-legacy-avatar-v1', legacyAvatar);
          if (legacyCustomAvatar) localStorage.setItem('shorofland-legacy-avatar-custom-v1', JSON.stringify(legacyCustomAvatar));
        }
      }
      if (!legacy || legacy.role !== profile.role) return false;
      const sameName = String(legacy.name || '').trim().toLowerCase() === String(profile.name || '').trim().toLowerCase();
      const sameClass = String(legacy.className || '') === String(profile.className || '');
      const legacyEmail = normalizeEmail(legacy.email || '');
      const sameEmail = !legacyEmail || legacyEmail === normalizeEmail(profile.email);
      if (!sameName || !sameClass || !sameEmail) return false;
      records[id] = {
        ...defaults(), xp: legacyXP,
        avatar: legacyAvatar,
        ...(legacyCustomAvatar ? { avatarCustom: legacyCustomAvatar } : {}),
        email: normalizeEmail(profile.email), role: profile.role,
        name: String(profile.name || '').trim(),
        className: String(profile.className || ''),
        school: String(profile.school || ''),
        subject: String(profile.subject || ''),
        migratedFromLegacy: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      writeAll(records);
      localStorage.setItem('shorofland-legacy-progress-migrated-v1', id);
      return true;
    } catch (_) { return false; }
  }
  function getStats(profile = activeProfile()) {
    const id = identity(profile);
    if (!id) return defaults();
    const record = readAll()[id];
    return record ? { ...defaults(), ...record } : defaults();
  }
  function update(profile, patch) {
    const id = identity(profile);
    if (!id) return defaults();
    const records = readAll();
    const current = { ...defaults(), ...(records[id] || {}) };
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    next.xp = Math.max(0, Number(next.xp) || 0);
    next.score = Math.max(0, Number(next.score) || 0);
    next.totalCorrect = Math.max(0, Number(next.totalCorrect) || 0);
    next.totalAnswered = Math.max(0, Number(next.totalAnswered) || 0);
    next.coins = Math.max(0, Number(next.coins) || 0);
    next.stars = Math.max(0, Number(next.stars) || 0);
    records[id] = next;
    writeAll(records);
    if (identity(activeProfile()) === id) {
      try {
        localStorage.setItem('shorof-game-xp', String(next.xp));
        localStorage.setItem('shorof-game-coins', String(next.coins));
      } catch (_) {}
    }
    return { ...next };
  }
  function setXP(profile, value) {
    return update(profile, { xp: Math.max(0, Number(value) || 0) });
  }
  function addXP(amount, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, { xp: current.xp + Math.max(0, Number(amount) || 0) });
  }
  function recordAnswer(correct, points = 10, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, {
      totalAnswered: current.totalAnswered + 1,
      totalCorrect: current.totalCorrect + (correct ? 1 : 0),
      score: current.score + (correct ? Math.max(0, Number(points) || 0) : 0)
    });
  }
  function addCoins(amount, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, { coins: Math.max(0, current.coins + (Number(amount) || 0)) });
  }
  function addStars(amount, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, { stars: Math.max(0, current.stars + (Number(amount) || 0)) });
  }
  function setBest(game, score, profile = activeProfile()) {
    const current = getStats(profile);
    const bestGames = { ...(current.bestGames || {}) };
    bestGames[String(game)] = Math.max(Number(bestGames[String(game)]) || 0, Number(score) || 0);
    return update(profile, { bestGames });
  }
  function getBest(game, profile = activeProfile()) {
    const current = getStats(profile);
    return Number(current.bestGames?.[String(game)]) || 0;
  }
  function summary(profile = activeProfile()) {
    const s = getStats(profile);
    return {
      ...s,
      level: Math.floor(s.xp / 100) + 1,
      nilai: s.totalAnswered ? Math.round((s.totalCorrect / s.totalAnswered) * 100) : 0
    };
  }
  window.ShoroStudentStore = {
    PROFILE_KEY, RECORDS_KEY, normalizeEmail, activeProfile, identity,
    ensure, migrateLegacy, getStats, summary, update, setXP, addXP, recordAnswer,
    addCoins, addStars, setBest, getBest
  };
})();
