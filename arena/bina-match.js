/* Bina' Detective — matching classification add-on.
   Loaded after the existing arena scripts; preserves the original quiz and games. */
const binaMatchGroups = {
  mudhaaf: {
    title: "Mudha'af",
    subtitle: "Kenali pengulangan huruf asli pada bina' mudha'af.",
    rule: "Mudha'af Tsulatsi: 'ain fi'il dan lam fi'il sama. Mudha'af Ruba'i: fa' dengan lam pertama sama, serta 'ain dengan lam kedua sama.",
    options: ["Mudha'af Tsulatsi", "Mudha'af Ruba'i"],
    items: [
      { word: "مَدَّ", type: "Mudha'af Tsulatsi", root: "م د د", note: "Akar م د د: huruf 'ain dan lam fi'il sama." },
      { word: "رَدَّ", type: "Mudha'af Tsulatsi", root: "ر د د", note: "Akar ر د د: huruf kedua dan ketiga sama." },
      { word: "صَبَّ", type: "Mudha'af Tsulatsi", root: "ص ب ب", note: "Akar ص ب ب: huruf 'ain dan lam fi'il sama." },
      { word: "زَلْزَلَ", type: "Mudha'af Ruba'i", root: "ز ل ز ل", note: "Akar ز ل ز ل: huruf pertama dan ketiga sama, begitu pula huruf kedua dan keempat." },
      { word: "وَسْوَسَ", type: "Mudha'af Ruba'i", root: "و س و س", note: "Akar و س و س: pola huruf berulang pada fi'il ruba'i." }
    ]
  },
  mahmuz: {
    title: "Mahmuz",
    subtitle: "Tentukan letak hamzah asli pada fa', 'ain, atau lam fi'il.",
    rule: "Mahmuz Fa': hamzah pada fa' fi'il. Mahmuz 'Ain: hamzah pada 'ain fi'il. Mahmuz Lam: hamzah pada lam fi'il.",
    options: ["Mahmuz Fa'", "Mahmuz 'Ain", "Mahmuz Lam"],
    items: [
      { word: "أَكَلَ", type: "Mahmuz Fa'", root: "ء ك ل", note: "Hamzah merupakan huruf asli pada posisi fa' fi'il." },
      { word: "أَخَذَ", type: "Mahmuz Fa'", root: "ء خ ذ", note: "Hamzah berada pada huruf pertama atau fa' fi'il." },
      { word: "سَأَلَ", type: "Mahmuz 'Ain", root: "س ء ل", note: "Hamzah berada pada huruf kedua atau 'ain fi'il." },
      { word: "سَئِمَ", type: "Mahmuz 'Ain", root: "س ء م", note: "Hamzah berada pada posisi 'ain fi'il." },
      { word: "قَرَأَ", type: "Mahmuz Lam", root: "ق ر ء", note: "Hamzah berada pada huruf ketiga atau lam fi'il." },
      { word: "مَلَأَ", type: "Mahmuz Lam", root: "م ل ء", note: "Hamzah merupakan huruf asli pada posisi lam fi'il." }
    ]
  },
  mitsalajwaf: {
    title: "Mitsal dan Ajwaf",
    subtitle: "Bedakan letak huruf illat pada awal dan tengah akar kata.",
    rule: "Mitsal: huruf illat pada fa' fi'il. Ajwaf: huruf illat pada 'ain fi'il. Huruf illat asal dapat berupa و atau ي.",
    options: ["Mitsal Wawi", "Mitsal Ya'i", "Ajwaf Wawi", "Ajwaf Ya'i"],
    items: [
      { word: "وَعَدَ", type: "Mitsal Wawi", root: "و ع د", note: "Huruf illat و berada di awal akar kata (fa' fi'il)." },
      { word: "وَجَدَ", type: "Mitsal Wawi", root: "و ج د", note: "Huruf illat و berada pada fa' fi'il." },
      { word: "يَئِسَ", type: "Mitsal Ya'i", root: "ي ء س", note: "Huruf illat ي berada pada fa' fi'il." },
      { word: "قَالَ", type: "Ajwaf Wawi", root: "ق و ل", note: "Huruf illat asal و berada pada 'ain fi'il; tampak sebagai alif pada قَالَ." },
      { word: "نَامَ", type: "Ajwaf Wawi", root: "ن و م", note: "Huruf illat asal و berada pada 'ain fi'il." },
      { word: "بَاعَ", type: "Ajwaf Ya'i", root: "ب ي ع", note: "Huruf illat asal ي berada pada 'ain fi'il; tampak sebagai alif pada بَاعَ." },
      { word: "سَارَ", type: "Ajwaf Ya'i", root: "س ي ر", note: "Huruf illat asal ي berada pada 'ain fi'il." }
    ]
  },
  naqislafif: {
    title: "Naqis dan Lafif",
    subtitle: "Identifikasi huruf illat di akhir atau dua huruf illat dalam satu akar kata.",
    rule: "Naqis: huruf illat pada lam fi'il. Lafif Maqrun: dua huruf illat berdekatan pada 'ain dan lam. Lafif Mafruq: dua huruf illat terpisah pada fa' dan lam.",
    options: ["Naqis Wawi", "Naqis Ya'i", "Lafif Maqrun", "Lafif Mafruq"],
    items: [
      { word: "غَزَا", type: "Naqis Wawi", root: "غ ز و", note: "Huruf illat و berada pada lam fi'il." },
      { word: "دَعَا", type: "Naqis Wawi", root: "د ع و", note: "Huruf illat و berada pada akhir akar kata." },
      { word: "رَمَى", type: "Naqis Ya'i", root: "ر م ي", note: "Huruf illat ي berada pada lam fi'il." },
      { word: "قَضَى", type: "Naqis Ya'i", root: "ق ض ي", note: "Huruf illat ي berada pada akhir akar kata." },
      { word: "شَوَى", type: "Lafif Maqrun", root: "ش و ي", note: "Dua huruf illat و dan ي berdekatan pada 'ain dan lam fi'il." },
      { word: "طَوَى", type: "Lafif Maqrun", root: "ط و ي", note: "Dua huruf illat berada berurutan pada 'ain dan lam fi'il." },
      { word: "وَقَى", type: "Lafif Mafruq", root: "و ق ي", note: "Dua huruf illat و dan ي terpisah pada fa' dan lam fi'il." },
      { word: "وَفَى", type: "Lafif Mafruq", root: "و ف ي", note: "Huruf illat berada di awal dan akhir akar kata." }
    ]
  }
};

