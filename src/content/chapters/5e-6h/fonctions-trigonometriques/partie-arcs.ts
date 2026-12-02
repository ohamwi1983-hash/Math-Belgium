import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Fonctions trigonométriques, partie « Arcs, secteurs et aires » (points 1 à 4).
 * Squelette du coordinateur (02/12/2026, chantier C56) : COPIE du chapitre 5e (4h) « Trigonométrie » (texte en
 * français simple, exemples et figures repris tels quels) adaptée à la 5e (6h), plus les points nouveaux du manuel
 * (chapitre « Fonctions trigonométriques », p. 66–101). Décision du professeur (02/12/2026) : les équations, les
 * inéquations et les extremums d'une sinusoïde ne sont PAS dans ce chapitre (un autre chapitre de 5e (6h) les traite).
 * Cartes : identifiants des copies 56gen29–56gen42 (plan du chantier D, alias provisoires vers les applis 4h dans
 * `entrainement/registry.ts`). Marqueurs `// ⟨à rédiger (R) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et
 * `// ⟨atelier …⟩` = emplacements réservés aux chantiers E et G. Garder `// ⟨fin-point …⟩` en dernière ligne de
 * chaque `blocks`. Plan : `scratchpad/c56-trigo/plan.md` (et `.claude/rules/content-history.md`).
 */
const PI = Math.PI

/** Polygone d'un secteur (centre, puis points de l'arc de `deDeg` à `aDeg`) — zone teintée d'un `vectorPlane`. */
const secteurPolygone = (cx: number, cy: number, r: number, deDeg: number, aDeg: number) => [
  { x: cx, y: cy },
  ...Array.from({ length: 41 }, (_, i) => {
    const t = ((deDeg + ((aDeg - deDeg) * i) / 40) * PI) / 180
    return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) }
  }),
]

