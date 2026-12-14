import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, aretesPave, pave, sommetsPave, milieu, entre, add, sub, mul, R3, axesRepere, paveCoordonnees, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie vectorielle du plan et de l'espace, partie B « Calculer avec les composantes » (points 5 à 8).
 * Manuel : exploration 4 p. 332, synthèse 3 p. 341, synthèse 2 (10.7 à 10.9) p. 340, 10.15 p. 344, exercices 3, 4, 9,
 * 10, 11, 20 a, 21, 22 p. 347–353 (reformulés). Base : 4e « Calcul vectoriel », points « composantes », « norme »,
 * « colinéarité », « vecteurs directeurs » et « décomposer un vecteur », passés à trois composantes ; nouveau : points
 * et vecteurs coplanaires. Cartes : 56gen132, 56gen133, 56gen139, 56gen140 (point 5),
 * 56gen138, 56gen142 (point 6), 56gen136 (point 7), 56gen137 (point 8).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Le vecteur AB de l'exemple, A(1 ; −1 ; 2) et B(2 ; 3 ; −1). */
const figAB = figure3D({
  segments: [
    ...axesRepere({ x: [-0.4, 2.8], y: [-1.6, 3.8], z: [-1.6, 2.8] }).segments,
    { de: R3(1, -1, 0), a: R3(1, -1, 2), ton: 'faint', pointille: true },
    { de: R3(2, 3, 0), a: R3(2, 3, -1), ton: 'faint', pointille: true },
    { de: R3(1, 0, 0), a: R3(1, -1, 0), ton: 'faint', pointille: true },
    { de: R3(2, 0, 0), a: R3(2, 3, 0), ton: 'faint', pointille: true },
    { de: R3(0, 3, 0), a: R3(2, 3, 0), ton: 'faint', pointille: true },
    { de: R3(1, -1, 2), a: R3(2, 3, -1), ton: 'accent', fleche: true },
  ],
  points: [
    ...axesRepere({ x: [-0.4, 2.8], y: [-1.6, 3.8], z: [-1.6, 2.8] }).points,
    { p: R3(1, -1, 2), nom: 'A', dx: -16, dy: -4 },
    { p: R3(2, 3, -1), nom: 'B', dx: 7, dy: 14 },
  ],
  etiquettes: axesRepere({ x: [-0.4, 2.8], y: [-1.6, 3.8], z: [-1.6, 2.8] }).etiquettes,
  caption: R`$A(1\,;-1\,;2)$ et $B(2\,;3\,;-1)$ : pour aller de $A$ à $B$, on avance de $1$ selon $x$, de $4$ selon $y$, et on descend de $3$. $\vec{AB}$ a pour composantes $(1\,;4\,;-3)$`,
})

/** Pythagore deux fois : P(x ; y ; z), P′ sur le sol. */
const PX = 1.6
const PY = 3
const PZ = 2.2
const figPythagore = figure3D({
  segments: [
    ...axesRepere({ x: [0, 2.4], y: [0, 3.8], z: [0, 3], graduations: false }).segments,
    ...paveCoordonnees(PX, PY, PZ),
    { de: R3(0, 0, 0), a: R3(PX, PY, 0), ton: 'good' },
    { de: R3(PX, PY, 0), a: R3(PX, PY, PZ), ton: 'attn' },
    { de: R3(0, 0, 0), a: R3(PX, PY, PZ), ton: 'accent' },
  ],
  anglesDroits: [
    { sommet: R3(PX, 0, 0), u: sub(R3(0, 0, 0), R3(PX, 0, 0)), v: sub(R3(PX, PY, 0), R3(PX, 0, 0)), taille: 0.28 },
    { sommet: R3(PX, PY, 0), u: sub(R3(0, 0, 0), R3(PX, PY, 0)), v: [0, 0, 1], taille: 0.3, ton: 'attn' },
  ],
  points: [
    { p: R3(0, 0, 0), nom: 'O', dx: -16, dy: -4 },
    { p: R3(PX, PY, PZ), nom: 'P', ton: 'accent', dx: 7, dy: -6 },
    { p: R3(PX, PY, 0), nom: "P'", ton: 'good', dx: 7, dy: 14 },
  ],
  etiquettes: axesRepere({ x: [0, 2.4], y: [0, 3.8], z: [0, 3] }).etiquettes,
  caption: R`deux triangles rectangles : dans le sol, $|OP'|^2 = x^2 + y^2$ ; puis, debout, $|OP|^2 = |OP'|^2 + z^2$`,
})

/** Le centre de gravité G d'un triangle ABC, M′ milieu de [BC]. */
const TA: V3 = [0, 0, 0]
const TB: V3 = [4, 0.6, 0.4]
const TC: V3 = [1.4, 2.6, 1.8]
const TM = milieu(TB, TC)
const TG = entre(TA, TM, 2 / 3)
const figGravite = figure3D({
  segments: [
    { de: TA, a: TB }, { de: TB, a: TC }, { de: TC, a: TA },
    { de: TA, a: TM, ton: 'faint', pointille: true },
    { de: TB, a: milieu(TA, TC), ton: 'faint', pointille: true },
    { de: TA, a: TG, ton: 'accent', fleche: true },
  ],
  points: [
    { p: TA, nom: 'A', dx: -16, dy: 4 },
    { p: TB, nom: 'B', dx: 7, dy: 12 },
    { p: TC, nom: 'C', dx: 6, dy: -6 },
    { p: TM, nom: "M'", dx: 7, dy: 2 },
    { p: TG, nom: 'G', ton: 'accent', dx: -6, dy: -10 },
  ],
  caption: R`le centre de gravité $G$ est aux deux tiers de la médiane $[AM']$ en partant de $A$ : $\vec{AG} = \dfrac{2}{3}\vec{AM'}$`,
})

/** Plan (ABC) et le point D tel que AD = r·AB + s·AC. Le plan est un peu incliné vers l'arrière (pl), pour se lire
 * en vraie grandeur ou presque. */
const pl = (u: number, v: number): V3 => [u, 0.5 * v, 0.85 * v]
const PA: V3 = pl(0.6, 0.6)
const PB: V3 = pl(2.6, 0.9)
const PC: V3 = pl(1.3, 2.6)
const PP = add(PA, mul(1.5, sub(PB, PA)))
const PD = add(PP, mul(0.7, sub(PC, PA)))
const figCoplanaires = figure3D({
  plans: [{ pts: [pl(0, 0), pl(5, 0), pl(5, 3.6), pl(0, 3.6)] }],
  segments: [
    { de: PA, a: PB, ton: 'good', fleche: true },
    { de: PA, a: PC, ton: 'bad', fleche: true },
    { de: PB, a: PP, ton: 'good', pointille: true },
    { de: PP, a: PD, ton: 'bad', pointille: true, fleche: true },
    { de: PA, a: PD, ton: 'accent', fleche: true },
  ],
  points: [
    { p: PA, nom: 'A', dx: -16, dy: 4 },
    { p: PB, nom: 'B', dx: -2, dy: 16 },
    { p: PC, nom: 'C', dx: -16, dy: -4 },
    { p: PP, nom: 'P', dx: 4, dy: 16 },
    { p: PD, nom: 'D', ton: 'accent', dx: 7, dy: -6 },
  ],
  etiquettes: [{ p: pl(4.5, 3.1), texte: 'π', ton: 'plan', dx: -4, dy: 4 }],
  caption: R`$\vec{AD} = \vec{AP} + \vec{PD}$ avec $\vec{AP} = r\vec{AB}$ et $\vec{PD} = s\vec{AC}$ : ici $r = 1{,}5$ et $s = 0{,}7$. Le point $D$ reste dans le plan $\pi = (ABC)$`,
})

