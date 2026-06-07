// ---------- Persistence ----------
const STORAGE_KEY = "kalisthenie.logs.v1";

function loadLogs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLogs(logs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

// A log entry = one completed workout. Two kinds:
//  routine: { id, kind:"routine", name, date, volume (reps), minutes, entries:[...] }
//  program: { id, kind:"program", name, date, volume:0, minutes, entries:[] }
let logs = loadLogs();

// ---------- Réglages (son du chronomètre) ----------
const SETTINGS_KEY = "kalisthenie.settings.v1";
function loadSettings() {
  try {
    return Object.assign({ sound: true }, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {});
  } catch {
    return { sound: true };
  }
}
function saveSettings(s) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}
let settings = loadSettings();

// ---------- App state ----------
const state = {
  view: "library",
  categoryFilter: "Tous",
};

// Correspondance entre libellés français (accentués) et classes CSS sûres.
const CAT_CLASS = { "Poussée": "push", "Tirage": "pull", "Jambes": "legs", "Gainage": "core", "Cardio": "cardio" };
const DIFF_CLASS = { "Débutant": "beg", "Intermédiaire": "int", "Avancé": "adv" };
const catClass = (c) => "cat-" + (CAT_CLASS[c] || "core");
const diffClass = (d) => "diff-" + (DIFF_CLASS[d] || "beg");

const app = document.getElementById("app");

// ---------- Helpers ----------
function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("fr-FR", { month: "short", day: "numeric" });
}

// ---------- Navigation ----------
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    state.view = tab.dataset.view;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    render();
  });
});

function render() {
  if (state.view === "library") renderLibrary();
  else if (state.view === "program") renderProgramme();
  else if (state.view === "routines") renderRoutines();
  else renderProgress();
}

// ---------- Library view ----------
function renderLibrary() {
  const cats = ["Tous", "Poussée", "Tirage", "Jambes", "Gainage", "Cardio"];
  const filtered = EXERCISES.filter(
    (e) => state.categoryFilter === "Tous" || e.category === state.categoryFilter
  );

  app.innerHTML = "";
  app.appendChild(el(`
    <div class="view-head">
      <h2>Bibliothèque d'exercices</h2>
      <p>${EXERCISES.length} mouvements au poids du corps. Touchez une carte pour les conseils techniques.</p>
    </div>
  `));

  const toolbar = el(`<div class="toolbar"></div>`);
  cats.forEach((c) => {
    const b = el(`<button class="filter-btn ${state.categoryFilter === c ? "active" : ""}">${c}</button>`);
    b.addEventListener("click", () => {
      state.categoryFilter = c;
      renderLibrary();
    });
    toolbar.appendChild(b);
  });
  app.appendChild(toolbar);

  const grid = el(`<div class="grid"></div>`);
  filtered.forEach((ex) => {
    const card = el(`
      <div class="card">
        <div class="ex-illus">${EXERCISE_SVG[ex.id] || ""}</div>
        <div class="badges">
          <span class="badge ${catClass(ex.category)}">${ex.category}</span>
          <span class="badge ${diffClass(ex.difficulty)}">${ex.difficulty}</span>
        </div>
        <h3>${escapeHtml(ex.name)}</h3>
        <p class="desc">${escapeHtml(ex.description)}</p>
        <div class="badges">
          ${ex.muscles.map((m) => `<span class="badge">${escapeHtml(m)}</span>`).join("")}
        </div>
      </div>
    `);
    card.addEventListener("click", () => showExercise(ex));
    grid.appendChild(card);
  });
  app.appendChild(grid);
}

