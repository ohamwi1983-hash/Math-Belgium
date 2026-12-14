import type { ChapterSection, FormulaireGroupe } from '../../../types'

/**
 * 5e (6h) — Équations et inéquations trigonométriques, partie C « Inéquations et extremums » (points 7 et 8).
 * Point 7 : synthèse 11 (méthode du cercle, sin 3x < 1⁄2), exercice 8 ; puis la sous-partie « Résoudre une inéquation
 * f(t) ≥ y₀ » de la 5e (4h) (`5e-4h/trigonometrie.ts`, point `modeliser` : méthode du graphique, grande roue), exercices
 * 13 (chaud et froid), 15 (entrée au port) et 18 (ombre sur la grande roue). Point 8 : le point « Extremums d'une
 * fonction sinusoïdale » de la 5e (4h) (id `extremums`), exercice 9 et le tunnel ferroviaire (exercice 11). Pièges
 * voulus du manuel gardés : cos(2x − 7) > −3 (toujours vraie) et sin(6x + 3) ≤ −1 (⇔ sin = −1). Cartes : 56gen120
 * (copie de 5gen55), 56gen125, 56gen121 (copie de 5gen11). Nombres recalculés : `scratchpad/c56-eqtrig/cours/calculs.py`.
 */

const R = String.raw
const PI = Math.PI

