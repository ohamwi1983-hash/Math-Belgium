import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Fonctions trigonométriques, partie « Modéliser des phénomènes périodiques » (points 10 et 11).
 * Base : le chapitre 5e (4h) « Trigonométrie », complété par le manuel 6h (chapitre « Fonctions
 * trigonométriques », p. 66–101). Les équations, les inéquations et les extremums d'une sinusoïde n'y sont pas
 * (décision du professeur, 02/12/2026). Cartes 56genN : `entrainement/registry.ts` ; historique des chantiers :
 * `.claude/rules/content-history.md`, section C56.
 */
const PI = Math.PI

export const sectionsModeliser: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 10 — copie du point 8 de la 4h SANS la sous-partie « Résoudre une inéquation » (sous-titre, méthode,
  // exemple, atelier seuil-grande-roue-widget, carte 5gen55). Manuel : exploration 10, synthèse 10, exercices 17,
  // 18, 21, 22, 23.
  {
    id: 'modeliser',
    number: 10,
    title: 'Modéliser une fonction sinusoïdale en contexte',
    kicker: 'construire A, b, T (donc ω), puis φ à partir d\'une condition initiale',
    titreCourt: 'Modéliser en contexte',
    partie: 'Modéliser des phénomènes périodiques',
    essentiel: [
      'Toujours dans cet ordre : $A = \\dfrac{max - min}{2}$, $b = \\dfrac{max + min}{2}$, $\\omega = \\dfrac{2\\pi}{T}$, puis φ par la condition initiale.',
      "Si le départ n'est pas un extremum (un maximum ou un minimum), $\\sin\\varphi = m$ a deux candidats : $\\arcsin(m)$ et $\\pi - \\arcsin(m)$. " +
      "Le sens de variation au départ permet de choisir. " +
      "Vérifie le modèle sur une deuxième donnée.",
      "En physique, $|\\omega|$ s'appelle la vitesse angulaire et $\\varphi$ la phase à l'origine. " +
      "La fréquence $f = \\dfrac{1}{T}$ se mesure en hertz, et $\\omega = 2\\pi f$.",
    ],
    enTroisPhrases: [
      'On décrit un phénomène qui se répète par une fonction sinusoïdale.',
      'Dans l\'ordre : $A$, puis $b$, puis $\\omega = \\dfrac{2\\pi}{T}$, puis $\\varphi$ par la condition de départ.',
      'Vérifie toujours le modèle sur une deuxième donnée.',
    ],
    cartes: [
      { question: 'Grande roue : rayon 15 m, centre à 17 m, un tour en 8 min. A, b et ω ?', reponse: '$A = 15$, $b = 17$ et $\\omega = \\dfrac{2\\pi}{8} = \\dfrac{\\pi}{4}$.' },
      { question: 'Même roue, départ au point le plus bas : quel φ ?', reponse: '$15\\sin(\\varphi) + 17 = 2$, donc $\\sin(\\varphi) = -1$ et $\\varphi = -\\dfrac{\\pi}{2}$.' },
      { question: '$\\sin\\varphi = \\dfrac{1}{2}$ et la nacelle monte : $\\dfrac{\\pi}{6}$ ou $\\dfrac{5\\pi}{6}$ ?', reponse: '$\\dfrac{\\pi}{6}$ : la nacelle monte si $\\cos\\varphi > 0$, or $\\cos\\dfrac{5\\pi}{6} < 0$.' },
      {
        question: 'Une roue fait 40 tours par heure. Période, fréquence et vitesse angulaire ?',
        reponse: '$T = \\dfrac{3600}{40} = 90$ s, $f = \\dfrac{1}{90}$ Hz et $\\omega = \\dfrac{2\\pi}{90} = \\dfrac{\\pi}{45}$ rad/s.',
      },
    ],
    blocks: [
      { kind: 'video', title: 'Modéliser une situation périodique par une sinusoïde (grande roue)', youtubeId: 'fw20BqIfKCU' },
      {
        kind: 'para',
        text:
          "Une situation est périodique quand elle se répète à l'identique : grande roue, marée, température au fil des saisons… " +
          "Pour la décrire, tu construis un modèle : une fonction sinusoïdale qui colle aux données. " +
          "Tu le construis toujours dans le **même ordre**. " +
          "D'abord l'amplitude et le décalage vertical, à partir des valeurs extrêmes. " +
          "Ensuite la période, donc la pulsation. " +
          "Enfin le déphasage φ. " +
          "C'est le seul paramètre qui a besoin d'une **condition initiale** : la valeur connue au départ, donnée par l'énoncé.",
      },
      {
        kind: 'methode',
        label: 'Méthode — construire le modèle pas à pas',
        items: [
          '$A = \\dfrac{\\text{valeur max} - \\text{valeur min}}{2}$.',
          '$b = \\dfrac{\\text{valeur max} + \\text{valeur min}}{2}$.',
          '$T$ = durée d\'un cycle complet (donnée par l\'énoncé) ⟹ $\\omega = \\dfrac{2\\pi}{T}$.',
          "φ : place la condition initiale (une valeur connue à un instant connu) dans $A\\sin(\\omega t+\\varphi)+b$. " +
          "Résous en φ. " +
          "Parmi l'infinité de solutions, choisis la plus simple.",
          "Si la valeur de départ n'est **pas** un extremum, $\\sin\\varphi = m$ a **deux** solutions dans $]-\\pi\\,;\\pi]$ : $\\arcsin(m)$ et $\\pi - \\arcsin(m)$. " +
          "C'est le **sens de variation** au départ (monte ou descend ?) qui permet de choisir.",
        ],
      },
      {
        kind: 'rappel',
        label: 'Rappel — arcsin, l\'angle dont on connaît le sinus',
        items: [
          "Pour $-1 \\le m \\le 1$, $\\arcsin(m)$ est **l'angle de** $\\left[-\\dfrac{\\pi}{2}\\,;\\dfrac{\\pi}{2}\\right]$ **dont le sinus vaut** $m$. " +
          "C'est la touche $\\sin^{-1}$ de la calculatrice (en mode radian). " +
          "Par exemple, $\\arcsin\\left(\\dfrac{1}{2}\\right) = \\dfrac{\\pi}{6}$ et $\\arcsin(-1) = -\\dfrac{\\pi}{2}$. " +
          "L'autre angle de même sinus est $\\pi - \\arcsin(m)$.",
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — une grande roue',
        blocks: [
          {
            kind: 'para',
            text:
              "Une grande roue a un rayon de 15 m. " +
              "Le centre de la roue est à 17 m du sol. " +
              "Elle fait un tour complet en 8 minutes. " +
              "À l'instant $t=0$ (l'embarquement), une nacelle se trouve à son point le plus bas. " +
              "La nacelle est la cabine où montent les passagers.",
          },
          {
            kind: 'illustrationGroup',
            items: [
              {
                kind: 'circleDiagram',
                groundLine: true,
                markedPoint: { angle: -PI / 2, label: 't=0' },
                radiusLabel: 'r=15',
                caption: 'la nacelle part du point le plus bas (t=0)',
              },
            ],
          },
          {
            kind: 'para',
            text:
              'Amplitude et décalage vertical, à partir des positions extrêmes : hauteur ' +
              'maximale $= 17+15=32$ m, minimale $=17-15=2$ m $\\implies A=15,\\ b=17$.',
          },
          { kind: 'para', text: 'Pulsation, avec $T=8$ min : $\\omega = \\dfrac{2\\pi}{8} = \\dfrac{\\pi}{4}$.' },
          {
            kind: 'para',
            text:
              'Phase, condition initiale hauteur(0)=2 : $15\\sin(\\varphi)+17=2$ $\\implies ' +
              '\\sin(\\varphi)=-1$ $\\implies \\varphi = -\\dfrac{\\pi}{2}$ (solution la plus simple).',
          },
          {
            kind: 'para',
            text: 'Modèle complet : $hauteur(t) = 15\\sin(\\dfrac{\\pi}{4}t - \\dfrac{\\pi}{2}) + 17$ (t en minutes).',
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [{ fn: (t) => 15 * Math.sin((PI / 4) * t - PI / 2) + 17, tone: 'good' }],
              xMin: 0,
              xMax: 12,
              xTicks: [4, 8, 12],
              // Pas d'étiquette sur la droite y=2 : coïncide avec le point "t=0" juste en
              // dessous, qui affiche déjà cette valeur (hauteur=2) — chevauchement constaté.
              horizontalAsymptotes: [{ y: 2 }, { y: 32, label: 'max = 32' }],
              points: [
                { x: 0, y: 2, label: 't=0', tone: 'accent' },
                { x: 4, y: 32, label: '', tone: 'accent' },
              ],
              xAxisLabel: 't (min)',
              yAxisLabel: 'hauteur (m)',
              caption:
                'la nacelle part du point bas (t=0, hauteur=2) et atteint le point haut ' +
                '(hauteur=32) après un demi-tour, à t=4 min',
            },
          },
          {
            kind: 'para',
            text:
              "Vérification : $hauteur(4) = 15\\sin(\\pi - \\pi/2) + 17$ $= 15\\sin(\\pi/2)+17 = 32$ m. " +
              "C'est exactement le point le plus haut, atteint après un demi-tour (4 minutes) : c'est cohérent !",
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'maximum atteint à un instant t₀ ≠ 0',
        formula:
          "Dans une ville, la température moyenne de chaque mois varie entre $-2$ °C et $14$ °C. La période est de 12 mois. " +
          "Le maximum est atteint en juillet, à $t_0 = 7$ ($t$ en mois). " +
          "Détermine le modèle $f(t) = A\\sin(\\omega t + \\varphi) + b$.",
        steps: [
          { tag: 'A et b, à partir des extrêmes', text: '$A = \\dfrac{14 - (-2)}{2} = 8$ ; $b = \\dfrac{14 + (-2)}{2} = 6$' },
          { tag: 'pulsation, avec T = 12', text: '$\\omega = \\dfrac{2\\pi}{12} = \\dfrac{\\pi}{6}$' },
          {
            tag: 'maximum en t₀ = 7 : l\'argument vaut π⁄2 (−π⁄2 pour un minimum)',
            text: '$\\dfrac{\\pi}{6} \\cdot 7 + \\varphi = \\dfrac{\\pi}{2}$ $\\iff \\varphi = \\dfrac{\\pi}{2} - \\dfrac{7\\pi}{6} = -\\dfrac{2\\pi}{3}$, déjà dans $]-\\pi\\,;\\pi]$',
          },
          {
            tag: 'vérification — le minimum six mois plus tôt, en t = 1',
            text: '$f(1) = 8\\sin\\left(\\dfrac{\\pi}{6} - \\dfrac{2\\pi}{3}\\right) + 6$ $= 8\\sin\\left(-\\dfrac{\\pi}{2}\\right) + 6 = -2$ °C',
          },
        ],
        result: { tag: 'modèle', text: '$f(t) = 8\\sin\\left(\\dfrac{\\pi}{6}t - \\dfrac{2\\pi}{3}\\right) + 6$' },
      },
      {
        kind: 'exemple',
        badge: 'départ hors d\'un extremum — deux candidats pour φ',
        formula:
          'Même grande roue (rayon 15 m, centre à 17 m, un tour en 8 min). Cette fois, à ' +
          '$t = 0$, la nacelle est à $24{,}5$ m du sol et elle **monte**. Détermine le modèle.',
        steps: [
          { tag: 'A, b, ω inchangés', text: '$A = 15$, $b = 17$, $\\omega = \\dfrac{\\pi}{4}$' },
          { tag: 'condition initiale hauteur(0) = 24,5', text: '$15\\sin(\\varphi) + 17 = 24{,}5$ $\\iff \\sin(\\varphi) = \\dfrac{1}{2}$' },
          { tag: 'deux candidats dans ]−π ; π]', text: '$\\varphi_1 = \\arcsin\\left(\\dfrac{1}{2}\\right) = \\dfrac{\\pi}{6}$ ou $\\varphi_2 = \\pi - \\dfrac{\\pi}{6} = \\dfrac{5\\pi}{6}$' },
          {
            tag: 'le sens de variation tranche',
            text: 'au départ, $u = \\varphi$. La nacelle monte si le point du cercle monte, donc si $\\cos\\varphi > 0$. Or $\\cos\\dfrac{\\pi}{6} > 0$ et $\\cos\\dfrac{5\\pi}{6} < 0$ : on garde $\\varphi = \\dfrac{\\pi}{6}$',
          },
          { tag: 'vérification — le maximum doit arriver bientôt', text: '$hauteur\\left(\\dfrac{4}{3}\\right)$ $= 15\\sin\\left(\\dfrac{\\pi}{3} + \\dfrac{\\pi}{6}\\right) + 17$ $= 15 + 17 = 32$ m : le point haut, atteint après 1 min 20 s' },
        ],
        result: { tag: 'modèle', text: '$hauteur(t) = 15\\sin\\left(\\dfrac{\\pi}{4}t + \\dfrac{\\pi}{6}\\right) + 17$ (avec $\\varphi = \\dfrac{5\\pi}{6}$, la nacelle descendrait)' },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (t) => 15 * Math.sin((PI / 4) * t + PI / 6) + 17, tone: 'good' },
            { fn: (t) => 15 * Math.sin((PI / 4) * t + (5 * PI) / 6) + 17, tone: 'faint' },
          ],
          xMin: 0,
          xMax: 8,
          xTicks: [2, 4, 6, 8],
          yTicks: [2, 17, 32],
          fixedYRange: { min: 0, max: 40 },
          points: [
            { x: 0, y: 24.5, label: '', tone: 'accent' },
            { x: 4 / 3, y: 32, label: 'max', tone: 'good', labelPos: 'right' },
          ],
          xAxisLabel: 't (min)',
          yAxisLabel: 'hauteur (m)',
          caption:
            "les deux candidats passent par 24,5 m à $t = 0$ (point orange). " +
            "En vert, $\\varphi = \\dfrac{\\pi}{6}$ : la nacelle monte, on le garde. " +
            "En gris, $\\varphi = \\dfrac{5\\pi}{6}$ : elle descendrait, on le rejette.",
        },
      },
      {
        kind: 'attention',
        label: 'Attention — φ n\'est pas unique',
        text:
          "L'équation $\\sin(\\varphi) = -1$ a une infinité de solutions ($\\varphi = -\\pi/2 + 2k\\pi$). " +
          "Par convention, on choisit la plus simple : en général celle qui appartient à $]-\\pi\\,;\\,\\pi]$. " +
          "Mais n'importe quelle autre valeur de cette famille donnerait exactement la même fonction. " +
          "En effet, le sinus a pour période 2π. " +
          "Attention : ce « $+2k\\pi$ » n'est pas le seul piège. " +
          "Hors d'un extremum, $\\sin\\varphi = m$ a deux solutions **vraiment différentes** dans $]-\\pi\\,;\\pi]$ (exemple ci-dessus). " +
          "Elles donnent deux fonctions différentes, et seul le sens de variation permet de choisir.",
      },
      {
        kind: 'astuce',
        text:
          "Une fois ton modèle construit, vérifie-le toujours sur **une deuxième donnée** de l'énoncé. " +
          "Ici, c'est le point haut à t=4, un demi-tour plus tard, comme dans l'exemple ci-dessus. " +
          "Une erreur de signe sur φ se voit tout de suite. La vérification donne alors un minimum au lieu d'un maximum, ou l'inverse.",
      },
      { kind: 'subheading', text: 'Deux points de la courbe : un système en ω et φ' },
      {
        kind: 'para',
        text:
          "Parfois, l'énoncé ne donne ni la période ni un extremum. " +
          "Il donne plutôt **deux points** $(t_1\\,;f_1)$ et $(t_2\\,;f_2)$ de la courbe, avec A et b connus. " +
          "Chaque point donne une équation en ω et φ : il suffit de résoudre ce système. " +
          "Un système, ce sont deux équations à résoudre en même temps.",
      },
      {
        kind: 'methode',
        label: 'Méthode — modèle à partir de deux points (A et b connus)',
        items: [
          'Pour chaque point, isole le sinus : $\\sin(\\omega t_i + \\varphi) = \\dfrac{f_i - b}{A}$.',
          "Les deux points sont parfois sur une même montée de la courbe (argument entre $-\\dfrac{\\pi}{2}$ et $\\dfrac{\\pi}{2}$). " +
          "Alors l'argument est exactement l'arcsin : $\\omega t_i + \\varphi = \\alpha_i$ avec $\\alpha_i = \\arcsin\\left(\\dfrac{f_i - b}{A}\\right)$. " +
          "Tu obtiens deux équations du premier degré en ω et φ.",
          'Soustrais-les côté par côté : φ disparaît et $\\omega = \\dfrac{\\alpha_2 - \\alpha_1}{t_2 - t_1}$. ' +
            'Remplace ensuite ω dans l\'une des deux : $\\varphi = \\alpha_1 - \\omega t_1$.',
          'Vérifie le modèle au second point.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'deux points de la courbe — un système en ω et φ',
        formula:
          'La température (en °C) dans une serre suit un modèle $f(t) = 4\\sin(\\omega t + \\varphi) + 10$, ' +
          'avec $t$ en heures et $\\omega > 0$. À $t = 1$, il fait 10 °C ; à $t = 3$, il fait 12 °C. ' +
          'Ces deux points sont sur une même montée de la courbe. En chacun d\'eux, l\'argument ' +
          '$\\omega t + \\varphi$ est compris entre $-\\dfrac{\\pi}{2}$ et $\\dfrac{\\pi}{2}$. Détermine ω et φ.',
        steps: [
          {
            tag: 'premier point — isoler le sinus, puis arcsin',
            text: '$4\\sin(\\omega + \\varphi) + 10 = 10$ $\\iff \\sin(\\omega + \\varphi) = 0$ $\\implies \\omega + \\varphi = \\arcsin(0) = 0$',
          },
          {
            tag: 'second point',
            text: '$4\\sin(3\\omega + \\varphi) + 10 = 12$ $\\iff \\sin(3\\omega + \\varphi) = \\dfrac{1}{2}$ $\\implies 3\\omega + \\varphi = \\arcsin\\left(\\dfrac{1}{2}\\right) = \\dfrac{\\pi}{6}$',
          },
          {
            tag: 'soustraire les deux équations : φ disparaît',
            text: '$(3\\omega + \\varphi) - (\\omega + \\varphi) = \\dfrac{\\pi}{6} - 0$ $\\iff 2\\omega = \\dfrac{\\pi}{6}$ $\\iff \\omega = \\dfrac{\\pi}{12}$',
          },
          { tag: 'remplacer ω dans la première équation', text: '$\\dfrac{\\pi}{12} + \\varphi = 0 \\iff \\varphi = -\\dfrac{\\pi}{12}$' },
          {
            tag: 'vérification au second point',
            text: '$f(3) = 4\\sin\\left(\\dfrac{3\\pi}{12} - \\dfrac{\\pi}{12}\\right) + 10$ $= 4\\sin\\left(\\dfrac{\\pi}{6}\\right) + 10 = 12$ °C',
          },
        ],
        result: {
          tag: 'modèle — période T = 2π⁄ω = 24 h',
          text: '$f(t) = 4\\sin\\left(\\dfrac{\\pi}{12}t - \\dfrac{\\pi}{12}\\right) + 10$',
        },
        // f(1) = 10 (argument 0), f(3) = 4 sin(π/6) + 10 = 12, maximum 14 en t = 7 (argument π/2),
        // retour à 10 en t = 13, minimum 6 en t = 19.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 4 * Math.sin((PI / 12) * t - PI / 12) + 10, tone: 'accent' }],
          xMin: 0,
          xMax: 25,
          xTicks: [1, 3, 7, 13, 19],
          yTicks: [6, 10, 12, 14],
          fixedYRange: { min: 4, max: 16 },
          horizontalAsymptotes: [{ y: 10 }],
          points: [
            { x: 1, y: 10, label: 'P₁', tone: 'good', labelPos: 'below' },
            { x: 3, y: 12, label: 'P₂', tone: 'good', labelPos: 'right' },
            { x: 7, y: 14, label: 'max', tone: 'accent', labelPos: 'above' },
          ],
          xAxisLabel: 't (h)',
          yAxisLabel: 'f(t) (°C)',
          caption:
            'les deux points connus $P_1(1\\,;10)$ et $P_2(3\\,;12)$ sont sur la même montée de la courbe. ' +
            'Leurs arguments, 0 et $\\dfrac{\\pi}{6}$, sont bien entre $-\\dfrac{\\pi}{2}$ et $\\dfrac{\\pi}{2}$. ' +
            'Le modèle trouvé atteint son maximum en $t = 7$ et a une période de 24 h',
        },
      },
      {
        kind: 'attention',
        label: 'Attention — arcsin ne donne qu\'un seul angle',
        text:
          "L'arcsin renvoie toujours un angle de $\\left[-\\dfrac{\\pi}{2}\\,;\\dfrac{\\pi}{2}\\right]$. " +
          "Écrire $\\omega t_i + \\varphi = \\arcsin(\\ldots)$ n'est donc juste que si l'argument est dans cet intervalle. " +
          "D'où la condition « une même montée ». " +
          "Sur une descente, l'argument serait $\\pi - \\alpha_i$, comme pour les deux candidats de φ plus haut.",
      },
      // Rédaction R3 (02/12/2026) — synthèse 10 (p. 87–88), exploration 10 (p. 75–76), exercices 17 et 21 (p. 99–100).
      // Nombres recalculés : `scratchpad/c56-trigo/r3/calculs-r3.py`.
      { kind: 'subheading', text: 'Vitesse angulaire, fréquence et phase à l\'origine' },
      {
        kind: 'para',
        text:
          "Les fonctions sinusoïdales servent beaucoup en physique. " +
          "Elles décrivent le **mouvement circulaire uniforme** : un point tourne sur un cercle, toujours à la même vitesse. " +
          "C'est le cas d'une nacelle de grande roue. " +
          "Elles décrivent aussi un pendule, un poids qui se balance au bout d'un fil. " +
          "On parle alors de **mouvement harmonique**. " +
          "Elles décrivent enfin un signal électrique alternatif (point [[#ondes-marees]]). " +
          "Le temps $t$ est alors le plus souvent mesuré en secondes. " +
          "Les paramètres de $f(t) = A\\sin(\\omega t + \\varphi) + b$ reçoivent des noms de physique.",
      },
      {
        kind: 'definition',
        label: 'Définitions — le vocabulaire de la physique',
        items: [
          "**Vitesse angulaire** (ou pulsation) : $|\\omega|$. " +
          "C'est l'angle parcouru en une seconde, en radians par seconde (rad/s) ou en degrés par seconde (°/s).",
          "**Période** : $T = \\dfrac{2\\pi}{|\\omega|}$. C'est la durée d'un tour complet, en secondes.",
          "**Fréquence** : $f = \\dfrac{1}{T}$. C'est le nombre de tours (ou de cycles) faits en une seconde. " +
          "Elle se mesure en **hertz** (Hz) : 1 Hz, c'est un cycle par seconde.",
          "Ces trois nombres sont liés : $\\omega = 2\\pi f = \\dfrac{2\\pi}{T}$.",
          "**Phase à l'origine** : c'est le nom que les physiciens donnent au déphasage $\\varphi$. " +
          "Pour une roue, c'est l'angle de départ du point, en radians.",
          "Le décalage horizontal $\\Phi = -\\dfrac{\\varphi}{\\omega}$ (point [[#parametres]]) se mesure alors en secondes.",
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — un mot, deux sens',
        text:
          "Dans ce cours, le déphasage est $\\varphi$ : un angle, en radians. " +
          "Certains livres de physique appellent aussi « déphasage » le décalage horizontal $\\Phi$ : une durée, en secondes. " +
          "Regarde l'unité. Des radians, c'est $\\varphi$. Des secondes, c'est $\\Phi$.",
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la grande roue du forain',
        blocks: [
          {
            kind: 'para',
            text:
              "Un forain donne les mesures de sa grande roue. " +
              "Elle a 30 m de diamètre et son point le plus haut est à 32,5 m du sol. " +
              "Elle porte 20 nacelles et fait 40 tours à l'heure. " +
              "On suit un point $P$ de la roue. " +
              "Au départ ($t = 0$), le rayon vers $P$ fait un angle de 30° au-dessus de l'horizontale.",
          },
          {
            kind: 'illustrationGroup',
            items: [
              {
                kind: 'circleDiagram',
                groundLine: true,
                startAngle: 0,
                sectorAngle: PI / 6,
                highlight: 'arc',
                // « r=15 » au bout du rayon horizontal, hors du cercle (sans espaces : « r = 15 » sortait du cadre à droite) ;
                // posé le long d'un secteur à `startAngle: 0`, il était barré par le rayon. P reste à 30° à droite : la roue
                // tourne dans le sens trigonométrique.
                pointALabel: 'r=15',
                markedPoint: { angle: PI / 6, label: 'P : 30° (t = 0)' },
                caption: 'au départ, le rayon vers P fait 30° au-dessus de l\'horizontale ; le centre est à 17,5 m du sol',
              },
            ],
          },
          {
            kind: 'para',
            text:
              "**Vitesse angulaire.** Un tour vaut 360°. " +
              "En une heure (3600 s), la roue tourne donc de $40 \\cdot 360^\\circ = 14\\,400^\\circ$. " +
              "En une seconde, elle tourne de $\\dfrac{14\\,400}{3600} = 4^\\circ$. " +
              "En radians : $4 \\cdot \\dfrac{\\pi}{180} = \\dfrac{\\pi}{45} \\approx 0{,}0698$ rad/s.",
          },
          {
            kind: 'para',
            text:
              "**Période et fréquence.** Un tour dure $T = \\dfrac{3600}{40} = 90$ s. " +
              "On vérifie avec la formule : $T = \\dfrac{2\\pi}{\\pi/45} = 90$ s. " +
              "En une seconde, la roue fait $\\dfrac{1}{90}$ de tour : sa fréquence vaut $f = \\dfrac{1}{90}$ Hz.",
          },
          {
            kind: 'para',
            text:
              "**L'angle au fil du temps.** Le point part de 30°, et l'angle grandit de 4° chaque seconde. " +
              "Après $t$ secondes, l'angle vaut donc $30 + 4t$ degrés. " +
              "Le centre de la roue est à $32{,}5 - 15 = 17{,}5$ m du sol. " +
              "Au-dessus du centre, $P$ est à la hauteur $15\\sin(\\text{angle})$ : c'est le cercle trigonométrique, agrandi 15 fois.",
          },
          {
            kind: 'featureTable',
            headers: ['t (s)', 'angle', 'hauteur de P (m)'],
            rows: [
              ['0', '30°', '$17{,}5 + 15\\sin(30^\\circ) = 25$'],
              ['4', '46°', '$17{,}5 + 15\\sin(46^\\circ) \\approx 28{,}29$'],
              ['15', '90°', '$17{,}5 + 15 = 32{,}5$ (en haut)'],
              ['30', '150°', '$17{,}5 + 15\\sin(150^\\circ) = 25$'],
              ['60', '270°', '$17{,}5 - 15 = 2{,}5$ (en bas)'],
              ['90', '390°', '$25$ (un tour plus tard)'],
            ],
          },
          {
            kind: 'para',
            text:
              "**Le modèle.** On écrit l'angle en radians : $30^\\circ = \\dfrac{\\pi}{6}$ et 4° par seconde $= \\dfrac{\\pi}{45}$ rad/s. " +
              "La hauteur de $P$ est donc $f(t) = 15\\sin\\left(\\dfrac{\\pi}{45}t + \\dfrac{\\pi}{6}\\right) + 17{,}5$, avec $t$ en secondes.",
          },
          {
            kind: 'list',
            items: [
              'Amplitude : $A = 15$ m, le rayon de la roue.',
              'Vitesse angulaire : $\\omega = \\dfrac{\\pi}{45}$ rad/s.',
              'Phase à l\'origine : $\\varphi = \\dfrac{\\pi}{6}$, l\'angle de départ.',
              'Décalage vertical : $b = 17{,}5$ m, la hauteur du centre.',
              'Décalage horizontal : $\\Phi = -\\dfrac{\\varphi}{\\omega} = -\\dfrac{\\pi/6}{\\pi/45} = -7{,}5$ s.',
            ],
          },
          {
            kind: 'para',
            text:
              "Le décalage horizontal est négatif. " +
              "Le point était à la hauteur du centre, en montant, 7,5 secondes avant le départ.",
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              // f(0) = 25, f(15) = 32,5 (haut), f(60) = 2,5 (bas), f(90) = 25 ; f(−7,5) = 17,5 en montant.
              curves: [{ fn: (t) => 15 * Math.sin((PI / 45) * t + PI / 6) + 17.5, tone: 'accent' }],
              xMin: 0,
              xMax: 100,
              xTicks: [15, 30, 60, 90],
              yTicks: [2.5, 17.5, 25, 32.5],
              yTickLabels: { [2.5]: '2,5', [17.5]: '17,5', [25]: '25', [32.5]: '32,5' },
              fixedYRange: { min: 0, max: 42 },
              horizontalAsymptotes: [{ y: 17.5 }],
              points: [
                { x: 0, y: 25, label: 'départ', tone: 'accent', labelPos: 'right' },
                { x: 15, y: 32.5, label: 'haut', tone: 'accent', labelPos: 'above' },
                { x: 60, y: 2.5, label: 'bas', tone: 'accent', labelPos: 'above' },
              ],
              xAxisLabel: 't (s)',
              yAxisLabel: 'hauteur (m)',
              caption:
                "la hauteur de $P$ part de 25 m, atteint 32,5 m à $t = 15$ s et 2,5 m à $t = 60$ s. " +
                "Un tour dure 90 s. " +
                "La courbe passait par la ligne moyenne (17,5 m), en montant, 7,5 s avant le départ : $\\Phi = -7{,}5$ s.",
            },
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'position de départ non donnée — on la choisit',
        formula:
          "Une grande roue a un diamètre de 50 m. " +
          "Son point le plus haut est à 55 m du sol. " +
          "Elle fait un tour en 120 secondes. " +
          "Écris une fonction qui décrit le mouvement d'un point de cette roue.",
        steps: [
          { tag: 'amplitude et décalage vertical', text: '$A = \\dfrac{50}{2} = 25$ m (le rayon) et $b = 55 - 25 = 30$ m (la hauteur du centre)' },
          { tag: 'vitesse angulaire, avec T = 120 s', text: '$\\omega = \\dfrac{2\\pi}{120} = \\dfrac{\\pi}{60}$ rad/s' },
          {
            tag: 'l\'énoncé ne dit pas où part le point : on choisit',
            text:
              "On choisit un départ au point le plus bas, à l'embarquement. " +
              "La hauteur de départ vaut $30 - 25 = 5$ m. " +
              "Donc $25\\sin(\\varphi) + 30 = 5$, $\\sin(\\varphi) = -1$ et $\\varphi = -\\dfrac{\\pi}{2}$.",
          },
          { tag: 'vérification — en haut après un demi-tour', text: '$h(60) = 25\\sin\\left(\\pi - \\dfrac{\\pi}{2}\\right) + 30$ $= 25 + 30 = 55$ m' },
        ],
        result: {
          tag: 'un modèle (départ en bas)',
          text:
            "$h(t) = 25\\sin\\left(\\dfrac{\\pi}{60}t - \\dfrac{\\pi}{2}\\right) + 30$, avec $t$ en secondes. " +
            "Avec un autre départ, seul $\\varphi$ change : écris toujours le départ que tu as choisi.",
        },
      },
      {
        kind: 'exemple',
        badge: 'un modèle écrit avec un cosinus',
        formula:
          "Une grande roue tourne à vitesse constante. " +
          "Un point de la roue part du bas. " +
          "Sa hauteur (en m) est $h(t) = 13 - 12\\cos\\left(\\dfrac{\\pi t}{40}\\right)$, avec $t$ en secondes. " +
          "Lis les caractéristiques du mouvement. " +
          "Écris ensuite $h$ sous la forme $A\\sin(\\omega t + \\varphi) + b$.",
        steps: [
          { tag: 'départ', text: '$h(0) = 13 - 12\\cos(0) = 13 - 12 = 1$ m : le point part bien du bas' },
          { tag: 'tour complet', text: '$\\omega = \\dfrac{\\pi}{40}$, donc $T = \\dfrac{2\\pi}{\\pi/40} = 80$ s : un tour dure 80 secondes' },
          { tag: 'en haut après un demi-tour', text: '$h(40) = 13 - 12\\cos(\\pi)$ $= 13 + 12 = 25$ m : le point est en haut au bout de 40 s' },
          {
            tag: 'passer du cosinus au sinus',
            text:
              "Le sinus est impair, et $\\sin\\left(\\dfrac{\\pi}{2} - u\\right) = \\cos(u)$. " +
              "Donc $\\sin\\left(u - \\dfrac{\\pi}{2}\\right) = -\\sin\\left(\\dfrac{\\pi}{2} - u\\right)$ $= -\\cos(u)$.",
          },
          {
            tag: 'caractéristiques',
            text: '$A = 12$ m, $T = 80$ s, $b = 13$ m, déphasage $\\varphi = -\\dfrac{\\pi}{2}$ (décalage horizontal $\\Phi = 20$ s)',
          },
        ],
        result: { tag: 'forme demandée', text: '$h(t) = 12\\sin\\left(\\dfrac{\\pi}{40}t - \\dfrac{\\pi}{2}\\right) + 13$' },
        // h(0) = 1, h(20) = 13, h(40) = 25, h(60) = 13, h(80) = 1.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 13 - 12 * Math.cos((PI * t) / 40), tone: 'good' }],
          xMin: 0,
          xMax: 100,
          xTicks: [20, 40, 60, 80],
          yTicks: [1, 13, 25],
          fixedYRange: { min: 0, max: 30 },
          horizontalAsymptotes: [{ y: 13 }],
          points: [
            { x: 0, y: 1, label: '', tone: 'accent' },
            { x: 40, y: 25, label: 'haut', tone: 'accent', labelPos: 'above' },
            { x: 80, y: 1, label: '', tone: 'accent' },
          ],
          xAxisLabel: 't (s)',
          yAxisLabel: 'h(t) (m)',
          caption:
            "le point part du bas (1 m) et il est en haut à $t = 40$ s (25 m). " +
            "Il revient en bas à $t = 80$ s. " +
            "La ligne moyenne est à 13 m, la hauteur du centre.",
        },
      },
      {
        kind: 'entrainement',
        title: 'Choisir φ quand le départ n\'est pas un extremum',
        generatorId: '56gen38',
        description: [
          "Grande roue, roue à aubes, pédalier, marée, ressort ou lac : la grandeur ne part pas d'un extremum. " +
          "Calcule A, b et ω, puis isole sin φ. " +
          "Trouve les deux candidats arcsin m et π − arcsin m. " +
          "Garde celui que le sens de variation impose : monte ou descend ? " +
          "Pour la roue foraine, l'angle de départ est en degrés et la vitesse en tours par heure. " +
          "Vérifie enfin le modèle par l'instant du premier maximum.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 38. Choisir φ quand le départ n\'est pas un extremum »',
      },
      {
        kind: 'application',
        titre: "Modéliser la durée du jour au fil de l'année",
        illustrations: [
          {
            kind: 'curvePlot',
            // Même modèle que l'atelier « durée du jour » juste en dessous (j = numéro du jour
            // dans l'année, origine à l'équinoxe j = 80) : maximum en j = 80 + 365,24/4 ≈ 171,3,
            // minimum en j = 80 + 3 × 365,24/4 ≈ 353,9, équinoxe d'automne en j ≈ 262,6.
            curves: [{ fn: (j) => 12 + 4.5 * Math.sin((2 * Math.PI * (j - 80)) / 365.24), tone: 'accent' }],
            xMin: 0,
            xMax: 365,
            xTicks: [80, 171.31, 262.62, 353.93],
            xTickLabels: { [80]: '80', [171.31]: '171', [262.62]: '263', [353.93]: '354' },
            yTicks: [7.5, 12, 16.5],
            yTickLabels: { [7.5]: '7,5', [12]: '12', [16.5]: '16,5' },
            fixedYRange: { min: 4, max: 18 },
            horizontalAsymptotes: [{ y: 12 }],
            points: [
              { x: 80, y: 12, label: '', tone: 'accent' },
              { x: 171.31, y: 16.5, label: 'max : 16,5 h', tone: 'good', labelPos: 'above' },
              { x: 353.93, y: 7.5, label: 'min : 7,5 h', tone: 'bad', labelPos: 'left' },
            ],
            xAxisLabel: "jour de l'année (j)",
            yAxisLabel: 'durée du jour (h)',
            caption:
              "Un modèle réaliste pour la Belgique, le même que dans l'atelier ci-dessous, avec A = 4,5 : $d(j) = 12 + 4{,}5\\sin\\left(\\dfrac{2\\pi(j-80)}{365{,}24}\\right)$. " +
              "Ici, j est le numéro du jour dans l'année (j = 1 le 1er janvier). " +
              "L'amplitude est de 4,5 h autour d'une moyenne de 12 h. " +
              "Le décalage horizontal Φ = 80 place le jour moyen (12 h, en montant) au 80e jour. " +
              "C'est l'équinoxe de printemps, où le jour et la nuit durent autant. " +
              "Le maximum arrive un quart de période plus tard (j ≈ 171, solstice d'été, le jour le plus long). " +
              "Le minimum arrive trois quarts de période plus tard (j ≈ 354, solstice d'hiver, le jour le plus court).",
          },
        ],
        text:
          "La durée du jour est le temps entre le lever et le coucher du soleil. Elle varie de façon périodique au fil de l'année. " +
          "Elle est minimale au solstice d'hiver et maximale au solstice d'été. " +
          "Sa période est d'environ 365,24 jours (une année). " +
          "C'est un exemple parfait de fonction sinusoïdale en contexte, construite selon la méthode de ce point. " +
          "Le décalage vertical b vaut à peu près 12 heures **à toutes les latitudes**. " +
          "La latitude dit à quelle distance de l'équateur on se trouve, vers le nord ou vers le sud. " +
          "Sur l'année, le jour dure en moyenne autant que la nuit. " +
          "C'est l'**amplitude** qui dépend de la latitude. " +
          "Elle est presque nulle à l'équateur : le jour y dure environ 12 h toute l'année. " +
          "Elle vaut environ 4,5 h en Belgique, et grandit encore en s'approchant des pôles. " +
          "Le déphasage, enfin, se cale sur l'équinoxe de printemps (le 21 mars, 80e jour de l'année). " +
          "Ce jour-là, le jour dure 12 h et s'allonge. " +
          "Les météorologues et les agriculteurs utilisent ce type de modèle. " +
          "Ils prévoient ainsi les heures d'ensoleillement plusieurs mois à l'avance.",
        domaines: ['Astronomie', 'Climat'],
      },
      {
        kind: 'atelier',
        tag: 'duree-jour-latitude-widget',
        label: 'Manipule toi-même : la durée du jour selon la latitude',
        caption:
          "Fais varier la latitude. " +
          "La durée du jour au fil de l'année est calculée avec une formule d'astronome : $\\cos H_0 = -\\tan(\\text{latitude})\\cdot\\tan(\\delta)$. " +
          "Ici, $\\delta$ dit de combien le soleil est au nord ou au sud de l'équateur ce jour-là, et le jour dure $\\dfrac{2H_0}{15^\\circ}$ heures. " +
          "Cette durée est comparée à un modèle de la même forme que ci-dessus : $12 + A\\sin\\left(\\dfrac{2\\pi(j - 80)}{365{,}24}\\right)$. " +
          "Le nombre $j$ est le numéro du jour dans l'année, et $A$ est calculé pour la latitude choisie. " +
          "Partout, $b \\approx 12$ h. " +
          "C'est l'amplitude $A$ qui grandit avec la latitude, jusqu'au jour et à la nuit polaires au-delà de 66,5°.",
      },
      {
        kind: 'atelier',
        tag: 'modele-sinusoidal-widget',
        label: 'Manipule toi-même — construis le modèle pas à pas',
        caption:
          "Règle le rayon, la hauteur du centre et la période. Règle ensuite la hauteur de départ h₀ et le sens de la nacelle. " +
          "$\\varphi$ n'est jamais réglé directement. " +
          "$\\sin\\varphi = \\dfrac{h_0 - b}{A}$ donne deux candidats, $\\varphi_1 = \\arcsin m$ et $\\varphi_2 = \\pi - \\arcsin m$. " +
          "C'est le sens (montée ou descente) qui permet de choisir. " +
          "Le réglage de départ reproduit l'exemple de la grande roue.",
      },
      // Rédaction R3 (02/12/2026) — exercices 22, 18 et 23 (p. 99–101) : on calcule des VALEURS du modèle, jamais
      // « à quel instant… » (équations hors chapitre).
      { kind: 'subheading', text: 'Températures et durée du jour : un modèle à partir de quelques données' },
      {
        kind: 'para',
        text:
          "Un modèle sinusoïdal décrit aussi la température au cours d'une journée. " +
          "On mesure $t$ en heures, avec $t = 0$ à minuit. " +
          "La période vaut 24 h, donc $\\omega = \\dfrac{2\\pi}{24} = \\dfrac{\\pi}{12}$.",
      },
      {
        kind: 'exemple',
        badge: 'température sur une journée — le sens de variation choisit',
        formula:
          "Un jour, la température varie entre 10 °C et 30 °C. " +
          "Elle baisse à partir de minuit. " +
          "Elle atteint la température moyenne pour la première fois à 9 h. " +
          "Quelle est la température à midi ?",
        steps: [
          { tag: 'A, b et ω', text: '$A = \\dfrac{30 - 10}{2} = 10$ ; $b = \\dfrac{30 + 10}{2} = 20$ ; $\\omega = \\dfrac{\\pi}{12}$' },
          {
            tag: 'à 9 h, la température monte ou descend ?',
            text:
              "Si elle descendait à 9 h, son maximum serait 6 h plus tôt, à 3 h. " +
              "Elle monterait donc à minuit. Or l'énoncé dit qu'elle baisse. " +
              "Elle monte donc à 9 h, et l'argument y vaut 0.",
          },
          { tag: 'φ', text: '$\\dfrac{\\pi}{12} \\cdot 9 + \\varphi = 0 \\iff \\varphi = -\\dfrac{3\\pi}{4}$' },
          {
            tag: 'vérification — le minimum 6 h avant 9 h, à 3 h',
            text: '$f(3) = 10\\sin\\left(\\dfrac{\\pi}{4} - \\dfrac{3\\pi}{4}\\right) + 20$ $= 10\\sin\\left(-\\dfrac{\\pi}{2}\\right) + 20 = 10$ °C',
          },
          {
            tag: 'à midi',
            text: '$f(12) = 10\\sin\\left(\\pi - \\dfrac{3\\pi}{4}\\right) + 20$ $= 10\\sin\\left(\\dfrac{\\pi}{4}\\right) + 20$ $= 20 + 5\\sqrt{2} \\approx 27{,}07$ °C',
          },
        ],
        result: {
          tag: 'modèle et réponse',
          text: "$f(t) = 10\\sin\\left(\\dfrac{\\pi}{12}t - \\dfrac{3\\pi}{4}\\right) + 20$. À midi, il fait environ 27,07 °C.",
        },
        // f(0) ≈ 12,93 (en baisse), f(3) = 10 (min), f(9) = 20, f(12) ≈ 27,07, f(15) = 30 (max).
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 10 * Math.sin((PI / 12) * t - (3 * PI) / 4) + 20, tone: 'good' }],
          xMin: 0,
          xMax: 24,
          xTicks: [3, 9, 12, 15, 21, 24],
          yTicks: [10, 20, 30],
          fixedYRange: { min: 0, max: 36 },
          horizontalAsymptotes: [{ y: 20 }],
          points: [
            { x: 3, y: 10, label: 'min', tone: 'bad', labelPos: 'below' },
            { x: 9, y: 20, label: '', tone: 'accent' },
            { x: 12, y: 20 + 5 * Math.SQRT2, label: '', tone: 'accent' },
            { x: 15, y: 30, label: 'max', tone: 'good', labelPos: 'above' },
          ],
          xAxisLabel: 't (h)',
          yAxisLabel: 'f(t) (°C)',
          caption:
            "la température baisse de minuit jusqu'à 3 h (10 °C), puis remonte. " +
            "Elle passe par la moyenne (20 °C) à 9 h, en montant. " +
            "À midi, elle vaut environ 27 °C.",
        },
      },
      {
        kind: 'para',
        text:
          "La même méthode marche pour d'autres journées. " +
          "Exemple : la température varie entre −10 °C et 10 °C, avec un minimum à 3 h. " +
          "On trouve $f(t) = 10\\sin\\left(\\dfrac{\\pi}{12}t - \\dfrac{3\\pi}{4}\\right)$. " +
          "À minuit, il fait donc $f(0) = -5\\sqrt{2} \\approx -7{,}07$ °C. " +
          "Autre exemple : la température varie entre 1 °C et 16 °C. " +
          "Elle passe par la moyenne à 10 h et à 22 h, et son maximum arrive l'après-midi. " +
          "À 10 h, la température monte. " +
          "On trouve $f(t) = 7{,}5\\sin\\left(\\dfrac{\\pi}{12}t - \\dfrac{5\\pi}{6}\\right) + 8{,}5$, et $f(6) \\approx 2{,}00$ °C.",
      },
      {
        kind: 'exemple',
        badge: 'le jour le plus long à Juneau (Alaska)',
        formula:
          "En 2015, à Juneau (Alaska), le jour le plus long est le 20 juin, le 171e jour de l'année. " +
          "Ce jour-là, 18 h 16 min 50 s séparent le lever du coucher du soleil. " +
          "Une demi-année plus tard, le jour le plus court dure 6 h 22 min 50 s. " +
          "L'année 2015 a 365 jours. " +
          "Modélise la durée du jour $d$ (en heures) en fonction du numéro $j$ du jour.",
        steps: [
          {
            tag: 'amplitude',
            text:
              "La différence vaut 18 h 16 min 50 s − 6 h 22 min 50 s = 11 h 54 min. " +
              "Donc $A$ = 5 h 57 min $= 5{,}95$ h.",
          },
          {
            tag: 'décalage vertical : la durée moyenne',
            text:
              "La somme des deux durées vaut 24 h 39 min 40 s. " +
              "Sa moitié vaut 12 h 19 min 50 s, donc $b \\approx 12{,}33$ h.",
          },
          { tag: 'vitesse angulaire, avec T = 365 jours', text: '$\\omega = \\dfrac{2\\pi}{365}$' },
          {
            tag: 'φ par le maximum au jour 171',
            text: '$\\dfrac{2\\pi}{365} \\cdot 171 + \\varphi = \\dfrac{\\pi}{2}$, donc $\\varphi = \\dfrac{\\pi}{2} - \\dfrac{342\\pi}{365} \\approx -1{,}373$',
          },
          {
            tag: 'vérification — le jour le plus court, une demi-année plus tard',
            text:
              "Au jour $171 + 182{,}5 = 353{,}5$, l'argument vaut $\\dfrac{\\pi}{2} + \\pi = \\dfrac{3\\pi}{2}$. " +
              "Donc $d(353{,}5) = 12{,}33 - 5{,}95 = 6{,}38$ h, environ 6 h 23 min.",
          },
          {
            tag: 'décalage horizontal',
            text:
              "$\\Phi = -\\dfrac{\\varphi}{\\omega} \\approx 79{,}75$ : le jour de durée moyenne arrive vers le 80e jour. " +
              "C'est l'équinoxe de printemps, comme dans l'application plus haut.",
          },
        ],
        result: { tag: 'modèle', text: '$d(j) \\approx$ $5{,}95\\sin\\left(\\dfrac{2\\pi}{365}j - 1{,}373\\right) + 12{,}33$' },
        // d(171) ≈ 18,28 h (max), d(353,5) ≈ 6,38 h (min), Φ = 171 − 365/4 = 79,75.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (j) => 5.95 * Math.sin((2 * PI * j) / 365 + (PI / 2 - (342 * PI) / 365)) + 12.33, tone: 'accent' }],
          xMin: 0,
          xMax: 365,
          xTicks: [171, 353.5],
          xTickLabels: { [171]: '171', [353.5]: '353,5' },
          yTicks: [6.38, 12.33, 18.28],
          yTickLabels: { [6.38]: '6,38', [12.33]: '12,33', [18.28]: '18,28' },
          fixedYRange: { min: 0, max: 22 },
          horizontalAsymptotes: [{ y: 12.33 }],
          points: [
            { x: 171, y: 18.28, label: '20 juin', tone: 'good', labelPos: 'above' },
            { x: 353.5, y: 6.38, label: 'jour le plus court', tone: 'bad', labelPos: 'left' },
          ],
          xAxisLabel: 'j (jour)',
          yAxisLabel: 'd(j) (h)',
          caption:
            "à Juneau, le jour dure environ 18,3 h le 20 juin et 6,4 h six mois plus tard. " +
            "L'amplitude (5,95 h) est plus grande qu'en Belgique (environ 4,5 h) : Juneau est plus proche du pôle Nord.",
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — des relevés réels : les nuits à Uccle',
        blocks: [
          {
            kind: 'para',
            text:
              "À Uccle, près de Bruxelles, on a relevé chaque nuit la température la plus basse, de 1971 à 2000. " +
              "Le tableau donne la moyenne de ces relevés pour chaque mois. " +
              "On note les mois 1, 2, …, 12 (1 pour janvier).",
          },
          {
            kind: 'featureTable',
            headers: ['mois', '°C', 'mois', '°C'],
            rows: [
              ['1 (janvier)', '0,7', '7 (juillet)', '13,6'],
              ['2 (février)', '0,6', '8 (août)', '13,3'],
              ['3 (mars)', '2,9', '9 (septembre)', '10,8'],
              ['4 (avril)', '4,8', '10 (octobre)', '7,6'],
              ['5 (mai)', '8,9', '11 (novembre)', '3,7'],
              ['6 (juin)', '11,5', '12 (décembre)', '2'],
            ],
          },
          {
            kind: 'para',
            text:
              "La plus haute valeur est 13,6 °C (juillet), la plus basse 0,6 °C (février). " +
              "Donc $A = \\dfrac{13{,}6 - 0{,}6}{2} = 6{,}5$ et $b = \\dfrac{13{,}6 + 0{,}6}{2} = 7{,}1$. " +
              "La période vaut 12 mois : $\\omega = \\dfrac{2\\pi}{12} = \\dfrac{\\pi}{6}$.",
          },
          {
            kind: 'para',
            text:
              "On place le maximum en juillet ($m = 7$) : $\\dfrac{\\pi}{6} \\cdot 7 + \\varphi = \\dfrac{\\pi}{2}$, donc $\\varphi = -\\dfrac{2\\pi}{3}$. " +
              "Le modèle est $f(m) = 6{,}5\\sin\\left(\\dfrac{\\pi}{6}m - \\dfrac{2\\pi}{3}\\right) + 7{,}1$.",
          },
          {
            kind: 'featureTable',
            headers: ['mois', 'relevé (°C)', 'modèle (°C)', 'relevé − modèle'],
            rows: [
              ['janvier', '0,7', '0,6', '0,1'],
              ['avril', '4,8', '7,1', '−2,3'],
              ['juillet', '13,6', '13,6', '0'],
              ['octobre', '7,6', '7,1', '0,5'],
            ],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              // Modèle : f(1) = 0,6, f(4) = 7,1, f(7) = 13,6, f(10) = 7,1. Relevés en points verts.
              curves: [{ fn: (m) => 6.5 * Math.sin((PI / 6) * m - (2 * PI) / 3) + 7.1, tone: 'accent', xMin: 0.5, xMax: 12.5 }],
              xMin: 0,
              xMax: 15,
              xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
              yTicks: [0.6, 7.1, 13.6],
              yTickLabels: { [0.6]: '0,6', [7.1]: '7,1', [13.6]: '13,6' },
              fixedYRange: { min: -1, max: 16 },
              points: [0.7, 0.6, 2.9, 4.8, 8.9, 11.5, 13.6, 13.3, 10.8, 7.6, 3.7, 2].map((y, i) => ({
                x: i + 1,
                y,
                label: '',
                tone: 'good' as const,
              })),
              xAxisLabel: 'm (mois)',
              yAxisLabel: '°C',
              caption:
                "les points verts sont les relevés, la courbe orange est le modèle. " +
                "Les relevés montent de février à juillet (5 mois) et redescendent en 7 mois.",
            },
          },
          {
            kind: 'para',
            text:
              "Le modèle colle bien en janvier, en juillet et en octobre. " +
              "En avril, il se trompe de 2,3 °C. " +
              "La raison : les relevés montent en 5 mois et redescendent en 7 mois. " +
              "Une sinusoïde, elle, monte toujours en une demi-période (6 mois) et redescend en 6 mois. " +
              "Un modèle simplifie la réalité : compare-le toujours aux données.",
          },
        ],
      },
      {
        kind: 'historique',
        titre: "Le mathématicien qui a vu qu'on peut tout décomposer en sinusoïdes",
        image: {
          src: '/images/historique/fourier.jpg',
          alt: 'Portrait de Joseph Fourier',
          caption:
            'Joseph Fourier (1768–1830), gravure d\'après un portrait de Julien-Léopold ' +
            'Boilly, début du 19e siècle. Domaine public.',
        },
        text:
          "Pourquoi une sinusoïde, et pas une autre forme, pour décrire un phénomène qui se répète ? " +
          "Le mathématicien français **Joseph Fourier** répond à cette question en 1822, dans un mémoire sur la propagation de la chaleur. " +
          "Il affirme qu'en combinant assez de sinusoïdes de fréquences différentes, on peut reconstruire presque n'importe quel signal périodique. " +
          "Cela marche même pour un signal qui ne ressemble pas du tout à une sinusoïde. Par exemple : un signal carré, un battement du cœur, un son complexe. " +
          "Fourier l'illustre sur de nombreux exemples, sans le démontrer en toute rigueur. " +
          "La preuve viendra de **Dirichlet**, en 1829. " +
          "Ce résultat s'appelle aujourd'hui l'analyse de Fourier. " +
          "Il explique pourquoi la sinusoïde est **la** brique de base de tous les phénomènes périodiques. " +
          "La grande roue de ce point n'en est que le cas le plus simple : une seule sinusoïde, sans combinaison.",
      },
      {
        kind: 'entrainement',
        title: 'Modéliser une fonction sinusoïdale en contexte',
        generatorId: '56gen39',
        description: [
          "Construis pas à pas le modèle complet A sin(ωt + φ) + b. " +
          "Tu pars d'une grande roue, ou d'un maximum et d'un minimum avec un point extremum. " +
          "Tu peux aussi partir de deux points de la courbe. " +
          "Une roue foraine tourne à un nombre de tours par heure : complète un tableau de valeurs. " +
          "Une fonction donnée en cosinus se réécrit en sinus. " +
          "Donne aussi le décalage horizontal, la fréquence en hertz, ou une valeur du modèle.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 39. Modéliser une fonction sinusoïdale en contexte »',
      },
      {
        kind: 'entrainement',
        title: 'Détective d\'erreurs : trigonométrie',
        generatorId: '56gen40',
        description: [
          "La copie d'un élève contient une erreur. " +
          "Elle porte sur un secteur, une sinusoïde, une mesure principale, un angle associé, la tangente ou un son. " +
          "Trouve la ligne fausse et nomme l'erreur. " +
          "Par exemple : π perdu, ½ oublié, T = π⁄ω, φ pris pour Φ, période de la tangente prise pour 2π. " +
          "Donne ensuite le bon résultat.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 40. Détective d\'erreurs : trigonométrie »',
      },
      {
        kind: 'entrainement',
        title: 'Modéliser des relevés réels par une sinusoïde',
        generatorId: '56gen41',
        description: [
          "Tu pars de relevés réels. " +
          "Ce peut être l'annuaire des marées d'un port, ou la durée du jour au fil de l'année, à Juneau par exemple. " +
          "Ce peut aussi être des températures : chaque mois, à Uccle, ou au long d'une journée. " +
          "Lis le maximum, le minimum et la période. " +
          "Construis le modèle A sin(ωt + φ) + b (φ par le maximum). " +
          "Prévois ensuite une valeur et compare-la au relevé ou à la règle des douzièmes.",
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 41. Modéliser des relevés réels par une sinusoïde »',
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 11 — NOUVEAU (manuel : exercices 15, 16, 19, 20 p. 96–100).
  {
    id: 'ondes-marees',
    number: 11,
    title: 'Le son, le courant alternatif et les marées',
    kicker: 'fréquence, longueur d’onde, oscillogramme, règle des douzièmes',
    titreCourt: 'Son, courant, marées',
    partie: 'Modéliser des phénomènes périodiques',
    essentiel: [
      'La fréquence $f = \\dfrac{1}{T}$ compte les cycles par seconde, en hertz (Hz). Plus elle est grande, plus un son est aigu.',
      "Longueur d'onde d'un son : $\\lambda = v \\cdot T$, avec $v \\approx 344$ m/s dans l'air. Le réseau électrique belge oscille à 50 Hz.",
      'Règle des douzièmes : pendant les 6 heures-marée, la mer monte de $1$, $2$, $3$, $3$, $2$ puis $1$ douzième du marnage.',
    ],
    enTroisPhrases: [
      'Le son, le courant électrique et la marée se répètent : des sinusoïdes les décrivent.',
      'On lit la période $T$, puis on calcule la fréquence $f = \\dfrac{1}{T}$ en hertz.',
      'Pour la marée, la règle des douzièmes remplace la sinusoïde par une ligne brisée.',
    ],
    cartes: [
      {
        question: 'Un son a une période de 0,005 s. Fréquence et longueur d\'onde ?',
        reponse: '$f = \\dfrac{1}{0{,}005} = 200$ Hz et $\\lambda = 344 \\cdot 0{,}005 = 1{,}72$ m.',
      },
      {
        question: '$i(t) = 4\\sin(100\\pi t)$, avec $t$ en secondes : période et fréquence ?',
        reponse: '$T = \\dfrac{2\\pi}{100\\pi} = 0{,}02$ s et $f = \\dfrac{1}{0{,}02} = 50$ Hz.',
      },
      {
        question: 'Règle des douzièmes : de quelle part du marnage la mer monte-t-elle pendant la 3e heure-marée ?',
        reponse: 'De $\\dfrac{3}{12}$ du marnage, soit un quart.',
      },
    ],
    blocks: [
      // Rédaction R3 (02/12/2026) — exercices 15, 19, 20 et 16 (p. 96–100). Figures refaites en `curvePlot` ; nombres
      // recalculés (`scratchpad/c56-trigo/r3/calculs-r3.py`). Erreurs du manuel non recopiées : longueur d'onde notée
      // « T » et période « p » à l'ex. 15 (ici λ et T) ; 5 h 53 + 6 × 54 min = 11 h 17 (le tableau dit 11 h 16).
      {
        kind: 'para',
        text:
          "Beaucoup de phénomènes de physique se répètent à l'identique. " +
          "Ce point en montre trois : le son, le courant électrique alternatif et la marée. " +
          "Chacun se décrit par une fonction sinusoïdale du temps. " +
          "On y retrouve la période $T$, la fréquence $f = \\dfrac{1}{T}$ et la pulsation $\\omega = 2\\pi f$ (point [[#modeliser]]).",
      },
      { kind: 'subheading', text: 'Le son est une vibration' },
      {
        kind: 'para',
        text:
          "Un haut-parleur fait vibrer une membrane. " +
          "Elle pousse l'air, et la pression de l'air varie un peu. " +
          "La pression, c'est la force que l'air exerce sur une surface. " +
          "Cette vibration passe de molécule en molécule jusqu'à ton oreille. " +
          "Elle fait bouger ton tympan, et ton cerveau entend un son.",
      },
      {
        kind: 'para',
        text:
          "Mesurons la pression de l'air à un endroit, au fil du temps. " +
          "Pour un bruit ordinaire, la courbe est irrégulière. " +
          "Pour un **diapason**, c'est une sinusoïde : on parle de son pur. " +
          "Un diapason est une petite fourche en métal qui sert à accorder les instruments. " +
          "Plus l'amplitude de la sinusoïde est grande, plus le son est fort.",
      },
      {
        kind: 'definition',
        label: 'Définitions — période, fréquence, longueur d\'onde',
        items: [
          "**Période** $T$ : la durée d'une vibration complète, en secondes.",
          "**Fréquence** $f = \\dfrac{1}{T}$ : le nombre de vibrations en une seconde, en hertz (Hz). " +
          "Plus la fréquence est grande, plus le son est **aigu**. " +
          "Plus elle est petite, plus il est **grave**.",
          "**Longueur d'onde** $\\lambda$ (la lettre grecque « lambda ») : la distance parcourue par le son pendant une période. " +
          "C'est la distance entre deux pics de pression qui se suivent. " +
          "Dans l'air, le son va à environ 344 m/s, donc $\\lambda = 344 \\cdot T$ (en mètres).",
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — T et λ ne se confondent pas',
        text:
          "La période $T$ est une **durée**, en secondes. " +
          "La longueur d'onde $\\lambda$ est une **distance**, en mètres. " +
          "La vitesse du son les relie : $\\lambda = v \\cdot T$, avec $v \\approx 344$ m/s dans l'air.",
      },
      {
        kind: 'intuition',
        label: 'Pour visualiser — l\'orage',
        text:
          "Pendant un orage, tu vois l'éclair presque tout de suite. " +
          "Le tonnerre arrive plus tard : le son parcourt seulement 344 m environ par seconde. " +
          "En 3 secondes, il fait $344 \\cdot 3 = 1032$ m, à peu près 1 km. " +
          "Compte les secondes entre l'éclair et le tonnerre, puis divise par 3. " +
          "Tu obtiens la distance de l'orage, en kilomètres.",
      },
      {
        kind: 'para',
        text:
          "Quand un DJ accélère sa platine, chaque vibration dure moins longtemps. " +
          "La période diminue, la fréquence augmente, et le son monte vers les aigus. " +
          "Quand il freine, le son descend vers les graves.",
      },
      {
        kind: 'exemple',
        badge: 'deux sons purs — période, fréquence, longueur d\'onde',
        formula:
          "Le graphique montre la pression de l'air pour deux sons purs, au fil du temps (en millisecondes). " +
          "Quel son est le plus aigu ? " +
          "Calcule la période, la fréquence et la longueur d'onde de chaque son ($v = 344$ m/s).",
        steps: [
          {
            tag: 'lire la période sur la courbe',
            text:
              "Le son orange refait le même motif toutes les 10 ms : $T_1 = 10$ ms $= 0{,}01$ s. " +
              "Le son vert le refait toutes les 5 ms : $T_2 = 0{,}005$ s.",
          },
          { tag: 'fréquences', text: '$f_1 = \\dfrac{1}{0{,}01} = 100$ Hz et $f_2 = \\dfrac{1}{0{,}005} = 200$ Hz' },
          { tag: 'longueurs d\'onde', text: '$\\lambda_1 = 344 \\cdot 0{,}01 = 3{,}44$ m et $\\lambda_2 = 344 \\cdot 0{,}005 = 1{,}72$ m' },
          {
            tag: 'une formule pour le son vert',
            text: '$\\omega_2 = 2\\pi \\cdot 200 = 400\\pi$ rad/s : la pression est une sinusoïde de pulsation $400\\pi$ ($t$ en secondes)',
          },
        ],
        result: {
          tag: 'le plus aigu',
          text: "Le son vert (200 Hz) : sa fréquence est la plus grande et sa longueur d'onde la plus courte. Le son orange (100 Hz) est plus grave.",
        },
        // Son orange : cos(2πt/10), T = 10 ms ; son vert : cos(2πt/5), T = 5 ms (t en ms). Cosinus : aucune courbe ne
        // coupe l'axe aux graduations étiquetées 5, 10, 15, 20 (les étiquettes restent lisibles).
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (t) => Math.cos((2 * PI * t) / 10), tone: 'accent', xMax: 20 },
            { fn: (t) => Math.cos((2 * PI * t) / 5), tone: 'good', xMax: 20 },
          ],
          xMin: 0,
          xMax: 23,
          xTicks: [2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20],
          xTickLabels: { [2.5]: '', [5]: '5', [7.5]: '', [10]: '10', [12.5]: '', [15]: '15', [17.5]: '', [20]: '20' },
          yTicks: [-1, 1],
          yTickLabels: { [-1]: '', [1]: '' },
          fixedYRange: { min: -1.4, max: 1.4 },
          grid: true,
          xAxisLabel: 't (ms)',
          yAxisLabel: 'pression',
          caption:
            "écart de pression de l'air au fil du temps (en ms) pour deux sons purs, en orange et en vert. " +
            "Une ligne verticale du quadrillage toutes les 2,5 ms.",
        },
      },
      {
        kind: 'atelier',
        tag: 'onde-sonore-widget',
        label: 'Manipule toi-même : période, fréquence et longueur d’onde d’un son',
        caption:
          "Règle la fréquence $f$ et l'amplitude $A$ du son. Lis la période $T = \\dfrac{1}{f}$ sur la courbe. " +
          "Lis la longueur d'onde $\\lambda = 344 \\cdot T$ sur la bande du dessous. " +
          'Ajoute un 2e son : le plus aigu a la plus grande fréquence.',
      },
      {
        kind: 'entrainement',
        title: "Le son : période, fréquence et longueur d'onde",
        generatorId: '56gen48',
        description: [
          "Lis la période d'un son sur sa courbe de pression, ou pars de sa fréquence. " +
          "Calcule f = 1/T, la longueur d'onde λ = 344 · T et la pulsation ω = 2πf. " +
          'Compare deux sons : le plus aigu a la plus grande fréquence.',
        ],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 48. Le son : période, fréquence et longueur d'onde »",
      },
      { kind: 'subheading', text: 'Tension et courant alternatifs' },
      {
        kind: 'para',
        text:
          "Le courant de nos prises électriques est **alternatif** : il change de sens sans arrêt, de façon régulière. " +
          "La tension et l'intensité de ce courant sont des fonctions sinusoïdales du temps. " +
          "Pour les voir, on utilise un **oscilloscope**. " +
          "Cet appareil trace la tension en fonction du temps sur un écran quadrillé. " +
          "Cette courbe s'appelle un **oscillogramme**.",
      },
      {
        kind: 'para',
        text:
          "Sur l'écran, chaque carreau mesure 1 cm. " +
          "Les réglages de l'appareil disent ce que vaut un carreau. " +
          "Par exemple, « 1 ms par cm » à l'horizontale et « 1 V par cm » à la verticale. " +
          "Un carreau vaut alors 1 milliseconde en largeur et 1 volt en hauteur.",
      },
      {
        kind: 'exemple',
        badge: 'lire un oscillogramme — U(t) = a sin(ωt + φ)',
        formula:
          "L'oscilloscope est réglé sur 1 ms par cm et 1 V par cm. " +
          "La tension (en volts) est de la forme $U(t) = a\\sin(\\omega t + \\varphi)$, avec $t$ en millisecondes. " +
          "Le sommet $M$ a pour abscisse 0,3. " +
          "Donne l'expression de $U(t)$.",
        steps: [
          { tag: 'amplitude : la hauteur d\'un sommet', text: 'le sommet est 2 carreaux au-dessus de l\'axe : $a = 2$ V' },
          { tag: 'période : d\'un sommet au suivant', text: 'le sommet suivant $N$ a pour abscisse 2,7 : $T = 2{,}7 - 0{,}3 = 2{,}4$ ms' },
          { tag: 'pulsation', text: '$\\omega = \\dfrac{2\\pi}{2{,}4} = \\dfrac{5\\pi}{6}$ rad/ms' },
          {
            tag: 'φ par le maximum en t = 0,3',
            text: '$\\dfrac{5\\pi}{6} \\cdot 0{,}3 + \\varphi = \\dfrac{\\pi}{2}$, soit $\\dfrac{\\pi}{4} + \\varphi = \\dfrac{\\pi}{2}$, donc $\\varphi = \\dfrac{\\pi}{4}$',
          },
          {
            tag: 'vérification en t = 0',
            text: '$U(0) = 2\\sin\\left(\\dfrac{\\pi}{4}\\right) = \\sqrt{2} \\approx 1{,}41$ V : c\'est bien là que la courbe coupe l\'axe vertical',
          },
        ],
        result: {
          tag: 'expression',
          text: '$U(t) = 2\\sin\\left(\\dfrac{5\\pi}{6}t + \\dfrac{\\pi}{4}\\right)$, avec $t$ en ms. Sa fréquence vaut $\\dfrac{1}{0{,}0024} \\approx 417$ Hz.',
        },
        // Fig. 54 relue : a = 2 V, sommets en 0,3 et 2,7 ms (T = 2,4 ms), U(0) = √2, zéro en −0,3 ms.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 2 * Math.sin(((5 * PI) / 6) * t + PI / 4), tone: 'accent', xMax: 4.5 }],
          xMin: -3,
          xMax: 5.4,
          xTicks: [-3, -2, -1, 1, 2, 3, 4, 5],
          // « 1 » et « 2 » non écrits : la courbe coupe l'axe en 0,9 et 2,1, juste sur ces étiquettes.
          xTickLabels: { [1]: '', [2]: '' },
          yTicks: [-2, -1, 1, 2],
          fixedYRange: { min: -2.8, max: 3.4 },
          grid: true,
          points: [
            { x: 0.3, y: 2, label: 'M', tone: 'good', labelPos: 'above' },
            { x: 2.7, y: 2, label: 'N', tone: 'good', labelPos: 'above' },
          ],
          xAxisLabel: 't (ms)',
          yAxisLabel: 'U (V)',
          caption:
            "un carreau vaut 1 ms en largeur et 1 V en hauteur. " +
            "Le sommet $M$ a pour abscisse 0,3 et le sommet suivant $N$, 2,7.",
        },
      },
      {
        kind: 'para',
        text:
          "En Belgique, comme presque partout en Europe, la tension du réseau électrique a une fréquence de 50 Hz. " +
          "Elle fait 50 allers-retours par seconde. " +
          "Sa pulsation vaut donc $\\omega = 2\\pi \\cdot 50 = 100\\pi$ rad/s.",
      },
      {
        kind: 'exemple',
        badge: 'un courant de 50 hertz — i(t) = Iₘₐₓ sin(100πt + φ)',
        formula:
          "Dans un circuit électrique, l'intensité du courant (en ampères) vaut $i(t) = I_{\\text{max}}\\sin(100\\pi t + \\varphi)$, avec $t$ en secondes. " +
          "Le graphique montre cette fonction. " +
          "Trouve $I_{\\text{max}}$ et $i(0)$, puis écris l'expression de $i$.",
        steps: [
          {
            tag: 'période et fréquence',
            text: '$T = \\dfrac{2\\pi}{100\\pi} = 0{,}02$ s et $f = \\dfrac{1}{0{,}02} = 50$ Hz : on voit bien un sommet toutes les 0,02 s',
          },
          {
            tag: 'lecture du graphique',
            text: 'les sommets sont à 4 : $I_{\\text{max}} = 4$ ampères. La courbe coupe l\'axe vertical en 4 : $i(0) = 4$ ampères.',
          },
          { tag: 'φ : le courant est maximal en t = 0', text: '$100\\pi \\cdot 0 + \\varphi = \\dfrac{\\pi}{2}$, donc $\\varphi = \\dfrac{\\pi}{2}$' },
        ],
        result: { tag: 'expression', text: '$i(t) = 4\\sin\\left(100\\pi t + \\dfrac{\\pi}{2}\\right)$, avec $t$ en secondes' },
        // Fig. 55 relue : sommets à 4 en t = 0 et t = 0,02 s, minimum −4 en t = 0,01 s.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 4 * Math.sin(100 * PI * t + PI / 2), tone: 'accent', xMax: 0.0225 }],
          xMin: -0.015,
          xMax: 0.0265,
          xTicks: [-0.01, -0.005, 0.005, 0.01, 0.015, 0.02, 0.025],
          xTickLabels: { [-0.01]: '−0,01', [-0.005]: '', [0.005]: '', [0.01]: '0,01', [0.015]: '', [0.02]: '0,02', [0.025]: '' },
          yTicks: [-4, -3, -2, -1, 1, 2, 3, 4],
          // « ±4 » non écrits : la courbe passe juste dessus près de t = 0 ; on lit 4 en comptant les carreaux.
          yTickLabels: { [-4]: '', [-3]: '', [-2]: '−2', [-1]: '', [1]: '', [2]: '2', [3]: '', [4]: '' },
          fixedYRange: { min: -5, max: 5 },
          grid: true,
          points: [
            { x: 0, y: 4, label: '', tone: 'good' },
            { x: 0.02, y: 4, label: '', tone: 'good' },
          ],
          xAxisLabel: 't (s)',
          yAxisLabel: 'i (A)',
          caption: "un carreau vaut 0,005 s en largeur et 1 ampère en hauteur. Deux sommets qui se suivent sont à 0,02 s l'un de l'autre.",
        },
      },
      {
        kind: 'entrainement',
        title: 'Tension et courant alternatifs : lire un oscillogramme',
        generatorId: '56gen50',
        description: [
          "Sur l'écran d'un oscilloscope, compte les divisions et utilise les réglages. " +
          "Tu trouves l'amplitude et la période, puis la fréquence et ω. " +
          'Un maximum de la courbe donne φ. ' +
          'Pour le courant du réseau électrique, ω = 100π, donc f = 50 Hz.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 50. Tension et courant alternatifs : lire un oscillogramme »',
      },
      { kind: 'subheading', text: 'La marée et la règle des douzièmes' },
      {
        kind: 'para',
        text:
          "Dans un port, la hauteur de l'eau monte et descend à peu près deux fois par jour : c'est la **marée**. " +
          "Le niveau le plus bas s'appelle la **basse mer**, le plus haut la **pleine mer**. " +
          "Leur différence est le **marnage**. " +
          "Quand la mer monte, l'eau monte d'abord lentement, puis vite à mi-marée, puis à nouveau lentement. " +
          "C'est l'allure d'une sinusoïde : on dit que la marée est sinusoïdale.",
      },
      {
        kind: 'definition',
        label: 'La règle des douzièmes',
        items: [
          "On partage en 6 parts égales la durée entre la basse mer et la pleine mer. " +
          "Chaque part s'appelle une **heure-marée** : elle dure à peu près une heure.",
          "Pendant les 6 heures-marée, l'eau monte de $\\dfrac{1}{12}$, $\\dfrac{2}{12}$, $\\dfrac{3}{12}$, $\\dfrac{3}{12}$, $\\dfrac{2}{12}$ puis $\\dfrac{1}{12}$ du marnage.",
          "Au total, $\\dfrac{1 + 2 + 3 + 3 + 2 + 1}{12} = \\dfrac{12}{12}$ : l'eau a monté de tout le marnage. " +
          "Quand la mer descend, l'eau baisse avec les mêmes douzièmes.",
          "La règle remplace la sinusoïde par une ligne brisée, facile à calculer de tête.",
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — la hauteur de l\'eau, heure-marée par heure-marée',
        blocks: [
          {
            kind: 'para',
            text:
              "Un jour, dans un port, la basse mer est à 5 h 53, avec 2,25 m d'eau. " +
              "La pleine mer est à 11 h 16, avec 11,3 m d'eau.",
          },
          {
            kind: 'para',
            text:
              "La mer monte pendant 323 minutes (de 5 h 53 à 11 h 16). " +
              "L'heure-marée vaut $\\dfrac{323}{6} \\approx 53{,}8$ min : on l'arrondit à 54 min. " +
              "Le marnage vaut $11{,}3 - 2{,}25 = 9{,}05$ m.",
          },
          {
            kind: 'featureTable',
            headers: ['heure', 'heures-marée écoulées', 'déjà monté (part du marnage)', 'hauteur (m)'],
            rows: [
              ['5 h 53', '0', '0 (basse mer)', '2,25'],
              ['6 h 47', '1', '$\\frac{1}{12}$', '3,00'],
              ['7 h 41', '2', '$\\frac{3}{12}$ (un quart)', '4,51'],
              ['8 h 35', '3', '$\\frac{6}{12}$ (mi-marée)', '6,78'],
              ['9 h 29', '4', '$\\frac{9}{12}$ (trois quarts)', '9,04'],
              ['10 h 23', '5', '$\\frac{11}{12}$', '10,55'],
              ['11 h 16', '6', '$\\frac{12}{12}$ (pleine mer)', '11,30'],
            ],
          },
          {
            kind: 'para',
            text:
              "Exemple de calcul : à 7 h 41, l'eau a monté de $\\dfrac{1}{12} + \\dfrac{2}{12} = \\dfrac{3}{12}$ du marnage. " +
              "La hauteur vaut $2{,}25 + \\dfrac{3}{12} \\cdot 9{,}05 \\approx 4{,}51$ m.",
          },
          {
            kind: 'para',
            text:
              "Remarque : 5 h 53 plus 6 fois 54 min donne 11 h 17, et non 11 h 16. " +
              "La minute d'écart vient de l'arrondi de l'heure-marée (53,8 min arrondies à 54 min).",
          },
          {
            kind: 'para',
            text:
              "On peut aussi écrire un vrai modèle sinusoïdal. " +
              "On compte $t$ en heures-marée depuis la basse mer. " +
              "L'amplitude est la moitié du marnage : $A = 4{,}525$ m. " +
              "La ligne moyenne est à $b = \\dfrac{2{,}25 + 11{,}3}{2} = 6{,}775$ m. " +
              "De la basse mer à la pleine mer, il y a une demi-période : $T = 12$ heures-marée et $\\omega = \\dfrac{\\pi}{6}$. " +
              "Le départ est au minimum, donc $\\varphi = -\\dfrac{\\pi}{2}$, comme pour la grande roue.",
          },
          {
            kind: 'para',
            text: 'Le modèle est $h(t) = 4{,}525\\sin\\left(\\dfrac{\\pi}{6}t - \\dfrac{\\pi}{2}\\right) + 6{,}775$, avec $t$ en heures-marée.',
          },
          {
            kind: 'featureTable',
            headers: ['heures-marée', 'règle des douzièmes (m)', 'modèle sinusoïdal (m)'],
            rows: [
              ['0', '2,25', '2,25'],
              ['1', '3,00', '2,86'],
              ['2', '4,51', '4,51'],
              ['3', '6,78', '6,78'],
              ['4', '9,04', '9,04'],
              ['5', '10,55', '10,69'],
              ['6', '11,30', '11,30'],
            ],
          },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              // Règle : 2,25 ; 3,0042 ; 4,5125 ; 6,775 ; 9,0375 ; 10,5458 ; 11,3. Modèle : 6,775 − 4,525 cos(πt/6).
              curves: [
                { fn: (t) => 4.525 * Math.sin((PI / 6) * t - PI / 2) + 6.775, tone: 'accent', xMin: 0, xMax: 6 },
                {
                  fn: (t) => {
                    const h = [2.25, 3.0042, 4.5125, 6.775, 9.0375, 10.5458, 11.3]
                    const k = Math.min(5, Math.max(0, Math.floor(t)))
                    return h[k] + (h[k + 1] - h[k]) * (t - k)
                  },
                  tone: 'good',
                  xMin: 0,
                  xMax: 6,
                },
              ],
              xMin: 0,
              xMax: 6.5,
              xTicks: [1, 2, 3, 4, 5, 6],
              yTicks: [2.25, 6.775, 11.3],
              yTickLabels: { [2.25]: '2,25', [6.775]: '6,78', [11.3]: '11,3' },
              fixedYRange: { min: 0, max: 13 },
              grid: true,
              points: [3.0042, 4.5125, 6.775, 9.0375, 10.5458].map((y, i) => ({
                x: i + 1,
                y,
                label: '',
                tone: 'good' as const,
              })),
              xAxisLabel: 't (heures-marée)',
              yAxisLabel: 'hauteur (m)',
              caption:
                "en orange, le modèle sinusoïdal ; en vert, la ligne brisée de la règle des douzièmes (points verts). " +
                "Les deux se séparent un peu après 1 et après 5 heures-marée.",
            },
          },
          {
            kind: 'para',
            text:
              "Après 2, 3 et 4 heures-marée, la règle donne exactement le modèle. " +
              "Après 1 et 5 heures-marée, elle se trompe d'environ 15 cm. " +
              "C'est une bonne valeur approchée, qu'on calcule sans calculatrice.",
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'regle-douziemes-widget',
        label: 'Manipule toi-même : la règle des douzièmes',
        caption:
          'Avance heure-marée par heure-marée : la mer monte de 1, 2, 3, 3, 2 puis 1 douzième du marnage. ' +
          'Compare la ligne brisée de la règle à la courbe du modèle sinusoïdal. ' +
          'Change les heures et les hauteurs : la règle reste proche du modèle.',
      },
      {
        kind: 'entrainement',
        title: 'Règle des douzièmes : hauteur de la marée',
        generatorId: '56gen49',
        description: [
          "Calcule la durée de la marée, l'heure-marée et le marnage. " +
          "Additionne les douzièmes 1, 2, 3, 3, 2, 1 pour trouver la hauteur d'eau à une heure donnée. " +
          'Compare-la ensuite au modèle sinusoïdal.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 49. Règle des douzièmes : hauteur de la marée »',
      },
    ],
  },
]

export const recapItemsModeliser: string[] = [
  "**Modéliser en contexte** — $A$ et $b$ à partir des extrêmes. " +
  "$T$ (donc $\\omega$) à partir de la durée d'un cycle. " +
  "$\\varphi$ en dernier, à partir d'une condition initiale précise. " +
  "Hors d'un extremum, il y a deux candidats : le sens de variation permet de choisir. " +
  "Avec deux points sur une même montée : $\\omega t_i + \\varphi = \\arcsin\\left(\\dfrac{f_i - b}{A}\\right)$. " +
  "On résout ce système en soustrayant les deux équations. " +
  "En physique : $|\\omega|$ est la vitesse angulaire, $\\varphi$ la phase à l'origine, et $\\omega = 2\\pi f = \\dfrac{2\\pi}{T}$.",
  "**Son, courant, marées** — période $T$ (une durée), fréquence $f = \\dfrac{1}{T}$ en hertz. " +
  "Longueur d'onde d'un son : $\\lambda = v \\cdot T$, avec $v \\approx 344$ m/s dans l'air. " +
  "Réseau électrique : $f = 50$ Hz, donc $\\omega = 100\\pi$ et $T = 0{,}02$ s. " +
  "Règle des douzièmes : pendant les $6$ heures-marée, la mer monte de $\\dfrac{1}{12}$, $\\dfrac{2}{12}$, $\\dfrac{3}{12}$, $\\dfrac{3}{12}$, $\\dfrac{2}{12}$, $\\dfrac{1}{12}$ du marnage.",
]

export const formulaireGroupesModeliser: FormulaireGroupe[] = [
  {
    title: 'Modéliser en contexte',
    formulas: [
      { text: '$\\omega = \\dfrac{2\\pi}{T}$', condition: 'T : durée d\'un cycle complet' },
      { text: '$\\omega t_0 + \\varphi = \\dfrac{\\pi}{2}$', condition: 'maximum atteint en $t_0$ ($-\\dfrac{\\pi}{2}$ pour un minimum), A > 0' },
      { text: '$\\sin\\varphi = m$ : $\\varphi = \\arcsin m$ ou $\\varphi = \\pi - \\arcsin m$', condition: 'départ hors d\'un extremum — le sens de variation tranche' },
      { text: '$\\omega t_i + \\varphi = \\alpha_i = \\arcsin\\left(\\dfrac{f_i - b}{A}\\right)$', condition: 'deux points $(t_1\\,;f_1)$, $(t_2\\,;f_2)$ sur une même montée' },
      { text: '$\\omega = \\dfrac{\\alpha_2 - \\alpha_1}{t_2 - t_1}$, $\\ \\varphi = \\alpha_1 - \\omega t_1$', condition: 'système à deux points — soustraire, puis remplacer' },
    ],
  },
  {
    title: 'Ondes et marées',
    formulas: [
      { text: '$f = \\dfrac{1}{T}$', condition: 'fréquence en hertz (Hz), $T$ en secondes' },
      { text: '$\\omega = 2\\pi f = \\dfrac{2\\pi}{T}$', condition: 'pulsation (vitesse angulaire) en rad/s' },
      { text: '$\\lambda = v \\cdot T$', condition: "longueur d'onde ; son dans l'air : $v \\approx 344$ m/s" },
      { text: '$\\omega = 100\\pi$, $\\ T = 0{,}02$ s', condition: 'courant du réseau électrique : $50$ Hz' },
      { text: '$\\text{heure-marée} = \\dfrac{\\text{durée de la marée}}{6}$', condition: 'de la basse mer à la pleine mer' },
      {
        text: '$\\dfrac{1}{12},\\ \\dfrac{2}{12},\\ \\dfrac{3}{12},\\ \\dfrac{3}{12},\\ \\dfrac{2}{12},\\ \\dfrac{1}{12}$ du marnage',
        condition: "règle des douzièmes : montée pendant chaque heure-marée",
      },
    ],
  },
]
