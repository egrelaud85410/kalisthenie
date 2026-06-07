// Illustrations filaires (SVG) de chaque exercice — intégrées, sans dépendance
// ni image externe. Chaque entrée est associée à l'`id` de l'exercice.

const SVG = (inner) =>
  `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" class="ex-svg" role="img">${inner}</svg>`;

const GROUND = '<line x1="18" y1="122" x2="182" y2="122" stroke="#39424f" stroke-width="3" stroke-linecap="round"/>';
const G = '<g fill="none" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">';
const HEAD = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#4ade80"/>`;
// Équipement (barres, appuis) mis en évidence dans la couleur d'accent.
const BAR = (x1, y1, x2, y2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#4ade80" stroke-width="4" stroke-linecap="round"/>`;

const EXERCISE_SVG = {
  // Pompes — appui mains/pieds, corps gainé en ligne droite.
  pushup: SVG(
    GROUND +
      G +
      '<polyline points="168,114 120,104 74,96"/>' +
      '<line x1="74" y1="96" x2="80" y2="118"/>' +
      '</g>' +
      HEAD(62, 92)
  ),

  // Pompes sur genoux — appui sur les genoux, pieds relevés.
  "knee-pushup": SVG(
    GROUND +
      G +
      '<polyline points="150,116 122,106 78,96"/>' +
      '<line x1="150" y1="116" x2="170" y2="104"/>' +
      '<line x1="78" y1="96" x2="84" y2="118"/>' +
      '</g>' +
      HEAD(66, 92)
  ),

  // Pompes piquées — position en V inversé, tête vers le sol.
  "pike-pushup": SVG(
    GROUND + G + '<polyline points="72,116 110,70 150,118"/>' + '</g>' + HEAD(86, 100)
  ),

  // Dips — appui sur barres parallèles, bras fléchis.
  dip: SVG(
    BAR(52, 74, 150, 74) +
      G +
      '<line x1="100" y1="74" x2="100" y2="104"/>' +
      '<polyline points="100,74 112,86 104,74"/>' +
      '<polyline points="100,104 110,118 96,122"/>' +
      '</g>' +
      HEAD(100, 62)
  ),

  // Tractions — suspension à la barre, position haute (bras fléchis).
  pullup: SVG(
    BAR(42, 30, 158, 30) +
      G +
      '<line x1="95" y1="30" x2="99" y2="56"/>' +
      '<line x1="105" y1="30" x2="101" y2="56"/>' +
      '<line x1="100" y1="56" x2="100" y2="94"/>' +
      '<line x1="100" y1="94" x2="92" y2="118"/>' +
      '<line x1="100" y1="94" x2="108" y2="118"/>' +
      '</g>' +
      HEAD(100, 46)
  ),

  // Rowing inversé — corps horizontal sous une barre basse, face vers le haut.
  row: SVG(
    BAR(60, 58, 150, 58) +
      GROUND +
      G +
      '<polyline points="162,110 116,100 72,94"/>' +
      '<line x1="72" y1="94" x2="78" y2="58"/>' +
      '</g>' +
      HEAD(60, 92)
  ),

  // Tractions supination — suspension bras tendus.
  chinup: SVG(
    BAR(42, 30, 158, 30) +
      G +
      '<line x1="98" y1="30" x2="100" y2="60"/>' +
      '<line x1="102" y1="30" x2="100" y2="60"/>' +
      '<line x1="100" y1="60" x2="100" y2="100"/>' +
      '<line x1="100" y1="100" x2="93" y2="122"/>' +
      '<line x1="100" y1="100" x2="107" y2="122"/>' +
      '</g>' +
      HEAD(100, 48)
  ),

  // Squat — descente cuisses parallèles, hanches en arrière.
  squat: SVG(
    GROUND +
      G +
      '<polyline points="95,120 114,96 86,92"/>' +
      '<line x1="86" y1="92" x2="80" y2="62"/>' +
      '<line x1="80" y1="66" x2="112" y2="74"/>' +
      '</g>' +
      HEAD(78, 50)
  ),

  // Fentes — grand pas avant, genou arrière vers le sol.
  lunge: SVG(
    GROUND +
      G +
      '<polyline points="120,120 120,96 100,92"/>' +
      '<polyline points="100,92 78,114 62,120"/>' +
      '<line x1="100" y1="92" x2="100" y2="62"/>' +
      '<line x1="100" y1="70" x2="112" y2="84"/>' +
      '</g>' +
      HEAD(100, 50)
  ),

  // Pistol squat assisté — une jambe tendue devant, appui pour l'équilibre.
  "pistol-progression": SVG(
    BAR(160, 40, 160, 120) +
      GROUND +
      G +
      '<polyline points="110,120 122,96 104,98"/>' +
      '<line x1="104" y1="98" x2="60" y2="90"/>' +
      '<line x1="104" y1="98" x2="100" y2="64"/>' +
      '<line x1="100" y1="68" x2="156" y2="82"/>' +
      '</g>' +
      HEAD(98, 52)
  ),

  // Planche — appui sur les avant-bras, corps gainé en ligne droite.
  plank: SVG(
    GROUND +
      G +
      '<polyline points="165,116 122,108 80,100"/>' +
      '<line x1="80" y1="100" x2="75" y2="118"/>' +
      '<line x1="73" y1="118" x2="94" y2="118"/>' +
      '</g>' +
      HEAD(68, 97)
  ),

  // Hollow body — allongé sur le dos, corps en banane peu marquée.
  "hollow-hold": SVG(
    '<line x1="18" y1="126" x2="182" y2="126" stroke="#39424f" stroke-width="3" stroke-linecap="round"/>' +
      G +
      '<path d="M46,102 Q100,120 160,94"/>' +
      '<line x1="46" y1="102" x2="36" y2="92"/>' +
      '</g>' +
      HEAD(54, 99)
  ),

  // Relevés de jambes suspendu — suspension, jambes montées à l'horizontale.
  "leg-raise": SVG(
    BAR(42, 24, 158, 24) +
      G +
      '<line x1="98" y1="24" x2="100" y2="60"/>' +
      '<line x1="102" y1="24" x2="100" y2="60"/>' +
      '<line x1="100" y1="60" x2="100" y2="96"/>' +
      '<polyline points="100,96 132,94 160,92"/>' +
      '</g>' +
      HEAD(100, 46)
  ),

  // Jumping jacks — debout, bras en V et jambes écartées en plein saut.
  "jumping-jacks": SVG(
    GROUND +
      G +
      '<line x1="100" y1="49" x2="100" y2="86"/>' +
      '<line x1="100" y1="54" x2="74" y2="32"/>' +
      '<line x1="100" y1="54" x2="126" y2="32"/>' +
      '<line x1="100" y1="86" x2="80" y2="120"/>' +
      '<line x1="100" y1="86" x2="120" y2="120"/>' +
      '</g>' +
      HEAD(100, 40)
  ),

  // Montées de genoux — course sur place, un genou haut.
  "high-knees": SVG(
    GROUND +
      G +
      '<line x1="96" y1="55" x2="96" y2="90"/>' +
      '<line x1="96" y1="60" x2="78" y2="50"/>' +
      '<line x1="96" y1="60" x2="112" y2="72"/>' +
      '<line x1="96" y1="90" x2="92" y2="120"/>' +
      '<polyline points="96,90 120,90 114,108"/>' +
      '</g>' +
      HEAD(96, 46)
  ),

  // Grimpeur — position de planche, un genou ramené vers la poitrine.
  "mountain-climbers": SVG(
    GROUND +
      G +
      '<polyline points="165,116 120,102 80,98"/>' +
      '<line x1="80" y1="98" x2="80" y2="118"/>' +
      '<line x1="120" y1="102" x2="108" y2="118"/>' +
      '</g>' +
      HEAD(68, 94)
  ),

  // Burpees — phase basse, accroupi mains au sol avant le saut.
  burpee: SVG(
    GROUND +
      G +
      '<polyline points="80,82 104,100 150,118"/>' +
      '<line x1="80" y1="82" x2="84" y2="120"/>' +
      '<line x1="104" y1="100" x2="116" y2="118"/>' +
      '</g>' +
      HEAD(74, 74)
  ),

  // Crunch — allongé, genoux fléchis, épaules décollées.
  crunch: SVG(
    GROUND +
      G +
      '<polyline points="74,98 112,112 126,92 146,110"/>' +
      '<line x1="74" y1="98" x2="66" y2="86"/>' +
      '</g>' +
      HEAD(58, 96)
  ),

  // Crunch bicyclette — une jambe tendue, l'autre repliée, en rotation.
  "bicycle-crunch": SVG(
    GROUND +
      G +
      '<line x1="76" y1="100" x2="112" y2="110"/>' +
      '<line x1="112" y1="110" x2="156" y2="116"/>' +
      '<polyline points="112,110 124,90 132,104"/>' +
      '<line x1="76" y1="100" x2="70" y2="88"/>' +
      '</g>' +
      HEAD(60, 98)
  ),

  // Russian twist — assis en équilibre, buste incliné, mains sur le côté.
  "russian-twist": SVG(
    GROUND +
      G +
      '<line x1="100" y1="108" x2="80" y2="82"/>' +
      '<polyline points="100,108 124,96 120,118"/>' +
      '<line x1="82" y1="86" x2="112" y2="96"/>' +
      '</g>' +
      HEAD(76, 72)
  ),

  // Gainage latéral — appui sur un avant-bras, corps aligné, bras levé.
  "side-plank": SVG(
    GROUND +
      G +
      '<polyline points="165,92 120,98 80,104"/>' +
      '<line x1="80" y1="104" x2="74" y2="120"/>' +
      '<line x1="72" y1="120" x2="90" y2="118"/>' +
      '<line x1="80" y1="104" x2="80" y2="80"/>' +
      '</g>' +
      HEAD(66, 98)
  ),

  // Battements de jambes — allongé, jambes tendues en ciseaux.
  "flutter-kicks": SVG(
    GROUND +
      G +
      '<line x1="70" y1="108" x2="112" y2="110"/>' +
      '<line x1="112" y1="110" x2="150" y2="92"/>' +
      '<line x1="112" y1="110" x2="152" y2="116"/>' +
      '<line x1="70" y1="108" x2="60" y2="114"/>' +
      '</g>' +
      HEAD(56, 106)
  ),
};
