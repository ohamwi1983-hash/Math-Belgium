import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Fonctions trigonométriques, partie « Le cercle trigonométrique et les fonctions trigonométriques » (points 5 à 7).
 * Squelette du coordinateur (02/12/2026, chantier C56) : COPIE du chapitre 5e (4h) « Trigonométrie » (texte en
 * français simple, exemples et figures repris tels quels) adaptée à la 5e (6h), plus les points nouveaux du manuel
 * (chapitre « Fonctions trigonométriques », p. 66–101). Décision du professeur (02/12/2026) : les équations, les
 * inéquations et les extremums d'une sinusoïde ne sont PAS dans ce chapitre (un autre chapitre de 5e (6h) les traite).
 * Cartes : identifiants des copies 56gen29–56gen42 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨carte …⟩` et `// ⟨atelier …⟩` = emplacements réservés aux chantiers E
 * et G. Garder `// ⟨fin-point …⟩` en dernière ligne de chaque `blocks`. Plan : `scratchpad/c56-trigo/plan.md` (et
 * `.claude/rules/content-history.md`).
 *
 * Rédaction des points 5, 6 et 7 (chantier R2, 02/12/2026) d'après l'exploration 3 (p. 69), les explorations 4 à 8
 * (p. 70–74), les synthèses 3 à 7 (p. 78–83) et les exercices 1, 2 et 7 (p. 91 et 93). Centre du cercle noté O
 * partout (le manuel écrit C dans les synthèses). Exercice 1 (repérer un angle par son sinus, son cosinus ou sa
 * tangente) : lecture sur le cercle et mesures principales seulement, aucune famille de solutions (les équations
 * trigonométriques sont dans un autre chapitre de 5e (6h)). Exploration 7 g : les items 3 et 7, faux exprès, sont
 * donnés en `wrongRight`. Énergie solaire (exploration 4) : moyenne des 13 hauteurs d'heure en heure, jamais
 * l'intégrale. Nombres recalculés : `scratchpad/c56-trigo/r2/calc.py`.
 */
const PI = Math.PI

// Fonction tan sur plusieurs périodes : segments entre asymptotes consécutives, avec une petite
// marge (0,05) pour ne jamais échantillonner exactement sur une asymptote.
const TAN_ASYMPTOTES = [-7 * (PI / 2), -5 * (PI / 2), -3 * (PI / 2), -PI / 2, PI / 2, 3 * (PI / 2), 5 * (PI / 2), 7 * (PI / 2)]
const TAN_BOUNDS = [-4 * PI, ...TAN_ASYMPTOTES, 4 * PI]
const TAN_CURVES = TAN_BOUNDS.slice(0, -1).map((lo, i) => ({
  fn: Math.tan,
  tone: 'accent' as const,
  xMin: lo + 0.05,
  xMax: TAN_BOUNDS[i + 1] - 0.05,
}))
const TAN_TICKS = [-3 * PI, -2 * PI, -PI, PI, 2 * PI, 3 * PI]
const TAN_TICK_LABELS = { [-3 * PI]: '−3π', [-2 * PI]: '−2π', [-PI]: '−π', [PI]: 'π', [2 * PI]: '2π', [3 * PI]: '3π' }

// Graduations d'un tour complet [0 ; 2π] (roue de vélo, ombre du rayon, énergie solaire).
const TOUR_TICKS = [PI / 2, PI, 3 * (PI / 2), 2 * PI]
const TOUR_TICK_LABELS = { [PI / 2]: 'π⁄2', [PI]: 'π', [3 * (PI / 2)]: '3π⁄2', [2 * PI]: '2π' }
// Les 13 positions P₀, …, P₁₂ de la pipette (arcs égaux de π/6).
const DOUZIEMES = Array.from({ length: 13 }, (_, k) => (k * PI) / 6)
const INDICES = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉', '₁₀', '₁₁']

// Exercice 1 (p. 91) : angles de référence lus à la calculatrice (mode radian), recalculés.
const ASIN_07 = Math.asin(0.7) // ≈ 0,7754 rad
const ACOS_M03 = Math.acos(-0.3) // ≈ 1,8755 rad
const ATAN_2 = Math.atan(2) // ≈ 1,1071 rad

// Angles associés : un angle a « au hasard » (≈ 26°), assez loin des axes pour que les six points se distinguent.
const A_ASSOCIE = 0.45

