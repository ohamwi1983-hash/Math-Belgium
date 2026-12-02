import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Fonctions trigonométriques, partie « Modéliser des phénomènes périodiques » (points 10 et 11).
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
      "Si le départ n'est pas un extremum, $\\sin\\varphi = m$ a deux candidats : $\\arcsin(m)$ et $\\pi - \\arcsin(m)$. " +
      "Le sens de variation au départ permet de choisir. " +
      "Vérifie le modèle sur une deuxième donnée.",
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
              'Phase, condition initiale hauteur(0)=2 : $15\\sin(\\varphi)+17=2 \\implies ' +
              '\\sin(\\varphi)=-1 \\implies \\varphi = -\\dfrac{\\pi}{2}$ (solution la plus simple).',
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
              "Vérification : $hauteur(4) = 15\\sin(\\pi - \\pi/2) + 17 = 15\\sin(\\pi/2)+17 = 32$ m. " +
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
            text: '$\\dfrac{\\pi}{6} \\cdot 7 + \\varphi = \\dfrac{\\pi}{2} \\iff \\varphi = \\dfrac{\\pi}{2} - \\dfrac{7\\pi}{6} = -\\dfrac{2\\pi}{3}$, déjà dans $]-\\pi\\,;\\pi]$',
          },
          {
            tag: 'vérification — le minimum six mois plus tôt, en t = 1',
            text: '$f(1) = 8\\sin\\left(\\dfrac{\\pi}{6} - \\dfrac{2\\pi}{3}\\right) + 6 = 8\\sin\\left(-\\dfrac{\\pi}{2}\\right) + 6 = -2$ °C',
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
          { tag: 'condition initiale hauteur(0) = 24,5', text: '$15\\sin(\\varphi) + 17 = 24{,}5 \\iff \\sin(\\varphi) = \\dfrac{1}{2}$' },
          { tag: 'deux candidats dans ]−π ; π]', text: '$\\varphi_1 = \\arcsin\\left(\\dfrac{1}{2}\\right) = \\dfrac{\\pi}{6}$ ou $\\varphi_2 = \\pi - \\dfrac{\\pi}{6} = \\dfrac{5\\pi}{6}$' },
          {
            tag: 'le sens de variation tranche',
            text: 'au départ, $u = \\varphi$. La nacelle monte si le point du cercle monte, donc si $\\cos\\varphi > 0$. Or $\\cos\\dfrac{\\pi}{6} > 0$ et $\\cos\\dfrac{5\\pi}{6} < 0$ : on garde $\\varphi = \\dfrac{\\pi}{6}$',
          },
          { tag: 'vérification — le maximum doit arriver bientôt', text: '$hauteur\\left(\\dfrac{4}{3}\\right) = 15\\sin\\left(\\dfrac{\\pi}{3} + \\dfrac{\\pi}{6}\\right) + 17 = 15 + 17 = 32$ m : le point haut, atteint après 1 min 20 s' },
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
            text: '$4\\sin(\\omega + \\varphi) + 10 = 10 \\iff \\sin(\\omega + \\varphi) = 0 \\implies \\omega + \\varphi = \\arcsin(0) = 0$',
          },
          {
            tag: 'second point',
            text: '$4\\sin(3\\omega + \\varphi) + 10 = 12 \\iff \\sin(3\\omega + \\varphi) = \\dfrac{1}{2} \\implies 3\\omega + \\varphi = \\arcsin\\left(\\dfrac{1}{2}\\right) = \\dfrac{\\pi}{6}$',
          },
          {
            tag: 'soustraire les deux équations : φ disparaît',
            text: '$(3\\omega + \\varphi) - (\\omega + \\varphi) = \\dfrac{\\pi}{6} - 0 \\iff 2\\omega = \\dfrac{\\pi}{6} \\iff \\omega = \\dfrac{\\pi}{12}$',
          },
          { tag: 'remplacer ω dans la première équation', text: '$\\dfrac{\\pi}{12} + \\varphi = 0 \\iff \\varphi = -\\dfrac{\\pi}{12}$' },
          {
            tag: 'vérification au second point',
            text: '$f(3) = 4\\sin\\left(\\dfrac{3\\pi}{12} - \\dfrac{\\pi}{12}\\right) + 10 = 4\\sin\\left(\\dfrac{\\pi}{6}\\right) + 10 = 12$ °C',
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
          "La durée du jour au fil de l'année est calculée avec la formule astronomique $\\cos H_0 = -\\tan(\\text{latitude})\\cdot\\tan(\\delta)$. " +
          "Elle est comparée au même modèle que ci-dessus, $12 + A\\sin\\left(\\dfrac{2\\pi(j - 80)}{365{,}24}\\right)$, où $j$ est le numéro du jour dans l'année. " +
          "Partout, b ≈ 12 h. " +
          "C'est l'amplitude A qui grandit avec la latitude, jusqu'au jour et à la nuit polaires au-delà de 66,5°.",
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
      // ⟨à rédiger (R) — d'après la synthèse 10 (p. 87–88), l'exploration 10 (p. 75–76) et les exercices 17, 18, 21,
      //   22, 23 (p. 99–101) ; valeurs recalculées par `scratchpad/c56-trigo/calculs.py` :
      //   • vocabulaire de la synthèse 10 : |ω| vitesse angulaire ou pulsation (rad/s ou °/s) ; φ phase à l'origine ;
      //     fréquence f = 1/T en hertz (Hz) ; ω = 2πf = 2π/T ; mouvement circulaire uniforme, mouvement harmonique
      //     (pendule) ; décalage horizontal t = −φ/ω (en secondes) ;
      //   • exploration 10 « la grande roue » (30 m de diamètre, sommet à 32,5 m, 20 nacelles, 40 tours à l'heure) :
      //     4°/s = π/45 rad/s ≈ 0,0698 rad/s ; T = 90 s ; départ à 30° au-dessus de l'horizontale : t = 0 → 25 m,
      //     t = 4 s → 28,29 m, 15 s → 32,5 m, 30 s → 25 m, 60 s → 2,5 m, 90 s → 25 m ;
      //     f(t) = 17,5 + 15 sin(πt/45 + π/6) ; décalage horizontal −7,5 s ; fréquence 1/90 Hz ;
      //   • exercice 17 (diamètre 50 m, sommet 55 m, un tour en 120 s) : b = 30, A = 25, ω = π/60 ; la position de départ
      //     n'est pas donnée : la CHOISIR et le dire (en bas : φ = −π/2) ;
      //   • exercice 21 : h(t) = 13 − 12 cos(πt/40) : point le plus bas à 1 m en t = 0, sommet 25 m en t = 40 s, tour
      //     complet en 80 s ; h(t) = 12 sin(πt/40 − π/2) + 13 (renvoi au point 8) ;
      //   • exercice 22 (températures sur 24 h, t = 0 à minuit) : a) max 10 °C, min −10 °C à 3 h → à minuit
      //     −5√2 ≈ −7,07 °C ; b) min 10 °C, max 30 °C, moyenne d'abord atteinte à 9 h (en montant, car la température
      //     décroît depuis minuit) → à midi 20 + 5√2 ≈ 27,07 °C ; c) min 1 °C, max 16 °C, moyenne à 10 h et 22 h, max
      //     l'après-midi (16 h) → à 6 h ≈ 2,00 °C ;
      //   • exercice 18 « le jour le plus long à Juneau » (2015 : 18 h 16 min 50 s le 20 juin, 171e jour ; 6 h 22 min 50 s
      //     une demi-année plus tard) : A = 5 h 57 min = 5,95 h, b = 12 h 19 min 50 s ≈ 12,33 h, T = 365 jours,
      //     maximum au jour 171 ; à mettre à côté de l'application « durée du jour » déjà copiée (ne pas la dupliquer) ;
      //   • exercice 23 « Uccle » (minimales mensuelles 1971–2000 : 0,7 ; 0,6 ; 2,9 ; 4,8 ; 8,9 ; 11,5 ; 13,6 ; 13,3 ;
      //     10,8 ; 7,6 ; 3,7 ; 2) : A = 6,5, b = 7,1, T = 12 ; un modèle possible 7,1 + 6,5 sin(π(m − 4,5)/6) donne
      //     janvier 0,82 ; avril 5,42 ; juillet 13,38 ; octobre 8,78 — l'écart d'octobre montre les limites du modèle
      //     (la montée dure 5 mois, la descente 7). Ces relevés vont aussi dans 56gen41.
      //   ⚠ Rien sur les équations, les inéquations ni le calcul des extremums (décision du professeur du 02/12/2026 :
      //   un autre chapitre de 5e (6h) les traite) — on calcule des VALEURS du modèle, jamais « à quel instant… ».⟩
      // ⟨fin-point modeliser⟩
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
    // ⟨à rédiger (R) : `essentiel` (f = 1/T en Hz ; λ = v·T ; 50 Hz pour le réseau électrique ; règle des douzièmes
    //   1, 2, 3, 3, 2, 1) ; `enTroisPhrases` ; 2 à 4 `cartes`.⟩
    blocks: [
      {
        kind: 'para',
        text:
          "**Point en cours de rédaction.** " +
          "Il montrera trois phénomènes qui se répètent : le son, le courant électrique alternatif et la marée. " +
          "Pour l'instant, revois le point 10 sur la modélisation.",
      },
      // ⟨à rédiger (R) — « Le son est une vibration » (exercice 15, p. 96–97) :
      //   • pression acoustique en fonction du temps ; son quelconque (fig. 49) / diapason = sinusoïde (fig. 50) ;
      //     l'amplitude est liée à l'intensité du son ; période T (une durée, en s) ; fréquence f = 1/T en hertz ;
      //     longueur d'onde λ = v · T, avec v ≈ 344 m/s dans l'air (« 1 km toutes les 3 secondes » : l'orage) ;
      //     plus la fréquence est élevée, plus le son est aigu ; le DJ qui accélère la platine monte la fréquence ;
      //   • ⚠ le manuel appelle la longueur d'onde « T » et la période « p », à l'inverse de sa propre synthèse 10
      //     (T = période) : écrire λ pour la longueur d'onde et T pour la période ;
      //   • exemple : les deux signaux de la fig. 52 — lecture sur la figure à refaire (estimation du coordinateur :
      //     courbe bleue T ≈ 0,01 s → f ≈ 100 Hz, λ ≈ 3,44 m ; courbe rouge T ≈ 0,005 s → f ≈ 200 Hz, λ ≈ 1,72 m ;
      //     la rouge est la plus aiguë) — reconstruire une figure propre (`curvePlot`, deux sinusoïdes) avec des
      //     valeurs choisies et recalculées.⟩
      // ⟨à rédiger (R) — « Tension et courant alternatifs » (exercices 19 et 20, p. 99–100) :
      //   • oscilloscope : sensibilité horizontale (1 ms par cm) et verticale (1 V par cm) → lire a, T, puis
      //     U(t) = a sin(ωt + φ) (l'abscisse du maximum A, 0,3, donne φ) ; valeurs à relire sur la fig. 54 ;
      //   • i(t) = I_max sin(100πt + φ) : ω = 100π, donc T = 0,02 s et f = 50 Hz (fréquence du réseau électrique en
      //     Belgique) ; I_max et i(0) lus sur la fig. 55 (à relire).⟩
      // ⟨à rédiger (R) — « La règle des douzièmes » (exercice 16, p. 98–99) :
      //   • marée « sinusoïdale » : la hauteur varie lentement au début, vite à mi-marée, lentement à la fin ;
      //     6 heures-marée entre basse et pleine mer ; variation de 1/12, 2/12, 3/12, 3/12, 2/12, 1/12 du marnage ;
      //   • exemple du manuel : basse mer 5 h 53 (2,25 m), pleine mer 11 h 16 (11,3 m) : marée de 323 min, heure-marée
      //     323/6 ≈ 53,8 min arrondie à 54 min ; marnage 9,05 m ; hauteurs 3,00 ; 4,51 ; 6,78 ; 9,04 ; 10,55 ; 11,30 m ;
      //     ⚠ 5 h 53 + 6 × 54 min = 11 h 17 (le tableau du manuel finit à 11 h 16 : l'heure-marée est arrondie) ;
      //   • modèle sinusoïdal h(t) = 6,775 − 4,525 cos(πt/323) (t en minutes depuis la basse mer) : aux mêmes heures
      //     2,86 ; 4,51 ; 6,78 ; 9,04 ; 10,69 m — la règle est exacte aux 2e, 3e et 4e heures-marée, un peu fausse aux
      //     1re et 5e ;
      //   • figure : courbe et ligne brisée des douzièmes (fig. 53 à refaire en `curvePlot`).⟩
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
      // ⟨fin-point ondes-marees⟩
    ],
  },
]

export const recapItemsModeliser: string[] = [
  // ⟨à rédiger (R) : puce « **Son, courant, marées** » (f = 1/T, λ = v·T, 50 Hz, règle des douzièmes).⟩
  "**Modéliser en contexte** — $A$ et $b$ à partir des extrêmes. " +
  "$T$ (donc $\\omega$) à partir de la durée d'un cycle. " +
  "$\\varphi$ en dernier, à partir d'une condition initiale précise. " +
  "Hors d'un extremum, il y a deux candidats : le sens de variation permet de choisir. " +
  "Avec deux points sur une même montée : $\\omega t_i + \\varphi = \\arcsin\\left(\\dfrac{f_i - b}{A}\\right)$. " +
  "On résout ce système en soustrayant les deux équations.",
]

export const formulaireGroupesModeliser: FormulaireGroupe[] = [
  // ⟨à rédiger (R) : groupe « Ondes et marées » (f = 1/T ; ω = 2πf ; λ = v·T ; douzièmes 1-2-3-3-2-1).⟩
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
]
