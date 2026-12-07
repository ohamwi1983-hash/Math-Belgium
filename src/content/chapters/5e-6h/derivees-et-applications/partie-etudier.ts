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
 * Rédaction de la partie C (chantier R2, 07/12/2026) : synthèses 10–14, explorations 11–14, exercices 9–13, 18, 21,
 * 23–26, 29, 39, 43, 47–49 ; démonstrations du théorème 6.18 (conclusion « sur I ») et de l'exercice 10 ; Lagrange et
 * Rolle admis. Nombres recalculés : `scratchpad/c56-derivees/R2/calc-r2.py`.
 */

const R = String.raw

/** Figure 29 refaite : une seule formule lisse sur [−5 ; 3] — tangente verticale (et inflexion) en A(−3,5), rebroussement en
 * B(1), puis un morceau affine de pente −1,5 après C(3) : point anguleux. */
const fig29 = (x: number) => 1.5 * Math.sqrt(Math.abs(x - 1)) + 0.8 * Math.cbrt(x + 3.5) + 0.3 * x - 1.6
const FIG29_C = fig29(3)
const FIG29_PENTE_GAUCHE_C = 0.75 / Math.SQRT2 + 0.8 / (3 * Math.cbrt(6.5 * 6.5)) + 0.3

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
    essentiel: [
      R`Une fonction continue en a n'y est pas dérivable si sa courbe a une tangente verticale ou deux demi-tangentes différentes.`,
      R`On calcule la limite du taux d'accroissement à gauche ($h \to 0^-$) et à droite ($h \to 0^+$).`,
      R`Tangente verticale : limite infinie. Rebroussement : deux limites infinies et différentes. Point anguleux : deux limites différentes, pas toutes deux infinies.`,
    ],
    enTroisPhrases: [
      R`Une courbe continue peut avoir un coin, une pointe ou une tangente verticale.`,
      R`On calcule la limite du taux d'accroissement à gauche, puis à droite.`,
      R`Deux limites différentes ou une limite infinie : la fonction n'est pas dérivable en ce point.`,
    ],
    cartes: [
      { question: R`$f(x) = |x^2-1|$ : limites du taux à gauche et à droite en $-1$ ?`, reponse: R`$-2$ à gauche, $2$ à droite : point anguleux en $(-1\,;0)$.` },
      { question: R`Le taux tend vers $+\infty$ à gauche et vers $-\infty$ à droite. Quel point ?`, reponse: R`Un point de rebroussement : deux limites infinies et différentes.` },
      { question: R`Le taux tend vers $+\infty$ des deux côtés de a. Quel point ?`, reponse: R`Une tangente verticale, la droite $x = a$ : f n'est pas dérivable en a.` },
      { question: R`Où est l'erreur ? « f est continue en a, donc f est dérivable en a. »`, reponse: R`C'est l'inverse qui est vrai. $|x|$ est continue en $0$, mais n'y est pas dérivable.` },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#limite-reel', poids: 'indispensable' },
      { cible: '5e-6h/continuite#continuite-reel', poids: 'utile' },
    ],
    blocks: [
      // ⟨rédigé par R2 : exploration 11, synthèse 10 (définitions 6.11 à 6.13, figure 29), exercices 21 (5–6) et 13*.⟩
      {
        kind: 'para',
        text: R`Au point 4, tu as vu : si f est dérivable en a, elle est continue en a. L'inverse est faux. Une fonction continue en a peut ne pas avoir de nombre dérivé en a. Ce point montre où et pourquoi.`,
      },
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
      { kind: 'subheading', text: 'Regarder de chaque côté du point' },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — deux pentes en −1 pour |x² − 1|, une tangente verticale en −2 pour √(x + 2)',
        blocks: [
          { kind: 'para', text: R`**a.** $f(x) = |x^2-1|$ en $a = -1$. D'abord $f(-1) = 0$. Pour $x = -1 + h$, on trouve $x^2 - 1 = h^2 - 2h = h(h-2)$.` },
          { kind: 'para', text: R`À droite ($h > 0$, petit), $h(h-2) < 0$. Donc $f(-1+h) = -h(h-2)$. Le taux vaut $\dfrac{-h(h-2)}{h} = 2 - h$ : il tend vers $2$.` },
          { kind: 'para', text: R`À gauche ($h < 0$), $h(h-2) > 0$. Donc $f(-1+h) = h(h-2)$. Le taux vaut $\dfrac{h(h-2)}{h} = h - 2$ : il tend vers $-2$.` },
          { kind: 'para', text: R`Une **demi-tangente** est la tangente d'un seul côté du point. Ici, il y en a deux, de pentes $-2$ et $2$. Elles sont différentes : $(-1\,;0)$ est un **point anguleux**.` },
          { kind: 'para', text: R`**b.** $g(x) = \sqrt{x+2}$ en $a = -2$, au bord de son domaine. À droite ($h > 0$) : $\dfrac{g(-2+h)-g(-2)}{h} = \dfrac{\sqrt{h}}{h} = \dfrac{1}{\sqrt{h}}$.` },
          { kind: 'para', text: R`Ce taux tend vers $+\infty$. La tangente en $(-2\,;0)$ est la droite verticale d'équation $x = -2$. La fonction g n'est pas dérivable en $-2$.` },
          {
            kind: 'illustrationGroup',
            items: [
              {
                kind: 'curvePlot',
                curves: [
                  { fn: (x) => Math.abs(x * x - 1), tone: 'accent' },
                  { fn: (x) => -2 * (x + 1), tone: 'good', xMin: -1.75, xMax: -1 },
                  { fn: (x) => 2 * (x + 1), tone: 'good', xMin: -1, xMax: -0.25 },
                ],
                xMin: -2.2,
                xMax: 2.2,
                xTicks: [-1, 1],
                fixedYRange: { min: -0.5, max: 2.5 },
                points: [{ x: -1, y: 0, label: '', tone: 'accent' }],
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption: R`$f(x) = |x^2-1|$ : en vert, les deux demi-tangentes en $-1$, de pentes $-2$ et $2$. Même chose en $1$.`,
              },
              {
                kind: 'curvePlot',
                curves: [{ fn: (x) => Math.sqrt(x + 2), tone: 'accent', xMin: -2, xMax: 3 }],
                xMin: -3,
                xMax: 3,
                xTicks: [],
                fixedYRange: { min: -0.5, max: 2.5 },
                axisOfSymmetry: { x: -2, label: 'x = −2' },
                points: [{ x: -2, y: 0, label: '', tone: 'accent' }],
                xAxisLabel: 'x',
                yAxisLabel: 'y',
                caption: R`$g(x) = \sqrt{x+2}$ : en $-2$, la tangente est la droite verticale $x = -2$.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'definition',
        label: 'Trois sortes de points où f est continue mais pas dérivable',
        items: [
          R`Soit f une fonction continue en a. On étudie le taux d'accroissement $\dfrac{f(a+h)-f(a)}{h}$ quand h tend vers $0$ par la gauche ($h \to 0^-$), puis par la droite ($h \to 0^+$).`,
          R`**Tangente verticale** : $\lim\limits_{h \to 0} \dfrac{f(a+h)-f(a)}{h}$ existe et est infinie. La droite d'équation $x = a$ est alors tangente à la courbe de f.`,
          R`**Point de rebroussement** : les limites du taux à gauche et à droite existent, sont différentes et toutes les deux infinies. C'est $+\infty$ d'un côté, $-\infty$ de l'autre.`,
          R`**Point anguleux** : les limites du taux à gauche et à droite existent (un nombre, $+\infty$ ou $-\infty$). Elles sont différentes et pas toutes les deux infinies.`,
          R`Dans les trois cas, f est continue en a, mais f n'est pas dérivable en a.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: fig29, tone: 'accent', xMin: -5, xMax: 3 },
            { fn: (x) => FIG29_C - 1.5 * (x - 3), tone: 'accent', xMin: 3, xMax: 5 },
            { fn: (x) => FIG29_C + FIG29_PENTE_GAUCHE_C * (x - 3), tone: 'good', xMin: 1.9, xMax: 4.2 },
            { fn: (x) => FIG29_C - 1.5 * (x - 3), tone: 'good', xMin: 2.3, xMax: 3 },
          ],
          xMin: -5,
          xMax: 5,
          xTicks: [-3.5, 3],
          xTickLabels: { [-3.5]: '−3,5' },
          fixedYRange: { min: -1, max: 4 },
          verticalAsymptotes: [{ x: -3.5 }, { x: 1 }],
          points: [
            { x: -3.5, y: fig29(-3.5), label: 'A', tone: 'accent', labelPos: 'left' },
            { x: 1, y: fig29(1), label: 'B', tone: 'accent', labelPos: 'below' },
            { x: 3, y: FIG29_C, label: 'C', tone: 'accent', labelPos: 'above' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`En A, tangente verticale (pointillés). En B, point de rebroussement : la courbe arrive verticalement des deux côtés. En C, point anguleux : deux demi-tangentes (en vert).`,
        },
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
      // ⟨rédigé par R2 : exercice 21 (5 et 6), exercice 13* en approfondissement.⟩
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — classer trois points : √(x³ + x²) en 0, ∛(x³ − x²) en 0 et en 1',
        blocks: [
          { kind: 'para', text: R`**a.** $f(x) = \sqrt{x^3+x^2} = |x|\sqrt{x+1}$, définie pour $x \geq -1$. En $0$, le taux vaut $\dfrac{f(h)-f(0)}{h} = \dfrac{|h|}{h}\sqrt{h+1}$.` },
          { kind: 'para', text: R`Il tend vers $-1$ à gauche et vers $1$ à droite. Deux limites finies et différentes : $(0\,;0)$ est un **point anguleux**.` },
          { kind: 'para', text: R`**b.** $g(x) = \sqrt[3]{x^3-x^2} = \sqrt[3]{x^2(x-1)}$. En $0$, on écrit $h = \sqrt[3]{h^3}$. Le taux vaut $\dfrac{\sqrt[3]{h^2(h-1)}}{h} = \sqrt[3]{\dfrac{h-1}{h}}$.` },
          { kind: 'para', text: R`Si $h \to 0^+$, $\dfrac{h-1}{h} \to -\infty$. Si $h \to 0^-$, $\dfrac{h-1}{h} \to +\infty$. Le taux tend vers $+\infty$ à gauche et vers $-\infty$ à droite : $(0\,;0)$ est un **point de rebroussement**.` },
          { kind: 'para', text: R`En $1$, le taux vaut $\dfrac{\sqrt[3]{(1+h)^2\,h}}{h} = \sqrt[3]{\dfrac{(1+h)^2}{h^2}}$. Il tend vers $+\infty$ des deux côtés : la droite $x = 1$ est une **tangente verticale**.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [{ fn: (x) => Math.cbrt(x * x * x - x * x), tone: 'accent' }],
              xMin: -1.5,
              xMax: 2.5,
              xTicks: [1],
              fixedYRange: { min: -2, max: 2.3 },
              axisOfSymmetry: { x: 1, label: 'x = 1' },
              points: [
                { x: 0, y: 0, label: 'rebroussement', tone: 'bad', labelPos: 'above' },
                { x: 1, y: 0, label: 'tangente verticale', tone: 'good', labelPos: 'right' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$g(x) = \sqrt[3]{x^3-x^2}$ : une pointe en $(0\,;0)$, une tangente verticale en $(1\,;0)$.`,
            },
          },
        ],
      },
      { kind: 'subheading', text: 'Pour aller plus loin (facultatif)' },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une fonction dérivable en un seul réel',
        blocks: [
          { kind: 'para', text: R`Un nombre rationnel est un quotient de deux entiers, comme $\frac{3}{4}$. Les nombres $\sqrt{2}$ et $\pi$ ne sont pas rationnels. Pose $f(x) = x^2$ si x est rationnel, et $f(x) = -x^2$ sinon.` },
          { kind: 'para', text: R`**En 0.** On a $f(0) = 0$ et $|f(h)| = h^2$ dans les deux cas. Donc $\left|\dfrac{f(h)-f(0)}{h}\right| = |h|$, qui tend vers $0$. Ainsi $f'(0) = 0$ : f est dérivable en $0$.` },
          { kind: 'para', text: R`**Ailleurs.** Prends un réel $a \neq 0$. Tout près de a, il y a des rationnels, où f vaut presque $a^2$. Il y a aussi d'autres réels, où f vaut presque $-a^2$.` },
          { kind: 'para', text: R`Ces deux valeurs sont différentes : f n'est pas continue en a. Or une fonction dérivable est continue (point 4). Donc f n'est pas dérivable en a. Son domaine de dérivabilité est $\{0\}$.` },
        ],
      },
      {
        kind: 'atelier',
        tag: 'demi-tangentes-widget',
        label: 'Manipule toi-même : les demi-tangentes à gauche et à droite',
        caption:
          'Choisis une fonction et fais varier h. La sécante passe par A et par M. Rapproche h de 0 par la droite, puis par la gauche : les deux demi-tangentes apparaissent. Compare les deux limites du taux. Tu trouves un point où f est dérivable, un point anguleux, un point de rebroussement ou une tangente verticale.',
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 16)
      {
        kind: 'entrainement',
        title: 'Dérivable ou non en a ?',
        generatorId: '56gen86',
        description: [
          'Étudie la continuité de f en a, puis ses nombres dérivés à gauche et à droite. Conclus : dérivable, point anguleux, point de rebroussement, tangente verticale ou saut ? Fonctions par morceaux, avec |x − a|, |x² − 1|, √(x − a) ou √|x − a|.',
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
    essentiel: [
      R`Lagrange : si f est continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$, il existe c dans $]a\,;b[$ tel que $f'(c) = \dfrac{f(b)-f(a)}{b-a}$.`,
      R`Rolle : si de plus $f(a) = f(b)$, il existe c dans $]a\,;b[$ tel que $f'(c) = 0$.`,
      R`Si $f' > 0$ sur un intervalle I, f est strictement croissante sur I. Si $f' < 0$ sur I, f est strictement décroissante sur I.`,
    ],
    enTroisPhrases: [
      R`Entre deux points de la courbe, une tangente est parallèle à la sécante.`,
      R`C'est le théorème de Lagrange, si f est continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$.`,
      R`Il prouve que si $f' > 0$ sur un intervalle, f y est strictement croissante.`,
    ],
    cartes: [
      { question: R`Énonce le théorème de Lagrange.`, reponse: R`Si f est continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$, il existe $c \in\, ]a\,;b[$ tel que $f'(c) = \dfrac{f(b)-f(a)}{b-a}$.` },
      { question: R`$f(x) = |x|$ sur $[-1\,;1]$ : $f(-1) = f(1)$. Le théorème de Rolle s'applique-t-il ?`, reponse: R`Non : f n'est pas dérivable en $0$. D'ailleurs, sa pente vaut $-1$ ou $1$, jamais $0$.` },
      { question: R`f′ passe de − à + en a : quelle conclusion ?`, reponse: R`f décroît puis croît : minimum local en a.` },
      { question: R`Un toboggan descend de 2 m sur 4 m, sans bosse ni coin. Que dit le théorème de Lagrange ?`, reponse: R`La pente moyenne vaut $-\frac{1}{2}$. En un endroit au moins, la pente vaut $-\frac{1}{2}$ : 50 % en descente.` },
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
          'Tu sais maintenant définir f′(a) (point 1) et l\'interpréter comme la pente d\'une tangente (point 2). Tu sais aussi calculer f′(x) avec les règles de calcul (points 3 à 5). Il reste à voir ce que le **signe** de f′ dit de f. Il donne son sens de variation et la place de ses extremums. Pour le démontrer, on passe par un théorème célèbre, le théorème de Lagrange.',
      },
      {
        kind: 'intuition',
        label: 'Pense à une colline',
        text:
          'Au sommet d\'une colline, la pente est nulle : c\'est plat pendant un instant, avant de redescendre. Même chose au fond d\'une vallée. Un extremum, c\'est un maximum (le point le plus haut des environs) ou un minimum (le plus bas). Voilà pourquoi un extremum d\'une courbe sans pointe a une tangente **horizontale** : $f\'(a)=0$. Mais attention, une pente nulle ne suffit pas. Il faut aussi que la pente change vraiment de signe autour de ce point. Sinon, ce n\'est qu\'un replat, pas un vrai sommet.',
      },
      // ⟨rédigé par R2 : synthèse 11 (Lagrange et Rolle admis, figures 30, 16, 17), exploration 12, exercice 29 b.⟩
      { kind: 'subheading', text: 'Une tangente parallèle à une sécante : le théorème de Lagrange' },
      {
        kind: 'intuition',
        label: 'Pour visualiser : un train qui accélère',
        text: R`Un train roule à 50 m/s à l'instant $t = 200$ s, puis à 80 m/s à $t = 800$ s. Son accélération moyenne vaut $\dfrac{80-50}{800-200} = 0{,}05$ m/s². Sa vitesse change sans jamais sauter. Alors, à un instant au moins, son accélération instantanée vaut exactement $0{,}05$ m/s². Sur la courbe de la vitesse, une tangente est parallèle à la sécante.`,
      },
      {
        kind: 'definition',
        label: 'Théorème de Lagrange (admis)',
        items: [
          R`Soit f continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$. Alors il existe au moins un réel c dans $]a\,;b[$ tel que $f'(c) = \dfrac{f(b)-f(a)}{b-a}$.`,
          R`**Sur le graphique** : la tangente au point $(c\,;f(c))$ est parallèle à la sécante qui passe par $(a\,;f(a))$ et $(b\,;f(b))$.`,
          R`Ce théorème est admis : on l'utilise sans le démontrer. On l'appelle aussi le **théorème des accroissements finis**.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trouver le réel c du théorème de Lagrange',
        formula: R`Soit $f(x) = x^3 - 3x$ sur $[-2\,;2]$. Vérifie que le théorème de Lagrange s'applique, puis trouve tous les réels c qu'il annonce.`,
        steps: [
          { tag: 'vérifier les hypothèses', text: R`f est un polynôme : elle est continue sur $[-2\,;2]$ et dérivable sur $]-2\,;2[$. Le théorème s'applique.` },
          { tag: 'pente de la sécante', text: R`$f(-2) = -8+6 = -2$ et $f(2) = 8-6 = 2$, donc $\dfrac{f(2)-f(-2)}{2-(-2)} = \dfrac{4}{4} = 1$.` },
          { tag: 'résoudre f′(c) = 1', text: R`$3c^2 - 3 = 1$ $\iff c^2 = \dfrac{4}{3}$ $\iff c = -\dfrac{2\sqrt{3}}{3}$ ou $c = \dfrac{2\sqrt{3}}{3}$, soit $c \approx \pm 1{,}15$.` },
        ],
        result: {
          tag: 'deux réels c',
          text: R`Les deux valeurs sont dans $]-2\,;2[$. En chacune, la tangente est parallèle à la sécante $y = x$. Le théorème dit « au moins un » : il peut y en avoir plusieurs.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => x * x * x - 3 * x, tone: 'accent' },
            { fn: (x) => x, tone: 'faint', xMin: -2, xMax: 2 },
            { fn: (x) => x + (16 * Math.sqrt(3)) / 9, tone: 'good', xMin: -2.5, xMax: 0.2 },
            { fn: (x) => x - (16 * Math.sqrt(3)) / 9, tone: 'good', xMin: -0.2, xMax: 2.5 },
          ],
          xMin: -2.5,
          xMax: 2.5,
          xTicks: [-2, 2],
          fixedYRange: { min: -4, max: 4 },
          points: [
            { x: -2, y: -2, label: 'A', tone: 'accent', labelPos: 'left' },
            { x: 2, y: 2, label: 'B', tone: 'accent', labelPos: 'right' },
            { x: (-2 * Math.sqrt(3)) / 3, y: (10 * Math.sqrt(3)) / 9, label: 'c₁', tone: 'good', labelPos: 'above' },
            { x: (2 * Math.sqrt(3)) / 3, y: (-10 * Math.sqrt(3)) / 9, label: 'c₂', tone: 'good', labelPos: 'below' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f(x) = x^3 - 3x$ : la sécante (AB), d'équation $y = x$, en gris. En vert, les deux tangentes qui lui sont parallèles.`,
        },
      },
      {
        kind: 'attention',
        label: 'Sans les deux hypothèses, pas de conclusion',
        text: R`À gauche, g est continue sur $[a\,;b]$ et $g(a) = g(b)$. Mais g a un point anguleux : aucune tangente n'est horizontale. À droite, h n'est pas continue en b. Sa pente vaut toujours $\frac{1}{2}$, jamais celle de la sécante, qui vaut $\frac{3}{2}$.`,
      },
      {
        kind: 'illustrationGroup',
        items: [
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => 2 - 2 * Math.abs(x), tone: 'accent', xMin: -0.75, xMax: 0.75 },
              { fn: () => 0.5, tone: 'faint', xMin: -0.75, xMax: 0.75 },
            ],
            xMin: -1.2,
            xMax: 1.2,
            xTicks: [-0.75, 0.75],
            xTickLabels: { [-0.75]: 'a', [0.75]: 'b' },
            fixedYRange: { min: -0.3, max: 2.4 },
            points: [
              { x: -0.75, y: 0.5, label: '', tone: 'accent' },
              { x: 0.75, y: 0.5, label: '', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`La sécante (en gris) est horizontale. Mais g a un pic : ses pentes valent $2$ et $-2$, jamais $0$.`,
          },
          {
            kind: 'curvePlot',
            curves: [
              { fn: (x) => x / 2 + 1, tone: 'accent', xMin: 0, xMax: 1.98 },
              { fn: (x) => 1 + 1.5 * x, tone: 'faint', xMin: 0, xMax: 2 },
            ],
            xMin: -0.5,
            xMax: 2.5,
            xTicks: [0, 2],
            xTickLabels: { 0: 'a', 2: 'b' },
            fixedYRange: { min: 0, max: 4.5 },
            points: [
              { x: 0, y: 1, label: '', tone: 'accent' },
              { x: 2, y: 2, label: '', tone: 'accent', style: 'open' },
              { x: 2, y: 4, label: '', tone: 'accent' },
            ],
            xAxisLabel: 'x',
            yAxisLabel: 'y',
            caption: R`La sécante (en gris) a pour pente $\frac{3}{2}$. Mais h saute en b : sa pente vaut toujours $\frac{1}{2}$.`,
          },
        ],
      },
      {
        kind: 'definition',
        label: 'Théorème de Rolle',
        items: [
          R`Soit f continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$, avec $f(a) = f(b)$. Alors il existe au moins un réel c dans $]a\,;b[$ tel que $f'(c) = 0$.`,
          R`C'est un cas particulier du théorème de Lagrange : la sécante est horizontale. La tangente au point $(c\,;f(c))$ est donc horizontale, elle aussi.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'une pente de 50 % sur un toboggan',
        formula: R`Un toboggan descend de 2 m de haut sur 4 m de long, sans bosse ni coin. Montre qu'en un endroit au moins, sa pente vaut $-\frac{1}{2}$ (50 % en descente).`,
        steps: [
          { tag: 'modèle', text: R`La hauteur est une fonction f de la distance x, avec $f(0) = 2$ et $f(4) = 0$. Sans bosse ni coin : f est continue et dérivable.` },
          { tag: 'pente moyenne', text: R`$\dfrac{f(4)-f(0)}{4-0} = \dfrac{0-2}{4} = -\dfrac{1}{2}$.` },
          { tag: 'théorème de Lagrange', text: R`Il existe c dans $]0\,;4[$ tel que $f'(c) = -\dfrac{1}{2}$. En ce point, la pente vaut 50 % en descente.` },
        ],
        result: {
          tag: 'conclusion',
          text: R`On le prouve sans connaître f ! Au point 11, on trouve une formule possible : $f(x) = \dfrac{x^3}{16} - \dfrac{3x^2}{8} + 2$. Avec elle, $c = 2 - \dfrac{2\sqrt{3}}{3} \approx 0{,}85$ ou $c = 2 + \dfrac{2\sqrt{3}}{3} \approx 3{,}15$.`,
        },
      },
      {
        kind: 'historique',
        titre: 'Rolle, Lagrange et le mot « dérivée »',
        text: R`Le Français **Michel Rolle** (1652–1719) publie en 1691 un résultat sur les racines des polynômes : c'est l'origine de son théorème. **Joseph-Louis Lagrange** (1736–1813) naît à Turin, puis travaille à Berlin et à Paris. En 1797, dans sa « Théorie des fonctions analytiques », il énonce le théorème qui porte son nom. C'est aussi lui qui choisit le mot « dérivée » et la notation $f'(x)$.`,
      },
      {
        kind: 'atelier',
        tag: 'lagrange-rolle-widget',
        label: 'Manipule toi-même : une tangente parallèle à la sécante',
        caption:
          'Choisis une courbe, puis déplace a et b. Les tangentes vertes sont parallèles à la sécante (AB), en un réel c entre a et b. Le panneau vérifie les deux hypothèses du théorème de Lagrange. Mets le pic ou le saut entre a et b : plus aucune tangente ne convient. Le bouton « Rolle » choisit b pour que f(a) = f(b).',
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 3)
      { kind: 'subheading', text: 'Signe de f′ et sens de variation' },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x * x * x) / 3 - 2 * x * x + 3 * x + 1, tone: 'accent' },
            { fn: (x) => (x - 1) * (x - 3), tone: 'good' },
          ],
          xMin: -0.5,
          xMax: 4.5,
          xTicks: [1, 3],
          fixedYRange: { min: -1.5, max: 5 },
          points: [
            { x: 1, y: 7 / 3, label: 'max (1 ; 7/3)', tone: 'accent', labelPos: 'above' },
            { x: 3, y: 1, label: 'min (3 ; 1)', tone: 'accent', labelPos: 'below' },
          ],
          textLabels: [
            { x: 4.3, y: 2.6, text: 'f', tone: 'accent' },
            { x: 0.1, y: 3.4, text: 'f′', tone: 'good' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`$f(x) = \dfrac{x^3}{3} - 2x^2 + 3x + 1$ (orange) et sa dérivée $f'(x) = (x-1)(x-3)$ (vert). Quand la courbe de f′ est au-dessus de l'axe, f monte. Quand elle est en dessous, f descend.`,
        },
      },
      {
        kind: 'rappel',
        label: 'Rappel — signe de f′ ⟺ sens de variation de f',
        items: [
          '$f\'(x) > 0$ sur un intervalle ⟹ f est **croissante** sur cet intervalle (la courbe monte).',
          '$f\'(x) < 0$ sur un intervalle ⟹ f est **décroissante** sur cet intervalle (la courbe descend).',
          '$f\'(a) = 0$ **et** f′ **change de signe** en a ⟹ f admet un **extremum local** en a. C\'est un maximum si f′ passe de + à −, un minimum si f′ passe de − à +. Local veut dire : le plus haut ou le plus bas tout près de a, pas forcément sur toute la courbe. Ce cas vaut pour une fonction dérivable, en un point à l\'intérieur de son domaine. Les points où f′(a) n\'existe pas sont vus plus bas.',
        ],
      },
      // ⟨rédigé par R2 : synthèse 13 (théorème 6.18 démontré, conclusion « sur I »), exercice 10, exploration 13.⟩
      {
        kind: 'definition',
        label: 'Théorème — signe de f′ et croissance',
        items: [
          R`Soit f dérivable sur un intervalle I. Si $f'(x) > 0$ pour tout x de I, alors f est **strictement croissante** sur I.`,
          R`Strictement croissante veut dire : si $x_1 < x_2$, alors $f(x_1) < f(x_2)$. La valeur de f grandit toujours, elle ne reste jamais égale.`,
          R`De même, si $f'(x) < 0$ pour tout x de I, alors f est **strictement décroissante** sur I.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — si f′ > 0 sur un intervalle I, f est strictement croissante sur I',
        blocks: [
          { kind: 'para', text: R`Prends deux réels $x_1 < x_2$ dans I. L'intervalle $[x_1\,;x_2]$ est dans I. Donc f est dérivable sur $]x_1\,;x_2[$. Elle est aussi continue sur $[x_1\,;x_2]$, car dérivable implique continue (point 4).` },
          { kind: 'para', text: R`Le théorème de Lagrange donne un réel c entre $x_1$ et $x_2$ tel que $f'(c) = \dfrac{f(x_2)-f(x_1)}{x_2-x_1}$.` },
          { kind: 'para', text: R`Le réel c est dans I, donc $f'(c) > 0$. Le quotient est positif. Son dénominateur $x_2 - x_1$ est positif. Donc son numérateur aussi : $f(x_2) - f(x_1) > 0$, autrement dit $f(x_1) < f(x_2)$.` },
          { kind: 'para', text: R`Ce raisonnement vaut pour tous les réels $x_1 < x_2$ de I. Donc f est strictement croissante sur tout l'intervalle I.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — si f′ < 0 sur un intervalle I, f est strictement décroissante sur I',
        blocks: [
          { kind: 'para', text: R`Même chemin. Prends $x_1 < x_2$ dans I. Le théorème de Lagrange donne un réel c entre $x_1$ et $x_2$ tel que $f'(c) = \dfrac{f(x_2)-f(x_1)}{x_2-x_1}$.` },
          { kind: 'para', text: R`Cette fois, $f'(c) < 0$. Le dénominateur est positif, donc le numérateur est négatif : $f(x_2) < f(x_1)$. Donc f est strictement décroissante sur I.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — si f′ s\'annule en a en passant de + à −, f a un maximum local en a',
        blocks: [
          { kind: 'para', text: R`Suppose f dérivable sur un intervalle $]a-r\,;a+r[$, avec $f'(a) = 0$. Suppose aussi $f' > 0$ à gauche de a et $f' < 0$ à droite.` },
          { kind: 'para', text: R`**À gauche.** Prends x dans $]a-r\,;a[$. Le théorème de Lagrange sur $[x\,;a]$ donne $f(a) - f(x) = f'(c)\,(a-x)$, avec c entre x et a. Or $f'(c) > 0$ et $a - x > 0$. Donc $f(x) < f(a)$.` },
          { kind: 'para', text: R`**À droite.** Prends x dans $]a\,;a+r[$. Le théorème de Lagrange sur $[a\,;x]$ donne $f(x) - f(a) = f'(c)\,(x-a)$. Or $f'(c) < 0$ et $x - a > 0$. Donc $f(x) < f(a)$.` },
          { kind: 'para', text: R`Sur tout l'intervalle $]a-r\,;a+r[$, $f(x) \leq f(a)$ : f a un maximum local en a (définition au point 8). Si f′ passe de − à +, les inégalités changent de sens : c'est un minimum local.` },
        ],
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 5)
      {
        kind: 'exemple',
        badge: 'signe de f′ sur une cubique',
        formula: '$f(x) = x^3 - 3x$. Étudie le signe de f\'(x), et déduis-en les variations et les extremums de f.',
        steps: [
          { tag: 'dériver', text: '$f\'(x) = 3x^2-3 = 3(x-1)(x+1)$' },
          {
            tag: 'signe de f′ — racines en x=−1 et x=1',
            text: '$x<-1$ : $f\'(x)>0$ (croissante) ; $-1<x<1$ : $f\'(x)<0$ (décroissante) ; $x>1$ : $f\'(x)>0$ (croissante)',
          },
          { tag: 'extremums — là où f′ change de signe', text: 'maximum local en $x=-1$ : $f(-1)=-1+3=2$ ; minimum local en $x=1$ : $f(1)=1-3=-2$' },
        ],
        result: {
          tag: 'variations',
          text: 'f est strictement croissante sur $]-\\infty\\,;-1]$, strictement décroissante sur $[-1\\,;1]$, puis strictement croissante sur $[1\\,;+\\infty[$. Sa forme (bol ou dôme) est étudiée au point 9.',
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
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'f(x)',
          caption: 'f(x)=x³−3x — vert = f′>0 (croissante), rouge = f′<0 (décroissante)',
        },
      },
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
    essentiel: [
      R`$f(a)$ est un maximum local s'il existe un intervalle ouvert autour de a où $f(x) \leq f(a)$. Minimum local : $f(x) \geq f(a)$.`,
      R`Tableau de signes de f′ : maximum local si f′ passe de + à −, minimum local si f′ passe de − à +. $f'(a) = 0$ seul ne suffit pas : $x^3+2$ n'a pas d'extremum en 0.`,
      R`Sur un intervalle fermé $[a\,;b]$, compare les extremums locaux et les valeurs aux bornes. L'extremum absolu peut être à une borne.`,
    ],
    enTroisPhrases: [
      R`On cherche les maximums et les minimums d'une fonction, tout près d'un point ou partout.`,
      R`Le tableau de signes de $f'$ donne les extremums locaux : + puis −, c'est un maximum.`,
      R`Sur $[a\,;b]$, compare aussi les valeurs aux bornes : l'extremum absolu peut s'y trouver.`,
    ],
    cartes: [
      { question: 'Extremums locaux de $f(x) = x^3-3x$ ?', reponse: '$f\'(x) = 3(x-1)(x+1)$ : maximum local 2 en $x = -1$, minimum local $-2$ en $x = 1$.' },
      { question: 'Où est l\'erreur ? « $f\'(0) = 0$, donc $f(x) = x^3+2$ admet un extremum en 0. »', reponse: '$f\'(x) = 3x^2 \\geq 0$ ne change pas de signe : pas d\'extremum en 0.' },
      { question: 'Zéros de $f\'(x) = 3x^2-6x-3$ ?', reponse: '$\\Delta = 72$ : $x = 1 \\pm \\sqrt{2}$, en valeurs exactes.' },
      { question: R`Traverser le lac : $T'(\theta) = 0$ en $\theta = \frac{\pi}{6}$. Est-ce le trajet le plus rapide ?`, reponse: R`Non : c'est un maximum, le trajet le plus lent. Le plus rapide est à une borne : tout à pied, $\frac{\pi}{5} \approx 0{,}63$ h.` },
    ],
    utilise: [
      { cible: '5e-6h/limites-et-asymptotes#domaine-operations', poids: 'utile', rappel: 'dom f est l\'ensemble des x pour lesquels f(x) peut être calculé. Un dénominateur doit être $\\ne 0$, le radicande d\'une racine d\'indice pair doit être $\\ge 0$ ; une racine impaire ou une valeur absolue n\'impose aucune condition.' },
    ],
    blocks: [
      // ⟨rédigé par R2 : synthèse 12 (définitions 6.16 et 6.17), exercices 21 (1–4) et 39.⟩
      {
        kind: 'definition',
        label: 'Maximum et minimum, local ou absolu',
        items: [
          R`Soit f une fonction et a un réel de son domaine. Un intervalle ouvert ne contient pas ses bornes, comme $]a-1\,;a+1[$.`,
          R`$f(a)$ est un **maximum local** de f s'il existe un intervalle ouvert I contenant a où $f(x) \leq f(a)$. Cette inégalité doit être vraie pour tous les x de I où f existe.`,
          R`$f(a)$ est un **minimum local** de f s'il existe un tel intervalle où $f(x) \geq f(a)$.`,
          R`Le **maximum absolu** est la plus grande valeur de f sur tout son domaine, s'il existe. Le **minimum absolu** est la plus petite. Un **extremum** est un maximum ou un minimum.`,
        ],
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 7, 8)
      {
        kind: 'attention',
        label: 'f′(a)=0 ne garantit pas un extremum',
        text:
          'Prends une fonction dérivable et un point intérieur, pas à un bout du domaine. Là, la condition $f\'(a)=0$ est **nécessaire** pour un extremum local : sans elle, pas d\'extremum. Mais elle ne suffit jamais à elle seule. Il faut en plus que f′ **change vraiment de signe** autour de a. Plus bas, tu verras un cas classique où ça échoue : un point critique sans extremum, $f(x)=x^3+2$ en $x=0$.',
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
      { kind: 'subheading', text: 'Zéros avec une racine carrée, fonction rationnelle' },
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
              '**Domaine** : $(x-1)^2 - 4 = 0$ $\\iff x - 1 = \\pm 2$ $\\iff x = -1$ ou $x = 3$, donc ' +
              '$\\text{dom}\\, f = \\mathbb{R} \\setminus \\{-1\\,;3\\}$.',
          },
          {
            kind: 'para',
            text:
              '**Dérivée** (règle de $\\frac{1}{u}$, avec $u = (x-1)^2 - 4$ et $u\' = 2(x-1)$) : ' +
              '$f\'(x) = \\dfrac{-4 \\cdot 2(x-1)}{\\left((x-1)^2-4\\right)^2}$ $= \\dfrac{-8(x-1)}{\\left((x-1)^2-4\\right)^2}$. ' +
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
      // ⟨rédigé par R2 : exercice 21 (1 à 4).⟩
      {
        kind: 'astuce',
        label: 'Pour t\'entraîner : quatre études locales',
        text: R`Cherche les extremums locaux de chaque fonction, puis compare avec ces réponses.`,
        items: [
          R`$x^3 - 3x^2 - 9x + 1$ : maximum local en $-1$, minimum local en $3$.`,
          R`$\dfrac{x}{x^2+1}$ : minimum local en $-1$, maximum local en $1$.`,
          R`$2x^4 - 3x^2$ : maximum local en $0$, minimum local en $-\dfrac{\sqrt{3}}{2}$ et en $\dfrac{\sqrt{3}}{2}$.`,
          R`$x^2 + \dfrac{1}{x}$ : un seul extremum, un minimum local en $\dfrac{1}{\sqrt[3]{2}}$.`,
        ],
      },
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
          { tag: 'dériver et résoudre f′(t)=0', text: '$f\'(t) = 3t^2-12t+9$ $= 3(t-1)(t-3) = 0$ $\\iff t=1$ ou $t=3$ (tous deux dans $]0\\,;5[$)' },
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
      {
        kind: 'exemple',
        badge: 'le point critique est le trajet le plus lent : traverser un lac',
        formula: R`Tu veux aller d'un bord d'un lac rond, de 2 km de diamètre, au point opposé. Tu rames à 2,5 km/h selon un angle $\theta$, puis tu marches à 5 km/h le long du bord. Le temps vaut $T(\theta) = 0{,}8\cos\theta + 0{,}4\,\theta$ (en heures), avec $\theta \in [0\,;\frac{\pi}{2}]$. Quel trajet est le plus rapide ?`,
        steps: [
          { tag: 'dériver et résoudre T′(θ) = 0', text: R`$T'(\theta) = -0{,}8\sin\theta + 0{,}4 = 0$ $\iff \sin\theta = \dfrac{1}{2}$ $\iff \theta = \dfrac{\pi}{6}$ dans l'intervalle.` },
          { tag: 'signe de T′', text: R`$T' > 0$ avant $\dfrac{\pi}{6}$ et $T' < 0$ après : c'est un **maximum**, $T(\frac{\pi}{6}) \approx 0{,}90$ h.` },
          { tag: 'valeurs aux bornes', text: R`$T(0) = 0{,}8$ h (tout en barque) et $T(\frac{\pi}{2}) = \dfrac{\pi}{5} \approx 0{,}63$ h (tout à pied).` },
        ],
        result: {
          tag: 'conclusion',
          text: R`Le trajet le plus rapide est tout à pied : $\dfrac{\pi}{5} \approx 0{,}63$ h. Le point critique donne le trajet le plus lent ! Il faut toujours vérifier sa nature et comparer aux bornes.`,
        },
      },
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
    essentiel: [
      R`Concavité tournée vers le haut (convexe, $\cup$) sur I : f′ est croissante sur I. Vers le bas (concave, $\cap$) : f′ est décroissante sur I.`,
      R`$f'' > 0$ sur I : concavité vers le haut. $f'' < 0$ sur I : concavité vers le bas.`,
      R`Un point d'inflexion est un point où la concavité change de sens, par exemple là où f″ change de signe. La tangente peut y être verticale.`,
    ],
    enTroisPhrases: [
      R`La concavité dit si la courbe a la forme d'un bol ou d'un dôme.`,
      R`Si $f'' > 0$, la courbe est un bol ; si $f'' < 0$, c'est un dôme.`,
      R`Au point d'inflexion, la courbe passe de l'un à l'autre et traverse sa tangente.`,
    ],
    cartes: [
      { question: R`Que veut dire « f tourne sa concavité vers le haut sur I » ?`, reponse: R`f′ est croissante sur I : la courbe a la forme d'un bol ($\cup$), au-dessus de ses tangentes.` },
      { question: R`Où est l'erreur ? « $f''(x) > 0$ sur cet intervalle, donc f y est croissante. »`, reponse: R`f″ donne la **forme** (bol, $\cup$), pas le sens de variation, qui se lit sur f′.` },
      { question: R`$f''(0) = 0$ pour $f(x) = x^4$. Y a-t-il un point d'inflexion en $0$ ?`, reponse: R`Non : $f''(x) = 12x^2$ ne change pas de signe. La courbe reste un bol.` },
      { question: R`$\sqrt[3]{x}$ a-t-elle un point d'inflexion en $0$ ?`, reponse: R`Oui : la concavité change de sens en $0$. La tangente y est verticale, et f″ n'existe pas en $0$.` },
    ],
    blocks: [
      // ⟨rédigé par R2 : exploration 14, synthèse 14 (définitions 6.19 à 6.21, règles a–c démontrées), exercices 11 et 23.⟩
      {
        kind: 'para',
        text: R`Le signe de f′ dit si la courbe monte ou descend (point 7). Mais deux courbes qui montent peuvent avoir des formes différentes : en bol ou en dôme. Cette forme s'appelle la **concavité**.`,
      },
      {
        kind: 'exemple',
        badge: 'tangentes au-dessus ou en dessous de la courbe',
        formula: R`Voici la courbe de $f(x) = \dfrac{x^3}{3} - 2x^2 + 3x + 1$ (point 7) et deux de ses tangentes, en $\frac{1}{2}$ et en $\frac{7}{2}$. Où sont-elles par rapport à la courbe ?`,
        steps: [
          { tag: 'avant 2 : un dôme', text: R`La tangente en $\frac{1}{2}$ est **au-dessus** de la courbe. Les pentes diminuent : $f'(x) = x^2 - 4x + 3$ décroît sur $]-\infty\,;2]$.` },
          { tag: 'après 2 : un bol', text: R`La tangente en $\frac{7}{2}$ est **en dessous** de la courbe. Les pentes augmentent : f′ croît sur $[2\,;+\infty[$.` },
        ],
        result: {
          tag: 'en 2 : la forme change',
          text: R`La dérivée de f′ est $f''(x) = 2x - 4$. Elle est négative avant 2, positive après. Le point $(2\,;\frac{5}{3})$ est un point d'inflexion.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x * x * x) / 3 - 2 * x * x + 3 * x + 1, tone: 'accent' },
            { fn: (x) => 49 / 24 + 1.25 * (x - 0.5), tone: 'bad', xMin: -0.4, xMax: 1.6 },
            { fn: (x) => 31 / 24 + 1.25 * (x - 3.5), tone: 'good', xMin: 2.6, xMax: 4.4 },
          ],
          xMin: -0.5,
          xMax: 4.5,
          xTicks: [0.5, 2, 3.5],
          xTickLabels: { 0.5: '1/2', 3.5: '7/2' },
          fixedYRange: { min: -1, max: 4 },
          points: [
            { x: 0.5, y: 49 / 24, label: '', tone: 'bad' },
            { x: 3.5, y: 31 / 24, label: '', tone: 'good' },
            { x: 2, y: 5 / 3, label: 'inflexion', tone: 'accent', labelPos: 'left' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`En rouge, la tangente en $\frac{1}{2}$, au-dessus de la courbe (dôme). En vert, la tangente en $\frac{7}{2}$, en dessous (bol).`,
        },
      },
      {
        kind: 'definition',
        label: 'Concavité et point d\'inflexion',
        items: [
          R`Soit f dérivable sur un intervalle I. On dit que f tourne sa **concavité vers le haut** ($\cup$) sur I si f′ est croissante sur I. On dit aussi que f est **convexe** sur I.`,
          R`On dit que f tourne sa **concavité vers le bas** ($\cap$) sur I si f′ est décroissante sur I. On dit aussi que f est **concave** sur I.`,
          R`Soit f continue en a. On suppose que le taux d'accroissement a une limite en a : un nombre, $+\infty$ ou $-\infty$. Le point $(a\,;f(a))$ est un **point d'inflexion** si la concavité change de sens en ce point.`,
          R`D'autres livres donnent d'autres définitions de la concavité, par exemple sans la dérivée.`,
        ],
      },
      {
        kind: 'para',
        text: R`La **dérivée seconde** f″ est la dérivée de f′. Son signe donne souvent la concavité, grâce au théorème du point 7 appliqué à f′.`,
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 4, 6, 9)
      {
        kind: 'rappel',
        label: 'Signe de f″ et concavité de f',
        items: [
          'f″ est la dérivée de f′ : c\'est la **dérivée seconde** de f. $f\'\'(x) > 0$ sur un intervalle ⟹ f est **convexe** (symbole ∪). La courbe a la forme d\'un « bol » et reste au-dessus de chacune de ses tangentes.',
          '$f\'\'(x) < 0$ sur un intervalle ⟹ f est **concave** (symbole ∩). La courbe a la forme d\'un « dôme » et reste en dessous de chacune de ses tangentes.',
          'Un **point d\'inflexion** est un point où f″ **change de signe**. La courbe y traverse sa tangente : elle passe d\'une forme (bol ou dôme) à l\'autre.',
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — si f″ > 0 sur un intervalle I, la concavité de f est tournée vers le haut sur I',
        blocks: [
          { kind: 'para', text: R`La fonction f″ est la dérivée de f′. Suppose $f''(x) > 0$ pour tout x de I. Le théorème du point 7, appliqué à f′, dit : f′ est strictement croissante sur I.` },
          { kind: 'para', text: R`Une fonction strictement croissante est croissante. Par définition, f tourne donc sa concavité vers le haut sur I. Si $f'' < 0$ sur I, f′ est décroissante : concavité vers le bas.` },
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
      {
        kind: 'attention',
        label: 'Un point d\'inflexion peut avoir une tangente verticale',
        text: R`Prends $f(x) = \sqrt[3]{x} + \dfrac{x}{2} - 5$ près de $0$. Le taux d'accroissement en $0$ tend vers $+\infty$ : la tangente en $(0\,;-5)$ est verticale. Ici, $f''(x) = -\dfrac{2}{9\sqrt[3]{x^5}}$ n'existe pas en $0$. Pourtant f″ est positive avant $0$ et négative après. La concavité change de sens : $(0\,;-5)$ est un point d'inflexion. Au point 6, le point A de la figure est aussi un point d'inflexion à tangente verticale.`,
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
      // ⟨rédigé par R2 : exercice 11 (tableau des six allures), exercice 23 (esquisser localement).⟩
      { kind: 'subheading', text: 'Décrire une courbe avec les signes de f′ et de f″' },
      {
        kind: 'para',
        text: R`Ensemble, les signes de f′ et de f″ décrivent l'allure de la courbe. Par exemple, « f croît de moins en moins vite » : f monte ($f' > 0$) en forme de dôme ($f'' < 0$).`,
      },
      {
        kind: 'featureTable',
        headers: ['Allure de la courbe de f', 'Signe de f′', 'Signe de f″'],
        rows: [
          ['croît de plus en plus vite', 'f′ > 0', 'f″ > 0'],
          ['croît de moins en moins vite', 'f′ > 0', 'f″ < 0'],
          ['décroît de plus en plus vite', 'f′ < 0', 'f″ < 0'],
          ['décroît de moins en moins vite', 'f′ < 0', 'f″ > 0'],
          ['maximum en (a ; f(a)), en forme de dôme', 'f′(a) = 0', 'f″(a) < 0'],
          ['minimum en (a ; f(a)), en forme de bol', 'f′(a) = 0', 'f″(a) > 0'],
        ],
      },
      {
        kind: 'exemple',
        badge: 'esquisser une courbe près d\'un point avec f, f′ et f″',
        formula: R`On sait que $f(0) = 2$, $f'(0) = 1$ et $f''(0) = 2$. On suppose que f″ reste positive près de $0$. Esquisse la courbe de f sur $[-1\,;1]$.`,
        steps: [
          { tag: 'le point', text: R`$f(0) = 2$ : la courbe passe par $(0\,;2)$.` },
          { tag: 'la tangente', text: R`$f'(0) = 1$ : la tangente en ce point a pour pente 1. Son équation est $y = x + 2$.` },
          { tag: 'la forme', text: R`$f'' > 0$ près de $0$ : la concavité est tournée vers le haut. La courbe est un bol, au-dessus de sa tangente.` },
        ],
        result: {
          tag: 'esquisse',
          text: R`La courbe touche la droite $y = x + 2$ en $(0\,;2)$ et reste au-dessus. Autre cas : $f(-1) = 0{,}5$, $f'(-1) = -2$ et $f''(-1) = -1$ sur $[-2\,;0]$. La courbe descend, en dôme, sous sa tangente $y = -2x - 1{,}5$.`,
        },
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => 2 + x + x * x, tone: 'accent', xMin: -1, xMax: 1 },
            { fn: (x) => x + 2, tone: 'good', xMin: -1.2, xMax: 1.2 },
          ],
          xMin: -1.4,
          xMax: 1.4,
          xTicks: [-1, 1],
          fixedYRange: { min: 0, max: 4.5 },
          points: [{ x: 0, y: 2, label: '(0 ; 2)', tone: 'accent', labelPos: 'above' }],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`Une esquisse possible : la courbe passe par $(0\,;2)$, touche la tangente $y = x + 2$ (en vert) et reste au-dessus.`,
        },
      },
      // (copié de la 5e (4h), point 4 « signe-derivees », blocs 15)
      {
        kind: 'entrainement',
        title: 'Association graphique/mots ↔ signe de f′/f″',
        generatorId: '56gen89',
        description: [
          'Associe un graphique de f à son graphique de f′, ou à une description de f′ et f″ en mots. Tu relies le signe de la dérivée à l\'allure de la courbe. Polynômes, fractions, racines et sinus. En niveau avancé : points anguleux, points de rebroussement et tangentes verticales.',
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
    essentiel: [
      'La courbe monte : f′ > 0. Elle descend : f′ < 0. Elle change de direction en un sommet lisse : c\'est un extremum, où f′ vaut 0 et change de signe.',
      'Forme de bol : convexe, f″ > 0. Forme de dôme : concave, f″ < 0. Le passage de l\'un à l\'autre est un point d\'inflexion.',
      'Sur le graphique de f′, un zéro où f′ change de signe donne un extremum de f. Un extremum de f′ donne un point d\'inflexion de f. Pour tracer f, il faut aussi un point de f.',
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
          'Toutes les notions des points 7 à 9 se lisent directement sur un graphique de f. Tu n\'as besoin de calculer **aucune** dérivée : il suffit de reconnaître les formes.',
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
      // ⟨rédigé par R2 : exercice 24 (tracer f′ depuis f, et l'inverse), exercice 18.⟩
      { kind: 'subheading', text: 'Tracer l\'allure de f′ à partir du graphique de f' },
      {
        kind: 'methode',
        label: 'Du graphique de f à celui de f′',
        items: [
          R`Repère les points où la tangente est horizontale : là, $f'$ vaut $0$. La courbe de f′ coupe l'axe des abscisses.`,
          R`Là où f monte, la courbe de f′ est au-dessus de l'axe. Là où f descend, elle est en dessous.`,
          R`Lis quelques pentes sur le quadrillage : 1 carreau vers la droite, combien vers le haut ou le bas ? Place ces valeurs de f′.`,
          R`Un point d'inflexion de f donne un extremum de f′. Relie ensuite les points obtenus par une courbe lisse.`,
        ],
      },
      {
        kind: 'illustration',
        illustration: {
          kind: 'curvePlot',
          curves: [
            { fn: (x) => (x * x * x) / 6 - (x * x) / 4 - x + 1, tone: 'accent' },
            { fn: (x) => ((x - 2) * (x + 1)) / 2, tone: 'good' },
          ],
          xMin: -2.5,
          xMax: 3.5,
          xTicks: [-1, 0.5, 2],
          xTickLabels: { 0.5: '1/2' },
          fixedYRange: { min: -1.5, max: 3.5 },
          grid: true,
          yTicks: [-1, 1, 2, 3],
          points: [
            { x: -1, y: 19 / 12, label: 'max', tone: 'accent', labelPos: 'above' },
            { x: 2, y: -2 / 3, label: 'min', tone: 'accent', labelPos: 'below' },
            { x: 0.5, y: 11 / 24, label: 'inflexion', tone: 'accent', labelPos: 'left' },
            { x: 0.5, y: -9 / 8, label: 'min de f′', tone: 'good', labelPos: 'below' },
          ],
          textLabels: [
            { x: -2.3, y: -1.1, text: 'f', tone: 'accent' },
            { x: -1.95, y: 2.6, text: 'f′', tone: 'good' },
          ],
          xAxisLabel: 'x',
          yAxisLabel: 'y',
          caption: R`En orange, la courbe de f ; en vert, l'allure de f′ qu'on en déduit. Sous le maximum et le minimum de f, f′ vaut $0$. Sous le point d'inflexion, f′ atteint son minimum.`,
        },
      },
      {
        kind: 'astuce',
        label: 'Le graphique de f′ ne donne pas la hauteur de f',
        text: R`Les fonctions f et $f + 3$ ont la même dérivée : leurs courbes sont décalées verticalement. Pour tracer f à partir de f′, il faut donc connaître au moins un point de f, par exemple $f(0) = 1$.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — à chaque fonction, sa dérivée',
        blocks: [
          { kind: 'para', text: R`Voici quatre courbes A, B, C et D. Associe chacune à sa dérivée : $6x - 3x^2$, $-2x$, $-1$ ou $2x - 1$. Justifie.` },
          {
            kind: 'illustrationGroup',
            items: [
              { kind: 'curvePlot', curves: [{ fn: (x) => -x * x, tone: 'accent' }], xMin: -2, xMax: 2, xTicks: [], fixedYRange: { min: -3, max: 1 }, xAxisLabel: 'x', yAxisLabel: 'y', caption: 'A' },
              { kind: 'curvePlot', curves: [{ fn: (x) => 3 * x * x - x * x * x, tone: 'accent' }], xMin: -1, xMax: 3.2, xTicks: [2], fixedYRange: { min: -1.5, max: 5 }, xAxisLabel: 'x', yAxisLabel: 'y', caption: 'B' },
              { kind: 'curvePlot', curves: [{ fn: (x) => -x, tone: 'accent' }], xMin: -2, xMax: 2, xTicks: [], fixedYRange: { min: -2, max: 2 }, xAxisLabel: 'x', yAxisLabel: 'y', caption: 'C' },
              { kind: 'curvePlot', curves: [{ fn: (x) => x * x - x, tone: 'accent' }], xMin: -1.5, xMax: 2.5, xTicks: [0.5], xTickLabels: { 0.5: '1/2' }, fixedYRange: { min: -1, max: 3.5 }, xAxisLabel: 'x', yAxisLabel: 'y', caption: 'D' },
            ],
          },
          { kind: 'para', text: R`**C** est une droite de pente $-1$ : sa dérivée est la constante $-1$.` },
          { kind: 'para', text: R`**A** et **D** sont des paraboles. A a un maximum en $0$ : sa dérivée s'annule en $0$ et passe de + à −. C'est $-2x$.` },
          { kind: 'para', text: R`D a un minimum en $\frac{1}{2}$ : sa dérivée s'annule en $\frac{1}{2}$ et passe de − à +. C'est $2x - 1$.` },
          { kind: 'para', text: R`**B** descend jusqu'en $0$, monte jusqu'en $2$, puis redescend. C'est $6x - 3x^2 = 3x(2-x)$ : négative avant $0$, positive entre $0$ et $2$, négative après $2$.` },
        ],
      },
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
          'Seul le graphique de f′ est donné : une parabole, une cubique ou une droite. Déduis-en le signe de f′ et les extremums de f. Attention aux zéros sans changement de signe. Trouve aussi la concavité de f et ses points d\'inflexion.',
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
    essentiel: [
      'Ordre fixe : domaine → limites et asymptotes → f′ et son signe → variations et extremums → f″ et concavité → coordonnées des points remarquables → synthèse et graphique.',
      'Le tableau récapitulatif réunit les signes de f′ et de f″. Jamais de point d\'inflexion en une valeur exclue : $f(x) = (x-1)+\\dfrac{4}{x-1}$ est concave puis convexe, sans point d\'inflexion.',
      R`Avec un paramètre, on traduit chaque condition par une équation. On vérifie ensuite la nature des points obtenus.`,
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
      { question: R`$f(x) = ax^4 + bx^2 + x + 3$ : quand les tangentes en $1$ et en $-1$ sont-elles confondues ?`, reponse: R`Quand $b = -2a$, pour tout réel a. La tangente commune est alors $y = x + 3 - a$.` },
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
          { tag: 'zéros de f′ — résoudre f′(x)=0', text: '$1 = \\dfrac{4}{(x-1)^2}$ $\\iff (x-1)^2 = 4$ $\\iff x-1 = \\pm 2$ $\\iff x = -1$ ou $x = 3$' },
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
          'Le domaine et la nature de l\'asymptote verticale suivent **exactement** les techniques de [[5e-6h/limites-et-asymptotes#etude-fonction]]. Vraie asymptote ou point vide ? On le décide par le test du numérateur. L\'asymptote oblique $y = mx + p$ se trouve par division euclidienne ou par la méthode des limites ([[5e-6h/limites-et-asymptotes#asymptotes-cauchy]]). L\'étude complète ajoute seulement f′, f″ et leurs tableaux de signes à ce que tu sais déjà.',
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
      // ⟨rédigé par R2 : exercice 26 (tableau récapitulatif), remarque sur les fonctions paires, impaires, périodiques.⟩
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — étude complète avec un tableau récapitulatif',
        blocks: [
          { kind: 'para', text: R`Étudie $f(x) = \dfrac{x^2 - 3x + 2}{x^2}$ et rassemble tout dans un seul tableau.` },
          { kind: 'para', text: R`**Domaine** : $\mathbb{R}_0$, autrement dit $\mathbb{R} \setminus \{0\}$. **Zéros** : $x^2 - 3x + 2 = (x-1)(x-2)$ s'annule en $1$ et en $2$.` },
          { kind: 'para', text: R`**Asymptotes** : en $0$, le numérateur tend vers $2$ et $x^2 \to 0^+$. Donc $f(x) \to +\infty$ des deux côtés : asymptote verticale $x = 0$. En $\pm\infty$, $f(x) \to 1$ : asymptote horizontale $y = 1$.` },
          { kind: 'para', text: R`**Dérivées** : $f'(x) = \dfrac{3x-4}{x^3}$, nulle en $\frac{4}{3}$. Puis $f''(x) = \dfrac{-6x+12}{x^4}$, nulle en $2$.` },
          {
            kind: 'signTable',
            caption: 'Tableau récapitulatif : signes de f′ et de f″, variations et concavité de f (PI = point d\'inflexion)',
            rows: [
              {
                label: 'x',
                cells: [
                  { text: '−∞', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '0', tone: 'plain' },
                  { text: '', tone: 'plain' },
                  { text: '1', tone: 'zero' },
                  { text: '', tone: 'plain' },
                  { text: '4/3', tone: 'zero' },
                  { text: '', tone: 'plain' },
                  { text: '2', tone: 'zero' },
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
                  { text: '−', tone: 'neg' },
                  { text: '−', tone: 'neg' },
                  { text: '−', tone: 'neg' },
                  { text: '0', tone: 'zero' },
                  { text: '+', tone: 'pos' },
                  { text: '+', tone: 'pos' },
                  { text: '+', tone: 'pos' },
                  { text: '', tone: 'plain' },
                ],
              },
              {
                label: 'Signe de f″(x)',
                cells: [
                  { text: '', tone: 'plain' },
                  { text: '+', tone: 'pos' },
                  { text: '∄', tone: 'plain' },
                  { text: '+', tone: 'pos' },
                  { text: '+', tone: 'pos' },
                  { text: '+', tone: 'pos' },
                  { text: '+', tone: 'pos' },
                  { text: '+', tone: 'pos' },
                  { text: '0', tone: 'zero' },
                  { text: '−', tone: 'neg' },
                  { text: '', tone: 'plain' },
                ],
              },
              {
                label: 'Variations et concavité de f',
                cells: [
                  { text: 'AH y = 1', tone: 'plain' },
                  { text: '↗ ∪', tone: 'plain' },
                  { text: 'AV +∞ | +∞', tone: 'plain' },
                  { text: '↘ ∪', tone: 'plain' },
                  { text: '0', tone: 'zero' },
                  { text: '↘ ∪', tone: 'plain' },
                  { text: 'min −1/8', tone: 'zero' },
                  { text: '↗ ∪', tone: 'plain' },
                  { text: 'PI 0', tone: 'zero' },
                  { text: '↗ ∩', tone: 'plain' },
                  { text: 'AH y = 1', tone: 'plain' },
                ],
              },
            ],
          },
          { kind: 'para', text: R`**Synthèse** : minimum local $\left(\frac{4}{3}\,;-\frac{1}{8}\right)$, point d'inflexion $(2\,;0)$. La pente de la tangente en ce point vaut $f'(2) = \frac{1}{4}$.` },
          {
            kind: 'illustration',
            illustration: {
              kind: 'curvePlot',
              curves: [
                { fn: (x) => (x * x - 3 * x + 2) / (x * x), tone: 'accent', xMin: -3, xMax: -0.6 },
                { fn: (x) => (x * x - 3 * x + 2) / (x * x), tone: 'accent', xMin: 0.42, xMax: 6 },
                { fn: (x) => (x - 2) / 4, tone: 'good', xMin: 1.2, xMax: 3.2 },
              ],
              xMin: -3,
              xMax: 6,
              xTicks: [],
              fixedYRange: { min: -0.4, max: 2.5 },
              verticalAsymptotes: [{ x: 0 }],
              horizontalAsymptotes: [{ y: 1, label: 'y=1' }],
              points: [
                { x: 4 / 3, y: -1 / 8, label: 'min', tone: 'bad', labelPos: 'below' },
                { x: 2, y: 0, label: 'PI', tone: 'good', labelPos: 'right' },
              ],
              xAxisLabel: 'x',
              yAxisLabel: 'y',
              caption: R`$f(x) = \dfrac{x^2-3x+2}{x^2}$ : asymptotes $x = 0$ et $y = 1$, minimum $\left(\frac{4}{3}\,;-\frac{1}{8}\right)$, point d'inflexion $(2\,;0)$ avec sa tangente (en vert).`,
            },
          },
        ],
      },
      {
        kind: 'astuce',
        label: 'Gagner du temps avec une fonction paire, impaire ou périodique',
        text: R`Une fonction paire vérifie $f(-x) = f(x)$ : sa courbe est la même à gauche et à droite de l'axe vertical. Une fonction impaire vérifie $f(-x) = -f(x)$. Pour elles, étudie f pour $x \geq 0$, puis complète le graphique. Une fonction périodique s'étudie sur une seule période.`,
      },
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
      // ⟨rédigé par R2 : exercice 29 a, exercices 48 et 49 (paramètres).⟩
      {
        kind: 'exemple',
        badge: 'le profil d\'un toboggan',
        formula: R`Un toboggan descend de 2 m de haut sur 4 m de long. Sa pente est horizontale au départ et à l'arrivée. Trouve un profil $f(x) = ax^3 + bx^2 + cx + d$, avec $x \in [0\,;4]$.`,
        steps: [
          { tag: 'traduire les conditions', text: R`$f(0) = 2$ donne $d = 2$. $f'(0) = 0$ donne $c = 0$. $f(4) = 0$ donne $64a + 16b + 2 = 0$. $f'(4) = 0$ donne $48a + 8b = 0$.` },
          { tag: 'résoudre le système', text: R`$b = -6a$, puis $64a - 96a = -2 \iff a = \dfrac{1}{16}$, et $b = -\dfrac{3}{8}$.` },
          { tag: 'vérifier', text: R`$f'(x) = \dfrac{3}{16}x(x-4) \leq 0$ sur $[0\,;4]$ : le toboggan descend toujours. Sa pente la plus forte est en $x = 2$, au point d'inflexion : $f'(2) = -\dfrac{3}{4}$.` },
        ],
        result: { tag: 'profil trouvé', text: R`$f(x) = \dfrac{x^3}{16} - \dfrac{3x^2}{8} + 2$. Le point 7 l'utilise pour trouver où la pente vaut 50 %.` },
      },
      { kind: 'subheading', text: 'Fonctions à paramètres' },
      {
        kind: 'para',
        text: R`Un **paramètre** est une lettre qui remplace un nombre fixe, comme a ou m. On cherche les valeurs du paramètre pour lesquelles la fonction a une propriété voulue.`,
      },
      {
        kind: 'exemple',
        badge: 'une même tangente en 1 et en −1 : une famille de solutions',
        formula: R`Soit $f(x) = ax^4 + bx^2 + x + 3$. Pour quelles valeurs de a et de b les tangentes en $1$ et en $-1$ sont-elles confondues ?`,
        steps: [
          { tag: 'dériver', text: R`$f'(x) = 4ax^3 + 2bx + 1$, donc $f'(1) = 4a + 2b + 1$ et $f'(-1) = -4a - 2b + 1$.` },
          { tag: 'les deux tangentes', text: R`En $1$ : $y = (4a+2b+1)x - 3a - b + 3$. En $-1$ : $y = (-4a-2b+1)x - 3a - b + 3$.` },
          { tag: 'comparer', text: R`Les deux équations ont toujours le même terme constant, $-3a - b + 3$. Les pentes le sont si $4a + 2b + 1 = -4a - 2b + 1 \iff 8a + 4b = 0 \iff b = -2a$.` },
        ],
        result: {
          tag: 'une famille',
          text: R`Pour tout réel a, avec $b = -2a$, la tangente commune est $y = x + 3 - a$. Il n'y a pas un seul couple, mais une infinité. Exemple : $a = 1$, $b = -2$, tangente $y = x + 2$.`,
        },
      },
      {
        kind: 'exemple',
        badge: 'aucun extremum pour 9x³ + px − 2',
        formula: R`Pour quelles valeurs de p la fonction $g(x) = 9x^3 + px - 2$ n'a-t-elle aucun extremum ?`,
        steps: [
          { tag: 'dériver', text: R`$g'(x) = 27x^2 + p$.` },
          { tag: 'p > 0 ou p = 0', text: R`Si $p > 0$, $g' > 0$ partout. Si $p = 0$, $g'(x) = 27x^2$ s'annule en $0$ sans changer de signe. Dans les deux cas, aucun extremum.` },
          { tag: 'p < 0', text: R`$g'$ s'annule en $-\sqrt{-\frac{p}{27}}$ et en $\sqrt{-\frac{p}{27}}$, en changeant de signe : deux extremums.` },
        ],
        result: { tag: 'conclusion', text: R`g n'a aucun extremum si et seulement si $p \geq 0$.` },
      },
      {
        kind: 'astuce',
        label: 'Pour t\'entraîner : deux autres paramètres',
        text: R`Vérifie ces réponses.`,
        items: [
          R`$f(x) = \dfrac{m - 3x + 3x^2}{3x - 4}$ a un maximum et un minimum en deux réels dont la différence vaut $12$ : $m = \dfrac{320}{3}$.`,
          R`$f(x) = \dfrac{mx^2 - 5x}{2x^2 - 4x - 6}$ a un maximum en $x = 2$ : $f'(2) = 0$ donne $m = \dfrac{7}{4}$. Vérifie ensuite que f′ passe de + à − en $2$.`,
        ],
      },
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
  R`**Points non dérivables** — $f$ est continue en $a$. Si la limite du taux d'accroissement est infinie : tangente verticale. Limites à gauche et à droite infinies et différentes : point de rebroussement. Différentes, pas toutes deux infinies : point anguleux.`,
  R`**Lagrange et Rolle** — $f$ continue sur $[a\,;b]$ et dérivable sur $]a\,;b[$ : il existe $c \in\, ]a\,;b[$ tel que $f'(c) = \dfrac{f(b)-f(a)}{b-a}$. Si de plus $f(a) = f(b)$, $f'(c) = 0$.`,
  '**Signe de** $\\boldsymbol{f\'}$ / $\\boldsymbol{f\'\'}$ — $f\'>0$ sur un intervalle $I$ : $f$ strictement croissante sur $I$. $f\'<0$ : strictement décroissante. $f\'=0$ et change de signe : extremum local. $f\'\'>0 \\Rightarrow$ concavité vers le haut, convexe ($\\cup$) ; $f\'\'<0 \\Rightarrow$ vers le bas, concave ($\\cap$) ; la concavité change de sens $\\Rightarrow$ point d\'inflexion.',
  '**Étude locale** — le tableau de signes de $f\'$ donne les variations et les extremums, en valeurs exactes. Il a une colonne $\\nexists$ pour chaque valeur exclue. Un point critique ($f\'(a)=0$) n\'est un extremum **que** si $f\'$ change vraiment de signe. Sur $[a\\,;b]$, l\'extremum absolu se trouve en comparant aussi $f(a)$ et $f(b)$.',
  '**Étude complète** — domaine → limites et asymptotes ([[5e-6h/limites-et-asymptotes#etude-fonction]]) → $f\'$ et ' +
        'variations → $f\'\'$ et concavité → tableau récapitulatif → coordonnées des points remarquables → graphique. Asymptote oblique : $y = mx + p$.',
]

export const formulaireGroupesEtudier: FormulaireGroupe[] = [
  {
      title: 'Points non dérivables (f continue en a)',
      formulas: [
        { text: R`$\lim\limits_{h \to 0} \dfrac{f(a+h)-f(a)}{h} = \pm\infty$`, condition: 'tangente verticale x = a' },
        { text: R`limites à gauche et à droite infinies, différentes`, condition: 'point de rebroussement' },
        { text: R`limites à gauche et à droite différentes, pas toutes deux infinies`, condition: 'point anguleux' },
      ],
    },
  {
      title: 'Théorèmes de Lagrange et de Rolle',
      formulas: [
        { text: R`$f'(c) = \dfrac{f(b)-f(a)}{b-a}$, $c \in\, ]a\,;b[$`, condition: 'f continue sur [a ; b], dérivable sur ]a ; b[' },
        { text: R`$f(a) = f(b) \Rightarrow f'(c) = 0$`, condition: 'mêmes hypothèses (Rolle)' },
      ],
    },
  {
      title: 'Signe de f′ et de f″',
      formulas: [
        { text: '$f\'(x) > 0$', condition: 'f strictement croissante' },
        { text: '$f\'(x) < 0$', condition: 'f strictement décroissante' },
        { text: '$f\'(a) = 0$ et $f\'$ change de signe', condition: 'extremum local en a' },
        { text: '$f\'\'(x) > 0$', condition: 'concavité vers le haut, convexe (bol, ∪)' },
        { text: '$f\'\'(x) < 0$', condition: 'concavité vers le bas, concave (dôme, ∩)' },
        { text: '$f\'\'(a) = 0$ et $f\'\'$ change de signe', condition: 'point d\'inflexion en a' },
      ],
    },
  {
      title: 'Extremum absolu sur un intervalle fermé',
      formulas: [
        { text: R`comparer $f(a)$, $f(b)$ et les extremums locaux`, condition: 'sur [a ; b] : la plus grande valeur et la plus petite' },
      ],
    },
  {
      title: 'Asymptote oblique',
      formulas: [
        { text: R`$m = \lim\limits_{x \to \pm\infty} \dfrac{f(x)}{x}$`, condition: 'pente de l\'asymptote y = mx + p' },
        { text: R`$p = \lim\limits_{x \to \pm\infty} \big(f(x) - mx\big)$`, condition: 'si ces deux limites sont des nombres' },
      ],
    },
]