export const sectionsCercleFonctions: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 5 — NOUVEAU (manuel : exploration 3 p. 69, synthèses 3 et 4 p. 78–80, exercices 1, 2, 7).
  // Reprend les blocs « Le cercle trigonométrique, pour n'importe quel réel » du point 4 de la 4h
  // (cercle à 16 angles, tableau des valeurs exactes, carte 5gen51 → 56gen33, historique d'Hipparque).
  {
    id: 'cercle-radian',
    number: 5,
    title: 'Le cercle trigonométrique et le radian',
    kicker: 'enrouler la droite des réels — x + 2kπ, mesure principale dans ]−π ; π]',
    titreCourt: 'Cercle et radian',
    partie: 'Le cercle trigonométrique et les fonctions trigonométriques',
    essentiel: [
      "Chaque réel $x$ a un seul point image $M(\\cos x\\,;\\sin x)$ sur le cercle trigonométrique. Les réels $x + 2k\\pi$ ($k \\in \\mathbb{Z}$) ont le même.",
      "La **mesure principale** d'un angle orienté est sa seule mesure dans $]-\\pi\\,;\\pi]$.",
      "$180^\\circ = \\pi$ rad : multiplie par $\\dfrac{\\pi}{180}$ pour passer des degrés aux radians, par $\\dfrac{180}{\\pi}$ dans l'autre sens.",
    ],
    enTroisPhrases: [
      'On enroule la droite des réels autour du cercle trigonométrique, comme un mètre ruban.',
      'Le point image de $x$ a pour coordonnées $(\\cos x\\,;\\sin x)$, et $x + 2k\\pi$ tombe au même point.',
      'La mesure principale est la mesure qui est dans $]-\\pi\\,;\\pi]$ : $-\\pi$ est exclu, $\\pi$ est compris.',
    ],
    cartes: [
      { question: 'Quelle est la mesure principale de $\\dfrac{17\\pi}{6}$ ?', reponse: '$\\dfrac{17\\pi}{6} - 2\\pi = \\dfrac{5\\pi}{6}$, qui est bien dans $]-\\pi\\,;\\pi]$.' },
      { question: '$\\dfrac{5\\pi}{4}$ et $-\\dfrac{3\\pi}{4}$ mesurent-ils le même angle orienté ?', reponse: 'Oui : $-\\dfrac{3\\pi}{4} - \\dfrac{5\\pi}{4} = -2\\pi$, un multiple de $2\\pi$.' },
      { question: 'Combien de degrés vaut $1$ radian ?', reponse: '$\\dfrac{180^\\circ}{\\pi} \\approx 57{,}3^\\circ$.' },
      { question: 'Convertis $215^\\circ$ en radians.', reponse: '$215 \\times \\dfrac{\\pi}{180} = \\dfrac{43\\pi}{36}$ rad.' },
    ],
    blocks: [
      { kind: 'video', title: 'Arcs et secteurs (3/3) : le cercle trigonométrique', youtubeId: '_1kh3SXWfwM' },
      {
        kind: 'intuition',
        label: 'Tu connais déjà ça',
        text:
          "Depuis la 4e, tu sais que cos et sin donnent les coordonnées d'un point sur le cercle trigonométrique. " +
          "Ici, on ne change rien à cette idée. On va juste plus loin. " +
          "Au lieu d'un angle entre 0° et 360°, on enroule n'importe quel nombre réel autour du cercle. Ce nombre peut être très grand, ou même négatif. " +
          "Le principe reste exactement le même.",
      },
      { kind: 'subheading', text: 'Le cercle trigonométrique, pour n\'importe quel réel' },
      {
        kind: 'definition',
        label: 'Définition — cercle trigonométrique',
        items: [
          "Le **cercle trigonométrique** est le cercle de centre O et de rayon 1, dans un repère orthonormé. " +
            "Dans un repère orthonormé, les deux axes sont perpendiculaires et ont la même unité.",
          "On le parcourt à partir du point $A(1\\,;0)$. " +
            "Le **sens positif** est le sens inverse des aiguilles d'une montre.",
        ],
      },
      {
        kind: 'para',
        text:
          "Comment graduer ce cercle ? " +
          "Place la droite des réels verticalement, tangente au cercle en A : elle touche le cercle en A seulement. " +
          "Son 0 est en A et elle monte vers les réels positifs. " +
          "Enroule-la ensuite autour du cercle, sans l'étirer. " +
          "La partie positive s'enroule dans le sens positif, la partie négative dans l'autre sens.",
      },
      {
        kind: 'illustration',
        // Domaine isotrope (3,2 × 3,0 = 16/15) : 100 px par unité, donc un arc de rayon 100 px
        // suit exactement le cercle de rayon 1. M = point image de 1, M′ = point image de −1.
        illustration: {
          kind: 'vectorPlane',
          xMin: -1.6,
          xMax: 1.6,
          yMin: -1.2,
          yMax: 1.8,
          circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
          vectors: [
            { from: { x: 1, y: -1.2 }, to: { x: 1, y: 1.8 }, tone: 'ink' },
            { from: { x: 1, y: 0 }, to: { x: 1, y: 1 }, tone: 'accent', arrow: false },
            { from: { x: 1, y: 0 }, to: { x: 1, y: -1 }, tone: 'good', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: Math.cos(1), y: Math.sin(1) }, tone: 'faint', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: Math.cos(1), y: -Math.sin(1) }, tone: 'faint', arrow: false },
          ],
          angleArcs: [
            { cx: 0, cy: 0, fromDeg: 0, toDeg: 180 / PI, radiusPx: 100, tone: 'accent' },
            { cx: 0, cy: 0, fromDeg: -180 / PI, toDeg: 0, radiusPx: 100, tone: 'good' },
          ],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
            { x: 1, y: 0, label: 'A', tone: 'ink', labelPos: 'right' },
            { x: 1, y: 1, label: '1', tone: 'accent', labelPos: 'right' },
            { x: 1, y: PI / 2, label: 'π⁄2', tone: 'ink', labelPos: 'right' },
            { x: 1, y: -1, label: '−1', tone: 'good', labelPos: 'right' },
            { x: Math.cos(1), y: Math.sin(1), label: 'M', tone: 'accent', labelPos: 'above' },
            { x: Math.cos(1), y: -Math.sin(1), label: 'M′', tone: 'good', labelPos: 'below' },
          ],
          caption:
            "la droite des réels est tangente au cercle en A, son 0 est en A. " +
            "Le segment de A à 1 (orange) s'enroule sur l'arc orange : il arrive en M, le point image de $1$. " +
            "Le segment de A à $-1$ (vert) s'enroule dans l'autre sens et arrive en M′, le point image de $-1$.",
        },
      },
      {
        kind: 'intuition',
        label: 'Pour visualiser',
        text:
          "Imagine un mètre ruban que tu enroules autour d'une boîte ronde de rayon 1. " +
          "Chaque graduation du ruban se pose sur un seul point de la boîte. " +
          "Le ruban est plus long que le tour de la boîte : il fait plusieurs tours. " +
          "Plusieurs graduations se posent donc au même endroit, une par tour.",
      },
      {
        kind: 'rappel',
        label: 'Point image d\'un réel',
        items: [
          "À chaque réel $x$ correspond un seul point $M$ du cercle : son **point image**. " +
            "Pour l'obtenir, pars de $A$ et parcours un arc de longueur $|x|$. " +
            "Tu tournes dans le sens positif si $x > 0$, dans le sens négatif si $x < 0$.",
          "Le cercle a pour longueur $2\\pi$ (son rayon vaut 1). " +
            "Un tour complet ajoute donc $2\\pi$. " +
            "Ainsi, à chaque point $M$ correspondent tous les réels $x + 2k\\pi$, avec $k \\in \\mathbb{Z}$. " +
            "Ici, $k$ est un nombre entier : il compte les tours, dans un sens ou dans l'autre.",
        ],
      },
      {
        kind: 'para',
        text:
          "Ce nombre $x$ mesure aussi l'angle $\\widehat{AOM}$ en **radians**, comme au point 2. " +
          "En effet, sur un cercle de rayon 1, un angle de 1 radian découpe un arc de longueur 1. " +
          "Le demi-tour (l'angle plat) découpe un demi-cercle, de longueur $\\pi$ : il mesure $\\pi$ radians. " +
          "Donc $1$ radian vaut $\\dfrac{180^\\circ}{\\pi} \\approx 57{,}3^\\circ$.",
      },
      { kind: 'subheading', text: 'Angle orienté et mesure principale' },
      {
        kind: 'definition',
        label: 'Définition — angle orienté et ses mesures',
        items: [
          "Un **angle orienté** est formé par les rayons $[OA]$ et $[OM]$, parcourus dans le sens positif. " +
            "Si l'arc parcouru de $A$ à $M$ mesure $x$, alors $x$ est **une** mesure en radians de cet angle.",
          "Si le point continue à tourner et revient en $M$, l'arc parcouru vaut $x + 2\\pi$, puis $x + 4\\pi$… " +
            "Toutes les mesures de l'angle orienté sont donc les réels $x + 2k\\pi$, avec $k \\in \\mathbb{Z}$.",
        ],
      },
      {
        kind: 'definition',
        label: 'Définition — mesure principale',
        items: [
          "La **mesure principale** d'un angle orienté est la seule de ses mesures qui est dans l'intervalle $]-\\pi\\,;\\pi]$.",
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — trouver la mesure principale',
        items: [
          "Si la mesure est plus grande que $\\pi$, retire $2\\pi$ (un tour) autant de fois qu'il le faut.",
          "Si la mesure est plus petite que $-\\pi$ ou égale à $-\\pi$, ajoute $2\\pi$ autant de fois qu'il le faut.",
          "Arrête-toi dès que le résultat est dans $]-\\pi\\,;\\pi]$.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'mesure principale — fraction de π',
        formula: 'Trouve la mesure principale de $\\dfrac{17\\pi}{6}$.',
        steps: [
          { tag: 'comparer à π', text: '$\\dfrac{17\\pi}{6} > \\pi$, car $\\dfrac{17}{6} \\approx 2{,}83 > 1$.' },
          { tag: 'retirer un tour : 2π = 12π⁄6', text: '$\\dfrac{17\\pi}{6} - \\dfrac{12\\pi}{6} = \\dfrac{5\\pi}{6}$' },
          { tag: 'vérifier', text: '$\\dfrac{5\\pi}{6}$ est entre $-\\pi$ et $\\pi$ : on s\'arrête.' },
        ],
        result: { tag: 'résultat', text: 'La mesure principale est $\\dfrac{5\\pi}{6}$.' },
      },
      {
        kind: 'exemple',
        badge: 'mesure principale — valeur décimale',
        formula: 'Trouve la mesure principale de $-5{,}175$ rad.',
        steps: [
          { tag: 'comparer à −π ≈ −3,14', text: '$-5{,}175 < -\\pi$ : il faut ajouter un tour.' },
          { tag: 'ajouter 2π ≈ 6,283', text: '$-5{,}175 + 2\\pi \\approx 1{,}108$' },
          { tag: 'vérifier', text: '$1{,}108$ est entre $-\\pi$ et $\\pi$ : on s\'arrête.' },
        ],
        result: { tag: 'résultat', text: 'La mesure principale est environ $1{,}108$ rad.' },
      },
      {
        kind: 'exemple',
        badge: 'même angle orienté ?',
        formula:
          'Les réels $a$ et $b$ sont-ils des mesures du même angle orienté ? ' +
          'Deux mesures du même angle diffèrent d\'un multiple de $2\\pi$ : calcule $b - a$.',
        steps: [
          { tag: 'a = 5π⁄12 et b = 27π⁄12', text: '$b - a = \\dfrac{22\\pi}{12} = \\dfrac{11\\pi}{6}$. Ce n\'est pas un multiple de $2\\pi$ : non.' },
          { tag: 'a = 5π⁄4 et b = −3π⁄4', text: '$b - a = -\\dfrac{8\\pi}{4} = -2\\pi$. C\'est un multiple de $2\\pi$ : oui.' },
          { tag: 'a = −7π⁄3 et b = 5π⁄3', text: '$b - a = \\dfrac{12\\pi}{3} = 4\\pi = 2 \\times 2\\pi$ : oui.' },
          { tag: 'a = 2π⁄11 et b = 23π⁄11', text: '$b - a = \\dfrac{21\\pi}{11}$. C\'est un peu moins que $2\\pi$ : non.' },
        ],
        result: { tag: 'résultat', text: 'Oui pour la deuxième et la troisième paire, non pour les deux autres.' },
      },
      {
        kind: 'piege',
        label: 'Piège — ]−π ; π] et pas [0 ; 2π[',
        text:
          "La mesure principale n'est pas toujours positive. " +
          "Par exemple, la mesure principale de $\\dfrac{5\\pi}{4}$ est $\\dfrac{5\\pi}{4} - 2\\pi = -\\dfrac{3\\pi}{4}$. " +
          "Attention aussi aux bornes : $\\pi$ est une mesure principale, mais $-\\pi$ n'en est pas une.",
      },
      { kind: 'subheading', text: 'Convertir des degrés en radians, et inversement' },
      {
        kind: 'para',
        text:
          "Les degrés et les radians sont proportionnels : un demi-tour vaut $180^\\circ$ ou $\\pi$ radians. " +
          "Un tableau de proportionnalité suffit donc pour passer d'une unité à l'autre.",
      },
      {
        kind: 'featureTable',
        caption: 'Tableau de proportionnalité entre degrés et radians',
        headers: ['', 'un demi-tour', 'un degré', 'un radian'],
        rows: [
          ['en degrés', '$180^\\circ$', '$1^\\circ$', '$\\dfrac{180^\\circ}{\\pi} \\approx 57{,}3^\\circ$'],
          ['en radians', '$\\pi$', '$\\dfrac{\\pi}{180} \\approx 0{,}0175$', '$1$'],
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — convertir',
        items: [
          'Des degrés vers les radians : multiplie par $\\dfrac{\\pi}{180}$, puis simplifie la fraction.',
          'Des radians vers les degrés : multiplie par $\\dfrac{180}{\\pi}$. Si la mesure contient $\\pi$, il se simplifie.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'conversions dans les deux sens',
        formula: 'Convertis en degrés $\\dfrac{16\\pi}{5}$, $-\\dfrac{17\\pi}{20}$ et $1{,}37$ rad. Convertis en radians $215^\\circ$, $1025^\\circ$ et $234{,}15^\\circ$.',
        steps: [
          { tag: 'radians → degrés', text: '$\\dfrac{16\\pi}{5} \\times \\dfrac{180}{\\pi} = 16 \\times 36 = 576^\\circ$ et $-\\dfrac{17\\pi}{20} \\times \\dfrac{180}{\\pi} = -17 \\times 9 = -153^\\circ$' },
          { tag: 'radians sans π → degrés (calculatrice)', text: '$1{,}37 \\times \\dfrac{180}{\\pi} \\approx 78{,}50^\\circ$' },
          { tag: 'degrés → radians, fraction simplifiée', text: '$215 \\times \\dfrac{\\pi}{180} = \\dfrac{43\\pi}{36}$ et $1025 \\times \\dfrac{\\pi}{180} = \\dfrac{205\\pi}{36}$' },
          { tag: 'degrés décimaux → radians (calculatrice)', text: '$234{,}15 \\times \\dfrac{\\pi}{180} \\approx 4{,}0867$ rad' },
        ],
        result: { tag: '', text: '' },
      },
      { kind: 'subheading', text: 'Lire le cosinus, le sinus et la tangente sur le cercle' },
      {
        kind: 'rappel',
        label: 'Rappel — cos et sin sur le cercle',
        items: [
          "Sur ce cercle, l'abscisse (la coordonnée horizontale) du point image de $x$ est $\\cos x$. " +
          "Son ordonnée (la coordonnée verticale) est $\\sin x$. " +
          "Le point image est donc $M(\\cos x\\,;\\sin x)$. " +
          "C'est la vraie définition de cos et sin, pour n'importe quel réel. " +
          "Elle ne vaut pas seulement pour un angle aigu (plus petit qu'un angle droit) d'un triangle rectangle.",
          "La tangente $\\tan x$ se lit sur une autre droite : la tangente au cercle en $A$. " +
          "Tu la retrouveras au point 7.",
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          pointLabelStyle: 'mono',
          projectToXAxis: true,
          projectToYAxis: true,
          freeLabels: [
            { x: 0.34, y: 1.32, text: 'sin', tone: 'ink' },
            { x: 1.28, y: 0.16, text: 'cos', tone: 'ink' },
          ],
          points: [
            { angle: 0, label: '0°', sublabel: '0', tone: 'ink' },
            { angle: PI / 6, label: '30°', sublabel: 'π⁄6', tone: 'sky' },
            { angle: PI / 4, label: '45°', sublabel: 'π⁄4', tone: 'plan' },
            { angle: PI / 3, label: '60°', sublabel: 'π⁄3', tone: 'rose' },
            { angle: PI / 2, label: '90°', sublabel: 'π⁄2', tone: 'good' },
            { angle: 2 * (PI / 3), label: '120°', sublabel: '2π⁄3', tone: 'rose' },
            { angle: 3 * (PI / 4), label: '135°', sublabel: '3π⁄4', tone: 'plan' },
            { angle: 5 * (PI / 6), label: '150°', sublabel: '5π⁄6', tone: 'sky' },
            { angle: PI, label: '180°', sublabel: 'π', tone: 'bad' },
            { angle: 7 * (PI / 6), label: '210°', sublabel: '7π⁄6', tone: 'sky' },
            { angle: 5 * (PI / 4), label: '225°', sublabel: '5π⁄4', tone: 'plan' },
            { angle: 4 * (PI / 3), label: '240°', sublabel: '4π⁄3', tone: 'rose' },
            { angle: 3 * (PI / 2), label: '270°', sublabel: '3π⁄2', tone: 'accent' },
            { angle: 5 * (PI / 3), label: '300°', sublabel: '5π⁄3', tone: 'rose' },
            { angle: 7 * (PI / 4), label: '315°', sublabel: '7π⁄4', tone: 'plan' },
            { angle: 11 * (PI / 6), label: '330°', sublabel: '11π⁄6', tone: 'sky' },
          ],
          caption:
            "les angles particuliers des quatre quadrants (les quatre quarts du cercle), placés sur le cercle trigonométrique. " +
            "Chaque angle a la même couleur que l'angle de 30°, 45° ou 60° qui lui correspond. " +
            "La projection verticale (pointillé) donne cos, la projection horizontale donne sin. " +
            "Les valeurs exactes sont dans le tableau ci-dessous.",
        },
      },
      {
        kind: 'featureTable',
        headers: ['angle', '0°', '30°', '45°', '60°', '90°', '180°', '270°', '360°'],
        rows: [
          ['en radians', '$0$', '$\\dfrac{\\pi}{6}$', '$\\dfrac{\\pi}{4}$', '$\\dfrac{\\pi}{3}$', '$\\dfrac{\\pi}{2}$', '$\\pi$', '$\\dfrac{3\\pi}{2}$', '$2\\pi$'],
          ['cos', '$1$', '$\\dfrac{\\sqrt{3}}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{1}{2}$', '$0$', '$-1$', '$0$', '$1$'],
          ['sin', '$0$', '$\\dfrac{1}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{\\sqrt{3}}{2}$', '$1$', '$0$', '$-1$', '$0$'],
          ['tan', '$0$', '$\\dfrac{\\sqrt{3}}{3}$', '$1$', '$\\sqrt{3}$', 'non définie', '$0$', 'non définie', '$0$'],
        ],
      },
      {
        kind: 'entrainement',
        title: 'Angles en radians sur le cercle',
        generatorId: '56gen33',
        description: [
          "On te donne un angle en radians (17π⁄6, −5π⁄4, 7π⁄2…). " +
          "Ramène-le dans [0 ; 2π[ et place son point image dans le bon quadrant (le bon quart du cercle). " +
          "Lis ensuite les valeurs exactes de cos et sin sur le cercle quadrillé. " +
          "Enfin, calcule tan, ou dis pourquoi elle n'existe pas. " +
          "Autre version : l'angle est donné en radians ou en degrés. Donne sa mesure principale dans ]−π ; π], puis lis tan sur la tangente au cercle.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 33. Angles en radians sur le cercle »',
      },
      {
        kind: 'historique',
        titre: "Le premier catalogue d'étoiles... et les premières tables trigonométriques",
        text:
          "Le mathématicien et astronome grec **Hipparque de Nicée** (2e siècle av. J.-C.) est considéré comme le père de la trigonométrie. " +
          "Il voulait étudier la position des étoiles et prévoir les éclipses. " +
          "Pour cela, il construit la première table connue qui relie un angle à la longueur d'une corde du cercle. " +
          "C'est l'ancêtre direct de ton tableau sin/cos/tan ci-dessus. " +
          "Son catalogue comptait plus de 850 étoiles. " +
          "Chacune était placée par ses coordonnées dans le ciel, calculées grâce à cette toute nouvelle trigonométrie. " +
          "Aucun de ses écrits originaux n'a survécu. " +
          "Tout ce qu'on sait de son travail vient des résumés de Ptolémée. Ptolémée les a écrits trois siècles plus tard, dans son propre traité d'astronomie.",
      },
      { kind: 'subheading', text: 'Repérer un angle par son sinus, son cosinus ou sa tangente' },
      {
        kind: 'para',
        text:
          "Le cercle se lit aussi dans l'autre sens. " +
          "On connaît le sinus, le cosinus ou la tangente d'un angle, et on cherche où est son point image. " +
          "En général, on trouve deux points du cercle.",
      },
      {
        kind: 'methode',
        label: 'Méthode — repérer les angles sur le cercle',
        items: [
          "Sinus connu, $\\sin x = c$ : trace la droite horizontale $y = c$. " +
            "Elle coupe le cercle en deux points, symétriques par rapport à l'axe vertical.",
          "Cosinus connu, $\\cos x = c$ : trace la droite verticale $x = c$. " +
            "Elle coupe le cercle en deux points, symétriques par rapport à l'axe horizontal.",
          "Tangente connue, $\\tan x = c$ : place le point $T(1\\,;c)$ sur la tangente au cercle en $A$. " +
            "La droite $(OT)$ coupe le cercle en deux points opposés.",
          "Lis un des deux angles à la calculatrice, en mode radian (touches $\\sin^{-1}$, $\\cos^{-1}$, $\\tan^{-1}$). " +
            "Déduis l'autre angle de la symétrie de la figure.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'le sinus vaut 0,7',
        formula: 'Repère sur le cercle les angles dont le sinus vaut $0{,}7$. Donne leurs mesures principales.',
        steps: [
          { tag: 'droite horizontale y = 0,7', text: 'Elle coupe le cercle en deux points $M_1$ et $M_2$, symétriques par rapport à l\'axe vertical.' },
          { tag: 'calculatrice, mode radian', text: '$\\sin^{-1}(0{,}7) \\approx 0{,}775$ rad : c\'est l\'angle de $M_1$.' },
          { tag: 'symétrie par rapport à l\'axe vertical', text: 'L\'angle de $M_2$ vaut $\\pi - 0{,}775 \\approx 2{,}366$ rad.' },
        ],
        result: { tag: 'résultat — deux points du cercle', text: '$x \\approx 0{,}775$ rad ou $x \\approx 2{,}366$ rad (environ $44{,}4^\\circ$ et $135{,}6^\\circ$).' },
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: ASIN_07, label: 'M₁', tone: 'accent' },
            { angle: PI - ASIN_07, label: 'M₂', tone: 'accent' },
          ],
          connectPoints: true,
          horizontalLine: { y: 0.7, label: '' },
          freeLabels: [{ x: -0.13, y: 0.8, text: '0,7', tone: 'accent' }],
          caption: 'la droite $y = 0{,}7$ coupe le cercle en deux points, symétriques par rapport à l\'axe vertical',
        },
      },
      {
        kind: 'exemple',
        badge: 'le cosinus vaut −0,3',
        formula: 'Repère sur le cercle les angles dont le cosinus vaut $-0{,}3$. Donne leurs mesures principales.',
        steps: [
          { tag: 'droite verticale x = −0,3', text: 'Elle coupe le cercle en deux points $M_1$ et $M_2$, symétriques par rapport à l\'axe horizontal.' },
          { tag: 'calculatrice, mode radian', text: '$\\cos^{-1}(-0{,}3) \\approx 1{,}876$ rad : c\'est l\'angle de $M_1$.' },
          { tag: 'symétrie par rapport à l\'axe horizontal', text: 'L\'angle de $M_2$ est l\'opposé : $-1{,}876$ rad.' },
        ],
        result: { tag: 'résultat — deux points du cercle', text: '$x \\approx 1{,}876$ rad ou $x \\approx -1{,}876$ rad (environ $107{,}5^\\circ$ et $-107{,}5^\\circ$).' },
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: ACOS_M03, label: 'M₁', tone: 'accent' },
            { angle: -ACOS_M03, label: 'M₂', tone: 'accent' },
          ],
          connectPoints: true,
          verticalLine: { x: -0.3, label: '' },
          freeLabels: [{ x: -0.5, y: -0.12, text: '−0,3', tone: 'accent' }],
          caption: 'la droite $x = -0{,}3$ coupe le cercle en deux points, symétriques par rapport à l\'axe horizontal',
        },
      },
      {
        kind: 'exemple',
        badge: 'la tangente vaut 2',
        formula: 'Repère sur le cercle les angles dont la tangente vaut $2$. Donne leurs mesures principales.',
        steps: [
          { tag: 'point T(1 ; 2) sur la tangente en A', text: 'La droite $(OT)$ coupe le cercle en deux points $M_1$ et $M_2$, opposés par rapport à O.' },
          { tag: 'calculatrice, mode radian', text: '$\\tan^{-1}(2) \\approx 1{,}107$ rad : c\'est l\'angle de $M_1$.' },
          { tag: 'symétrie de centre O : un demi-tour', text: 'L\'angle de $M_2$ vaut $1{,}107 - \\pi \\approx -2{,}034$ rad.' },
        ],
        result: { tag: 'résultat — deux points du cercle', text: '$x \\approx 1{,}107$ rad ou $x \\approx -2{,}034$ rad (environ $63{,}4^\\circ$ et $-116{,}6^\\circ$).' },
        // Domaine isotrope 3,6 × 3,375 (= 16/15) : le cercle reste rond et T(1 ; 2) reste dans le cadre.
        illustration: {
          kind: 'vectorPlane',
          xMin: -1.8,
          xMax: 1.8,
          yMin: -1.1,
          yMax: 2.275,
          circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
          vectors: [
            { from: { x: 1, y: -1.1 }, to: { x: 1, y: 2.275 }, tone: 'ink', arrow: false },
            { from: { x: -0.55, y: -1.1 }, to: { x: 1.1375, y: 2.275 }, tone: 'accent', arrow: false },
          ],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left' },
            { x: 1, y: 0, label: 'A', tone: 'ink', labelPos: 'right' },
            { x: 1, y: 2, label: 'T', tone: 'good', labelPos: 'right' },
            { x: Math.cos(ATAN_2), y: Math.sin(ATAN_2), label: 'M₁', tone: 'accent', labelPos: 'left' },
            { x: -Math.cos(ATAN_2), y: -Math.sin(ATAN_2), label: 'M₂', tone: 'accent', labelPos: 'left' },
          ],
          caption: 'la droite $(OT)$, avec $T(1\\,;2)$ sur la tangente en A, coupe le cercle en deux points opposés',
        },
      },
      {
        kind: 'attention',
        label: 'Attention — repérer, ce n\'est pas résoudre',
        text:
          "Ici, on repère deux points du cercle et leurs mesures principales. " +
          "Chacun de ces points a encore une infinité d'autres mesures, en ajoutant des tours. " +
          "Trouver toutes ces mesures, c'est résoudre une équation trigonométrique : ce n'est pas le sujet de ce chapitre.",
      },
      {
        kind: 'atelier',
        tag: 'enroulement-reels-widget',
        label: "Manipule toi-même : la droite des réels s'enroule autour du cercle",
        caption:
          "Choisis un réel $x$ et enroule la droite : $x$ arrive sur son point image $M$. " +
          "Ajoute ou retire un tour de $2\\pi$ : le point $M$ ne bouge pas. " +
          "L'atelier donne aussi la mesure principale, dans $]-\\pi\\,;\\pi]$.",
      },
      {
        kind: 'entrainement',
        title: 'Degrés, radians et mesure principale',
        generatorId: '56gen43',
        description: [
          "Passe des degrés aux radians, et des radians aux degrés. " +
          "Ramène un angle dans ]−π ; π] : c'est sa mesure principale. " +
          "Dis aussi si deux mesures repèrent le même angle orienté.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 43. Degrés, radians et mesure principale »',
      },
      {
        kind: 'entrainement',
        title: 'Repérer un angle par son sinus, son cosinus ou sa tangente',
        generatorId: '56gen44',
        description: [
          "On te donne sin θ, cos θ ou tan θ. " +
          "Choisis la droite à tracer sur le cercle et repère les deux points. " +
          "Calcule ensuite les deux mesures principales avec la calculatrice.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 44. Repérer un angle par son sinus, son cosinus ou sa tangente »',
      },
      // ⟨fin-point cercle-radian⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 6 — NOUVEAU (manuel : explorations 4 à 7 p. 70–73, synthèses 5 et 6 p. 81–82).
  // Reprend les blocs « Les trois fonctions de référence » du point 4 de la 4h (paragraphe « machine à
  // fabriquer des courbes », parité, courbes de sin et cos, atelier cercle-trigo-widget) ; le tableau des
  // caractéristiques est refait pour sin et cos seulement (tan : point 7) avec amplitude et racines.
  {
    id: 'sinus-cosinus',
    number: 6,
    title: 'Les fonctions sinus et cosinus',
    kicker: 'période 2π, image [−1 ; 1], amplitude 1, racines — angles associés',
    titreCourt: 'Sinus et cosinus',
    partie: 'Le cercle trigonométrique et les fonctions trigonométriques',
    essentiel: [
      'Les fonctions sin et cos ont pour domaine $\\mathbb{R}$, pour période $2\\pi$, pour ensemble image $[-1\\,;1]$ et pour amplitude $1$.',
      'Racines : $x = k\\pi$ pour sin, $x = \\dfrac{\\pi}{2} + k\\pi$ pour cos. Et $\\cos x = \\sin\\left(x + \\dfrac{\\pi}{2}\\right)$.',
      'Angles associés, lus sur le cercle : $\\sin(\\pi - a) = \\sin a$, $\\cos(-a) = \\cos a$, $\\sin\\left(\\dfrac{\\pi}{2} - a\\right) = \\cos a$…',
    ],
    enTroisPhrases: [
      'Un point qui tourne sur le cercle trace la courbe de sin (sa hauteur) et de cos (son ombre).',
      'Ces deux courbes se répètent tous les $2\\pi$ et restent entre $-1$ et $1$.',
      'Les angles associés, comme $\\pi - a$ ou $-a$, ont des sinus et cosinus égaux ou opposés.',
    ],
    cartes: [
      { question: 'cos est-elle paire ou impaire ? Et sin ?', reponse: 'cos est paire : $\\cos(-x) = \\cos x$ ; sin est impaire : $\\sin(-x) = -\\sin x$.' },
      { question: 'Quelles sont les racines de la fonction cos ?', reponse: '$x = \\dfrac{\\pi}{2} + k\\pi$, avec $k \\in \\mathbb{Z}$.' },
      { question: 'Que vaut $\\sin(\\pi - a)$ ? Et $\\cos(\\pi - a)$ ?', reponse: '$\\sin(\\pi - a) = \\sin a$ et $\\cos(\\pi - a) = -\\cos a$.' },
      { question: 'Comment passe-t-on de la courbe de sin à celle de cos ?', reponse: 'Par une translation de $\\dfrac{\\pi}{2}$ vers la gauche : $\\cos x = \\sin\\left(x + \\dfrac{\\pi}{2}\\right)$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Paramètres d\'une sinusoïde (1/2) : sinus, cosinus, tangente', youtubeId: 'fr8hM_dcfEA' },
      {
        kind: 'para',
        text:
          "Jusqu'ici, le cercle servait à mesurer des longueurs et des aires. " +
          "À partir de maintenant, il devient une **machine à fabriquer des courbes**. " +
          "Fais tourner un point sur le cercle trigonométrique. " +
          "À chaque instant, relève sa hauteur (son sinus). " +
          "Reporte-la en fonction de l'angle parcouru : le point qui tourne trace une courbe en vagues, la sinusoïde. " +
          "Toute la suite du chapitre repose sur ce lien entre le cercle et la courbe : paramètres, lecture graphique, modélisation.",
      },
      { kind: 'subheading', text: 'Un tour complet : la roue de vélo et le sinus' },
      {
        kind: 'para',
        text:
          "Imagine la valve d'une roue de vélo qui tourne sur place, sans avancer. " +
          "On prend le rayon de la roue comme unité : la valve parcourt un cercle de rayon 1. " +
          "On la regarde en 12 positions $P_0$, $P_1$, …, $P_{12}$, séparées par des arcs égaux. " +
          "Le cercle mesure $2\\pi$, donc chaque arc mesure $\\dfrac{2\\pi}{12} = \\dfrac{\\pi}{6}$. " +
          "Le point $P_{12}$ est de retour en $P_0$.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          pointLabelStyle: 'mono',
          projectToYAxis: true,
          points: DOUZIEMES.slice(0, 12).map((angle, k) => ({
            angle,
            label: `P${INDICES[k]}`,
            tone: k === 1 || k === 5 ? ('accent' as const) : ('ink' as const),
          })),
          horizontalLine: { y: 0.5, label: '' },
          caption:
            "les positions $P_0$ à $P_{11}$ de la valve, séparées par des arcs de $\\dfrac{\\pi}{6}$. " +
            "Le pointillé horizontal de chaque point montre sa hauteur. " +
            "$P_1$ et $P_5$ sont à la même hauteur $\\dfrac{1}{2}$.",
        },
      },
      {
        kind: 'para',
        text:
          "Pour chaque position, mesure la **hauteur** de la valve au-dessus du diamètre horizontal. " +
          "Reporte cette hauteur dans un repère, en fonction de la longueur de l'arc parcouru depuis $P_0$. " +
          "Tu obtiens la courbe de la fonction sinus sur $[0\\,;2\\pi]$. " +
          "En effet, la hauteur du point image de $x$ est son ordonnée, $\\sin x$.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: Math.sin, tone: 'accent', xMin: 0, xMax: 2 * PI }],
          xMin: -0.4,
          xMax: 2 * PI + 0.4,
          xTicks: [PI / 6, 5 * (PI / 6), ...TOUR_TICKS],
          xTickLabels: { [PI / 6]: 'π⁄6', [5 * (PI / 6)]: '5π⁄6', ...TOUR_TICK_LABELS },
          yTicks: [-1, 0.5, 1],
          yTickLabels: { [-1]: '−1', [0.5]: '0,5', [1]: '1' },
          fixedYRange: { min: -1.4, max: 1.4 },
          testLine: { y: 0.5, points: [] },
          points: DOUZIEMES.map((x, k) => ({
            x,
            y: Math.sin(x),
            label: k === 1 ? 'P₁' : k === 5 ? 'P₅' : '',
            tone: 'accent' as const,
            labelPos: 'above' as const,
          })),
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            "la hauteur de chaque position reportée au-dessus de son arc : c'est la courbe de $y = \\sin x$ sur $[0\\,;2\\pi]$. " +
            "$P_1$ et $P_5$ ont la même hauteur : $\\sin\\dfrac{\\pi}{6} = \\sin\\dfrac{5\\pi}{6} = \\dfrac{1}{2}$.",
        },
      },
      {
        kind: 'para',
        text:
          "La courbe montre des angles qui ont le **même sinus**. " +
          "$P_1$ et $P_5$ sont symétriques par rapport à l'axe vertical, donc $\\sin\\dfrac{\\pi}{6} = \\sin\\dfrac{5\\pi}{6} = \\dfrac{1}{2}$. " +
          "C'est vrai pour tout angle : $x$ et $\\pi - x$ ont le même sinus. " +
          "D'autres angles ont des **sinus opposés** : par exemple, $P_7$ est à la hauteur $-\\dfrac{1}{2}$. " +
          "En effet, $P_7$ est le symétrique de $P_1$ par rapport à O.",
      },
      { kind: 'subheading', text: 'L\'ombre du rayon et le cosinus' },
      {
        kind: 'para',
        text:
          "Regarde maintenant l'ombre du rayon $[OP]$ sur le sol, avec un soleil juste au-dessus. " +
          "Cette ombre est la **projection** du rayon sur le diamètre horizontal : son pied est à la verticale de $P$. " +
          "Sa mesure, comptée positivement vers la droite et négativement vers la gauche, est l'abscisse de $P$. " +
          "C'est donc le cosinus de l'arc parcouru.",
      },
      {
        kind: 'illustration',
        // Domaine isotrope (3,2 × 3,0 = 16/15). L'ombre (vert) va de O au pied de la projection de P₁.
        illustration: {
          kind: 'vectorPlane',
          xMin: -1.6,
          xMax: 1.6,
          yMin: -1.5,
          yMax: 1.5,
          circle: { cx: 0, cy: 0, r: 1, tone: 'faint' },
          vectors: [
            { from: { x: 0, y: 0 }, to: { x: Math.sqrt(3) / 2, y: 0.5 }, tone: 'accent', arrow: false },
            { from: { x: Math.sqrt(3) / 2, y: 0.5 }, to: { x: Math.sqrt(3) / 2, y: -0.5 }, tone: 'faint', dashed: true },
            { from: { x: 0, y: 0 }, to: { x: Math.sqrt(3) / 2, y: 0 }, tone: 'good', arrow: false },
          ],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left' },
            { x: Math.sqrt(3) / 2, y: 0.5, label: 'P₁', tone: 'accent', labelPos: 'right' },
            { x: Math.sqrt(3) / 2, y: -0.5, label: 'P₁₁', tone: 'accent', labelPos: 'right' },
            { x: Math.sqrt(3) / 2, y: 0, tone: 'good' },
            { x: 0.43, y: -0.02, label: 'ombre', tone: 'good', labelPos: 'below', node: false },
          ],
          caption:
            "l'ombre de $[OP_1]$ va de O jusqu'au pied de la projection : elle mesure $\\cos\\dfrac{\\pi}{6} = \\dfrac{\\sqrt{3}}{2}$. " +
            "$P_{11}$, symétrique de $P_1$ par rapport à l'axe horizontal, a la même ombre.",
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: Math.cos, tone: 'accent', xMin: 0, xMax: 2 * PI }],
          xMin: -0.4,
          xMax: 2 * PI + 0.4,
          xTicks: [PI / 6, ...TOUR_TICKS.slice(0, 3), 11 * (PI / 6), 2 * PI],
          xTickLabels: { [PI / 6]: 'π⁄6', ...TOUR_TICK_LABELS, [11 * (PI / 6)]: '11π⁄6' },
          yTicks: [-1, 1],
          yTickLabels: { [-1]: '−1', [1]: '1' },
          fixedYRange: { min: -1.4, max: 1.4 },
          testLine: { y: Math.sqrt(3) / 2, points: [] },
          // Pas de point en π/2 et 3π/2 : il cacherait l'étiquette de la graduation.
          points: DOUZIEMES.map((x, k) => ({ x, k })).filter(({ k }) => k !== 3 && k !== 9).map(({ x, k }) => ({
            x,
            y: Math.cos(x),
            label: k === 1 ? 'P₁' : k === 11 ? 'P₁₁' : '',
            tone: 'accent' as const,
            labelPos: 'above' as const,
          })),
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            "l'ombre de chaque position reportée au-dessus de son arc : c'est la courbe de $y = \\cos x$ sur $[0\\,;2\\pi]$. " +
            "$P_1$ et $P_{11}$ ont la même ombre : $\\cos\\dfrac{\\pi}{6} = \\cos\\dfrac{11\\pi}{6}$.",
        },
      },
      {
        kind: 'para',
        text:
          "Des angles symétriques par rapport à l'axe horizontal ont le **même cosinus** : $x$ et $-x$ (ou $2\\pi - x$). " +
          "Des angles symétriques par rapport à l'axe vertical ont des **cosinus opposés** : $x$ et $\\pi - x$. " +
          "Par exemple, $\\cos\\dfrac{5\\pi}{6} = -\\cos\\dfrac{\\pi}{6} = -\\dfrac{\\sqrt{3}}{2}$.",
      },
      {
        kind: 'atelier',
        tag: 'roue-velo-sinus-widget',
        label: 'Manipule toi-même : la roue de vélo dessine la courbe du sinus',
        caption:
          "La pipette passe par $P_0$, $P_1$, …, $P_{12}$, avec des arcs égaux de $\\dfrac{\\pi}{6}$. " +
          "Sa hauteur se reporte dans le repère, point par point. " +
          "Cherche aussi les positions qui ont le même sinus.",
      },
      {
        kind: 'atelier',
        tag: 'ombre-rayon-cosinus-widget',
        label: "Manipule toi-même : l'ombre du rayon dessine la courbe du cosinus",
        caption:
          "Le rayon $[OP]$ tourne. Son ombre sur le diamètre horizontal donne le cosinus. " +
          "Reporte-la dans le repère, point par point : la courbe du cosinus apparaît.",
      },
      { kind: 'subheading', text: 'Tableau de valeurs de sin et cos' },
      {
        kind: 'para',
        text:
          "Règle la calculatrice en mode radian, puis calcule $\\sin x$ et $\\cos x$ par pas de $\\dfrac{\\pi}{4}$. " +
          "Sur un tour, de $0$ à $2\\pi$, tu obtiens le tableau ci-dessous.",
      },
      {
        kind: 'featureTable',
        caption: 'Valeurs exactes de sin x et cos x sur un tour (x en radians)',
        headers: ['x', 'sin x', 'cos x'],
        rows: [
          ['$0$', '$0$', '$1$'],
          ['$\\dfrac{\\pi}{4}$', '$\\dfrac{\\sqrt{2}}{2} \\approx 0{,}71$', '$\\dfrac{\\sqrt{2}}{2} \\approx 0{,}71$'],
          ['$\\dfrac{\\pi}{2}$', '$1$', '$0$'],
          ['$\\dfrac{3\\pi}{4}$', '$\\dfrac{\\sqrt{2}}{2}$', '$-\\dfrac{\\sqrt{2}}{2}$'],
          ['$\\pi$', '$0$', '$-1$'],
          ['$\\dfrac{5\\pi}{4}$', '$-\\dfrac{\\sqrt{2}}{2}$', '$-\\dfrac{\\sqrt{2}}{2}$'],
          ['$\\dfrac{3\\pi}{2}$', '$-1$', '$0$'],
          ['$\\dfrac{7\\pi}{4}$', '$-\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{\\sqrt{2}}{2}$'],
          ['$2\\pi$', '$0$', '$1$'],
        ],
      },
      {
        kind: 'para',
        text:
          "De $-2\\pi$ à $0$, tu retrouves exactement les mêmes valeurs, dans le même ordre. " +
          "En effet, $x$ et $x - 2\\pi$ ont le même point image. " +
          "Par exemple, $\\sin\\left(-\\dfrac{\\pi}{4}\\right) = \\sin\\dfrac{7\\pi}{4} = -\\dfrac{\\sqrt{2}}{2}$.",
      },
      { kind: 'subheading', text: 'Période, amplitude et caractéristiques de sin et cos' },
      {
        kind: 'definition',
        label: 'Définitions — période et amplitude',
        items: [
          "La **période** $T$ d'une fonction $f$ est le plus petit réel positif tel que $f(x + T) = f(x)$ pour tout $x$. " +
            "On dit alors que $f$ est **périodique**, de période $T$.",
          "L'**amplitude** d'une fonction sinus ou cosinus est la moitié de l'écart entre sa valeur maximale et sa valeur minimale.",
        ],
      },
      {
        kind: 'para',
        text:
          "Pour tracer une fonction périodique, trace-la sur un intervalle de longueur $T$. " +
          "Recopie ensuite ce morceau, à gauche et à droite, autant de fois qu'il le faut. " +
          "Pour sin et cos, $T = 2\\pi$ : un tour du cercle. " +
          "Leur maximum vaut $1$ et leur minimum $-1$, donc leur amplitude vaut $\\dfrac{1 - (-1)}{2} = 1$.",
      },
      {
        kind: 'featureTable',
        caption: 'Caractéristiques des fonctions sinus et cosinus (x en radians)',
        headers: ['', 'sin x', 'cos x'],
        rows: [
          ['domaine', '$\\mathbb{R}$', '$\\mathbb{R}$'],
          ['période', '$2\\pi$', '$2\\pi$'],
          ['ensemble image', '$[-1\\,;1]$', '$[-1\\,;1]$'],
          ['amplitude', '$1$', '$1$'],
          ['racines', '$x = k\\pi$, $k \\in \\mathbb{Z}$', '$x = \\dfrac{\\pi}{2} + k\\pi$, $k \\in \\mathbb{Z}$'],
          ['parité', 'impaire', 'paire'],
        ],
      },
      {
        kind: 'para',
        text:
          "Les **racines** sont les réels où la fonction vaut 0. " +
          "La fonction sin s'annule pour tous les multiples entiers de $\\pi$ : $0$, $\\pi$, $-\\pi$, $2\\pi$… " +
          "La fonction cos s'annule pour tous les multiples impairs de $\\dfrac{\\pi}{2}$ : $\\dfrac{\\pi}{2}$, $-\\dfrac{\\pi}{2}$, $\\dfrac{3\\pi}{2}$…",
      },
      {
        kind: 'para',
        text:
          "**Paire** : $\\cos(-x) = \\cos x$. " +
          "La courbe est symétrique par rapport à l'axe vertical (l'axe des ordonnées). " +
          "**Impaire** : $\\sin(-x) = -\\sin x$. " +
          "La courbe est symétrique par rapport à l'origine.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: Math.sin, tone: 'accent' }],
          xMin: -5 * (PI / 2),
          xMax: 5 * (PI / 2),
          xTicks: [-2 * PI, -3 * (PI / 2), -PI, -PI / 2, PI / 2, PI, 3 * (PI / 2), 2 * PI],
          xTickLabels: {
            [-2 * PI]: '−2π',
            [-3 * (PI / 2)]: '−3π⁄2',
            [-PI]: '−π',
            [-PI / 2]: '−π⁄2',
            [PI / 2]: 'π⁄2',
            [PI]: 'π',
            [3 * (PI / 2)]: '3π⁄2',
            [2 * PI]: '2π',
          },
          fixedYRange: { min: -1.5, max: 1.5 },
          horizontalAsymptotes: [
            { y: 1, label: 'y = 1' },
            { y: -1, label: 'y = −1' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'y = sin x — impaire, symétrique par rapport à l\'origine ; image [−1;1], période 2π',
        },
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: Math.cos, tone: 'accent' }],
          xMin: -5 * (PI / 2),
          xMax: 5 * (PI / 2),
          xTicks: [-2 * PI, -3 * (PI / 2), -PI, -PI / 2, PI / 2, PI, 3 * (PI / 2), 2 * PI],
          xTickLabels: {
            [-2 * PI]: '−2π',
            [-3 * (PI / 2)]: '−3π⁄2',
            [-PI]: '−π',
            [-PI / 2]: '−π⁄2',
            [PI / 2]: 'π⁄2',
            [PI]: 'π',
            [3 * (PI / 2)]: '3π⁄2',
            [2 * PI]: '2π',
          },
          fixedYRange: { min: -1.5, max: 1.5 },
          horizontalAsymptotes: [
            { y: 1, label: 'y = 1' },
            { y: -1, label: 'y = −1' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'y = cos x — paire, symétrique par rapport à l\'axe des ordonnées ; image [−1;1], période 2π',
        },
      },
      {
        kind: 'atelier',
        tag: 'cercle-trigo-widget',
        label: 'Manipule toi-même — le cercle trigonométrique relié au graphique',
        caption:
          "Fais tourner x : le point parcourt le cercle. La courbe de sin, cos ou tan se trace en même temps. " +
          "L'aimant accroche les angles remarquables ($\\dfrac{\\pi}{6}$, $\\dfrac{\\pi}{4}$, $\\dfrac{\\pi}{3}$…). " +
          "Il affiche alors les valeurs exactes, comme $\\dfrac{\\sqrt{3}}{2}$ ou $\\dfrac{\\sqrt{2}}{2}$.",
      },
      { kind: 'subheading', text: 'Du sinus au cosinus : une translation' },
      {
        kind: 'para',
        text:
          "Les fonctions sin et cos sont de la même famille : leurs courbes ont exactement la même forme. " +
          "Le maximum de cos est en $x = 0$, celui de sin en $x = \\dfrac{\\pi}{2}$. " +
          "La courbe de cos est donc la courbe de sin déplacée de $\\dfrac{\\pi}{2}$ vers la gauche. " +
          "Ce déplacement est une **translation** horizontale.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: Math.sin, tone: 'good' },
            { fn: Math.cos, tone: 'accent' },
          ],
          xMin: -5 * (PI / 4),
          xMax: 9 * (PI / 4),
          xTicks: [-PI, -PI / 2, PI / 2, PI, 3 * (PI / 2), 2 * PI],
          xTickLabels: { [-PI]: '−π', [-PI / 2]: '−π⁄2', [PI / 2]: 'π⁄2', [PI]: 'π', [3 * (PI / 2)]: '3π⁄2', [2 * PI]: '2π' },
          fixedYRange: { min: -1.5, max: 1.5 },
          points: [
            { x: PI / 2, y: 1, label: 'max de sin', tone: 'good', labelPos: 'right' },
            { x: 0, y: 1, label: 'max de cos', tone: 'accent', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption:
            "en vert, $y = \\sin x$ ; en orange, $y = \\cos x$. " +
            "Chaque point de la courbe de sin, déplacé de $\\dfrac{\\pi}{2}$ vers la gauche, tombe sur la courbe de cos.",
        },
      },
      {
        kind: 'rappel',
        label: 'À retenir — de sin à cos',
        items: ['$\\cos x = \\sin\\left(x + \\dfrac{\\pi}{2}\\right)$ pour tout réel $x$.'],
      },
      { kind: 'subheading', text: 'Les angles associés, en radians' },
      {
        kind: 'intuition',
        label: 'Ce que tu sais déjà',
        text:
          "En 4e ([[4e/cercle-trigonometrique-triangles#associes|les angles associés]]), tu as vu quatre symétries du cercle, en degrés. " +
          "Elles donnaient $180^\\circ - \\theta$, $180^\\circ + \\theta$, $-\\theta$ et $90^\\circ - \\theta$. " +
          "En radians, rien ne change : $180^\\circ$ devient $\\pi$ et $90^\\circ$ devient $\\dfrac{\\pi}{2}$.",
      },
      {
        kind: 'para',
        text:
          "Des **angles associés** à un angle $a$ ont des sinus et des cosinus égaux ou opposés à ceux de $a$. " +
          "Leurs points images se déduisent de celui de $a$ par une symétrie du cercle, ou par un quart de tour. " +
          "Il suffit de regarder la figure pour retrouver chaque règle.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: A_ASSOCIE, label: 'a', tone: 'accent' },
            { angle: PI - A_ASSOCIE, label: 'π−a', tone: 'bad', dashed: true },
            { angle: PI + A_ASSOCIE, label: 'π+a', tone: 'bad', dashed: true },
            { angle: -A_ASSOCIE, label: '−a', tone: 'good', dashed: true },
            { angle: PI / 2 - A_ASSOCIE, label: 'π⁄2−a', tone: 'plan', dashed: true },
            { angle: PI / 2 + A_ASSOCIE, label: 'π⁄2+a', tone: 'sky', dashed: true },
          ],
          angleArcs: [{ from: 0, to: A_ASSOCIE, tone: 'accent', radiusPx: 30, arrow: true }],
          caption:
            "le point image de $a$ et ceux de ses angles associés. " +
            "$-a$ : symétrie d'axe horizontal. $\\pi - a$ : symétrie d'axe vertical. $\\pi + a$ : symétrie de centre O. " +
            "$\\dfrac{\\pi}{2} - a$ : symétrie par rapport à la droite $y = x$. $\\dfrac{\\pi}{2} + a$ : un quart de tour.",
        },
      },
      {
        kind: 'featureTable',
        caption: 'Les angles associés à a (en radians) : par exemple, sin(π − a) = sin a',
        headers: ['angle x', 'sin x', 'cos x', 'sur le cercle'],
        rows: [
          ['$-a$', '$-\\sin a$', '$\\cos a$', 'symétrie d\'axe horizontal'],
          ['$\\pi - a$', '$\\sin a$', '$-\\cos a$', 'symétrie d\'axe vertical'],
          ['$\\pi + a$', '$-\\sin a$', '$-\\cos a$', 'symétrie de centre O'],
          ['$\\dfrac{\\pi}{2} - a$', '$\\cos a$', '$\\sin a$', 'symétrie par rapport à la droite $y = x$'],
          ['$\\dfrac{\\pi}{2} + a$', '$\\cos a$', '$-\\sin a$', 'un quart de tour'],
        ],
      },
      {
        kind: 'astuce',
        label: 'Astuce — vérifier une règle avec un angle connu',
        text:
          "Un doute sur un signe ? Essaie la règle avec $a = \\dfrac{\\pi}{6}$, dont tu connais les valeurs. " +
          "Par exemple, $\\sin\\left(\\dfrac{\\pi}{2} - \\dfrac{\\pi}{6}\\right) = \\sin\\dfrac{\\pi}{3} = \\dfrac{\\sqrt{3}}{2}$. " +
          "C'est bien $\\cos\\dfrac{\\pi}{6}$, et pas $-\\cos\\dfrac{\\pi}{6}$.",
      },
      {
        kind: 'wrongRight',
        wrongTag: 'faux — signe inventé',
        wrong: '$\\sin\\left(\\dfrac{\\pi}{2} - a\\right) = -\\cos a$',
        rightTag: 'correct — symétrie par rapport à y = x',
        right: '$\\sin\\left(\\dfrac{\\pi}{2} - a\\right) = \\cos a$',
      },
      {
        kind: 'wrongRight',
        wrongTag: 'faux — signe oublié',
        wrong: '$\\cos\\left(\\dfrac{\\pi}{2} + a\\right) = \\sin a$',
        rightTag: 'correct — un quart de tour',
        right: '$\\cos\\left(\\dfrac{\\pi}{2} + a\\right) = -\\sin a$',
      },
      {
        kind: 'exemple',
        badge: 'valeurs exactes par un angle associé',
        formula: 'Calcule, sans calculatrice, $\\sin\\dfrac{5\\pi}{6}$ et $\\cos\\dfrac{7\\pi}{6}$.',
        steps: [
          { tag: 'écrire 5π⁄6 = π − π⁄6', text: '$\\sin\\dfrac{5\\pi}{6} = \\sin\\left(\\pi - \\dfrac{\\pi}{6}\\right) = \\sin\\dfrac{\\pi}{6} = \\dfrac{1}{2}$' },
          { tag: 'écrire 7π⁄6 = π + π⁄6', text: '$\\cos\\dfrac{7\\pi}{6} = \\cos\\left(\\pi + \\dfrac{\\pi}{6}\\right) = -\\cos\\dfrac{\\pi}{6} = -\\dfrac{\\sqrt{3}}{2}$' },
        ],
        result: { tag: 'résultat', text: '$\\sin\\dfrac{5\\pi}{6} = \\dfrac{1}{2}$ et $\\cos\\dfrac{7\\pi}{6} = -\\dfrac{\\sqrt{3}}{2}$' },
      },
      {
        kind: 'application',
        titre: 'Estimer l\'énergie reçue par un panneau solaire',
        domaines: ['Énergie', 'Physique'],
        illustrations: [
          {
            kind: 'curvePlot',
            // t = nombre d'heures depuis le lever du soleil (6 h) ; le soleil monte de 15° = π/12 rad par heure.
            // Moyenne des 13 valeurs d'heure en heure : 7,5958 / 13 ≈ 0,584 kW (scratchpad c56-trigo/r2/calc.py).
            curves: [{ fn: (t) => Math.sin((PI * t) / 12), tone: 'accent', xMin: 0, xMax: 12 }],
            xMin: -0.6,
            xMax: 12.6,
            xTicks: [0, 3, 6, 9, 12],
            xTickLabels: { [0]: '6 h', [3]: '9 h', [6]: '12 h', [9]: '15 h', [12]: '18 h' },
            yTicks: [0.584, 1],
            yTickLabels: { [0.584]: '0,58', [1]: '1' },
            fixedYRange: { min: -0.15, max: 1.25 },
            horizontalAsymptotes: [{ y: 0.584, label: 'moyenne' }],
            points: Array.from({ length: 13 }, (_, k) => ({ x: k, y: Math.sin((PI * k) / 12), label: '', tone: 'accent' as const })),
            xAxisLabel: 'heure',
            yAxisLabel: 'puissance (kW)',
            caption:
              "la puissance reçue, heure par heure, de 6 h à 18 h : $P = \\sin\\left(\\dfrac{\\pi t}{12}\\right)$ kW. " +
              "Ici, $t$ est le nombre d'heures depuis 6 h. La moyenne des 13 valeurs vaut environ $0{,}58$ kW.",
          },
        ],
        text:
          "Un panneau solaire reçoit plus d'énergie quand le soleil est haut dans le ciel. " +
          "On admet que la puissance reçue est proportionnelle à la hauteur du soleil au-dessus de l'horizon. " +
          "Le soleil se lève à 6 h, passe au plus haut à midi et se couche à 18 h. " +
          "Il parcourt ainsi un demi-cercle en 12 heures : $15^\\circ$, soit $\\dfrac{\\pi}{12}$ rad, par heure. " +
          "Prenons un rayon de 1 pour ce demi-cercle. " +
          "$t$ heures après 6 h, la hauteur du soleil vaut alors $\\sin\\left(\\dfrac{\\pi t}{12}\\right)$. " +
          "À midi, $t = 6$ et la hauteur vaut $\\sin\\dfrac{\\pi}{2} = 1$ : le panneau reçoit 1 kW. " +
          "La puissance vaut donc $\\sin\\left(\\dfrac{\\pi t}{12}\\right)$ kW. " +
          "Calcule-la d'heure en heure, pour $t = 0, 1, …, 12$, puis fais la moyenne des 13 valeurs. " +
          "Tu trouves environ $0{,}58$ kW : un peu plus de la moitié de la puissance de midi. " +
          "Ce calcul aide à savoir si une installation de panneaux sera rentable.",
      },
      {
        // `angles-associes-widget` de la 4e, réglé en radians (`unite="rad"`) : l'élément `angles-associes-rad-widget`.
        kind: 'atelier',
        tag: 'angles-associes-rad-widget',
        label: 'Manipule toi-même : les quatre miroirs, en radians',
        caption:
          "Fais varier $\\theta$ de $0$ à $\\dfrac{\\pi}{2}$ et choisis une famille. M′ est le reflet de M dans un miroir. " +
          "Pour $\\pi - \\theta$, le miroir est l'axe vertical ; pour $-\\theta$, c'est l'axe horizontal. " +
          "Pour $\\pi + \\theta$, c'est le centre O ; pour $\\dfrac{\\pi}{2} - \\theta$, la diagonale $y = x$. " +
          'Les règles s’écrivent en direct, avec les valeurs exactes des angles remarquables.',
      },
      {
        kind: 'entrainement',
        title: 'Angles associés : sin(π − a), cos(π⁄2 + a)…',
        generatorId: '56gen45',
        description: [
          "Dis si une égalité comme sin(π − a) = sin a est vraie ou fausse. " +
          "Calcule une valeur exacte, comme sin(5π⁄6), grâce à un angle associé. " +
          "Simplifie une expression et retrouve les points associés sur le cercle.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 45. Angles associés »',
      },
      // ⟨fin-point sinus-cosinus⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 7 — NOUVEAU (manuel : exploration 8 p. 74, synthèse 7 p. 83).
  // Reprend la courbe de tan x du point 4 de la 4h.
  {
    id: 'tangente',
    number: 7,
    title: 'La fonction tangente',
    kicker: 'tan x = sin x ⁄ cos x — période π, asymptotes en x = π⁄2 + kπ',
    titreCourt: 'Fonction tangente',
    partie: 'Le cercle trigonométrique et les fonctions trigonométriques',
    essentiel: [
      "$\\tan x = \\dfrac{\\sin x}{\\cos x}$, définie si $x \\neq \\dfrac{\\pi}{2} + k\\pi$ : en ces réels, la courbe a des asymptotes verticales.",
      "Période $\\pi$, ensemble image $\\mathbb{R}$, racines $x = k\\pi$ ($k \\in \\mathbb{Z}$), pas d'amplitude.",
    ],
    enTroisPhrases: [
      'La tangente est le quotient du sinus par le cosinus.',
      "Elle se répète tous les $\\pi$ et prend toutes les valeurs réelles.",
      "Elle n'existe pas là où $\\cos x = 0$ : en $\\dfrac{\\pi}{2} + k\\pi$, la courbe a une asymptote verticale.",
    ],
    cartes: [
      { question: 'Que vaut $\\tan\\dfrac{3\\pi}{4}$ ?', reponse: '$\\dfrac{\\sin(3\\pi/4)}{\\cos(3\\pi/4)} = \\dfrac{\\sqrt{2}/2}{-\\sqrt{2}/2} = -1$.' },
      { question: 'Où la fonction tangente n\'est-elle pas définie ?', reponse: 'En $x = \\dfrac{\\pi}{2} + k\\pi$ ($k \\in \\mathbb{Z}$), là où $\\cos x = 0$.' },
      { question: 'Quelle est la période de la fonction tangente ?', reponse: '$\\pi$ (et pas $2\\pi$) : $\\tan(x + \\pi) = \\tan x$.' },
      { question: 'Quelles sont les racines de la fonction tangente ?', reponse: '$x = k\\pi$, avec $k \\in \\mathbb{Z}$ : ce sont aussi les racines de sin.' },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Rappel — vu en 4e',
        items: [
          "Sur le cercle trigonométrique, $\\tan x = \\dfrac{\\sin x}{\\cos x}$. " +
            "La tangente se lit aussi sur la droite tangente au cercle en $A(1\\,;0)$.",
          "Prolonge le rayon $[OM]$ jusqu'à cette droite : il la coupe en un point $T$. " +
            "L'ordonnée de $T$ vaut $\\tan x$.",
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'circleAngles',
          points: [{ angle: 0.85, label: 'M', tone: 'accent' }],
          projectToXAxis: true,
          angleArcs: [{ from: 0, to: 0.85, tone: 'accent', radiusPx: 24, arrow: true, label: 'x' }],
          tangentConstruction: { angle: 0.85, label: 'tan x' },
          freeLabels: [
            { x: -0.1, y: -0.1, text: 'O' },
            { x: Math.cos(0.85), y: -0.12, text: 'R' },
            { x: 1.1, y: -0.12, text: 'A' },
            { x: 1.1, y: 0.98, text: 'T', tone: 'good' },
          ],
          caption:
            "les triangles ORM et OAT sont semblables (rectangles en R et en A). " +
            "Donc $\\dfrac{AT}{OA} = \\dfrac{RM}{OR}$, autrement dit $\\dfrac{AT}{1} = \\dfrac{\\sin x}{\\cos x} = \\tan x$.",
        },
      },
      {
        kind: 'definition',
        label: 'Définition — fonction tangente',
        items: [
          "La **fonction tangente** est définie par $\\tan x = \\dfrac{\\sin x}{\\cos x}$, avec $\\cos x \\neq 0$.",
          "On ne peut pas diviser par 0. La tangente n'existe donc pas là où $\\cos x = 0$, en $x = \\dfrac{\\pi}{2} + k\\pi$ ($k \\in \\mathbb{Z}$).",
        ],
      },
      {
        kind: 'para',
        text:
          "Pour dresser un tableau de valeurs, divise $\\sin x$ par $\\cos x$. " +
          "Voici les valeurs de $-\\pi$ à $\\pi$, par pas de $\\dfrac{\\pi}{4}$.",
      },
      {
        kind: 'featureTable',
        caption: 'Valeurs de tan x de −π à π (x en radians)',
        headers: ['x', 'sin x', 'cos x', 'tan x'],
        rows: [
          ['$-\\pi$', '$0$', '$-1$', '$0$'],
          ['$-\\dfrac{3\\pi}{4}$', '$-\\dfrac{\\sqrt{2}}{2}$', '$-\\dfrac{\\sqrt{2}}{2}$', '$1$'],
          ['$-\\dfrac{\\pi}{2}$', '$-1$', '$0$', 'non définie'],
          ['$-\\dfrac{\\pi}{4}$', '$-\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$-1$'],
          ['$0$', '$0$', '$1$', '$0$'],
          ['$\\dfrac{\\pi}{4}$', '$\\dfrac{\\sqrt{2}}{2}$', '$\\dfrac{\\sqrt{2}}{2}$', '$1$'],
          ['$\\dfrac{\\pi}{2}$', '$1$', '$0$', 'non définie'],
          ['$\\dfrac{3\\pi}{4}$', '$\\dfrac{\\sqrt{2}}{2}$', '$-\\dfrac{\\sqrt{2}}{2}$', '$-1$'],
          ['$\\pi$', '$0$', '$-1$', '$0$'],
        ],
      },
      {
        kind: 'para',
        text:
          "Lis la dernière colonne : les valeurs $0$, $1$, non définie, $-1$ reviennent tous les $\\pi$. " +
          "Par exemple, $\\tan\\left(-\\dfrac{3\\pi}{4}\\right) = \\tan\\dfrac{\\pi}{4} = 1$. " +
          "Près de $\\dfrac{\\pi}{2}$, $\\cos x$ devient tout petit et $\\tan x$ devient énorme, positif ou négatif. " +
          "La courbe s'approche alors d'une droite verticale sans jamais la toucher : c'est une **asymptote verticale**.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: TAN_CURVES,
          xMin: -4 * PI,
          xMax: 4 * PI,
          xTicks: TAN_TICKS,
          xTickLabels: TAN_TICK_LABELS,
          verticalAsymptotes: TAN_ASYMPTOTES.map((x) => ({ x })),
          fixedYRange: { min: -10, max: 10 },
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: '$y = \\tan x$ — impaire ; asymptotes verticales en $x=\\dfrac{\\pi}{2}+k\\pi$ (là où $\\cos x = 0$), période $\\pi$',
        },
      },
      {
        kind: 'featureTable',
        caption: 'Caractéristiques de la fonction tangente (x en radians)',
        headers: ['', 'tan x'],
        rows: [
          ['domaine', '$\\mathbb{R} \\setminus \\left\\{\\dfrac{\\pi}{2} + k\\pi,\\ k \\in \\mathbb{Z}\\right\\}$'],
          ['période', '$\\pi$'],
          ['ensemble image', '$\\mathbb{R}$'],
          ['racines', '$x = k\\pi$, $k \\in \\mathbb{Z}$'],
          ['asymptotes verticales', '$x = \\dfrac{\\pi}{2} + k\\pi$, $k \\in \\mathbb{Z}$'],
          ['parité', 'impaire : $\\tan(-x) = -\\tan x$'],
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi la période est π, et pas 2π ?',
        text:
          "Les points images de $x$ et de $x + \\pi$ sont opposés : symétriques par rapport à O. " +
          "Leurs sinus sont opposés, et leurs cosinus aussi. " +
          "Le quotient ne change donc pas : $\\tan(x + \\pi) = \\dfrac{-\\sin x}{-\\cos x} = \\tan x$. " +
          "Sur la figure, les deux points sont sur la même droite passant par O. " +
          "Cette droite coupe la tangente en un seul point $T$.",
      },
      {
        kind: 'attention',
        label: 'Attention — pas d\'amplitude pour tan',
        text:
          "La fonction tangente prend toutes les valeurs réelles : elle n'a ni maximum ni minimum. " +
          "On ne peut donc pas parler de son amplitude, contrairement à sin et cos.",
      },
      {
        kind: 'exemple',
        badge: 'valeurs exactes de tan',
        formula: 'Calcule, sans calculatrice, $\\tan\\dfrac{3\\pi}{4}$ et $\\tan\\dfrac{7\\pi}{6}$.',
        steps: [
          { tag: 'quotient sin ⁄ cos', text: '$\\tan\\dfrac{3\\pi}{4} = \\dfrac{\\sqrt{2}/2}{-\\sqrt{2}/2} = -1$' },
          { tag: 'période π : retirer π', text: '$\\tan\\dfrac{7\\pi}{6} = \\tan\\left(\\dfrac{7\\pi}{6} - \\pi\\right) = \\tan\\dfrac{\\pi}{6} = \\dfrac{\\sqrt{3}}{3}$' },
        ],
        result: { tag: 'résultat', text: '$\\tan\\dfrac{3\\pi}{4} = -1$ et $\\tan\\dfrac{7\\pi}{6} = \\dfrac{\\sqrt{3}}{3}$' },
      },
      {
        kind: 'atelier',
        tag: 'tangente-cercle-widget',
        label: 'Manipule toi-même : la tangente lue sur le cercle',
        caption:
          'Fais tourner M sur le cercle. La droite $(OM)$ coupe la tangente en A au point T. ' +
          "L'ordonnée de T est $\\tan x$ : une ligne pointillée la reporte sur la courbe de tangente. " +
          "Quand $(OM)$ devient verticale, il n'y a plus de point T : c'est une asymptote. " +
          'Montre aussi M′ : même droite, même point T, donc $\\tan(x + \\pi) = \\tan x$.',
      },
      {
        kind: 'entrainement',
        title: 'Caractéristiques de sin, cos et tan',
        generatorId: '56gen46',
        description: [
          "Donne le domaine, la période, l'ensemble image, les racines et l'amplitude d'une fonction. " +
          "Pour sin, cos et tan d'abord, puis pour A sin(ωx) + b, A cos(ωx) + b et A tan(ωx).",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 46. Caractéristiques de sin, cos et tan »',
      },
      // ⟨fin-point tangente⟩
    ],
  },
]