export const sectionsInequations: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 7 — synthèse 11, exercice 8 ; 5e (4h) « Résoudre une inéquation f(t) ≥ y₀ » ; exercices 13, 15, 18.
  {
    id: 'inequations-trigonometriques',
    number: 7,
    title: 'Inéquations trigonométriques',
    kicker: 'méthode du cercle : un arc, dans le bon ordre ; méthode du graphique : un seuil dans un modèle',
    titreCourt: 'Inéquations',
    partie: 'Inéquations et extremums',
    essentiel: [
      R`Pour $\sin(mx + p) < a$, on lit sur le cercle l'**arc** des angles qui conviennent. On écrit ses bornes en tournant dans le sens positif.`,
      R`On encadre l'argument (bornes $+\,2k\pi$, ou $+\,k\pi$ pour tan), puis on isole $x$ : la période se divise aussi par $m$.`,
      R`Si $a > 1$ ou $a < -1$, l'inéquation est toujours vraie ou jamais vraie : on conclut tout de suite.`,
    ],
    enTroisPhrases: [
      R`Une inéquation trigonométrique a pour solutions des intervalles, pas des points.`,
      R`On lit un arc sur le cercle, puis on encadre $x$ en ajoutant les périodes.`,
      R`Les bornes de l'arc s'écrivent dans le sens positif : de $\dfrac{5\pi}{6}$ à $\dfrac{13\pi}{6}$, pas à $\dfrac{\pi}{6}$.`,
    ],
    cartes: [
      { question: R`Résous $\sin x < \dfrac{1}{2}$.`, reponse: R`$x \in \left]\dfrac{5\pi}{6} + 2k\pi\,;\dfrac{13\pi}{6} + 2k\pi\right[$, $k \in \mathbb{Z}$.` },
      { question: R`Résous $\cos(2x - 7) > -3$.`, reponse: R`Toujours vraie, car un cosinus vaut au moins $-1$ : $S = \mathbb{R}$.` },
      { question: R`Résous $\sin(6x + 3) \leq -1$.`, reponse: R`Seulement $\sin(6x + 3) = -1$ : $x = -\dfrac{1}{2} - \dfrac{\pi}{12} + \dfrac{k\pi}{3}$.` },
      { question: R`Pour $\sin(u) \leq m$, peut-on garder l'arc $[\arcsin m\,;\pi - \arcsin m]$ ?`, reponse: R`Non : c'est l'arc où le sinus est le plus grand. Il faut l'arc du bas.` },
    ],
    utilise: [
      {
        cible: '5e-6h/fonctions-trigonometriques#modeliser',
        poids: 'utile',
        rappel: R`Un phénomène périodique se modélise par $f(t) = A\sin(\omega t + \varphi) + b$ : $A$ est l'amplitude, $b$ la valeur moyenne, $\omega = \dfrac{2\pi}{T}$, et $\varphi$ se trouve avec une valeur connue.`,
      },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une **inéquation** est une inégalité qui contient une inconnue, avec $<$, $\leq$, $>$ ou $\geq$. Dans une inéquation trigonométrique, l'inconnue est dans un sinus, un cosinus ou une tangente. Ses solutions forment des intervalles, répétés à chaque période.`,
      },
      { kind: 'subheading', text: 'La méthode du cercle' },
      {
        kind: 'methode',
        label: 'Méthode — inéquation sin(mx + p) < a, cos(mx + p) < a, tan(mx + p) < a',
        items: [
          R`Trace le cercle trigonométrique. Sur l'axe qui convient, place la valeur $a$. C'est l'axe vertical pour sin, l'axe horizontal pour cos, la droite des tangentes pour tan.`,
          R`Repère les points du cercle qui correspondent à $a$, et l'arc où la condition est vraie.`,
          R`En tournant dans le sens positif, écris les bornes de l'arc : la première, puis la seconde, plus grande.`,
          R`Écris l'encadrement de l'argument : bornes $+\,2k\pi$ pour sin et cos, $+\,k\pi$ pour tan.`,
          R`Encadre $x$ : on retire $p$, puis on divise **tout** par $m$, la période comprise.`,
          R`Écris l'ensemble des solutions, avec des crochets ouverts pour $<$ et $>$, fermés pour $\leq$ et $\geq$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'sin 3x < 1⁄2 sur le cercle',
        formula: R`Résous $\sin 3x < \dfrac{1}{2}$ dans ℝ.`,
        steps: [
          { tag: 'sur l’axe des sinus, la valeur 1⁄2', text: R`deux points du cercle : $\dfrac{\pi}{6}$ et $\dfrac{5\pi}{6}$` },
          { tag: 'l’arc où le sinus est plus petit : celui du bas', text: R`de $\dfrac{5\pi}{6}$ à $\dfrac{\pi}{6} + 2\pi = \dfrac{13\pi}{6}$, en tournant dans le sens positif` },
          { tag: 'encadrer l’argument 3x', text: R`$\dfrac{5\pi}{6} + 2k\pi < 3x < \dfrac{13\pi}{6} + 2k\pi$` },
          { tag: 'diviser tout par 3', text: R`$\dfrac{5\pi}{18} + \dfrac{2k\pi}{3} < x < \dfrac{13\pi}{18} + \dfrac{2k\pi}{3}$` },
        ],
        result: { tag: 'ensemble des solutions', text: R`$S = \bigcup\limits_{k \in \mathbb{Z}} \left]\dfrac{5\pi}{18} + \dfrac{2k\pi}{3}\,;\dfrac{13\pi}{18} + \dfrac{2k\pi}{3}\right[$` },
        illustration: {
          kind: 'circleAngles',
          points: [
            { angle: (5 * PI) / 6, label: '5π⁄6', tone: 'accent' },
            { angle: PI / 6, label: '13π⁄6', tone: 'accent' },
          ],
          connectPoints: true,
          horizontalLine: { y: 0.5, label: '' },
          freeLabels: [{ x: -0.17, y: 0.6, text: '1⁄2', tone: 'accent' }],
          angleArcs: [{ from: (5 * PI) / 6, to: (13 * PI) / 6, tone: 'good', radiusPx: 100, arrow: true }],
          caption: R`$\sin u < \dfrac{1}{2}$ : l'arc vert, sous la droite, parcouru dans le sens positif de $\dfrac{5\pi}{6}$ à $\dfrac{13\pi}{6}$`,
        },
      },
      {
        kind: 'piege',
        text: R`Écrire l'arc « de $\dfrac{5\pi}{6}$ à $\dfrac{\pi}{6}$ » est faux : $\dfrac{5\pi}{6} < x < \dfrac{\pi}{6}$ n'a aucune solution. La seconde borne doit être plus grande que la première. Tourne dans le sens positif et ajoute $2\pi$ si besoin.`,
      },
      {
        kind: 'exemple',
        badge: 'cos(3x − 4) < −√3⁄2',
        formula: R`Résous $\cos(3x - 4) < -\dfrac{\sqrt{3}}{2}$ dans ℝ.`,
        steps: [
          { tag: 'sur l’axe des cosinus, la valeur −√3⁄2', text: R`deux points : $\dfrac{5\pi}{6}$ et $\dfrac{7\pi}{6}$ ; le cosinus est plus petit sur l'arc de gauche` },
          { tag: 'encadrer l’argument', text: R`$\dfrac{5\pi}{6} + 2k\pi < 3x - 4 < \dfrac{7\pi}{6} + 2k\pi$` },
          { tag: 'ajouter 4, puis diviser tout par 3', text: R`$\dfrac{4}{3} + \dfrac{5\pi}{18} + \dfrac{2k\pi}{3} < x < \dfrac{4}{3} + \dfrac{7\pi}{18} + \dfrac{2k\pi}{3}$` },
        ],
        result: { tag: 'soit environ ]2,206 ; 2,555[ + 2kπ⁄3', text: R`$x \in \left]\dfrac{4}{3} + \dfrac{5\pi}{18}\,;\dfrac{4}{3} + \dfrac{7\pi}{18}\right[$ $+ \dfrac{2k\pi}{3}$, $k \in \mathbb{Z}$` },
      },
      {
        kind: 'exemple',
        badge: 'tan(5x − 3) < 7',
        formula: R`Résous $\tan(5x - 3) < 7$ dans ℝ.`,
        steps: [
          { tag: 'sur une branche : entre −π⁄2 et π⁄2', text: R`$\tan u < 7 \iff -\dfrac{\pi}{2} < u < \arctan 7$, avec $\arctan 7 \approx 1{,}4289$` },
          { tag: 'période π', text: R`$-\dfrac{\pi}{2} + k\pi < 5x - 3 < 1{,}4289 + k\pi$` },
          { tag: 'ajouter 3, puis diviser tout par 5', text: R`$0{,}2858 + \dfrac{k\pi}{5} < x < 0{,}8858 + \dfrac{k\pi}{5}$ (valeurs arrondies)` },
        ],
        result: { tag: 'la borne −π⁄2 est toujours exclue : la tangente n’y existe pas', text: R`$x \in \left]\dfrac{3 - \frac{\pi}{2}}{5}\,;\dfrac{3 + \arctan 7}{5}\right[$ $+ \dfrac{k\pi}{5}$, $k \in \mathbb{Z}$` },
      },
      {
        kind: 'attention',
        label: 'Attention — toujours vraie, jamais vraie, ou presque jamais',
        text: R`$\cos(2x - 7) > -3$ est toujours vraie, car un cosinus vaut au moins $-1$ : $S = \mathbb{R}$. À l'inverse, $\sin u > 2$ n'est jamais vraie : $S = \varnothing$. Et $\sin(6x + 3) \leq -1$ n'est vraie que si $\sin(6x + 3) = -1$. Elle donne donc des points : $x = -\dfrac{1}{2} - \dfrac{\pi}{12} + \dfrac{k\pi}{3}$.`,
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** $\sin\left(3x - \dfrac{\pi}{9}\right) \geq \dfrac{\sqrt{2}}{2}$ : $x \in \left[\dfrac{13\pi}{108} + \dfrac{2k\pi}{3}\,;\dfrac{31\pi}{108} + \dfrac{2k\pi}{3}\right]$. $\cos(5x + 2) \leq 0{,}15$ : $x \in [-0{,}1160\,;0{,}5726] + \dfrac{2k\pi}{5}$, environ. $\tan\left(4x - \dfrac{\pi}{5}\right) > -3$ : $x \in \left]-0{,}1552\,;\dfrac{7\pi}{40}\right[ + \dfrac{k\pi}{4}$, environ.`,
      },
      {
        kind: 'entrainement',
        title: 'Inéquations sur le cercle',
        generatorId: '56gen125',
        description: [
          'Pour sin(mx + p) < a, cos(…) ≥ a ou tan(…) > a, donne les bornes de l’arc dans le bon ordre. Encadre ensuite x avec la période. Reconnais aussi les inéquations toujours vraies ou jamais vraies.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 125. Inéquations sur le cercle »',
      },
      { kind: 'subheading', text: 'La méthode du graphique : un seuil dans un modèle' },
      {
        kind: 'para',
        text:
          "Un modèle sinusoïdal pose souvent une question. " +
          "**Pendant combien de temps** la grandeur dépasse-t-elle un seuil $y_0$ (une valeur limite), ou reste-t-elle en dessous ? " +
          "On résout alors une inéquation : $A\\sin(\\omega t+\\varphi)+b \\geq y_0$. " +
          "La démarche est la même que pour une équation (point [[#equations-elementaires]]). " +
          "Isole le sinus, puis lis la réponse sur le cercle : un **arc** cette fois, pas deux points. " +
          "Reviens enfin à $t$, et contrôle sur la courbe.",
      },
      {
        kind: 'methode',
        label: 'Méthode — inéquation sinusoïdale',
        items: [
          "Pose $u = \\omega t + \\varphi$ et isole le sinus : $\\sin(u) \\geq m$ (ou $\\leq m$). " +
            "Ici, $m = \\dfrac{y_0-b}{A}$ si $A > 0$. " +
            "Si $A < 0$, le sens de l'inégalité s'inverse.",
          'Si $m > 1$ ou $m < -1$, l\'inéquation est toujours vraie ou toujours fausse : ' + 'conclus directement.',
          "Sinon, lis l'arc solution sur le cercle : $\\sin(u) \\geq m$ $\\iff u \\in [\\arcsin(m)\\,;\\pi - \\arcsin(m)]$ $+ 2k\\pi$ (l'arc du haut). " +
            "Pour $\\sin(u) \\leq m$, c'est l'autre partie du cercle, l'arc du bas : $u \\in [\\pi - \\arcsin(m)\\,;2\\pi + \\arcsin(m)]$ $+ 2k\\pi$.",
          "Reviens à $t$ sur chaque borne : $t = \\dfrac{u - \\varphi}{\\omega}$. " + "Avec $\\omega > 0$, l'ordre des bornes ne change pas.",
          "Liste les intervalles qui tombent dans la fenêtre demandée, en ajoutant ou en enlevant des périodes $T$.",
        ],
      },
      {
        kind: 'exemple',
        badge: 'un arc, puis retour à t',
        formula:
          R`Une grande roue a un rayon de 15 m et son centre est à 17 m du sol. Elle fait un tour en 8 minutes. ` +
          R`Une nacelle part du point le plus bas : sa hauteur vaut $15\sin\left(\dfrac{\pi}{4}t - \dfrac{\pi}{2}\right) + 17$ ([[5e-6h/fonctions-trigonometriques#modeliser|modéliser]]). ` +
          "Pendant les 8 premières minutes, quand la nacelle est-elle à au moins 24,5 m du sol ? " +
          "On résout $15\\sin\\left(\\dfrac{\\pi}{4}t - \\dfrac{\\pi}{2}\\right) + 17 \\geq 24{,}5$ pour $t \\in [0\\,;8]$.",
        steps: [
          { tag: 'isoler le sinus, avec u = πt⁄4 − π⁄2', text: '$\\sin(u) \\geq \\dfrac{24{,}5 - 17}{15} = \\dfrac{1}{2}$' },
          { tag: 'lire l\'arc du haut sur le cercle', text: '$u \\in \\left[\\dfrac{\\pi}{6}\\,;\\dfrac{5\\pi}{6}\\right] + 2k\\pi$' },
          { tag: 'revenir à t : t = (u + π⁄2) · 4⁄π', text: '$u = \\dfrac{\\pi}{6} \$ $\implies t$ $= \\dfrac{8}{3}$ ; $u = \\dfrac{5\\pi}{6} \$ $\implies t$ $= \\dfrac{16}{3}$' },
          { tag: 'garder ce qui tombe dans [0 ; 8]', text: 'avec $k = 0$ : $\\left[\\dfrac{8}{3}\\,;\\dfrac{16}{3}\\right]$ ; avec $k = \\pm 1$, on ajoute $\\pm 8$ min : hors de la fenêtre' },
        ],
        result: { tag: 'résultat — de 2 min 40 s à 5 min 20 s', text: '$t \\in \\left[\\dfrac{8}{3}\\,;\\dfrac{16}{3}\\right]$' },
      },
      {
        kind: 'illustration',
        // h(8/3) = 15 sin(π/6) + 17 = 24,5 et h(16/3) = 15 sin(5π/6) + 17 = 24,5 ; maximum 32 en t = 4.
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (t) => 15 * Math.sin((PI / 4) * t - PI / 2) + 17, tone: 'accent' }],
          shadedRegions: [{ from: 8 / 3, to: 16 / 3, upper: (t) => 15 * Math.sin((PI / 4) * t - PI / 2) + 17, lower: () => 24.5, tone: 'good' }],
          xMin: 0,
          xMax: 8,
          xTicks: [8 / 3, 4, 16 / 3, 8],
          xTickLabels: { [8 / 3]: '8⁄3', [4]: '4', [16 / 3]: '16⁄3', [8]: '8' },
          yTicks: [2, 17, 24.5, 32],
          yTickLabels: { [2]: '2', [17]: '17', [24.5]: '24,5', [32]: '32' },
          fixedYRange: { min: 0, max: 36 },
          horizontalAsymptotes: [{ y: 24.5 }],
          verticalAsymptotes: [{ x: 8 / 3 }, { x: 16 / 3 }],
          points: [
            { x: 8 / 3, y: 24.5, label: '', tone: 'good' },
            { x: 16 / 3, y: 24.5, label: '', tone: 'good' },
          ],
          xAxisLabel: 't (min)',
          yAxisLabel: 'hauteur (m)',
          caption:
            "la même inéquation lue sur la courbe. " +
            "La hauteur dépasse 24,5 m (droite horizontale) exactement entre $t = \\dfrac{8}{3}$ et $t = \\dfrac{16}{3}$ : c'est la partie verte. " +
            "L'arc du cercle devient un intervalle de temps.",
        },
      },
      {
        kind: 'atelier',
        tag: 'seuil-grande-roue-widget',
        label: 'Manipule toi-même : au-dessus du seuil sur la grande roue',
        caption:
          "Règle le seuil $y_0$. " +
          "L'arc de la roue où la nacelle est au-dessus (ou au-dessous) du seuil s'allume. " +
          "Les intervalles de temps correspondants se colorent sur la courbe $h(t) = 15\\sin\\left(\\dfrac{\\pi t}{4} - \\dfrac{\\pi}{2}\\right) + 17$, sur deux tours. " +
          "Le réglage de départ ($y_0 = 24{,}5$ m) reproduit l'exemple. Elle est au-dessus du seuil de 2 min 40 s à 5 min 20 s : un tiers du tour.",
      },
      {
        kind: 'piege',
        text:
          "Pour $\\sin(u) \\leq m$, garder l'arc $[\\arcsin(m)\\,;\\pi - \\arcsin(m)]$ est une erreur : c'est l'arc où le sinus est le **plus grand**. " +
          "Dessine toujours le cercle et la droite horizontale $y = m$ avant de choisir l'arc.",
      },
      {
        kind: 'exemple',
        badge: 'chaud et froid : une journée d’hiver',
        formula: R`Pendant une journée, la température $f(t)$ (en °C, $t$ en heures après minuit) suit un modèle $A\sin(\omega t + \varphi) + b$. Le maximum vaut 10 °C, le minimum vaut −2 °C et il est atteint à 3 h. La température baisse en début de nuit. Pendant combien de temps a-t-il gelé ? Quand a-t-il fait plus de 8 °C ?`,
        steps: [
          { tag: 'amplitude, moyenne, période de 24 h', text: R`amplitude $A = \dfrac{10 - (-2)}{2} = 6$, $b = 4$, $\omega = \dfrac{2\pi}{24}$ $= \dfrac{\pi}{12}$` },
          { tag: 'minimum à 3 h : l’argument vaut −π⁄2', text: R`$\dfrac{\pi}{12} \cdot 3 + \varphi = -\dfrac{\pi}{2}$, donc $\varphi = -\dfrac{3\pi}{4}$ et $f(t) = 6\sin\left(\dfrac{\pi t}{12} - \dfrac{3\pi}{4}\right) + 4$` },
          { tag: 'à minuit, déjà sous 0 °C', text: R`$f(0) = 4 - 3\sqrt{2}$ $\approx -0{,}24$ °C` },
          { tag: 'gel : f(t) < 0', text: R`$\sin u < -\dfrac{2}{3}$, avec $\arcsin\dfrac{2}{3} \approx 0{,}7297$. L'arc du bas mesure $\pi - 2 \cdot 0{,}7297 \approx 1{,}6821$` },
          { tag: 'en heures : multiplier par 12⁄π', text: R`$1{,}6821 \cdot \dfrac{12}{\pi} \approx 6{,}43$ h, de 0 h à 6 h 13, puis de 23 h 47 à minuit` },
          { tag: 'plus de 8 °C : sin u > 2⁄3', text: R`$0{,}7297 < u < \pi - 0{,}7297$, donc $11{,}79 < t < 18{,}21$` },
        ],
        result: { tag: 'réponses', text: R`Il a gelé pendant environ 6 h 26 min. Il a fait plus de 8 °C d'environ 11 h 47 à 18 h 13.` },
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** Dans un port, la hauteur de l'eau vaut $h(t) = 2{,}5\sin\dfrac{\pi t}{6} + 5$ (en m, $t$ en heures après minuit). Elle vaut 4 m vers 6 h 47, 11 h 13, 18 h 47 et 23 h 13. Elle est minimale (2,5 m) à 9 h et à 21 h. Un bateau a besoin de plus de 6 m : il dispose d'environ 8 h 51 min par jour.`,
      },
      {
        kind: 'para',
        text: R`**Un défi.** Une grande roue de 60 m de diamètre a son point le plus haut à 62 m. Elle fait un tour en 150 s. Le Soleil est dans le plan de la roue, à $35^\circ$ au-dessus de l'horizon. Une nacelle s'éloigne du Soleil quand elle passe au point le plus bas. Son ombre est à 30 m du pied de ce point environ 15,6 s plus tard. L'équation obtenue est du type $a\cos x + b\sin x = c$ (point [[#a-cos-b-sin]]).`,
      },
      {
        kind: 'entrainement',
        title: 'Inéquations trigonométriques',
        generatorId: '56gen120',
        description: [
          'Résous dans [0 ; 2π[ une inéquation sin(ax + b) ou cos(ax + b) comparée à une valeur. Isole d’abord le coefficient : attention au sens s’il est négatif. Lis l’arc sur le cercle, reviens à x en divisant aussi la période par a. Écris enfin les intervalles avec leurs crochets.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 120. Inéquations trigonométriques »',
      },
      {
        kind: 'historique',
        titre: "Une machine à prédire les marées",
        text: R`Dans un port, la hauteur de l'eau n'est pas une seule sinusoïde. C'est la somme de plusieurs sinusoïdes, dues à la Lune et au Soleil, avec des périodes différentes. En 1872, le physicien britannique **William Thomson**, futur lord Kelvin, fait construire une machine qui calcule cette somme. Chaque sinusoïde est produite par une manivelle qui fait monter et descendre une poulie. Un fil passe sur toutes les poulies : leurs mouvements s'additionnent. Une plume trace la hauteur de l'eau sur une bande de papier. On y lit les heures où l'eau dépasse un seuil, comme dans ce point. Des machines de ce genre ont servi jusque dans les années 1960. L'une d'elles a aidé à préparer le débarquement de Normandie, en 1944.`,
      },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 8 — 5e (4h) `extremums`, exercice 9 en liste, tunnel ferroviaire (exercice 11).
  {
    id: 'extremums-sinusoide',
    number: 8,
    title: "Extremums d'une fonction sinusoïdale",
    kicker: 'sin(u) = ±1 réunis — attention à la période effective',
    titreCourt: "Extremums d'une sinusoïde",
    partie: 'Inéquations et extremums',
    essentiel: [
      'Avec $A > 0$ : maximum $b + A$ quand $\\sin u = 1$, minimum $b - A$ quand $\\sin u = -1$. Dans tous les cas : maximum $= b + |A|$, minimum $= b - |A|$.',
      'Maximums seuls : une famille, de période $\\dfrac{2\\pi}{\\omega}$. Extremums réunis : $u = \\dfrac{\\pi}{2} + k\\pi$, période effective $\\dfrac{\\pi}{\\omega}$.',
      'Relis la question : « les maximums » et « tous les extremums » n\'appellent pas la même formule.',
    ],
    enTroisPhrases: [
      'On cherche les plus grandes et les plus petites valeurs d\'une fonction sinusoïdale.',
      'Le maximum vaut $b + |A|$ et le minimum vaut $b - |A|$.',
      'Relis la question : « les maximums » et « tous les extremums » ne donnent pas la même formule.',
    ],
    cartes: [
      { question: '$f(x) = 2\\sin(3x + \\dfrac{\\pi}{6}) - 1$ : maximum et minimum ?', reponse: 'Maximum $-1 + 2 = 1$, minimum $-1 - 2 = -3$.' },
      { question: 'Même fonction : où sont tous les extremums réunis ?', reponse: '$x = \\dfrac{\\pi}{9} + \\dfrac{k\\pi}{3}$, $k \\in \\mathbb{Z}$.' },
      { question: '$g(x) = -2\\sin x + 1$ : où est atteint le maximum ?', reponse: 'Là où $\\sin x = -1$ : en $x = -\\dfrac{\\pi}{2} + 2k\\pi$, et il vaut 3.' },
      { question: 'Pourquoi la période des extremums réunis est-elle divisée par deux ?', reponse: 'Un maximum et un minimum se produisent à chaque tour : on en croise un tous les π en u.' },
    ],
    utilise: [
      {
        cible: '5e-6h/fonctions-trigonometriques#parametres',
        poids: 'indispensable',
        rappel: R`Dans $f(x) = A\sin(\omega x + \varphi) + b$ : $A$ est l'amplitude, $b$ le décalage vertical (la ligne moyenne), $\omega$ la pulsation, de période $T = \dfrac{2\pi}{\omega}$, et $\varphi$ le déphasage.`,
      },
    ],
    blocks: [
      { kind: 'video', title: 'Extremums d\'une fonction sinusoïdale : sin(u) = ±1 réunis', youtubeId: '7kx_Zy6QCpE' },
      {
        kind: 'para',
        text:
          "Un extremum est un maximum ou un minimum. " +
          "Un maximum de $A\\sin(u) + b$ (avec $A > 0$) correspond à $\\sin(u) = 1$ : il vaut $b + A$. " +
          "Un minimum correspond à $\\sin(u) = -1$ : il vaut $b - A$. " +
          "Ces deux conditions ont chacune une période de $2\\pi$ en u. " +
          "Mais tu peux chercher **tous les extremums**, maximums et minimums ensemble. " +
          "Tu réunis alors les deux familles, ce qui donne une période effective de seulement $\\pi$.",
      },
      {
        kind: 'attention',
        label: 'Attention — si A est négatif, les rôles s\'inversent',
        text:
          "Avec $A < 0$, multiplier par $A$ retourne la courbe. " +
          "Le **maximum** est atteint quand $\\sin(u) = -1$, et le **minimum** quand $\\sin(u) = 1$. " +
          "Les valeurs deviennent $b + |A|$ (maximum) et $b - |A|$ (minimum). " +
          "Par exemple, $g(x) = -2\\sin(x) + 1$ atteint son maximum $3$ en $x = -\\dfrac{\\pi}{2} + 2k\\pi$, là où $\\sin x = -1$. " +
          "Dans tous les cas : maximum $= b + |A|$, minimum $= b - |A|$.",
      },
      {
        kind: 'intuition',
        label: 'Pourquoi la période est divisée par deux ?',
        text:
          "Regarde une vague : elle monte à son maximum, redescend à son minimum, puis remonte. " +
          "Un maximum **et** un minimum se produisent à chaque tour complet. " +
          "Si tu ne comptes que les maximums, tu attends un tour entier ($2\\pi$) entre deux. " +
          "Mais si tu acceptes un maximum **ou** un minimum, tu en croises un deux fois plus souvent. " +
          "Cela arrive tous les $\\pi$, la moitié du chemin.",
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les extremums réunis reviennent tous les π',
        blocks: [
          {
            kind: 'para',
            text:
              "Prends $u = \\omega x + \\varphi$ et $A > 0$. " +
              "Les maximums correspondent à $\\sin u = 1 \$ $\iff u$ $= \\dfrac{\\pi}{2} + 2k\\pi$. " +
              "Les minimums correspondent à $\\sin u = -1 \$ $\iff u$ $= -\\dfrac{\\pi}{2} + 2k\\pi$. " +
              "Si $A < 0$, les rôles s'échangent, mais les deux familles restent les mêmes.",
          },
          {
            kind: 'para',
            text:
              "Or $-\\dfrac{\\pi}{2} + 2k\\pi = \\dfrac{\\pi}{2} + (2k - 1)\\pi$. " +
              "Les maximums sont donc les valeurs $\\dfrac{\\pi}{2}$ plus un multiple **pair** de π. " +
              "Les minimums sont $\\dfrac{\\pi}{2}$ plus un multiple **impair** de π.",
          },
          {
            kind: 'para',
            text:
              'Réunies, les deux familles donnent $\\dfrac{\\pi}{2}$ plus **tous** les multiples ' +
              'de π : $u = \\dfrac{\\pi}{2} + k\\pi$, $k \\in \\mathbb{Z}$. C\'est une seule famille, ' +
              'de période π en $u$, au lieu de $2\\pi$ pour chacune.',
          },
          {
            kind: 'para',
            text:
              'Retour à $x$ : on divise tout par ω, $\\omega x + \\varphi = \\dfrac{\\pi}{2} + k\\pi$ $\\iff ' +
              'x = \\dfrac{\\pi}{2\\omega} - \\dfrac{\\varphi}{\\omega} + k \\cdot \\dfrac{\\pi}{\\omega}$. Les extremums réunis ' +
              'reviennent tous les $\\dfrac{\\pi}{\\omega}$, la moitié de la période $T = \\dfrac{2\\pi}{\\omega}$.',
          },
        ],
      },
      {
        kind: 'attention',
        label: 'Attention — le piège central de ce point',
        text:
          "Ne confonds jamais deux cas. " +
          "**« sin(u) = 1 seul »** donne une seule famille, de période $2\\pi$ : les maximums uniquement. " +
          "**« sin(u) = ±1 réunis »** donne les maximums et les minimums ensemble, avec une période effective de $\\pi$. " +
          "Les deux formules sont différentes. " +
          "Répondre à « donne tous les extremums » avec la formule d'un seul type d'extremum est une erreur très fréquente.",
      },
      {
        kind: 'exemple',
        badge: 'maximums, minimums, puis extremums réunis',
        formula: '$f(x) = 2\\sin(3x + \\dfrac{\\pi}{6}) - 1$. Détermine séparément les maximums, les minimums, puis tous les extremums réunis.',
        steps: [
          { tag: 'maximums — sin(u) = 1, u = 3x+π⁄6', text: '$x = \\pi/9 + (2\\pi/3)k$ (période $\\dfrac{2\\pi}{3}$)' },
          { tag: 'minimums — sin(u) = −1', text: '$x = -2\\pi/9 + (2\\pi/3)k$ (période $\\dfrac{2\\pi}{3}$)' },
          { tag: 'valeurs des extremums — b ± |A| avec A = 2, b = −1', text: 'maximum $= -1 + 2 = 1$ ; minimum $= -1 - 2 = -3$' },
          {
            tag: 'extremums dans [0 ; 2π[ — k = 0, 1, 2',
            text: 'maximums en $\\dfrac{\\pi}{9},\\ \\dfrac{7\\pi}{9},\\ \\dfrac{13\\pi}{9}$ ; minimums en $\\dfrac{4\\pi}{9},\\ \\dfrac{10\\pi}{9},\\ \\dfrac{16\\pi}{9}$ — 6 extremums en tout',
          },
        ],
        result: { tag: 'extremums réunis — |sin(u)|=1, u = π⁄2+kπ', text: '$x = \\pi/9 + (\\pi/3)k$, $k\\in\\mathbb{Z}$' },
        illustration: {
          kind: 'curvePlot',
          curves: [{ fn: (x) => 2 * Math.sin(3 * x + PI / 6) - 1, tone: 'accent' }],
          xMin: -1,
          xMax: 3,
          xTicks: [PI / 9, (4 * PI) / 9, (7 * PI) / 9],
          xTickLabels: { [PI / 9]: 'π⁄9', [(4 * PI) / 9]: '4π⁄9', [(7 * PI) / 9]: '7π⁄9' },
          yTicks: [-3, -1, 1],
          yTickLabels: { [-3]: '−3', [-1]: '−1', [1]: '1' },
          fixedYRange: { min: -3.6, max: 1.8 },
          horizontalAsymptotes: [{ y: -1 }],
          points: [
            { x: PI / 9, y: 1, label: 'max', tone: 'accent' },
            { x: (4 * PI) / 9, y: -3, label: 'min', tone: 'bad' },
            { x: (7 * PI) / 9, y: 1, label: 'max', tone: 'accent' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: 'maximums et minimums alternent tous les $\\dfrac{\\pi}{3}$ : c\'est la période effective des extremums réunis',
        },
      },
      {
        kind: 'astuce',
        text:
          "Relis toujours la question ! " +
          "« Donne les maximums » demande une seule famille, de période $\\dfrac{2\\pi}{\\omega}$. " +
          "« Donne tous les extremums » demande les deux familles réunies, de période $\\dfrac{\\pi}{\\omega}$. " +
          "Ce ne sont pas les mêmes formules. " +
          "En cas de doute, calcule les deux familles séparément : c'est plus long, mais toujours juste. " +
          "Ne les réunis qu'à la toute fin, et seulement si la question le demande clairement.",
      },
      {
        kind: 'atelier',
        tag: 'extremums-sinusoide-widget',
        label: 'Manipule toi-même — le lien avec le cercle trigonométrique',
        caption:
          "Les maximums correspondent toujours à sin u = 1 et les minimums à sin u = −1. " +
          "Ce sont deux points fixes du cercle, à π l'un de l'autre. " +
          "Seule leur traduction en x dépend de ω et φ. " +
          "Coche « A négatif » : les rôles s'inversent. " +
          "La liste donne le nombre et les abscisses des extremums dans [0 ; 2π], et leurs valeurs b ± |A|.",
      },
      {
        kind: 'para',
        text: R`**Pour t'entraîner.** $f(x) = -2\sin 4x$ : maximum 2 en $x = -\dfrac{\pi}{8} + \dfrac{k\pi}{2}$, minimum −2 en $x = \dfrac{\pi}{8} + \dfrac{k\pi}{2}$. $f(x) = 3\sin(0{,}5x - 4)$ : maximum 3 en $x = 8 + \pi + 4k\pi$, minimum −3 en $x = 8 - \pi + 4k\pi$. $f(x) = 2\sin\left(\dfrac{\pi}{12}(x - 1)\right)$ : maximum 2 en $x = 7 + 24k$, minimum −2 en $x = -5 + 24k$. $f(x) = -\sqrt{2}\sin\left(\dfrac{\pi x}{2} - \dfrac{\pi}{3}\right)$ : maximum $\sqrt{2}$ en $x = -\dfrac{1}{3} + 4k$, minimum $-\sqrt{2}$ en $x = \dfrac{5}{3} + 4k$.`,
      },
      {
        kind: 'exemple',
        badge: 'un tunnel sous une montagne',
        formula: R`La coupe d'une montagne a un profil $y = a\sin(bx + c) + d$ (en m). Le sommet est 250 m au-dessus de la voie ferrée ($y = 0$). Le fond de la vallée est 50 m sous la voie, 700 m plus loin. La voie entre dans la montagne en $O(0\,;0)$, où le profil monte. Calcule la longueur du tunnel et celle du pont.`,
        steps: [
          { tag: 'maximum et minimum donnent a et d', text: R`$a = \dfrac{250 - (-50)}{2} = 150$ et $d = \dfrac{250 + (-50)}{2} = 100$` },
          { tag: 'du sommet au fond : une demi-période', text: R`$T = 1400$ m, donc $b = \dfrac{2\pi}{1400}$ $= \dfrac{\pi}{700}$` },
          { tag: 'en O, le profil vaut 0 et monte', text: R`$150\sin c + 100 = 0$, donc $\sin c = -\dfrac{2}{3}$ et $c = -\arcsin\dfrac{2}{3}$ $\approx -0{,}7297$` },
          { tag: 'tunnel : y ≥ 0, de u = c à u = π − c', text: R`l'argument parcourt $\pi + 2 \cdot 0{,}7297$, donc $t_1 = \dfrac{700}{\pi}\left(\pi + 2\arcsin\dfrac{2}{3}\right)$ $\approx 1025$ m` },
          { tag: 'pont : le reste de la période', text: R`$p_1 = 1400 - t_1 \approx 375$ m` },
        ],
        result: { tag: 'si on rehausse la voie de 50 m : sin u ≥ −1⁄3', text: R`$t_1 \approx 1025$ m et $p_1 \approx 375$ m ; voie rehaussée : $t_2 \approx 851$ m et $p_2 \approx 549$ m.` },
      },
      {
        kind: 'entrainement',
        title: "Extremums d'une fonction sinusoïdale",
        generatorId: '56gen121',
        description: [
          'Détermine les maximums, les minimums, ou tous les extremums réunis d’une fonction sinusoïdale. L’exercice précise à chaque fois lequel des trois est demandé.',
        ],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 121. Extremums d'une fonction sinusoïdale »",
      },
      {
        kind: 'entrainement',
        title: 'Détective d’erreurs : équations trigonométriques',
        generatorId: '56gen178',
        description: [
          'La résolution d’un élève contient une seule ligne fausse. Trouve-la, nomme l’erreur, puis donne les bonnes solutions. L’erreur peut être une famille de solutions fausse, un 2kπ pas divisé ou la période de la tangente. Ce peut être aussi un signe « − » oublié, une division par cos x ou une formule de cos 2x fausse. Ou encore le mauvais arc dans une inéquation, ou un maximum mal placé quand A est négatif.',
        ],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 178. Détective d’erreurs : équations trigonométriques »',
      },
      {
        kind: 'application',
        titre: "Les 230 volts de la prise montent jusqu'à 325 volts",
        text: R`La tension d'une prise électrique, en Belgique, est sinusoïdale. Elle vaut environ $u(t) = 325\sin(100\pi t)$, en volts, avec $t$ en secondes. Son maximum vaut $325$ V, quand $\sin(100\pi t) = 1$. Son minimum vaut $-325$ V. Les « $230$ V » sont la valeur efficace : la tension constante qui chaufferait autant un radiateur. Elle vaut $\dfrac{325}{\sqrt{2}} \approx 230$. La période vaut $\dfrac{2\pi}{100\pi} = 0{,}02$ s. Il y a donc $50$ maximums et $50$ minimums par seconde. Les appareils branchés doivent supporter des pics de $325$ V, pas seulement $230$ V.`,
        domaines: ['Électricité'],
      },
    ],
  },
]

export const recapItemsInequations: string[] = [
  R`**Inéquation** : on lit un arc sur le cercle, bornes écrites dans le sens positif : $\sin u < \dfrac{1}{2} \iff u \in \left]\dfrac{5\pi}{6}\,;\dfrac{13\pi}{6}\right[ + 2k\pi$. On encadre ensuite $x$ en divisant tout par $m$. Si $|a| > 1$ : toujours vraie ou jamais vraie.`,
  R`**Seuil dans un modèle** : on isole le sinus et on lit l'arc. On revient à $t$ et on garde les intervalles de la fenêtre.`,
  R`**Extremums** de $A\sin(\omega x + \varphi) + b$ : maximum $b + |A|$, minimum $b - |A|$ ; réunis en $\omega x + \varphi = \dfrac{\pi}{2} + k\pi$, tous les $\dfrac{\pi}{\omega}$.`,
]

export const formulaireGroupesInequations: FormulaireGroupe[] = [
  {
    title: 'Inéquations et extremums',
    formulas: [
      { text: R`$\sin u \geq m$ $\iff u \in [\arcsin m\,;\pi - \arcsin m]$ $+ 2k\pi$`, condition: R`$-1 < m < 1$` },
      { text: R`$\sin u \leq m$ $\iff u \in [\pi - \arcsin m\,;2\pi + \arcsin m]$ $+ 2k\pi$` },
      { text: R`$\tan u < m$ $\iff u \in \left]-\dfrac{\pi}{2}\,;\arctan m\right[$ $+ k\pi$` },
      { text: R`$\max = b + |A|$ ; $\min = b - |A|$` },
      { text: R`extremums réunis : $\omega x + \varphi = \dfrac{\pi}{2} + k\pi$`, condition: R`un tous les $\dfrac{\pi}{\omega}$` },
    ],
  },
]