const binaMatchState = {};
Object.keys(binaMatchGroups).forEach(id => {
  binaMatchState[id] = { answers: {}, checked: false, correct: 0, awarded: 0, notice: "" };
});

function binaShowHome() {
  main.innerHTML = `
    <div class="toolbar"><button onclick="location.hash=''">← Kembali ke Arena</button></div>
    <section class="hero bina-hero">
      <small>ARENA 03 • KLASIFIKASI KATA</small>
      <h1>🔎 Bina' Detective</h1>
      <p>Bongkar bukti kata Arab, temukan huruf aslinya, lalu tentukan jenis bina'-nya bersama detektif ${esc(avatar || "Zaid")}.</p>
    </section>
    ${npc(13, "idle", "Pilih misi penyelidikan. Cocokkan setiap kata dengan klasifikasi yang tepat!")}
    <div class="bina-mode-grid">
      <button class="bina-mode-card" onclick="binaOpenQuiz()">
        <span class="bina-mode-icon">📝</span><strong>Kuis Tebak Bina'</strong>
        <span>Pertahankan kuis pilihan ganda yang sudah ada.</span>
        <b>Mainkan kuis →</b>
      </button>
      <button class="bina-mode-card" onclick="binaOpenMatch('mudhaaf')">
        <span class="bina-mode-icon">🧩</span><strong>Pasangkan Klasifikasi</strong>
        <span>Pilih jenis bina' dari menu pada setiap baris kata.</span>
        <b>Mulai mencocokkan →</b>
      </button>
    </div>
    <h2>Materi latihan klasifikasi</h2>
    <div class="bina-topic-grid">
      ${Object.entries(binaMatchGroups).map(([id,g],i)=>`
        <article class="bina-topic-card">
          <small>MATERI 0${i+1}</small><h3>${esc(g.title)}</h3>
          <p>${esc(g.subtitle)}</p>
          <span>${g.items.length} contoh kata latihan</span>
          <button onclick="binaOpenMatch('${id}')">Latihan materi →</button>
        </article>`).join("")}
    </div>
  `;
}

function binaOpenQuiz() {
  start(BANK[2]);
}

function binaOpenMatch(groupId) {
  if (!binaMatchGroups[groupId]) return;
  binaRenderMatch(groupId);
}

function binaSetAnswer(groupId, index, value) {
  const state = binaMatchState[groupId];
  if (!state || state.checked) return;
  state.answers[index] = value;
  state.notice = "";
}

function binaCheckMatch(groupId) {
  const group = binaMatchGroups[groupId];
  const state = binaMatchState[groupId];
  if (!group || !state || state.checked) return;
  const complete = group.items.every((item, i) => Boolean(state.answers[i]));
  if (!complete) {
    state.notice = "Lengkapi pilihan pada semua baris sebelum memeriksa jawaban.";
    binaRenderMatch(groupId);
    return;
  }
  state.correct = group.items.filter((item, i) => state.answers[i] === item.type).length;
  state.checked = true;
  try {
    group.items.forEach((item, i) => window.ShoroStudentStore?.recordAnswer(state.answers[i] === item.type, 5));
  } catch (_) {}

  const activeEmail = encodeURIComponent(String(window.SHOROF_PROFILE?.email || 'guest').trim().toLowerCase());
  const bestKey = "shorof-bina-match-best-" + activeEmail + "-" + groupId;
  let previousBest = 0;
  try { previousBest = Number(localStorage.getItem(bestKey)) || 0; } catch {}
  const gained = Math.max(0, state.correct - previousBest) * 5;
  state.awarded = gained;
  if (state.correct > previousBest) {
    try { localStorage.setItem(bestKey, String(state.correct)); } catch {}
  }
  if (gained > 0) {
    xp += gained;
    points();
  }
  state.notice = gained > 0
    ? "XP bertambah " + gained + " karena rekor terbaik meningkat."
    : "Rekor terbaik kelompok ini tidak berubah; jawaban dan pembahasannya tetap bisa dipelajari.";
  binaRenderMatch(groupId);
}

