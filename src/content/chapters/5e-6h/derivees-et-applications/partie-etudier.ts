import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Dérivées et applications, partie « Étudier une fonction avec ses dérivées » (points 6 à 11).
 * Squelette du coordinateur (06/12/2026, chantier C56D) : COPIE du chapitre 5e (4h) « Dérivées et applications »
 * (texte en français simple, exemples, figures et ateliers repris tels quels, blocs redistribués entre les points)
 * + marqueurs des ajouts du manuel 6h (chapitre « Dérivées et applications », p. 194–254). Décisions du professeur
 * (06/12/2026) : partir de la 4h + ajouts 6h ; démonstrations complètes, en douceur ; Lagrange et la composée admis.
 * Cartes : copies 56gen82–56gen101 (alias provisoires vers les applis 4h dans `entrainement/registry.ts`) ;
 * marqueurs `// ⟨à rédiger (R…) : …⟩` = chantier de rédaction ; `// ⟨carte …⟩` et `// ⟨atelier …⟩` = chantiers E et G.
 * Garder `// ⟨fin-point …⟩` en dernière ligne de chaque `blocks`. Plan : `scratchpad/c56-derivees/plan.md`.
 */

export const sectionsEtudier: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 6 — Points où une fonction n'est pas dérivable (manuel : exploration 11 p. 204–205, synthèse 10 p. 219–220, exercices 5 A e, 7, 8, 12, 13*, 21 (5–6) p. 230–240).
  {
    id: 'points-non-derivables',
    number: 6,
    title: 'Points où une fonction n\'est pas dérivable',
    kicker: 'continue mais pas dérivable : tangente verticale, point de rebroussement, point anguleux ; dérivées à gauche et à droite',
    titreCourt: 'Points non dérivables',
    partie: 'Étudier une fonction avec ses dérivées',
    // ⟨à rédiger (R2) : `essentiel` (1 à 3 phrases), `enTroisPhrases` (exactement 3), 2 à 4 `cartes`.⟩
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#limite-reel', poids: 'indispensable' },
      { cible: '5e-6h/continuite#continuite-reel', poids: 'utile' },
    ],
    blocks: [
      // ⟨à rédiger (R2) : exploration 11 en entrée (|x² − 1| en −1 : deux demi-tangentes de pentes −2 et 2 ; √(x +
      //   2) en −2 : tangente verticale) ; synthèse 10 — définitions 6.11 (tangente verticale : limite du taux
      //   infinie), 6.12 (point de rebroussement : limites à gauche et à droite infinies et différentes), 6.13
      //   (point anguleux : limites à gauche et à droite dans ℝ̄, différentes, pas toutes deux infinies) ; figure 29
      //   refaite (`curvePlot` : A, B, C) ; « dérivée à gauche ⁄ à droite » = limites du taux à gauche ⁄ à droite.⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 10, 12, 14)
      {
        kind: 'rappel',
        label: 'Quand f′(a) n\'existe pas : point anguleux, rebroussement, tangente verticale',
        items: [
          '**Point anguleux** — la courbe change brusquement de direction. Les pentes à gauche et à droite sont différentes : le taux d\'accroissement n\'a pas de limite unique. Exemple : $|x|$ en 0 (pentes −1 et 1). La fonction peut y avoir un extremum (ici un minimum) sans que f′(a) vaille 0 : f′(a) n\'existe pas.',
          '**Point de rebroussement** — les deux morceaux de la courbe arrivent en pointe, en ' +
            'devenant verticaux, et repartent en arrière. Exemple : $\\sqrt{|x|}$ en 0.',
          '**Tangente verticale** — la tangente existe, mais elle est verticale. Le taux d\'accroissement tend vers $\\pm\\infty$, donc f′(a) n\'existe pas : une droite verticale n\'a pas de pente. Exemple : $\\sqrt[3]{x}$ en 0. Ne la confonds pas avec une tangente horizontale, où f′(a) = 0.',
          '**Dérivable ⟹ continue** — si f′(a) existe, la courbe ne fait pas de saut en a : f est **continue** en a. L\'inverse est faux : $|x|$ est continue en 0 (pas de saut) mais n\'y est pas dérivable.',
        ],
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.abs(x), tone: 'accent' }],
            xMin: -2,
            xMax: 2,
            xTicks: [],
            fixedYRange: { min: -0.5, max: 2 },
            points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'point anguleux : y=|x| en 0',
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.sqrt(Math.abs(x)), tone: 'accent' }],
            xMin: -2,
            xMax: 2,
            xTicks: [],
            fixedYRange: { min: -0.5, max: 1.6 },
            points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'rebroussement : y=√|x| en 0',
          },
          {
            kind: 'curvePlot',
            curves: [{ fn: (x) => Math.cbrt(x), tone: 'accent' }],
            xMin: -2,
            xMax: 2,
            xTicks: [],
            fixedYRange: { min: -1.5, max: 1.5 },
            points: [{ x: 0, y: 0, label: '', tone: 'accent' }],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: 'tangente verticale : y=∛x en 0',
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Dérivée à gauche et à droite : point anguleux, tangente verticale',
        blocks: [
          {
            kind: 'para',
            text:
              'Pour savoir si f est dérivable en a, on calcule deux limites du taux d\'accroissement. On fait tendre h vers 0 par la gauche ($h < 0$), puis par la droite ($h > 0$). La fonction f est dérivable en a seulement si ces deux nombres dérivés existent (finis) et sont égaux.',
          },
          { kind: 'para', text: '**a.** $f(x) = |x-2|$ en $a = 2$. D\'abord $f(2) = 0$, et $|x-2|$ tend vers 0 des deux côtés : f est continue en 2.' },
          { kind: 'para', text: 'À gauche ($h < 0$, donc $|h| = -h$) : $\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{|h|}{h} = \\dfrac{-h}{h} = -1$, donc $\\lim\\limits_{h \\to 0^-} \\dfrac{f(2+h)-f(2)}{h} = -1$.' },
          { kind: 'para', text: 'À droite ($h > 0$, donc $|h| = h$) : $\\dfrac{f(2+h)-f(2)}{h} = \\dfrac{h}{h} = 1$, donc $\\lim\\limits_{h \\to 0^+} \\dfrac{f(2+h)-f(2)}{h} = 1$.' },
          { kind: 'para', text: 'Deux nombres dérivés finis mais différents ($-1$ et $1$) : f n\'est pas dérivable en 2. La courbe a un **point anguleux**, alors que f est continue en 2.' },
          { kind: 'para', text: '**b.** $g(x) = \\sqrt{x}$ en $a = 0$ (g n\'est définie qu\'à droite de 0). $g(0) = 0$ et $\\sqrt{x}$ tend vers 0 quand $x \\to 0^+$ : g est continue en 0.' },
          { kind: 'para', text: 'À droite ($h > 0$) : $\\dfrac{g(h)-g(0)}{h} = \\dfrac{\\sqrt{h}}{h} = \\dfrac{1}{\\sqrt{h}}$, qui tend vers $+\\infty$ quand $h \\to 0^+$.' },
          { kind: 'para', text: 'Une limite infinie n\'est pas un nombre dérivé : g n\'est pas dérivable en 0. Sa courbe y a une **tangente verticale**.' },
          { kind: 'para', text: 'Pour une fonction définie par morceaux, on prend de chaque côté de a le morceau qui s\'y applique. Si f fait un saut en a, elle n\'est même pas continue : elle ne peut pas être dérivable.' },
        ],
      },
      // ⟨à rédiger (R2) : exemples de l'exercice 21 (5 et 6) : √(x³ + x²) = |x|√(x + 1), point anguleux (0 ; 0)
      //   (demi-pentes −1 et 1) ; ∛(x³ − x²) : rebroussement en (0 ; 0), tangente verticale en (1 ; 0) (calculs.py)
      //   ; exercice 12 (figure 57 : rebroussement en 1, « indication : lim f′(x) = ±∞ en 1± ») ; exercice 13* en
      //   approfondissement facultatif (x² sur ℚ, −x² ailleurs : dérivable seulement en 0, f′(0) = 0).⟩
      // ⟨atelier à poser (chantier G) : `demi-tangentes-widget` — NOUVEAU (chantier G) : la sécante de pente (f(a +
      //   h) − f(a)) ⁄ h, h > 0 puis h < 0, et ses deux positions limites (demi-tangentes) sur quatre fonctions : |x
      //   − 1| + 1 (anguleux), √|x| (rebroussement), ∛x (tangente verticale), x² (dérivable : les deux
      //   demi-tangentes se confondent) ; pentes à gauche ⁄ à droite affichées (nombre ou ±∞) et verdict
      //   (définitions 6.11 à 6.13).⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 16)
      {
        kind: 'entrainement',
        title: 'Dérivable ou non en a ?',
        generatorId: '56gen86',
        description: [
          'Étudie la continuité d\'une fonction en a, puis ses nombres dérivés à gauche et à droite. Est-elle dérivable ? Y a-t-il un point anguleux, une tangente verticale ou un saut ? Fonctions par morceaux, |x − a| et √(x − a).',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 86. Dérivable ou non en a ? »',
      },
      // ⟨fin-point points-non-derivables⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 7 — Théorèmes de Lagrange et de Rolle ; signe de f′ et croissance (manuel : explorations 12–13 p. 205–207, synthèses 11 et 13 p. 220–223, exercices 10, 29 b p. 232–247).
  {
    id: 'lagrange-croissance',
    number: 7,
    title: 'Théorèmes de Lagrange et de Rolle ; signe de f′ et croissance',
    kicker: 'une tangente parallèle à la sécante ; f(a) = f(b) ⇒ f′(c) = 0 ; f′ > 0 sur I ⇒ f croissante sur I',
    titreCourt: 'Lagrange et croissance',
    partie: 'Étudier une fonction avec ses dérivées',
    // ⟨à revoir (R2) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 4 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      '$f\' > 0$ : f croissante ; $f\' < 0$ : f décroissante. Si $f\'(a) = 0$ **et** f′ change de signe en a, f a un extremum local en a. C\'est un maximum si f′ passe de + à −.',
      '$f\'\' > 0$ : f convexe ($\\cup$) ; $f\'\' < 0$ : f concave ($\\cap$) ; un point d\'inflexion est un point où f″ change de signe.',
      'Point anguleux, rebroussement, tangente verticale : f′(a) n\'existe pas. Dérivable ⟹ continue, mais l\'inverse est faux ($|x|$ en 0).',
    ],
    enTroisPhrases: [
      'Le signe de $f\'$ dit si $f$ monte ou descend ; celui de $f\'\'$ donne sa courbure.',
      'Si $f\' > 0$, $f$ est croissante ; si $f\'\' > 0$, $f$ est convexe, en forme de bol.',
      'Un point d\'inflexion est un point où $f\'\'$ change de signe.',
    ],
    cartes: [
      { question: 'f′ passe de − à + en a : quelle conclusion ?', reponse: 'f décroît puis croît : minimum local en a.' },
      { question: 'Où est l\'erreur ? « $f\'\'(x) > 0$ sur cet intervalle, donc f y est croissante. »', reponse: 'f″ donne la **forme** (convexe, $\\cup$), pas le sens de variation, qui se lit sur f′.' },
      { question: '$f(x) = |x|$ : que vaut $f\'(0)$ ?', reponse: 'Il n\'existe pas : point anguleux (pentes −1 et 1), même si f a un minimum en 0.' },
      { question: 'La tangente en a est verticale : a-t-on $f\'(a) = 0$ ?', reponse: 'Non : le taux d\'accroissement tend vers $\\pm\\infty$, f′(a) n\'existe pas. $f\'(a) = 0$ donne une tangente horizontale.' },
    ],
    utilise: [
      { cible: '5e-6h/continuite#continuite-intervalle', poids: 'indispensable' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 0, 1, 2)
      { kind: 'video', title: 'Signe de f′ et de f″ : variations, extremums, concavité, point d\'inflexion', youtubeId: 'oSM5X-KVRrk' },
      {
        kind: 'para',
        text:
          'Tu sais maintenant définir f′(a) (point 1) et l\'interpréter comme la pente d\'une tangente (point 2). Tu sais aussi calculer f′(x) avec les règles de calcul (points 3 à 5). Il reste à voir ce que le **signe** de f′ (et de f″) dit de f. Il donne son sens de variation, sa concavité et la place de ses extremums. La concavité, c\'est la forme de la courbe : en bol ou en dôme.',
      },
      {
        kind: 'intuition',
        label: 'Pense à une colline',
        text:
          'Au sommet d\'une colline, la pente est nulle : c\'est plat pendant un instant, avant de redescendre. Même chose au fond d\'une vallée. Un extremum, c\'est un maximum (le point le plus haut des environs) ou un minimum (le plus bas). Voilà pourquoi un extremum d\'une courbe sans pointe a une tangente **horizontale** : $f\'(a)=0$. Mais attention, une pente nulle ne suffit pas. Il faut aussi que la pente change vraiment de signe autour de ce point. Sinon, ce n\'est qu\'un replat, pas un vrai sommet.',
      },
      // ⟨à rédiger (R2) : synthèse 11 — exploration 12 (TGV : accélération moyenne, un instant où l'accélération
      //   instantanée vaut la moyenne ; figure 15) ; théorème 6.14 de Lagrange (continue sur [a ; b], dérivable sur
      //   ]a ; b[) ADMIS, interprétation graphique (figure 30) ; contre-exemples des figures 16–17 (pic anguleux ;
      //   fonction qui saute en b) ; théorème 6.15 de Rolle (f(a) = f(b) ⇒ f′(c) = 0, figure 31) ; exercice 29 b
      //   (toboggan de 2 m sur 4 m : pente moyenne −1⁄2, donc au moins un endroit à 50 % de pente descendante ; avec
      //   la cubique du a, c = 2 ± 2⁄√3 ≈ 0,845 et 3,155 — calculs.py).⟩
      // ⟨atelier à poser (chantier G) : `lagrange-rolle-widget` — NOUVEAU (chantier G) : on déplace a et b sur la
      //   courbe (cubique, sinus, fonction à pic anguleux, fonction qui saute) ; la sécante et la (les) tangente(s)
      //   parallèle(s) en c ; valeurs de c affichées ; « hypothèses vérifiées ? » (continue sur [a ; b], dérivable
      //   sur ]a ; b[) ; cas f(a) = f(b) : Rolle, tangente horizontale.⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 3)
      {
        kind: 'rappel',
        label: 'Rappel — signe de f′ ⟺ sens de variation de f',
        items: [
          '$f\'(x) > 0$ sur un intervalle ⟹ f est **croissante** sur cet intervalle (la courbe monte).',
          '$f\'(x) < 0$ sur un intervalle ⟹ f est **décroissante** sur cet intervalle (la courbe descend).',
          '$f\'(a) = 0$ **et** f′ **change de signe** en a ⟹ f admet un **extremum local** en a. C\'est un maximum si f′ passe de + à −, un minimum si f′ passe de − à +. Local veut dire : le plus haut ou le plus bas tout près de a, pas forcément sur toute la courbe. Ce cas vaut pour une fonction dérivable, en un point à l\'intérieur de son domaine. Les points où f′(a) n\'existe pas sont vus plus bas.',
        ],
      },
      // ⟨à rédiger (R2) : synthèse 13 — théorème 6.18 et sa DÉMONSTRATION par Lagrange sur [x₁ ; x₂] ⊂ I (pas à pas,
      //   en bloc repliable ; conclusion « strictement croissante sur I » — le manuel écrit « sur ]a ; b[ » :
      //   erreur) ; exercice 10 : énoncer ET démontrer le cas f′ < 0 (décroissante) et le cas « f′ s'annule et
      //   change de signe en a » (extremum) ; exploration 13 (x³⁄3 − 2x² + 3x + 1 : f′ = (x − 1)(x − 3), max (1 ;
      //   7⁄3), min (3 ; 1)).⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 5)
      {
        kind: 'exemple',
        badge: 'signe de f′ et de f″ sur une cubique',
        formula: '$f(x) = x^3 - 3x$. Étudie le signe de f\'(x) et de f\'\'(x), et déduis-en variations, extremums et concavité.',
        steps: [
          { tag: 'dériver une première fois', text: '$f\'(x) = 3x^2-3 = 3(x-1)(x+1)$' },
          {
            tag: 'signe de f′ — racines en x=−1 et x=1',
            text: '$x<-1$ : $f\'(x)>0$ (croissante) ; $-1<x<1$ : $f\'(x)<0$ (décroissante) ; $x>1$ : $f\'(x)>0$ (croissante)',
          },
          { tag: 'extremums — là où f′ change de signe', text: 'maximum local en $x=-1$ : $f(-1)=-1+3=2$ ; minimum local en $x=1$ : $f(1)=1-3=-2$' },
          { tag: 'dériver une seconde fois', text: '$f\'\'(x) = 6x$' },
        ],
        result: {
          tag: 'concavité et point d\'inflexion',
          text: '$f\'\'(x)<0$ pour $x<0$ (concave, ∩) ; $f\'\'(x)>0$ pour $x>0$ (convexe, ∪) ; $f\'\'(0)=0$ avec changement de signe ⟹ **point d\'inflexion en (0;0)**.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x * x * x - 3 * x, tone: 'good', xMax: -1 },
            { fn: (x) => x * x * x - 3 * x, tone: 'bad', xMin: -1, xMax: 1 },
            { fn: (x) => x * x * x - 3 * x, tone: 'good', xMin: 1 },
          ],
          xMin: -2.5,
          xMax: 2.5,
          xTicks: [],
          fixedYRange: { min: -3.5, max: 3.5 },
          points: [
            { x: -1, y: 2, label: 'max local (−1;2)', tone: 'good', labelPos: 'above' },
            { x: 1, y: -2, label: 'min local (1;−2)', tone: 'bad', labelPos: 'below' },
            { x: 0, y: 0, label: 'inflexion (0;0)', tone: 'accent', labelPos: 'right' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: 'f(x)=x³−3x — vert = f′>0 (croissante), rouge = f′<0 (décroissante), point orange = inflexion',
        },
      },
      // ⟨à revoir (R2) : l'exemple ci-dessus étudie aussi f″ ; la concavité n'arrive qu'au point 9 — garder ici la
      //   partie f′ et déplacer la partie f″ au point 9, ou annoncer « (voir point 9) ».⟩
      // ⟨carte posée par le chantier E1 (aucun emplacement réservé à ce point) : 56gen104⟩
      {
        kind: 'entrainement',
        title: 'Théorèmes de Lagrange et de Rolle',
        generatorId: '56gen104',
        description: [
          'Le théorème s\'applique-t-il ? Vérifie la continuité sur [a ; b] et la dérivabilité sur ]a ; b[. Puis trouve les réels c où la tangente est parallèle à la sécante, ou horizontale (Rolle). Aussi en contexte : toboggan, TGV, voiture.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 104. Théorèmes de Lagrange et de Rolle »',
      },
      // ⟨fin-point lagrange-croissance⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 8 — Extremums locaux et absolus : l'étude locale (manuel : synthèse 12 p. 221–222, exercices 21 (1–4), 39, 43 p. 240–252).
  {
    id: 'extremums-etude-locale',
    number: 8,
    title: 'Extremums locaux et absolus : l\'étude locale',
    kicker: 'maximum ⁄ minimum local et absolu ; f′(a) = 0 ne suffit pas ; tableau de signes de f′ ; intervalle fermé : comparer aux bornes',
    titreCourt: 'Extremums',
    partie: 'Étudier une fonction avec ses dérivées',
    // ⟨à revoir (R2) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 5 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      'Domaine (colonnes ∄), zéros de f′ en valeurs exactes, tableau de signes de f′, puis variations. Maximum local si f′ passe de + à −, minimum local si f′ passe de − à +.',
      'Un point critique ($f\'(a) = 0$) n\'est un extremum que si f′ change réellement de signe : $f(x) = x^3+2$ n\'a pas d\'extremum en 0.',
      'Une valeur exclue porte ∄ sur chaque ligne, jamais une flèche qui l\'enjambe. La concavité se lit sur le tableau de signes de f″.',
    ],
    enTroisPhrases: [
      'On cherche les maximums et les minimums locaux d\'une fonction.',
      'On fait le tableau de signes de $f\'$ : s\'il passe de + à −, c\'est un maximum local.',
      'Si $f\'(a) = 0$ sans changement de signe, ce n\'est pas un extremum : pense à $x^3+2$ en 0.',
    ],
    cartes: [
      { question: 'Extremums locaux de $f(x) = x^3-3x$ ?', reponse: '$f\'(x) = 3(x-1)(x+1)$ : maximum local 2 en $x = -1$, minimum local $-2$ en $x = 1$.' },
      { question: 'Où est l\'erreur ? « $f\'(0) = 0$, donc $f(x) = x^3+2$ admet un extremum en 0. »', reponse: '$f\'(x) = 3x^2 \\geq 0$ ne change pas de signe : pas d\'extremum en 0.' },
      { question: 'Zéros de $f\'(x) = 3x^2-6x-3$ ?', reponse: '$\\Delta = 72$ : $x = 1 \\pm \\sqrt{2}$, en valeurs exactes.' },
      { question: 'Comment conclure sur un zéro a de f′ ?', reponse: 'Une valeur test de chaque côté : même signe des deux côtés → « pas d\'extremum ».' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#domaine-operations', poids: 'utile', rappel: 'dom f est l\'ensemble des x pour lesquels f(x) peut être calculé. Un dénominateur doit être $\\ne 0$, le radicande d\'une racine d\'indice pair doit être $\\ge 0$ ; une racine impaire ou une valeur absolue n\'impose aucune condition.' },
    ],
    blocks: [
      // ⟨à rédiger (R2) : synthèse 12 — définitions 6.16 et 6.17 (maximum ⁄ minimum local : un intervalle ouvert I
      //   autour de a où f(x) ≤ f(a), resp. ≥) avec la figure 32 refaite ; maximum ⁄ minimum ABSOLU ; « extremum » ;
      //   intégrer l'en-tête (essentiel, cartes) du point « Extrema en contexte borné » de la 4h (blocs copiés plus
      //   bas).⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 7, 8)
      {
        kind: 'attention',
        label: 'f′(a)=0 ne garantit pas un extremum',
        text:
          'Prends une fonction dérivable et un point intérieur, pas à un bout du domaine. Là, la condition $f\'(a)=0$ est **nécessaire** pour un extremum local : sans elle, pas d\'extremum. Mais elle ne suffit jamais à elle seule. Il faut en plus que f′ **change vraiment de signe** autour de a. Le point 8 montre un cas classique où ça échoue : un point critique sans extremum, $f(x)=x^3$ en $x=0$.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — en un extremum intérieur où f est dérivable, f′(a) = 0',
        blocks: [
          { kind: 'para', text: 'Suppose que f admet un maximum local en a, intérieur à son domaine, et que f est dérivable en a. Pour h assez proche de 0, $f(a+h) \\leq f(a)$, donc $f(a+h)-f(a) \\leq 0$.' },
          { kind: 'para', text: '**À droite** ($h > 0$) : un nombre négatif ou nul divisé par un nombre positif, donc $\\dfrac{f(a+h)-f(a)}{h} \\leq 0$. Sa limite quand $h \\to 0^+$ vérifie donc $f\'(a) \\leq 0$.' },
          { kind: 'para', text: '**À gauche** ($h < 0$) : on divise par un nombre négatif, donc $\\dfrac{f(a+h)-f(a)}{h} \\geq 0$. Sa limite quand $h \\to 0^-$ vérifie donc $f\'(a) \\geq 0$.' },
          { kind: 'para', text: 'f est dérivable en a : ces deux limites sont le même nombre $f\'(a)$, qui vérifie $f\'(a) \\leq 0$ et $f\'(a) \\geq 0$. Donc $f\'(a) = 0$. Pour un minimum local, même raisonnement, inégalités inversées.' },
          { kind: 'para', text: 'Les deux hypothèses comptent. À une borne (une extrémité) d\'un intervalle fermé, un seul côté existe (voir plus loin dans ce point). En un point anguleux comme $|x|$ en 0, les deux limites diffèrent et $f\'(0)$ n\'existe pas.' },
        ],
      },
      // (copié de la 5e (4h), point 5 « etude-locale », blocs 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12)
      { kind: 'video', title: 'Étude locale : tableau de signes de f′, extremums et points critiques', youtubeId: 'MqocKqLTkqY' },
      {
        kind: 'methode',
        label: 'Tableau de signes de f′ complet',
        items: [
          'Si f n\'est pas définie partout, détermine d\'abord son **domaine**. Chaque valeur exclue aura sa colonne ∄ (« n\'existe pas ») dans le tableau.',
          'Résous f′(x)=0 pour trouver les **zéros** de f′ : les valeurs de x qui annulent f′. Ce sont tes candidats extremums. Garde les valeurs exactes, même avec une racine carrée, comme $1 \\pm \\sqrt{2}$.',
          'Étudie le **signe** de f′ entre et autour de ces zéros, dans un tableau de signes. Ce tableau montre où f′ est positive (+) ou négative (−).',
          'Déduis-en les **variations** de f (flèches ↗/↘). Puis **classe** chaque zéro : maximum local si f′ passe de + à −, minimum local si f′ passe de − à +.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — tableau de signes complet, 2 extremums réels',
        blocks: [
          { kind: 'para', text: 'Reprends $f(x) = x^3-3x$ (point 7) et dresse le tableau de signes complet de f′.' },
          {
            kind: 'signTable',
            caption: 'Signe de f′(x) = 3(x−1)(x+1) et variations de f(x)=x³−3x',
            rows: [
              {
                label: 'x',
                cells: [
                  { text: '−∞', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '−1', tone: 'zero' },
                  { text: '', tone: 'plain' },
                  { text: '1', tone: 'zero' },
                  { text: '', tone: 'plain' },
                  { text: '+∞', tone: 'plain' },
                ],
              },
              {
                label: 'Signe de f′(x)',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '+', tone: 'pos' },
                  { text: '0', tone: 'zero' },
                  { text: '−', tone: 'neg' },
                  { text: '0', tone: 'zero' },
                  { text: '+', tone: 'pos' },
                  { text: '', tone: 'plain' },
                ],
              },
              {
                label: 'Variations de f',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '↗', tone: 'plain' },
                  { text: 'max (2)', tone: 'zero' },
                  { text: '↘', tone: 'plain' },
                  { text: 'min (−2)', tone: 'zero' },
                  { text: '↗', tone: 'plain' },
                  { text: '', tone: 'plain' },
                ],
              },
            ],
          },
          {
            kind: 'para',
            text:
              'f′ change de signe aux **deux** zéros. Maximum local en x=−1 (f=2), minimum local en x=1 (f=−2) : ce sont bien de **vrais** extremums.',
          },
        ],
      },
      {
        kind: 'piege',
        label: 'Un point critique n\'est pas toujours un extremum',
        text:
          'f′(a)=0 définit un **point critique** : un candidat pour être un extremum. Mais il ne l\'est que si f′ change **vraiment** de signe autour de a. Si f′ garde le **même** signe des deux côtés (par exemple toujours positif), a n\'est **pas** un extremum. Pour les fonctions de ce chapitre (polynômes, fonctions rationnelles), c\'est alors un point d\'inflexion à tangente horizontale.',
      },
      {
        kind: 'exemple',
        badge: 'point critique SANS extremum',
        formula: '$f(x) = x^3+2$. Étudie le point critique en x=0.',
        steps: [
          { tag: 'dériver', text: '$f\'(x) = 3x^2$' },
          { tag: 'signe de f\'', text: '$f\'(x) = 3x^2 \\geq 0$ pour **tout** x : jamais négatif, nul seulement en $x=0$' },
        ],
        result: {
          tag: 'conclusion',
          text:
            'f′(0)=0, **mais** f′ ne change pas de signe (+ des deux côtés) ⟹ **pas d\'extremum** en x=0. C\'est un point d\'inflexion à tangente horizontale : f reste croissante de chaque côté.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x * x * x + 2, tone: 'accent' },
            { fn: () => 2, tone: 'good', xMin: -0.65, xMax: 0.65 },
          ],
          xMin: -2,
          xMax: 2,
          xTicks: [],
          fixedYRange: { min: -3, max: 7 },
          points: [{ x: 0, y: 2, label: 'point critique (0;2)', tone: 'accent', labelPos: 'above' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: 'f(x)=x³+2 — f′ reste ≥0 partout : la courbe ne fait que croiser sa tangente horizontale, aucun extremum',
        },
      },
      {
        kind: 'astuce',
        label: 'Vérifie TOUJOURS les deux côtés d\'un zéro de f′',
        text:
          'Trouver f′(a)=0 n\'est que la moitié du travail. Regarde le signe de f′ juste avant **et** juste après a : une valeur test suffit de chaque côté. Si le signe est le même des deux côtés, écris clairement « pas d\'extremum ». Ne t\'arrête jamais après le seul calcul de f′(a)=0 !',
      },
      {
        kind: 'atelier',
        tag: 'point-critique-signe-widget',
        label: 'Manipule toi-même : point critique ou vrai extremum ?',
        caption:
          'f(x) = x³ − 3kx : fais glisser k et suis le tableau de signes de f′. Pour k > 0, f′ change de signe aux deux zéros : 2 vrais extremums. Pour k = 0, f′(x) = 3x² ne change jamais de signe : point critique sans extremum. Coche f″ pour voir la concavité et le point d\'inflexion (0 ; 0).',
      },
      { kind: 'subheading', text: 'Zéros avec une racine carrée, fonction rationnelle, dérivée seconde' },
      {
        kind: 'exemple',
        badge: 'racines irrationnelles — valeurs exactes',
        formula: '$f(x) = x^3 - 3x^2 - 3x + 1$. Détermine et classe les extremums locaux de f.',
        steps: [
          { tag: 'dériver', text: '$f\'(x) = 3x^2 - 6x - 3$' },
          {
            tag: 'résoudre f′(x) = 0 — discriminant',
            text: '$\\Delta = 36 + 36 = 72$, $\\sqrt{72} = 6\\sqrt{2}$ ⟹ $x = \\dfrac{6 \\pm 6\\sqrt{2}}{6} = 1 \\pm \\sqrt{2}$',
          },
          {
            tag: 'signe de f′ — trinôme de coefficient 3 > 0',
            text: '$f\'(x) > 0$ avant $1-\\sqrt{2}$, $f\'(x) < 0$ entre les racines, $f\'(x) > 0$ après $1+\\sqrt{2}$',
          },
          {
            tag: 'valeurs exactes de f (avec x = 1 + u, u² = 2)',
            text: '$f(1+u) = -4 - 6u + u^3 = -4 - 4u$ ⟹ $f(1-\\sqrt{2}) = -4+4\\sqrt{2}$ et $f(1+\\sqrt{2}) = -4-4\\sqrt{2}$',
          },
        ],
        result: {
          tag: 'classement',
          text:
            'maximum local en $x = 1-\\sqrt{2}$ ($f = -4+4\\sqrt{2} \\approx 1{,}66$) ; minimum local en $x = 1+\\sqrt{2}$ ($f = -4-4\\sqrt{2} \\approx -9{,}66$). Les valeurs approchées ne servent qu\'à placer les points.',
        },
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — fonction rationnelle : domaine et colonnes ∄',
        blocks: [
          {
            kind: 'para',
            text: 'Étudie les extremums de $f(x) = \\dfrac{4}{(x-1)^2 - 4}$.',
          },
          {
            kind: 'para',
            text:
              '**Domaine** : $(x-1)^2 - 4 = 0 \\iff x - 1 = \\pm 2 \\iff x = -1$ ou $x = 3$, donc ' +
              '$\\text{dom}\\, f = \\mathbb{R} \\setminus \\{-1\\,;3\\}$.',
          },
          {
            kind: 'para',
            text:
              '**Dérivée** (règle de $\\frac{1}{u}$, avec $u = (x-1)^2 - 4$ et $u\' = 2(x-1)$) : ' +
              '$f\'(x) = \\dfrac{-4 \\cdot 2(x-1)}{\\left((x-1)^2-4\\right)^2} = \\dfrac{-8(x-1)}{\\left((x-1)^2-4\\right)^2}$. ' +
              'Le dénominateur est un carré, positif sur le domaine : f′ a le signe de $-8(x-1)$, ' +
              'et s\'annule seulement en $x = 1$.',
          },
          {
            kind: 'signTable',
            caption: 'Signe de f′(x) et variations de f',
            rows: [
              {
                label: 'x',
                cells: [
                  { text: '−∞', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '−1', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '1', tone: 'zero' },
                  { text: '', tone: 'plain' },
                  { text: '3', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '+∞', tone: 'plain' },
                ],
              },
              {
                label: 'Signe de f′(x)',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '+', tone: 'pos' },
                  { text: '∄', tone: 'plain' },
                  { text: '+', tone: 'pos' },
                  { text: '0', tone: 'zero' },
                  { text: '−', tone: 'neg' },
                  { text: '∄', tone: 'plain' },
                  { text: '−', tone: 'neg' },
                  { text: '', tone: 'plain' },
                ],
              },
              {
                label: 'Variations de f',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '↗', tone: 'plain' },
                  { text: '∄', tone: 'plain' },
                  { text: '↗', tone: 'plain' },
                  { text: 'max (−1)', tone: 'zero' },
                  { text: '↘', tone: 'plain' },
                  { text: '∄', tone: 'plain' },
                  { text: '↘', tone: 'plain' },
                  { text: '', tone: 'plain' },
                ],
              },
            ],
          },
          {
            kind: 'para',
            text:
              'Un seul extremum : un maximum local en $x = 1$, $f(1) = \\dfrac{4}{-4} = -1$. Aux ' +
              'colonnes $-1$ et $3$, f n\'existe pas : ∄ sur chaque ligne, jamais de flèche qui les enjambe.',
          },
        ],
      },
      {
        kind: 'application',
        titre: "Trouver le moment où un médicament agit le plus fort",
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (t) => (10 * t) / (t * t + 4), tone: 'accent' }],
            xMin: 0,
            xMax: 12,
            xTicks: [2, 4, 6, 8, 10, 12],
            yTicks: [2.5],
            fixedYRange: { min: 0, max: 3 },
            points: [{ x: 2, y: 2.5, label: 'pic — concentration max', tone: 'good', labelPos: 'above' }],
            xAxisLabel: 'temps depuis la prise (h)',
            yAxisLabel: 'concentration C(t)',
            caption:
              'Modèle simplifié $C(t)=\\dfrac{10t}{t^2+4}$. Par la règle du quotient, $C\'(t)=\\dfrac{10(4-t^2)}{(t^2+4)^2}$. Elle s\'annule en t = 2 h et passe de + à − : pic de concentration $C(2)=2{,}5$, puis élimination.',
          },
        ],
        text:
          'Après la prise d\'un médicament par la bouche, sa concentration $C(t)$ dans le sang augmente d\'abord : le corps l\'absorbe. La concentration, c\'est la quantité de médicament par litre de sang. Elle atteint un pic, puis diminue : le corps élimine le médicament. À ce pic, le médicament est le plus efficace, mais il risque aussi le plus de provoquer des effets secondaires. Ce pic est exactement un extremum local de $C(t)$. Les spécialistes des médicaments le trouvent en résolvant $C\'(t)=0$. Ils vérifient ensuite que $C\'$ change bien de signe autour de cette solution : c\'est la méthode de ce point. Ce calcul fixe le temps entre deux prises du médicament. Il doit être assez court pour que la concentration reste efficace. Il doit aussi être assez long pour éviter une accumulation dangereuse.',
        domaines: ['Pharmacologie', 'Médecine'],
      },
      {
        kind: 'entrainement',
        title: 'Étude locale (extremums et points critiques)',
        generatorId: '56gen87',
        description: [
          'Résous f′(x)=0 : solutions entières, solution double ou avec une racine carrée. Dresse le tableau de signes, avec les colonnes ∄ d\'une fonction rationnelle. Classe ensuite chaque point critique. En niveau avancé, même étude sur f″ : concavité (∪/∩) et points d\'inflexion.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 87. Étude locale (extremums et points critiques) »',
      },
      // ⟨à rédiger (R2) : exercice 21 (1 à 4) en liste courte de natures (calculs.py : x³ − 3x² − 9x + 1 max en −1,
      //   min en 3 ; x ⁄ (x² + 1) min en −1, max en 1 ; 2x⁴ − 3x² max en 0, min en ±√3⁄2 ; x² + 1⁄x min en 1⁄∛2) ;
      //   le sous-titre copié « … dérivée seconde » est à raccourcir (le tableau de f″ est parti au point 9).⟩
      // (copié de la 5e (4h), point 10 « extrema-bornes », blocs 0, 1, 2, 3, 4, 5, 6, 7)
      { kind: 'video', title: 'Extrema sur un intervalle fermé : comparer extremums locaux et valeurs aux bornes', youtubeId: 'qyRa-UM5VS0' },
      {
        kind: 'attention',
        label: 'Sur un intervalle fermé, l\'extremum ABSOLU n\'est pas toujours un extremum LOCAL',
        text:
          'Sur ℝ tout entier (voir plus haut dans ce point), le domaine « part à l\'infini ». Mais sur un intervalle **fermé et borné** [a;b], la fonction a aussi une valeur **en** a et **en** b. Un intervalle fermé contient ses deux bornes, ses deux extrémités a et b. L\'extremum absolu est la plus grande (ou la plus petite) valeur sur tout l\'intervalle. Il peut très bien se trouver à une borne, même si aucun extremum local n\'y est présent ! Comparer les valeurs aux bornes n\'est **jamais** facultatif.',
      },
      {
        kind: 'methode',
        label: 'Trouver l\'extremum absolu sur [a;b]',
        items: [
          'Trouve tous les extremums locaux **à l\'intérieur** de ]a;b[ (comme plus haut dans ce point).',
          'Calcule f(a) et f(b) : les valeurs **aux** bornes.',
          'Compare **toutes** ces valeurs ensemble : extremums locaux, f(a), f(b). Le maximum absolu est la plus grande, le minimum absolu la plus petite, **où qu\'elle se trouve**.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'maximum et minimum absolus sur un intervalle fermé',
        formula: '$f(t) = t^3-6t^2+9t+2$ sur l\'intervalle fermé $[0\\,;5]$. Détermine le maximum et le minimum absolus.',
        steps: [
          { tag: 'dériver et résoudre f′(t)=0', text: '$f\'(t) = 3t^2-12t+9 = 3(t-1)(t-3) = 0 \\iff t=1$ ou $t=3$ (tous deux dans $]0\\,;5[$)' },
          { tag: 'classer les extremums locaux', text: '$f(1) = 1-6+9+2 = 6$ (max local) ; $f(3) = 27-54+27+2 = 2$ (min local)' },
          { tag: 'valeurs AUX BORNES — jamais oubliées', text: '$f(0) = 2$ ; $f(5) = 125-150+45+2 = 22$' },
        ],
        result: {
          tag: 'comparaison de TOUTES les valeurs : 2, 6, 2, 22',
          text: 'Maximum **absolu** = 22, atteint en t=5 (à la borne !), bien plus grand que le maximum local (6). Minimum **absolu** = 2, atteint à la fois en t=0 **et** en t=3 (égalité entre une borne et un extremum local).',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (t) => t * t * t - 6 * t * t + 9 * t + 2, tone: 'accent', xMin: 0, xMax: 5 },
            { fn: () => 2, tone: 'faint', xMin: 0, xMax: 3 },
          ],
          xMin: -0.4,
          xMax: 5.4,
          xTicks: [],
          fixedYRange: { min: -1, max: 24 },
          points: [
            { x: 1, y: 6, label: 'max local (1;6)', tone: 'good', labelPos: 'above' },
            { x: 3, y: 2, label: 'min local (3;2)', tone: 'bad', labelPos: 'below' },
            { x: 0, y: 2, label: 'f(0)=2', tone: 'bad', labelPos: 'left' },
            { x: 5, y: 22, label: 'f(5)=22 (MAXIMUM ABSOLU)', tone: 'accent', labelPos: 'left' },
          ],
          xAxisLabel: 't',
          yAxisLabel: 'f(t)',
          caption:
            '$f(t)=t^3-6t^2+9t+2$ sur $[0\\,;5]$ — le maximum local (t=1, f=6) n\'est **pas** le maximum absolu ! Celui-ci se trouve à la borne t=5 (f=22). Le minimum absolu, lui, est atteint à la fois en t=0 et en t=3 (valeur commune 2).',
        },
      },
      {
        kind: 'featureTable',
        headers: ['t', '0 (borne)', '1', '3', '5 (borne)'],
        rows: [
          ['f(t)', '2', '6 (max local)', '2 (min local)', '22'],
          ['Statut', 'min absolu (ex æquo)', '—', 'min absolu (ex æquo)', 'MAX ABSOLU'],
        ],
      },
      {
        kind: 'piege',
        label: 'S\'arrêter au tableau de signes de f′ sans regarder les bornes',
        text:
          'Le tableau de signes de f′ répond correctement « $f(1)=6$ est un maximum **local** ». Mais conclure « donc le maximum de f sur $[0\\,;5]$ est 6 » est **faux** ici. En effet, $f(5)=22$ dépasse largement cette valeur ! Sur un intervalle borné, la comparaison finale aux bornes n\'est jamais une formalité. Cette étape peut renverser la conclusion.',
      },
      {
        kind: 'astuce',
        label: 'Dresse une liste unique de candidats avant de comparer',
        text:
          'Regroupe **toujours** dans une seule liste les valeurs aux extremums locaux **et** aux deux bornes. Compare cette liste d\'un coup d\'œil. Le plus grand nombre est le maximum absolu, le plus petit le minimum absolu. Il n\'y a ni exception ni cas particulier à retenir.',
      },
      {
        kind: 'atelier',
        tag: 'extrema-bornes-widget',
        label: 'Manipule toi-même : le basculement vers la borne',
        caption:
          'Choisis une fonction, puis déplace les bornes a et b. Le tableau liste tous les candidats : les extremums locaux à l\'intérieur de [a ; b] et les valeurs aux deux bornes. Le maximum et le minimum absolus sont simplement le plus grand et le plus petit de ces nombres. Ils peuvent se trouver à une borne.',
      },
      // ⟨à rédiger (R2) : exercice 39 (lac : T(θ) = 0,8 cos θ + 0,4θ ; T′ = 0 en π⁄6 donne un MAXIMUM ≈ 0,902 h ; le
      //   plus rapide est tout à pied, π⁄5 ≈ 0,628 h — piège parfait « point critique ≠ solution ») ; exercice 43
      //   (électricité : f′(t) = −9t(t − 3)(t − 7), minimum 5 617,25 MW à 15 h, maximum absolu 6 097,25 MW à 19 h).⟩
      // (copié de la 5e (4h), point 10 « extrema-bornes », blocs 8)
      {
        kind: 'entrainement',
        title: 'Extrema en contexte borné',
        generatorId: '56gen88',
        description: [
          'Sur un intervalle fermé [0 ; T] : dérive, résous f′(t)=0 et dresse le tableau de signes (de 0 à T). Calcule f aux points critiques et aux deux bornes. Trouve ensuite le maximum et le minimum absolus parmi toutes ces valeurs.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 88. Extrema en contexte borné »',
      },
      // ⟨fin-point extremums-etude-locale⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 9 — Concavité, dérivée seconde et point d'inflexion (manuel : exploration 14 p. 207–208, synthèse 14 p. 223–224, exercices 11, 21, 23 p. 232–241).
  {
    id: 'concavite-inflexion',
    number: 9,
    title: 'Concavité, dérivée seconde et point d\'inflexion',
    kicker: 'concavité vers le haut ⟺ f′ croissante ; signe de f″ ; point d\'inflexion (même à tangente verticale)',
    titreCourt: 'Concavité',
    partie: 'Étudier une fonction avec ses dérivées',
    // ⟨à rédiger (R2) : `essentiel` (1 à 3 phrases), `enTroisPhrases` (exactement 3), 2 à 4 `cartes`.⟩
    blocks: [
      // ⟨à rédiger (R2) : exploration 14 (position des tangentes : au-dessus ⁄ en dessous de la courbe) ; synthèse
      //   14 — définitions 6.19 et 6.20 (concavité tournée vers le haut ⁄ le bas ⟺ f′ croissante ⁄ décroissante sur
      //   I), 6.21 (point d'inflexion : f continue en a, tangente éventuellement verticale, la concavité change de
      //   sens) ; dérivée seconde f″ et les trois règles a–c justifiées par 6.19 + le théorème 6.18 du point 7 ;
      //   remarque : le point A de la figure 29 (point 6) est un point d'inflexion à tangente verticale ;
      //   vocabulaire de la 4h « convexe ⁄ concave » relié à « concavité tournée vers le haut ⁄ le bas ».⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 4, 6, 9)
      {
        kind: 'rappel',
        label: 'Rappel — signe de f″ ⟺ concavité de f',
        items: [
          'f″ est la dérivée de f′ : c\'est la **dérivée seconde** de f. $f\'\'(x) > 0$ sur un intervalle ⟹ f est **convexe** (symbole ∪). La courbe a la forme d\'un « bol » et reste au-dessus de chacune de ses tangentes.',
          '$f\'\'(x) < 0$ sur un intervalle ⟹ f est **concave** (symbole ∩). La courbe a la forme d\'un « dôme » et reste en dessous de chacune de ses tangentes.',
          'Un **point d\'inflexion** est un point où f″ **change de signe**. La courbe y traverse sa tangente : elle passe d\'une forme (bol ou dôme) à l\'autre.',
        ],
      },
      {
        kind: 'atelier',
        tag: 'f-fprime-fseconde-widget',
        label: 'Manipule toi-même : f, f′ et f″ côte à côte',
        caption:
          'Fais glisser x. La pente de la tangente à f (violet) est exactement la hauteur du point sur f′. Le signe de f″ donne la forme de f (vert : convexe ∪, orange : concave ∩). Mode « devine f′ » : esquisse f′ avant de la révéler. Mode « lecture inverse » : retrouve les variations de f à partir de f′ seule (comme au point 10).',
      },
      {
        kind: 'astuce',
        label: 'Lire d\'abord f′, puis seulement f″',
        text:
          'Ne mélange jamais les deux lectures. Le signe de f′ renseigne sur la **direction** de la courbe (monte/descend). Le signe de f″ renseigne sur sa **forme** (bol/dôme). Un extremum se lit sur f′, un point d\'inflexion se lit sur f″. Jamais l\'inverse !',
      },
      // (copié de la 5e (4h), point 5 « etude-locale », blocs 10)
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — tableau de f″ : concavité et point d\'inflexion',
        blocks: [
          {
            kind: 'para',
            text:
              'Reprends $f(x) = x^3 - 3x^2 - 3x + 1$ : $f\'(x) = 3x^2 - 6x - 3$, donc ' +
              '$f\'\'(x) = 6x - 6$, qui s\'annule en $x = 1$.',
          },
          {
            kind: 'signTable',
            caption: 'Signe de f″(x) et concavité de f (∪ convexe, ∩ concave, PI = point d\'inflexion)',
            rows: [
              {
                label: 'x',
                cells: [
                  { text: '−∞', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '1', tone: 'zero' },
                  { text: '', tone: 'plain' },
                  { text: '+∞', tone: 'plain' },
                ],
              },
              {
                label: 'Signe de f″(x)',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '−', tone: 'neg' },
                  { text: '0', tone: 'zero' },
                  { text: '+', tone: 'pos' },
                  { text: '', tone: 'plain' },
                ],
              },
              {
                label: 'Concavité de f',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '∩', tone: 'plain' },
                  { text: 'PI (−4)', tone: 'zero' },
                  { text: '∪', tone: 'plain' },
                  { text: '', tone: 'plain' },
                ],
              },
            ],
          },
          {
            kind: 'para',
            text:
              'f″ change de signe en 1 : la courbe passe de concave (∩) à convexe (∪). Point d\'inflexion (PI) en $(1\\,;f(1)) = (1\\,;-4)$. Un zéro de f″ sans changement de signe ne serait **pas** un point d\'inflexion (exemple : $x^4$ en 0).',
          },
        ],
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 13)
      {
        kind: 'application',
        titre: "Trouver le moment où une épidémie progresse le plus vite",
        illustrations: [
          {
            kind: 'curvePlot',
            curves: [{ fn: (t) => 10 / (1 + Math.exp(-1.2 * (t - 5))), tone: 'accent' }],
            xMin: 0,
            xMax: 10,
            xTicks: [5, 10],
            yTicks: [5, 10],
            points: [{ x: 5, y: 5, label: "point d'inflexion", tone: 'good', labelPos: 'right' }],
            xAxisLabel: 'temps (semaines)',
            yAxisLabel: 'personnes touchées N(t) (milliers)',
            caption:
              'Le nombre total de personnes touchées N(t). La courbe monte de plus en plus vite (convexe), puis de moins en moins vite (concave). Le point d\'inflexion, en t = 5 semaines, est le moment où l\'épidémie progresse le plus vite.',
          },
          {
            kind: 'curvePlot',
            curves: [
              {
                fn: (t) => (12 * Math.exp(-1.2 * (t - 5))) / Math.pow(1 + Math.exp(-1.2 * (t - 5)), 2),
                tone: 'good',
              },
            ],
            xMin: 0,
            xMax: 10,
            xTicks: [5, 10],
            yTicks: [3],
            points: [{ x: 5, y: 3, label: 'pic des nouveaux cas', tone: 'good', labelPos: 'above' }],
            xAxisLabel: 'temps (semaines)',
            yAxisLabel: "nouveaux cas N'(t) (milliers par semaine)",
            caption:
              'Les nouveaux cas N\'(t) : leur **maximum** tombe en t = 5 semaines. C\'est le même instant que le point d\'inflexion de N(t), lu cette fois comme un sommet sur la courbe de N\'.',
          },
        ],
        text:
          'Pendant une épidémie, le nombre total de personnes touchées $N(t)$ augmente d\'abord lentement, puis de plus en plus vite. Ensuite, il ralentit quand une grande partie de la population est protégée : c\'est une courbe en S. Le nombre de **nouveaux cas** par semaine est sa dérivée $N\'(t)$. Le moment où ces nouveaux cas sont les plus nombreux, c\'est le « pic » de l\'épidémie. C\'est un maximum de $N\'$, donc un point d\'inflexion de $N$. On le repère par le changement de signe de $N\'\'(t)$. C\'est la même lecture que tu viens de faire sur f′ et f″. Les épidémiologistes, les spécialistes des épidémies, surveillent de près ce point. Tant que $N\'\'(t) > 0$, l\'épidémie accélère. Dès que $N\'\'(t) < 0$, elle ralentit, même si le nombre total de cas augmente encore.',
        domaines: ['Santé publique', 'Biologie'],
      },
      // ⟨à rédiger (R2) : exercice 11 (six graphiques, six expressions, six informations sur les signes de f′ et f″)
      //   en `featureTable` ou exemple court ; exercice 23 (esquisser localement avec f, f′, f″ : a. √x + x − 7 sur
      //   [1,7 ; 2,3] ; c. ∛x + x⁄2 − 5 près de 0 : inflexion à tangente verticale ; e. f(0) = 2, f′(0) = 1, f″(0) =
      //   2 ; ⚠ f. donne f(−1), f′(−1), f″(−1) « sur [0 ; 2] » : intervalle à corriger en [−2 ; 0]).⟩
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 15)
      {
        kind: 'entrainement',
        title: 'Association graphique/mots ↔ signe de f′/f″',
        generatorId: '56gen89',
        description: [
          'Associe un graphique de f à son graphique de f′, ou à une description de f′/f″ en mots. Tu reconnais directement le lien entre le signe de la dérivée et l\'allure de la courbe. Sur des polynômes, des fonctions rationnelles, des racines et des sinus. En niveau avancé : points anguleux, rebroussements et tangentes verticales.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 89. Association graphique/mots ↔ signe de f′/f″ »',
      },
      {
        kind: 'entrainement',
        title: 'Points critiques : extremum, inflexion ou point non dérivable',
        generatorId: '56gen105',
        description: [
          'Calcule f′ et trouve les réels où f′ s\'annule ou n\'existe pas. Dis ensuite ce qui s\'y passe : maximum, minimum, inflexion, point anguleux, rebroussement ou tangente verticale. Aussi : f″ et les points d\'inflexion.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 105. Points critiques : extremum, inflexion ou point non dérivable »',
      },
      // ⟨fin-point concavite-inflexion⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 10 — Lire f, f′ et f″ sur un graphique (manuel : exercices 9, 12, 18, 24 p. 231–242).
  {
    id: 'lecture-graphique-fprime',
    number: 10,
    title: 'Lire f, f′ et f″ sur un graphique',
    kicker: 'variations, extremums, concavité lus sans calcul ; du graphique de f à celui de f′, et inversement',
    titreCourt: 'Lecture graphique',
    partie: 'Étudier une fonction avec ses dérivées',
    // ⟨à revoir (R2) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 6 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      'La courbe monte : f′ > 0. Elle descend : f′ < 0. Elle change de direction en un sommet lisse : c\'est un extremum, où f′ vaut 0 et change de signe.',
      'Forme de bol : convexe, f″ > 0. Forme de dôme : concave, f″ < 0. Le passage de l\'un à l\'autre est un point d\'inflexion.',
      'Sur le graphique de f′, un zéro où f′ change de signe donne un extremum de f. Un extremum de f′ donne un point d\'inflexion de f.',
    ],
    enTroisPhrases: [
      'On lit le signe de $f\'$ et de $f\'\'$ sur la courbe de $f$.',
      'La courbe monte : $f\' > 0$ ; elle descend : $f\' < 0$ ; en un sommet lisse, $f\'$ vaut 0.',
      'Forme de bol : $f\'\' > 0$ ; forme de dôme : $f\'\' < 0$.',
    ],
    cartes: [
      { question: 'Où est l\'erreur ? « La courbe ralentit sa montée : c\'est un maximum. »', reponse: 'Un extremum demande un changement de **direction**. Une pente qui diminue en restant positive n\'est qu\'un changement de concavité.' },
      { question: 'Le graphique de f′ coupe l\'axe en $-1$, en passant de + à −. Que fait f en $-1$ ?', reponse: 'f passe de croissante à décroissante : maximum local en $-1$.' },
      { question: 'Le graphique de f′ atteint son minimum en $x = \\frac{1}{2}$. Qu\'en déduis-tu pour f ?', reponse: 'Un point d\'inflexion en $x = \\frac{1}{2}$ : f′ décroît puis croît, f passe de concave à convexe.' },
      { question: 'Tangente horizontale en C, courbe croissante des deux côtés : C est-il un extremum ?', reponse: 'Non : $f\'(C) = 0$, mais f′ ne change pas de signe.' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#lecture-graphique', poids: 'utile', rappel: 'Sur un graphique : une verticale le long de laquelle la courbe part vers ±∞ (un seul côté suffit), une horizontale ou une oblique que la courbe rejoint aux extrémités.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 6 « lecture-graphique-derivees », blocs 0, 1, 2, 3, 4, 5, 6, 7, 8)
      { kind: 'video', title: 'Lecture graphique : variations, extremums, concavité et points d\'inflexion sans calcul', youtubeId: '3OzjZmJUmCU' },
      {
        kind: 'para',
        text:
          'Toutes les notions des points 4 et 5 se lisent directement sur un graphique de f. Tu n\'as besoin de calculer **aucune** dérivée : il suffit de reconnaître les formes.',
      },
      {
        kind: 'methode',
        label: 'Ce qu\'il faut repérer sur un graphique de f',
        items: [
          'La courbe **monte** ⟹ f′>0 sur cet intervalle. La courbe **descend** ⟹ f′<0.',
          'Un sommet (pic ou creux), là où la courbe change de direction ⟹ extremum local. Si la courbe est lisse en ce point, f′ y vaut 0 et change de signe. En un point anguleux, f′ n\'existe pas (point 6).',
          'La courbe a la forme d\'un « bol » (au-dessus de ses tangentes) ⟹ convexe, f″>0. La forme d\'un « dôme » (en dessous de ses tangentes) ⟹ concave, f″<0.',
          'Le point où la courbe passe de « bol » à « dôme » (ou l\'inverse) ⟹ point d\'inflexion.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'lecture directe, aucune formule donnée',
        formula: 'Le graphique ci-dessous représente une fonction f (sa formule n\'est pas donnée, exprès). Décris ses variations, ses extremums et sa concavité, uniquement par lecture.',
        steps: [
          { tag: 'variations — lues directement', text: 'f décroît avant A, croît entre A et B, décroît après B' },
          { tag: 'extremums — aux changements de direction', text: 'A est un minimum local (creux) ; B est un maximum local (pic)' },
        ],
        result: {
          tag: 'concavité — forme de la courbe',
          text:
            '« bol » (convexe, f″>0) à gauche du point orange, « dôme » (concave, f″<0) à droite. Ce point orange est donc un point d\'inflexion : aucun calcul n\'est nécessaire pour l\'affirmer.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => -(x * x * x) + 3 * x, tone: 'bad', xMax: -1 },
            { fn: (x) => -(x * x * x) + 3 * x, tone: 'good', xMin: -1, xMax: 1 },
            { fn: (x) => -(x * x * x) + 3 * x, tone: 'bad', xMin: 1 },
          ],
          xMin: -2.5,
          xMax: 2.5,
          xTicks: [],
          fixedYRange: { min: -3.5, max: 3.5 },
          points: [
            { x: -1, y: -2, label: 'A', tone: 'bad', labelPos: 'below' },
            { x: 1, y: 2, label: 'B', tone: 'good', labelPos: 'above' },
            { x: 0, y: 0, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: 'graphique de f — points A et B à identifier par simple lecture, sans formule ni calcul',
        },
      },
      {
        kind: 'attention',
        label: 'Un simple changement de pente n\'est pas un extremum',
        text:
          'Une courbe peut ralentir sa montée : sa pente diminue mais reste positive. Elle ne s\'arrête pas et ne redescend pas. Ce n\'est **pas** un extremum, juste un changement de concavité ! Un extremum demande un vrai changement de **direction** : la courbe monte puis redescend, ou l\'inverse. Un simple changement de vitesse ne suffit jamais.',
      },
      {
        kind: 'exemple',
        badge: 'un point critique qui n\'est PAS un extremum, à la lecture seule',
        formula: 'Second graphique de f (formule toujours non donnée). Au point C, la tangente est horizontale — est-ce pour autant un extremum ?',
        steps: [
          {
            tag: 'variations — lues directement',
            text: 'f croît **avant** C, et croît **encore** après C : aucun changement de direction nulle part',
          },
        ],
        result: {
          tag: 'conclusion',
          text:
            'la tangente en C est bien horizontale (f′(C)=0). Mais ce n\'est **pas** un extremum : la courbe ralentit un instant, puis repart exactement dans le même sens. C\'est le piège décrit dans l\'encadré ci-dessus, repéré ici par simple lecture, sans aucun calcul.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x * x * x, tone: 'accent', xMin: -1.6, xMax: 1.6 },
            { fn: () => 0, tone: 'good', xMin: -0.5, xMax: 0.5 },
          ],
          xMin: -1.8,
          xMax: 1.8,
          xTicks: [],
          fixedYRange: { min: -4.5, max: 4.5 },
          points: [{ x: 0, y: 0, label: 'C : tangente horizontale', tone: 'accent', labelPos: 'above' }],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            'graphique de f : la courbe est **toujours** croissante, même de chaque côté du point C. En C, la tangente est un instant horizontale.',
        },
      },
      {
        kind: 'astuce',
        label: 'Suis le doigt le long de la courbe, de gauche à droite',
        text:
          'Balaie la courbe de gauche à droite en observant si elle monte ou descend. Chaque ' +
          'changement de direction est un extremum à noter. Chaque changement de courbure ' +
          '(bol ↔ dôme) est un point d\'inflexion à noter. Une lecture systématique évite ' +
          'd\'en oublier un.',
      },
      {
        kind: 'exemple',
        badge: "lire le graphique de f′ pour retrouver f",
        formula:
          'Le graphique ci-dessous est celui de la **dérivée** $f\'(x) = x^2-x-2$. C\'est une parabole (une courbe en forme de U) qui coupe l\'axe en $-1$ et en $2$. Sans chercher f, déduis-en les variations de f, ses extremums et sa concavité.',
        steps: [
          {
            tag: "signe de f′ — courbe au-dessus ou en dessous de l'axe",
            text: "$f' > 0$ sur $]-\\infty\\,;-1[$ et sur $]2\\,;+\\infty[$ ; $f' < 0$ sur $]-1\\,;2[$",
          },
          {
            tag: 'variations de f',
            text: "f croît, décroît, puis croît : maximum local en $x = -1$, minimum local en $x = 2$ (f′ y change de signe)",
          },
          {
            tag: "concavité — f′ descend ou monte",
            text: "$f'$ décroît avant son sommet $x = \\frac{1}{2}$ et croît après : $f'' < 0$ puis $f'' > 0$, donc f est concave puis convexe",
          },
        ],
        result: {
          tag: "point d'inflexion",
          text:
            'en $x = \\frac{1}{2}$, là où le graphique de $f\'$ atteint son minimum. À retenir : un **zéro** de $f\'$ donne un extremum de f. Un **extremum** de $f\'$ donne un point d\'inflexion de f.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => x * x - x - 2, tone: 'good' }],
          xMin: -2.5,
          xMax: 3.5,
          xTicks: [-1, 0.5, 2],
          fixedYRange: { min: -3, max: 5 },
          points: [
            { x: -1, y: 0, label: '−1', tone: 'accent', labelPos: 'above' },
            { x: 2, y: 0, label: '2', tone: 'accent', labelPos: 'above' },
            { x: 0.5, y: -2.25, label: "minimum de f′", tone: 'good', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: "f′(x)",
          caption:
            "Attention : c'est le graphique de f′ (pas de f). Ses zéros donnent les extremums de f, " +
            "son minimum le point d'inflexion de f.",
        },
      },
      {
        kind: 'atelier',
        tag: 'fprime-vers-f-widget',
        label: 'Manipule toi-même : du graphique de f′ à la courbe de f',
        caption:
          'Règle la parabole de $f\'$ (sens et zéros). Puis prédis, intervalle par intervalle, si f est croissante ou décroissante, et si elle est convexe ou concave. « Afficher f » révèle la courbe et juge chaque réponse. Essaie deux zéros égaux : $f\'$ s\'annule sans changer de signe.',
      },
      // ⟨à rédiger (R2) : exercice 24 a (tracer l'allure de f′ depuis f : pentes nulles, pentes lues sur le
      //   quadrillage, figures 65–66 refaites) et 24 b (de f′ à f avec f(0) = 1, f(2) = −1⁄3) ; exercice 18 (quatre
      //   graphiques ↔ 6x − 3x², −2x, −1, 2x − 1, justifier) ; exercice 9 (associer fonctions et dérivées).⟩
      // (copié de la 5e (4h), point 6 « lecture-graphique-derivees », blocs 9, 10)
      {
        kind: 'entrainement',
        title: 'Lecture graphique — dérivées et applications',
        generatorId: '56gen90',
        description: [
          'Un graphique de f est affiché. Lis ses asymptotes, repère ses extremums, ses paliers et ses points d\'inflexion. Déduis-en le signe de f′ et de f″ (concavité). Aucun calcul, sans calculatrice.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 90. Lecture graphique — dérivées et applications »',
      },
      {
        kind: 'entrainement',
        title: 'Du graphique de f′ aux variations de f',
        generatorId: '56gen91',
        description: [
          'Seul le graphique de f′ est donné. Déduis-en le signe de f′ et les extremums de f (attention aux zéros sans changement de signe). Trouve aussi sa concavité et ses points d\'inflexion.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 91. Du graphique de f′ aux variations de f »',
      },
      // ⟨fin-point lecture-graphique-fprime⟩
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════════════════════
  // Point 11 — Étudier une fonction ; fonctions à paramètres (manuel : exercices 12, 25, 26, 29 a, 47, 48, 49 p. 233–254).
  {
    id: 'etude-complete-derivees',
    number: 11,
    title: 'Étudier une fonction ; fonctions à paramètres',
    kicker: 'domaine, limites et asymptotes, f′ et variations, f″ et concavité, tableau récapitulatif, graphique ; paramètres',
    titreCourt: 'Étude complète',
    partie: 'Étudier une fonction avec ses dérivées',
    // ⟨à revoir (R2) : `essentiel`, `enTroisPhrases` et `cartes` copiés du point 7 de la 4h ; les ajuster au contenu
    //   de CE point (ajouts du manuel 6h, blocs déplacés).⟩
    essentiel: [
      'Ordre fixe : domaine → limites et asymptotes → f′ et son signe → variations et extremums → f″ et concavité → coordonnées des points remarquables → synthèse et graphique.',
      'Jamais de point d\'inflexion en une valeur exclue : $f(x) = (x-1)+\\dfrac{4}{x-1}$ est concave puis convexe, sans point d\'inflexion.',
    ],
    enTroisPhrases: [
      'On fait l\'étude complète d\'une fonction, jusqu\'à son graphique.',
      'Ordre fixe : domaine, limites, $f\'$ et variations, $f\'\'$ et concavité, puis synthèse.',
      'Jamais de point d\'inflexion en une valeur exclue du domaine.',
    ],
    cartes: [
      { question: '$f(x) = (x-1)+\\dfrac{4}{x-1}$ : quelles asymptotes ?', reponse: 'Verticale $x = 1$ et oblique $y = x-1$.' },
      { question: 'Où est l\'erreur ? « f″ change de signe en 1, valeur exclue du domaine : point d\'inflexion en 1. »', reponse: 'f n\'est pas définie en 1 : il n\'y a pas de point d\'inflexion.' },
      { question: 'Extremums de $f(x) = x^3-3x^2+4$ ?', reponse: '$f\'(x) = 3x(x-2)$ : maximum local $(0\\,;4)$, minimum local $(2\\,;0)$.' },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#etude-fonction', poids: 'indispensable', rappel: 'Dans l\'ordre : domaine ; pour chaque valeur exclue, teste le numérateur ; degrés ; limites à chaque borne ; recoupement ; synthèse. Un point vide n\'est **pas** une asymptote verticale : si le numérateur s\'annule aussi, on simplifie et la limite est finie.' },
      { cible: '5e-6h/limites-et-asymptotes#asymptotes-cauchy', poids: 'indispensable', rappel: 'Asymptote oblique $y = mx + p$ : $m = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{f(x)}{x}$, puis $p = \\lim\\limits_{x \\to \\pm\\infty} [f(x) - mx]$ ; ou la division euclidienne : l\'asymptote est le quotient, jamais le reste.' },
    ],
    blocks: [
      // (copié de la 5e (4h), point 7 « etudier-fonction », blocs 0, 1, 2, 3, 4, 5, 6)
      { kind: 'video', title: 'Étudier une fonction : démarche complète, tableau de variations, asymptotes et synthèse', youtubeId: 'R-cGVkXmkxI' },
      {
        kind: 'para',
        text:
          'L\'étude complète d\'une fonction réunit **tout** ce qui précède, dans un ordre fixe. Pour les limites et les asymptotes, elle reprend directement les techniques de [[5e-6h/limites-et-asymptotes#etude-fonction]]. Une asymptote est une droite dont la courbe se rapproche de plus en plus. Cela arrive quand x tend vers l\'infini ou vers une valeur exclue.',
      },
      {
        kind: 'methode',
        label: 'La démarche complète, dans l\'ordre',
        items: [
          '**Domaine** — exclus les valeurs où f n\'existe pas (dénominateur nul, etc.).',
          '**Limites aux bornes du domaine et asymptotes** — techniques de [[5e-6h/limites-et-asymptotes#etude-fonction]].',
          '**Dérivée** f′(x) et son **signe** — tableau de signes complet, y compris les colonnes ∄.',
          '**Variations et extremums** — lus directement sur le tableau de signes de f′.',
          '**Dérivée seconde** f″(x) et son signe — concavité (∪ convexe, ∩ concave) et points d\'inflexion. Ils se trouvent là où f″ change de signe, jamais en une valeur exclue.',
          '**Coordonnées des points remarquables** — calcule f(a) pour chaque extremum et chaque ' +
            'point d\'inflexion.',
          '**Synthèse et graphique** — domaine, tableau complet, asymptotes, points remarquables ' +
            'placés, puis allure de la courbe.',
        ],
      },
      {
        kind: 'exemple',
        badge: 'étude complète — fonction rationnelle avec asymptote oblique',
        formula: '$f(x) = (x-1) + \\dfrac{4}{x-1} = \\dfrac{x^2-2x+5}{x-1}$. Mène l\'étude complète de f.',
        steps: [
          { tag: '1. domaine', text: '$x-1=0 \\iff x=1$ ⟹ $\\text{dom}\\, f = \\mathbb{R} \\setminus \\{1\\}$' },
          {
            tag: '2. asymptote verticale — x=1 (numérateur en x=1 : 1−2+5=4≠0, vraie asymptote)',
            text: '$\\displaystyle\\lim_{x \\to 1^-} f(x) = -\\infty$ ; $\\displaystyle\\lim_{x \\to 1^+} f(x) = +\\infty$',
          },
          { tag: 'asymptote oblique — le terme 4 / (x−1) tend vers 0 à l\'infini', text: '$y = x - 1$' },
          { tag: '3. dériver', text: '$f\'(x) = 1 - \\dfrac{4}{(x-1)^2}$' },
          { tag: 'zéros de f′ — résoudre f′(x)=0', text: '$1 = \\dfrac{4}{(x-1)^2} \\iff (x-1)^2 = 4 \\iff x-1 = \\pm 2 \\iff x = -1$ ou $x = 3$' },
          {
            tag: 'signe de f′ — test en x=−2, x=0, x=2, x=4',
            text: '$f\'(-2)=1-\\frac{4}{9}>0$ ; $f\'(0)=1-4<0$ ; $f\'(2)=1-4<0$ ; $f\'(4)=1-\\frac{4}{9}>0$',
          },
          { tag: '4. extremums et leurs coordonnées', text: '$f(-1)=-2+\\frac{4}{-2}=-4$ (maximum local) ; $f(3)=2+\\frac{4}{2}=4$ (minimum local)' },
          {
            tag: '5. dérivée seconde et concavité',
            text: '$f\'\'(x) = \\dfrac{8}{(x-1)^3}$ : négative pour $x<1$ (∩, concave), positive pour $x>1$ (∪, convexe). Pas de point d\'inflexion, car $x=1$ est exclu du domaine',
          },
        ],
        result: {
          tag: 'synthèse complète',
          text:
            'Domaine $\\mathbb{R} \\setminus \\{1\\}$. Asymptote verticale $x=1$ (+∞ à droite, −∞ à gauche), asymptote oblique $y=x-1$. Maximum local $(-1\\,;-4)$, minimum local $(3\\,;4)$. Concave sur $]-\\infty\\,;1[$, convexe sur $]1\\,;+\\infty[$, aucun point d\'inflexion.',
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x - 1) + 4 / (x - 1), tone: 'accent', xMin: -4, xMax: 0.85 },
            { fn: (x) => (x - 1) + 4 / (x - 1), tone: 'accent', xMin: 1.15, xMax: 6 },
          ],
          xMin: -4,
          xMax: 6,
          xTicks: [1],
          fixedYRange: { min: -8, max: 10 },
          verticalAsymptotes: [{ x: 1, label: 'x=1' }],
          obliqueAsymptotes: [{ a: 1, b: -1, label: 'y=x−1' }],
          points: [
            { x: -1, y: -4, label: 'max local (−1;−4)', tone: 'good', labelPos: 'below' },
            { x: 3, y: 4, label: 'min local (3;4)', tone: 'bad', labelPos: 'above' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption:
            '$f(x)=(x-1)+\\frac{4}{x-1}$ — la courbe se colle peu à peu à l\'asymptote verticale x=1, des deux côtés, et à l\'asymptote oblique y=x−1.',
        },
      },
      {
        kind: 'piege',
        label: 'La colonne d\'exclusion (CE) n\'a jamais de cellule « variation »',
        text:
          'En x=1, f n\'est pas définie. La colonne de cette valeur porte le symbole ∄ (n\'existe pas) sur **chaque** ligne du tableau. Jamais de flèche de variation qui « enjamberait » la valeur exclue ! Même si les deux morceaux semblent se prolonger sur le graphique.',
      },
      {
        kind: 'astuce',
        label: 'Réutilise l\'étude des limites sans la refaire',
        text:
          'Le domaine et la nature de l\'asymptote verticale suivent **exactement** les techniques de [[5e-6h/limites-et-asymptotes#etude-fonction]]. Vraie asymptote ou point vide ? On le décide par le test du numérateur. L\'asymptote oblique se trouve par division euclidienne ou par la méthode des limites ([[5e-6h/limites-et-asymptotes#asymptotes-cauchy]]). L\'étude complète ajoute seulement f′, f″ et leurs tableaux de signes à ce que tu sais déjà.',
      },
      {
        kind: 'exemple',
        badge: 'étude complète — fonction polynomiale (cubique)',
        formula: '$f(x) = x^3 - 3x^2 + 4$. Mène l\'étude complète de f.',
        steps: [
          {
            tag: 'domaine et limites',
            text:
              '$\\text{dom}\\, f = \\mathbb{R}$ (polynôme) : aucune asymptote verticale ; ' +
              '$\\displaystyle\\lim_{x \\to -\\infty} f(x) = -\\infty$ et $\\displaystyle\\lim_{x \\to +\\infty} f(x) = +\\infty$ ' +
              '(terme dominant $x^3$) : ni asymptote horizontale ni oblique',
          },
          {
            tag: 'dérivée et signe',
            text: "$f'(x) = 3x^2-6x = 3x(x-2)$ : $f' > 0$ sur $]-\\infty\\,;0[$, $f' < 0$ sur $]0\\,;2[$, $f' > 0$ sur $]2\\,;+\\infty[$",
          },
          { tag: 'extremums', text: 'maximum local $(0\\,;4)$, minimum local $(2\\,;0)$' },
          {
            tag: 'dérivée seconde et concavité',
            text: "$f''(x) = 6x-6$ : concave sur $]-\\infty\\,;1[$, convexe sur $]1\\,;+\\infty[$ ; point d'inflexion $(1\\,;2)$",
          },
          {
            tag: 'points sur les axes',
            text:
              '$f(-1) = -1-3+4 = 0$ et $f(2) = 0$ : $f(x) = (x+1)(x-2)^2$. La courbe coupe l\'axe en $-1$ et le touche en $2$ (racine double : tangente horizontale). Elle coupe l\'axe des ordonnées en $(0\\,;4)$',
          },
        ],
        result: {
          tag: 'synthèse',
          text: "f croît jusqu'à $(0\\,;4)$, décroît jusqu'à $(2\\,;0)$, puis croît ; inflexion en $(1\\,;2)$ ; aucune asymptote.",
        },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => x * x * x - 3 * x * x + 4, tone: 'accent' }],
          xMin: -1.6,
          xMax: 3.4,
          xTicks: [-1, 1, 2],
          fixedYRange: { min: -2, max: 6 },
          points: [
            { x: 0, y: 4, label: 'max (0;4)', tone: 'accent', labelPos: 'above' },
            { x: 2, y: 0, label: 'min (2;0)', tone: 'accent', labelPos: 'below' },
            { x: 1, y: 2, label: 'PI (1;2)', tone: 'good', labelPos: 'right' },
            { x: -1, y: 0, label: '', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'f(x) = x³ − 3x² + 4 : maximum (0;4), minimum (2;0) sur l\'axe (racine double), point d\'inflexion (1;2).',
        },
      },
      // ⟨à rédiger (R2) : exercice 26 (partiellement résolu) — (x² − 3x + 2) ⁄ x² : dom ℝ₀, racines 1 et 2, AV x =
      //   0, AH y = 1 ; f′ = (3x − 4) ⁄ x³ ; f″ = (−6x + 12) ⁄ x⁴ ; min (4⁄3 ; −1⁄8) ; PI (2 ; 0) avec f′(2) = 1⁄4 ;
      //   tableau RÉCAPITULATIF (une ligne f′, une ligne f″, variations ET concavité — `signTable`) ; remarque du
      //   manuel (fonction paire, impaire ou périodique : étudier sur un domaine restreint) ; exercice 25 (dessiner
      //   un graphique depuis des informations ; continuité ?) ; notation de l'asymptote oblique y = mx + p (comme
      //   « Limites et asymptotes »).⟩
      // (copié de la 5e (4h), point 7 « etudier-fonction », blocs 7, 8)
      {
        kind: 'atelier',
        tag: 'etude-complete-widget',
        label: 'Manipule toi-même : construis l\'étude complète',
        caption:
          'Les deux fonctions du cours, pas à pas : domaine, asymptotes, $f\'$ et variations, $f\'\'$ et concavité, points remarquables, courbe. Réponds à chaque question avant de « Montrer ». Le tableau se remplit et la figure se construit au fur et à mesure.',
      },
      {
        kind: 'entrainement',
        title: 'Étudier une fonction',
        generatorId: '56gen92',
        description: [
          'Étude complète : domaine, limites et asymptotes, f′ et variations, f″ et concavité, coordonnées des points remarquables. Fais ensuite la synthèse et place ces points sur le graphique.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 92. Étudier une fonction »',
      },
      // (copié de la 5e (4h), point 5 « etude-locale », blocs 13, 14)
      {
        kind: 'astuce',
        label: 'Retrouver une fonction à partir de conditions',
        text:
          'Chaque condition sur la courbe de $f(x)=ax^3+bx^2+cx+d$ donne une équation. Un point $(x_0\\,;y_0)$ donne $f(x_0)=y_0$. Une tangente horizontale en $x_0$ donne $f\'(x_0)=0$. Une tangente de pente m en $x_0$ donne $f\'(x_0)=m$. Un point d\'inflexion en $x_1$ donne $f\'\'(x_1)=0$. En $x=0$, tout se lit vite : $f(0)=d$ et $f\'(0)=c$. On résout le système, puis on **vérifie** : une tangente horizontale n\'est un extremum que si $f\'$ y change de signe.',
      },
      {
        kind: 'exemple',
        badge: 'déterminer une fonction par quatre conditions',
        formula: 'Détermine $f(x) = ax^3+bx^2+cx+d$ avec ces conditions. Sa courbe passe par $A(0\\,;2)$ et la tangente en A a pour pente $-3$. La courbe a un point d\'inflexion en $x = 1$ et passe par $B(2\\,;0)$.',
        steps: [
          { tag: 'dérivées', text: '$f\'(x) = 3ax^2+2bx+c$ ; $f\'\'(x) = 6ax+2b$' },
          { tag: 'traduire chaque condition par une équation', text: '$f(0) = d = 2$ ; $f\'(0) = c = -3$ ; $f\'\'(1) = 6a+2b = 0$ ; $f(2) = 8a+4b-6+2 = 0$' },
          { tag: 'résoudre le système', text: '$b = -3a$, puis $8a-12a = 4 \\iff a = -1$, et $b = 3$' },
          { tag: 'vérifier le point d\'inflexion', text: '$f\'\'(x) = -6x+6$ change bien de signe en 1 (+ puis −) ; $f\'(x) = -3x^2+6x-3 = -3(x-1)^2$ : la tangente y est horizontale, sans extremum' },
        ],
        result: { tag: 'fonction trouvée', text: '$f(x) = -x^3+3x^2-3x+2$ ; contrôle : $f(2) = -8+12-6+2 = 0$ ✓' },
      },
      // ⟨à rédiger (R2) : exercice 29 a (toboggan : x³⁄16 − 3x²⁄8 + 2) ; exercices 48 (ax⁴ + bx² + x + 3 : tangentes
      //   en 1 et −1 confondues ⟺ b = −2a, tangente commune y = x + 3 − a pour TOUT a — le manuel dit « les
      //   valeurs » : c'est une famille) et 49 (a. m = 320⁄3 ; b. p ≥ 0 ; c. m = 7⁄4, f″(2) = −1⁄4 < 0).⟩
      // (copié de la 5e (4h), point 5 « etude-locale », blocs 15)
      {
        kind: 'entrainement',
        title: 'Déterminer une fonction par des conditions',
        generatorId: '56gen93',
        description: [
          'Traduis des conditions en un système : tangente donnée, tangente horizontale, point d\'inflexion, point de la courbe. Résous-le pour trouver f(x) = ax³ + bx² + cx + d. Vérifie ensuite la nature du point par le signe de f′ (ou de f″).',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 93. Déterminer une fonction par des conditions »',
      },
      // (copié de la 5e (4h), point 7 « etudier-fonction », blocs 9)
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : dérivées',
        generatorId: '56gen94',
        chantier: '5e-6h',
        description: [
          'La résolution d’un élève contient une seule ligne fausse. Ce peut être une règle mal appliquée : (uv)′ = u′v′, numérateur du quotient inversé, dérivée de l’intérieur oubliée ou (1/x)′ = 1/x². Ou une erreur d’étude : « − a » oublié dans la tangente, signe du trinôme f′ inversé, solution −k oubliée. Ou encore un zéro de f′ sans changement de signe pris pour un extremum. Trouve la ligne, nomme l’erreur, puis corrige la résolution.',
        ],
        whereLabel: '5e (6h) → « 94. Détective d’erreurs : dérivées »',
      },
      // ⟨fin-point etude-complete-derivees⟩
    ],
  },
]

export const recapItemsEtudier: string[] = [
  // ⟨à revoir (R2) : puces copiées de la synthèse de la 4h ; les compléter avec les ajouts du manuel 6h de cette
  //   partie (en KaTeX, voir « Synthèses en KaTeX »).⟩
  '**Signe de** $\\boldsymbol{f\'}$ / $\\boldsymbol{f\'\'}$ — $f\'>0 \\Rightarrow$ croissante, $f\'<0 \\Rightarrow$ décroissante, $f\'=0$ et change de signe $\\Rightarrow$ extremum local. $f\'\'>0 \\Rightarrow$ convexe ($\\cup$), $f\'\'<0 \\Rightarrow$ concave ($\\cap$), $f\'\'$ change de signe $\\Rightarrow$ point d\'inflexion. Point anguleux ou tangente verticale : $f\'(a)$ n\'existe pas.',
  '**Étude locale** — le tableau de signes de $f\'$ donne les variations et les extremums, en valeurs exactes. Il a une colonne $\\nexists$ pour chaque valeur exclue. Un point critique ($f\'(a)=0$) n\'est un extremum **que** si $f\'$ change vraiment de signe.',
  '**Étude complète** — domaine → limites et asymptotes ([[5e-6h/limites-et-asymptotes#etude-fonction]]) → $f\'$ et ' +
        'variations → $f\'\'$ et concavité → coordonnées des points remarquables → graphique.',
]

export const formulaireGroupesEtudier: FormulaireGroupe[] = [
  // ⟨à revoir (R2) : groupes copiés du formulaire de la 4h ; n'y mettre QUE les formules dont les générateurs de
  //   cette partie ont besoin.⟩
  {
      title: 'Signe de f′ et de f″',
      formulas: [
        { text: '$f\'(x) > 0$', condition: 'f croissante' },
        { text: '$f\'(x) < 0$', condition: 'f décroissante' },
        { text: '$f\'(a) = 0$ et $f\'$ change de signe', condition: 'extremum local en a' },
        { text: '$f\'\'(x) > 0$', condition: 'f convexe (bol, ∪)' },
        { text: '$f\'\'(x) < 0$', condition: 'f concave (dôme, ∩)' },
        { text: '$f\'\'(a) = 0$ et $f\'\'$ change de signe', condition: 'point d\'inflexion en a' },
      ],
    },
]