function showExercise(ex, onBack) {
  openModal(`
    ${onBack ? '<button class="btn ghost back-btn" id="ex-back">← Retour à la séance</button>' : ""}
    <div class="badges" style="margin-bottom:10px">
      <span class="badge ${catClass(ex.category)}">${ex.category}</span>
      <span class="badge ${diffClass(ex.difficulty)}">${ex.difficulty}</span>
    </div>
    <h2>${escapeHtml(ex.name)}</h2>
    <div class="ex-illus large">${EXERCISE_SVG[ex.id] || ""}</div>
    <p style="color:var(--muted)">${escapeHtml(ex.description)}</p>
    <div class="badges" style="margin:12px 0">
      ${ex.muscles.map((m) => `<span class="badge">${escapeHtml(m)}</span>`).join("")}
    </div>
    <h3 style="margin-bottom:4px">Comment l'exécuter</h3>
    <ol class="steps">
      ${ex.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
    </ol>
  `);
  if (onBack) document.getElementById("ex-back").addEventListener("click", onBack);
}

// ---------- Routines view ----------
function renderRoutines() {
  app.innerHTML = "";
  app.appendChild(el(`
    <div class="view-head">
      <h2>Routines d'entraînement</h2>
      <p>Choisissez une routine, déroulez-la et enregistrez vos répétitions au fur et à mesure.</p>
    </div>
  `));

  const grid = el(`<div class="grid"></div>`);
  ROUTINES.forEach((r) => {
    const itemsHtml = r.items
      .map((it) => {
        const ex = EXERCISE_BY_ID[it.exerciseId];
        const unit = ex.unit === "seconds" ? "s" : "";
        return `<li>${escapeHtml(ex.name)} — ${it.sets} × ${it.reps}${unit}</li>`;
      })
      .join("");
    const card = el(`
      <div class="card routine-card">
        <div class="badges">
          <span class="badge ${diffClass(r.level)}">${r.level}</span>
        </div>
        <h3>${escapeHtml(r.name)}</h3>
        <p class="meta">${escapeHtml(r.description)}</p>
        <ul>${itemsHtml}</ul>
        <button class="btn">▶ Démarrer la séance</button>
      </div>
    `);
    card.querySelector(".btn").addEventListener("click", (e) => {
      e.stopPropagation();
      startWorkout(r);
    });
    grid.appendChild(card);
  });
  app.appendChild(grid);
}

// ---------- Workout runner ----------
function startWorkout(routine) {
  // Build an input grid: one numeric input per set of each exercise.
  const rows = routine.items
    .map((it) => {
      const ex = EXERCISE_BY_ID[it.exerciseId];
      const unit = ex.unit === "seconds" ? "sec" : "rép";
      const inputs = Array.from({ length: it.sets })
        .map(
          (_, i) =>
            `<input type="number" min="0" inputmode="numeric"
                    data-ex="${ex.id}" data-name="${escapeHtml(ex.name)}"
                    value="${it.reps}" aria-label="${escapeHtml(ex.name)} série ${i + 1}" />`
        )
        .join("");
      return `
        <div class="set-row">
          <div>
            <div class="ex-name">${escapeHtml(ex.name)}</div>
            <div class="target">Objectif : ${it.sets} × ${it.reps} ${unit}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${inputs}</div>
        </div>`;
    })
    .join("");

  openModal(`
    <h2>${escapeHtml(routine.name)}</h2>
    <p style="color:var(--muted)">Ajustez chaque série aux répétitions (ou secondes) réellement réalisées, puis terminez.</p>
    <div class="set-list" id="set-list">${rows}</div>
    <div class="modal-actions">
      <button class="btn secondary" data-close="1">Annuler</button>
      <button class="btn" id="finish-btn">✓ Terminer et enregistrer</button>
    </div>
  `);

  document.getElementById("finish-btn").addEventListener("click", () => {
    finishWorkout(routine);
  });
}