function binaResetMatch(groupId) {
  const state = binaMatchState[groupId];
  if (!state) return;
  state.answers = {};
  state.checked = false;
  state.correct = 0;
  state.awarded = 0;
  state.notice = "";
  binaRenderMatch(groupId);
}

function binaRenderMatch(groupId) {
  const group = binaMatchGroups[groupId];
  const state = binaMatchState[groupId];
  if (!group || !state) return;
  const tabs = Object.entries(binaMatchGroups).map(([id, g]) =>
    `<button class="bina-tab ${id === groupId ? "active" : ""}" onclick="binaOpenMatch('${id}')">${esc(g.title)}</button>`
  ).join("");

  const rows = group.items.map((item, i) => {
    const selected = state.answers[i] || "";
    const isCorrect = selected === item.type;
    return `
      <div class="bina-match-row ${state.checked ? (isCorrect ? "is-correct" : "is-wrong") : ""}">
        <div class="bina-match-word"><span class="bina-row-number">${i+1}</span><span class="arabic" lang="ar" dir="rtl">${esc(item.word)}</span></div>
        <select class="bina-match-select" aria-label="Klasifikasi untuk ${esc(item.word)}"
          onchange="binaSetAnswer('${groupId}',${i},this.value)" ${state.checked ? "disabled" : ""}>
          <option value="">Pilih bina'</option>
          ${group.options.map(option => `<option value="${esc(option)}" ${selected === option ? "selected" : ""}>${esc(option)}</option>`).join("")}
        </select>
        ${state.checked ? `
          <div class="bina-row-feedback">
            <strong>${isCorrect ? "✓ Benar" : "✗ Belum tepat"} — ${esc(item.type)}</strong>
            <span>Akar kata: <b class="arabic" lang="ar" dir="rtl">${esc(item.root)}</b>. ${esc(item.note)}</span>
          </div>` : ""}
      </div>`;
  }).join("");

  main.innerHTML = `
    <div class="toolbar">
      <button onclick="binaShowHome()">← Menu Tebak Bina'</button>
      <button onclick="document.documentElement.requestFullscreen?.().catch(()=>{})">Layar penuh</button>
    </div>
    <section class="bina-match-header">
      <small>BINĀ' DETECTIVE • LATIHAN MENCOCOKKAN</small>
      <h1>Pasangkan Kata dengan Klasifikasinya</h1>
      <p>${esc(group.subtitle)}</p>
    </section>
    <nav class="bina-tabs" aria-label="Pilih materi">${tabs}</nav>
    <details class="bina-theory" open>
      <summary>Materi penting: ${esc(group.title)}</summary>
      <p>${esc(group.rule)}</p>
      <p class="bina-hint">Baca cirinya, perhatikan huruf asli, lalu pilih klasifikasi yang tepat pada setiap baris.</p>
    </details>
    <section class="bina-match-panel">
      <div class="bina-match-title">
        <div><h2>${esc(group.title)}</h2><p>${group.items.length} kata • pilih satu klasifikasi untuk setiap kata</p></div>
        <span class="bina-progress-pill">${state.checked ? state.correct + "/" + group.items.length + " benar" : "Belum diperiksa"}</span>
      </div>
      <div class="bina-match-list">${rows}</div>
      ${state.notice ? `<p class="bina-match-notice" role="status">${esc(state.notice)}</p>` : ""}
      ${state.checked ? `
        <div class="bina-result">
          <strong>Hasil: ${state.correct} dari ${group.items.length} jawaban benar</strong>
          <span>${state.awarded > 0 ? "+" + state.awarded + " XP" : "Terus berlatih untuk meningkatkan rekor terbaik."}</span>
        </div>
        <button class="bina-check-button" onclick="binaResetMatch('${groupId}')">Coba lagi</button>
      ` : `
        <button class="bina-check-button" onclick="binaCheckMatch('${groupId}')">Periksa jawaban</button>
      `}
    </section>
    <p class="bina-footer-note">Skor terbaik tiap materi tersimpan di browser. XP hanya bertambah saat rekor benar meningkat, sehingga latihan ulang tidak bisa digunakan untuk mengulang poin yang sama.</p>
  `;
}

// Replace only the Bina' Detective route; every other arena keeps its original route.
const binaOriginalRoute = route;
window.removeEventListener("hashchange", binaOriginalRoute);
route = function() {
  if (location.hash === "#g2") {
    epoch++;
    games = [];
    binaShowHome();
  } else {
    binaOriginalRoute();
  }
};
window.addEventListener("hashchange", route);
route();
