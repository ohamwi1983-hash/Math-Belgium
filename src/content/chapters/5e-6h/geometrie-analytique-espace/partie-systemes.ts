import type { ChapterSection, FormulaireGroupe, IllustrationSpec } from '../../../types'
import { figure3D, add, mul, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie analytique de l'espace, partie E « Systèmes d'équations linéaires » (points 16 à 20).
 * Manuel : exploration 9 p. 368–369, synthèses 20 à 26 (11.10 à 11.13) p. 389–402, exercices 5, 6, 17, 18, 19, 21
 * p. 406–415 (reformulés, nombres recalculés). Erreur du manuel corrigée sans la recopier : dans la méthode de Gauss
 * (synthèse 22, exemple 1), la deuxième ligne de la matrice échelonnée est (0 ; −19 ; −15 | 22).
 * Notation des transformations : `L_2 \leftarrow L_2 - 2L_1` (lu « L indice 2 est remplacé par… ») ; le manuel écrit
 * L₂ → L₂ − 2L₁, mais `\to` est lu « tend vers ». Notation du déterminant : `\det A`.
 * Cartes (provisoires) : 56gen170 (point 17), 56gen171 et 56gen172 (point 18), 56gen174 (point 19), 56gen173 et
 * 56gen175 « Détective d'erreurs » (point 20).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Deux droites du plan : sécantes, parallèles distinctes, confondues. */
const droite = (a: number, b: number, c: number, x0: number, x1: number) => ({ from: { x: x0, y: (c - a * x0) / b }, to: { x: x1, y: (c - a * x1) / b } })
const figDeuxDroites: IllustrationSpec[] = [
  {
    kind: 'vectorPlane',
    xMin: -3, xMax: 3, yMin: -2.8, yMax: 2.8, grid: true,
    vectors: [
      { ...droite(-2, 3, 1, -3, 3), tone: 'accent', arrow: false },
      { ...droite(1, 2, 1, -3, 3), tone: 'good', arrow: false },
    ],
    points: [{ x: 1 / 7, y: 3 / 7, tone: 'ink', label: 'I', labelPos: 'above' }],
    caption: R`sécantes : une seule solution, $\left(\dfrac{1}{7}\,;\dfrac{3}{7}\right)$`,
  },
  {
    kind: 'vectorPlane',
    xMin: -3, xMax: 3, yMin: -2.8, yMax: 2.8, grid: true,
    vectors: [
      { ...droite(2, 3, -3, -3, 3), tone: 'accent', arrow: false },
      { ...droite(2, 3, 2, -3, 3), tone: 'good', arrow: false },
    ],
    caption: R`parallèles distinctes : aucune solution`,
  },
  {
    kind: 'vectorPlane',
    xMin: -3, xMax: 3, yMin: -2.8, yMax: 2.8, grid: true,
    vectors: [{ ...droite(2, 3, 1, -3, 3), tone: 'accent', arrow: false }],
    caption: R`confondues : une infinité de solutions`,
  },
]

/** Rectangle de centre c, de côtés portés par e1 et e2 (demi-longueurs s et t). */
const rect = (c: V3, e1: V3, e2: V3, s: number, t: number): V3[] => [
  add(c, add(mul(-s, e1), mul(-t, e2))), add(c, add(mul(s, e1), mul(-t, e2))), add(c, add(mul(s, e1), mul(t, e2))), add(c, add(mul(-s, e1), mul(t, e2))),
]
const X: V3 = [1, 0, 0]
const Y: V3 = [0, 1, 0]
const Z: V3 = [0, 0, 1]
const c45 = Math.SQRT1_2

const figPoint = figure3D({
  largeur: 220,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1.2), style: 'ground' },
    { pts: rect([0, 0, 0], X, Z, 1.6, 1.1) },
    { pts: rect([0, 0, 0], Y, Z, 1.2, 1.1), style: 'planDashed' },
  ],
  segments: [{ de: [-1.6, 0, 0], a: [1.6, 0, 0], ton: 'faint' }],
  points: [{ p: [0, 0, 0], ton: 'accent' }],
  etiquettes: [
    { p: [1.6, 1.2, 0], texte: 'α', dx: 4, dy: 4 },
    { p: [1.6, 0, 1.1], texte: 'β', ton: 'plan', dx: 4, dy: 4 },
    { p: [0, 1.2, 1.1], texte: 'γ', dx: 4, dy: 4 },
  ],
  caption: R`un seul point commun : une solution`,
})

const figDroite = figure3D({
  largeur: 220,
  plans: [
    { pts: rect([0, 0.8, 0], X, Y, 1.6, 0.8), style: 'ground' },
    { pts: rect([0, 0.8 * c45, 0.8 * c45], X, [0, c45, c45], 1.6, 0.8) },
    { pts: rect([0, -0.8 * c45, 0.8 * c45], X, [0, -c45, c45], 1.6, 0.8), style: 'planDashed' },
  ],
  segments: [{ de: [-1.6, 0, 0], a: [1.6, 0, 0], ton: 'accent' }],
  etiquettes: [
    { p: [1.6, 1.6, 0], texte: 'α', dx: 4, dy: 4 },
    { p: [1.6, 1.6 * c45, 1.6 * c45], texte: 'β', ton: 'plan', dx: 4, dy: 4 },
    { p: [1.6, -1.6 * c45, 1.6 * c45], texte: 'γ', dx: 4, dy: 4 },
  ],
  caption: R`une droite commune : simplement indéterminé`,
})

const figConfondus = figure3D({
  largeur: 220,
  plans: [{ pts: rect([0, 0, 0], X, Y, 1.6, 1.2) }],
  etiquettes: [{ p: [1.6, 1.2, 0], texte: 'α = β = γ', ton: 'plan', dx: -70, dy: -6 }],
  caption: R`trois plans confondus : doublement indéterminé`,
})

const figPrisme = figure3D({
  largeur: 220,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1), style: 'ground' },
    { pts: rect([0, -0.5, 0.866], X, [0, 0.5, 0.866], 1.6, 1) },
    { pts: rect([0, 0.5, 0.866], X, [0, -0.5, 0.866], 1.6, 1), style: 'planDashed' },
  ],
  etiquettes: [
    { p: [1.6, 1, 0], texte: 'α', dx: 4, dy: 4 },
    { p: [1.6, 0, 1.732], texte: 'β', ton: 'plan', dx: 4, dy: -2 },
    { p: [1.6, -1, 0], texte: 'γ', dx: 4, dy: 12 },
  ],
  caption: R`trois droites d'intersection parallèles : impossible`,
})

const figParalleles = figure3D({
  largeur: 220,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1), style: 'ground' },
    { pts: rect([0, 0, 0.8], X, Y, 1.6, 1) },
    { pts: rect([0, 0, 1.6], X, Y, 1.6, 1), style: 'planDashed' },
  ],
  etiquettes: [
    { p: [1.6, 1, 0], texte: 'α', dx: 4, dy: 4 },
    { p: [1.6, 1, 0.8], texte: 'β', ton: 'plan', dx: 4, dy: 4 },
    { p: [1.6, 1, 1.6], texte: 'γ', dx: 4, dy: 4 },
  ],
  caption: R`trois plans parallèles, pas tous confondus : impossible`,
})

const figDeuxParalleles = figure3D({
  largeur: 220,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1), style: 'ground' },
    { pts: rect([0, 0, 1], X, Y, 1.6, 1), style: 'planDashed' },
    { pts: rect([0, 0, 0.5], X, [0, c45, c45], 1.6, 1.1) },
  ],
  etiquettes: [
    { p: [1.6, 1, 0], texte: 'α', dx: 4, dy: 4 },
    { p: [-1.6, -1, 1], texte: 'β', dx: -18, dy: 6 },
    { p: [1.6, 1.1 * c45, 0.5 + 1.1 * c45], texte: 'γ', ton: 'plan', dx: 4, dy: 4 },
  ],
  caption: R`deux plans parallèles distincts coupés par le troisième : impossible`,
})