function finishWorkout(routine) {
  const inputs = Array.from(document.querySelectorAll("#set-list input"));
  const byEx = {};
  let volume = 0;

  inputs.forEach((inp) => {
    const id = inp.dataset.ex;
    const val = Math.max(0, parseInt(inp.value, 10) || 0);
    volume += val;
    if (!byEx[id]) byEx[id] = { exerciseId: id, name: inp.dataset.name, reps: [] };
    byEx[id].reps.push(val);
  });

  const entry = {
    id: "log_" + Date.now(),
    routineId: routine.id,
    name: routine.name,
    date: new Date().toISOString(),
    volume,
    entries: Object.values(byEx),
  };

  logs.push(entry);
  saveLogs(logs);
  closeModal();

  // Jump to progress so the user immediately sees the result.
  state.view = "progress";
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.view === "progress")
  );
  render();
}

// ---------- Progress view ----------
function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function computeStreak() {
  if (!logs.length) return 0;
  const days = new Set(logs.map((l) => startOfDay(l.date).getTime()));
  let streak = 0;
  let cursor = startOfDay(new Date());
  // Allow the streak to count even if today has no workout yet.
  if (!days.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.getTime())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function personalBests() {
  const best = {};
  logs.forEach((l) =>
    l.entries.forEach((e) => {
      const max = Math.max(0, ...e.reps);
      if (!best[e.exerciseId] || max > best[e.exerciseId].max) {
        best[e.exerciseId] = { name: e.name, max };
      }
    })
  );
  return best;
}

function renderProgress() {
  app.innerHTML = "";
  app.appendChild(el(`
    <div class="view-head">
      <h2>Vos progrès</h2>
      <p>Statistiques de vos séances enregistrées, stockées localement sur cet appareil.</p>
    </div>
  `));

  if (!logs.length) {
    app.appendChild(el(`
      <div class="panel empty">
        <p>Aucune séance enregistrée pour l'instant.</p>
        <p>Allez dans <strong>Routines</strong>, faites une séance, et vos statistiques apparaîtront ici.</p>
      </div>
    `));
    return;
  }

  const totalWorkouts = logs.length;
  const totalReps = logs.reduce((s, l) => s + (l.volume || 0), 0);
  const totalMin = logs.reduce((s, l) => s + (l.minutes || 0), 0);
  const streak = computeStreak();

  app.appendChild(el(`
    <div class="stat-row">
      <div class="stat"><div class="num">${totalWorkouts}</div><div class="label">Séances</div></div>
      <div class="stat"><div class="num">${totalMin}</div><div class="label">Minutes actives</div></div>
      <div class="stat"><div class="num">${totalReps}</div><div class="label">Répétitions</div></div>
      <div class="stat"><div class="num">${streak}</div><div class="label">Série de jours</div></div>
    </div>
  `));

  // Graphique : nombre de séances par semaine, sur les 8 dernières semaines.
  const today = startOfDay(new Date()).getTime();
  const buckets = new Array(8).fill(0);
  logs.forEach((l) => {
    const wk = Math.floor((today - startOfDay(l.date).getTime()) / (86400000 * 7));
    if (wk >= 0 && wk < 8) buckets[wk]++;
  });
  const maxCount = Math.max(...buckets, 1);
  const bars = [];
  for (let k = 7; k >= 0; k--) {
    const h = Math.round((buckets[k] / maxCount) * 100);
    const lbl = k === 0 ? "Cette sem." : "-" + k + " sem.";
    bars.push(`
      <div class="bar-col">
        <div class="bar" style="height:${h}%"><span class="val">${buckets[k]}</span></div>
        <span class="lbl">${lbl}</span>
      </div>`);
  }
  app.appendChild(el(`
    <div class="panel">
      <h3>Séances par semaine — 8 dernières semaines</h3>
      <div class="chart">${bars.join("")}</div>
    </div>
  `));

  // Personal bests.
  const best = personalBests();
  const bestRows = Object.values(best)
    .sort((a, b) => b.max - a.max)
    .map(
      (b) => `
      <div class="history-item">
        <span class="h-name">${escapeHtml(b.name)}</span>
        <span class="h-vol">${b.max}</span>
      </div>`
    )
    .join("");
  app.appendChild(el(`
    <div class="panel">
      <h3>Records personnels (meilleure série)</h3>
      ${bestRows}
    </div>
  `));

  // History (most recent first).
  const historyRows = logs
    .slice()
    .reverse()
    .map((l) => {
      const detail =
        l.kind === "program"
          ? "≈ " + (l.minutes || 0) + " min"
          : (l.volume || 0) + " rép.";
      return `
      <div class="history-item">
        <div>
          <div class="h-name">${escapeHtml(l.name)}</div>
          <div class="h-date">${new Date(l.date).toLocaleString("fr-FR")}</div>
        </div>
        <span class="h-vol">${detail}</span>
      </div>`;
    })
    .join("");
  const historyPanel = el(`
    <div class="panel">
      <h3>Historique</h3>
      ${historyRows}
      <button class="btn ghost" id="clear-btn" style="margin-top:16px">Effacer tout l'historique</button>
    </div>
  `);
  historyPanel.querySelector("#clear-btn").addEventListener("click", () => {
    if (confirm("Supprimer toutes les séances enregistrées ? Cette action est irréversible.")) {
      logs = [];
      saveLogs(logs);
      render();
    }
  });
  app.appendChild(historyPanel);
}

// ---------- Programme ----------
const PROG_KEY = "kalisthenie.program.v1";

function loadProgDone() {
  try {
    return new Set(JSON.parse(localStorage.getItem(PROG_KEY)) || []);
  } catch {
    return new Set();
  }
}
function saveProgDone(set) {
  localStorage.setItem(PROG_KEY, JSON.stringify([...set]));
}
let progDone = loadProgDone();

// Premier jour non terminé (pour le bouton « Reprendre »).
function nextProgramDay() {
  return PROGRAM.find((d) => !progDone.has(d.index)) || null;
}

function renderProgramme() {
  app.innerHTML = "";

  const doneCount = progDone.size;
  const pct = Math.round((doneCount / PROGRAM_TOTAL) * 100);
  const next = nextProgramDay();
  const currentWeek = next ? next.week : PROGRAM_META.weeks;

  app.appendChild(el(`
    <div class="view-head">
      <h2>${escapeHtml(PROGRAM_META.title)}</h2>
      <p>${PROGRAM_META.weeks} semaines · une séance de ${PROGRAM_META.perDay} par jour · objectif : ${escapeHtml(PROGRAM_META.goal.toLowerCase())}.</p>
    </div>
  `));

  app.appendChild(el(`<div class="prog-note">${escapeHtml(PROGRAM_META.note)}</div>`));

  app.appendChild(el(`
    <div class="stat-row">
      <div class="stat"><div class="num">${doneCount}/${PROGRAM_TOTAL}</div><div class="label">Jours faits</div></div>
      <div class="stat"><div class="num">${pct}%</div><div class="label">Progression</div></div>
      <div class="stat"><div class="num">${currentWeek}</div><div class="label">Semaine en cours</div></div>
    </div>
  `));

  app.appendChild(el(`
    <div class="panel">
      <div class="progress-bar"><span style="width:${pct}%"></span></div>
      <div class="progress-caption">${doneCount} séance${doneCount > 1 ? "s" : ""} terminée${doneCount > 1 ? "s" : ""} sur ${PROGRAM_TOTAL}.</div>
    </div>
  `));

  if (next) {
    const resume = el(`<button class="btn resume-btn">▶ ${doneCount ? "Reprendre" : "Commencer"} — Jour ${next.index}</button>`);
    resume.addEventListener("click", () => openDayModal(next));
    app.appendChild(resume);
  } else {
    app.appendChild(el(`<div class="prog-note" style="border-left-color:var(--accent)">🎉 Bravo, programme terminé ! Vous pouvez le recommencer ou réinitialiser ci-dessous.</div>`));
  }

  // Une section par semaine.
  for (let w = 1; w <= PROGRAM_META.weeks; w++) {
    const weekDays = PROGRAM.filter((d) => d.week === w);
    const panel = el(`
      <div class="week-panel">
        <div class="week-head"><h3>Semaine ${w}</h3><span class="w-focus">6 séances + 1 récup</span></div>
        <div class="day-grid"></div>
      </div>
    `);
    const grid = panel.querySelector(".day-grid");
    weekDays.forEach((day) => {
      const done = progDone.has(day.index);
      const card = el(`
        <div class="day-card ${day.rest ? "rest" : ""} ${done ? "done" : ""}">
          <span class="d-check">✓</span>
          <div class="d-num">Jour ${day.index}</div>
          <div class="d-focus">${escapeHtml(day.rest ? "Repos" : day.name)}</div>
          <div class="d-est">${day.rest ? "récup" : "≈ " + day.estMin + " min"}</div>
        </div>
      `);
      card.addEventListener("click", () => openDayModal(day));
      grid.appendChild(card);
    });
    panel.appendChild(grid);
    app.appendChild(panel);
  }

  // Réinitialisation.
  const reset = el(`<button class="btn ghost" style="margin-top:22px">Réinitialiser le programme</button>`);
  reset.addEventListener("click", () => {
    if (confirm("Réinitialiser toute la progression du programme ?")) {
      progDone = new Set();
      saveProgDone(progDone);
      renderProgramme();
    }
  });
  app.appendChild(reset);
}

function openDayModal(day) {
  const done = progDone.has(day.index);

  if (day.rest) {
    openModal(`
      <div class="badges" style="margin-bottom:8px"><span class="badge diff-beg">Semaine ${day.week}</span></div>
      <h2>Jour ${day.index} — ${escapeHtml(day.name)}</h2>
      <p style="color:var(--muted)">${escapeHtml(day.note)}</p>
      <div class="modal-actions">
        <button class="btn secondary" data-close="1">Fermer</button>
        <button class="btn" id="day-done-btn">${done ? "↩ Marquer non fait" : "✓ Marquer comme fait"}</button>
      </div>
    `);
  } else {
    const exHtml = day.exercises
      .map((id) => {
        const ex = EXERCISE_BY_ID[id];
        return `
          <div class="prog-ex" data-ex="${id}">
            <div class="prog-ex-illus">${EXERCISE_SVG[id] || ""}</div>
            <div>
              <div class="ex-name">${escapeHtml(ex.name)}</div>
              <div class="target">${day.work}s d'effort · récup ${day.restSec}s</div>
            </div>
          </div>`;
      })
      .join("");

    openModal(`
      <div class="badges" style="margin-bottom:8px">
        <span class="badge diff-beg">Semaine ${day.week}</span>
        <span class="badge">≈ ${day.estMin} min</span>
      </div>
      <h2>Jour ${day.index} — ${escapeHtml(day.name)}</h2>
      <p style="color:var(--muted)">${escapeHtml(day.note)}</p>
      <div class="session-phase">Échauffement (1 min)</div>
      <div class="prog-ex" data-ex="jumping-jacks">
        <div class="prog-ex-illus">${EXERCISE_SVG["jumping-jacks"] || ""}</div>
        <div><div class="ex-name">Jumping jacks</div><div class="target">60s en douceur pour chauffer</div></div>
      </div>
      <div class="session-phase">Circuit — ${day.rounds} tours</div>
      ${exHtml}
      <div class="session-phase">Retour au calme (1 min)</div>
      <div style="color:var(--muted);font-size:13px;padding:4px 0">Étirements doux des abdos et du dos.</div>
      <button class="btn" id="day-start-btn" style="margin-top:8px">▶ Démarrer la séance</button>
      <div class="modal-actions">
        <button class="btn secondary" data-close="1">Fermer</button>
        <button class="btn ghost" id="day-done-btn">${done ? "↩ Marquer non fait" : "✓ Marquer comme fait"}</button>
      </div>
    `);

    // Cliquer un exercice ouvre sa fiche, avec un retour vers la séance.
    document.querySelectorAll("#modal-body .prog-ex").forEach((row) => {
      row.addEventListener("click", () => {
        const ex = EXERCISE_BY_ID[row.dataset.ex];
        if (ex) showExercise(ex, () => openDayModal(day));
      });
    });

    document.getElementById("day-start-btn").addEventListener("click", () => startSession(day));
  }

  document.getElementById("day-done-btn").addEventListener("click", () => {
    if (progDone.has(day.index)) progDone.delete(day.index);
    else progDone.add(day.index);
    saveProgDone(progDone);
    closeModal();
    renderProgramme();
  });
}

// ---------- Chronomètre de séance ----------
let sessionTimer = null;
function clearSessionTimer() {
  if (sessionTimer) {
    clearInterval(sessionTimer);
    sessionTimer = null;
  }
  releaseWakeLock();
}

// Empêche la mise en veille de l'écran pendant la séance (Screen Wake Lock API).
let wakeLock = null;
async function requestWakeLock() {
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      // Le verrou est perdu si l'app passe en arrière-plan ; on le note.
      wakeLock.addEventListener("release", () => {
        wakeLock = null;
      });
    }
  } catch {
    // Refusé (batterie faible, onglet caché…) : on ignore silencieusement.
    wakeLock = null;
  }
}
function releaseWakeLock() {
  try {
    if (wakeLock) {
      wakeLock.release();
      wakeLock = null;
    }
  } catch {
    wakeLock = null;
  }
}
// Quand on revient sur l'app, on réactive le verrou si une séance est en cours.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && sessionTimer) requestWakeLock();
});