/** Cube d'arête 4 et le quadrilatère HIBJ (I milieu de [AE], J milieu de [CG]). */
const C4 = pave(4, 4, 4)
const I4 = milieu(C4.A, C4.E)
const J4 = milieu(C4.C, C4.G)
const figSection = figure3D({
  plans: [{ pts: [C4.H, I4, C4.B, J4] }],
  segments: [...aretesPave(C4), { de: C4.H, a: I4, ton: 'accent' }, { de: I4, a: C4.B, ton: 'accent' }, { de: C4.B, a: J4, ton: 'accent' }, { de: J4, a: C4.H, ton: 'accent' }],
  points: [
    ...sommetsPave(C4),
    { p: I4, nom: 'I', ton: 'accent', dx: -14, dy: 4 },
    { p: J4, nom: 'J', ton: 'accent', dx: 7, dy: 4 },
  ],
  caption: R`le cube d'arête $4$ : $I$ milieu de $[AE]$, $J$ milieu de $[CG]$. Le quadrilatère $HIBJ$ est plan`,
})

/** Parallélépipède ABCDEFGH : F, D et le centre de gravité K du triangle EBG sont alignés. */
const PQ = pave(3, 2.2, 1.8)
const KG = mul(1 / 3, add(add(PQ.E, PQ.B), PQ.G))
const figAlignes = figure3D({
  plans: [{ pts: [PQ.E, PQ.B, PQ.G], style: 'planDashed' }],
  segments: [
    ...aretesPave(PQ),
    { de: PQ.E, a: PQ.B, ton: 'faint' }, { de: PQ.B, a: PQ.G, ton: 'faint' }, { de: PQ.G, a: PQ.E, ton: 'faint' },
    { de: PQ.D, a: PQ.F, ton: 'accent' },
  ],
  points: [...sommetsPave(PQ), { p: KG, nom: 'K', ton: 'accent', dx: -4, dy: -10 }],
  caption: R`$K$, centre de gravité du triangle $EBG$, est sur la diagonale $[DF]$, au tiers en partant de $F$`,
})

// ─────────────────────────────── points 5 à 8 ───────────────────────────────

