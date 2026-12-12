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
    coins: 0, stars: 0, gems: 0, avatar: 'Zaid', bestGames: {},
    streak: { current: 0, longest: 0, lastActivity: '', activityDays: [] },
    achievements: [], createdAt: new Date().toISOString()
  });
  function localDayKey(date = new Date()) {
    // All streaks use the agreed school timezone, not the device's arbitrary timezone.
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Jakarta', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(date);
    const get = type => parts.find(p => p.type === type)?.value || '00';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  function dayDistance(from, to) {
    if (!from || !to) return Infinity;
    const a = from.split('-').map(Number), b = to.split('-').map(Number);
    if (a.length !== 3 || b.length !== 3 || [...a, ...b].some(n => !Number.isFinite(n))) return Infinity;
    return Math.round((Date.UTC(b[0], b[1]-1, b[2]) - Date.UTC(a[0], a[1]-1, a[2])) / 86400000);
  }
  function normalizeStreak(value) {
    const raw = value && typeof value === 'object' ? value : {};
    const today = localDayKey();
    const lastActivity = String(raw.lastActivity || '');
    const distance = lastActivity ? dayDistance(lastActivity, today) : Infinity;
    const current = distance <= 1 ? Math.max(0, Number(raw.current) || 0) : 0;
    return {
      current,
      longest: Math.max(current, Number(raw.longest) || 0),
      lastActivity,
      activityDays: Array.isArray(raw.activityDays) ? raw.activityDays.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(String(x))).slice(-365) : [],
      completedToday: lastActivity === today,
      active: current > 0
    };
  }
  const ACHIEVEMENTS = [
    { id: 'first_mission', title: 'Langkah Pertama', description: 'Menyelesaikan soal pertamamu.', icon: '🌱', coins: 0, stars: 0 },
    { id: 'streak_3', title: 'Api Mulai Menyala', description: 'Menjaga streak selama 3 hari.', icon: '🔥', coins: 10, stars: 2, gems: 1 },
    { id: 'streak_7', title: 'Pekan Konsisten', description: 'Menjaga streak selama 7 hari.', icon: '🏅', coins: 20, stars: 3, gems: 2 },
    { id: 'streak_14', title: 'Dua Pekan Hebat', description: 'Menjaga streak selama 14 hari.', icon: '🌟', coins: 40, stars: 5, gems: 4 },
    { id: 'streak_30', title: 'Penjaga Api Bulanan', description: 'Menjaga streak selama 30 hari.', icon: '🏆', coins: 100, stars: 10, gems: 10 },
    { id: 'streak_100', title: 'Seratus Hari Gemilang', description: 'Menjaga streak selama 100 hari.', icon: '💎', coins: 300, stars: 25, gems: 10 },
    { id: 'streak_365', title: 'Legenda Istiqamah', description: 'Menjaga streak selama 365 hari.', icon: '👑', coins: 1000, stars: 50, gems: 50 },
    { id: 'correct_10', title: 'Sepuluh Jawaban Benar', description: 'Mengumpulkan 10 jawaban benar.', icon: '✨', coins: 10, stars: 2, gems: 1 },
    { id: 'correct_25', title: 'Pembelajar Tangguh', description: 'Mengumpulkan 25 jawaban benar.', icon: '💎', coins: 25, stars: 4, gems: 2 },
    { id: 'correct_50', title: 'Ahli Tashrif', description: 'Mengumpulkan 50 jawaban benar.', icon: '👑', coins: 50, stars: 6, gems: 5 }
  ];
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
      streak: { ...defaults().streak, ...(previous.streak || {}) },
      achievements: Array.isArray(previous.achievements) ? previous.achievements : [],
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
    if (!record) return defaults();
    const merged = { ...defaults(), ...record };
    merged.streak = normalizeStreak(merged.streak);
    merged.achievements = Array.isArray(merged.achievements) ? merged.achievements : [];
    return merged;
  }
  function update(profile, patch) {
    const id = identity(profile);
    if (!id) return defaults();
    const records = readAll();
    const current = { ...defaults(), ...(records[id] || {}) };
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    if (patch.streak) next.streak = { ...current.streak, ...patch.streak };
    if (patch.achievements) next.achievements = [...patch.achievements];
    next.xp = Math.max(0, Number(next.xp) || 0);
    next.score = Math.max(0, Number(next.score) || 0);
    next.totalCorrect = Math.max(0, Number(next.totalCorrect) || 0);
    next.totalAnswered = Math.max(0, Number(next.totalAnswered) || 0);
    next.coins = Math.max(0, Number(next.coins) || 0);
    next.stars = Math.max(0, Number(next.stars) || 0);
    next.gems = Math.max(0, Number(next.gems) || 0);
    records[id] = next;
    writeAll(records);
    if (identity(activeProfile()) === id) {
      try {
        localStorage.setItem('shorof-game-xp', String(next.xp));
        localStorage.setItem('shorof-game-coins', String(next.coins));
      } catch (_) {}
    }
    return { ...next, streak: normalizeStreak(next.streak), achievements: Array.isArray(next.achievements) ? [...next.achievements] : [] };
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
    const nextAnswered = current.totalAnswered + 1;
    const nextCorrect = current.totalCorrect + (correct ? 1 : 0);
    let streak = { ...current.streak, activityDays: [...(current.streak?.activityDays || [])] };
    let dailyMissionCompleted = false;
    let dailyCoins = 0, dailyStars = 0;
    let newAchievements = [];
    let achievementCoins = 0, achievementStars = 0, achievementGems = 0;
    const isStudent = !!profile && profile.role === 'siswa';
    if (isStudent) {
      const today = localDayKey();
      const last = String(streak.lastActivity || '');
      if (last !== today) {
        dailyMissionCompleted = true;
        streak.current = last && dayDistance(last, today) === 1 ? Math.max(0, Number(streak.current) || 0) + 1 : 1;
        streak.longest = Math.max(Number(streak.longest) || 0, streak.current);
        streak.lastActivity = today;
        streak.activityDays = [...new Set([...streak.activityDays, today])].sort().slice(-365);
        dailyCoins = 5;
        dailyStars = 1;
      }
      const earned = new Set(Array.isArray(current.achievements) ? current.achievements : []);
      const catalog = ACHIEVEMENTS.filter(a =>
        (a.id === 'first_mission' && nextAnswered >= 1) ||
        (a.id === 'streak_3' && streak.current >= 3) ||
        (a.id === 'streak_7' && streak.current >= 7) ||
        (a.id === 'streak_14' && streak.current >= 14) ||
        (a.id === 'streak_30' && streak.current >= 30) ||
        (a.id === 'streak_100' && streak.current >= 100) ||
        (a.id === 'streak_365' && streak.current >= 365) ||
        (a.id === 'correct_10' && nextCorrect >= 10) ||
        (a.id === 'correct_25' && nextCorrect >= 25) ||
        (a.id === 'correct_50' && nextCorrect >= 50)
      );
      newAchievements = catalog.filter(a => !earned.has(a.id));
      newAchievements.forEach(a => { earned.add(a.id); achievementCoins += a.coins; achievementStars += a.stars; achievementGems += Number(a.gems)||0; });
      var achievements = [...earned];
    }
    const result = update(profile, {
      totalAnswered: nextAnswered,
      totalCorrect: nextCorrect,
      score: current.score + (correct ? Math.max(0, Number(points) || 0) : 0),
      ...(isStudent ? {
        streak,
        achievements,
        coins: current.coins + dailyCoins + achievementCoins,
        stars: current.stars + dailyStars + achievementStars,
        gems: current.gems + achievementGems
      } : {})
    });
    const enriched = {
      ...result,
      dailyMissionCompleted,
      dailyReward: dailyMissionCompleted ? { coins: dailyCoins, stars: dailyStars, gems: 0 } : null,
      newAchievements,
      streak: normalizeStreak(result.streak)
    };
    if (isStudent && (dailyMissionCompleted || newAchievements.length)) {
      try {
        window.dispatchEvent(new CustomEvent('shorof:mission-update', { detail: {
          dailyMissionCompleted,
          dailyReward: enriched.dailyReward,
          newAchievements,
          streak: enriched.streak,
          totalAnswered: nextAnswered,
          totalCorrect: nextCorrect
        }}));
      } catch (_) {}
    }
    return enriched;
  }
  function addCoins(amount, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, { coins: Math.max(0, current.coins + (Number(amount) || 0)) });
  }
  function addStars(amount, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, { stars: Math.max(0, current.stars + (Number(amount) || 0)) });
  }
  function addGems(amount, profile = activeProfile()) {
    const current = getStats(profile);
    return update(profile, { gems: Math.max(0, current.gems + (Number(amount) || 0)) });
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

  function leaderboard(className = '') {
    const wantedClass = String(className || '').trim();
    return Object.values(readAll())
      .filter(record => record && record.role === 'siswa' && record.name && (!wantedClass || String(record.className || '').trim() === wantedClass))
      .map(record => ({ name: String(record.name), className: String(record.className || ''), xp: Math.max(0, Number(record.xp) || 0), score: Math.max(0, Number(record.score) || 0) }))
      .sort((a,b) => b.xp-a.xp || b.score-a.score || a.name.localeCompare(b.name, 'id'))
      .slice(0, 30);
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
    addCoins, addStars, addGems, leaderboard, setBest, getBest, localDayKey, dayDistance, normalizeStreak, ACHIEVEMENTS
  };
})();