export const recapItemsCercleFonctions: string[] = [
  '**Cercle trigonométrique** — chaque réel $x$ a un point image $M(\\cos x\\,;\\sin x)$, le même que $x + 2k\\pi$ ' +
    '($k \\in \\mathbb{Z}$). Mesure principale : la seule mesure dans $]-\\pi\\,;\\pi]$. Conversion : $180^\\circ = \\pi$ rad.',
  '**Sinus et cosinus** — domaine $\\mathbb{R}$, période $2\\pi$, ensemble image $[-1\\,;1]$, amplitude $1$. ' +
    'Racines : $x = k\\pi$ pour sin, $x = \\dfrac{\\pi}{2} + k\\pi$ pour cos. $\\cos x = \\sin\\left(x + \\dfrac{\\pi}{2}\\right)$. ' +
    'Angles associés : $\\sin(\\pi - a) = \\sin a$, $\\cos(-a) = \\cos a$, $\\sin\\left(\\dfrac{\\pi}{2} - a\\right) = \\cos a$…',
  '**Tangente** — $\\tan x = \\dfrac{\\sin x}{\\cos x}$, définie si $x \\neq \\dfrac{\\pi}{2} + k\\pi$. ' +
    'Période $\\pi$, ensemble image $\\mathbb{R}$, racines $x = k\\pi$, asymptotes verticales $x = \\dfrac{\\pi}{2} + k\\pi$, pas d\'amplitude.',
]