// ─────────────────────────────── points 16 à 20 ───────────────────────────────

export const sectionsSystemes: ChapterSection[] = [
  {
    id: 'systemes-substitution',
    number: 16,
    title: 'Systèmes d\'équations linéaires et méthode de substitution',
    kicker: 'des systèmes équivalents, jusqu\'à la solution',
    titreCourt: 'Systèmes et substitution',
    partie: 'Systèmes d\'équations linéaires',
    essentiel: [
      R`Une **solution** d'un système de $p$ équations linéaires à $n$ inconnues est une suite de $n$ réels qui vérifie les $p$ équations en même temps. On note $S$ l'ensemble des solutions.`,
      R`Deux **systèmes équivalents** ont les mêmes solutions. On en obtient un en multipliant une équation par un réel non nul, ou en lui ajoutant un multiple d'une autre. On peut aussi supprimer une équation équivalente à une autre, ou permuter deux équations.`,
      R`Un système peut avoir une seule solution, aucune (**impossible**), ou une infinité (**simplement** ou **doublement indéterminé**).`,
    ],
    enTroisPhrases: [
      R`Résoudre un système, c'est trouver toutes les valeurs des inconnues qui vérifient toutes les équations.`,
      R`Par **substitution**, on isole une inconnue et on la remplace dans les autres équations.`,
      R`Il peut y avoir une solution, aucune, ou une infinité de solutions.`,
    ],
    cartes: [
      { question: R`Qu'est-ce qu'une solution d'un système de $3$ équations à $3$ inconnues ?`, reponse: R`Un triplet $(x_1\,;x_2\,;x_3)$ qui vérifie les trois équations en même temps.` },
      { question: R`Que sont deux systèmes équivalents ?`, reponse: R`Deux systèmes qui ont le même ensemble de solutions.` },
      { question: R`Un système linéaire peut-il avoir exactement deux solutions ?`, reponse: R`Non : s'il a deux solutions, il en a une infinité.` },
      { question: R`Que veut dire « simplement indéterminé » ?`, reponse: R`Les solutions dépendent d'un paramètre : une infinité de solutions.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Chercher le point commun à trois plans, c'est résoudre un **système de trois équations à trois inconnues**. Depuis la 3e, tu résous des systèmes de deux équations à deux inconnues. Ici, on généralise.`,
      },
      {
        kind: 'definition',
        label: 'Système d\'équations linéaires et solution',
        items: [
          R`Un **système d'équations linéaires** de $p$ équations à $n$ inconnues s'écrit $\begin{cases} a_{11}x_1 + a_{12}x_2 + \cdots + a_{1n}x_n = b_1 \\ \cdots \\ a_{p1}x_1 + a_{p2}x_2 + \cdots + a_{pn}x_n = b_p \end{cases}$. Les $a_{ij}$ et les $b_i$ sont des réels donnés.`,
          R`Une **solution** est une suite $(x_1\,;x_2\,;\ldots\,;x_n)$ de $n$ réels qui vérifient **toutes** les équations en même temps. La valeur d'une seule inconnue n'est jamais une solution.`,
          R`On note $S$ l'ensemble des solutions. Dans les exercices, les inconnues s'appellent souvent $x$, $y$ et $z$.`,
        ],
      },
      {
        kind: 'definition',
        label: 'Systèmes équivalents',
        items: [
          R`Deux **systèmes équivalents** ont le même ensemble de solutions.`,
          R`On obtient un système équivalent si on multiplie les deux côtés d'une équation par un réel **non nul**.`,
          R`On en obtient un aussi si on ajoute à une équation un multiple d'une autre équation. Supprimer une équation équivalente à une autre, ou permuter deux équations, donne aussi un système équivalent.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode de substitution',
        items: [
          R`Isole une inconnue dans une équation. Choisis de préférence une inconnue de coefficient $1$ ou $-1$.`,
          R`Remplace-la par son expression dans les autres équations, puis réduis : il reste un système avec une inconnue de moins.`,
          R`Recommence jusqu'à une équation à une inconnue. Remonte ensuite pour trouver les autres inconnues.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'substitution, une solution unique',
        formula: R`Résous $\begin{cases} 3x_1 + 2x_2 + 3x_3 = -5 \\ 2x_1 - 5x_2 - 3x_3 = 4 \\ 2x_1 + 3x_2 - x_3 = 12 \end{cases}$`,
        steps: [
          { tag: 'isoler x₃ dans (3)', text: R`$x_3 = -12 + 2x_1 + 3x_2$` },
          { tag: 'remplacer', text: R`$3x_1 + 2x_2 + 3(-12 + 2x_1 + 3x_2)$ $= -5$ et $2x_1 - 5x_2 - 3(-12 + 2x_1 + 3x_2)$ $= 4$.` },
          { tag: 'réduire', text: R`$9x_1 + 11x_2 = 31$ et $-4x_1 - 14x_2 = -32$, soit $2x_1 + 7x_2 = 16$.` },
          { tag: 'isoler x₂', text: R`$x_2 = \dfrac{16 - 2x_1}{7}$, puis $9x_1 + \dfrac{11(16 - 2x_1)}{7} = 31$, soit $63x_1 + 176 - 22x_1 = 217$.` },
          { tag: 'remonter', text: R`$41x_1 = 41$, donc $x_1 = 1$, puis $x_2 = 2$ et $x_3 = -12 + 2 + 6 = -4$.` },
        ],
        result: { tag: 'solution unique', text: R`$S = \{(1\,;2\,;-4)\}$` },
      },
      {
        kind: 'exemple',
        badge: 'substitution, un système impossible',
        formula: R`Résous $\begin{cases} 2x_1 - 5x_2 - 3x_3 = 4 \\ 3x_1 + 2x_2 + 3x_3 = -5 \\ 4x_1 + 9x_2 + 9x_3 = 12 \end{cases}$`,
        steps: [
          { tag: 'isoler x₁ dans (1)', text: R`$x_1 = \dfrac{5}{2}x_2 + \dfrac{3}{2}x_3 + 2$` },
          { tag: 'dans (2)', text: R`$\dfrac{19}{2}x_2 + \dfrac{15}{2}x_3 + 6 = -5$, soit $\dfrac{19}{2}x_2 + \dfrac{15}{2}x_3 = -11$.` },
          { tag: 'dans (3)', text: R`$10x_2 + 6x_3 + 8 + 9x_2 + 9x_3 = 12$, soit $\dfrac{19}{2}x_2 + \dfrac{15}{2}x_3 = 2$.` },
          { tag: 'contradiction', text: R`La même expression devrait valoir $-11$ et $2$ en même temps. C'est impossible.` },
        ],
        result: { tag: 'système impossible', text: R`$S = \varnothing$`, isEmpty: true },
      },
      {
        kind: 'exemple',
        badge: 'substitution, une infinité de solutions',
        formula: R`Résous $\begin{cases} 2x_1 - 2x_2 + 3x_3 = 3 \\ 3x_1 - 2x_2 - 3x_3 = 2 \\ -4x_1 + 2x_2 + 9x_3 = -1 \end{cases}$`,
        steps: [
          { tag: 'isoler x₁ dans (1)', text: R`$x_1 = x_2 - \dfrac{3}{2}x_3 + \dfrac{3}{2}$` },
          { tag: 'dans (2)', text: R`$x_2 - \dfrac{15}{2}x_3 = -\dfrac{5}{2}$, donc $x_2 = \dfrac{15}{2}x_3 - \dfrac{5}{2}$.` },
          { tag: 'dans (3)', text: R`On obtient $-2x_2 + 15x_3 = 5$ : c'est la même équation. Il reste $0x_3 = 0$, vrai pour tout $x_3$.` },
          { tag: 'poser x₃ = λ', text: R`$x_2 = \dfrac{15}{2}\lambda - \dfrac{5}{2}$ et $x_1 = \dfrac{15}{2}\lambda - \dfrac{5}{2} - \dfrac{3}{2}\lambda + \dfrac{3}{2} = 6\lambda - 1$.` },
        ],
        result: { tag: 'simplement indéterminé', text: R`$S$ $= \left\{\left(6\lambda - 1\,;\tfrac{15}{2}\lambda - \tfrac{5}{2}\,;\lambda\right) \mid \lambda \in \mathbb{R}\right\}$` },
      },
      {
        kind: 'exemple',
        badge: 'trois fois la même équation',
        formula: R`Résous $\begin{cases} 3x_1 + 2x_2 + \tfrac{2}{3}x_3 = 2 \\ -9x_1 - 6x_2 - 2x_3 = -6 \\ -6x_1 - 4x_2 - \tfrac{4}{3}x_3 = -4 \end{cases}$`,
        steps: [
          { tag: 'comparer', text: R`La deuxième équation vaut $-3$ fois la première, la troisième vaut $-2$ fois la première. Il reste une seule équation.` },
          { tag: 'deux paramètres', text: R`Pose $x_2 = \lambda$ et $x_3 = \mu$ : $3x_1 = 2 - 2\lambda - \dfrac{2}{3}\mu$, donc $x_1 = \dfrac{2}{3} - \dfrac{2}{3}\lambda - \dfrac{2}{9}\mu$.` },
        ],
        result: { tag: 'doublement indéterminé', text: R`$S$ $= \{(\tfrac{2}{3} - \tfrac{2}{3}\lambda - \tfrac{2}{9}\mu\,;\lambda\,;\mu) \mid \lambda, \mu \in \mathbb{R}\}$` },
      },
      {
        kind: 'definition',
        label: 'Le vocabulaire des solutions',
        items: [
          R`Une seule solution : on dit que le système a une **solution unique**.`,
          R`Aucune solution : le système est **impossible**, $S = \varnothing$.`,
          R`Les solutions dépendent d'un paramètre : le système est **simplement indéterminé**. De deux paramètres : il est **doublement indéterminé**.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — deux solutions donnent une infinité de solutions',
        blocks: [
          {
            kind: 'para',
            text: R`Soit une équation $a_1x_1 + a_2x_2 + a_3x_3 = b$, vérifiée par deux triplets différents $X = (x_1\,;x_2\,;x_3)$ et $Y = (y_1\,;y_2\,;y_3)$.`,
          },
          {
            kind: 'para',
            text: R`Pour un réel $t$, prends le triplet $X + t(Y - X)$, de composantes $x_i + t(y_i - x_i)$. En remplaçant : $a_1x_1 + a_2x_2 + a_3x_3$ $+ t\,(a_1y_1 + a_2y_2 + a_3y_3)$ $- t\,(a_1x_1 + a_2x_2 + a_3x_3)$ $= b + t\,b - t\,b = b$.`,
          },
          {
            kind: 'para',
            text: R`C'est vrai pour chaque équation du système. Tous les triplets $X + t(Y - X)$ sont donc des solutions : il y en a une infinité, sur une droite. Un système linéaire n'a jamais exactement deux solutions.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'des ensembles de solutions possibles ?',
        formula: R`Ces ensembles peuvent-ils être l'ensemble des solutions d'un système linéaire à trois inconnues ? (a) $\{(3\,;4\,;-2)\}$ ; (b) $\{(3\,;4\,;-2)\,;(1\,;6\,;-1)\}$ ; (c) $\varnothing$ ; (d) l'ensemble de tous les triplets ; (e) le plan $\{(2\lambda + 5\mu\,;2\lambda + 3\mu\,;\lambda + 4\mu - 2)\}$ avec, en plus, le point $(12\,;8\,;7)$.`,
        steps: [
          { tag: '(a), (c)', text: R`Oui : une solution unique, ou un système impossible.` },
          { tag: '(b)', text: R`Non : deux solutions entraînent une infinité de solutions.` },
          { tag: '(d)', text: R`Oui : par exemple le système $0x + 0y + 0z = 0$.` },
          { tag: '(e)', text: R`$2\lambda + 5\mu = 12$ et $2\lambda + 3\mu = 8$ donnent $\mu = 2$, $\lambda = 1$ ; alors $\lambda + 4\mu - 2 = 7$ ✓. Le point est déjà dans le plan : l'ensemble est ce plan. Oui.` },
        ],
        result: { tag: 'résultat', text: R`(a), (c), (d), (e) : oui ; (b) : non` },
      },
      {
        kind: 'application',
        titre: "Préparer l'aliment des poules",
        text: R`Un éleveur prépare $100$ kg d'aliment pour ses poules. Il mélange du maïs ($x$ kg), du soja ($y$ kg) et du blé ($z$ kg). Le mélange doit contenir $17{,}1$ kg de protéines et $3$ kg de matières grasses. Un kilo de maïs apporte $0{,}09$ kg de protéines et $0{,}04$ kg de matières grasses. Pour le soja, c'est $0{,}45$ et $0{,}02$ ; pour le blé, $0{,}12$ et $0{,}02$. On obtient le système $\begin{cases} x + y + z = 100 \\ 0{,}09x + 0{,}45y + 0{,}12z = 17{,}1 \\ 0{,}04x + 0{,}02y + 0{,}02z = 3 \end{cases}$. Sa solution unique est $(50\,;20\,;30)$. Les fabricants d'aliments résolvent ce genre de système par ordinateur, avec des dizaines d'ingrédients. Ils cherchent aussi le mélange le moins cher.`,
        domaines: ['Agriculture', 'Nutrition'],
      },
      {
        kind: 'entrainement',
        title: 'Solution unique ou non ?',
        generatorId: '56gen172',
        description: ["Dis si un système a une seule solution, avec le moins de calculs possible. Dis si un ensemble peut être l'ensemble des solutions."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 172. Solution unique ou non ? »',
      },
    ],
  },
  {
    id: 'methode-gauss',
    number: 17,
    title: 'La méthode de Gauss',
    kicker: 'annuler les termes sous la diagonale, ligne par ligne',
    titreCourt: 'Méthode de Gauss',
    partie: 'Systèmes d\'équations linéaires',
    essentiel: [
      R`La **matrice du système** range les coefficients des inconnues et, après un trait vertical, les **termes indépendants**.`,
      R`Par des **transformations élémentaires** sur les lignes, on obtient une **matrice échelonnée** : des zéros sous la diagonale. On résout ensuite en remontant, de la dernière équation à la première.`,
      R`Une dernière ligne $(0\ 0\ 0 \mid k)$ avec $k \neq 0$ : impossible. Une ligne de zéros : infinité de solutions.`,
    ],
    enTroisPhrases: [
      R`La **méthode de Gauss** travaille sur la **matrice du système**, ligne par ligne.`,
      R`On combine les lignes pour faire apparaître des zéros sous la diagonale.`,
      R`On lit ensuite la dernière ligne, puis on remonte pour trouver les autres inconnues.`,
    ],
    cartes: [
      { question: R`Écris la matrice du système $\begin{cases} x + y + z = 6 \\ 2x - y + 3z = 8 \\ 2x - 2y + z = -5 \end{cases}$.`, reponse: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & -1 & 3 & 8 \\ 2 & -2 & 1 & -5 \end{array}\right)$` },
      { question: R`Que fait la transformation $L_2 \leftarrow L_2 - 2L_1$ ?`, reponse: R`Elle remplace la ligne $2$ par la ligne $2$ moins deux fois la ligne $1$.` },
      { question: R`La matrice échelonnée se termine par $(0\ 0\ 0 \mid 5)$. Que conclure ?`, reponse: R`$0z = 5$ est impossible : le système n'a pas de solution.` },
      { question: R`Qu'est-ce qu'une matrice échelonnée (3 équations, 3 inconnues) ?`, reponse: R`Une matrice du système avec des zéros sous la diagonale : un triangle de zéros en bas à gauche.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Le mathématicien allemand Carl Friedrich **Gauss** (1777-1855) a rendu célèbre une méthode très régulière. On combine les équations pour qu'elles contiennent de moins en moins d'inconnues. Pour écrire moins, on ne garde que les nombres : la **matrice du système**.`,
      },
      {
        kind: 'definition',
        label: 'Matrice du système, matrice échelonnée',
        items: [
          R`La **matrice du système** contient les coefficients des inconnues et les **termes indépendants** (les nombres sans inconnue, à droite du signe $=$). Un trait vertical les sépare. Chaque ligne correspond à une équation.`,
          R`Une **matrice échelonnée** d'un système de trois équations à trois inconnues a la forme $\left(\begin{array}{ccc|c} \ast & \ast & \ast & \ast \\ 0 & \ast & \ast & \ast \\ 0 & 0 & \ast & \ast \end{array}\right)$ : un triangle de zéros en bas à gauche.`,
          R`Les **transformations élémentaires** sur les lignes sont celles des systèmes équivalents. On multiplie une ligne par un réel non nul, on lui ajoute un multiple d'une autre ligne, ou on permute deux lignes.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode de Gauss (3 équations, 3 inconnues)',
        items: [
          R`Écris chaque équation sous la forme $ax + by + cz = d$, puis la matrice du système.`,
          R`Annule les termes en $x$ des lignes $2$ et $3$ en leur ajoutant des multiples de la ligne $1$. Note chaque transformation, par exemple $L_2 \leftarrow L_2 - 2L_1$.`,
          R`Annule le terme en $y$ de la ligne $3$ avec la ligne $2$. La matrice est échelonnée.`,
          R`Écris le système échelonné. La dernière équation donne $z$ ; remonte pour trouver $y$, puis $x$.`,
        ],
      },
      {
        kind: 'astuce',
        label: 'Lire les flèches',
        text: R`$L_2 \leftarrow L_2 - 2L_1$ se lit « la ligne 2 est remplacée par la ligne 2 moins deux fois la ligne 1 ». Certains livres écrivent la flèche dans l'autre sens : L₂ → L₂ − 2L₁. Les deux notations disent la même chose.`,
      },
      {
        kind: 'exemple',
        badge: 'Gauss pas à pas',
        formula: R`Résous $\begin{cases} x + y + z = 6 \\ 2x - y + 3z = 8 \\ 2x - 2y + z = -5 \end{cases}$ par la méthode de Gauss.`,
        steps: [
          { tag: 'matrice du système', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & -1 & 3 & 8 \\ 2 & -2 & 1 & -5 \end{array}\right)$` },
          { tag: 'L₂ ← L₂ − 2L₁ et L₃ ← L₃ − 2L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -3 & 1 & -4 \\ 0 & -4 & -1 & -17 \end{array}\right)$` },
          { tag: 'L₃ ← 3L₃ − 4L₂', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -3 & 1 & -4 \\ 0 & 0 & -7 & -35 \end{array}\right)$` },
          { tag: 'remonter', text: R`$-7z = -35$ donne $z = 5$. Puis $-3y + 5 = -4$ donne $y = 3$. Enfin $x = 6 - 3 - 5 = -2$.` },
        ],
        result: { tag: 'solution unique', text: R`$S = \{(-2\,;3\,;5)\}$ : les trois plans d'équations données se coupent en un seul point` },
      },
      {
        kind: 'exemple',
        badge: 'Gauss, avec des coefficients moins simples',
        formula: R`Résous $\begin{cases} 3x_1 + 2x_2 + 3x_3 = -5 \\ 2x_1 - 5x_2 - 3x_3 = 4 \\ 2x_1 + 3x_2 - x_3 = 12 \end{cases}$ par la méthode de Gauss.`,
        steps: [
          { tag: 'L₂ ← 3L₂ − 2L₁ et L₃ ← 3L₃ − 2L₁', text: R`$\left(\begin{array}{ccc|c} 3 & 2 & 3 & -5 \\ 0 & -19 & -15 & 22 \\ 0 & 5 & -9 & 46 \end{array}\right)$` },
          { tag: 'L₃ ← 19L₃ + 5L₂', text: R`$\left(\begin{array}{ccc|c} 3 & 2 & 3 & -5 \\ 0 & -19 & -15 & 22 \\ 0 & 0 & -246 & 984 \end{array}\right)$` },
          { tag: 'remonter', text: R`$x_3 = \dfrac{984}{-246} = -4$. Puis $-19x_2 + 60 = 22$ donne $x_2 = 2$. Enfin $3x_1 + 4 - 12 = -5$ donne $x_1 = 1$.` },
        ],
        result: { tag: 'solution unique', text: R`$S = \{(1\,;2\,;-4)\}$, comme par substitution au point [[#systemes-substitution]]` },
      },
      {
        kind: 'exemple',
        badge: 'Gauss, une infinité de solutions',
        formula: R`Résous $\begin{cases} 2x_1 - 2x_2 + 3x_3 = 3 \\ 3x_1 - 2x_2 - 3x_3 = 2 \\ -4x_1 + 2x_2 + 9x_3 = -1 \end{cases}$ par la méthode de Gauss.`,
        steps: [
          { tag: 'L₂ ← 2L₂ − 3L₁ et L₃ ← L₃ + 2L₁', text: R`$\left(\begin{array}{ccc|c} 2 & -2 & 3 & 3 \\ 0 & 2 & -15 & -5 \\ 0 & -2 & 15 & 5 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ + L₂', text: R`$\left(\begin{array}{ccc|c} 2 & -2 & 3 & 3 \\ 0 & 2 & -15 & -5 \\ 0 & 0 & 0 & 0 \end{array}\right)$ : la dernière équation est $0x_3 = 0$.` },
          { tag: 'poser x₃ = λ', text: R`$2x_2 = 15\lambda - 5$, puis $2x_1 = 3 + 2x_2 - 3\lambda = 12\lambda - 2$.` },
        ],
        result: { tag: 'simplement indéterminé', text: R`$S$ $= \left\{\left(6\lambda - 1\,;\tfrac{15}{2}\lambda - \tfrac{5}{2}\,;\lambda\right) \mid \lambda \in \mathbb{R}\right\}$` },
      },
      {
        kind: 'featureTable',
        caption: 'Lire la matrice échelonnée (trois équations, trois inconnues).',
        headers: ['Dernière ligne', 'Conclusion'],
        rows: [
          [R`$(0\ \ 0\ \ c \mid k)$ avec $c \neq 0$, et pas de zéro sur la diagonale`, R`une seule solution`],
          [R`$(0\ \ 0\ \ 0 \mid k)$ avec $k \neq 0$`, R`$0 = k$ : impossible, $S = \varnothing$`],
          [R`$(0\ \ 0\ \ 0 \mid 0)$`, R`une équation de moins : une infinité de solutions (un ou deux paramètres)`],
        ],
      },
      {
        kind: 'piege',
        label: 'Une ligne ne se change qu\'avec une autre ligne',
        text: R`Dans $L_3 \leftarrow 3L_3 - 4L_2$, la ligne remplacée, $L_3$, doit être multipliée par un réel **non nul**. Avec $L_3 \leftarrow 0L_3 + L_2$, tu perdrais la troisième équation : le système ne serait plus équivalent.`,
      },
      { kind: 'subheading', text: 'Systèmes rectangulaires' },
      {
        kind: 'para',
        text: R`Un système est **rectangulaire** quand le nombre d'équations n'est pas égal au nombre d'inconnues. La méthode de Gauss marche de la même façon. Deux équations à trois inconnues n'ont jamais une seule solution : deux plans ne se coupent pas en un point.`,
      },
      {
        kind: 'exemple',
        badge: 'deux systèmes rectangulaires',
        formula: R`Résous (a) $\begin{cases} 3x_1 - 2x_2 + 4x_3 = 1 \\ x_1 - 3x_2 + 5x_3 = -4 \end{cases}$ et (b) $\begin{cases} 3x_1 + 2x_2 = -1 \\ 2x_1 + x_2 = 5 \\ x_1 + x_2 = 3 \end{cases}$`,
        steps: [
          { tag: '(a) permuter', text: R`$\left(\begin{array}{ccc|c} 1 & -3 & 5 & -4 \\ 3 & -2 & 4 & 1 \end{array}\right)$, puis $L_2 \leftarrow L_2 - 3L_1$ : $\left(\begin{array}{ccc|c} 1 & -3 & 5 & -4 \\ 0 & 7 & -11 & 13 \end{array}\right)$.` },
          { tag: '(a) poser x₃ = λ', text: R`$x_2 = \dfrac{13 + 11\lambda}{7}$, puis $x_1 = -4 + 3x_2 - 5\lambda = \dfrac{11 - 2\lambda}{7}$.` },
          { tag: '(b) deux équations', text: R`Les deux dernières donnent $x_1 = 2$ et $x_2 = 1$.` },
          { tag: '(b) la troisième', text: R`$3 \cdot 2 + 2 \cdot 1 = 8 \neq -1$ : impossible.` },
        ],
        result: { tag: 'résultat', text: R`(a) $S = \left\{\left(\tfrac{11 - 2\lambda}{7}\,;\tfrac{13 + 11\lambda}{7}\,;\lambda\right) \mid \lambda \in \mathbb{R}\right\}$ ; (b) $S = \varnothing$` },
      },
      {
        kind: 'historique',
        titre: 'Une méthode chinoise vieille de deux mille ans',
        text: R`La méthode qui porte le nom de Gauss est bien plus ancienne. Le livre chinois **Les neuf chapitres sur l'art du calcul** a environ deux mille ans. Il résout déjà des systèmes en rangeant les nombres dans un tableau. On combine les colonnes de baguettes à calculer jusqu'à obtenir des zéros. Gauss l'a utilisée vers 1810 pour calculer l'orbite d'un astéroïde, Pallas.`,
      },
      {
        kind: 'entrainement',
        title: 'Méthode de Gauss, ligne par ligne',
        generatorId: '56gen170',
        description: ["Choisis l'opération sur les lignes et remplis la nouvelle ligne de la matrice. Donne ensuite les solutions et leur sens géométrique."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 170. Méthode de Gauss, ligne par ligne »',
      },
    ],
  },
  {
    id: 'regle-cramer',
    number: 18,
    title: 'Systèmes de Cramer et règle de Cramer',
    kicker: 'si det A ≠ 0, une seule solution : x_i = det A_i ⁄ det A',
    titreCourt: 'Règle de Cramer',
    partie: 'Systèmes d\'équations linéaires',
    essentiel: [
      R`Un **système de Cramer** a autant d'équations que d'inconnues, et le déterminant de sa matrice des coefficients $A$ n'est pas nul.`,
      R`**Règle de Cramer** : il a alors une seule solution, $x_i = \dfrac{\det A_i}{\det A}$. $A_i$ est la matrice $A$ dans laquelle la colonne $i$ est remplacée par la colonne des termes indépendants.`,
      R`On calcule toujours $\det A$ d'abord. Si $\det A = 0$, la règle ne s'applique pas.`,
    ],
    enTroisPhrases: [
      R`La **règle de Cramer** résout un système avec des déterminants.`,
      R`On calcule d'abord $\det A$ ; s'il n'est pas nul, il y a une seule solution.`,
      R`Chaque inconnue vaut $\det A_i$ divisé par $\det A$.`,
    ],
    cartes: [
      { question: R`Qu'est-ce qu'un système de Cramer ?`, reponse: R`Un système de $n$ équations à $n$ inconnues dont la matrice des coefficients a un déterminant non nul.` },
      { question: R`Énonce la règle de Cramer.`, reponse: R`$x_i = \dfrac{\det A_i}{\det A}$, où $A_i$ est $A$ avec la colonne $i$ remplacée par les termes indépendants.` },
      { question: R`Résous $\begin{cases} 2v + 3w = 3 \\ 4v + 5w = 4 \end{cases}$ par la règle de Cramer.`, reponse: R`$\det A = -2$, $\det A_1 = 3$, $\det A_2 = -4$ : $v = -\dfrac{3}{2}$ et $w = 2$.` },
      { question: R`$\det A = 0$ : le système est-il impossible ?`, reponse: R`Pas forcément : il est impossible ou il a une infinité de solutions. Il n'a jamais une solution unique.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Le mathématicien suisse Gabriel **Cramer** (1704-1752) a publié une formule qui donne directement la solution d'un système. Elle utilise des déterminants.`,
      },
      {
        kind: 'definition',
        label: 'Système de Cramer et règle de Cramer',
        items: [
          R`Un **système de Cramer** est un système de $n$ équations à $n$ inconnues dont la matrice $A$ des coefficients a un déterminant non nul : $\det A \neq 0$.`,
          R`**Règle de Cramer** : un système de Cramer a une seule solution. Chaque inconnue vaut $x_i = \dfrac{\det A_i}{\det A}$.`,
          R`$A_i$ est la matrice obtenue en remplaçant la colonne $i$ de $A$ par la colonne des termes indépendants.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la règle de Cramer pour deux équations',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $\begin{cases} a x + b y = e \\ c x + d y = f \end{cases}$ avec $\det A = ad - cb \neq 0$.`,
          },
          {
            kind: 'para',
            text: R`Multiplie la première équation par $d$ et la seconde par $b$, puis soustrais : $(ad - cb)\,x = ed - fb$. De même, $a$ fois la seconde moins $c$ fois la première donne $(ad - cb)\,y = af - ce$.`,
          },
          {
            kind: 'para',
            text: R`Comme $ad - cb \neq 0$, on divise : $x = \dfrac{ed - fb}{ad - cb} = \dfrac{\det A_1}{\det A}$ et $y = \dfrac{af - ce}{ad - cb} = \dfrac{\det A_2}{\det A}$. On vérifie en remplaçant que ce couple convient : c'est la seule solution.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la règle de Cramer pour trois équations',
        blocks: [
          {
            kind: 'para',
            text: R`**Une seule solution.** Les transformations de Gauss multiplient le déterminant de $A$ par un réel non nul, ou ne le changent pas. Ce sont les propriétés (a), (b), (c) du point [[#proprietes-determinants]]. Elles gardent donc $\det A \neq 0$.`,
          },
          {
            kind: 'para',
            text: R`La matrice échelonnée a pour déterminant le produit des trois termes de sa diagonale : développe suivant la première colonne. Ce produit n'est pas nul, donc aucun terme de la diagonale n'est nul. En remontant, chaque équation donne une seule valeur : il y a une seule solution.`,
          },
          {
            kind: 'para',
            text: R`**La formule.** Appelle $\vec{a_1}$, $\vec{a_2}$, $\vec{a_3}$ les colonnes de $A$ et $\vec{b}$ celle des termes indépendants. Le système s'écrit $x_1\vec{a_1} + x_2\vec{a_2} + x_3\vec{a_3} = \vec{b}$.`,
          },
          {
            kind: 'para',
            text: R`Dans $\det A_1$, remplace la première colonne $\vec{b}$ par cette somme. Une colonne somme se sépare (même raisonnement que pour une ligne somme). Il reste $x_1 \det A + x_2 \cdot 0 + x_3 \cdot 0$. Les deux zéros viennent de colonnes égales. Donc $\det A_1 = x_1 \det A$, et de même pour $x_2$ et $x_3$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'Cramer pour deux inconnues',
        formula: R`Résous $\begin{cases} 2v + 3w = 3 \\ 4v + 5w = 4 \end{cases}$ par la règle de Cramer.`,
        steps: [
          { tag: 'd\'abord det A', text: R`$\det A = \begin{vmatrix} 2 & 3 \\ 4 & 5 \end{vmatrix} = 10 - 12 = -2$ $\neq 0$` },
          { tag: 'det A₁ et det A₂', text: R`$\det A_1 = \begin{vmatrix} 3 & 3 \\ 4 & 5 \end{vmatrix} = 3$ et $\det A_2 = \begin{vmatrix} 2 & 3 \\ 4 & 4 \end{vmatrix} = -4$` },
          { tag: 'diviser', text: R`$v = \dfrac{3}{-2}$ et $w = \dfrac{-4}{-2}$` },
        ],
        result: { tag: 'solution unique', text: R`$S = \left\{\left(-\dfrac{3}{2}\,;2\right)\right\}$` },
      },
      {
        kind: 'exemple',
        badge: 'Cramer pour trois inconnues',
        formula: R`Résous $\begin{cases} 3x_1 + 2x_2 + 3x_3 = -5 \\ 2x_1 - 5x_2 - 3x_3 = 4 \\ 2x_1 + 3x_2 - x_3 = 12 \end{cases}$ par la règle de Cramer.`,
        steps: [
          { tag: 'd\'abord det A', text: R`$\det A = \begin{vmatrix} 3 & 2 & 3 \\ 2 & -5 & -3 \\ 2 & 3 & -1 \end{vmatrix} = 82 \neq 0$` },
          { tag: 'det A₁', text: R`$\begin{vmatrix} -5 & 2 & 3 \\ 4 & -5 & -3 \\ 12 & 3 & -1 \end{vmatrix} = 82$` },
          { tag: 'det A₂', text: R`$\begin{vmatrix} 3 & -5 & 3 \\ 2 & 4 & -3 \\ 2 & 12 & -1 \end{vmatrix} = 164$` },
          { tag: 'det A₃', text: R`$\begin{vmatrix} 3 & 2 & -5 \\ 2 & -5 & 4 \\ 2 & 3 & 12 \end{vmatrix} = -328$` },
        ],
        result: { tag: 'solution unique', text: R`$x_1 = \dfrac{82}{82} = 1$, $x_2 = \dfrac{164}{82} = 2$, $x_3 = \dfrac{-328}{82} = -4$` },
      },
      {
        kind: 'attention',
        label: 'Si det A = 0',
        text: R`Le système n'est pas un système de Cramer. Il n'a pas de solution unique : il est impossible, ou il a une infinité de solutions. Pour savoir lequel, on utilise la méthode de Gauss.`,
      },
      {
        kind: 'exemple',
        badge: 'une solution unique ou non ?',
        formula: R`Avec le moins de calculs possible, dis si ces systèmes ont une solution unique. (a) $\begin{cases} 2x + 2y + 3z = 1 \\ x + y + z = -1 \\ x + y + z = 7 \end{cases}$ (b) $\begin{cases} 5x - 2y + 3z = 6 \\ 4x - y + 2z = -5 \end{cases}$ (c) $\begin{cases} 3x - 2y + z = 1 \\ 36x - 24y + 12z = 12 \\ 2x - 7y - z = 2 \end{cases}$ (d) $\begin{cases} 5x - 4y + 2z = 3 \\ 4x + 2y - z = 9 \\ 2x + 3y - z = 2 \end{cases}$`,
        steps: [
          { tag: '(a)', text: R`$x + y + z$ ne peut pas valoir $-1$ et $7$ : impossible, donc pas de solution unique.` },
          { tag: '(b)', text: R`Deux équations, trois inconnues : jamais une solution unique.` },
          { tag: '(c)', text: R`La deuxième équation vaut $12$ fois la première : il reste deux équations utiles. Pas de solution unique.` },
          { tag: '(d)', text: R`$\det A = \begin{vmatrix} 5 & -4 & 2 \\ 4 & 2 & -1 \\ 2 & 3 & -1 \end{vmatrix} = 13 \neq 0$ : solution unique.` },
        ],
        result: { tag: 'résultat', text: R`seul (d) a une solution unique` },
      },
      {
        kind: 'historique',
        titre: "Cramer cherche la courbe qui passe par des points donnés",
        text: R`En 1750, à Genève, **Gabriel Cramer** publie un gros livre sur les courbes algébriques. Il se demande par exemple quelle courbe passe par cinq points donnés. Une conique, comme une ellipse ou une parabole, a une équation à six coefficients. On peut multiplier toute l'équation par un même nombre : cinq points suffisent donc. Ils donnent cinq équations du premier degré à cinq inconnues. Cramer doit résoudre ces systèmes. Il place sa règle en annexe, à la fin du livre, sans la démontrer. L'Écossais **Colin Maclaurin** en avait publié des cas particuliers en 1748. Mais la forme générale de Cramer, pour n'importe quel nombre d'inconnues, a fait son succès.`,
      },
      {
        kind: 'entrainement',
        title: 'Règle de Cramer',
        generatorId: '56gen171',
        description: ['Résous un système de deux ou trois équations avec la règle de Cramer.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 171. Règle de Cramer »',
      },
    ],
  },
  {
    id: 'interpretation-geometrique',
    number: 19,
    title: 'Interpréter géométriquement les solutions',
    kicker: 'deux droites du plan, trois plans de l\'espace',
    titreCourt: 'Interprétation géométrique',
    partie: 'Systèmes d\'équations linéaires',
    essentiel: [
      R`Deux équations à deux inconnues : deux droites du plan, sécantes (une solution), parallèles distinctes (aucune) ou confondues (une infinité).`,
      R`Trois équations à trois inconnues : trois plans. Un point commun : une solution. Une droite commune : simplement indéterminé. Un seul plan : doublement indéterminé. Aucun point commun : impossible.`,
    ],
    enTroisPhrases: [
      R`Chaque équation $ax + by + cz = d$ est un plan de l'espace.`,
      R`Résoudre le système, c'est chercher les points communs aux trois plans.`,
      R`Un point, une droite, un plan ou rien : ce sont les quatre réponses possibles.`,
    ],
    cartes: [
      { question: R`Que représente géométriquement un système de deux équations à deux inconnues ?`, reponse: R`Deux droites du plan : sécantes, parallèles distinctes ou confondues.` },
      { question: R`Un système de trois équations à trois inconnues est simplement indéterminé. Que font les trois plans ?`, reponse: R`Ils ont une droite commune.` },
      { question: R`Cite trois façons, pour trois plans, de n'avoir aucun point commun.`, reponse: R`Trois droites d'intersection parallèles ; trois plans parallèles pas tous confondus ; deux plans parallèles distincts coupés par le troisième.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans un repère du plan, une équation $ax + by = c$ avec $(a\,;b) \neq (0\,;0)$ est l'équation d'une droite. Un système de deux équations à deux inconnues décrit donc deux droites. Ses solutions sont les points communs.`,
      },
      { kind: 'illustrationGroup', items: figDeuxDroites },
      {
        kind: 'featureTable',
        caption: 'Deux équations à deux inconnues.',
        headers: ['Système', 'Les deux droites', 'Solutions'],
        rows: [
          [R`$\begin{cases} -2x + 3y = 1 \\ x + 2y = 1 \end{cases}$`, 'sécantes', R`$\left(\dfrac{1}{7}\,;\dfrac{3}{7}\right)$`],
          [R`$\begin{cases} 2x + 3y = -3 \\ 2x + 3y = 2 \end{cases}$`, 'parallèles distinctes', R`$S = \varnothing$`],
          [R`$\begin{cases} 2x + 3y = 1 \\ 4x + 6y = 2 \end{cases}$`, 'confondues', R`les couples $\left(\alpha\,;\dfrac{1 - 2\alpha}{3}\right)$, $\alpha \in \mathbb{R}$`],
        ],
      },
      {
        kind: 'para',
        text: R`Dans l'espace, une équation $ax + by + cz = d$ avec $(a\,;b\,;c) \neq (0\,;0\,;0)$ est l'équation d'un plan ([[#vecteur-normal]]). Un système de trois équations à trois inconnues décrit donc trois plans. On examine la position du troisième plan par rapport aux deux premiers. Tu as déjà vu ces positions en 4e ([[4e/geometrie-dans-espace#trois-plans]]).`,
      },
      { kind: 'illustrationGroup', items: [figPoint, figDroite, figConfondus] },
      { kind: 'illustrationGroup', items: [figPrisme, figParalleles, figDeuxParalleles] },
      {
        kind: 'featureTable',
        caption: 'Trois équations à trois inconnues.',
        headers: ['Les trois plans', 'Le système'],
        rows: [
          ['ont un seul point commun', 'une solution unique : les coordonnées de ce point'],
          ['ont une droite commune (deux d\'entre eux peuvent être confondus)', 'simplement indéterminé'],
          ['sont confondus', 'doublement indéterminé : les trois équations sont équivalentes'],
          ['se coupent deux à deux suivant trois droites parallèles', 'impossible'],
          ['sont parallèles, pas tous confondus', 'impossible'],
          ['deux sont parallèles et distincts, le troisième les coupe', 'impossible'],
        ],
      },
      {
        kind: 'exemple',
        badge: 'quelle est l\'intersection des trois plans ?',
        formula: R`(a) $\alpha \equiv x + 2y + 4z = 1$, $\beta \equiv 3x - y + z = 2$, $\varphi \equiv -x + 5y + 7z = 4$. (b) $\alpha \equiv -x + 3y + z = 1$, $\beta \equiv 3x - 2y + 3z = -1$, $\varphi \equiv 2x + y + 4z = 0$.`,
        steps: [
          { tag: '(a) une combinaison', text: R`$2 \cdot (1\,;2\,;4) - (3\,;-1\,;1)$ $= (-1\,;5\,;7)$ : le côté gauche de $\varphi$ vaut $2\alpha - \beta$. Mais $2 \cdot 1 - 2 = 0 \neq 4$ : aucun point commun.` },
          { tag: '(a) la figure', text: R`Aucun vecteur normal n'est multiple d'un autre : pas de plans parallèles. Les trois plans se coupent deux à deux suivant trois droites parallèles.` },
          { tag: '(b) une combinaison', text: R`$(-1\,;3\,;1) + (3\,;-2\,;3) = (2\,;1\,;4)$ et $1 + (-1) = 0$ : l'équation de $\varphi$ est la somme des deux autres.` },
          { tag: '(b) la figure', text: R`Tout point de la droite $\alpha \cap \beta$ est donc dans $\varphi$. Les trois plans ont une droite commune.` },
        ],
        result: { tag: 'résultat', text: R`(a) impossible : trois droites parallèles ; (b) simplement indéterminé : une droite commune` },
      },
      {
        kind: 'exemple',
        badge: 'lire une matrice échelonnée',
        formula: R`En résolvant un système de trois plans par Gauss, on obtient $\left(\begin{array}{ccc|c} 1 & 3 & 2 & 6 \\ 0 & 3 & -4 & -1 \\ 0 & 0 & 0 & 0 \end{array}\right)$. Que peut-on dire des trois plans ?`,
        steps: [
          { tag: 'la dernière ligne', text: R`$0 = 0$ : une équation a disparu, il reste deux plans qui ne sont pas parallèles.` },
          { tag: 'les solutions', text: R`Avec $z = \lambda$ : $y = \dfrac{-1 + 4\lambda}{3}$ et $x = 6 - 3y - 2\lambda = 7 - 6\lambda$. Un paramètre : une droite.` },
        ],
        result: { tag: 'résultat', text: R`les trois plans ont une droite commune` },
      },
      {
        kind: 'atelier',
        tag: 'systeme-trois-plans-widget',
        label: 'Manipule toi-même : trois plans et leurs points communs',
        caption:
          'Choisis une des six positions de trois plans. Les plans et leur intersection apparaissent dans l\'espace, avec le système et le résultat de la méthode de Gauss. Fais tourner la figure pour bien voir.',
      },
      {
        kind: 'entrainement',
        title: "Interprétation géométrique d'un système",
        generatorId: '56gen173',
        description: ["Dis ce que représentent les solutions d'un système : un point, une droite, un plan ou aucun point."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 173. Interprétation géométrique d'un système »",
      },
    ],
  },
  {
    id: 'discussion-parametre',
    number: 20,
    title: 'Discuter un système qui dépend d\'un paramètre',
    kicker: 'pour quelles valeurs de m : une solution, aucune, une infinité ?',
    titreCourt: 'Discuter un système',
    partie: 'Systèmes d\'équations linéaires',
    essentiel: [
      R`**Discuter** un système, c'est dire, selon les valeurs du paramètre, s'il a une solution unique, aucune ou une infinité. On donne aussi les solutions dans chaque cas.`,
      R`Avec Cramer : on cherche les valeurs qui annulent $\det A$. Ailleurs, solution unique. Pour chaque valeur qui annule $\det A$, on remplace et on résout.`,
    ],
    enTroisPhrases: [
      R`Un système peut contenir une lettre $m$ en plus des inconnues : un paramètre.`,
      R`**Discuter**, c'est trouver les valeurs de $m$ qui changent le nombre de solutions.`,
      R`On cherche d'abord quand $\det A = 0$, puis on étudie ces valeurs une par une.`,
    ],
    cartes: [
      { question: R`Que veut dire « discuter un système » ?`, reponse: R`Dire, selon les valeurs du paramètre, combien il a de solutions, et les donner.` },
      { question: R`Discute $\begin{cases} mx - y = 1 \\ 2x - 2y = 4 \end{cases}$.`, reponse: R`$\det A = 2 - 2m$. Si $m \neq 1$ : $\left(\dfrac{1}{1 - m}\,;\dfrac{2m - 1}{1 - m}\right)$. Si $m = 1$ : impossible.` },
      { question: R`Pour quelles valeurs de $m$ faut-il faire une étude à part ?`, reponse: R`Pour celles qui annulent $\det A$ (ou un terme de la diagonale de la matrice échelonnée).` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Parfois, les coefficients d'un système contiennent une lettre, par exemple $m$ : un **paramètre**. Le nombre de solutions peut alors changer selon la valeur de $m$. **Discuter** le système, c'est trouver ces valeurs et résoudre dans chaque cas.`,
      },
      {
        kind: 'exemple',
        badge: 'discuter un système de deux équations',
        formula: R`Discute $\begin{cases} mx_1 - x_2 = 1 \\ 2x_1 - 2x_2 = 4 \end{cases}$ selon les valeurs du réel $m$.`,
        steps: [
          { tag: 'det A', text: R`$\begin{vmatrix} m & -1 \\ 2 & -2 \end{vmatrix} = -2m + 2$, nul pour $m = 1$.` },
          { tag: 'm ≠ 1', text: R`$\det A_1 = \begin{vmatrix} 1 & -1 \\ 4 & -2 \end{vmatrix} = 2$ et $\det A_2 = \begin{vmatrix} m & 1 \\ 2 & 4 \end{vmatrix} = 4m - 2$. Donc $x_1 = \dfrac{2}{2 - 2m} = \dfrac{1}{1 - m}$ et $x_2 = \dfrac{4m - 2}{2 - 2m} = \dfrac{2m - 1}{1 - m}$.` },
          { tag: 'm = 1', text: R`$x_1 - x_2 = 1$ et $x_1 - x_2 = 2$ : impossible. Ce sont deux droites parallèles distinctes.` },
        ],
        result: { tag: 'discussion', text: R`$m \neq 1$ : $S = \left\{\left(\dfrac{1}{1 - m}\,;\dfrac{2m - 1}{1 - m}\right)\right\}$ ; $m = 1$ : $S = \varnothing$` },
      },
      {
        kind: 'exemple',
        badge: 'discuter par la méthode de Gauss',
        formula: R`Discute $\begin{cases} x_1 + x_2 + 2x_3 = 1 \\ (2m{+}2)x_1 {+} (2m{+}1)x_2 {+} (3m{-}3)x_3 = 4 \\ x_1 + 3x_2 - 3x_3 = 2m - 1 \end{cases}$`,
        steps: [
          { tag: 'L₂ ← L₂ − (2m + 2)L₁ et L₃ ← L₃ − L₁', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 2 & 1 \\ 0 & -1 & -m{-}7 & -2m{+}2 \\ 0 & 2 & -5 & 2m{-}2 \end{array}\right)$` },
          { tag: 'L₃ ← L₃ + 2L₂', text: R`$\left(\begin{array}{ccc|c} 1 & 1 & 2 & 1 \\ 0 & -1 & -m{-}7 & -2m{+}2 \\ 0 & 0 & -2m{-}19 & -2m{+}2 \end{array}\right)$` },
          { tag: 'si −2m − 19 ≠ 0', text: R`$m \neq -\dfrac{19}{2}$ : $x_3 = \dfrac{2m - 2}{2m + 19}$. En remontant, $x_2 = \dfrac{(2m - 2)(m + 12)}{2m + 19}$ et $x_1 = \dfrac{-2m^2 - 24m + 47}{2m + 19}$.` },
          { tag: 'si −2m − 19 = 0', text: R`$m = -\dfrac{19}{2}$ : la dernière ligne devient $0x_3 = 21$. Impossible.` },
        ],
        result: { tag: 'discussion', text: R`$m \neq -\dfrac{19}{2}$ : une seule solution ; $m = -\dfrac{19}{2}$ : $S = \varnothing$` },
      },
      {
        kind: 'exemple',
        badge: 'discuter par la règle de Cramer',
        formula: R`Discute $\begin{cases} x_1 + x_2 + mx_3 = 1 \\ x_1 + mx_2 + x_3 = m \\ mx_1 + x_2 + x_3 = m^2 \end{cases}$`,
        steps: [
          { tag: 'det A', text: R`$\begin{vmatrix} 1 & 1 & m \\ 1 & m & 1 \\ m & 1 & 1 \end{vmatrix} = -(m - 1)^2(m + 2)$, nul pour $m = 1$ ou $m = -2$.` },
          { tag: 'm ≠ 1 et m ≠ −2', text: R`$\det A_1 = -(m^2 - 1)^2$, $\det A_2 = -(m - 1)^2$ et $\det A_3 = (m - 1)^2(m + 1)$. On simplifie par $(m - 1)^2$.` },
          { tag: 'm = 1', text: R`Les trois équations deviennent $x_1 + x_2 + x_3 = 1$. Avec $x_1 = \lambda$ et $x_2 = \mu$ : $x_3 = 1 - \lambda - \mu$. Doublement indéterminé.` },
          { tag: 'm = −2', text: R`$\begin{cases} x_1 + x_2 - 2x_3 = 1 \\ x_1 - 2x_2 + x_3 = -2 \\ -2x_1 + x_2 + x_3 = 4 \end{cases}$ : la somme des trois équations donne $0 = 3$. Impossible.` },
        ],
        result: { tag: 'discussion', text: R`$m \notin \{1\,;-2\}$ : $\left(\dfrac{(m + 1)^2}{m + 2}\,;\dfrac{1}{m + 2}\,;-\dfrac{m + 1}{m + 2}\right)$ ; $m = 1$ : un plan de solutions ; $m = -2$ : $S = \varnothing$` },
      },
      {
        kind: 'piege',
        label: 'Ne pas diviser par zéro sans le dire',
        text: R`Dans $x_3 = \dfrac{2m - 2}{2m + 19}$, on a divisé par $2m + 19$. Ce calcul n'a de sens que si $2m + 19 \neq 0$. La valeur interdite, $m = -\dfrac{19}{2}$, doit toujours être étudiée à part.`,
      },
      {
        kind: 'entrainement',
        title: 'Discuter un système avec un paramètre',
        generatorId: '56gen174',
        description: ['Trouve les valeurs du paramètre qui annulent le déterminant, puis la nature du système pour chaque cas.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 174. Discuter un système avec un paramètre »',
      },
      {
        kind: 'entrainement',
        title: "Détective d'erreurs : géométrie analytique de l'espace",
        generatorId: '56gen175',
        description: ["Trouve la ligne fausse dans la copie d'un élève, dis quelle erreur il a faite, puis corrige-la."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 175. Détective d'erreurs : géométrie analytique de l'espace »",
      },
    ],
  },
]

export const recapItemsSystemes: string[] = [
  R`Systèmes — une solution est une suite de $n$ réels qui vérifie toutes les équations ; systèmes équivalents : mêmes solutions. Solution unique, impossible ($S = \varnothing$), simplement ou doublement indéterminé ; jamais exactement deux solutions.`,
  R`Méthode de Gauss — matrice du système, transformations élémentaires ($L_2 \leftarrow L_2 - 2L_1$…) jusqu'à la matrice échelonnée, puis on remonte. Dernière ligne $(0\ 0\ 0 \mid k)$, $k \neq 0$ : impossible.`,
  R`Règle de Cramer — si $\det A \neq 0$ : une seule solution, $x_i = \dfrac{\det A_i}{\det A}$. Si $\det A = 0$ : aucune ou une infinité.`,
  R`Interprétation — deux droites du plan ; trois plans : un point, une droite, un plan, ou aucun point. Discuter : étudier à part les valeurs du paramètre qui annulent $\det A$.`,
]

export const formulaireGroupesSystemes: FormulaireGroupe[] = [
  {
    title: 'Systèmes d\'équations linéaires',
    formulas: [
      { text: R`$L_i \leftarrow aL_i + bL_j$`, condition: R`transformation élémentaire, $a \neq 0$` },
      { text: R`$x_i = \dfrac{\det A_i}{\det A}$`, condition: R`règle de Cramer, si $\det A \neq 0$` },
      { text: R`$(0\ \ 0\ \ 0 \mid k)$, $k \neq 0$`, condition: 'dernière ligne échelonnée : système impossible' },
    ],
  },
]
