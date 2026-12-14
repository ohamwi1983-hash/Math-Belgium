import type { ChapterSection, FormulaireGroupe, IllustrationSpec } from '../../../types'
import { figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, milieu, add, mul, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie vectorielle du plan et de l'espace, partie C « Le produit scalaire » (points 9 à 15). Manuel :
 * explorations 5 à 9 p. 333–337, synthèses 4 à 8 (10.10 à 10.19) p. 341–346, exercices 5 à 8, 12, 14 à 20, 28 à 31
 * p. 348–358 (reformulés ; erreurs du manuel corrigées : 10.11 « u·v = 0⃗ » → le nombre 0 ; Cauchy-Schwarz avec la valeur
 * absolue ; ex. 8 d « ‖u‖²·‖v‖² » → « ‖u‖² + ‖v‖² » ; ex. 16 a « AB et CD » → « AB et AC » ; ex. 17 c, données
 * incohérentes → normes 3, 4, 5). Base : 4e « Calcul vectoriel », point « orthogonalité » (produit scalaire nul), ici
 * fusionné avec 10.18–10.19. Cartes : 56gen150 (point 9), 56gen143
 * (10), 56gen144 et 56gen145 (11), 56gen146 (13), 56gen147 (14), 56gen148 (15).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

const cos30 = Math.cos(Math.PI / 6)

/** Force oblique : composante efficace le long du déplacement. */
const figTravail: IllustrationSpec = {
  kind: 'vectorPlane',
  xMin: -0.5, xMax: 5.5, yMin: -1, yMax: 4.625,
  showAxes: false,
  vectors: [
    { from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, tone: 'accent' },
    { from: { x: 0, y: 0 }, to: { x: 4 * cos30, y: 2 }, tone: 'good' },
    { from: { x: 4 * cos30, y: 2 }, to: { x: 4 * cos30, y: 0 }, tone: 'faint', dashed: true, arrow: false },
    { from: { x: 0, y: -0.35 }, to: { x: 4 * cos30, y: -0.35 }, tone: 'attn' },
  ],
  points: [
    { x: 4.6, y: 0.3, vectorLabel: [{ text: 'd', vector: true }], tone: 'accent', node: false, labelPos: 'above' },
    { x: 2.1, y: 1.6, vectorLabel: [{ text: 'F', vector: true }], tone: 'good', node: false, labelPos: 'above' },
    { x: 1.7, y: -0.45, label: 'composante efficace F·cos θ', tone: 'attn', node: false, labelPos: 'below' },
  ],
  angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 30, radiusPx: 34, label: 'θ', tone: 'good' }],
  rightAngleMarkers: [{ vertex: { x: 4 * cos30, y: 0 }, arm1: { x: 0, y: 0 }, arm2: { x: 4 * cos30, y: 2 } }],
  caption: R`la force $\vec{F}$ fait un angle $\theta$ avec le déplacement $\vec{d}$. Seule sa composante le long du déplacement, $F\cos\theta$, travaille`,
}

/** Angle entre deux vecteurs de même origine. */
const figAngle: IllustrationSpec = {
  kind: 'vectorPlane',
  xMin: -0.5, xMax: 5, yMin: -0.5, yMax: 4.656,
  showAxes: false,
  vectors: [
    { from: { x: 0, y: 0 }, to: { x: 4, y: 0.8 }, tone: 'accent' },
    { from: { x: 0, y: 0 }, to: { x: 1.5, y: 3 }, tone: 'good' },
  ],
  points: [
    { x: 0, y: 0, label: 'O', tone: 'ink', labelPos: 'left' },
    { x: 3.4, y: 0.4, vectorLabel: [{ text: 'u', vector: true }], tone: 'accent', node: false, labelPos: 'below' },
    { x: 1.1, y: 2.4, vectorLabel: [{ text: 'v', vector: true }], tone: 'good', node: false, labelPos: 'left' },
  ],
  angleArcs: [{ cx: 0, cy: 0, fromDeg: 11.3, toDeg: 63.4, radiusPx: 34, label: 'θ', tone: 'accent' }],
  caption: R`on dessine $\vec{u}$ et $\vec{v}$ à partir du même point $O$ : $\theta$ est l'angle qu'ils forment, entre $0^\circ$ et $180^\circ$`,
}

/** Deux vecteurs de l'espace de même origine : ils sont dans un plan. */
const figPlanDeuxVecteurs = figure3D({
  plans: [{ pts: [[0, 0, 0], [5, 0, 0], [5, 3.2, 1.2], [0, 3.2, 1.2]] }],
  segments: [
    { de: [0.8, 0.7, 0.26], a: [4.2, 1.1, 0.41], ton: 'accent', fleche: true },
    { de: [0.8, 0.7, 0.26], a: [2.2, 2.8, 1.05], ton: 'good', fleche: true },
  ],
  points: [{ p: [0.8, 0.7, 0.26], nom: 'O', dx: -16, dy: 6 }],
  etiquettes: [
    { p: [4.2, 1.1, 0.41], texte: 'u', ton: 'accent', dx: 6, dy: 4 },
    { p: [2.2, 2.8, 1.05], texte: 'v', ton: 'good', dx: 6, dy: -2 },
    { p: [1.3, 1.1, 0.4], texte: 'θ', dx: 10, dy: -2 },
    { p: [0.2, 0.2, 0], texte: 'π', ton: 'plan', dx: 2, dy: -4 },
  ],
  caption: R`dans l'espace aussi, deux vecteurs dessinés à partir d'un même point $O$ sont dans un plan $\pi$. L'angle $\theta$ se mesure dans ce plan`,
})

/** Projection orthogonale : angle aigu, puis angle obtus. */
const figProjections: IllustrationSpec[] = [
  {
    kind: 'vectorPlane',
    xMin: -0.5, xMax: 5.5, yMin: -1, yMax: 4.625,
    showAxes: false,
    vectors: [
      { from: { x: 0, y: 0 }, to: { x: 5, y: 0 }, tone: 'accent' },
      { from: { x: 0, y: 0 }, to: { x: 2, y: 3 }, tone: 'good' },
      { from: { x: 2, y: 3 }, to: { x: 2, y: 0 }, tone: 'faint', dashed: true, arrow: false },
      { from: { x: 0, y: -0.3 }, to: { x: 2, y: -0.3 }, tone: 'attn' },
    ],
    points: [
      { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'left' },
      { x: 5, y: 0, label: 'B', tone: 'ink', labelPos: 'above' },
      { x: 2, y: 3, label: 'C', tone: 'ink', labelPos: 'above' },
      { x: 2, y: 0, label: 'E', tone: 'ink', labelPos: 'above' },
    ],
    angleArcs: [{ cx: 0, cy: 0, fromDeg: 0, toDeg: 56.3, radiusPx: 26, label: 'θ', tone: 'good' }],
    rightAngleMarkers: [{ vertex: { x: 2, y: 0 }, arm1: { x: 5, y: 0 }, arm2: { x: 2, y: 3 } }],
    caption: R`$\theta$ aigu : $\vec{AE}$ et $\vec{AB}$ ont le même sens, $\vec{AB} \cdot \vec{AC} = |AB| \cdot |AE|$`,
  },
  {
    kind: 'vectorPlane',
    xMin: -0.5, xMax: 5.5, yMin: -1, yMax: 4.625,
    showAxes: false,
    vectors: [
      { from: { x: 2.2, y: 0 }, to: { x: 5.2, y: 0 }, tone: 'accent' },
      { from: { x: 2.2, y: 0 }, to: { x: 0.5, y: 3 }, tone: 'good' },
      { from: { x: 0.5, y: 3 }, to: { x: 0.5, y: 0 }, tone: 'faint', dashed: true, arrow: false },
      { from: { x: 2.2, y: -0.3 }, to: { x: 0.5, y: -0.3 }, tone: 'attn' },
      { from: { x: 0, y: 0 }, to: { x: 2.2, y: 0 }, tone: 'faint', dashed: true, arrow: false },
    ],
    points: [
      { x: 2.2, y: 0, label: 'A', tone: 'ink', labelPos: 'above' },
      { x: 5.2, y: 0, label: 'B', tone: 'ink', labelPos: 'above' },
      { x: 0.5, y: 3, label: 'C', tone: 'ink', labelPos: 'right' },
      { x: 0.5, y: 0, label: 'E', tone: 'ink', labelPos: 'below' },
    ],
    angleArcs: [{ cx: 2.2, cy: 0, fromDeg: 0, toDeg: 119.5, radiusPx: 22, label: 'θ', tone: 'good' }],
    rightAngleMarkers: [{ vertex: { x: 0.5, y: 0 }, arm1: { x: 2.2, y: 0 }, arm2: { x: 0.5, y: 3 } }],
    caption: R`$\theta$ obtus : $\vec{AE}$ et $\vec{AB}$ sont de sens contraires, $\vec{AB} \cdot \vec{AC} = -|AB| \cdot |AE|$`,
  },
]

/** Produit scalaire lu sur un quadrillage. */
const figQuadrillage: IllustrationSpec = {
  kind: 'vectorPlane',
  xMin: -0.5, xMax: 5, yMin: -0.5, yMax: 4.656,
  showAxes: false,
  grid: true,
  vectors: [
    { from: { x: 0, y: 0 }, to: { x: 4, y: 0 }, tone: 'accent' },
    { from: { x: 1, y: 1 }, to: { x: 4, y: 4 }, tone: 'good' },
    { from: { x: 1, y: 1 }, to: { x: 1, y: 0 }, tone: 'faint', dashed: true, arrow: false },
    { from: { x: 4, y: 4 }, to: { x: 4, y: 0 }, tone: 'faint', dashed: true, arrow: false },
  ],
  points: [
    { x: 0, y: 0, label: 'A', tone: 'ink', labelPos: 'below' },
    { x: 4, y: 0, label: 'B', tone: 'ink', labelPos: 'below' },
    { x: 1, y: 1, label: 'C', tone: 'ink', labelPos: 'left' },
    { x: 4, y: 4, label: 'D', tone: 'ink', labelPos: 'right' },
    { x: 1, y: 0, label: "C'", tone: 'good', labelPos: 'below' },
  ],
  caption: R`les projetés de $C$ et $D$ sur $(AB)$ sont $C'$ et $B$ : $\vec{AB} \cdot \vec{CD} = \vec{AB} \cdot \vec{C'B} = 4 \cdot 3 = 12$`,
}

/** Cube d'arête 2 : AC · AG, le projeté de G sur (AC) est C. */
const CU2 = pave(2, 2, 2)
const figCubeProduit = figure3D({
  segments: [
    ...aretesPave(CU2),
    { de: CU2.A, a: CU2.C, ton: 'accent', fleche: true },
    { de: CU2.A, a: CU2.G, ton: 'good', fleche: true },
  ],
  anglesDroits: [{ sommet: CU2.C, u: [-1, -1, 0], v: [0, 0, 1], taille: 0.3 }],
  // F et D écartés de la diagonale (AG)
  points: sommetsPave(CU2).map((p) => (p.nom === 'F' || p.nom === 'D' ? { ...p, dx: 6, dy: -6 } : p)),
  caption: R`$(GC)$ est perpendiculaire à la base, donc à $(AC)$ : le projeté de $G$ sur $(AC)$ est $C$. Ainsi $\vec{AC} \cdot \vec{AG} = \vec{AC} \cdot \vec{AC}$`,
})