export const sectionsArcs: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 1 — copie de la PREMIÈRE moitié du point 1 de la 4h (« Comment encadrer le nombre π ? »).
  // Manuel : exploration 1 (p. 68), synthèse 1 (p. 77).
  {
    id: 'encadrer-pi',
    number: 1,
    title: 'Encadrer π comme Archimède',
    kicker: 'polygones inscrits et circonscrits — n sin α ≤ π ≤ n tan α',
    titreCourt: 'Archimède et π',
    partie: 'Arcs, secteurs et aires',
    essentiel: [
      'Archimède encadre π entre deux polygones réguliers à n côtés : $n\\sin\\alpha \\leq \\pi \\leq n\\tan\\alpha$, avec $\\alpha = 180°/n$.',
      "À chaque étape, on double le nombre de côtés : l'angle α est alors divisé par 2. " +
      "L'encadrement se resserre : à 96 côtés, $3{,}14103 < \\pi < 3{,}14271$.",
    ],
    enTroisPhrases: [
      'Archimède coince le cercle entre deux polygones réguliers pour encadrer π.',
      'Avec $n$ côtés et $\\alpha = \\dfrac{180^\\circ}{n}$, on a $n\\sin\\alpha \\leq \\pi \\leq n\\tan\\alpha$.',
      "Quand on double le nombre de côtés, α est divisé par 2 et l'encadrement se resserre.",
    ],
    cartes: [
      { question: 'Hexagone régulier ($n = 6$) : quel encadrement de π obtiens-tu ?', reponse: '$6\\sin 30^\\circ = 3$ et $6\\tan 30^\\circ = 2\\sqrt{3} \\approx 3{,}464$, donc $3 \\leq \\pi \\leq 3{,}464$.' },
      { question: 'Pourquoi $\\alpha = \\dfrac{180^\\circ}{n}$ ?', reponse: "Chaque côté est vu du centre sous un angle de $\\dfrac{360^\\circ}{n}$. L'angle α en est la moitié." },
      { question: 'Que devient α quand on passe de 12 à 24 côtés ?', reponse: 'Il est divisé par 2 : de $15^\\circ$, il passe à $7{,}5^\\circ$.' },
      { question: 'À 96 côtés, quel encadrement de π obtient-on ?', reponse: '$3{,}14103 < \\pi < 3{,}14271$. Archimède a écrit $3 + \\dfrac{10}{71} < \\pi < 3 + \\dfrac{1}{7}$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Arcs et secteurs (1/3) : encadrer π avec Archimède', youtubeId: 'PDFxI__g9nI' },
      { kind: 'subheading', text: 'Comment encadrer le nombre π ?' },
      {
        kind: 'para',
        text:
          "Le nombre π est le rapport entre la circonférence d'un cercle (son périmètre) et son diamètre. " +
          "Ce rapport est le même pour tous les cercles. " +
          "Mais comment trouver sa valeur sans instrument de mesure ? " +
          "Dans l'Antiquité, **Archimède** (3e siècle av. J.-C.) a eu une idée. " +
          "Il a encadré le cercle entre deux polygones réguliers à $n$ côtés. " +
          "Un polygone régulier a tous ses côtés égaux et tous ses angles égaux. " +
          "Le polygone **inscrit** est à l'intérieur du cercle : ses sommets touchent le cercle. " +
          "Le polygone **circonscrit** est à l'extérieur : ses côtés touchent le cercle. " +
          "Le périmètre du cercle est forcément entre les deux.",
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'vectorPlane',
          xMin: -2.6, xMax: 3.3, yMin: -2.6, yMax: 2.9,
          showAxes: false,
          circle: { cx: 0, cy: 0, r: 2, tone: 'faint' },
          vectors: [
            // Hexagone inscrit (sommets sur le cercle, rayon r=2, tous les 60°) — arête AB en vert.
            { from: { x: 1.732, y: 1 }, to: { x: 0, y: 2 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: 2 }, to: { x: -1.732, y: 1 }, tone: 'ink', arrow: false },
            { from: { x: -1.732, y: 1 }, to: { x: -1.732, y: -1 }, tone: 'ink', arrow: false },
            { from: { x: -1.732, y: -1 }, to: { x: 0, y: -2 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: -2 }, to: { x: 1.732, y: -1 }, tone: 'ink', arrow: false },
            { from: { x: 1.732, y: -1 }, to: { x: 1.732, y: 1 }, tone: 'good', arrow: false },
            // Hexagone circonscrit (côtés tangents au cercle, mêmes directions, rayon R=r/cosα) —
            // arête DE en accent, tangente en F.
            { from: { x: 2, y: 1.1547 }, to: { x: 0, y: 2.3094 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: 0, y: 2.3094 }, to: { x: -2, y: 1.1547 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: -2, y: 1.1547 }, to: { x: -2, y: -1.1547 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: -2, y: -1.1547 }, to: { x: 0, y: -2.3094 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: 0, y: -2.3094 }, to: { x: 2, y: -1.1547 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: 2, y: -1.1547 }, to: { x: 2, y: 1.1547 }, tone: 'accent', arrow: false },
            // Construction : rayons vers B et A, rayon horizontal vers le point de tangence F.
            { from: { x: 0, y: 0 }, to: { x: 1.732, y: 1 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: 1.732, y: -1 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: 2, y: 0 }, tone: 'ink', arrow: false },
          ],
          angleArcs: [{ cx: 0, cy: 0, fromDeg: -30, toDeg: 0, radiusPx: 22, tone: 'accent', label: 'α' }],
          rightAngleMarkers: [
            { vertex: { x: 1.732, y: 0 }, arm1: { x: 0, y: 0 }, arm2: { x: 1.732, y: 1 } },
            { vertex: { x: 2, y: 0 }, arm1: { x: 0, y: 0 }, arm2: { x: 2, y: 1.1547 } },
          ],
          points: [
            { x: 0, y: 0, label: 'C', tone: 'ink', labelPos: 'below' },
            { x: 1.732, y: 1, label: 'B', tone: 'ink', labelPos: 'above' },
            { x: 1.732, y: -1, label: 'A', tone: 'ink', labelPos: 'below' },
            { x: 1.732, y: 0, label: 'H', tone: 'ink', labelPos: 'above' },
            { x: 2, y: 0, label: 'F', tone: 'ink', labelPos: 'above' },
            { x: 2, y: 1.1547, label: 'D', tone: 'accent', labelPos: 'above' },
            { x: 2, y: -1.1547, label: 'E', tone: 'accent', labelPos: 'below' },
            { x: 0.85, y: 0.6, label: 'r', tone: 'ink', node: false, labelPos: 'above' },
            { x: 3.2, y: 0.85, label: 'AB=2r sinα', tone: 'good', node: false, labelPos: 'left' },
            { x: 3.2, y: 1.85, label: 'DE=2r tanα', tone: 'accent', node: false, labelPos: 'left' },
          ],
          caption:
            'hexagone inscrit (côté AB, en vert) et hexagone circonscrit (côté DE, tangent en F, ' +
            'en accent). Le périmètre du cercle est encadré entre les deux',
        },
      },
      {
        kind: 'para',
        text:
          "Prends un polygone régulier à $n$ côtés, construit autour d'un cercle de rayon $r$. " +
          "Depuis le centre C, chaque côté est vu sous un **angle au centre** de $360°/n$. " +
          "C'est l'angle au sommet du triangle isocèle CAB (un triangle qui a deux côtés égaux). " +
          "Sa **moitié**, $\\alpha = 180°/n$, est l'angle en C du triangle rectangle CHB. " +
          "Ici, H est le milieu de [AB]. C'est cette moitié qui sert dans les calculs. " +
          "Le côté du polygone **inscrit** vaut $|AB| = 2r\\sin\\alpha$. " +
          "Le côté du polygone **circonscrit** touche le cercle en F ; il vaut $|DE| = 2r\\tan\\alpha$. " +
          "On multiplie par $n$ et on compare au périmètre du cercle, $2\\pi r$ :",
      },
      {
        kind: 'rappel',
        label: "Rappel — encadrement de π par les polygones d'Archimède",
        items: [
          "$n \\cdot 2r\\sin\\alpha \\leq 2\\pi r \\leq n \\cdot 2r\\tan\\alpha$. " +
          "On simplifie par $2r$ : $n\\sin\\alpha \\leq \\pi \\leq n\\tan\\alpha$, avec $\\alpha = 180°/n$.",
        ],
      },
      {
        kind: 'para',
        text:
          "Plus $n$ est grand, plus les deux polygones se rapprochent du cercle. " +
          "Et plus l'encadrement de π se resserre :",
      },
      {
        kind: 'para',
        text:
          "À chaque étape, on **double** le nombre de côtés. " +
          "L'angle α est alors divisé par 2. " +
          "Un tableur fait ce travail très vite : une ligne par doublement. " +
          "Dans le tableau ci-dessous, les nombres sont coupés après la cinquième décimale.",
      },
      {
        kind: 'featureTable',
        headers: ['n côtés', 'α = 180°/n', 'minorant n·sin α', 'majorant n·tan α'],
        rows: [
          ['6', '30°', '3', '3,46410…'],
          ['12', '15°', '3,10582…', '3,21539…'],
          ['24', '7,5°', '3,13262…', '3,15965…'],
          ['48', '3,75°', '3,13935…', '3,14608…'],
          ['96', '1,875°', '3,14103…', '3,14271…'],
        ],
      },
      {
        kind: 'para',
        text:
          "Archimède est parti d'un hexagone ($n=6$). " +
          "Il a doublé le nombre de côtés quatre fois, jusqu'à un polygone à 96 côtés. " +
          "Il a obtenu l'encadrement historique $3 + \\frac{10}{71} < \\pi < 3 + \\frac{1}{7}$. " +
          "Cela fait environ $3{,}1408 < \\pi < 3{,}1429$. " +
          "Un résultat trouvé sans aucune calculatrice, juste avec de la géométrie !",
      },
      {
        kind: 'historique',
        titre: 'Des cordes aux demi-cordes : la naissance du mot « sinus »',
        text:
          "Le mot **trigonométrie** apparaît en 1595, chez l'Allemand Pitiscus. " +
          "En grec, trigonos veut dire « triangle » et metron veut dire « mesure ». " +
          "Pourtant, au début, on ne l'étudiait pas dans les triangles, mais dans le cercle, pour l'astronomie. " +
          "Les astronomes grecs reliaient un angle au centre à la longueur de sa corde. " +
          "Les astronomes indiens ont préféré la **demi-corde**. " +
          "Pour un angle α, c'est la moitié de la corde de l'angle 2α. " +
          "Dans un cercle de rayon 1, elle vaut exactement $\\sin\\alpha$. " +
          "Vers l'an 500, l'Indien Aryabhata dresse la première table de demi-cordes. " +
          "Son nom indien est traduit en arabe, puis en latin par le mot sinus. " +
          "C'est le sinus que tu utilises aujourd'hui.",
      },
      {
        kind: 'atelier',
        tag: 'archimede-widget',
        label: 'Manipule toi-même — fais varier le nombre de côtés n',
        caption:
          "Fais varier le nombre de côtés n. " +
          "Tu peux aussi passer en mode doublement pour refaire la démarche d'Archimède : 6, 12, 24, 48 puis 96 côtés. " +
          "Les périmètres inscrit $n\\sin\\left(\\frac{\\pi}{n}\\right)$ et circonscrit $n\\tan\\left(\\frac{\\pi}{n}\\right)$ encadrent $\\pi$ de plus en plus près. " +
          "À 96 côtés, Archimède obtenait $3 + \\dfrac{10}{71} < \\pi < 3 + \\dfrac{1}{7}$.",
      },
      {
        kind: 'entrainement',
        title: 'Encadrer π comme Archimède',
        generatorId: '56gen29',
        description: [
          "Refais la démarche d'Archimède avec un carré, un hexagone ou un autre polygone régulier. " +
          "Calcule le demi-angle au centre α. Calcule ensuite les côtés 2r sin α et 2r tan α des polygones inscrit et circonscrit. " +
          "Écris l'encadrement n sin α ≤ π ≤ n tan α. " +
          "Double ensuite le nombre de côtés jusqu'à la précision demandée (calculatrice en mode degré). " +
          "Autre version : comme un tableur, double de 6 à 96 côtés avec α = π/n en radians, puis compare avec l'encadrement d'Archimède.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 29. Encadrer π comme Archimède »',
      },
      // ⟨fin-point encadrer-pi⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 2 — copie de la SECONDE moitié du point 1 de la 4h (radian, s = rθ, A = ½r²θ).
  // Manuel : exploration 2 (p. 68–69), synthèse 2 (p. 78), fin de la synthèse 4 (p. 80), exercices 5 et 6.
  {
    id: 'arcs-secteurs',
    number: 2,
    title: 'Arcs et secteurs',
    kicker: "radian, longueur d'arc s = rθ, aire de secteur A = ½r²θ",
    titreCourt: 'Arcs et secteurs',
    partie: 'Arcs, secteurs et aires',
    essentiel: [
      "La longueur d'un arc et l'aire d'un secteur sont proportionnelles à l'angle au centre. " +
      "En degrés : $s = \\dfrac{\\alpha}{360^\\circ} \\times 2\\pi r$ et $A = \\dfrac{\\alpha}{360^\\circ} \\times \\pi r^2$.",
      "Un angle de 1 radian découpe sur le cercle un arc aussi long que le rayon. 360° valent $2\\pi$ radians. " +
      "$\\text{angle}_{rad} = \\text{angle}_{deg} \\times \\dfrac{\\pi}{180}$.",
      'Longueur d\'arc $s = r\\theta$, aire de secteur $A = \\frac{1}{2}r^2\\theta$ : θ toujours en **radians**.',
    ],
    enTroisPhrases: [
      "On calcule la longueur d'un arc et l'aire d'un secteur, en degrés puis en radians.",
      'On a $360^{\\circ} = 2\\pi$ radians ; pour convertir, multiplie les degrés par $\\dfrac{\\pi}{180}$.',
      'Longueur d\'arc $s = r\\theta$, aire de secteur $A = \\frac{1}{2}r^2\\theta$, avec $\\theta$ toujours en **radians**.',
    ],
    cartes: [
      { question: 'Convertis 60° en radians.', reponse: '$60 \\times \\dfrac{\\pi}{180} = \\dfrac{\\pi}{3}$ rad.' },
      { question: 'Secteur de rayon 6 cm et d\'angle $\\dfrac{\\pi}{3}$ : longueur d\'arc et aire ?', reponse: '$s = 6 \\times \\dfrac{\\pi}{3} = 2\\pi$ cm et $A = \\frac{1}{2} \\times 6^2 \\times \\dfrac{\\pi}{3} = 6\\pi$ cm².' },
      { question: 'Pourquoi $s = r\\theta$ n\'accepte-t-elle que des radians ?', reponse: 'Le secteur est la fraction $\\dfrac{\\theta}{2\\pi}$ du disque ; en degrés, on obtiendrait $s = \\dfrac{\\pi r \\theta}{180}$.' },
      { question: 'Combien de radians valent 45° ? Et 90° ?', reponse: '$\\dfrac{\\pi}{4}$ et $\\dfrac{\\pi}{2}$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Arcs et secteurs (2/3) : le radian, longueur d\'arc et aire d\'un secteur', youtubeId: 't1kbJB41t6I' },
      { kind: 'subheading', text: "D'abord en degrés : arcs et secteurs" },
      {
        kind: 'definition',
        label: 'Définitions — arc de cercle et secteur circulaire',
        items: [
          "Un **arc de cercle** est un morceau du cercle, compris entre deux de ses points A et B. " +
          "Deux points découpent toujours deux arcs. " +
          "Le plus petit des deux s'appelle l'arc AB. " +
          "On l'écrit souvent AB avec un petit arc au-dessus des deux lettres.",
          "Un **secteur circulaire** est un morceau du disque, limité par deux rayons et l'arc qui les relie. " +
          "Il a la forme d'une part de pizza.",
          "L'**angle au centre** de l'arc ou du secteur est l'angle formé par les deux rayons, au centre du cercle.",
        ],
      },
      {
        kind: 'para',
        text:
          "Si l'angle au centre double, l'arc devient deux fois plus long. " +
          "La longueur d'un arc est donc **proportionnelle** à son angle au centre. " +
          "Le tour complet mesure $360^\\circ$ et sa longueur vaut $2\\pi r$. " +
          "Un arc d'angle $\\alpha$ en degrés est donc la fraction $\\dfrac{\\alpha}{360^\\circ}$ du cercle : " +
          "$s = \\dfrac{\\alpha}{360^\\circ} \\times 2\\pi r$. " +
          "C'est pareil pour l'aire du secteur, avec l'aire $\\pi r^2$ du disque : " +
          "$A = \\dfrac{\\alpha}{360^\\circ} \\times \\pi r^2$.",
      },
      {
        kind: 'exemple',
        badge: 'arc et secteur de 40°',
        formula: "Un cercle a un rayon $r$. Calcule la longueur de l'arc et l'aire du secteur d'angle au centre $40^\\circ$.",
        steps: [
          { tag: 'fraction du cercle', text: '$\\dfrac{40^\\circ}{360^\\circ} = \\dfrac{1}{9}$ : le secteur est un neuvième du disque.' },
          { tag: "longueur de l'arc", text: '$s = \\dfrac{1}{9} \\times 2\\pi r = \\dfrac{2\\pi r}{9}$' },
        ],
        result: { tag: 'aire du secteur', text: '$A = \\dfrac{1}{9} \\times \\pi r^2 = \\dfrac{\\pi r^2}{9}$' },
      },
      {
        kind: 'featureTable',
        caption:
          "Un cercle de rayon r partagé en n arcs égaux. " +
          "Pour r = 1, remplace simplement r par 1.",
        headers: ['n arcs égaux', 'angle au centre', "longueur d'un arc", "aire d'un secteur"],
        rows: [
          ['2', '$180^\\circ$', '$\\pi r$', '$\\dfrac{\\pi r^2}{2}$'],
          ['3', '$120^\\circ$', '$\\dfrac{2\\pi r}{3}$', '$\\dfrac{\\pi r^2}{3}$'],
          ['4', '$90^\\circ$', '$\\dfrac{\\pi r}{2}$', '$\\dfrac{\\pi r^2}{4}$'],
          ['6', '$60^\\circ$', '$\\dfrac{\\pi r}{3}$', '$\\dfrac{\\pi r^2}{6}$'],
        ],
      },
      {
        kind: 'para',
        text:
          "En degrés, ces deux formules traînent toujours le nombre 360. " +
          "Avec une autre unité d'angle, le radian, elles deviennent beaucoup plus simples.",
      },
      { kind: 'subheading', text: 'Ensuite en radians : des formules plus simples' },
      {
        kind: 'intuition',
        label: 'Pourquoi ne pas garder les degrés ?',
        text:
          "Le degré est un choix fait par les humains, sans raison mathématique. " +
          "360, c'est à peu près le nombre de jours dans une année, rien de plus. " +
          "Le radian, lui, vient directement du cercle. " +
          "Imagine une ficelle aussi longue que le rayon, posée sur le bord du cercle. " +
          "L'angle qu'elle couvre mesure exactement 1 radian. " +
          "Pas de nombre choisi au hasard : le cercle lui-même sert de règle.",
      },
      {
        kind: 'para',
        text:
          "Jusqu'ici, tu mesurais un angle en degrés. " +
          "Le radian est une autre unité, mieux adaptée au calcul. " +
          "Un arc, c'est un morceau du bord du cercle. " +
          "Prends un angle au centre qui découpe sur le cercle un arc aussi long que le rayon. Cet angle mesure $1$ radian. " +
          "Le cercle complet (360°) correspond à $2\\pi$ radians.",
      },
      {
        kind: 'rappel',
        label: 'Rappel — conversion degré ↔ radian',
        items: [
          '$\\text{angle}_{rad} = \\text{angle}_{deg} \\times \\dfrac{\\pi}{180}$ et, dans ' +
            'l\'autre sens, $\\text{angle}_{deg} = \\text{angle}_{rad} \\times \\dfrac{180}{\\pi}$.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — longueur d\'arc et aire d\'un secteur',
        blocks: [
          {
            kind: 'para',
            text:
              "Un **secteur** d'angle au centre $\\theta$ (en radians) est une part du disque, comme une part de pizza. " +
              "Le tour complet mesure $2\\pi$ rad. " +
              "Le secteur est donc la fraction $\\dfrac{\\theta}{2\\pi}$ du disque. " +
              "Son arc est la même fraction du cercle.",
          },
          {
            kind: 'para',
            text:
              "La longueur de l'arc grandit comme l'angle : elle est proportionnelle à l'angle. " +
              "$s = \\dfrac{\\theta}{2\\pi} \\times 2\\pi r = r\\theta$.",
          },
          {
            kind: 'para',
            text:
              'L\'aire du secteur aussi : ' +
              '$A = \\dfrac{\\theta}{2\\pi} \\times \\pi r^2 = \\dfrac{1}{2}r^2\\theta$.',
          },
          {
            kind: 'para',
            text:
              "Avec un angle en degrés, la fraction serait $\\dfrac{\\theta}{360}$. " +
              "On obtiendrait $s = \\dfrac{\\pi r \\theta}{180}$ : une formule moins simple. " +
              "C'est pour cela que $s = r\\theta$ et $A = \\frac{1}{2}r^2\\theta$ n'acceptent que des radians.",
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — jamais de degrés dans les formules d\'arc et de secteur',
        text:
          "Les formules $s = r\\theta$ (longueur d'arc) et $A = \\frac{1}{2}r^2\\theta$ (aire de secteur) utilisent **seulement** des angles en **radians** ! " +
          "Un angle est donné en degrés ? " +
          "Ta toute première étape est de le convertir en radians, avant même de penser au rayon. " +
          "Avec un θ laissé en degrés, ces formules donnent un résultat qui ne veut rien dire.",
      },
      {
        kind: 'exemple',
        badge: 'conversion + arc + secteur',
        formula: 'Un secteur circulaire a un rayon $r = 6$ cm et un angle au centre de $60°$.',
        steps: [
          { tag: 'conversion en radians', text: '$\\theta = 60 \\times \\dfrac{\\pi}{180} = \\dfrac{\\pi}{3}$ rad' },
          { tag: "longueur de l'arc — s = rθ", text: '$s = 6 \\times \\dfrac{\\pi}{3} = 2\\pi \\approx 6{,}28$ cm' },
        ],
        result: {
          tag: 'aire du secteur — A = ½r²θ',
          text: '$A = \\frac{1}{2} \\times 6^2 \\times \\dfrac{\\pi}{3} = 6\\pi \\approx 18{,}85$ cm²',
        },
        illustration: {
          kind: 'circleDiagram',
          startAngle: PI / 6,
          sectorAngle: PI / 3,
          highlight: 'arc',
          centerLabel: 'O',
          radiusLabel: 'r',
          angleLabel: 'θ',
          caption: "secteur d'angle θ (radians), de rayon r — arc s en couleur",
        },
      },
      {
        kind: 'exemple',
        badge: 'arc et aire donnés — retrouver r et θ',
        formula:
          'Un secteur circulaire a un arc de longueur $s = 10$ cm et une aire $A = 40$ cm². ' +
          'Calcule son rayon, puis son angle au centre en radians et en degrés.',
        steps: [
          {
            tag: 'relier A et s — A = ½r²θ = ½r·(rθ) = ½r·s',
            text: '$A = \\dfrac{1}{2}r \\cdot s \\iff r = \\dfrac{2A}{s} = \\dfrac{2 \\times 40}{10} = 8$ cm',
          },
          { tag: 'angle en radians — θ = s⁄r', text: '$\\theta = \\dfrac{10}{8} = 1{,}25$ rad' },
          { tag: 'vérification avec A = ½r²θ', text: '$A = \\dfrac{1}{2} \\times 8^2 \\times 1{,}25 = 40$ cm²' },
        ],
        result: {
          tag: 'angle en degrés — × 180⁄π',
          text: '$\\theta = 1{,}25 \\times \\dfrac{180}{\\pi} \\approx 71{,}62°$',
        },
      },
      {
        kind: 'atelier',
        tag: 'radian-enroule-widget',
        label: 'Manipule toi-même : le radian, un rayon enroulé',
        caption:
          "Fais grandir θ : le rayon r se reporte le long du cercle, un trait coloré par radian. " +
          "1 rad, c'est un arc de la longueur du rayon. Un tour complet en contient 2π ≈ 6,28. " +
          "L'arc s = r·θ, l'aire du secteur A = ½·r²·θ et l'angle en degrés s'affichent en direct.",
      },
      {
        kind: 'astuce',
        label: 'Astuce — les angles remarquables par cœur',
        items: [
          '$30^\\circ = \\dfrac{\\pi}{6}$ · $45^\\circ = \\dfrac{\\pi}{4}$ · $60^\\circ = \\dfrac{\\pi}{3}$',
          '$90^\\circ = \\dfrac{\\pi}{2}$ · $180^\\circ = \\pi$ · $360^\\circ = 2\\pi$',
        ],
        text: 'Apprends ces six correspondances degré/radian par cœur : elles reviennent dans presque tous les exercices.',
      },
      {
        kind: 'exemple',
        badge: 'même secteur, en degrés puis en radians',
        formula:
          "Un disque a un rayon de 20 cm. " +
          "Calcule l'aire du secteur d'angle au centre $83^\\circ$. " +
          "Calcule ensuite l'aire du secteur d'angle au centre $0{,}62$ rad.",
        steps: [
          { tag: 'angle en degrés — fraction du disque', text: '$A = \\dfrac{83^\\circ}{360^\\circ} \\times \\pi \\times 20^2 \\approx 289{,}72$ cm²' },
          { tag: 'contrôle en radians — 83° ≈ 1,4486 rad', text: '$A = \\dfrac{1}{2} \\times 20^2 \\times 1{,}4486 \\approx 289{,}72$ cm² : même résultat' },
        ],
        result: { tag: 'angle en radians — A = ½r²θ', text: '$A = \\dfrac{1}{2} \\times 20^2 \\times 0{,}62 = 124$ cm²' },
      },
      {
        kind: 'exemple',
        badge: "retrouver le rayon à partir de l'arc",
        formula:
          "Dans un cercle, un angle au centre de $23^\\circ$ intercepte un arc de 8 cm. " +
          "Calcule le rayon. " +
          "Même question si l'angle au centre mesure $0{,}8$ rad.",
        steps: [
          { tag: 'conversion en radians', text: '$\\theta = 23 \\times \\dfrac{\\pi}{180} \\approx 0{,}4014$ rad' },
          { tag: 'rayon — r = s⁄θ', text: '$r = \\dfrac{8}{0{,}4014} \\approx 19{,}93$ cm' },
        ],
        result: { tag: 'angle de 0,8 rad', text: '$r = \\dfrac{8}{0{,}8} = 10$ cm' },
      },
      {
        kind: 'attention',
        label: "Attention — angle au centre ou angle inscrit ?",
        text:
          "Les formules de ce point utilisent l'**angle au centre** : son sommet est le centre du cercle. " +
          "Un **angle inscrit** a son sommet sur le cercle. " +
          "S'il intercepte le même arc, il vaut la moitié de l'angle au centre (vu en 3e). " +
          "Exemple : un arc de 5,2 cm sur un cercle de rayon 18 cm. " +
          "L'angle au centre vaut $\\dfrac{5{,}2}{18} \\approx 0{,}2889$ rad, soit environ $16{,}55^\\circ$. " +
          "Un angle inscrit qui intercepte cet arc vaut environ $0{,}1444$ rad, soit $8{,}28^\\circ$. " +
          "Lis donc bien de quel angle parle l'énoncé.",
      },
      {
        kind: 'entrainement',
        title: 'Arcs et secteurs',
        generatorId: '56gen30',
        description: [
          'Un secteur est décrit par cinq grandeurs : rayon, angle en degrés, angle en ' +
            'radians, longueur d\'arc s et aire. Deux sont données : retrouve les trois ' +
            'autres. Ou convertis une mesure d\'angle entre degrés et radians. ' +
            'Avec un angle en degrés, calcule l\'arc et l\'aire sans convertir : prends la fraction θ/360° du cercle. ' +
            'Ou partage un cercle en n arcs égaux.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 30. Arcs et secteurs »',
      },
      // ⟨fin-point arcs-secteurs⟩
    ],
  },
  {
    id: 'polygones',
    number: 3,
    title: 'Polygones, arcs et secteurs',
    kicker: "figures composées — additionner ou soustraire des aires élémentaires",
    titreCourt: 'Figures composées',
    partie: 'Arcs, secteurs et aires',
    essentiel: [
      "Une figure composée se découpe en triangles et en secteurs dont on connaît l'aire. " +
      "On **additionne** ou on **soustrait** les aires de ces morceaux.",
      'Un polygone régulier à n côtés inscrit dans un cercle donne n triangles isocèles d\'angle au centre $\\theta = \\dfrac{2\\pi}{n}$. Compte les côtés couverts par le secteur : sur trois côtés, son angle vaut $3 \\times \\dfrac{2\\pi}{n}$.',
      'Contrôle : l\'aire du cercle moins l\'aire du polygone vaut n fois l\'aire d\'un segment.',
    ],
    enTroisPhrases: [
      'On calcule l\'aire d\'une figure faite de triangles et de secteurs.',
      'On découpe la figure, puis on **additionne** ou on **soustrait** les aires des morceaux.',
      'Un polygone régulier à $n$ côtés donne $n$ triangles d\'angle au centre $\\dfrac{2\\pi}{n}$.',
    ],
    cartes: [
      { question: 'Angle au centre d\'un côté d\'un hexagone régulier inscrit ?', reponse: '$\\dfrac{2\\pi}{6} = \\dfrac{\\pi}{3}$.' },
      { question: 'Octogone régulier inscrit : angle du secteur qui couvre 3 côtés ?', reponse: '$3 \\times \\dfrac{2\\pi}{8} = \\dfrac{3\\pi}{4}$, et non $\\dfrac{2\\pi}{8}$.' },
      { question: 'Hexagone inscrit, r = 4 cm : aire du segment entre [AB] et l\'arc AB ?', reponse: 'Secteur moins triangle équilatéral : $\\dfrac{8\\pi}{3} - 4\\sqrt{3} \\approx 1{,}45$ cm².' },
      { question: 'Décagone régulier inscrit, rayon 1, A et B voisins : arc AB et aire du secteur AOB ?', reponse: '$\\theta = \\dfrac{2\\pi}{10} = \\dfrac{\\pi}{5}$, donc arc $\\dfrac{\\pi}{5} \\approx 0{,}63$ et aire $\\dfrac{1}{2} \\times 1^2 \\times \\dfrac{\\pi}{5} = \\dfrac{\\pi}{10} \\approx 0{,}31$.' },
    ],
    blocks: [
      { kind: 'video', title: 'Polygones, arcs et secteurs : figures composées', youtubeId: 'h-q_G5tDJ-0' },
      {
        kind: 'para',
        text:
          "Une **figure composée** est faite de plusieurs morceaux. Par exemple : un polygone régulier inscrit dans un cercle, ou un secteur collé à un triangle… " +
          "Elle se traite toujours de la même façon. " +
          "Tu la découpes en morceaux simples dont tu connais déjà l'aire : des triangles, des secteurs. " +
          "Puis tu **additionnes** ou tu **soustrais** les aires de ces morceaux. " +
          "Tu additionnes si les morceaux s'ajoutent, tu soustrais s'ils se chevauchent.",
      },
      {
        kind: 'rappel',
        label: "Rappel — l'angle au centre d'un polygone régulier",
        items: [
          'Un polygone régulier à $n$ côtés, inscrit dans un cercle, partage celui-ci en ' +
            '$n$ triangles isocèles identiques. Chacun a un angle au centre ' +
            '$\\theta = \\dfrac{2\\pi}{n}$.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'hexagone inscrit — segment circulaire',
        formula:
          'Un hexagone régulier ABCDEF est inscrit dans un cercle de centre O et de rayon ' +
          '$r = 4$ cm. Calcule l\'aire de la région comprise entre le côté [AB] et l\'arc AB.',
        steps: [
          { tag: 'angle au centre d\'un côté — θ = 2π⁄n avec n = 6', text: '$\\theta = \\dfrac{2\\pi}{6} = \\dfrac{\\pi}{3}$' },
          {
            tag: 'aire du secteur OAB — A = ½r²θ',
            text: '$A_{secteur} = \\frac{1}{2} \\times 4^2 \\times \\dfrac{\\pi}{3} = \\dfrac{8\\pi}{3} \\approx 8{,}38$ cm²',
          },
          {
            tag: 'aire du triangle OAB — équilatéral, OA = OB = r, angle 60°',
            text: '$A_{triangle} = \\dfrac{\\sqrt{3}}{4} \\times 4^2 = 4\\sqrt{3} \\approx 6{,}93$ cm²',
          },
        ],
        result: {
          tag: 'aire du segment — secteur moins triangle',
          text: '$A_{segment} = \\dfrac{8\\pi}{3} - 4\\sqrt{3} \\approx 1{,}45$ cm²',
        },
        illustration: {
          kind: 'circleDiagram',
          inscribedPolygon: 6,
          startAngle: PI / 6,
          sectorAngle: PI / 3,
          highlight: 'segment',
          centerLabel: 'O',
          pointALabel: 'A',
          pointBLabel: 'B',
          angleLabel: 'θ',
          caption:
            'secteur OAB en couleur, triangle OAB (équilatéral) le long des deux rayons — leur ' +
            'différence est le segment mis en évidence',
        },
      },
      {
        kind: 'attention',
        label: "Attention — bien identifier l'angle du secteur demandé",
        text:
          "L'angle au centre d'**un côté** du polygone vaut toujours $2\\pi/n$. " +
          "Mais le secteur demandé ne correspond pas forcément à un seul côté ! " +
          "S'il s'étend sur deux côtés qui se suivent, son angle vaut $2 \\times 2\\pi/n$, et pas $2\\pi/n$. " +
          "Avant de calculer son angle, compte toujours sur la figure le nombre exact de côtés couverts par le secteur. " +
          "Ne suppose jamais que c'est l'angle d'un seul côté.",
      },
      {
        kind: 'exemple',
        badge: 'arc et secteur qui couvrent plusieurs côtés',
        formula:
          "Un octogone régulier est inscrit dans un cercle de rayon $r = 6$ cm. " +
          "Calcule la longueur de l'arc et l'aire du secteur qui couvrent trois côtés du polygone qui se suivent.",
        steps: [
          {
            tag: 'angle au centre — k côtés sur n : θ = k · 2π⁄n',
            text: '$\\theta = 3 \\times \\dfrac{2\\pi}{8} = \\dfrac{3\\pi}{4}$',
          },
          {
            tag: "longueur de l'arc — s = rθ",
            text: '$s = 6 \\times \\dfrac{3\\pi}{4} = \\dfrac{9\\pi}{2} \\approx 14{,}14$ cm (c\'est bien $\\dfrac{3}{8}$ de la circonférence $12\\pi$)',
          },
        ],
        result: {
          tag: 'aire du secteur — A = ½r²θ',
          text: '$A = \\dfrac{1}{2} \\times 6^2 \\times \\dfrac{3\\pi}{4} = \\dfrac{27\\pi}{2} \\approx 42{,}41$ cm²',
        },
        // Sommets de l'octogone inscrit en π/8 + k·π/4 (CircleDiagram) : le secteur part du
        // sommet π/8 et couvre 3 côtés, jusqu'au sommet π/8 + 3π/4 = 7π/8.
        illustration: {
          kind: 'circleDiagram',
          inscribedPolygon: 8,
          startAngle: PI / 8,
          sectorAngle: 3 * (PI / 4),
          highlight: 'sector',
          centerLabel: 'O',
          radiusLabel: 'r',
          pointALabel: 'A',
          pointBLabel: 'B',
          angleLabel: 'θ',
          caption:
            'le secteur AOB couvre 3 des 8 côtés de l\'octogone : son angle au centre vaut ' +
            '$\\theta = 3 \\times \\dfrac{2\\pi}{8} = \\dfrac{3\\pi}{4}$, et non $\\dfrac{2\\pi}{8}$',
        },
      },
      {
        kind: 'astuce',
        label: 'Astuce — vérifier par l\'aire totale',
        text:
          "Voici une bonne façon de vérifier ce résultat. " +
          "L'aire du cercle moins l'aire du polygone régulier doit valoir exactement $n$ fois l'aire d'un seul segment. " +
          "Ce segment est la région entre un côté et son arc. " +
          "Ici, $6 \\times 1{,}45 \\approx 8{,}70$ cm². " +
          "Compare avec $\\pi r^2 - \\text{aire hexagone} = 16\\pi - 24\\sqrt{3} \\approx 50{,}27 - 41{,}57 \\approx 8{,}70$ cm² : ça correspond !",
      },
      {
        kind: 'atelier',
        tag: 'secteur-segment-widget',
        label: 'Manipule toi-même — secteur, triangle et segment en direct',
        caption:
          "En mode polygone, $n$ fixe l'angle au centre $\\theta = \\dfrac{2\\pi}{n}$. " +
          "La vérification de l'astuce ci-dessus (n × segment = cercle − polygone) s'affiche aussi. " +
          "En mode angle libre, règle θ toi-même. " +
          "Les aires du secteur, du triangle et du segment se mettent à jour. " +
          "La corde est calculée par la loi des cosinus : AB² = r² + r² − 2r²·cos θ.",
      },
      {
        kind: 'application',
        titre: "Pourquoi les abeilles choisissent l'hexagone",
        image: {
          src: '/images/application/honeycomb.jpg',
          alt: 'Gros plan sur des cellules hexagonales de cire dans une ruche',
          caption: 'Photo : Ruth Hartnup, CC BY 2.0, via Wikimedia Commons.',
        },
        illustrations: [
          {
            kind: 'categoricalBarChart',
            bars: [
              { label: 'Triangle', value: 1.73, valueLabel: '1,73 cm²', tone: 'faint' },
              { label: 'Carré', value: 2.25, valueLabel: '2,25 cm²', tone: 'faint' },
              { label: 'Hexagone', value: 2.6, valueLabel: '2,60 cm²', tone: 'accent' },
            ],
            yAxisLabel: 'aire enclose',
            colorValueLabels: true,
            footnote: 'les 3 formes partagent le même périmètre de 6 cm',
            caption:
              "Voici les 3 seuls polygones réguliers qui couvrent le plan sans laisser de trou. Ils ont ici le même périmètre de cire (6 cm). " +
              "Pourtant, ils n'enferment pas la même aire. " +
              "L'hexagone gagne : plus de surface pour stocker, avec la même quantité de cire.",
          },
        ],
        text:
          "Les abeilles construisent leurs rayons de cire avec des cellules en forme d'hexagone. " +
          "Ce n'est pas un hasard. " +
          "Seuls trois polygones réguliers peuvent paver un plan (le couvrir sans laisser aucun trou). " +
          "Ce sont le triangle équilatéral, le carré et l'hexagone. " +
          "Avec le même périmètre de cire, l'hexagone enferme la plus grande surface. " +
          "Il utilise donc le moins de cire possible pour la même place de stockage. " +
          "C'est exactement le calcul d'aire de secteurs et de triangles que tu viens de faire, à l'échelle d'une ruche entière. " +
          "Les ingénieurs utilisent la même idée dans les structures en nid d'abeilles (panneaux d'avion, cartons d'emballage). " +
          "Ils obtiennent beaucoup de solidité pour peu de poids.",
        domaines: ['Biologie', 'Ingénierie'],
      },
      {
        kind: 'exemple',
        badge: 'octogone inscrit — arcs nommés par leurs sommets',
        formula:
          "Un octogone régulier ABCDEFGH est inscrit dans un cercle de centre O et de rayon 2. " +
          "Ses sommets se suivent dans cet ordre. " +
          "Calcule les longueurs des arcs AB, AD et EG, puis l'aire du secteur AOB.",
        steps: [
          { tag: 'angle au centre d\'un côté — θ = 2π⁄n avec n = 8', text: '$\\theta = \\dfrac{2\\pi}{8} = \\dfrac{\\pi}{4}$' },
          { tag: 'arc AB : 1 côté — s = rθ', text: '$s = 2 \\times \\dfrac{\\pi}{4} = \\dfrac{\\pi}{2} \\approx 1{,}57$' },
          { tag: 'arc AD : 3 côtés (AB, BC, CD)', text: '$s = 2 \\times 3 \\times \\dfrac{\\pi}{4} = \\dfrac{3\\pi}{2} \\approx 4{,}71$' },
          { tag: 'arc EG : 2 côtés (EF, FG)', text: '$s = 2 \\times 2 \\times \\dfrac{\\pi}{4} = \\pi \\approx 3{,}14$' },
        ],
        result: { tag: 'aire du secteur AOB — A = ½r²θ', text: '$A = \\dfrac{1}{2} \\times 2^2 \\times \\dfrac{\\pi}{4} = \\dfrac{\\pi}{2} \\approx 1{,}57$' },
      },
      {
        kind: 'entrainement',
        title: 'Polygones, arcs et secteurs',
        generatorId: '56gen31',
        description: [
          "Un cercle de rayon r porte n points régulièrement espacés : ce sont les sommets d'un polygone régulier inscrit. " +
          "Calcule la circonférence et l'aire du disque. " +
          "Puis calcule la longueur d'un arc et l'aire d'un secteur qui couvrent un ou plusieurs côtés. Écris chacun comme une fraction du cercle complet. " +
          "Avec un octogone, un décagone ou un dodécagone : calcule aussi l'aire d'un triangle AOB et ce qui reste du disque hors du polygone.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 31. Polygones, arcs et secteurs »',
      },
      // ⟨fin-point polygones⟩
    ],
  },
  {
    id: 'geometrie-cercle',
    number: 4,
    title: 'Problèmes de géométrie du cercle',
    kicker: 'secteurs, segments circulaires, et la loi des cosinus',
    titreCourt: 'Segments circulaires',
    partie: 'Arcs, secteurs et aires',
    essentiel: [
      'Segment circulaire = secteur − triangle : $A_{segment} = \\frac{1}{2}r^2(\\theta - \\sin\\theta)$, θ en radians.',
      'Loi des cosinus dans le triangle isocèle : $c^2 = 2r^2(1-\\cos\\theta)$. À l\'envers, $\\cos\\theta = 1 - \\dfrac{c^2}{2r^2}$ donne l\'angle au centre à partir de la corde.',
      'Essuie-glace : différence de deux secteurs de même angle. Lentille : deux segments de même corde, chacun avec **son propre** rayon et **son propre** angle.',
    ],
    enTroisPhrases: [
      'On résout des problèmes de cercle avec des secteurs, des triangles et des cordes.',
      'Un segment circulaire, c\'est le secteur moins le triangle : $\\frac{1}{2}r^2(\\theta - \\sin\\theta)$.',
      'Dans une lentille, chaque segment a **son propre** rayon et **son propre** angle.',
    ],
    cartes: [
      { question: 'Aire du triangle OAB d\'un secteur de rayon r et d\'angle θ ?', reponse: '$\\frac{1}{2}r^2\\sin\\theta$, sans hauteur ni base.' },
      { question: 'Rayon 10 cm, corde 12 cm : que vaut cos θ ?', reponse: '$1 - \\dfrac{12^2}{2 \\times 10^2} = 0{,}28$, donc $\\theta \\approx 1{,}2870$ rad.' },
      { question: 'Essuie-glace de 120°, balai entre 10 cm et 50 cm du pivot : aire balayée ?', reponse: '$\\dfrac{2500\\pi}{3} - \\dfrac{100\\pi}{3} = 800\\pi \\approx 2513{,}27$ cm².' },
      { question: 'Une lentille commune à deux disques : combien de segments ?', reponse: 'Deux, un par cercle, chacun avec son propre rayon et son propre angle au centre ; la corde est commune.' },
    ],
    blocks: [
      { kind: 'video', title: 'Problèmes de géométrie du cercle : segments circulaires et loi des cosinus', youtubeId: 'neGbIoX6UqI' },
      {
        kind: 'para',
        text:
          "Certains problèmes de géométrie mélangent des secteurs et des **segments circulaires**. " +
          "Une corde est un segment qui relie deux points du cercle. " +
          "Un segment circulaire est la région entre une corde et l'arc qu'elle coupe. " +
          "Parfois, tu as aussi besoin de la **loi des cosinus**. " +
          "Elle relie les trois côtés d'un triangle et un de ses angles. " +
          "Elle sert ici à retrouver la longueur d'une corde ou d'un rayon à partir d'un angle au centre.",
      },
      {
        kind: 'rappel',
        label: "Rappel — aire d'un segment circulaire",
        items: [
          "Pour un segment circulaire d'angle au centre θ (radians) et de rayon r, pars du secteur. " +
          "Retire-lui le triangle formé par les deux rayons et la corde : $A_{segment} = \\frac{1}{2}r^2\\theta - \\frac{1}{2}r^2\\sin(\\theta) = \\frac{1}{2}r^2(\\theta - \\sin\\theta)$.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'segment circulaire + corde',
        formula:
          'Un cercle de centre O et de rayon $r = 10$ cm. Deux rayons OA et OB forment un ' +
          'angle $\\theta = \\dfrac{2\\pi}{3}$ (120°). Calcule l\'aire du segment ' +
          'circulaire délimité par la corde [AB], puis la longueur de cette corde.',
        steps: [
          { tag: 'aire du secteur OAB — A = ½r²θ', text: '$A_{secteur} = \\frac{1}{2} \\times 100 \\times \\dfrac{2\\pi}{3} \\approx 104{,}72$ cm²' },
          { tag: 'aire du triangle OAB — deux côtés r, angle inclus θ : A = ½r²sin(θ)', text: '$A_{triangle} = 50\\sin(120°) = 25\\sqrt{3} \\approx 43{,}30$ cm²' },
          { tag: 'corde AB — loi des cosinus, AB² = r²+r²−2r²cos(θ)', text: '$AB^2 = 200 \\times (1 - \\cos(120°)) = 200 \\times 1{,}5 = 300$' },
        ],
        result: {
          tag: 'résultat',
          text: '$A_{segment} \\approx 61{,}42$ cm² et $AB = \\sqrt{300} = 10\\sqrt{3} \\approx 17{,}32$ cm',
        },
        illustration: {
          kind: 'circleDiagram',
          startAngle: 2 * (PI / 3),
          sectorAngle: 2 * (PI / 3),
          highlight: 'segment',
          showChord: true,
          centerLabel: 'O',
          pointALabel: 'A',
          pointBLabel: 'B',
          angleLabel: 'θ',
          caption: 'secteur OAB en contour, segment circulaire (entre la corde AB et l\'arc) en couleur',
        },
      },
      {
        kind: 'astuce',
        text:
          "Le triangle OAB d'un secteur est toujours isocèle : deux de ses côtés valent r. " +
          "Son aire se calcule directement par $\\frac{1}{2}r^2\\sin(\\theta)$. " +
          "C'est l'aire d'un triangle à partir de deux côtés et de l'angle compris entre eux. " +
          "Tu n'as besoin ni de la hauteur, ni de la base.",
      },
      { kind: 'subheading', text: 'Trois problèmes types : essuie-glace, corde connue, lentille' },
      {
        kind: 'methode',
        label: 'Méthode — retrouver l\'angle au centre à partir de la corde',
        items: [
          'Dans le triangle isocèle formé par les deux rayons et la corde, la loi des ' +
            'cosinus s\'écrit $c^2 = r^2 + r^2 - 2r^2\\cos\\theta = 2r^2(1-\\cos\\theta)$.',
          "Utilisée « à l'envers », elle donne l'angle : $\\cos\\theta = 1 - \\dfrac{c^2}{2r^2}$, donc $\\theta = \\arccos\\left(1 - \\dfrac{c^2}{2r^2}\\right)$. " +
          "À la calculatrice, c'est la touche $\\cos^{-1}$, en mode radian pour les aires.",
          'Ensuite seulement, calcule les aires : secteur $\\frac{1}{2}r^2\\theta$, triangle ' +
            '$\\frac{1}{2}r^2\\sin\\theta$, segment = secteur − triangle.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la corde et l\'aire du segment',
        blocks: [
          {
            kind: 'para',
            text:
              "Le triangle OAB a deux côtés de longueur $r$ : les rayons OA et OB. " +
              "L'angle entre eux est $\\theta$ ($0 < \\theta \\leq \\pi$). " +
              "La loi des cosinus, vue en 4e, donne la corde $c = |AB|$ : $c^2 = r^2 + r^2 - 2 \\cdot r \\cdot r\\cos\\theta$, donc $c^2 = 2r^2(1 - \\cos\\theta)$.",
          },
          {
            kind: 'para',
            text:
              "Trace la hauteur issue de B : elle est perpendiculaire à la droite OA. " +
              "Elle mesure $r\\sin\\theta$. " +
              "Si θ est obtus (plus grand qu'un angle droit), elle vaut $r\\sin(\\pi - \\theta)$, et $\\sin(\\pi - \\theta) = \\sin\\theta$. " +
              "Donc $A_{triangle} = \\dfrac{1}{2} \\cdot r \\cdot r\\sin\\theta = \\dfrac{1}{2}r^2\\sin\\theta$.",
          },
          {
            kind: 'para',
            text:
              'Le segment est ce qui reste du secteur quand on retire le triangle : ' +
              '$A_{segment} = \\dfrac{1}{2}r^2\\theta - \\dfrac{1}{2}r^2\\sin\\theta$, donc $A_{segment} = \\dfrac{1}{2}r^2(\\theta - \\sin\\theta)$.',
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'essuie-glace — différence de deux secteurs',
        formula:
          'Un essuie-glace pivote d\'un angle de $120°$. Son balai racle la vitre entre ' +
          '$10$ cm et $50$ cm du pivot. Calcule l\'aire de la surface balayée.',
        steps: [
          { tag: 'conversion en radians', text: '$\\theta = 120 \\times \\dfrac{\\pi}{180} = \\dfrac{2\\pi}{3}$' },
          { tag: 'grand secteur (r₁ = 50) — A = ½r²θ', text: '$A_1 = \\frac{1}{2} \\times 50^2 \\times \\dfrac{2\\pi}{3} = \\dfrac{2500\\pi}{3}$ cm²' },
          { tag: 'petit secteur (r₂ = 10), même angle', text: '$A_2 = \\frac{1}{2} \\times 10^2 \\times \\dfrac{2\\pi}{3} = \\dfrac{100\\pi}{3}$ cm²' },
        ],
        result: {
          tag: 'surface balayée — grand secteur moins petit secteur',
          text: '$A = \\dfrac{2500\\pi}{3} - \\dfrac{100\\pi}{3} = 800\\pi \\approx 2513{,}27$ cm²',
        },
        // Unité = 10 cm. Bras de 0° à 120° autour du pivot O : arcs y = √(r² − x²) de rayons 1 et 5,
        // extrémités (1 ; 0), (5 ; 0), (cos 120° ; sin 120°) = (−0,5 ; 0,866), 5·(…) = (−2,5 ; 4,330).
        // Domaine isotrope : 8,8 × 8,25 (rapport 320/300). Près de l'axe horizontal, l'arc est
        // tracé en x = √(r² − y²) (`curvesOfY`) : en y = √(r² − x²), la tangente verticale en
        // (r ; 0) donnait un dernier segment rectiligne visible.
        illustration: {
          kind: 'vectorPlane',
          xMin: -3, xMax: 5.8, yMin: -1.6, yMax: 6.65,
          showAxes: false,
          curves: [
            { fn: (x) => Math.sqrt(Math.max(0, 25 - x * x)), tone: 'accent', xMin: -2.5, xMax: 4 },
            { fn: (x) => Math.sqrt(Math.max(0, 1 - x * x)), tone: 'accent', xMin: -0.5, xMax: 0.8 },
          ],
          curvesOfY: [
            { fn: (y) => Math.sqrt(Math.max(0, 25 - y * y)), tone: 'accent', yMin: 0, yMax: 3 },
            { fn: (y) => Math.sqrt(Math.max(0, 1 - y * y)), tone: 'accent', yMin: 0, yMax: 0.6 },
          ],
          vectors: [
            { from: { x: 0, y: 0 }, to: { x: 1, y: 0 }, tone: 'faint', dashed: true },
            { from: { x: 0, y: 0 }, to: { x: -0.5, y: 0.866 }, tone: 'faint', dashed: true },
            { from: { x: 1, y: 0 }, to: { x: 5, y: 0 }, tone: 'ink', arrow: false },
            { from: { x: -0.5, y: 0.866 }, to: { x: -2.5, y: 4.33 }, tone: 'ink', arrow: false },
          ],
          angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 120, radiusPx: 13, label: 'θ', tone: 'accent' }],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left' },
            { x: 1, y: 0, label: '10 cm', tone: 'ink', node: false, labelPos: 'below' },
            { x: 5, y: 0, label: '50 cm', tone: 'ink', node: false, labelPos: 'below' },
            { x: 1.9, y: 2.95, label: 'surface balayée', tone: 'accent', node: false, labelPos: 'above' },
          ],
          caption:
            "le balai racle la vitre entre 10 cm et 50 cm du pivot O, sur un angle $\\theta = 120°$. " +
            "Les distances se lisent depuis O. " +
            "La surface balayée, entre les deux arcs, est le grand secteur moins le petit.",
        },
      },
      {
        kind: 'exemple',
        badge: 'angle au centre à partir de la corde',
        formula:
          'Dans un cercle de rayon $r = 10$ cm, une corde mesure $c = 12$ cm. Calcule l\'angle ' +
          'au centre qui intercepte cette corde, puis l\'aire du segment circulaire ' +
          'correspondant.',
        steps: [
          { tag: 'loi des cosinus « à l\'envers »', text: '$\\cos\\theta = 1 - \\dfrac{12^2}{2 \\times 10^2} = 1 - 0{,}72 = 0{,}28$' },
          { tag: 'angle au centre', text: '$\\theta = \\arccos(0{,}28) \\approx 73{,}74° \\approx 1{,}2870$ rad' },
          { tag: 'secteur et triangle', text: '$A_{secteur} = \\frac{1}{2} \\times 100 \\times 1{,}2870 \\approx 64{,}35$ cm² ; $A_{triangle} = 50\\sin\\theta = 50 \\times 0{,}96 = 48$ cm²' },
        ],
        result: { tag: 'aire du segment — secteur moins triangle', text: '$A_{segment} \\approx 64{,}35 - 48 = 16{,}35$ cm²' },
        // Corde horizontale de longueur 12 dans le cercle de rayon 10 : A(6 ; 8), B(−6 ; 8)
        // (6² + 8² = 100). Angle au centre de 53,13° à 126,87° (θ ≈ 73,74°). Domaine 24 × 22,5.
        illustration: {
          kind: 'vectorPlane',
          xMin: -12, xMax: 12, yMin: -11.5, yMax: 11,
          showAxes: false,
          circle: { cx: 0, cy: 0, r: 10, tone: 'faint' },
          vectors: [
            { from: { x: 0, y: 0 }, to: { x: 6, y: 8 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: -6, y: 8 }, tone: 'ink', arrow: false },
            { from: { x: -6, y: 8 }, to: { x: 6, y: 8 }, tone: 'accent', arrow: false },
          ],
          angleArcs: [{ cx: 0, cy: 0, fromDeg: 53.13, toDeg: 126.87, radiusPx: 22, label: 'θ', tone: 'accent' }],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
            { x: 6, y: 8, label: 'A', tone: 'ink', labelPos: 'right' },
            { x: -6, y: 8, label: 'B', tone: 'ink', labelPos: 'left' },
            { x: 0, y: 8, label: 'c = 12', tone: 'accent', node: false, labelPos: 'above' },
            { x: 3, y: 4, label: 'r = 10', tone: 'ink', node: false, labelPos: 'right' },
          ],
          caption:
            "la corde [AB] (12 cm) et les deux rayons forment un triangle isocèle. " +
            "L'angle au centre $\\theta$ se retrouve par la loi des cosinus « à l'envers ». " +
            "Le segment est la région entre la corde et l'arc AB.",
        },
      },
      {
        kind: 'exemple',
        badge: 'lentille — deux segments circulaires',
        formula:
          "Deux cercles de rayons $r_1 = 10$ cm et $r_2 = 8$ cm se coupent. " +
          "Ils ont une corde commune de longueur $c = 12$ cm. " +
          "Leurs centres sont de part et d'autre de cette corde. " +
          "Calcule l'aire de la lentille : la région commune aux deux disques.",
        steps: [
          { tag: 'segment du grand cercle (exemple précédent)', text: '$\\theta_1 \\approx 1{,}2870$ rad, $A_{seg,1} \\approx 16{,}35$ cm²' },
          { tag: 'angle au centre du petit cercle', text: '$\\cos\\theta_2 = 1 - \\dfrac{144}{2 \\times 64} = -0{,}125 \\implies \\theta_2 \\approx 97{,}18° \\approx 1{,}6961$ rad' },
          { tag: 'segment du petit cercle', text: '$A_{seg,2} = \\frac{1}{2} \\times 64 \\times (1{,}6961 - \\sin\\theta_2) \\approx 54{,}28 - 31{,}75 \\approx 22{,}53$ cm²' },
        ],
        result: { tag: 'lentille — somme des deux segments', text: '$A_{lentille} \\approx 16{,}35 + 22{,}53 = 38{,}88$ cm²' },
        // Corde commune verticale x = 0, de (0 ; −6) à (0 ; 6). O₁ à √(10² − 6²) = 8 à gauche,
        // O₂ à √(8² − 6²) = √28 ≈ 5,2915 à droite. Angles : θ₁ de −36,87° à 36,87° ; en O₂,
        // directions vers A et B à 180° ∓ 48,59° (tan = 6/√28). Domaine 33,6 × 31,5.
        illustration: {
          kind: 'vectorPlane',
          xMin: -19, xMax: 14.6, yMin: -15.75, yMax: 15.75,
          showAxes: false,
          circles: [
            { cx: -8, cy: 0, r: 10, tone: 'accent' },
            { cx: 5.2915, cy: 0, r: 8, tone: 'good' },
          ],
          vectors: [
            { from: { x: 0, y: -6 }, to: { x: 0, y: 6 }, tone: 'ink', arrow: false },
            { from: { x: -8, y: 0 }, to: { x: 0, y: 6 }, tone: 'accent', arrow: false },
            { from: { x: -8, y: 0 }, to: { x: 0, y: -6 }, tone: 'accent', arrow: false },
            { from: { x: 5.2915, y: 0 }, to: { x: 0, y: 6 }, tone: 'good', arrow: false },
            { from: { x: 5.2915, y: 0 }, to: { x: 0, y: -6 }, tone: 'good', arrow: false },
          ],
          angleArcs: [
            { cx: -8, cy: 0, fromDeg: -36.87, toDeg: 36.87, radiusPx: 20, label: 'θ₁', tone: 'accent' },
            { cx: 5.2915, cy: 0, fromDeg: 131.41, toDeg: 228.59, radiusPx: 16, label: 'θ₂', tone: 'good' },
          ],
          points: [
            { x: -8, y: 0, label: 'O₁', tone: 'accent', labelPos: 'left' },
            { x: 5.2915, y: 0, label: 'O₂', tone: 'good', labelPos: 'right' },
            { x: 0, y: 6, label: 'A', tone: 'ink', labelPos: 'above' },
            { x: 0, y: -6, label: 'B', tone: 'ink', labelPos: 'below' },
          ],
          caption:
            "la corde commune [AB] (12 cm) coupe chaque disque en deux. " +
            "La lentille réunit deux segments. " +
            "Le premier est celui du grand cercle (centre $O_1$, rayon 10, angle $\\theta_1$), à droite de la corde. " +
            "Le second est celui du petit cercle (centre $O_2$, rayon 8, angle $\\theta_2$), à gauche.",
        },
      },
      {
        kind: 'attention',
        label: 'Attention — une lentille, ce sont deux segments',
        text:
          "La corde commune découpe chaque disque en deux. " +
          "La lentille réunit deux segments. " +
          "Il y a celui du premier cercle, tourné vers le second, **et** celui du second cercle, tourné vers le premier. " +
          "Chaque segment se calcule avec **son propre** rayon et **son propre** angle au centre. " +
          "La corde, elle, est la même pour les deux.",
      },
      {
        kind: 'atelier',
        tag: 'lentille-essuie-glace-widget',
        label: 'Manipule toi-même : lentille et essuie-glace',
        caption:
          "Lentille : fais varier les rayons et la distance des centres. " +
          "La lentille commune est la somme de deux segments circulaires de même corde c. " +
          "Chacun est calculé avec $\\theta = \\arccos\\left(1 - \\dfrac{c^2}{2r^2}\\right)$ puis $\\dfrac{1}{2}r^2(\\theta - \\sin\\theta)$. " +
          "Essuie-glace : la surface balayée est la différence de deux secteurs de même angle, $\\dfrac{1}{2}\\theta(R^2 - r^2)$.",
      },
      {
        kind: 'application',
        titre: "Mesurer une distance qu'on ne peut pas atteindre directement",
        image: {
          src: '/images/application/theodolite-triangulation.jpg',
          alt: 'Un étudiant utilise un théodolite sur le terrain',
          caption: 'Photo : Kskhh, CC BY-SA 4.0, via Wikimedia Commons.',
        },
        illustrations: [
          {
            kind: 'triangleGeneric',
            A: { x: 40, y: 180 },
            B: { x: 300, y: 180 },
            C: { x: 140, y: 40 },
            angleArcsAt: ['A', 'B'],
            sideLabels: { c: '50 m' },
            caption:
              "A et B sont deux points accessibles, distants de 50 m. " +
              "Depuis A et B, le géomètre vise au théodolite le point C, qu'il ne peut pas atteindre. " +
              "Il mesure seulement les deux angles en A et en B. " +
              "Le triangle ABC est alors entièrement connu. " +
              "Un côté et deux angles suffisent pour calculer les deux autres côtés.",
          },
        ],
        text:
          "Un géomètre doit parfois connaître la largeur d'une rivière ou la hauteur d'un bâtiment. " +
          "Il ne peut évidemment pas y planter un mètre ruban. " +
          "Il utilise un théodolite, l'instrument sur la photo, pour mesurer **uniquement** des angles. " +
          "Il vise depuis deux points accessibles dont il connaît la distance. " +
          "Ces deux points et le point qu'il ne peut pas atteindre forment un triangle quelconque. C'est n'importe quel triangle, pas forcément rectangle. " +
          "Dans ce triangle, il connaît un côté et deux angles. " +
          "C'est exactement le cas que tu as résolu en 4e avec la **loi des sinus**. " +
          "Elle relie chaque côté du triangle au sinus de l'angle qui lui fait face. " +
          "La loi des cosinus de ce point sert dans l'autre cas : deux côtés et l'angle compris entre eux. " +
          "C'est le cas des deux rayons et de l'angle au centre d'un segment circulaire. " +
          "Cette technique s'appelle la triangulation. " +
          "Elle sert depuis des siècles à dessiner les cartes de territoires entiers, sans parcourir chaque distance à pied.",
        domaines: ['Géomètre', 'Construction'],
      },
      {
        kind: 'historique',
        titre: 'L\'astronome qui a remplacé les cordes par le sinus',
        image: {
          src: '/images/historique/albattani.jpg',
          alt: "Page de titre d'une édition latine du traité d'astronomie d'Al-Battani",
          caption:
            "Page de titre de l'édition latine (1645) du traité d'Al-Battani, De scientia " +
            'stellarum. Domaine public.',
        },
        text:
          "L'astronome et mathématicien arabe **Al-Battani** (858-929) vient de Harran (aujourd'hui en Turquie). " +
          "Il reprend les tables de cordes héritées de Ptolémée. " +
          "Il les réécrit entièrement avec la fonction **sinus**, la même que tu utilises aujourd'hui. " +
          "Son traité, le Kitab az-Zij, calcule très précisément la durée de l'année solaire et l'inclinaison de l'axe de la Terre. " +
          "Les astronomes européens citent encore ces résultats des siècles plus tard. " +
          "Son travail est traduit en latin au 12e siècle. " +
          "Son titre latin est De scientia stellarum (« De la science des étoiles », page de titre ci-contre). " +
          "Il fait entrer la trigonométrie moderne dans les universités d'Europe de l'Ouest. Elle est fondée sur le sinus plutôt que sur la corde.",
      },
      { kind: 'subheading', text: "D'autres problèmes : un balai plus long, un terrain de jeu, un morceau de plat" },
      {
        kind: 'exemple',
        badge: "essuie-glace — le balai ne part pas du pivot",
        formula:
          "Un balai d'essuie-glace mesure 57 cm. " +
          "Il commence à 25 cm du pivot et tourne d'un angle de $105^\\circ$. " +
          "Calcule l'aire de la zone balayée.",
        steps: [
          { tag: 'rayons — le balai finit à 25 + 57 cm du pivot', text: '$r_1 = 25 + 57 = 82$ cm et $r_2 = 25$ cm' },
          { tag: 'conversion en radians', text: '$\\theta = 105 \\times \\dfrac{\\pi}{180} = \\dfrac{7\\pi}{12}$' },
          { tag: 'grand secteur moins petit secteur', text: '$A = \\dfrac{1}{2} \\times \\dfrac{7\\pi}{12} \\times (82^2 - 25^2) = \\dfrac{1}{2} \\times \\dfrac{7\\pi}{12} \\times 6099$' },
        ],
        result: { tag: 'aire balayée', text: '$A \\approx 5588{,}50$ cm²' },
      },
      {
        kind: 'exemple',
        badge: 'terrain de jeu — le projet convient-il ?',
        formula:
          "Une zone de jeu doit mesurer au moins 2,5 ares. " +
          "Le projet propose le secteur grisé de la figure, de centre O. " +
          "Le triangle LPO est rectangle en P, avec $|LH| = 4{,}5$ m et $|HO| = 8$ m. " +
          "La figure est symétrique. " +
          "Ce projet convient-il ?",
        steps: [
          { tag: 'hauteur [PH] du triangle LPO, rectangle en P', text: '$|PH|^2 = |LH| \\cdot |HO| = 4{,}5 \\times 8 = 36$, donc $|PH| = 6$ m' },
          { tag: 'rayon — Pythagore dans le triangle OHP', text: '$r = |OP| = \\sqrt{8^2 + 6^2} = 10$ m' },
          { tag: 'angle au centre', text: '$\\tan(\\widehat{POH}) = \\dfrac{6}{8}$, donc $\\widehat{POH} \\approx 36{,}87^\\circ$ et $\\theta \\approx 180^\\circ - 2 \\times 36{,}87^\\circ = 106{,}26^\\circ \\approx 1{,}8546$ rad' },
          { tag: 'aire du secteur — A = ½r²θ', text: '$A \\approx \\dfrac{1}{2} \\times 10^2 \\times 1{,}8546 \\approx 92{,}73$ m²' },
        ],
        result: { tag: 'verdict — 2,5 ares = 250 m²', text: '$92{,}73 < 250$ : le projet ne convient pas.' },
        // Base de L(−12,5 ; 0) à R(12,5 ; 0), O au milieu ; P(−8 ; 6) et Q(8 ; 6) au-dessus de H(−8 ; 0) et K(8 ; 0).
        // (PL) ⟂ (PO) : (−4,5 ; −6)·(8 ; −6) = 0. Rayon 10, arc de 36,87° à 143,13°. Domaine isotrope 28 × 26,25.
        illustration: {
          kind: 'vectorPlane',
          xMin: -14, xMax: 14, yMin: -7, yMax: 19.25,
          showAxes: false,
          regions: [{ polygon: secteurPolygone(0, 0, 10, 36.87, 143.13), tone: 'accent' }],
          curves: [{ fn: (x) => Math.sqrt(Math.max(0, 100 - x * x)), tone: 'accent', xMin: -8, xMax: 8 }],
          vectors: [
            { from: { x: -12.5, y: 0 }, to: { x: 12.5, y: 0 }, tone: 'ink', arrow: false },
            { from: { x: -12.5, y: 0 }, to: { x: -8, y: 6 }, tone: 'ink', arrow: false },
            { from: { x: 12.5, y: 0 }, to: { x: 8, y: 6 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: -8, y: 6 }, tone: 'accent', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: 8, y: 6 }, tone: 'accent', arrow: false },
            { from: { x: -8, y: 6 }, to: { x: -8, y: 0 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: 8, y: 6 }, to: { x: 8, y: 0 }, tone: 'faint', dashed: true, arrow: false },
          ],
          angleArcs: [{ cx: 0, cy: 0, fromDeg: 36.87, toDeg: 143.13, radiusPx: 16, label: 'θ', tone: 'accent' }],
          rightAngleMarkers: [
            { vertex: { x: -8, y: 0 }, arm1: { x: -8, y: 6 }, arm2: { x: 0, y: 0 } },
            { vertex: { x: 8, y: 0 }, arm1: { x: 8, y: 6 }, arm2: { x: 0, y: 0 } },
            { vertex: { x: -8, y: 6 }, arm1: { x: -12.5, y: 0 }, arm2: { x: 0, y: 0 } },
            { vertex: { x: 8, y: 6 }, arm1: { x: 12.5, y: 0 }, arm2: { x: 0, y: 0 } },
          ],
          points: [
            { x: -12.5, y: 0, label: 'L', tone: 'ink', labelPos: 'left' },
            { x: 12.5, y: 0, label: 'R', tone: 'ink', labelPos: 'right' },
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
            { x: -8, y: 0, label: 'H', tone: 'ink', labelPos: 'below' },
            { x: 8, y: 0, label: 'K', tone: 'ink', labelPos: 'below' },
            { x: -8, y: 6, label: 'P', tone: 'ink', labelPos: 'left' },
            { x: 8, y: 6, label: 'Q', tone: 'ink', labelPos: 'right' },
            { x: -10.25, y: -2.2, label: '4,5 m', tone: 'ink', node: false, labelPos: 'below' },
            { x: -4, y: -2.2, label: '8 m', tone: 'ink', node: false, labelPos: 'below' },
            { x: 4, y: -2.2, label: '8 m', tone: 'ink', node: false, labelPos: 'below' },
            { x: 10.25, y: -2.2, label: '4,5 m', tone: 'ink', node: false, labelPos: 'below' },
            { x: 0, y: 11, label: 'zone de jeu', tone: 'accent', node: false, labelPos: 'above' },
          ],
          caption:
            "la zone de jeu est le secteur de centre O limité par les rayons [OP] et [OQ]. " +
            "Les côtés [LP] et [OP] sont perpendiculaires, comme [RQ] et [OQ].",
        },
      },
      {
        kind: 'exempleLibre',
        label: "Deux calculs d'aire, au centième près",
        blocks: [
          {
            kind: 'para',
            text:
              "**Un segment.** Un disque a un rayon de 15 cm. " +
              "Une corde de 20 cm le coupe en deux parties. " +
              "On cherche l'aire de la plus petite.",
          },
          {
            kind: 'para',
            text:
              "$\\cos\\theta = 1 - \\dfrac{20^2}{2 \\times 15^2} = \\dfrac{1}{9}$, donc $\\theta \\approx 1{,}4595$ rad. " +
              "Puis $A_{segment} = \\dfrac{1}{2} \\times 15^2 \\times (1{,}4595 - \\sin\\theta) \\approx 52{,}39$ cm².",
          },
          {
            kind: 'para',
            text:
              "**Une lentille.** Deux disques de rayons 10 cm et 8 cm se coupent. " +
              "Leur corde commune mesure 5 cm. " +
              "Leurs centres sont de part et d'autre de la corde. " +
              "Chaque disque donne un segment.",
          },
          {
            kind: 'para',
            text:
              "Grand disque : $\\cos\\theta_1 = 1 - \\dfrac{5^2}{2 \\times 10^2} = 0{,}875$, donc $\\theta_1 \\approx 0{,}5054$ rad et $A_{seg,1} \\approx 1{,}06$ cm².",
          },
          {
            kind: 'para',
            text:
              "Petit disque : $\\cos\\theta_2 = 1 - \\dfrac{5^2}{2 \\times 8^2} \\approx 0{,}8047$, donc $\\theta_2 \\approx 0{,}6356$ rad et $A_{seg,2} \\approx 1{,}34$ cm².",
          },
          {
            kind: 'para',
            text: 'La lentille mesure environ $1{,}06 + 1{,}34 = 2{,}40$ cm².',
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'fragment de plat — retrouver le rayon',
        formula:
          "Un artisan trouve un morceau de plat rond. " +
          "Son bord droit est une corde de 24 cm. " +
          "Le bord arrondi monte à 4 cm au-dessus de cette corde : on appelle cette hauteur la **flèche**. " +
          "Calcule le rayon du plat, puis le périmètre du morceau.",
        steps: [
          { tag: 'Pythagore dans le triangle OMA (M milieu de la corde)', text: '$|OA| = r$, $|AM| = 12$ et $|OM| = r - 4$, donc $r^2 = 12^2 + (r - 4)^2$' },
          { tag: 'rayon', text: '$r^2 = 144 + r^2 - 8r + 16 \\iff 8r = 160 \\iff r = 20$ cm' },
          { tag: "angle au centre — loi des cosinus « à l'envers »", text: '$\\cos\\theta = 1 - \\dfrac{24^2}{2 \\times 20^2} = 0{,}28$, donc $\\theta \\approx 1{,}2870$ rad' },
          { tag: "longueur de l'arc — s = rθ", text: '$s \\approx 20 \\times 1{,}2870 \\approx 25{,}74$ cm' },
        ],
        result: { tag: "périmètre — corde + arc", text: '$P \\approx 24 + 25{,}74 = 49{,}74$ cm' },
        // Cercle de centre O(0 ; 0), rayon 20 : corde y = 16 de A(12 ; 16) à B(−12 ; 16), M(0 ; 16), sommet (0 ; 20).
        // Angles de A et B : 53,13° et 126,87°. Domaine isotrope 32 × 30.
        illustration: {
          kind: 'vectorPlane',
          xMin: -16, xMax: 16, yMin: -4, yMax: 26,
          showAxes: false,
          regions: [{ polygon: secteurPolygone(0, 0, 20, 53.13, 126.87).slice(1), tone: 'accent' }],
          curves: [{ fn: (x) => Math.sqrt(Math.max(0, 400 - x * x)), tone: 'accent', xMin: -12, xMax: 12 }],
          vectors: [
            { from: { x: -12, y: 16 }, to: { x: 12, y: 16 }, tone: 'ink', arrow: false },
            { from: { x: 0, y: 16 }, to: { x: 0, y: 20 }, tone: 'good', arrow: false },
            { from: { x: 0, y: 0 }, to: { x: 12, y: 16 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: 0, y: 0 }, to: { x: -12, y: 16 }, tone: 'faint', dashed: true, arrow: false },
            { from: { x: 0, y: 0 }, to: { x: 0, y: 16 }, tone: 'faint', dashed: true, arrow: false },
          ],
          angleArcs: [{ cx: 0, cy: 0, fromDeg: 53.13, toDeg: 126.87, radiusPx: 20, tone: 'accent' }],
          rightAngleMarkers: [{ vertex: { x: 0, y: 16 }, arm1: { x: -12, y: 16 }, arm2: { x: 0, y: 0 } }],
          points: [
            { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'below' },
            { x: 12, y: 16, label: 'A', tone: 'ink', labelPos: 'right' },
            { x: -12, y: 16, label: 'B', tone: 'ink', labelPos: 'left' },
            { x: 0, y: 16, tone: 'ink' },
            { x: 0.7, y: 14.4, label: 'M', tone: 'ink', node: false, labelPos: 'right' },
            { x: 1, y: 21.6, label: 'flèche 4 cm', tone: 'good', node: false, labelPos: 'right' },
            { x: -0.6, y: 4.4, label: 'θ', tone: 'accent', node: false, labelPos: 'left' },
            { x: -6, y: 16, label: '24 cm', tone: 'ink', node: false, labelPos: 'below' },
            { x: 6.5, y: 7, label: 'r', tone: 'ink', node: false, labelPos: 'right' },
          ],
          caption:
            "le morceau de plat (en couleur) est limité par la corde [AB] et l'arc AB. " +
            "La flèche relie le milieu M de la corde au sommet de l'arc. " +
            "Les rayons pointillés mènent au centre O, que l'artisan ne voit pas.",
        },
      },
      {
        kind: 'entrainement',
        title: 'Problèmes de géométrie du cercle',
        generatorId: '56gen32',
        description: [
          "Trois problèmes. " +
          "L'aire balayée par un essuie-glace : différence de deux secteurs. " +
          "Un segment circulaire : angle au centre par la loi des cosinus, puis secteur − triangle. " +
          "Une lentille : aire commune à deux disques qui partagent une corde. " +
          "Calcule l'angle au centre, puis les aires. " +
          "Deux problèmes du manuel en plus : une zone de jeux en secteur (convient-elle ?) et le périmètre d'un fragment de plat.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 32. Problèmes de géométrie du cercle »',
      },
      // ⟨fin-point geometrie-cercle⟩
    ],
  },
]

export const recapItemsArcs: string[] = [
  "**Archimède** — deux polygones réguliers à $n$ côtés encadrent le cercle : " +
    "$n\\sin\\alpha \\leq \\pi \\leq n\\tan\\alpha$, avec $\\alpha = \\dfrac{180^\\circ}{n}$. " +
    "Doubler $n$ divise $\\alpha$ par 2 et resserre l'encadrement.",
  "**Arcs et secteurs en degrés** — ils sont proportionnels à l'angle au centre $\\alpha$ : " +
    "$s = \\dfrac{\\alpha}{360^\\circ} \\times 2\\pi r$ et $A = \\dfrac{\\alpha}{360^\\circ} \\times \\pi r^2$.",
  '**Radian** — $\\text{angle}_{\\text{rad}} = \\text{angle}_{\\text{deg}} \\times ' +
    '\\dfrac{\\pi}{180}$. Les formules $s=r\\theta$ et $A=\\dfrac{1}{2}r^2\\theta$ n\'utilisent que des ' +
    'radians ; à l\'envers, $\\theta = \\dfrac{s}{r}$ et $r = \\dfrac{2A}{s}$.',
  "**Figures composées** — décompose en triangles et en secteurs simples. " +
  "Additionne ou soustrais selon la figure. " +
  "L'angle d'un polygone régulier vaut $\\dfrac{2\\pi}{n}$ par côté, mais un secteur peut en couvrir plusieurs : $k$ côtés donnent $k \\cdot \\dfrac{2\\pi}{n}$.",
  '**Géométrie du cercle** — aire d\'un segment = aire du secteur − aire du triangle ' +
    '($\\dfrac{1}{2}r^2\\sin\\theta$). Loi des cosinus pour une corde : $c^2 = 2r^2(1-\\cos\\theta)$, ' +
    'et « à l\'envers » pour retrouver l\'angle. Essuie-glace : différence de deux secteurs ; ' +
    'lentille : somme de deux segments. Corde $c$ et flèche $f$ connues : ' +
    '$r^2 = \\left(\\dfrac{c}{2}\\right)^2 + (r - f)^2$ (Pythagore).',
]

export const formulaireGroupesArcs: FormulaireGroupe[] = [
  {
    title: "Encadrement de π d'Archimède",
    formulas: [
      { text: '$n\\sin\\alpha \\leq \\pi \\leq n\\tan\\alpha$', condition: 'polygones réguliers inscrit et circonscrit à $n$ côtés' },
      { text: '$\\alpha = \\dfrac{180^\\circ}{n} = \\dfrac{\\pi}{n}$', condition: "moitié de l'angle au centre d'un côté" },
    ],
  },
  {
    title: 'Arc et secteur en degrés',
    formulas: [
      { text: '$s = \\dfrac{\\alpha}{360^\\circ} \\times 2\\pi r$', condition: "longueur d'arc, angle au centre α en degrés" },
      { text: '$A = \\dfrac{\\alpha}{360^\\circ} \\times \\pi r^2$', condition: 'aire du secteur, angle au centre α en degrés' },
    ],
  },
  {
    title: 'Radians et secteur circulaire',
    formulas: [
      { text: '$\\text{angle}_{rad} = \\text{angle}_{deg} \\times \\dfrac{\\pi}{180}$' },
      { text: '$\\text{angle}_{deg} = \\text{angle}_{rad} \\times \\dfrac{180}{\\pi}$' },
      { text: '$s = r\\theta$', condition: "longueur d'arc — θ toujours en radians" },
      { text: '$A = \\dfrac{1}{2}r^2\\theta$', condition: 'aire du secteur — θ toujours en radians' },
      { text: '$\\theta = \\dfrac{s}{r}$', condition: "angle à partir de l'arc et du rayon" },
      { text: '$r = \\dfrac{2A}{s}$', condition: "rayon à partir de l'aire et de l'arc (car $A = \\frac{1}{2}r \\cdot s$)" },
      { text: '$r = \\sqrt{\\dfrac{2A}{\\theta}}$', condition: "rayon à partir de l'aire et de l'angle" },
    ],
  },
  {
    title: 'Polygone régulier et segment circulaire',
    formulas: [
      { text: '$\\theta = \\dfrac{2\\pi}{n}$', condition: "angle au centre d'un côté, polygone régulier à n côtés" },
      { text: '$s = k \\cdot \\dfrac{2\\pi r}{n}$', condition: 'arc qui couvre k côtés sur n' },
      { text: '$A = k \\cdot \\dfrac{\\pi r^2}{n}$', condition: 'secteur qui couvre k côtés sur n' },
      { text: '$A_{triangle} = \\dfrac{1}{2}r^2\\sin\\theta$', condition: 'triangle isocèle, deux côtés r, angle inclus θ' },
      { text: '$A_{segment} = \\dfrac{1}{2}r^2(\\theta - \\sin\\theta)$', condition: 'secteur moins triangle' },
      { text: '$c^2 = 2r^2(1-\\cos\\theta)$', condition: 'longueur de la corde — loi des cosinus' },
      { text: '$\\cos\\theta = 1 - \\dfrac{c^2}{2r^2}$', condition: 'angle au centre à partir de la corde c' },
      { text: '$A_{balayée} = \\dfrac{1}{2}\\theta(r_1^2 - r_2^2)$', condition: 'essuie-glace — différence de deux secteurs' },
      { text: '$A_{lentille} = A_{seg,1} + A_{seg,2}$', condition: 'chaque segment avec son rayon et son angle' },
      { text: '$r^2 = \\left(\\dfrac{c}{2}\\right)^2 + (r - f)^2$', condition: 'rayon à partir de la corde c et de la flèche f (Pythagore)' },
    ],
  },
]
