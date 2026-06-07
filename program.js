// Programme « Ventre plat & Taille fine » — 8 semaines, une séance par jour.
// Le plan est généré de façon déterministe pour rester compact et cohérent.

const PROGRAM_META = {
  title: "Ventre plat & Taille fine",
  weeks: 8,
  perDay: "15–20 min",
  goal: "Perdre du ventre et affiner la taille",
  note:
    "Important : on ne perd pas de graisse localement. Ce programme combine gainage, " +
    "obliques et cardio pour dépenser des calories et renforcer la sangle abdominale. " +
    "Associez-le à une alimentation en léger déficit calorique et à de l'activité quotidienne " +
    "(marche) pour voir le ventre s'affiner.",
};

// Six axes de séance qui tournent sur les 6 jours d'entraînement de la semaine.
const PROGRAM_FOCUSES = [
  {
    key: "core",
    name: "Gainage profond",
    note: "On renforce la sangle abdominale en profondeur.",
    pool: ["plank", "crunch", "hollow-hold", "leg-raise", "flutter-kicks"],
  },
  {
    key: "cardio",
    name: "Cardio brûle-graisses",
    note: "On fait grimper le rythme cardiaque pour brûler un maximum de calories.",
    pool: ["jumping-jacks", "high-knees", "mountain-climbers", "burpee", "squat"],
  },
  {
    key: "waist",
    name: "Taille & obliques",
    note: "Rotations et obliques pour dessiner la taille.",
    pool: ["russian-twist", "bicycle-crunch", "side-plank", "mountain-climbers", "plank"],
  },
  {
    key: "full",
    name: "Full-body express",
    note: "Tout le corps pour dépenser un maximum d'énergie.",
    pool: ["squat", "pushup", "mountain-climbers", "lunge", "burpee"],
  },
  {
    key: "abs",
    name: "Abdos & cardio",
    note: "Alternance abdos et cardio, sans temps mort.",
    pool: ["bicycle-crunch", "high-knees", "crunch", "jumping-jacks", "leg-raise"],
  },
  {
    key: "hiit",
    name: "HIIT taille fine",
    note: "Intervalles intenses pour la taille et la combustion des graisses.",
    pool: ["burpee", "russian-twist", "mountain-climbers", "side-plank", "jumping-jacks"],
  },
];

// Progression douce de l'intensité sur les 8 semaines.
function _weekParams(week) {
  if (week <= 2) return { rounds: 4, work: 30, restSec: 20 };
  if (week <= 4) return { rounds: 4, work: 35, restSec: 20 };
  if (week <= 6) return { rounds: 4, work: 40, restSec: 15 };
  return { rounds: 4, work: 45, restSec: 15 };
}

function buildProgram() {
  const days = [];
  let idx = 0;
  for (let w = 1; w <= PROGRAM_META.weeks; w++) {
    for (let d = 1; d <= 7; d++) {
      idx++;
      // Jour 7 de chaque semaine : récupération active.
      if (d === 7) {
        days.push({
          index: idx,
          week: w,
          dow: d,
          rest: true,
          name: "Récupération active",
          note: "Marche 20–30 min + étirements doux. Le repos fait partie du programme.",
        });
        continue;
      }
      const focus = PROGRAM_FOCUSES[(d - 1) % PROGRAM_FOCUSES.length];
      const p = _weekParams(w);
      // Choisit 4 exercices, en décalant le départ selon la semaine pour varier.
      const start = (w - 1) % focus.pool.length;
      const exercises = [];
      for (let i = 0; i < 4; i++) exercises.push(focus.pool[(start + i) % focus.pool.length]);
      const coreSec = p.rounds * exercises.length * (p.work + p.restSec);
      const estMin = Math.round((60 + coreSec + 60) / 60); // + échauffement + retour au calme
      days.push({
        index: idx,
        week: w,
        dow: d,
        rest: false,
        name: focus.name,
        focusKey: focus.key,
        note: focus.note,
        rounds: p.rounds,
        work: p.work,
        restSec: p.restSec,
        exercises,
        estMin,
      });
    }
  }
  return days;
}

const PROGRAM = buildProgram();
const PROGRAM_TOTAL = PROGRAM.length;