/** Tétraèdre régulier SABC, M milieu de [AB], N milieu de [SC]. */
const TA: V3 = [0, 0, 0]
const TB: V3 = [3, 0, 0]
const TC: V3 = [1.5, 1.5 * Math.sqrt(3), 0]
const TS: V3 = [1.5, Math.sqrt(3) / 2, Math.sqrt(6)]
const TM = milieu(TA, TB)
const TN = milieu(TS, TC)
const figTetraedre = figure3D({
  segments: [
    ...aretesPolyedre([TA, TB, TC, TS], [[0, 1, 2], [0, 1, 3], [1, 2, 3], [0, 2, 3]]),
    { de: TM, a: TN, ton: 'accent' },
    { de: TM, a: TC, ton: 'faint', pointille: true },
    { de: TM, a: TS, ton: 'faint' },
  ],
  points: [
    { p: TA, nom: 'A', dx: -16, dy: 6 },
    { p: TB, nom: 'B', dx: 7, dy: 12 },
    { p: TC, nom: 'C', dx: 7, dy: -4 },
    { p: TS, nom: 'S', dx: -4, dy: -10 },
    { p: TM, nom: 'M', ton: 'accent', dx: -4, dy: 16 },
    { p: TN, nom: 'N', ton: 'accent', dx: 7, dy: -4 },
  ],
  caption: R`le tétraèdre régulier $SABC$, $M$ milieu de $[AB]$ et $N$ milieu de $[SC]$ : $(MN)$ est perpendiculaire à $(AB)$ et à $(SC)$`,
})

/** Molécule de méthane : carbone au centre d'un cube, hydrogènes sur quatre sommets non voisins. */
const CM = pave(2, 2, 2)
const CENTRE = mul(0.5, add(CM.A, CM.G))
const figMethane = figure3D({
  segments: [
    ...aretesPave(CM).map((s) => ({ ...s, ton: 'faint' as const })),
    { de: CENTRE, a: CM.A, ton: 'accent' },
    { de: CENTRE, a: CM.C, ton: 'accent' },
    { de: CENTRE, a: CM.F, ton: 'accent' },
    { de: CENTRE, a: CM.H, ton: 'accent' },
  ],
  points: [
    { p: CENTRE, nom: 'C', ton: 'accent', dx: 6, dy: -6 },
    { p: CM.A, nom: 'H₁', dx: -20, dy: 14 },
    { p: CM.C, nom: 'H₂', dx: 7, dy: 12 },
    { p: CM.F, nom: 'H₃', dx: 8, dy: 14 },
    { p: CM.H, nom: 'H₄', dx: -20, dy: -8 },
  ],
  caption: R`méthane $\mathrm{CH_4}$ : le carbone au centre d'un cube, quatre hydrogènes sur des sommets deux à deux non voisins`,
})

/** Deux vecteurs orthogonaux du plan. */
const figOrthogonaux: IllustrationSpec = {
  kind: 'vectorPlane',
  xMin: -2.6, xMax: 2.6, yMin: -0.6, yMax: 4.275,
  grid: true,
  vectors: [
    { from: { x: 0, y: 0 }, to: { x: 1.5, y: 1 }, tone: 'accent' },
    { from: { x: 0, y: 0 }, to: { x: -2, y: 3 }, tone: 'good' },
  ],
  points: [
    { x: 1.6, y: 1.1, vectorLabel: [{ text: 'u', vector: true }], tone: 'accent', node: false, labelPos: 'right' },
    { x: -2, y: 3, vectorLabel: [{ text: 'v', vector: true }], tone: 'good', node: false, labelPos: 'left' },
  ],
  rightAngleMarkers: [{ vertex: { x: 0, y: 0 }, arm1: { x: 1.5, y: 1 }, arm2: { x: -2, y: 3 } }],
  caption: R`$\vec{u}\begin{pmatrix} 1{,}5 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} -2 \\ 3 \end{pmatrix}$ forment un angle droit : $1{,}5 \cdot (-2) + 1 \cdot 3 = 0$`,
}

// ─────────────────────────────── points 9 à 15 ───────────────────────────────