// Bips légers via Web Audio (créés lors d'un geste utilisateur).
let audioCtx = null;
function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch {}
}
function beep(freq, dur) {
  if (!settings.sound || !audioCtx) return;
  try {
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.value = 0.07;
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch {}
}

// Construit la liste des phases : échauffement → (effort/récup) × tours → retour au calme.
function buildSequence(day) {
  const phases = [{ type: "warmup", label: "Échauffement", exId: "jumping-jacks", dur: 60 }];
  for (let r = 1; r <= day.rounds; r++) {
    day.exercises.forEach((id, idx) => {
      phases.push({ type: "work", label: EXERCISE_BY_ID[id].name, exId: id, dur: day.work, round: r });
      const isLast = r === day.rounds && idx === day.exercises.length - 1;
      if (!isLast) phases.push({ type: "rest", label: "Récup", exId: null, dur: day.restSec, round: r });
    });
  }
  phases.push({ type: "cooldown", label: "Retour au calme", exId: null, dur: 60 });
  return phases;
}

const PHASE_EMOJI = { warmup: "🔥", rest: "💤", cooldown: "🧘", work: "💪" };

function startSession(day) {
  ensureAudio();
  requestWakeLock();
  const phases = buildSequence(day);
  let i = 0;
  let remaining = phases[0].dur;
  let paused = false;

  const fmt = (s) => {
    const m = Math.floor(s / 60);
    const ss = s % 60;
    return m > 0 ? m + ":" + String(ss).padStart(2, "0") : String(ss);
  };

  function paint() {
    const p = phases[i];
    const next = phases[i + 1];
    const nextLabel = next ? (next.type === "work" ? EXERCISE_BY_ID[next.exId].name : next.label) : "Fin";
    const illus = p.exId && EXERCISE_SVG[p.exId]
      ? EXERCISE_SVG[p.exId]
      : `<div class="timer-emoji">${PHASE_EMOJI[p.type] || "💪"}</div>`;
    const pct = Math.round((i / phases.length) * 100);

    modalBody.innerHTML = `
      <div class="timer">
        <button class="timer-sound" id="t-sound" aria-label="Activer ou couper le son">${settings.sound ? "🔊" : "🔇"}</button>
        <div class="timer-top">
          <span class="timer-phase ${p.type}">${escapeHtml(p.label)}</span>
          ${p.type === "work" ? `<span class="timer-round">Tour ${p.round}/${day.rounds}</span>` : ""}
        </div>
        <div class="timer-illus">${illus}</div>
        <div class="timer-count ${p.type}">${fmt(remaining)}</div>
        <div class="timer-next">Ensuite : ${escapeHtml(nextLabel)} · ${i + 1}/${phases.length}</div>
        <div class="timer-progress"><span style="width:${pct}%"></span></div>
        <div class="timer-controls">
          <button class="btn secondary" id="t-prev" aria-label="Précédent">⏮</button>
          <button class="btn" id="t-pause">${paused ? "▶ Reprendre" : "⏸ Pause"}</button>
          <button class="btn secondary" id="t-next" aria-label="Suivant">⏭</button>
        </div>
        <button class="btn ghost" id="t-quit" style="margin-top:10px">Quitter la séance</button>
      </div>`;

    document.getElementById("t-pause").onclick = () => {
      paused = !paused;
      ensureAudio();
      paint();
    };
    document.getElementById("t-next").onclick = () => goto(i + 1);
    document.getElementById("t-prev").onclick = () => goto(Math.max(0, i - 1));
    document.getElementById("t-quit").onclick = () => closeModal();
    document.getElementById("t-sound").onclick = (e) => {
      settings.sound = !settings.sound;
      saveSettings(settings);
      e.currentTarget.textContent = settings.sound ? "🔊" : "🔇";
      if (settings.sound) {
        ensureAudio();
        beep(880, 0.1);
      }
    };
  }

  function goto(n) {
    if (n >= phases.length) return finish();
    i = n;
    remaining = phases[i].dur;
    beep(880, 0.12);
    paint();
  }

  function finish() {
    clearSessionTimer();
    progDone.add(day.index);
    saveProgDone(progDone);
    // Enregistre la séance dans l'historique (onglet Progrès).
    logs.push({
      id: "log_" + Date.now(),
      kind: "program",
      routineId: "prog-" + day.index,
      name: "Programme J" + day.index + " — " + day.name,
      date: new Date().toISOString(),
      volume: 0,
      minutes: day.estMin,
      entries: [],
    });
    saveLogs(logs);
    beep(1175, 0.18);
    setTimeout(() => beep(1568, 0.22), 200);
    modalBody.innerHTML = `
      <div class="timer done">
        <div class="timer-illus"><div class="timer-emoji">✅</div></div>
        <h2 style="text-align:center;margin:6px 0">Séance terminée !</h2>
        <p style="text-align:center;color:var(--muted)">Jour ${day.index} validé. Beau travail 💪</p>
        <button class="btn" id="t-finish" style="margin-top:8px">Terminer</button>
      </div>`;
    document.getElementById("t-finish").onclick = () => {
      closeModal();
      renderProgramme();
    };
  }

  openModal("");
  paint();
  clearSessionTimer();
  sessionTimer = setInterval(() => {
    if (paused) return;
    remaining--;
    if (remaining > 0 && remaining <= 3) beep(660, 0.07);
    if (remaining <= 0) return goto(i + 1);
    const c = document.querySelector(".timer-count");
    if (c) c.textContent = fmt(remaining);
  }, 1000);
}

// ---------- Modal plumbing ----------
const modalRoot = document.getElementById("modal-root");
const modalBody = document.getElementById("modal-body");

function openModal(html) {
  modalBody.innerHTML = html;
  modalRoot.classList.remove("hidden");
}

function closeModal() {
  clearSessionTimer();
  modalRoot.classList.add("hidden");
  modalBody.innerHTML = "";
}

modalRoot.addEventListener("click", (e) => {
  if (e.target.dataset.close === "1") closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalRoot.classList.contains("hidden")) closeModal();
});

// ---------- Boot ----------
render();