export const formulaireGroupesCercleFonctions: FormulaireGroupe[] = [
  {
    title: 'Cercle trigonométrique et radian',
    formulas: [
      { text: '$180^\\circ = \\pi$ rad', condition: '$1$ rad $\\approx 57{,}3^\\circ$ et $1^\\circ \\approx 0{,}0175$ rad' },
      { text: '$M(\\cos x\\,;\\sin x)$', condition: 'point image du réel $x$ sur le cercle trigonométrique' },
      { text: '$x + 2k\\pi$, $k \\in \\mathbb{Z}$', condition: 'toutes les mesures du même angle orienté (même point image)' },
      { text: '$]-\\pi\\,;\\pi]$', condition: 'intervalle de la mesure principale : retirer ou ajouter des tours de $2\\pi$' },
      { text: '$\\tan x = \\dfrac{\\sin x}{\\cos x}$', condition: '$\\cos x \\neq 0$, autrement dit $x \\neq \\dfrac{\\pi}{2} + k\\pi$' },
    ],
  },
  {
    title: 'Fonctions sinus, cosinus et tangente',
    formulas: [
      { text: '$\\sin(x + 2\\pi) = \\sin x$ et $\\cos(x + 2\\pi) = \\cos x$', condition: 'période $2\\pi$, ensemble image $[-1\\,;1]$, amplitude $1$' },
      { text: '$\\tan(x + \\pi) = \\tan x$', condition: 'période $\\pi$, ensemble image $\\mathbb{R}$, pas d\'amplitude' },
      { text: '$\\sin x = 0 \\iff x = k\\pi$', condition: 'racines de sin (et de tan)' },
      { text: '$\\cos x = 0 \\iff x = \\dfrac{\\pi}{2} + k\\pi$', condition: 'racines de cos ; asymptotes verticales de tan' },
      { text: '$\\cos x = \\sin\\left(x + \\dfrac{\\pi}{2}\\right)$', condition: 'courbe de sin décalée de $\\dfrac{\\pi}{2}$ vers la gauche' },
    ],
  },
  {
    title: 'Angles associés',
    formulas: [
      { text: '$\\sin(-a) = -\\sin a$ et $\\cos(-a) = \\cos a$', condition: 'symétrie d\'axe horizontal' },
      { text: '$\\sin(\\pi - a) = \\sin a$ et $\\cos(\\pi - a) = -\\cos a$', condition: 'symétrie d\'axe vertical' },
      { text: '$\\sin(\\pi + a) = -\\sin a$ et $\\cos(\\pi + a) = -\\cos a$', condition: 'symétrie de centre O' },
      { text: '$\\sin\\left(\\dfrac{\\pi}{2} - a\\right) = \\cos a$ et $\\cos\\left(\\dfrac{\\pi}{2} - a\\right) = \\sin a$', condition: 'symétrie par rapport à $y = x$' },
      { text: '$\\sin\\left(\\dfrac{\\pi}{2} + a\\right) = \\cos a$ et $\\cos\\left(\\dfrac{\\pi}{2} + a\\right) = -\\sin a$', condition: 'un quart de tour' },
    ],
  },
]