export const sectionsProduitScalaire: ChapterSection[] = [
  {
    id: 'travail-force',
    number: 9,
    title: 'Le travail d\'une force',
    kicker: 'W = F · d · cos θ — moteur, résistant ou nul',
    titreCourt: 'Travail d\'une force',
    partie: 'Le produit scalaire',
    essentiel: [
      R`Le **travail** d'une force constante $\vec{F}$ pendant un déplacement $\vec{d}$ vaut $W = F \cdot d \cdot \cos\theta$, en joules ($\theta$ : angle entre $\vec{F}$ et $\vec{d}$).`,
      R`Seule la **composante efficace** $F\cos\theta$, le long du déplacement, travaille. Le travail est **moteur** ($W > 0$) si $\theta < 90^\circ$, **résistant** ($W < 0$) si $\theta > 90^\circ$, nul si $\theta = 90^\circ$.`,
    ],
    enTroisPhrases: [
      R`Une force qui fait avancer un objet lui donne de l'énergie : c'est son **travail**.`,
      R`On calcule $W = F \cdot d \cdot \cos\theta$, en joules, avec $\theta$ l'angle entre la force et le déplacement.`,
      R`Si la force freine, le travail est négatif : c'est un **travail résistant**.`,
    ],
    cartes: [
      { question: R`Un tracteur tire une remorque avec $1\,800$ N sur $100$ m, dans le sens du déplacement. Travail ?`, reponse: R`$W = 1\,800 \cdot 100 = 180\,000$ J, un travail moteur.` },
      { question: R`Qu'est-ce que la composante efficace d'une force ?`, reponse: R`Sa composante le long du déplacement : $F\cos\theta$.` },
      { question: R`Quel est le travail d'une force perpendiculaire au déplacement ?`, reponse: R`$0$ : $\cos 90^\circ = 0$.` },
      { question: R`Un cycliste freine avec $50$ N sur $10$ m. Travail de la force de freinage ?`, reponse: R`$W = -50 \cdot 10 = -500$ J, un travail résistant.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Un cheval le long des rails',
        text: R`Autrefois, un cheval tirait les wagonnets de charbon le long des rails. Il marchait à côté de la voie, et la corde tirait en biais. Une partie de son effort poussait le wagonnet vers l'avant. L'autre partie tirait sur le côté, contre les rails, sans le faire avancer. C'est la première partie seulement qui compte.`,
      },
      {
        kind: 'definition',
        label: 'Le travail d\'une force',
        items: [
          R`Quand une force s'exerce sur un objet qui se déplace, elle effectue un **travail** $W$, en joules (J). C'est l'énergie que la force donne à l'objet, ou qu'elle lui enlève.`,
          R`Force dans le sens du déplacement : $W = F \cdot d$. C'est un **travail moteur**, positif. La force $F$ est en newtons (N) et le déplacement $d$ en mètres (m).`,
          R`Force dans le sens contraire du déplacement : $W = -F \cdot d$. C'est un **travail résistant**, négatif : la force freine l'objet.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'travail moteur, travail résistant',
        formula: R`Un tracteur tire une remorque avec une force de $1\,800$ N sur $100$ m, dans le sens du déplacement. Un cycliste freine dans une descente avec une force de $50$ N sur $10$ m. Calcule chaque travail.`,
        steps: [
          { tag: 'tracteur', text: R`$W = 1\,800 \cdot 100 = 180\,000$ J` },
          { tag: 'cycliste', text: R`la force de freinage va dans le sens contraire du mouvement : $W = -50 \cdot 10 = -500$ J` },
        ],
        result: { tag: 'résultat', text: R`$180\,000$ J (moteur) et $-500$ J (résistant)` },
      },
      {
        kind: 'definition',
        label: 'Force oblique : la composante efficace',
        items: [
          R`Si la force fait un angle $\theta$ avec le déplacement, on la décompose en deux forces : une le long du déplacement, l'autre perpendiculaire.`,
          R`Seule la première travaille. C'est la **composante efficace** : $F\cos\theta$. Donc $W = F \cdot d \cdot \cos\theta$.`,
        ],
      },
      { kind: 'illustration', illustration: figTravail },
      {
        kind: 'para',
        text: R`Cette formule contient les deux cas précédents. Si $\theta = 0^\circ$, $\cos\theta = 1$ et $W = F \cdot d$. Si $\theta = 180^\circ$, $\cos\theta = -1$ et $W = -F \cdot d$. Et si $\theta = 90^\circ$, le travail est nul.`,
      },
      {
        kind: 'exemple',
        badge: 'le cheval et le wagonnet',
        formula: R`Un cheval tire un wagonnet sur $100$ m avec une force de $1\,800$ N, qui fait un angle de $30^\circ$ avec les rails. Puis, sur $350$ m, il tire avec $1\,500$ N sous un angle de $45^\circ$. Calcule chaque travail.`,
        steps: [
          { tag: 'premier trajet', text: R`$W = 1\,800 \cdot 100 \cdot \cos 30^\circ \approx 155\,885$ J` },
          { tag: 'second trajet', text: R`$W = 1\,500 \cdot 350 \cdot \cos 45^\circ \approx 371\,231$ J` },
        ],
        result: { tag: 'résultat', text: R`environ $155\,885$ J puis $371\,231$ J, deux travaux moteurs` },
      },
      {
        kind: 'exemple',
        badge: 'retenir un chariot dans une descente',
        formula: R`Dans une descente, une personne retient un chariot avec une corde. La corde tire vers le haut de la pente avec une force de $20$ N, à $30^\circ$ de la pente. Le chariot descend de $50$ m. Calcule le travail de cette force.`,
        steps: [
          { tag: 'angle entre force et déplacement', text: R`le chariot descend, la corde tire vers le haut : $\theta = 180^\circ - 30^\circ = 150^\circ$` },
          { tag: 'travail', text: R`$W = 20 \cdot 50 \cdot \cos 150^\circ \approx -866$ J` },
        ],
        result: { tag: 'résultat', text: R`environ $-866$ J : un travail résistant, la personne freine le chariot` },
      },
      {
        kind: 'attention',
        label: 'Un travail nul',
        text: R`Le fil qui tient un lustre immobile exerce une force, mais le lustre ne bouge pas : $d = 0$, donc $W = 0$. Un objet qui glisse à vitesse constante, sans aucune force, n'a reçu aucun travail non plus. Et une force perpendiculaire au déplacement ne travaille pas.`,
      },
      {
        kind: 'exemple',
        badge: 'le monte-charge',
        formula: R`Un monte-charge soulève un meuble de $50$ kg du rez-de-chaussée au deuxième étage, $6$ m plus haut. Faut-il fournir environ $300$ J ou $3\,000$ J ? On prend $g = 9{,}81$ N/kg.`,
        steps: [
          { tag: 'force nécessaire', text: R`pour soulever le meuble, il faut compenser son poids : $F = 50 \cdot 9{,}81 = 490{,}5$ N, vers le haut` },
          { tag: 'travail', text: R`la force et le déplacement vont vers le haut : $W = 490{,}5 \cdot 6 = 2\,943$ J` },
        ],
        result: { tag: 'résultat', text: R`environ $3\,000$ J` },
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — le funiculaire et le train de charbon',
        blocks: [
          {
            kind: 'para',
            text: R`Un funiculaire hisse une cabine de $1{,}5$ tonne le long d'une pente de $30^\circ$, pour un dénivelé de $120$ m. Le câble tire parallèlement à la pente, avec une force qui compense la composante du poids le long de la pente : $F = m g \sin 30^\circ$ $= 1\,500 \cdot 9{,}81 \cdot 0{,}5$ $= 7\,357{,}5$ N.`,
          },
          {
            kind: 'para',
            text: R`La cabine parcourt $d = \dfrac{120}{\sin 30^\circ} = 240$ m. Le moteur fournit $W = 7\,357{,}5 \cdot 240 = 1\,765\,800$ J. C'est aussi $m g h = 1\,500 \cdot 9{,}81 \cdot 120$ : en général, $W = m g d \sin\alpha = m g h$ pour une pente d'angle $\alpha$.`,
          },
          {
            kind: 'para',
            text: R`Un train de charbon de $1\,800$ tonnes descend une pente de $2\,\%$ sur $2\,500$ m. Il descend donc d'environ $2\,500 \cdot 0{,}02 = 50$ m. Pour garder une vitesse constante, les freins doivent enlever l'énergie donnée par le poids : environ $1\,800\,000 \cdot 9{,}81 \cdot 50 \approx 883\,000\,000$ J. Le travail résistant des freins vaut environ $-883$ millions de joules.`,
          },
        ],
      },
      {
        kind: 'para',
        text: R`Le travail dépend seulement de deux vecteurs, $\vec{F}$ et $\vec{d}$, et il donne un **nombre**. Cette opération entre deux vecteurs a un nom : le produit scalaire, au point suivant.`,
      },
      {
        kind: 'atelier',
        tag: 'travail-force-widget',
        label: 'Manipule toi-même : le travail d\'une force',
        caption:
          'Règle l\'intensité de la force, la longueur du déplacement et l\'angle θ entre les deux. ' +
          'La composante efficace F·cos θ apparaît le long du déplacement, et le travail se calcule en direct. ' +
          'Passe l\'angle au-delà de 90° : le travail devient négatif. À 90° pile, il est nul.',
      },
      {
        kind: 'historique',
        titre: "Coriolis donne son nom au travail",
        text: R`En 1829, l'ingénieur français **Gaspard-Gustave Coriolis** (1792–1843) publie un livre sur le calcul de l'effet des machines. Il veut mesurer ce qu'une machine fournit vraiment : soulever une charge, la déplacer. Il choisit pour cela le mot **travail**. C'est la force le long du déplacement, multipliée par la longueur de ce déplacement. Coriolis est le premier à employer ce mot dans ce sens. Dans le même livre, il donne la forme moderne de l'énergie d'un objet en mouvement, avec le facteur $\dfrac{1}{2}$. On connaît aussi son nom pour la force de Coriolis, qui fait tourner les vents autour des dépressions.`,
      },
      {
        kind: 'entrainement',
        title: "Travail d'une force",
        generatorId: '56gen150',
        description: ["Calcule le travail d'une force (moteur, résistant ou nul), le travail du poids, ou le travail sur une pente."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 150. Travail d'une force »",
      },
    ],
  },

  {
    id: 'produit-scalaire',
    number: 10,
    title: 'Le produit scalaire de deux vecteurs',
    kicker: 'u · v = ‖u‖ · ‖v‖ · cos θ — un nombre, pas un vecteur',
    titreCourt: 'Produit scalaire',
    partie: 'Le produit scalaire',
    essentiel: [
      R`Pour deux vecteurs non nuls, $\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$, où $\theta$ est l'angle entre $\vec{u}$ et $\vec{v}$. Si l'un est nul, $\vec{u} \cdot \vec{v} = 0$.`,
      R`Le **produit scalaire** est un **nombre**, pas un vecteur. Il est positif si $\theta < 90^\circ$, nul si $\theta = 90^\circ$, négatif si $\theta > 90^\circ$.`,
    ],
    enTroisPhrases: [
      R`Le **produit scalaire** de deux vecteurs est un nombre.`,
      R`On le calcule par $\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$, avec $\theta$ l'angle entre les deux.`,
      R`Son signe dépend de l'angle : positif s'il est aigu, négatif s'il est obtus.`,
    ],
    cartes: [
      { question: R`$\|\vec{u}\| = 3$, $\|\vec{v}\| = 2$, $\theta = 60^\circ$ : que vaut $\vec{u} \cdot \vec{v}$ ?`, reponse: R`$3 \cdot 2 \cdot \cos 60^\circ = 3$.` },
      { question: R`$\vec{u} \cdot \vec{v}$ est-il un vecteur ou un nombre ?`, reponse: R`Un nombre réel.` },
      { question: R`$\|\vec{u}\| = 3$, $\|\vec{v}\| = 2$. Peut-on avoir $\vec{u} \cdot \vec{v} = 7$ ?`, reponse: R`Non : le produit scalaire ne dépasse jamais $3 \cdot 2 = 6$.` },
      { question: R`Que vaut le produit scalaire si $\theta = 180^\circ$ ?`, reponse: R`$-\|\vec{u}\| \cdot \|\vec{v}\|$.` },
    ],
    utilise: [
      { cible: '5e-6h/fonctions-trigonometriques#sinus-cosinus', poids: 'utile', rappel: R`$\cos 0^\circ = 1$, $\cos 60^\circ = \dfrac{1}{2}$, $\cos 90^\circ = 0$, $\cos 180^\circ = -1$. Le cosinus est positif entre $0^\circ$ et $90^\circ$, négatif entre $90^\circ$ et $180^\circ$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Le produit scalaire',
        items: [
          R`L'**angle entre deux vecteurs** non nuls $\vec{AB}$ et $\vec{AC}$ de même origine est l'angle $\widehat{BAC}$, entre $0^\circ$ et $180^\circ$. On admet qu'il ne dépend pas des représentants choisis.`,
          R`Le **produit scalaire** de deux vecteurs non nuls $\vec{u}$ et $\vec{v}$ est le nombre $\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$, où $\theta$ est l'angle entre $\vec{u}$ et $\vec{v}$.`,
          R`Si $\vec{u} = \vec{0}$ ou $\vec{v} = \vec{0}$, le produit scalaire vaut le nombre $0$.`,
        ],
      },
      { kind: 'illustration', illustration: figAngle },
      {
        kind: 'para',
        text: R`On lit « $\vec{u}$ scalaire $\vec{v}$ ». Le travail d'une force est donc un produit scalaire : $W = \vec{F} \cdot \vec{d}$. La somme de deux vecteurs est un vecteur, le produit d'un vecteur par un réel aussi. Le produit scalaire, lui, donne un **nombre** : d'où son nom, un « scalaire » étant un nombre.`,
      },
      {
        kind: 'para',
        text: R`Dans l'espace, la définition est la même. Dessine $\vec{u}$ et $\vec{v}$ à partir d'un même point (point [[#vecteurs-espace]]) : les deux flèches sont dans un plan. On mesure l'angle $\theta$ dans ce plan.`,
      },
      { kind: 'illustration', illustration: figPlanDeuxVecteurs },
      {
        kind: 'exemple',
        badge: 'deux produits scalaires',
        formula: R`Calcule $\vec{u} \cdot \vec{v}$ dans deux cas. D'abord $\|\vec{u}\| = 6$, $\|\vec{v}\| = 7$ et $\theta = 40^\circ$. Puis $\|\vec{u}\| = 4{,}5$, $\|\vec{v}\| = 3{,}2$ et $\theta = 160^\circ$.`,
        steps: [
          { tag: 'angle aigu', text: R`$6 \cdot 7 \cdot \cos 40^\circ \approx 32{,}17$` },
          { tag: 'angle obtus', text: R`$4{,}5 \cdot 3{,}2 \cdot \cos 160^\circ \approx -13{,}53$` },
        ],
        result: { tag: 'résultat', text: R`environ $32{,}17$ (positif) et $-13{,}53$ (négatif)` },
      },
      {
        kind: 'featureTable',
        headers: ['‖u‖', '‖v‖', 'θ', 'u · v'],
        rows: [
          ['3', '2', '60°', '$3 \\cdot 2 \\cdot \\frac{1}{2} = 3$'],
          ['4', '5', '45°', '$20 \\cdot \\frac{\\sqrt{2}}{2} = 10\\sqrt{2}$'],
          ['1', '3', '30°', '$3 \\cdot \\frac{\\sqrt{3}}{2} = \\frac{3\\sqrt{3}}{2}$'],
          ['2', '6', '90°', '$0$'],
          ['3', '7', '0°', '$21$'],
          ['8', '2', '180°', '$-16$'],
        ],
      },
      {
        kind: 'exemple',
        badge: 'retrouver l\'angle',
        formula: R`On sait que $\|\vec{r}\| = 3$, $\|\vec{s}\| = 2$ et $\vec{r} \cdot \vec{s} = 4{,}6$. Calcule l'angle $\theta$ entre $\vec{r}$ et $\vec{s}$.`,
        steps: [
          { tag: 'isoler le cosinus', text: R`$\cos\theta = \dfrac{4{,}6}{3 \cdot 2} \approx 0{,}7667$` },
          { tag: 'calculatrice en degrés', text: R`$\theta \approx 39{,}94^\circ$` },
        ],
        result: { tag: 'résultat', text: R`$\theta \approx 39{,}94^\circ$. Avec $\vec{r} \cdot \vec{s} = 7$, ce serait impossible : $\cos\theta$ vaudrait $\dfrac{7}{6} > 1$` },
      },
      {
        kind: 'piege',
        label: 'Nombre ou vecteur ?',
        text: R`$3\vec{u} + \vec{v}$ est un vecteur. $(\vec{u} + \vec{v}) \cdot (\vec{u} - \vec{v})$ est un nombre. $(\vec{u} \cdot \vec{v}) \cdot \vec{w}$ est un vecteur : un nombre multiplie $\vec{w}$. Et $\vec{u} \cdot \vec{v} \cdot \vec{w}$ n'a pas de sens sans parenthèses. Avant de calculer, demande-toi toujours ce que tu dois obtenir.`,
      },
      {
        kind: 'historique',
        titre: "Une formule gravée sur un pont",
        text: R`Le 16 octobre 1843, l'Irlandais **William Rowan Hamilton** se promène à Dublin, le long d'un canal. Depuis des années, il cherche comment multiplier des triplets de nombres. Soudain, il trouve une règle avec quatre nombres : les **quaternions**. Il la grave aussitôt au couteau sur une pierre d'un pont. Une plaque rappelle aujourd'hui cet instant. Hamilton appelle **scalaire** la partie « nombre » d'un quaternion, et **vecteur** la partie « flèche ». Avec sa règle, le produit de deux vecteurs a une partie « nombre » : c'est l'opposé de notre produit scalaire. Plus tard, l'Américain **Josiah Willard Gibbs** garde seulement les vecteurs. Dans le livre tiré de ses cours, en 1901, le produit scalaire s'écrit avec un point, comme ici.`,
        image: {
          src: '/images/historique/hamilton.jpg',
          alt: 'Portrait de William Rowan Hamilton',
          caption: "William Rowan Hamilton (1805–1865), peinture d'époque.",
        },
      },
      {
        kind: 'entrainement',
        title: 'Produit scalaire : la définition',
        generatorId: '56gen143',
        description: ["Calcule un produit scalaire à partir des normes et de l'angle, retrouve un angle, ou dis si les données sont possibles."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 143. Produit scalaire : la définition »',
      },
    ],
  },

  {
    id: 'projection-orthogonale',
    number: 11,
    title: 'Produit scalaire et projection orthogonale',
    kicker: 'AB · AC = AB · AE, E projeté orthogonal de C sur (AB)',
    titreCourt: 'Par projection',
    partie: 'Le produit scalaire',
    essentiel: [
      R`Si $E$ est la **projection orthogonale** de $C$ sur la droite $(AB)$, alors $\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$.`,
      R`$\vec{AB} \cdot \vec{AE} = |AB| \cdot |AE|$ si $\vec{AB}$ et $\vec{AE}$ ont le même sens, et $-|AB| \cdot |AE|$ s'ils sont de sens contraires.`,
    ],
    enTroisPhrases: [
      R`On peut calculer un produit scalaire sans connaître l'angle.`,
      R`On projette $C$ sur la droite $(AB)$ : $\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$.`,
      R`On multiplie les deux longueurs, avec un signe moins si les sens sont contraires.`,
    ],
    cartes: [
      { question: R`Dans un cube d'arête $2$, que vaut $\vec{AC} \cdot \vec{AG}$ ?`, reponse: R`$\vec{AC} \cdot \vec{AC} = |AC|^2 = 8$.` },
      { question: R`$ABC$ est équilatéral de côté $1$. Que vaut $\vec{AB} \cdot \vec{AC}$ ?`, reponse: R`$\dfrac{1}{2}$.` },
      { question: R`Le projeté de $C$ sur $(AB)$ est $A$. Que vaut $\vec{AB} \cdot \vec{AC}$ ?`, reponse: R`$0$ : l'angle $\widehat{BAC}$ est droit.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Produit scalaire et projection orthogonale',
        items: [
          R`Soit $\vec{AB}$ et $\vec{AC}$ deux vecteurs non nuls, et $E$ la **projection orthogonale** de $C$ sur la droite $(AB)$. C'est le pied de la perpendiculaire à $(AB)$ menée par $C$.`,
          R`Alors $\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$. Ce nombre vaut $|AB| \cdot |AE|$ si $\vec{AB}$ et $\vec{AE}$ ont le même sens, et $-|AB| \cdot |AE|$ s'ils sont de sens contraires.`,
        ],
      },
      { kind: 'illustrationGroup', items: figProjections },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le produit scalaire par projection',
        blocks: [
          {
            kind: 'para',
            text: R`Soit $\theta$ l'angle $\widehat{BAC}$. **Angle aigu.** Le triangle $AEC$ est rectangle en $E$, donc $|AE| = |AC| \cdot \cos\theta$. $E$ est du même côté de $A$ que $B$. Alors $\vec{AB} \cdot \vec{AC} = |AB| \cdot |AC| \cdot \cos\theta$ $= |AB| \cdot |AE|$.`,
          },
          {
            kind: 'para',
            text: R`**Angle obtus.** Dans le triangle $AEC$, rectangle en $E$, l'angle en $A$ vaut $180^\circ - \theta$. Donc $|AE| = |AC| \cdot \cos(180^\circ - \theta)$ $= -|AC| \cdot \cos\theta$. Alors $\vec{AB} \cdot \vec{AC} = |AB| \cdot |AC| \cdot \cos\theta$ $= -|AB| \cdot |AE|$.`,
          },
          {
            kind: 'para',
            text: R`**Angle droit.** $E = A$ et $\cos 90^\circ = 0$ : les deux nombres valent $0$. Dans les trois cas, $\vec{AB} \cdot \vec{AC}$ vaut bien $\vec{AB} \cdot \vec{AE}$, car l'angle entre $\vec{AB}$ et $\vec{AE}$ vaut $0^\circ$ ou $180^\circ$.`,
          },
        ],
      },
      {
        kind: 'intuition',
        label: 'Une ombre au soleil de midi',
        text: R`Éclaire $\vec{AC}$ perpendiculairement à la droite $(AB)$. Son « ombre » sur $(AB)$ est $\vec{AE}$. Le produit scalaire ne voit que cette ombre, comme le travail ne voit que la composante efficace. La partie de $\vec{AC}$ perpendiculaire à $(AB)$ ne compte pas.`,
      },
      {
        kind: 'exemple',
        badge: 'sur un quadrillage',
        formula: R`Sur un quadrillage d'unité $1$, $A(0\,;0)$, $B(4\,;0)$, $C(1\,;1)$ et $D(4\,;4)$. Calcule $\vec{AB} \cdot \vec{CD}$.`,
        steps: [
          { tag: 'projeter', text: R`les projetés de $C$ et $D$ sur $(AB)$ sont $C'(1\,;0)$ et $B$. Donc $\vec{AB} \cdot \vec{CD} = \vec{AB} \cdot \vec{C'B}$` },
          { tag: 'même sens', text: R`$\vec{AB}$ et $\vec{C'B}$ vont tous deux vers la droite : $4 \cdot 3$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AB} \cdot \vec{CD} = 12$` },
        illustration: figQuadrillage,
      },
      {
        kind: 'exemple',
        badge: 'dans un triangle équilatéral',
        formula: R`$ABC$ est un triangle équilatéral de côté $1$. $P$ est le milieu de $[BC]$ et $R$ le milieu de $[AB]$. Calcule $\vec{AB} \cdot \vec{AC}$, $\vec{AB} \cdot \vec{BC}$, $\vec{CR} \cdot \vec{AB}$ et $\vec{BP} \cdot \vec{AB}$.`,
        steps: [
          { tag: 'AB · AC', text: R`angle de $60^\circ$ : $1 \cdot 1 \cdot \cos 60^\circ = \dfrac{1}{2}$` },
          { tag: 'AB · BC', text: R`dessinés depuis $B$, $\vec{BA}$ et $\vec{BC}$ font $60^\circ$, donc $\vec{AB}$ et $\vec{BC}$ font $120^\circ$ : $\cos 120^\circ = -\dfrac{1}{2}$` },
          { tag: 'CR · AB', text: R`la médiane $(CR)$ est aussi une hauteur : elle est perpendiculaire à $(AB)$, donc $0$` },
          { tag: 'BP · AB', text: R`$\vec{BP} = \dfrac{1}{2}\vec{BC}$, donc $\dfrac{1}{2} \cdot \left(-\dfrac{1}{2}\right) = -\dfrac{1}{4}$` },
        ],
        result: { tag: 'résultat', text: R`$\dfrac{1}{2}$ ; $-\dfrac{1}{2}$ ; $0$ ; $-\dfrac{1}{4}$` },
      },
      {
        kind: 'exemple',
        badge: 'dans un cube d\'arête 2',
        formula: R`$ABCDEFGH$ est un cube d'arête $2$. Calcule $\vec{AB} \cdot \vec{GH}$, $\vec{AE} \cdot \vec{FG}$, $\vec{AC} \cdot \vec{AG}$ et $\vec{AD} \cdot \vec{DB}$.`,
        steps: [
          { tag: 'AB · GH', text: R`$\vec{GH} = -\vec{AB}$ : angle de $180^\circ$, donc $-2 \cdot 2 = -4$` },
          { tag: 'AE · FG', text: R`$\vec{FG} = \vec{AD}$ et $(AE) \perp (AD)$ : $0$` },
          { tag: 'AC · AG', text: R`le projeté de $G$ sur $(AC)$ est $C$ : $|AC|^2 = 2^2 + 2^2 = 8$` },
          { tag: 'AD · DB', text: R`le projeté de $B$ sur $(AD)$ est $A$ : $\vec{AD} \cdot \vec{DA} = -4$` },
        ],
        result: { tag: 'résultat', text: R`$-4$ ; $0$ ; $8$ ; $-4$` },
        illustration: figCubeProduit,
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — dans un tétraèdre régulier',
        blocks: [
          {
            kind: 'para',
            text: R`$SABC$ est un tétraèdre régulier d'arête $2$ : ses quatre faces sont des triangles équilatéraux. $M$ est le milieu de $[AB]$ et $N$ celui de $[SC]$.`,
          },
          { kind: 'illustration', illustration: figTetraedre },
          {
            kind: 'para',
            text: R`$\vec{AB} \cdot \vec{BC} = 2 \cdot 2 \cdot \cos 120^\circ = -2$. Ensuite, $\vec{AC} \cdot \vec{BS} = \vec{AC} \cdot (\vec{AS} - \vec{AB})$ $= \vec{AC} \cdot \vec{AS} - \vec{AC} \cdot \vec{AB}$ $= 2 - 2$ $= 0$. Deux arêtes opposées sont donc orthogonales.`,
          },
          {
            kind: 'para',
            text: R`$\vec{MN} = \dfrac{1}{2}(\vec{MS} + \vec{MC})$. Or $(MS)$ et $(MC)$ sont deux médianes de faces équilatérales, perpendiculaires à $(AB)$. Donc $\vec{MN} \cdot \vec{AB} = 0$. De même, $\vec{MN} \cdot \vec{SC} = 0$ : $(MN)$ est perpendiculaire à $(AB)$ et à $(SC)$. C'est leur perpendiculaire commune ([[5e-6h/orthogonalite-espace#perpendiculaire-commune]]).`,
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'produit-scalaire-projection-widget',
        label: 'Manipule toi-même : le produit scalaire par projection',
        caption:
          'Fais varier l\'angle θ et les longueurs de AB et de AC. Le point E, projection orthogonale de C sur (AB), suit. ' +
          'Compare ‖AB‖·‖AC‖·cos θ et ±‖AB‖·‖AE‖ : ils sont toujours égaux. ' +
          'Quand θ dépasse 90°, E passe de l\'autre côté de A et le produit devient négatif.',
      },
      {
        kind: 'entrainement',
        title: 'Produit scalaire par projection',
        generatorId: '56gen144',
        description: ['Calcule un produit scalaire par projection orthogonale sur un quadrillage : longueur de la projection, sens, puis produit.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 144. Produit scalaire par projection »',
      },
      {
        kind: 'entrainement',
        title: 'Produit scalaire dans une figure',
        generatorId: '56gen145',
        description: ["Calcule un produit scalaire dans un triangle équilatéral, un cube ou un tétraèdre régulier : par l'angle ou en touchant le projeté sur la figure."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 145. Produit scalaire dans une figure »',
      },
    ],
  },

  {
    id: 'proprietes-produit-scalaire',
    number: 12,
    title: 'Les propriétés du produit scalaire',
    kicker: 'symétrie, distributivité, carré scalaire, inégalité de Cauchy-Schwarz',
    titreCourt: 'Propriétés',
    partie: 'Le produit scalaire',
    essentiel: [
      R`$\vec{u} \cdot \vec{v} = \vec{v} \cdot \vec{u}$ ; $k(\vec{v} \cdot \vec{w}) = (k\vec{v}) \cdot \vec{w}$ ; $\vec{u} \cdot (\vec{v} + \vec{w}) = \vec{u} \cdot \vec{v} + \vec{u} \cdot \vec{w}$.`,
      R`Le **carré scalaire** $\vec{u}^{\,2} = \vec{u} \cdot \vec{u} = \|\vec{u}\|^2$. **Inégalité de Cauchy-Schwarz** : $|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$.`,
    ],
    enTroisPhrases: [
      R`On calcule avec le produit scalaire presque comme avec des nombres.`,
      R`On peut développer : $(\vec{u} + \vec{v})^2 = \vec{u}^{\,2} + 2\,\vec{u} \cdot \vec{v} + \vec{v}^{\,2}$.`,
      R`Mais $\vec{u} \cdot \vec{v} = 0$ ne veut pas dire que $\vec{u}$ ou $\vec{v}$ est nul.`,
    ],
    cartes: [
      { question: R`Que vaut $\vec{u} \cdot \vec{u}$ ?`, reponse: R`$\|\vec{u}\|^2$ : le carré scalaire.` },
      { question: R`Développe $(\vec{u} - \vec{v})^2$.`, reponse: R`$\vec{u}^{\,2} - 2\,\vec{u} \cdot \vec{v} + \vec{v}^{\,2}$.` },
      { question: R`Énonce l'inégalité de Cauchy-Schwarz.`, reponse: R`$|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$.` },
      { question: R`$\vec{u} \cdot \vec{v} = 0$ avec $\vec{u} \neq \vec{0}$ : $\vec{v}$ est-il nul ?`, reponse: R`Pas forcément : $\vec{v}$ peut être orthogonal à $\vec{u}$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Propriétés du produit scalaire',
        items: [
          R`Pour tous vecteurs $\vec{u}$, $\vec{v}$, $\vec{w}$ du plan ou de l'espace et tout réel $k$ :`,
          R`**Associativité mixte** : $k(\vec{v} \cdot \vec{w}) = (k\vec{v}) \cdot \vec{w}$.`,
          R`**Distributivité** : $\vec{u} \cdot (\vec{v} + \vec{w}) = \vec{u} \cdot \vec{v} + \vec{u} \cdot \vec{w}$.`,
          R`**Symétrie** : $\vec{u} \cdot \vec{v} = \vec{v} \cdot \vec{u}$.`,
          R`**Carré scalaire** : $\vec{u} \cdot \vec{u} = \|\vec{u}\|^2$, et donc $\|\vec{u}\| = \sqrt{\vec{u} \cdot \vec{u}}$. On note aussi $\vec{u} \cdot \vec{u} = \vec{u}^{\,2}$.`,
          R`**Inégalité de Cauchy-Schwarz** : $|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — symétrie, carré scalaire et Cauchy-Schwarz',
        blocks: [
          {
            kind: 'para',
            text: R`Si un des vecteurs est nul, tout vaut $0$. Sinon, soit $\theta$ l'angle entre $\vec{u}$ et $\vec{v}$.`,
          },
          {
            kind: 'para',
            text: R`**Symétrie** : l'angle entre $\vec{v}$ et $\vec{u}$ est le même $\theta$. Donc $\vec{v} \cdot \vec{u} = \|\vec{v}\| \cdot \|\vec{u}\| \cdot \cos\theta = \vec{u} \cdot \vec{v}$.`,
          },
          {
            kind: 'para',
            text: R`**Carré scalaire** : l'angle entre $\vec{u}$ et lui-même vaut $0^\circ$, et $\cos 0^\circ = 1$. Donc $\vec{u} \cdot \vec{u} = \|\vec{u}\| \cdot \|\vec{u}\| \cdot 1 = \|\vec{u}\|^2$.`,
          },
          {
            kind: 'para',
            text: R`**Cauchy-Schwarz** : un cosinus est toujours entre $-1$ et $1$, donc $|\cos\theta| \leq 1$. D'où $|\vec{u} \cdot \vec{v}| = \|\vec{u}\| \cdot \|\vec{v}\| \cdot |\cos\theta|$ $\leq \|\vec{u}\| \cdot \|\vec{v}\|$. L'égalité a lieu quand $\theta = 0^\circ$ ou $180^\circ$, autrement dit pour des vecteurs colinéaires.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — l\'associativité mixte',
        blocks: [
          {
            kind: 'para',
            text: R`Si $k = 0$ ou si un vecteur est nul, les deux côtés valent $0$. Sinon, soit $\theta$ l'angle entre $\vec{v}$ et $\vec{w}$.`,
          },
          {
            kind: 'para',
            text: R`**Premier cas** : $k > 0$. $k\vec{v}$ a le même sens que $\vec{v}$, donc il fait le même angle $\theta$ avec $\vec{w}$. Sa norme vaut $k\|\vec{v}\|$. Donc $(k\vec{v}) \cdot \vec{w} = k\|\vec{v}\| \cdot \|\vec{w}\| \cdot \cos\theta$ $= k(\vec{v} \cdot \vec{w})$.`,
          },
          {
            kind: 'para',
            text: R`**Second cas** : $k < 0$. $k\vec{v}$ a le sens contraire de $\vec{v}$. Il fait avec $\vec{w}$ l'angle $180^\circ - \theta$, et sa norme vaut $-k\|\vec{v}\|$. Or $\cos(180^\circ - \theta) = -\cos\theta$. Donc $(k\vec{v}) \cdot \vec{w}$ $= (-k)\|\vec{v}\| \cdot \|\vec{w}\| \cdot (-\cos\theta)$ $= k(\vec{v} \cdot \vec{w})$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la distributivité, par projection',
        blocks: [
          {
            kind: 'para',
            text: R`Si $\vec{u} = \vec{0}$, tout vaut $0$. Sinon, dessine $\vec{u} = \vec{OA}$ et appelle $d$ la droite $(OA)$. Dessine ensuite $\vec{v} = \vec{OB}$ puis $\vec{w} = \vec{BC}$, bout à bout : $\vec{v} + \vec{w} = \vec{OC}$.`,
          },
          {
            kind: 'para',
            text: R`Projette $B$ et $C$ orthogonalement sur $d$, en $B'$ et $C'$. Par le point [[#projection-orthogonale]] : $\vec{u} \cdot \vec{v} = \vec{OA} \cdot \vec{OB'}$ et $\vec{u} \cdot (\vec{v} + \vec{w}) = \vec{OA} \cdot \vec{OC'}$. De même, $\vec{u} \cdot \vec{w} = \vec{OA} \cdot \vec{B'C'}$ : la projection d'un vecteur sur $d$ ne dépend pas de l'endroit où on le dessine.`,
          },
          {
            kind: 'para',
            text: R`Sur la droite $d$, tous ces vecteurs sont des multiples de $\vec{OA}$ : $\vec{OB'} = b\,\vec{OA}$ et $\vec{B'C'} = c\,\vec{OA}$. Par Chasles, $\vec{OC'} = \vec{OB'} + \vec{B'C'} = (b + c)\,\vec{OA}$. Et $\vec{OA} \cdot (b\,\vec{OA}) = b\,|OA|^2$, que $b$ soit positif ou négatif.`,
          },
          {
            kind: 'para',
            text: R`Donc $\vec{u} \cdot (\vec{v} + \vec{w}) = (b + c)\,|OA|^2$ $= b\,|OA|^2 + c\,|OA|^2$ $= \vec{u} \cdot \vec{v} + \vec{u} \cdot \vec{w}$.`,
          },
        ],
      },
      {
        kind: 'definition',
        label: 'Trois égalités utiles',
        items: [
          R`$(\vec{u} + \vec{v})^2 = \vec{u}^{\,2} + 2\,\vec{u} \cdot \vec{v} + \vec{v}^{\,2}$, soit $\|\vec{u} + \vec{v}\|^2 = \|\vec{u}\|^2 + 2\,\vec{u} \cdot \vec{v} + \|\vec{v}\|^2$.`,
          R`$(\vec{u} - \vec{v})^2 = \vec{u}^{\,2} - 2\,\vec{u} \cdot \vec{v} + \vec{v}^{\,2}$.`,
          R`$(\vec{u} + \vec{v}) \cdot (\vec{u} - \vec{v}) = \vec{u}^{\,2} - \vec{v}^{\,2}$ $= \|\vec{u}\|^2 - \|\vec{v}\|^2$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — développer un carré scalaire',
        blocks: [
          {
            kind: 'para',
            text: R`Par distributivité, deux fois : $(\vec{u} + \vec{v}) \cdot (\vec{u} + \vec{v})$ $= \vec{u} \cdot \vec{u} + \vec{u} \cdot \vec{v}$ $+ \vec{v} \cdot \vec{u} + \vec{v} \cdot \vec{v}$.`,
          },
          {
            kind: 'para',
            text: R`Par symétrie, $\vec{v} \cdot \vec{u} = \vec{u} \cdot \vec{v}$. Il reste $\vec{u}^{\,2} + 2\,\vec{u} \cdot \vec{v} + \vec{v}^{\,2}$. On remplace $\vec{v}$ par $-\vec{v}$ pour la deuxième égalité. La troisième se développe de la même façon : les deux produits croisés s'annulent.`,
          },
          {
            kind: 'para',
            text: R`On en tire deux façons d'écrire le produit scalaire avec des normes : $\vec{u} \cdot \vec{v} = \dfrac{1}{2}\left(\|\vec{u} + \vec{v}\|^2 - \|\vec{u}\|^2 - \|\vec{v}\|^2\right)$ $= \dfrac{1}{2}\left(\|\vec{u}\|^2 + \|\vec{v}\|^2 - \|\vec{v} - \vec{u}\|^2\right)$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'trois vecteurs de somme nulle',
        formula: R`Trois vecteurs vérifient $\vec{u} + \vec{v} + \vec{w} = \vec{0}$, avec $\|\vec{u}\| = 3$, $\|\vec{v}\| = 4$ et $\|\vec{w}\| = 5$. Calcule $\vec{u} \cdot \vec{v} + \vec{v} \cdot \vec{w} + \vec{w} \cdot \vec{u}$.`,
        steps: [
          { tag: 'carré scalaire de la somme', text: R`$(\vec{u} + \vec{v} + \vec{w})^2 = \vec{u}^{\,2} + \vec{v}^{\,2} + \vec{w}^{\,2}$ $+ 2(\vec{u} \cdot \vec{v} + \vec{v} \cdot \vec{w} + \vec{w} \cdot \vec{u})$` },
          { tag: 'la somme est nulle', text: R`$0 = 9 + 16 + 25$ $+ 2(\vec{u} \cdot \vec{v} + \vec{v} \cdot \vec{w} + \vec{w} \cdot \vec{u})$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{u} \cdot \vec{v} + \vec{v} \cdot \vec{w} + \vec{w} \cdot \vec{u} = -25$` },
      },
      {
        kind: 'piege',
        label: 'Le produit scalaire n\'est pas un produit de nombres',
        text: R`$\vec{u} \cdot \vec{v} = 0$ ne veut pas dire $\vec{u} = \vec{0}$ ou $\vec{v} = \vec{0}$ : deux vecteurs orthogonaux non nuls donnent $0$. Et $\vec{u} \cdot \vec{v} = \vec{u} \cdot \vec{w}$ ne veut pas dire $\vec{v} = \vec{w}$. On ne « simplifie » jamais par un vecteur.`,
      },
      {
        kind: 'historique',
        titre: "Une inégalité qui porte trois noms",
        text: R`L'inégalité $|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$ vient de $|\cos\theta| \leq 1$. Avec les composantes, elle compare deux sommes de produits. Le Français **Augustin-Louis Cauchy** la démontre pour des sommes en 1821, dans son cours d'analyse. En 1859, le Russe **Viktor Bouniakovski** l'étend aux aires sous des courbes. L'Allemand **Hermann Amandus Schwarz** en donne en 1888 la démonstration moderne. En France et en Belgique, on dit « inégalité de Cauchy-Schwarz ». En Russie, on ajoute souvent le nom de Bouniakovski. Aujourd'hui, elle sert partout où l'on compare deux longues listes de nombres.`,
        image: {
          src: '/images/historique/cauchy.jpg',
          alt: "Portrait d'Augustin-Louis Cauchy",
          caption: 'Augustin-Louis Cauchy (1789–1857), portrait du 19e siècle.',
        },
      },
    ],
  },

  {
    id: 'produit-scalaire-composantes',
    number: 13,
    title: 'Le produit scalaire dans un repère orthonormé',
    kicker: 'u · v = x_u·x_v + y_u·y_v + z_u·z_v',
    titreCourt: 'Avec les composantes',
    partie: 'Le produit scalaire',
    essentiel: [
      R`Dans un repère orthonormé de l'espace, $\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v + z_u z_v$. Dans le plan : $\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v$.`,
      R`Avec $\vec{u} = \vec{v}$, on retrouve $\|\vec{u}\| = \sqrt{\vec{u}^{\,2}} = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
    ],
    enTroisPhrases: [
      R`Dans un repère orthonormé, le produit scalaire se calcule avec les composantes.`,
      R`On multiplie les composantes deux à deux, puis on additionne : $x_u x_v + y_u y_v + z_u z_v$.`,
      R`Le repère doit être orthonormé : axes perpendiculaires et même unité.`,
    ],
    cartes: [
      { question: R`$\vec{u}\begin{pmatrix} 1 \\ -1 \\ 2 \end{pmatrix}$, $\vec{v}\begin{pmatrix} 2 \\ 3 \\ -1 \end{pmatrix}$ : que vaut $\vec{u} \cdot \vec{v}$ ?`, reponse: R`$2 - 3 - 2 = -3$.` },
      { question: R`Que valent $\vec{i} \cdot \vec{i}$ et $\vec{i} \cdot \vec{j}$ dans un repère orthonormé ?`, reponse: R`$1$ et $0$.` },
      { question: R`$\vec{u}\begin{pmatrix} 3 \\ 1 \end{pmatrix}$, $\vec{v}\begin{pmatrix} 2 \\ 3 \end{pmatrix}$ : que vaut $\vec{u} \cdot \vec{v}$ ?`, reponse: R`$6 + 3 = 9$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans un repère orthonormé, appelle $\vec{i}$, $\vec{j}$ et $\vec{k}$ les vecteurs de norme $1$ portés par $Ox$, $Oy$ et $Oz$. Un vecteur de composantes $(x\,;y\,;z)$ s'écrit $x\vec{i} + y\vec{j} + z\vec{k}$. Par exemple, $\begin{pmatrix} 1 \\ -1 \\ 2 \end{pmatrix} = \vec{i} - \vec{j} + 2\vec{k}$.`,
      },
      {
        kind: 'definition',
        label: 'Produit scalaire dans un repère orthonormé',
        items: [
          R`**Dans le plan** : $\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v$.`,
          R`**Dans l'espace** : $\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v + z_u z_v$.`,
          R`**Norme** : $\|\vec{u}\| = \sqrt{\vec{u}^{\,2}} = \sqrt{x_u^2 + y_u^2 + z_u^2}$, et $|AB| = \sqrt{\vec{AB}^{\,2}}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le produit scalaire avec les composantes',
        blocks: [
          {
            kind: 'para',
            text: R`Les vecteurs $\vec{i}$, $\vec{j}$, $\vec{k}$ ont pour norme $1$ et sont perpendiculaires deux à deux. Donc $\vec{i} \cdot \vec{i} = \vec{j} \cdot \vec{j} = \vec{k} \cdot \vec{k} = 1$, et $\vec{i} \cdot \vec{j} = \vec{j} \cdot \vec{k} = \vec{k} \cdot \vec{i} = 0$.`,
          },
          {
            kind: 'para',
            text: R`Écris $\vec{u} = x_u\vec{i} + y_u\vec{j} + z_u\vec{k}$ et $\vec{v} = x_v\vec{i} + y_v\vec{j} + z_v\vec{k}$. Développe $\vec{u} \cdot \vec{v}$ par distributivité et associativité mixte : on obtient neuf produits.`,
          },
          {
            kind: 'para',
            text: R`Les six produits croisés contiennent $\vec{i} \cdot \vec{j}$, $\vec{j} \cdot \vec{k}$ ou $\vec{k} \cdot \vec{i}$ : ils valent $0$. Il reste $x_u x_v\,\vec{i} \cdot \vec{i} + y_u y_v\,\vec{j} \cdot \vec{j}$ $+ z_u z_v\,\vec{k} \cdot \vec{k}$ $= x_u x_v + y_u y_v + z_u z_v$. Dans le plan, sans $\vec{k}$, il reste $x_u x_v + y_u y_v$.`,
          },
        ],
      },
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà (4e)',
        items: [
          R`En 4e, tu as testé un angle droit avec $x_u \cdot x_v + y_u \cdot y_v = 0$ ([[4e/calcul-vectoriel#orthogonalite]]). On l'appelait déjà le produit scalaire : tu sais maintenant pourquoi.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'produits scalaires avec les composantes',
        formula: R`Calcule $\vec{u} \cdot \vec{v}$ pour $\vec{u}\begin{pmatrix} 3 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2 \\ 3 \end{pmatrix}$, puis pour $\vec{u}\begin{pmatrix} 1 \\ -1 \\ 2 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2 \\ 3 \\ -1 \end{pmatrix}$, enfin pour $\vec{u}\begin{pmatrix} -1 \\ 3 \\ 0 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 1 \\ -5 \\ 2 \end{pmatrix}$.`,
        steps: [
          { tag: 'dans le plan', text: R`$3 \cdot 2 + 1 \cdot 3 = 9$` },
          { tag: 'dans l\'espace', text: R`$1 \cdot 2 + (-1) \cdot 3 + 2 \cdot (-1)$ $= 2 - 3 - 2$ $= -3$` },
          { tag: 'dans l\'espace', text: R`$-1 - 15 + 0 = -16$` },
        ],
        result: { tag: 'résultat', text: R`$9$ ; $-3$ ; $-16$` },
      },
      {
        kind: 'exemple',
        badge: 'un point sur une droite, par le produit scalaire',
        formula: R`On donne $A(-1\,;2\,;3)$, $B(0\,;4\,;-1)$, $C(1\,;-2\,;3)$ et $D\left(-2\,;\dfrac{1}{2}\,;\dfrac{3}{2}\right)$. Calcule $\vec{AB} \cdot \vec{CD}$, puis le point $E$ de la droite $(AB)$ tel que $\vec{AE} \cdot \vec{AB} = 4$.`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} 1 \\ 2 \\ -4 \end{pmatrix}$ et $\vec{CD}\begin{pmatrix} -3 \\ \frac{5}{2} \\ -\frac{3}{2} \end{pmatrix}$, donc $\vec{AB} \cdot \vec{CD} = -3 + 5 + 6 = 8$` },
          { tag: 'E sur (AB)', text: R`$\vec{AE} = k\,\vec{AB}$, donc $\vec{AE} \cdot \vec{AB} = k\,\|\vec{AB}\|^2 = 21k$` },
          { tag: 'résoudre', text: R`$21k = 4$, donc $k = \dfrac{4}{21}$ et $E = A + \dfrac{4}{21}\vec{AB}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AB} \cdot \vec{CD} = 8$ et $E\left(-\dfrac{17}{21}\,;\dfrac{50}{21}\,;\dfrac{47}{21}\right)$` },
      },
      {
        kind: 'application',
        titre: "Éclairer un jeu vidéo avec un produit scalaire",
        text: R`Dans un jeu vidéo, chaque objet est fait de milliers de petits triangles. Chaque triangle a un vecteur $\vec{n}$ de norme $1$, perpendiculaire à sa surface. La lumière arrive selon un vecteur $\vec{\ell}$ de norme $1$, dirigé vers la lampe. La carte graphique calcule $\vec{n} \cdot \vec{\ell} = x_n x_\ell + y_n y_\ell + z_n z_\ell$ : c'est $\cos\theta$. Face à la lampe, $\cos\theta = 1$ : le triangle est éclairé au maximum. De biais, il est plus sombre. Si le produit est négatif, le triangle tourne le dos à la lampe : il reste dans l'ombre. La carte graphique refait ce calcul des millions de fois par seconde. Avec les composantes, il ne coûte que trois multiplications et deux additions.`,
        domaines: ['Jeux vidéo', 'Informatique'],
      },
      {
        kind: 'entrainement',
        title: 'Produit scalaire par les composantes',
        generatorId: '56gen146',
        description: ["Calcule un produit scalaire dans un repère orthonormé du plan ou de l'espace, à partir de composantes ou de points."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 146. Produit scalaire par les composantes »',
      },
    ],
  },

  {
    id: 'angle-vecteurs',
    number: 14,
    title: 'L\'angle entre deux vecteurs',
    kicker: 'cos θ = u · v ⁄ (‖u‖ · ‖v‖)',
    titreCourt: 'Angle de deux vecteurs',
    partie: 'Le produit scalaire',
    essentiel: [
      R`Pour deux vecteurs non nuls, $\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$.`,
      R`Dans un repère orthonormé de l'espace : $\cos\theta =$ $\dfrac{x_u x_v + y_u y_v + z_u z_v}{\sqrt{x_u^2 + y_u^2 + z_u^2} \cdot \sqrt{x_v^2 + y_v^2 + z_v^2}}$, puis $\theta$ à la calculatrice, en degrés.`,
    ],
    enTroisPhrases: [
      R`Le produit scalaire donne l'angle entre deux vecteurs.`,
      R`On divise $\vec{u} \cdot \vec{v}$ par le produit des normes : on obtient $\cos\theta$.`,
      R`Un cosinus négatif donne un angle obtus.`,
    ],
    cartes: [
      { question: R`Comment calcule-t-on l'angle $\theta$ entre $\vec{u}$ et $\vec{v}$ ?`, reponse: R`$\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$, puis $\theta$ à la calculatrice.` },
      { question: R`$\vec{u}\begin{pmatrix} 3 \\ 1 \end{pmatrix}$, $\vec{v}\begin{pmatrix} 2 \\ 3 \end{pmatrix}$ : angle ?`, reponse: R`$\cos\theta = \dfrac{9}{\sqrt{130}}$, donc $\theta \approx 37{,}87^\circ$.` },
      { question: R`Quel est l'angle entre deux liaisons de la molécule de méthane ?`, reponse: R`$\cos\theta = -\dfrac{1}{3}$, donc $\theta \approx 109{,}47^\circ$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`La définition $\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$ se lit aussi dans l'autre sens. Si on connaît le produit scalaire et les normes, on trouve $\cos\theta$, puis $\theta$.`,
      },
      {
        kind: 'definition',
        label: 'Cosinus de l\'angle entre deux vecteurs non nuls',
        items: [
          R`$\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$.`,
          R`**Dans le plan** (repère orthonormé) : $\cos\theta = \dfrac{x_u x_v + y_u y_v}{\sqrt{x_u^2 + y_u^2} \cdot \sqrt{x_v^2 + y_v^2}}$.`,
          R`**Dans l'espace** (repère orthonormé) : $\cos\theta =$ $\dfrac{x_u x_v + y_u y_v + z_u z_v}{\sqrt{x_u^2 + y_u^2 + z_u^2} \cdot \sqrt{x_v^2 + y_v^2 + z_v^2}}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'angle de deux vecteurs du plan',
        formula: R`Calcule l'angle entre $\vec{u}\begin{pmatrix} 3 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2 \\ 3 \end{pmatrix}$.`,
        steps: [
          { tag: 'produit scalaire et normes', text: R`$\vec{u} \cdot \vec{v} = 9$, $\|\vec{u}\| = \sqrt{10}$, $\|\vec{v}\| = \sqrt{13}$` },
          { tag: 'cosinus', text: R`$\cos\theta = \dfrac{9}{\sqrt{10} \cdot \sqrt{13}}$ $= \dfrac{9}{\sqrt{130}}$ $\approx 0{,}7894$` },
        ],
        result: { tag: 'résultat', text: R`$\theta \approx 37{,}87^\circ$` },
      },
      {
        kind: 'exemple',
        badge: 'angle de deux vecteurs de l\'espace',
        formula: R`Calcule l'angle entre $\vec{u}\begin{pmatrix} -2 \\ 0 \\ 3 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 1 \\ 2 \\ -3 \end{pmatrix}$.`,
        steps: [
          { tag: 'produit scalaire', text: R`$-2 + 0 - 9 = -11$` },
          { tag: 'normes', text: R`$\|\vec{u}\| = \sqrt{4 + 0 + 9} = \sqrt{13}$ et $\|\vec{v}\| = \sqrt{1 + 4 + 9} = \sqrt{14}$` },
          { tag: 'cosinus', text: R`$\cos\theta = \dfrac{-11}{\sqrt{13} \cdot \sqrt{14}} \approx -0{,}8154$` },
        ],
        result: { tag: 'résultat', text: R`$\theta \approx 144{,}62^\circ$ : le cosinus est négatif, l'angle est obtus` },
      },
      {
        kind: 'exemple',
        badge: 'les angles d\'un triangle de l\'espace',
        formula: R`$A(1\,;0\,;2)$, $B(3\,;2\,;1)$ et $C(0\,;3\,;4)$. Calcule les longueurs des côtés et les angles du triangle $ABC$.`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} 2 \\ 2 \\ -1 \end{pmatrix}$, $\vec{AC}\begin{pmatrix} -1 \\ 3 \\ 2 \end{pmatrix}$, $\vec{BC}\begin{pmatrix} -3 \\ 1 \\ 3 \end{pmatrix}$` },
          { tag: 'longueurs', text: R`$|AB| = 3$, $|AC| = \sqrt{14} \approx 3{,}74$, $|BC| = \sqrt{19} \approx 4{,}36$` },
          { tag: 'angle en A', text: R`$\cos\widehat{A} = \dfrac{\vec{AB} \cdot \vec{AC}}{3\sqrt{14}}$ $= \dfrac{-2 + 6 - 2}{3\sqrt{14}}$ $= \dfrac{2}{3\sqrt{14}}$, donc $\widehat{A} \approx 79{,}74^\circ$` },
          { tag: 'angle en B', text: R`$\cos\widehat{B} = \dfrac{\vec{BA} \cdot \vec{BC}}{3\sqrt{19}}$ $= \dfrac{6 - 2 + 3}{3\sqrt{19}}$ $= \dfrac{7}{3\sqrt{19}}$, donc $\widehat{B} \approx 57{,}64^\circ$` },
          { tag: 'angle en C', text: R`$\widehat{C} \approx 180^\circ - 79{,}74^\circ - 57{,}64^\circ$ $= 42{,}62^\circ$` },
        ],
        result: { tag: 'résultat', text: R`$\widehat{A} \approx 79{,}74^\circ$, $\widehat{B} \approx 57{,}64^\circ$, $\widehat{C} \approx 42{,}62^\circ$` },
      },
      {
        kind: 'piege',
        label: 'Le bon angle du triangle',
        text: R`L'angle en $B$ est l'angle entre $\vec{BA}$ et $\vec{BC}$, deux vecteurs qui partent de $B$. Avec $\vec{AB}$ et $\vec{BC}$, tu obtiendrais $180^\circ - \widehat{B}$.`,
      },
      {
        kind: 'application',
        titre: 'L\'angle des liaisons dans la molécule de méthane',
        text: R`La molécule de méthane $\mathrm{CH_4}$ a un atome de carbone et quatre atomes d'hydrogène. Les hydrogènes sont aux sommets d'un tétraèdre régulier, et le carbone en est le centre. On peut placer ce tétraèdre dans un cube d'arête $2$ centré à l'origine : hydrogènes en $(1\,;1\,;1)$, $(1\,;-1\,;-1)$, $(-1\,;1\,;-1)$ et $(-1\,;-1\,;1)$. Les six arêtes du tétraèdre sont des diagonales de faces : elles mesurent toutes $2\sqrt{2}$. Deux liaisons, par exemple $\begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}$ et $\begin{pmatrix} 1 \\ -1 \\ -1 \end{pmatrix}$, font un angle de cosinus $\dfrac{1 - 1 - 1}{\sqrt{3} \cdot \sqrt{3}} = -\dfrac{1}{3}$. Donc $\theta \approx 109{,}47^\circ$. Les chimistes mesurent bien cet angle.`,
        domaines: ['Chimie'],
        illustrations: [figMethane],
      },
      {
        kind: 'atelier',
        tag: 'angle-vecteurs-espace-widget',
        label: 'Manipule toi-même : le produit scalaire avec les composantes',
        caption:
          'Règle les trois composantes de u et de v. L\'atelier calcule u · v composante par composante, les normes, cos θ et l\'angle θ. ' +
          'Cherche des vecteurs orthogonaux : le produit scalaire vaut alors 0 et l\'angle droit apparaît. ' +
          'Fais tourner la figure pour voir l\'angle dans l\'espace.',
      },
      {
        kind: 'entrainement',
        title: 'Angle entre deux vecteurs',
        generatorId: '56gen147',
        description: ["Calcule l'angle entre deux vecteurs du plan ou de l'espace, ou un angle d'un triangle donné par ses sommets."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 147. Angle entre deux vecteurs »',
      },
    ],
  },

  {
    id: 'vecteurs-orthogonaux',
    number: 15,
    title: 'Vecteurs orthogonaux',
    kicker: 'u ⊥ v ⟺ u · v = 0 ⟺ x_u·x_v + y_u·y_v + z_u·z_v = 0',
    titreCourt: 'Vecteurs orthogonaux',
    partie: 'Le produit scalaire',
    essentiel: [
      R`Deux vecteurs sont **orthogonaux** exactement quand leur produit scalaire est nul : $\vec{u} \perp \vec{v} \iff \vec{u} \cdot \vec{v} = 0$. Le vecteur nul est orthogonal à tous les vecteurs.`,
      R`Dans un repère orthonormé de l'espace : $\vec{u} \perp \vec{v} \iff x_u x_v + y_u y_v + z_u z_v$ $= 0$.`,
    ],
    enTroisPhrases: [
      R`Deux vecteurs **orthogonaux** forment un angle droit.`,
      R`On le teste par le calcul : leur produit scalaire doit être exactement nul.`,
      R`Avec un paramètre, on écrit $\vec{u} \cdot \vec{v} = 0$ et on résout l'équation.`,
    ],
    cartes: [
      { question: R`$\vec{u}\begin{pmatrix} 1 \\ 2 \\ -5 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 3 \\ 1 \\ 1 \end{pmatrix}$ sont-ils orthogonaux ?`, reponse: R`Oui : $3 + 2 - 5 = 0$.` },
      { question: R`Quels vecteurs du plan sont orthogonaux à $\begin{pmatrix} 5 \\ -2 \end{pmatrix}$ ?`, reponse: R`Les vecteurs $k\begin{pmatrix} 2 \\ 5 \end{pmatrix}$, $k$ réel.` },
      { question: R`$\vec{u} \perp \vec{v}$ : que vaut $\|\vec{u} + \vec{v}\|^2$ ?`, reponse: R`$\|\vec{u}\|^2 + \|\vec{v}\|^2$ (Pythagore).` },
      { question: R`Deux vecteurs non nuls colinéaires peuvent-ils être orthogonaux ?`, reponse: R`Non, jamais.` },
    ],
    utilise: [
      { cible: '5e-6h/orthogonalite-espace#droites-orthogonales', poids: 'utile', rappel: R`Deux droites de l'espace sont orthogonales si la parallèle à l'une, menée par un point de l'autre, lui est perpendiculaire. Elles peuvent ne pas se couper.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Vecteurs orthogonaux',
        items: [
          R`Deux vecteurs $\vec{u}$ et $\vec{v}$ du plan ou de l'espace sont **orthogonaux** exactement quand $\vec{u} \cdot \vec{v} = 0$. On note $\vec{u} \perp \vec{v}$.`,
          R`Dans un repère orthonormé de l'espace : $\vec{u} \perp \vec{v} \iff x_u x_v + y_u y_v + z_u z_v$ $= 0$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Pour deux vecteurs non nuls, $\vec{u} \cdot \vec{v} = 0$ veut dire $\cos\theta = 0$, autrement dit $\theta = 90^\circ$. Et le vecteur nul est orthogonal à tous les vecteurs, puisque le produit scalaire vaut alors $0$.`,
      },
      { kind: 'illustration', illustration: figOrthogonaux },
      {
        kind: 'para',
        text: R`Dans le plan, deux vecteurs non nuls $\vec{AB}$ et $\vec{CD}$ sont orthogonaux exactement quand les droites $(AB)$ et $(CD)$ sont perpendiculaires. Dans l'espace, ces droites sont orthogonales : elles peuvent ne pas se couper ([[5e-6h/orthogonalite-espace#droites-orthogonales]]).`,
      },
      {
        kind: 'exemple',
        badge: 'tester l\'orthogonalité dans l\'espace',
        formula: R`Les vecteurs $\vec{u}\begin{pmatrix} 3 \\ 1 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 1 \\ 2 \\ -5 \end{pmatrix}$ sont-ils orthogonaux ? Vérifie avec Pythagore.`,
        steps: [
          { tag: 'produit scalaire', text: R`$3 \cdot 1 + 1 \cdot 2 + 1 \cdot (-5) = 0$` },
          { tag: 'contrôle par les normes', text: R`$\vec{u} + \vec{v}\begin{pmatrix} 4 \\ 3 \\ -4 \end{pmatrix}$ : $\|\vec{u} + \vec{v}\|^2 = 41$, et $\|\vec{u}\|^2 + \|\vec{v}\|^2 = 11 + 30 = 41$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{u} \perp \vec{v}$ : les deux calculs le confirment` },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — Pythagore avec des vecteurs',
        blocks: [
          {
            kind: 'para',
            text: R`D'après le point [[#proprietes-produit-scalaire]], $\|\vec{u} + \vec{v}\|^2 = \|\vec{u}\|^2 + 2\,\vec{u} \cdot \vec{v} + \|\vec{v}\|^2$.`,
          },
          {
            kind: 'para',
            text: R`Donc $\|\vec{u} + \vec{v}\|^2 = \|\vec{u}\|^2 + \|\vec{v}\|^2$ exactement quand $\vec{u} \cdot \vec{v} = 0$, autrement dit quand $\vec{u} \perp \vec{v}$. La propriété et sa réciproque sont vraies en même temps : c'est le théorème de Pythagore.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'tous les vecteurs orthogonaux à un vecteur du plan',
        formula: R`Montre que $\vec{v}\begin{pmatrix} 2 \\ 5 \end{pmatrix}$ est orthogonal à $\vec{u}\begin{pmatrix} 5 \\ -2 \end{pmatrix}$. Puis trouve tous les vecteurs du plan orthogonaux à $\vec{u}$.`,
        steps: [
          { tag: 'test', text: R`$5 \cdot 2 + (-2) \cdot 5 = 0$ : orthogonaux` },
          { tag: 'cas général', text: R`$\begin{pmatrix} x \\ y \end{pmatrix} \perp \vec{u} \iff 5x - 2y$ $= 0$ $\iff y$ $= \dfrac{5}{2}x$, soit $\begin{pmatrix} x \\ y \end{pmatrix} = \dfrac{x}{2}\begin{pmatrix} 2 \\ 5 \end{pmatrix}$` },
        ],
        result: { tag: 'résultat', text: R`les vecteurs orthogonaux à $\vec{u}$ sont les $k\begin{pmatrix} 2 \\ 5 \end{pmatrix}$, $k$ réel : on échange les composantes et on change un signe` },
      },
      {
        kind: 'exemple',
        badge: 'orthogonaux avec un paramètre',
        formula: R`Pour quelles valeurs de $k$ les vecteurs $\vec{u}\begin{pmatrix} 3k+1 \\ 2 \\ k \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2k^2 \\ 2k+1 \\ 2 \end{pmatrix}$ sont-ils orthogonaux ?`,
        steps: [
          { tag: 'écrire la condition', text: R`$(3k+1) \cdot 2k^2 + 2(2k+1) + 2k$ $= 6k^3 + 2k^2 + 6k + 2$ $= 0$` },
          { tag: 'mettre en évidence', text: R`$2k^2(3k + 1) + 2(3k + 1)$ $= 2(3k + 1)(k^2 + 1)$ $= 0$` },
          { tag: 'produit nul', text: R`$k^2 + 1 > 0$ ne s'annule jamais, donc $3k + 1 = 0$` },
        ],
        result: { tag: 'résultat', text: R`$k = -\dfrac{1}{3}$` },
      },
      {
        kind: 'exemple',
        badge: 'un vecteur orthogonal à deux vecteurs',
        formula: R`Trouve $a$ et $b$ pour que $\vec{w}\begin{pmatrix} 1 \\ a \\ b \end{pmatrix}$ soit orthogonal à $\vec{u}\begin{pmatrix} 1 \\ 2 \\ -1 \end{pmatrix}$ et à $\vec{v}\begin{pmatrix} 2 \\ -1 \\ 3 \end{pmatrix}$.`,
        steps: [
          { tag: 'deux conditions', text: R`$1 + 2a - b = 0$ et $2 - a + 3b = 0$` },
          { tag: 'substituer', text: R`$b = 1 + 2a$, puis $2 - a + 3 + 6a = 0$, donc $a = -1$ et $b = -1$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{w}\begin{pmatrix} 1 \\ -1 \\ -1 \end{pmatrix}$. Contrôle : $1 - 2 + 1 = 0$ et $2 + 1 - 3 = 0$` },
      },
      {
        kind: 'exemple',
        badge: 'parallèles ou orthogonaux selon m',
        formula: R`On donne $A(1\,;2\,;-1)$, $B(-3\,;m\,;1)$, $C(2\,;-1\,;2)$ et $D(0\,;2\,;3)$. Pour quelle valeur de $m$ les vecteurs $\vec{AB}$ et $\vec{CD}$ sont-ils orthogonaux ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} -4 \\ m-2 \\ 2 \end{pmatrix}$ et $\vec{CD}\begin{pmatrix} -2 \\ 3 \\ 1 \end{pmatrix}$` },
          { tag: 'produit scalaire nul', text: R`$8 + 3(m - 2) + 2 = 0$, soit $3m + 4 = 0$` },
        ],
        result: { tag: 'résultat', text: R`$m = -\dfrac{4}{3}$. Au point [[#colinearite-alignement]], $m = 8$ rendait ces vecteurs colinéaires` },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — jamais colinéaires et orthogonaux à la fois',
        blocks: [
          {
            kind: 'para',
            text: R`Prends deux vecteurs non nuls colinéaires : $\vec{v} = k \cdot \vec{u}$, avec $k \neq 0$. Par associativité mixte, $\vec{u} \cdot \vec{v} = k(\vec{u} \cdot \vec{u}) = k\|\vec{u}\|^2$.`,
          },
          {
            kind: 'para',
            text: R`Or $k \neq 0$ et $\|\vec{u}\|^2 > 0$, car $\vec{u}$ n'est pas nul. Le produit scalaire n'est donc jamais nul : deux vecteurs non nuls colinéaires ne sont jamais orthogonaux.`,
          },
        ],
      },
      {
        kind: 'application',
        titre: 'Superposer deux clés sur un écran',
        text: R`Un logiciel de dessin place deux clés sur l'écran. Il donne les coordonnées de points en pixels, avec l'origine en bas à gauche. Le bout de la première clé va de $A(40\,;50)$ à $B(20\,;90)$. Celui de la seconde va de $C(150\,;60)$ à $D(190\,;80)$. Peut-on superposer les clés en tournant l'une d'un quart de tour ? $\vec{AB}\begin{pmatrix} -20 \\ 40 \end{pmatrix}$ et $\vec{CD}\begin{pmatrix} 40 \\ 20 \end{pmatrix}$ ont la même norme, $\sqrt{2\,000}$. Et $\vec{AB} \cdot \vec{CD} = -800 + 800 = 0$ : ils sont orthogonaux. Un quart de tour suivi d'un glissement superpose donc les deux clés.`,
        domaines: ['Informatique', 'Dessin assisté'],
      },
      {
        kind: 'piege',
        label: 'Colinéarité ou orthogonalité ?',
        text: R`Pour la colinéarité, on cherche un même $k$ tel que $\vec{v} = k \cdot \vec{u}$. Pour l'orthogonalité, on calcule $x_u x_v + y_u y_v + z_u z_v$ et on vérifie qu'il vaut exactement $0$. Ce sont deux tests très différents. Un produit scalaire qui vaut $0{,}1$ n'est pas « presque nul » : les vecteurs ne sont pas orthogonaux.`,
      },
      {
        kind: 'entrainement',
        title: 'Vecteurs orthogonaux et paramètres',
        generatorId: '56gen148',
        description: ["Teste l'orthogonalité de deux vecteurs du plan ou de l'espace. Ou trouve la valeur d'un paramètre pour qu'ils soient orthogonaux (équation du premier ou du second degré)."],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 148. Vecteurs orthogonaux et paramètres »',
      },
    ],
  },
]

export const recapItemsProduitScalaire: string[] = [
  R`Travail d'une force — $W = F \cdot d \cdot \cos\theta$, en joules : moteur si $\theta < 90^\circ$, résistant si $\theta > 90^\circ$, nul si $\theta = 90^\circ$. Seule la composante efficace $F\cos\theta$ travaille.`,
  R`Produit scalaire — $\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$, un **nombre**. Par projection : $\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$, avec $E$ projection orthogonale de $C$ sur $(AB)$.`,
  R`Propriétés — symétrie, associativité mixte, distributivité, carré scalaire $\vec{u}^{\,2} = \|\vec{u}\|^2$, Cauchy-Schwarz $|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$.`,
  R`Dans un repère orthonormé — $\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v + z_u z_v$ ; $\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$ ; $\vec{u} \perp \vec{v} \iff \vec{u} \cdot \vec{v} = 0$.`,
]

export const formulaireGroupesProduitScalaire: FormulaireGroupe[] = [
  {
    title: 'Travail d\'une force',
    formulas: [
      { text: R`$W = \vec{F} \cdot \vec{d} = F \cdot d \cdot \cos\theta$`, condition: 'en joules ; F en newtons, d en mètres' },
      { text: R`$F\cos\theta$`, condition: 'composante efficace de la force' },
      { text: R`$W = m\,g\,h$`, condition: R`travail pour soulever une masse $m$ d'une hauteur $h$ ($g \approx 9{,}81$ N/kg)` },
    ],
  },
  {
    title: 'Produit scalaire',
    formulas: [
      { text: R`$\vec{u} \cdot \vec{v} = \|\vec{u}\| \cdot \|\vec{v}\| \cdot \cos\theta$`, condition: R`$\theta$ : angle entre $\vec{u}$ et $\vec{v}$` },
      { text: R`$\vec{AB} \cdot \vec{AC} = \vec{AB} \cdot \vec{AE}$`, condition: R`$E$ projection orthogonale de $C$ sur $(AB)$` },
      { text: R`$\vec{u} \cdot \vec{u} = \|\vec{u}\|^2$`, condition: 'carré scalaire' },
      { text: R`$\|\vec{u} \pm \vec{v}\|^2 = \|\vec{u}\|^2 \pm 2\,\vec{u} \cdot \vec{v} + \|\vec{v}\|^2$` },
      { text: R`$|\vec{u} \cdot \vec{v}| \leq \|\vec{u}\| \cdot \|\vec{v}\|$`, condition: 'inégalité de Cauchy-Schwarz' },
    ],
  },
  {
    title: 'Dans un repère orthonormé',
    formulas: [
      { text: R`$\vec{u} \cdot \vec{v} = x_u x_v + y_u y_v + z_u z_v$`, condition: R`dans le plan, sans $z_u z_v$` },
      { text: R`$\cos\theta = \dfrac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \cdot \|\vec{v}\|}$` },
      { text: R`$\vec{u} \perp \vec{v} \iff x_u x_v + y_u y_v + z_u z_v$ $= 0$`, condition: 'vecteurs orthogonaux' },
    ],
  },
]