export const sectionsComposantes: ChapterSection[] = [
  {
    id: 'composantes',
    number: 5,
    title: 'Les composantes d\'un vecteur dans un repère',
    kicker: 'arrivée moins départ, avec trois composantes',
    titreCourt: 'Les composantes',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`Dans un repère, $\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ », avec trois **composantes**. Celles de $\vec{OM}$ sont les coordonnées de $M$.`,
      R`On additionne et on multiplie par un réel composante par composante. Le milieu de $[AB]$ a pour coordonnées les moyennes de celles de $A$ et de $B$.`,
    ],
    enTroisPhrases: [
      R`Dans un repère de l'espace, trois nombres décrivent un vecteur : ses **composantes**.`,
      R`On les calcule par « arrivée moins départ » : $x_B - x_A$, $y_B - y_A$ et $z_B - z_A$.`,
      R`Somme, produit par un réel et milieu se calculent composante par composante.`,
    ],
    cartes: [
      { question: R`$A(1\,;-1\,;2)$ et $B(2\,;3\,;-1)$ : composantes de $\vec{AB}$ ?`, reponse: R`$\begin{pmatrix} 1 \\ 4 \\ -3 \end{pmatrix}$.` },
      { question: R`Coordonnées du milieu $M$ de $[AB]$ ?`, reponse: R`$\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$.` },
      { question: R`Coordonnées du centre de gravité $G$ du triangle $ABC$ ?`, reponse: R`Les moyennes des trois coordonnées : $x_G = \dfrac{x_A+x_B+x_C}{3}$, et de même pour $y_G$ et $z_G$.` },
      { question: R`Que valent les composantes de $\vec{OM}$ ?`, reponse: R`Les coordonnées de $M$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Une fois un repère choisi, plus besoin de dessin. Trois nombres décrivent un vecteur : ses **composantes**. La première dit de combien on avance selon $Ox$, la deuxième selon $Oy$, la troisième selon $Oz$.`,
      },
      {
        kind: 'definition',
        label: 'Composantes d\'un vecteur de l\'espace',
        items: [
          R`Les composantes du vecteur $\vec{OM}$ sont les coordonnées $(x_M\,;y_M\,;z_M)$ du point $M$.`,
          R`Pour $A(x_A\,;y_A\,;z_A)$ et $B(x_B\,;y_B\,;z_B)$, $\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ : « arrivée moins départ ».`,
          R`Deux vecteurs sont égaux exactement quand ils ont les mêmes trois composantes. Le vecteur nul a pour composantes $(0\,;0\,;0)$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'composantes de AB dans l\'espace',
        formula: R`$A(1\,;-1\,;2)$ et $B(2\,;3\,;-1)$. Calcule les composantes de $\vec{AB}$.`,
        steps: [{ tag: 'arrivée moins départ', text: R`$\begin{pmatrix} 2-1 \\ 3-(-1) \\ -1-2 \end{pmatrix}$` }],
        result: { tag: 'résultat', text: R`$\vec{AB}\begin{pmatrix} 1 \\ 4 \\ -3 \end{pmatrix}$` },
        illustration: figAB,
      },
      {
        kind: 'definition',
        label: 'Calculer avec les composantes',
        items: [
          R`**Somme** : $\vec{u} + \vec{v}$ a pour composantes $\begin{pmatrix} x_u+x_v \\ y_u+y_v \\ z_u+z_v \end{pmatrix}$.`,
          R`**Produit par un réel** : $k \cdot \vec{u}$ a pour composantes $\begin{pmatrix} k \cdot x_u \\ k \cdot y_u \\ k \cdot z_u \end{pmatrix}$.`,
          R`**Milieu** : le milieu $M$ de $[AB]$ a pour coordonnées $\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$.`,
        ],
      },
      {
        kind: 'application',
        titre: 'Suivre deux avions depuis la tour de contrôle',
        text: R`Un avion vient de décoller : il est à 1 km à l'est de la tour, à 4 km au nord, à 700 m d'altitude. Un second avion va atterrir : il est à 5 km à l'est, 6 km au nord, 4 200 m d'altitude. Prends un repère d'origine la tour : $Ox$ vers l'est, $Oy$ vers le nord, $Oz$ vers le haut, en km. Les positions deviennent des vecteurs : $\begin{pmatrix} 1 \\ 4 \\ 0{,}7 \end{pmatrix}$ et $\begin{pmatrix} 5 \\ 6 \\ 4{,}2 \end{pmatrix}$. La position du second avion vue du premier est leur différence : $\begin{pmatrix} 4 \\ 2 \\ 3{,}5 \end{pmatrix}$. C'est « arrivée moins départ ». Le radar fait ce calcul en permanence pour garder les avions assez loin l'un de l'autre.`,
        domaines: ['Aviation', 'Navigation'],
      },
      {
        kind: 'exemple',
        badge: 'une combinaison de vecteurs',
        formula: R`On donne $A(1\,;2\,;-1)$, $B(2\,;1\,;0)$, $C(3\,;2\,;-7)$ et $D(1\,;1\,;1)$. Soit $\vec{u} = \vec{AB}$ et $\vec{v} = \vec{CD}$. Calcule les composantes de $2\vec{u} - 3\vec{v}$.`,
        steps: [
          { tag: 'composantes', text: R`$\vec{u}\begin{pmatrix} 1 \\ -1 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} -2 \\ -1 \\ 8 \end{pmatrix}$` },
          { tag: 'composante par composante', text: R`$\begin{pmatrix} 2 \cdot 1 - 3 \cdot (-2) \\ 2 \cdot (-1) - 3 \cdot (-1) \\ 2 \cdot 1 - 3 \cdot 8 \end{pmatrix}$` },
        ],
        result: { tag: 'résultat', text: R`$2\vec{u} - 3\vec{v}\begin{pmatrix} 8 \\ 1 \\ -22 \end{pmatrix}$` },
      },
      {
        kind: 'exemple',
        badge: 'un point défini par une égalité vectorielle',
        formula: R`Avec les mêmes points, calcule les coordonnées du point $M$ tel que $\vec{BM} = \dfrac{1}{2}\vec{AC}$.`,
        steps: [
          { tag: 'composantes de AC', text: R`$\vec{AC}\begin{pmatrix} 2 \\ 0 \\ -6 \end{pmatrix}$, donc $\dfrac{1}{2}\vec{AC}\begin{pmatrix} 1 \\ 0 \\ -3 \end{pmatrix}$` },
          { tag: 'translater B', text: R`$x_M = 2 + 1$, $y_M = 1 + 0$, $z_M = 0 + (-3)$` },
        ],
        result: { tag: 'résultat', text: R`$M(3\,;1\,;-3)$` },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les coordonnées du milieu',
        blocks: [
          {
            kind: 'para',
            text: R`$M$ est le milieu de $[AB]$ exactement quand $\vec{AM} = \dfrac{1}{2}\vec{AB}$. Écris cette égalité pour la première composante : $x_M - x_A = \dfrac{1}{2}(x_B - x_A)$.`,
          },
          {
            kind: 'para',
            text: R`Isole $x_M$ : $x_M = x_A + \dfrac{1}{2}x_B - \dfrac{1}{2}x_A$ $= \dfrac{x_A + x_B}{2}$. Le même calcul sur la deuxième et la troisième composante donne $y_M$ et $z_M$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les coordonnées du centre de gravité',
        blocks: [
          {
            kind: 'para',
            text: R`Le **centre de gravité** $G$ du triangle $ABC$ est le point où se coupent ses trois médianes. Il est aux deux tiers de chaque médiane en partant du sommet. Avec $M'$ milieu de $[BC]$ : $\vec{AG} = \dfrac{2}{3}\vec{AM'}$.`,
          },
          { kind: 'illustration', illustration: figGravite },
          {
            kind: 'para',
            text: R`Pour la première composante : $x_G - x_A = \dfrac{2}{3}\left(\dfrac{x_B + x_C}{2} - x_A\right)$ $= \dfrac{x_B + x_C}{3} - \dfrac{2}{3}x_A$.`,
          },
          {
            kind: 'para',
            text: R`Donc $x_G = x_A - \dfrac{2}{3}x_A + \dfrac{x_B + x_C}{3}$ $= \dfrac{x_A + x_B + x_C}{3}$. De même pour $y_G$ et $z_G$ : les coordonnées de $G$ sont les moyennes des coordonnées des trois sommets.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'milieu, centre de gravité et quatrième sommet',
        formula: R`On donne $A(2\,;0\,;1)$, $B(-1\,;3\,;4)$ et $C(5\,;3\,;-2)$. Calcule le centre de gravité $G$ du triangle $ABC$, puis le point $D$ tel que $ABCD$ soit un parallélogramme.`,
        steps: [
          { tag: 'centre de gravité', text: R`$x_G = \dfrac{2 - 1 + 5}{3} = 2$, $y_G = \dfrac{0 + 3 + 3}{3} = 2$, $z_G = \dfrac{1 + 4 - 2}{3} = 1$` },
          { tag: 'parallélogramme', text: R`$ABCD$ parallélogramme $\iff \vec{AB}$ $= \vec{DC}$ $\iff D$ $= A + C - B$, composante par composante` },
          { tag: 'calculer', text: R`$x_D = 2 + 5 + 1 = 8$, $y_D = 0 + 3 - 3 = 0$, $z_D = 1 - 2 - 4 = -5$` },
        ],
        result: { tag: 'résultat', text: R`$G(2\,;2\,;1)$ et $D(8\,;0\,;-5)$. Contrôle : $\vec{AB}$ et $\vec{DC}$ valent tous deux $\begin{pmatrix} -3 \\ 3 \\ 3 \end{pmatrix}$` },
      },
      {
        kind: 'exemple',
        badge: 'le centre d\'un parallélépipède',
        formula: R`Dans le parallélépipède $OABCDEFG$ du point [[#repere-espace]], avec $A(2\,;0\,;0)$ et $G(0\,;4\,;3)$, calcule le milieu $K$ de la diagonale $[AG]$.`,
        steps: [{ tag: 'moyennes', text: R`$x_K = \dfrac{2 + 0}{2} = 1$, $y_K = \dfrac{0 + 4}{2} = 2$, $z_K = \dfrac{0 + 3}{2} = 1{,}5$` }],
        result: { tag: 'résultat', text: R`$K(1\,;2\,;1{,}5)$ : c'est aussi le milieu de $[OF]$, avec $F(2\,;4\,;3)$. Les diagonales du pavé se coupent en leur milieu` },
      },
      {
        kind: 'piege',
        label: 'Milieu ≠ différence de coordonnées',
        text: R`Les coordonnées du milieu sont des **moyennes**, jamais des différences. La différence « arrivée moins départ » donne les composantes de $\vec{AB}$, un tout autre objet.`,
      },
      {
        kind: 'entrainement',
        title: 'Point défini par une relation vectorielle',
        generatorId: '56gen132',
        description: ['Trouve un point défini par une relation vectorielle : translation, symétrique, ou AM = k·BC.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 132. Point défini par une relation vectorielle »',
      },
      {
        kind: 'entrainement',
        title: "Combinaison de vecteurs de l'espace",
        generatorId: '56gen133',
        description: ['Calcule les composantes de vecteurs donnés par des points, ou réduis une expression, puis calcule ses composantes.'],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 133. Combinaison de vecteurs de l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Milieu et centre de gravité',
        generatorId: '56gen139',
        description: ['Calcule un milieu, une extrémité, un centre de gravité ou le sommet qui manque.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 139. Milieu et centre de gravité »',
      },
      {
        kind: 'entrainement',
        title: 'Décomposer un vecteur dans un parallélépipède',
        generatorId: '56gen140',
        description: ['Dans un parallélépipède, écris un vecteur avec AB, AD et AE. Trouve les trois nombres.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 140. Décomposer un vecteur dans un parallélépipède »',
      },
    ],
  },

  {
    id: 'norme-distance',
    number: 6,
    title: 'Norme d\'un vecteur et distance entre deux points',
    kicker: '‖u‖ = √(x² + y² + z²) — Pythagore deux fois',
    titreCourt: 'Norme et distance',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`Dans un repère orthonormé de l'espace, $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$ : c'est Pythagore, deux fois.`,
      R`La distance entre $A$ et $B$ est la norme de $\vec{AB}$ : $|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$.`,
    ],
    enTroisPhrases: [
      R`La **norme** d'un vecteur est sa longueur.`,
      R`Dans l'espace, $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$ : on ajoute le carré de la troisième composante.`,
      R`La distance $|AB|$ est la norme de $\vec{AB}$ ; le repère doit être orthonormé.`,
    ],
    cartes: [
      { question: R`Norme de $\vec{u}\begin{pmatrix} 1 \\ 2 \\ 2 \end{pmatrix}$ ?`, reponse: R`$\sqrt{1 + 4 + 4} = 3$.` },
      { question: R`Distance de $O$ au point $F(2\,;4\,;3)$ ?`, reponse: R`$\sqrt{4 + 16 + 9} = \sqrt{29}$.` },
      { question: R`Pourquoi le repère doit-il être orthonormé ?`, reponse: R`La formule vient de Pythagore : il faut des axes perpendiculaires et la même unité sur les trois axes.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`En 4e, tu as calculé $\|\vec{u}\| = \sqrt{x_u^2 + y_u^2}$ dans le plan ([[4e/calcul-vectoriel#norme]]). Dans l'espace, il suffit d'ajouter le carré de la troisième composante.`,
      },
      {
        kind: 'definition',
        label: 'Norme et distance dans un repère orthonormé de l\'espace',
        items: [
          R`$\|\vec{u}\| = \sqrt{x_u^2 + y_u^2 + z_u^2}$.`,
          R`$|AB| = \|\vec{AB}\|$, donc $|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$. On prend ensuite la racine carrée.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — la norme, par Pythagore deux fois',
        blocks: [
          {
            kind: 'para',
            text: R`Dessine $\vec{u}$ à partir de l'origine : $\vec{u} = \vec{OP}$, avec $P(x\,;y\,;z)$. Soit $P'(x\,;y\,;0)$ le point du sol juste en dessous de $P$.`,
          },
          {
            kind: 'para',
            text: R`Dans le plan $xOy$, le triangle formé par $O$, le point $(x\,;0\,;0)$ et $P'$ est rectangle. Pythagore donne $|OP'|^2 = x^2 + y^2$.`,
          },
          {
            kind: 'para',
            text: R`La droite $(P'P)$ est parallèle à $Oz$, donc perpendiculaire au plan $xOy$. Elle est donc perpendiculaire à $(OP')$, une droite de ce plan. Le triangle $OP'P$ est rectangle en $P'$, avec $|P'P| = |z|$.`,
          },
          {
            kind: 'para',
            text: R`Pythagore, une deuxième fois : $|OP|^2 = |OP'|^2 + z^2$ $= x^2 + y^2 + z^2$. D'où $\|\vec{u}\| = \sqrt{x^2 + y^2 + z^2}$.`,
          },
          { kind: 'illustration', illustration: figPythagore },
        ],
      },
      {
        kind: 'exemple',
        badge: 'la diagonale d\'un parallélépipède',
        formula: R`Dans le parallélépipède $OABCDEFG$ du point [[#repere-espace]], calcule $|OE|$ et $|OF|$, avec $E(2\,;0\,;3)$ et $F(2\,;4\,;3)$.`,
        steps: [
          { tag: 'OE', text: R`$|OE| = \sqrt{2^2 + 0^2 + 3^2}$ $= \sqrt{13}$ $\approx 3{,}61$` },
          { tag: 'OF', text: R`$|OF| = \sqrt{2^2 + 4^2 + 3^2}$ $= \sqrt{29}$ $\approx 5{,}39$` },
        ],
        result: { tag: 'résultat', text: R`$|OE| = \sqrt{13}$ (diagonale d'une face) et $|OF| = \sqrt{29}$ (diagonale du pavé)` },
      },
      {
        kind: 'exemple',
        badge: 'la distance entre les deux avions',
        formula: R`Reprends les deux avions : $\begin{pmatrix} 1 \\ 4 \\ 0{,}7 \end{pmatrix}$ et $\begin{pmatrix} 5 \\ 6 \\ 4{,}2 \end{pmatrix}$, en km. Calcule la distance de chaque avion à la tour, puis la distance entre les deux avions.`,
        steps: [
          { tag: 'premier avion', text: R`$\sqrt{1 + 16 + 0{,}49} = \sqrt{17{,}49} \approx 4{,}18$ km` },
          { tag: 'second avion', text: R`$\sqrt{25 + 36 + 17{,}64}$ $= \sqrt{78{,}64} \approx 8{,}87$ km` },
          { tag: 'entre les deux', text: R`le vecteur qui les relie vaut $\begin{pmatrix} 4 \\ 2 \\ 3{,}5 \end{pmatrix}$, de norme $\sqrt{16 + 4 + 12{,}25} = \sqrt{32{,}25} \approx 5{,}68$ km` },
        ],
        result: { tag: 'résultat', text: R`environ $4{,}18$ km, $8{,}87$ km et $5{,}68$ km` },
      },
      {
        kind: 'exemple',
        badge: 'distance avec un paramètre',
        formula: R`$A(1\,;2\,;0)$ et $B(x\,;4\,;-1)$. Pour quelles valeurs de $x$ a-t-on $|AB| = 3$ ?`,
        steps: [
          { tag: 'élever au carré', text: R`$|AB|^2 = (x-1)^2 + 2^2 + (-1)^2 = 9$` },
          { tag: 'isoler le carré', text: R`$(x-1)^2 = 9 - 4 - 1 = 4$` },
          { tag: 'deux racines', text: R`$x - 1 = 2$ ou $x - 1 = -2$` },
        ],
        result: { tag: 'résultat', text: R`$x = 3$ ou $x = -1$ : deux points $B$ conviennent` },
      },
      {
        kind: 'exemple',
        badge: 'nature d\'un triangle de l\'espace',
        formula: R`$A(2\,;0\,;1)$, $B(3\,;2\,;3)$ et $C(4\,;1\,;-1)$. Quelle est la nature du triangle $ABC$ ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} 1 \\ 2 \\ 2 \end{pmatrix}$, $\vec{AC}\begin{pmatrix} 2 \\ 1 \\ -2 \end{pmatrix}$, $\vec{BC}\begin{pmatrix} 1 \\ -1 \\ -4 \end{pmatrix}$` },
          { tag: 'carrés des côtés', text: R`$|AB|^2 = 9$, $|AC|^2 = 9$, $|BC|^2 = 1 + 1 + 16 = 18$` },
          { tag: 'conclure', text: R`$|AB| = |AC| = 3$ : isocèle en $A$. Et $9 + 9 = 18$ : rectangle en $A$ (réciproque de Pythagore)` },
        ],
        result: { tag: 'résultat', text: R`$ABC$ est rectangle isocèle en $A$, avec $|BC| = \sqrt{18} = 3\sqrt{2}$` },
      },
      {
        kind: 'attention',
        label: 'Distance parcourue ou distance en ligne droite ?',
        text: R`Un drone vole 3 m vers l'est, puis 4 m vers le nord, puis monte de 12 m. Il a parcouru $3 + 4 + 12 = 19$ m. Mais il n'est qu'à $\sqrt{9 + 16 + 144} = 13$ m de son point de départ. On additionne d'abord les vecteurs, puis on calcule la norme.`,
      },
      {
        kind: 'application',
        titre: "Ton GPS calcule des distances dans l'espace",
        text: R`Un satellite GPS envoie sans cesse sa position $(x_S\,;y_S\,;z_S)$ et l'heure exacte de départ de son signal. Le récepteur de ton téléphone mesure la durée du trajet. Le signal va à la vitesse de la lumière : environ $300\,000$ km par seconde. Le récepteur en tire sa distance $d$ au satellite. Ses coordonnées inconnues $(x\,;y\,;z)$ vérifient donc $(x - x_S)^2 + (y - y_S)^2 + (z - z_S)^2 = d^2$. C'est la formule de ce point. Avec trois satellites, on a trois équations de ce type. Un quatrième satellite sert à corriger l'horloge du téléphone, bien moins précise que celles des satellites. Une erreur d'un millionième de seconde décale la position de $300$ m.`,
        domaines: ['Géolocalisation', 'Télécommunications'],
        image: {
          src: '/images/application/gps-satellite.jpg',
          alt: "Vue d'artiste d'un satellite GPS en orbite",
          caption: "Vue d'artiste d'un satellite GPS Block II-F en orbite. NASA, domaine public.",
        },
      },
      {
        kind: 'entrainement',
        title: "Norme et distance dans l'espace",
        generatorId: '56gen138',
        description: ["Calcule une distance ou une norme dans l'espace. Trouve la nature d'un triangle ou la valeur d'un paramètre."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 138. Norme et distance dans l'espace »",
      },
      {
        kind: 'entrainement',
        title: 'Avions et drone : vecteurs-positions',
        generatorId: '56gen142',
        description: ['Avions et drone : écris les positions, le vecteur entre deux appareils, puis leur distance.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 142. Avions et drone : vecteurs-positions »',
      },
    ],
  },

  {
    id: 'colinearite-alignement',
    number: 7,
    title: 'Vecteurs colinéaires et points alignés',
    kicker: 'v = k·u — un même k pour les trois composantes',
    titreCourt: 'Colinéaires et alignés',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`Deux vecteurs non nuls sont **colinéaires** quand il existe un réel $k \neq 0$ tel que $\vec{v} = k \cdot \vec{u}$. En composantes : le même $k$ pour les trois composantes.`,
      R`Trois points distincts $A$, $B$, $C$ sont alignés exactement quand $\vec{AC} = k \cdot \vec{AB}$ pour un réel $k$.`,
    ],
    enTroisPhrases: [
      R`Deux vecteurs **colinéaires** ont la même direction.`,
      R`On cherche $k$ tel que $\vec{v} = k \cdot \vec{u}$ : le même $k$ doit marcher pour les trois composantes.`,
      R`$A$, $B$ et $C$ sont alignés quand $\vec{AB}$ et $\vec{AC}$ sont colinéaires.`,
    ],
    cartes: [
      { question: R`$\vec{u}\begin{pmatrix} 1 \\ -3 \\ 1 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2 \\ -6 \\ 2 \end{pmatrix}$ sont-ils colinéaires ?`, reponse: R`Oui : $\vec{v} = 2\vec{u}$.` },
      { question: R`$\vec{u}\begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix}$ et $\vec{v}\begin{pmatrix} 2 \\ 4 \\ 5 \end{pmatrix}$ sont-ils colinéaires ?`, reponse: R`Non : $k = 2$ pour les deux premières composantes, mais $3 \cdot 2 \neq 5$.` },
      { question: R`Qu'est-ce qu'un vecteur directeur d'une droite $d$ ?`, reponse: R`Un vecteur $\vec{AB}$ défini par deux points distincts $A$ et $B$ de $d$.` },
      { question: R`Le vecteur nul est-il colinéaire à $\vec{u}$ ?`, reponse: R`Oui : par convention, il est colinéaire à tous les vecteurs.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Vecteurs colinéaires, points alignés',
        items: [
          R`Deux vecteurs non nuls $\vec{u}$ et $\vec{v}$ sont **colinéaires** s'il existe un réel $k \neq 0$ tel que $\vec{v} = k \cdot \vec{u}$. Le vecteur nul est colinéaire à tous les vecteurs.`,
          R`Trois points distincts $A$, $B$ et $C$ sont **alignés** exactement quand il existe un réel $k \neq 0$ tel que $\vec{AC} = k \cdot \vec{AB}$.`,
        ],
      },
      {
        kind: 'methode',
        label: 'Tester la colinéarité avec les composantes',
        items: [
          R`Choisis une composante non nulle de $\vec{u}$ et calcule le $k$ qui la transforme en la composante de $\vec{v}$.`,
          R`Vérifie que ce même $k$ marche pour les deux autres composantes. Un seul écart suffit : les vecteurs ne sont pas colinéaires.`,
          R`Une composante nulle dans $\vec{u}$ doit être nulle aussi dans $\vec{v}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'trois points alignés',
        formula: R`$A(1\,;2\,;3)$, $B(2\,;-1\,;4)$ et $C(3\,;-4\,;5)$. Ces points sont-ils alignés ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} 1 \\ -3 \\ 1 \end{pmatrix}$ et $\vec{AC}\begin{pmatrix} 2 \\ -6 \\ 2 \end{pmatrix}$` },
          { tag: 'chercher k', text: R`$2 = 2 \cdot 1$, $-6 = 2 \cdot (-3)$, $2 = 2 \cdot 1$ : le même $k = 2$ partout` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AC} = 2\vec{AB}$ : $A$, $B$ et $C$ sont alignés, et $B$ est le milieu de $[AC]$` },
      },
      {
        kind: 'exemple',
        badge: 'trois points non alignés',
        formula: R`$A(1\,;-2\,;0)$, $B(0\,;1\,;3)$ et $C(-1\,;2\,;1)$. Ces points sont-ils alignés ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} -1 \\ 3 \\ 3 \end{pmatrix}$ et $\vec{AC}\begin{pmatrix} -2 \\ 4 \\ 1 \end{pmatrix}$` },
          { tag: 'chercher k', text: R`la première composante donne $k = 2$, mais $2 \cdot 3 = 6 \neq 4$` },
        ],
        result: { tag: 'résultat', text: R`pas de $k$ commun : $A$, $B$ et $C$ ne sont pas alignés. Ils déterminent donc un plan` },
      },
      {
        kind: 'piege',
        label: 'Deux composantes ne suffisent pas',
        text: R`Dans l'espace, deux composantes proportionnelles ne prouvent rien. $\begin{pmatrix} 1 \\ 2 \\ 3 \end{pmatrix}$ et $\begin{pmatrix} 2 \\ 4 \\ 5 \end{pmatrix}$ ont les deux premières composantes dans le rapport $2$. Pourtant, ils ne sont pas colinéaires. Vérifie toujours les trois composantes.`,
      },
      {
        kind: 'exemple',
        badge: 'colinéarité avec un paramètre',
        formula: R`On donne $A(1\,;2\,;-1)$, $B(-3\,;m\,;1)$, $C(2\,;-1\,;2)$ et $D(0\,;2\,;3)$. Quelle valeur faut-il donner à $m$ pour que $\vec{AB}$ et $\vec{CD}$ soient colinéaires ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} -4 \\ m-2 \\ 2 \end{pmatrix}$ et $\vec{CD}\begin{pmatrix} -2 \\ 3 \\ 1 \end{pmatrix}$` },
          { tag: 'k sans paramètre', text: R`la première et la troisième composante donnent $k = 2$ : $\vec{AB} = 2\vec{CD}$` },
          { tag: 'deuxième composante', text: R`$m - 2 = 2 \cdot 3$` },
        ],
        result: { tag: 'résultat', text: R`$m = 8$ : alors $\vec{AB} = 2\vec{CD}$, et les droites $(AB)$ et $(CD)$ sont parallèles` },
      },
      { kind: 'subheading', text: 'Vecteur directeur d\'une droite de l\'espace' },
      {
        kind: 'para',
        text: R`Un **vecteur directeur** d'une droite $d$ est un vecteur $\vec{AB}$ défini par deux points distincts de $d$. Une droite en a une infinité, tous colinéaires entre eux. Deux droites sont parallèles exactement quand leurs vecteurs directeurs sont colinéaires.`,
      },
      {
        kind: 'para',
        text: R`La droite qui passe par $A$ et qui a $\vec{u}$ pour vecteur directeur contient exactement les points $M$ tels que $\vec{AM} = k \cdot \vec{u}$, pour un réel $k$. En 4e, tu as lu un vecteur directeur sur l'équation d'une droite du plan ([[4e/calcul-vectoriel#directeur]]). Dans l'espace, une droite n'a pas d'équation du type $y = mx + p$ : on la donne par un point et un vecteur directeur.`,
      },
      { kind: 'subheading', text: 'Démontrer sans repère dans l\'espace' },
      {
        kind: 'para',
        text: R`Dans un parallélépipède $ABCDEFGH$, prends trois arêtes qui partent de $A$ : $\vec{AB}$, $\vec{AD}$ et $\vec{AE}$. Tout autre vecteur de la figure s'écrit avec eux, grâce à la relation de Chasles. On compare ensuite les coefficients, comme en 4e avec deux vecteurs.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — une diagonale passe par un centre de gravité',
        blocks: [
          {
            kind: 'para',
            text: R`$ABCDEFGH$ est un parallélépipède. $K$ est le centre de gravité du triangle $EBG$. On veut montrer que $D$, $K$ et $F$ sont alignés.`,
          },
          { kind: 'illustration', illustration: figAlignes },
          {
            kind: 'para',
            text: R`Note $\vec{a} = \vec{AB}$, $\vec{d} = \vec{AD}$ et $\vec{e} = \vec{AE}$. Alors $\vec{AE} = \vec{e}$, $\vec{AB} = \vec{a}$ et $\vec{AG} = \vec{a} + \vec{d} + \vec{e}$. Le centre de gravité est la « moyenne » des sommets : $\vec{AK} = \dfrac{1}{3}(\vec{AE} + \vec{AB} + \vec{AG})$ $= \dfrac{1}{3}(2\vec{a} + \vec{d} + 2\vec{e})$.`,
          },
          {
            kind: 'para',
            text: R`D'un côté, $\vec{DF} = \vec{DA} + \vec{AF} = -\vec{d} + \vec{a} + \vec{e}$. De l'autre, $\vec{DK} = \vec{DA} + \vec{AK}$ $= -\vec{d} + \dfrac{1}{3}(2\vec{a} + \vec{d} + 2\vec{e})$ $= \dfrac{2}{3}(\vec{a} - \vec{d} + \vec{e})$.`,
          },
          {
            kind: 'para',
            text: R`Donc $\vec{DK} = \dfrac{2}{3}\vec{DF}$ : ces vecteurs sont colinéaires et ont le point $D$ en commun. $D$, $K$ et $F$ sont alignés.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — un quadrilatère gauche cache un parallélogramme',
        blocks: [
          {
            kind: 'para',
            text: R`$M$, $N$, $P$, $Q$ sont quatre points de l'espace, pas forcément dans un même plan. On place $A$ sur $[MN]$ avec $\vec{MA} = \dfrac{1}{5}\vec{MN}$, $B$ sur $[MQ]$ avec $\vec{MB} = \dfrac{1}{5}\vec{MQ}$. De même, $C$ sur $[PQ]$ avec $\vec{PC} = \dfrac{1}{5}\vec{PQ}$ et $D$ sur $[PN]$ avec $\vec{PD} = \dfrac{1}{5}\vec{PN}$.`,
          },
          {
            kind: 'para',
            text: R`$\vec{AB} = \vec{MB} - \vec{MA}$ $= \dfrac{1}{5}(\vec{MQ} - \vec{MN})$ $= \dfrac{1}{5}\vec{NQ}$. De même, $\vec{DC} = \vec{PC} - \vec{PD}$ $= \dfrac{1}{5}(\vec{PQ} - \vec{PN})$ $= \dfrac{1}{5}\vec{NQ}$.`,
          },
          {
            kind: 'para',
            text: R`Donc $\vec{AB} = \vec{DC}$ : $ABCD$ est un parallélogramme, même si $MNPQ$ n'est pas plan.`,
          },
        ],
      },
      {
        kind: 'entrainement',
        title: 'Vecteurs colinéaires, points alignés',
        generatorId: '56gen136',
        description: ['Dis si deux vecteurs sont colinéaires ou si trois points sont alignés. Trouve un paramètre ou un vecteur directeur.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 136. Vecteurs colinéaires, points alignés »',
      },
    ],
  },

  {
    id: 'coplanarite',
    number: 8,
    title: 'Points coplanaires et vecteurs coplanaires',
    kicker: 'AD = r·AB + s·AC — w = r·u + s·v',
    titreCourt: 'Coplanarité',
    partie: 'Calculer avec les composantes',
    essentiel: [
      R`$A$, $B$, $C$ non alignés et $D$ sont **coplanaires** exactement quand il existe deux réels $r$ et $s$ tels que $\vec{AD} = r\vec{AB} + s\vec{AC}$.`,
      R`Trois vecteurs sont **coplanaires** (ou **linéairement dépendants**) quand l'un s'écrit avec les deux autres : $\vec{w} = r\vec{u} + s\vec{v}$.`,
    ],
    enTroisPhrases: [
      R`Des points **coplanaires** sont dans un même plan.`,
      R`$D$ est dans le plan $(ABC)$ quand $\vec{AD} = r\vec{AB} + s\vec{AC}$ pour deux réels $r$ et $s$.`,
      R`Pour trouver $r$ et $s$, on résout un système avec deux composantes, puis on vérifie la troisième.`,
    ],
    cartes: [
      { question: R`Quand quatre points $A$, $B$, $C$ (non alignés) et $D$ sont-ils coplanaires ?`, reponse: R`Quand $\vec{AD} = r\vec{AB} + s\vec{AC}$ pour deux réels $r$ et $s$.` },
      { question: R`Que veut dire « trois vecteurs linéairement dépendants » ?`, reponse: R`L'un s'écrit avec les deux autres : ils sont coplanaires.` },
      { question: R`Que faut-il pour définir un repère de l'espace ?`, reponse: R`Une origine et trois vecteurs linéairement indépendants (non coplanaires), ou quatre points non coplanaires.` },
      { question: R`Comment trouver $r$ et $s$ dans $\vec{AD} = r\vec{AB} + s\vec{AC}$ ?`, reponse: R`Résoudre le système formé par deux composantes, puis vérifier la troisième.` },
    ],
    utilise: [
      { cible: '5e-6h/orthogonalite-espace#droites-orthogonales', poids: 'utile', rappel: R`Des points ou des droites sont coplanaires s'ils sont dans un même plan. Deux droites gauches ne sont dans aucun plan commun.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Trois directions, c\'est toute la place',
        text: R`Sur une feuille, deux directions suffisent pour aller partout : en avant et sur le côté. Dans l'espace, il en faut une troisième pour monter. Un vecteur qui s'écrit avec deux autres reste donc « à plat », dans leur plan. C'est l'idée des vecteurs coplanaires.`,
      },
      {
        kind: 'definition',
        label: 'Points coplanaires',
        items: [
          R`Soit $A$, $B$, $C$ trois points non alignés et $D$ un point. Les quatre points sont **coplanaires** exactement quand il existe deux réels $r$ et $s$ tels que $\vec{AD} = r\vec{AB} + s\vec{AC}$.`,
        ],
      },
      { kind: 'illustration', illustration: figCoplanaires },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — quatre points coplanaires',
        blocks: [
          {
            kind: 'para',
            text: R`**Premier sens.** Supposons $D$ dans le plan $(ABC)$. Dans ce plan, mène par $D$ la parallèle à $(AC)$. Elle coupe $(AB)$ en un point $P$, car $(AB)$ et $(AC)$ ne sont pas parallèles. Alors $\vec{AP} = r\vec{AB}$ et $\vec{PD} = s\vec{AC}$ pour deux réels $r$ et $s$. Chasles donne $\vec{AD} = \vec{AP} + \vec{PD} = r\vec{AB} + s\vec{AC}$.`,
          },
          {
            kind: 'para',
            text: R`**Second sens.** Supposons $\vec{AD} = r\vec{AB} + s\vec{AC}$. Place $P$ tel que $\vec{AP} = r\vec{AB}$ : $P$ est sur $(AB)$, donc dans le plan $(ABC)$. Alors $\vec{PD} = \vec{AD} - \vec{AP} = s\vec{AC}$. Donc $D$ est sur la parallèle à $(AC)$ menée par $P$.`,
          },
          {
            kind: 'para',
            text: R`Cette parallèle passe par un point du plan et elle est parallèle à une droite du plan. Elle est donc incluse dans le plan $(ABC)$, et $D$ aussi.`,
          },
        ],
      },
      {
        kind: 'definition',
        label: 'Vecteurs coplanaires',
        items: [
          R`Trois vecteurs non nuls $\vec{u}$, $\vec{v}$, $\vec{w}$ sont **coplanaires** quand on peut les dessiner dans un même plan à partir d'une même origine.`,
          R`Si $\vec{u}$ et $\vec{v}$ ne sont pas colinéaires : $\vec{u}$, $\vec{v}$, $\vec{w}$ sont coplanaires exactement quand $\vec{w} = r\vec{u} + s\vec{v}$ pour deux réels $r$ et $s$.`,
          R`On dit aussi que les trois vecteurs sont **linéairement dépendants**, ou parallèles à un même plan. Sinon, ils sont **linéairement indépendants**.`,
        ],
      },
      {
        kind: 'para',
        text: R`Une origine et trois vecteurs linéairement indépendants forment un repère de l'espace. Quatre points non coplanaires aussi : un point sert d'origine, les trois autres donnent les trois vecteurs. Le repère orthonormé du point [[#repere-espace]] en est un cas particulier.`,
      },
      {
        kind: 'exemple',
        badge: 'un point dans le plan (ABC) : trouver m',
        formula: R`On donne $A(1\,;-2\,;0)$, $B(0\,;1\,;3)$ et $C(-1\,;2\,;1)$, non alignés. Quelle valeur faut-il donner à $m$ pour que $D(2\,;-3\,;m)$ soit dans le plan $(ABC)$ ?`,
        steps: [
          { tag: 'composantes', text: R`$\vec{AB}\begin{pmatrix} -1 \\ 3 \\ 3 \end{pmatrix}$, $\vec{AC}\begin{pmatrix} -2 \\ 4 \\ 1 \end{pmatrix}$, $\vec{AD}\begin{pmatrix} 1 \\ -1 \\ m \end{pmatrix}$` },
          { tag: 'deux composantes sans m', text: R`$-r - 2s = 1$ et $3r + 4s = -1$` },
          { tag: 'résoudre', text: R`la première donne $r = -1 - 2s$. Puis $3(-1 - 2s) + 4s = -1$, donc $s = -1$ et $r = 1$` },
          { tag: 'troisième composante', text: R`$m = 3r + s = 3 - 1 = 2$` },
        ],
        result: { tag: 'résultat', text: R`$m = 2$ : alors $\vec{AD} = \vec{AB} - \vec{AC}$` },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — deux droites sécantes donnent quatre points coplanaires',
        blocks: [
          {
            kind: 'para',
            text: R`Les points $A$, $B$, $C$, $D$, $E$ de l'espace vérifient $\vec{AE} + 2\vec{BE} = \vec{0}$ et $\vec{CE} + 3\vec{DE} = \vec{0}$. Montrons que $A$, $B$, $C$ et $D$ sont coplanaires.`,
          },
          {
            kind: 'para',
            text: R`$\vec{AE} = -2\vec{BE} = 2\vec{EB}$ : $\vec{AE}$ et $\vec{EB}$ sont colinéaires, donc $E$ est sur la droite $(AB)$. De même, $\vec{CE} = 3\vec{ED}$ : $E$ est sur la droite $(CD)$.`,
          },
          {
            kind: 'para',
            text: R`Les droites $(AB)$ et $(CD)$ se coupent en $E$. Deux droites sécantes déterminent un plan, qui contient $A$, $B$, $C$ et $D$.`,
          },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — un losange dans un cube',
        blocks: [
          {
            kind: 'para',
            text: R`Un cube $ABCDEFGH$ d'arête $4$ est placé dans un repère : $A(0\,;0\,;0)$, $B(4\,;0\,;0)$, $D(0\,;4\,;0)$, $E(0\,;0\,;4)$. Alors $C(4\,;4\,;0)$, $G(4\,;4\,;4)$ et $H(0\,;4\,;4)$. $I$ est le milieu de $[AE]$, $J$ celui de $[CG]$ : $I(0\,;0\,;2)$ et $J(4\,;4\,;2)$.`,
          },
          { kind: 'illustration', illustration: figSection },
          {
            kind: 'para',
            text: R`$\vec{HI}\begin{pmatrix} 0 \\ -4 \\ -2 \end{pmatrix}$, $\vec{HJ}\begin{pmatrix} 4 \\ 0 \\ -2 \end{pmatrix}$ et $\vec{HB}\begin{pmatrix} 4 \\ -4 \\ -4 \end{pmatrix}$. On voit que $\vec{HB} = \vec{HI} + \vec{HJ}$ : $H$, $I$, $B$, $J$ sont coplanaires, et $HIBJ$ est un parallélogramme.`,
          },
          {
            kind: 'para',
            text: R`De plus, $|HI| = |HJ| = \sqrt{20}$ : c'est un losange. Ses diagonales mesurent $|HB| = \sqrt{48} = 4\sqrt{3}$ et $|IJ| = \sqrt{32} = 4\sqrt{2}$. Son aire vaut $\dfrac{4\sqrt{3} \cdot 4\sqrt{2}}{2} = 8\sqrt{6} \approx 19{,}6$.`,
          },
        ],
      },
      { kind: 'subheading', text: 'Décomposer un vecteur selon trois directions' },
      {
        kind: 'para',
        text: R`En 4e, tu as décomposé un vecteur du plan selon deux directions ([[4e/calcul-vectoriel#decompositionGeometrique]]). Dans l'espace, trois vecteurs linéairement indépendants $\vec{v}$, $\vec{w}$, $\vec{t}$ suffisent. Tout vecteur s'écrit alors $\vec{u} = a\vec{v} + b\vec{w} + c\vec{t}$, d'une seule façon.`,
      },
      {
        kind: 'exemple',
        badge: 'décomposer selon trois vecteurs',
        formula: R`Décompose $\vec{u}\begin{pmatrix} 5 \\ 1 \\ 3 \end{pmatrix}$ selon $\vec{v}\begin{pmatrix} 1 \\ 1 \\ 0 \end{pmatrix}$, $\vec{w}\begin{pmatrix} 1 \\ -1 \\ 0 \end{pmatrix}$ et $\vec{t}\begin{pmatrix} 0 \\ 0 \\ 1 \end{pmatrix}$.`,
        steps: [
          { tag: 'système', text: R`$a + b = 5$, $a - b = 1$ et $c = 3$` },
          { tag: 'résoudre', text: R`en additionnant les deux premières : $2a = 6$, donc $a = 3$ et $b = 2$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{u} = 3\vec{v} + 2\vec{w} + 3\vec{t}$` },
      },
      {
        kind: 'atelier',
        tag: 'coplanaires-widget',
        label: 'Manipule toi-même : trois vecteurs coplanaires ou non ?',
        caption:
          'Les vecteurs u et v partent de O et définissent un plan, dessiné en violet. Règle les composantes de w. ' +
          'Quand w est dans ce plan, l\'atelier donne r et s tels que w = r·u + s·v. Sinon, w « sort » du plan. ' +
          'Le bouton « Rendre coplanaire » ramène w dans le plan. Fais tourner la figure pour bien voir.',
      },
      {
        kind: 'application',
        titre: "Pourquoi un tabouret à trois pieds ne boite jamais",
        text: R`Les bouts des trois pieds d'un tabouret sont trois points. Trois points non alignés sont toujours dans un même plan. Le tabouret touche donc le sol par ses trois pieds, même si le sol est un peu bosselé. Une table a quatre pieds. Leurs bouts $A$, $B$, $C$ et $D$ doivent être coplanaires. Il faut donc deux réels $r$ et $s$ tels que $\vec{AD} = r\vec{AB} + s\vec{AC}$. Si un pied est un tout petit peu trop court, $D$ sort du plan $ABC$ : la table boite. Sur un sol inégal, même une table parfaite peut boiter. C'est pour cela que les photographes posent leur appareil sur un trépied.`,
        domaines: ['Mobilier', 'Photographie'],
      },
      {
        kind: 'entrainement',
        title: 'Points coplanaires, vecteurs coplanaires',
        generatorId: '56gen137',
        description: ['Dis si des points ou des vecteurs sont coplanaires. Cherche r et s avec deux composantes, puis vérifie la troisième.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 137. Points coplanaires, vecteurs coplanaires »',
      },
    ],
  },
]

export const recapItemsComposantes: string[] = [
  R`Composantes — $\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$ ; somme et produit par un réel composante par composante ; milieu et centre de gravité = moyennes des coordonnées.`,
  R`Norme — $\|\vec{u}\| = \sqrt{x_u^2+y_u^2+z_u^2}$ dans un repère orthonormé : Pythagore deux fois.`,
  R`Colinéaires — $\vec{v} = k\vec{u}$, le même $k$ pour les trois composantes. Coplanaires — $\vec{AD} = r\vec{AB} + s\vec{AC}$, ou $\vec{w} = r\vec{u} + s\vec{v}$ (vecteurs linéairement dépendants).`,
]

export const formulaireGroupesComposantes: FormulaireGroupe[] = [
  {
    title: 'Composantes, norme, distance',
    formulas: [
      { text: R`$\vec{AB}\begin{pmatrix} x_B-x_A \\ y_B-y_A \\ z_B-z_A \end{pmatrix}$`, condition: '« arrivée moins départ »' },
      { text: R`$\vec{u}+\vec{v} = \begin{pmatrix} x_u+x_v \\ y_u+y_v \\ z_u+z_v \end{pmatrix}$ et $k \cdot \vec{u} = \begin{pmatrix} k x_u \\ k y_u \\ k z_u \end{pmatrix}$` },
      { text: R`$M\left(\dfrac{x_A+x_B}{2}\,;\dfrac{y_A+y_B}{2}\,;\dfrac{z_A+z_B}{2}\right)$`, condition: R`milieu de $[AB]$` },
      { text: R`$x_G = \dfrac{x_A+x_B+x_C}{3}$, $y_G = \dfrac{y_A+y_B+y_C}{3}$, $z_G = \dfrac{z_A+z_B+z_C}{3}$`, condition: R`centre de gravité du triangle $ABC$` },
      { text: R`$\|\vec{u}\| = \sqrt{x_u^2+y_u^2+z_u^2}$`, condition: 'repère orthonormé' },
      { text: R`$|AB|^2 = (x_B-x_A)^2$ $+ (y_B-y_A)^2$ $+ (z_B-z_A)^2$`, condition: 'puis la racine carrée' },
    ],
  },
  {
    title: 'Colinéaires, coplanaires',
    formulas: [
      { text: R`$\vec{v} = k \cdot \vec{u}$`, condition: R`colinéaires : le même $k$ pour les trois composantes` },
      { text: R`$\vec{AC} = k \cdot \vec{AB}$`, condition: R`$A$, $B$, $C$ alignés` },
      { text: R`$\vec{AD} = r\vec{AB} + s\vec{AC}$`, condition: R`$A$, $B$, $C$ (non alignés) et $D$ coplanaires` },
      { text: R`$\vec{w} = r\vec{u} + s\vec{v}$`, condition: R`$\vec{u}$, $\vec{v}$, $\vec{w}$ coplanaires ($\vec{u}$, $\vec{v}$ non colinéaires)` },
    ],
  },
]
