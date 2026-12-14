import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, milieu, add, sub, R3, axesRepere, paveCoordonnees, type V3 } from './figures'

/**
 * 5e (6h) — Géométrie vectorielle du plan et de l'espace, partie A « Se repérer et additionner dans l'espace »
 * (points 1 à 4). Manuel du professeur, chapitre « Géométrie vectorielle du plan et de l'espace » : introduction
 * p. 328–329, explorations 1 à 3 p. 330–331, synthèses 1 et 2 (10.1 à 10.6) p. 338–340, exercices 1 et 2 p. 347
 * (reformulés). Base : le chapitre 4e « Calcul vectoriel » (définition, opposé, multiplication par un réel, somme,
 * Chasles), repris dans l'espace. Sommets d'un cube ou d'un pavé : ABCDEFGH comme en 4e (E au-dessus de A, F de B,
 * G de C, H de D). Cartes : 56gen131 (point 1), 56gen134 et 56gen141 (point 3), 56gen135 (point 4) — liste
 * provisoire, ajustée à la fusion avec les chantiers GÉNÉRATEURS.
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Repère de l'espace et point A(1 ; 2 ; 3) sur son parallélépipède de coordonnées. */
const figRepereA = figure3D({
  segments: [
    ...axesRepere({ x: [0, 2.4], y: [0, 3.2], z: [0, 3.8], uns: true }).segments,
    ...paveCoordonnees(1, 2, 3),
    { de: R3(0, 0, 0), a: R3(1, 2, 0), ton: 'accent', pointille: true },
    { de: R3(1, 2, 0), a: R3(1, 2, 3), ton: 'accent', pointille: true },
    { de: R3(0, 0, 3), a: R3(1, 2, 3), ton: 'good', pointille: true },
  ],
  points: [
    ...axesRepere({ x: [0, 2.4], y: [0, 3.2], z: [0, 3.8] }).points,
    { p: R3(1, 2, 3), nom: 'A', ton: 'accent', dx: 7, dy: -7 },
    { p: R3(1, 2, 0), nom: "A'", ton: 'accent', dx: 6, dy: 15 },
    { p: R3(0, 0, 3), nom: "A''", ton: 'good', dx: -26, dy: 4 },
  ],
  etiquettes: axesRepere({ x: [0, 2.4], y: [0, 3.2], z: [0, 3.8], uns: true }).etiquettes,
  caption: R`le point $A(1\,;2\,;3)$ : on place $A'(1\,;2\,;0)$ dans le plan $xOy$ et $A''(0\,;0\,;3)$ sur l'axe $Oz$. $A$ est le quatrième sommet du parallélogramme $A'OA''A$`,
})

/** Les trois plans de coordonnées. */
const figPlans = figure3D({
  plans: [
    { pts: [R3(0, 0, 0), R3(2.6, 0, 0), R3(2.6, 3, 0), R3(0, 3, 0)], style: 'ground' },
    { pts: [R3(0, 0, 0), R3(0, 3, 0), R3(0, 3, 2.6), R3(0, 0, 2.6)], style: 'plan' },
    { pts: [R3(0, 0, 0), R3(2.6, 0, 0), R3(2.6, 0, 2.6), R3(0, 0, 2.6)], style: 'planDashed' },
  ],
  segments: axesRepere({ x: [0, 3.2], y: [0, 3.8], z: [0, 3.4], graduations: false }).segments,
  points: axesRepere({ x: [0, 3.2], y: [0, 3.8], z: [0, 3.4] }).points,
  etiquettes: [
    ...axesRepere({ x: [0, 3.2], y: [0, 3.8], z: [0, 3.4] }).etiquettes,
    { p: R3(2.2, 2.6, 0), texte: 'xOy', dx: -6, dy: 2 },
    { p: R3(0, 2.4, 2.2), texte: 'yOz', ton: 'plan', dx: -10, dy: 0 },
    { p: R3(2.4, 0, 2.2), texte: 'zOx', ton: 'plan', dx: -30, dy: 4 },
  ],
  caption: R`les trois plans de coordonnées $xOy$ (le « sol »), $yOz$ et $zOx$ : ils sont perpendiculaires deux à deux`,
})

/** Les points A(1 ; 2 ; 3) et B(−1 ; 2 ; −2). */
const figDeuxPoints = figure3D({
  segments: [
    ...axesRepere({ x: [-1.8, 2.2], y: [0, 3], z: [-2.6, 3.6] }).segments,
    { de: R3(0, 0, 0), a: R3(1, 2, 0), ton: 'faint', pointille: true },
    { de: R3(1, 0, 0), a: R3(1, 2, 0), ton: 'faint', pointille: true },
    { de: R3(0, 2, 0), a: R3(1, 2, 0), ton: 'faint', pointille: true },
    { de: R3(1, 2, 0), a: R3(1, 2, 3), ton: 'accent', pointille: true },
    { de: R3(-1, 0, 0), a: R3(-1, 2, 0), ton: 'faint', pointille: true },
    { de: R3(0, 2, 0), a: R3(-1, 2, 0), ton: 'faint', pointille: true },
    { de: R3(-1, 2, 0), a: R3(-1, 2, -2), ton: 'good', pointille: true },
  ],
  points: [
    ...axesRepere({ x: [-1.8, 2.2], y: [0, 3], z: [-2.6, 3.6] }).points,
    { p: R3(1, 2, 3), nom: 'A', ton: 'accent', dx: 7, dy: -6 },
    { p: R3(1, 2, 0), nom: "A'", ton: 'accent', dx: 6, dy: 15 },
    { p: R3(-1, 2, -2), nom: 'B', ton: 'good', dx: 7, dy: 12 },
    { p: R3(-1, 2, 0), nom: "B'", ton: 'good', dx: 7, dy: -6 },
  ],
  etiquettes: axesRepere({ x: [-1.8, 2.2], y: [0, 3], z: [-2.6, 3.6] }).etiquettes,
  caption: R`$A(1\,;2\,;3)$ est au-dessus du plan $xOy$. $B(-1\,;2\,;-2)$ est en dessous, du côté des abscisses négatives`,
})

/** Le parallélépipède OABCDEFG placé dans le repère : OA = 2, OC = 4, OD = 3. */
const OP: Record<string, V3> = {
  O: R3(0, 0, 0), A: R3(2, 0, 0), B: R3(2, 4, 0), C: R3(0, 4, 0),
  D: R3(0, 0, 3), E: R3(2, 0, 3), F: R3(2, 4, 3), G: R3(0, 4, 3),
}
const figPaveRepere = figure3D({
  segments: [
    ...aretesPolyedre(['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => OP[c]), [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]),
    { de: R3(2, 0, 0), a: R3(3, 0, 0), ton: 'ink', fleche: true },
    { de: R3(0, 4, 0), a: R3(0, 5, 0), ton: 'ink', fleche: true },
    { de: R3(0, 0, 3), a: R3(0, 0, 4), ton: 'ink', fleche: true },
  ],
  points: [
    { p: OP.O, nom: 'O', dx: -16, dy: -4 },
    { p: OP.A, nom: 'A', dx: -16, dy: 6 },
    { p: OP.B, nom: 'B', dx: 6, dy: 16 },
    { p: OP.C, nom: 'C', dx: 7, dy: 14 },
    { p: OP.D, nom: 'D', dx: -16, dy: -6 },
    { p: OP.E, nom: 'E', dx: -17, dy: 2 },
    { p: OP.F, nom: 'F', dx: 8, dy: 14 },
    { p: OP.G, nom: 'G', dx: 7, dy: -7 },
  ],
  etiquettes: [
    { p: R3(3, 0, 0), texte: 'x', dx: -14, dy: 10 },
    { p: R3(0, 5, 0), texte: 'y', dx: 4, dy: 14 },
    { p: R3(0, 0, 4), texte: 'z', dx: 8, dy: 6 },
  ],
  caption: R`le parallélépipède rectangle $OABCDEFG$ : $|OA| = 2$, $|OC| = 4$, $|OD| = 3$. $D$ est au-dessus de $O$, $E$ de $A$, $F$ de $B$, $G$ de $C$`,
})

/** Cube : quatre représentants du même vecteur. */
const CU = pave(2, 2, 2)
const figEgaux = figure3D({
  segments: [
    ...aretesPave(CU),
    { de: CU.A, a: CU.B, ton: 'accent', fleche: true },
    { de: CU.D, a: CU.C, ton: 'accent', fleche: true },
    { de: CU.E, a: CU.F, ton: 'accent', fleche: true },
    { de: CU.H, a: CU.G, ton: 'accent', fleche: true },
  ],
  points: sommetsPave(CU),
  caption: R`dans un cube : $\vec{AB} = \vec{DC} = \vec{EF} = \vec{HG}$, quatre représentants du même vecteur`,
})

/** Chasles dans un parallélépipède : AB + BC + CG = AG. */
const PV = pave(3, 2, 1.6)
const figChaslesPave = figure3D({
  segments: [
    ...aretesPave(PV),
    { de: PV.A, a: PV.B, ton: 'good', fleche: true },
    { de: PV.B, a: PV.C, ton: 'attn', fleche: true },
    { de: PV.C, a: PV.G, ton: 'bad', fleche: true },
    { de: PV.A, a: PV.G, ton: 'accent', fleche: true },
  ],
  points: sommetsPave(PV),
  caption: R`$\vec{AB} + \vec{BC} + \vec{CG} = \vec{AG}$ : on part de $A$, on arrive en $G$. Le chemin en trois morceaux et la diagonale mènent au même point`,
})

/** Trois vecteurs non coplanaires de même origine et leur somme, diagonale du parallélépipède. */
const U: V3 = [2.4, 0, 0.3]
const Vv: V3 = [0.4, 1.8, 0]
const W: V3 = [0.3, 0.2, 1.7]
const O0: V3 = [0, 0, 0]
const s1 = add(U, Vv)
const s2 = add(s1, W)
const figTroisVecteurs = figure3D({
  segments: [
    ...aretesPolyedre([O0, U, s1, Vv, W, add(U, W), s2, add(Vv, W)], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]).map((s) => ({ ...s, ton: 'faint' as const })),
    { de: O0, a: U, ton: 'good', fleche: true },
    { de: O0, a: Vv, ton: 'ink', fleche: true },
    { de: O0, a: W, ton: 'bad', fleche: true },
    { de: O0, a: s1, ton: 'faint', pointille: true },
    { de: O0, a: s2, ton: 'accent', fleche: true },
  ],
  points: [{ p: O0, nom: 'O', dx: -16, dy: 6 }],
  etiquettes: [
    { p: [1.2, 0, 0.15], texte: 'u', ton: 'good', dx: -4, dy: 16 },
    { p: [0.2, 0.9, 0], texte: 'v', dx: -16, dy: 0 },
    { p: [0.15, 0.1, 0.85], texte: 'w', ton: 'bad', dx: -18, dy: 0 },
    { p: s2, texte: 'u + v + w', ton: 'accent', dx: 6, dy: -4 },
  ],
  caption: R`$\vec{u}$, $\vec{v}$ et $\vec{w}$ partent de $O$ et ne sont pas dans un même plan. Leur somme est la diagonale du parallélépipède construit sur eux`,
})

/** Cube : les points M, N, P définis par des égalités. */
const figPointsCube = figure3D({
  segments: [...aretesPave(CU)],
  points: [
    ...sommetsPave(CU),
    { p: milieu(CU.E, CU.H), nom: 'M', ton: 'accent', dx: -6, dy: -10 },
    { p: milieu(CU.F, CU.G), nom: 'P', ton: 'accent', dx: 8, dy: 2 },
    { p: milieu(CU.D, CU.H), nom: 'N', ton: 'accent', dx: -18, dy: 4 },
  ],
  caption: R`les points $M$, $N$ et $P$ de l'exemple : les milieux de $[EH]$, $[DH]$ et $[FG]$`,
})

/** Les vecteurs k·AB sur la droite (AB) : direction gardée. */
const figMultiples = figure3D({
  segments: [
    ...aretesPave(CU).map((s) => ({ ...s, ton: 'faint' as const })),
    { de: CU.A, a: CU.G, ton: 'faint', pointille: true },
    { de: CU.A, a: milieu(CU.A, CU.G), ton: 'accent', fleche: true },
    { de: CU.G, a: sub(CU.G, sub(milieu(CU.A, CU.G), CU.A)), ton: 'bad', fleche: true },
  ],
  points: [
    { p: CU.A, nom: 'A', dx: -16, dy: 14 },
    { p: CU.G, nom: 'G', dx: 7, dy: -7 },
    { p: milieu(CU.A, CU.G), nom: 'K', dx: -4, dy: -10 },
  ],
  caption: R`$K$ est le centre du cube : $\vec{AK} = \dfrac{1}{2}\vec{AG}$ et $\vec{GK} = -\dfrac{1}{2}\vec{AG}$. Les deux vecteurs sont sur la diagonale $(AG)$`,
})

// ─────────────────────────────── points 1 à 4 ───────────────────────────────

export const sectionsEspace: ChapterSection[] = [
  {
    id: 'repere-espace',
    number: 1,
    title: 'Se repérer dans l\'espace',
    kicker: 'trois axes perpendiculaires, trois coordonnées (x ; y ; z)',
    titreCourt: 'Repère de l\'espace',
    partie: 'L\'espace, comme le plan',
    essentiel: [
      R`Un **repère orthonormé de l'espace** a trois axes $Ox$, $Oy$, $Oz$ perpendiculaires deux à deux, de même origine $O$ et de même unité.`,
      R`Un point $P$ a trois coordonnées $(x_P\,;y_P\,;z_P)$ : son abscisse, son ordonnée et sa **cote**. On les lit sur le parallélépipède construit sur ses coordonnées.`,
    ],
    enTroisPhrases: [
      R`Dans l'espace, trois nombres repèrent un point.`,
      R`On les lit sur trois axes perpendiculaires $Ox$, $Oy$ et $Oz$ : abscisse, ordonnée et **cote**.`,
      R`Pour placer $A(x\,;y\,;z)$, place d'abord $A'(x\,;y\,;0)$ sur le sol, puis monte de $z$.`,
    ],
    cartes: [
      { question: R`Comment s'appelle la troisième coordonnée d'un point de l'espace ?`, reponse: R`La **cote** (sa « hauteur »).` },
      { question: R`Quelles sont les coordonnées d'un point de l'axe $Oz$ ?`, reponse: R`$(0\,;0\,;z)$ : abscisse et ordonnée nulles.` },
      { question: R`Un point est dans le plan $xOy$. Que vaut sa cote ?`, reponse: R`$0$.` },
      { question: R`Quels sont les trois plans de coordonnées ?`, reponse: R`$xOy$, $yOz$ et $zOx$, perpendiculaires deux à deux.` },
    ],
    utilise: [
      { cible: '5e-6h/orthogonalite-espace#droite-perpendiculaire-plan', poids: 'utile', rappel: R`Une droite est perpendiculaire à un plan quand elle est orthogonale à toutes les droites de ce plan. L'axe $Oz$ est perpendiculaire au plan $xOy$.` },
    ],
    blocks: [
      {
        kind: 'intuition',
        label: 'Une mouche dans la classe',
        text: R`Une mouche s'est posée quelque part dans la classe. Pour dire où, deux nombres ne suffisent pas. Elle est à 1 m du mur de gauche et à 1,2 m du mur du fond. Mais à quelle hauteur ? Il faut un troisième nombre : 0,8 m au-dessus du sol. Les deux murs et le sol se coupent en un seul point, le coin de la classe. Ce coin sert d'origine.`,
      },
      {
        kind: 'definition',
        label: 'Repère orthonormé de l\'espace',
        items: [
          R`Un **repère orthonormé de l'espace** est formé de trois axes gradués avec la même unité. Ils ont la même origine $O$ et ils sont perpendiculaires deux à deux.`,
          R`L'axe $Ox$ porte les **abscisses**, l'axe $Oy$ les **ordonnées** et l'axe $Oz$ les **cotes**.`,
          R`Deux axes déterminent un plan. On obtient les trois **plans de coordonnées** $xOy$, $yOz$ et $zOx$, perpendiculaires deux à deux.`,
        ],
      },
      { kind: 'illustration', illustration: figPlans },
      {
        kind: 'para',
        text: R`Sur le dessin, l'axe $Ox$ vient vers toi, en oblique. C'est une fuyante de la perspective cavalière, vue en 4e ([[4e/geometrie-dans-espace#cavaliere]]). Les longueurs y sont réduites de moitié : une unité sur $Ox$ paraît deux fois plus courte.`,
      },
      { kind: 'subheading', text: 'Les coordonnées d\'un point' },
      {
        kind: 'methode',
        label: 'Lire les coordonnées d\'un point P',
        items: [
          R`Projette $P$ sur le plan $xOy$, parallèlement à l'axe $Oz$ (on « descend » verticalement). Tu obtiens le point $P'$.`,
          R`Dans le plan $xOy$, lis l'abscisse $x_P$ et l'ordonnée $y_P$ de $P'$, comme en géométrie plane.`,
          R`La cote $z_P$ est la hauteur de $P$ au-dessus du plan $xOy$. Elle est négative si $P$ est en dessous.`,
          R`On écrit $P(x_P\,;y_P\,;z_P)$, toujours dans cet ordre : abscisse, ordonnée, cote.`,
        ],
      },
      {
        kind: 'para',
        text: R`Si les trois coordonnées sont non nulles, $P$ est un sommet d'un parallélépipède rectangle. Ce pavé a $O$ pour sommet opposé et ses arêtes sur les axes mesurent $|x_P|$, $|y_P|$ et $|z_P|$. On l'appelle le parallélépipède construit sur les coordonnées de $P$.`,
      },
      {
        kind: 'exemple',
        badge: 'représenter le point A(1 ; 2 ; 3)',
        formula: R`Représente le point $A(1\,;2\,;3)$ dans un repère orthonormé de l'espace.`,
        steps: [
          { tag: 'sur le sol', text: R`Place $A'(1\,;2\,;0)$ dans le plan $xOy$ : avance de $1$ sur $Ox$, puis de $2$ parallèlement à $Oy$.` },
          { tag: 'sur l\'axe Oz', text: R`Place $A''(0\,;0\,;3)$ sur l'axe des cotes.` },
          { tag: 'compléter', text: R`$A$ est le quatrième sommet du parallélogramme de sommets $A'$, $O$, $A''$ : monte de $3$ à partir de $A'$.` },
        ],
        result: { tag: 'résultat', text: R`$A$ est le sommet du pavé construit sur $1$, $2$ et $3$, opposé à $O$` },
        illustration: figRepereA,
      },
      {
        kind: 'attention',
        label: 'Un rectangle dessiné en parallélogramme',
        text: R`Dans la réalité, $A'OA''A$ est un rectangle : $(A'A)$ est verticale et $(OA')$ est horizontale. En perspective cavalière, ce rectangle se dessine comme un parallélogramme. Ne mesure donc pas les angles sur le dessin.`,
      },
      {
        kind: 'exemple',
        badge: 'un point au-dessus, un point en dessous',
        formula: R`Représente $A(1\,;2\,;3)$ et $B(-1\,;2\,;-2)$ dans le même repère.`,
        steps: [
          { tag: 'A', text: R`Comme dans l'exemple précédent : $A'(1\,;2\,;0)$, puis on monte de $3$.` },
          { tag: 'B', text: R`$B'(-1\,;2\,;0)$ est du côté des abscisses négatives, derrière le plan $yOz$. Puis on descend de $2$ : la cote est négative.` },
        ],
        result: { tag: 'résultat', text: R`$A$ et $B$ ont la même ordonnée $2$, mais pas la même abscisse ni la même cote` },
        illustration: figDeuxPoints,
      },
      {
        kind: 'astuce',
        label: 'Des points sur les axes et sur les plans',
        text: R`Un point du plan $xOy$ a une cote nulle : $(x\,;y\,;0)$. Un point du plan $yOz$ a une abscisse nulle, un point de $zOx$ une ordonnée nulle. Sur l'axe $Oz$, il reste seulement la cote : $(0\,;0\,;z)$.`,
      },
      {
        kind: 'exemple',
        badge: 'les sommets d\'un parallélépipède',
        formula: R`Le parallélépipède rectangle $OABCDEFG$ a $O$ pour sommet. $A$ est sur $Ox$, $C$ sur $Oy$ et $D$ sur $Oz$, avec $|OA| = 2$, $|OC| = 4$ et $|OD| = 3$. $E$, $F$ et $G$ sont au-dessus de $A$, $B$ et $C$. Donne les coordonnées des huit sommets.`,
        steps: [
          { tag: 'la base, sur le sol', text: R`$O(0\,;0\,;0)$, $A(2\,;0\,;0)$, $B(2\,;4\,;0)$, $C(0\,;4\,;0)$` },
          { tag: 'le dessus, à la cote 3', text: R`$D(0\,;0\,;3)$, $E(2\,;0\,;3)$, $F(2\,;4\,;3)$, $G(0\,;4\,;3)$` },
        ],
        result: { tag: 'résultat', text: R`chaque sommet du dessus a les mêmes abscisse et ordonnée que le sommet du dessous, avec une cote de $3$` },
        illustration: figPaveRepere,
      },
      {
        kind: 'atelier',
        tag: 'repere-espace-widget',
        label: 'Manipule toi-même : placer un point dans l\'espace',
        caption:
          'Choisis l\'abscisse, l\'ordonnée et la cote du point P avec les curseurs. Le point P′ se place sur le sol, puis P monte ou descend. ' +
          'Le parallélépipède construit sur les coordonnées apparaît. Fais tourner la figure au doigt, avec les flèches ou les boutons. ' +
          'La vue cavalière revient avec « C ». Essaie une coordonnée nulle : le pavé s\'aplatit.',
      },
      {
        kind: 'historique',
        titre: 'Trois coordonnées pour la position d\'un avion',
        text: R`Dans une tour de contrôle, les écrans suivent chaque avion. Pour un aiguilleur du ciel, la position d'un avion se donne par trois nombres : sa distance vers l'est, vers le nord, et son altitude. C'est exactement un repère de l'espace, dont l'origine est la tour. Au 19e siècle, les savants ont étendu le calcul sur les vecteurs du plan à l'espace. L'Irlandais William Rowan Hamilton l'a fait en 1843, l'Allemand Hermann Grassmann en 1844. Le physicien écossais James Clerk Maxwell a ensuite montré combien ces outils simplifient la physique.`,
      },
      {
        kind: 'entrainement',
        title: "Coordonnées d'un point de l'espace",
        generatorId: '56gen131',
        description: ["Lis les coordonnées d'un sommet sur la figure du repère. Calcule celles d'un milieu, puis une distance exacte."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 131. Coordonnées d'un point de l'espace »",
      },
    ],
  },

  {
    id: 'vecteurs-espace',
    number: 2,
    title: 'Les vecteurs de l\'espace',
    kicker: 'direction, sens, norme — égaux quand ABDC est un parallélogramme',
    titreCourt: 'Vecteurs de l\'espace',
    partie: 'L\'espace, comme le plan',
    essentiel: [
      R`Comme dans le plan, un vecteur de l'espace a une **direction**, un **sens** et une longueur, sa **norme** : $\|\vec{AB}\| = |AB|$.`,
      R`$\vec{AB} = \vec{CD}$ exactement quand $ABDC$ est un parallélogramme. Pour tout point $A$ et tout vecteur $\vec{u}$, il y a un seul point $B$ tel que $\vec{AB} = \vec{u}$.`,
    ],
    enTroisPhrases: [
      R`Un vecteur de l'espace se dessine comme une flèche, comme dans le plan.`,
      R`Il a une direction, un sens et une **norme** ; $\vec{AB} = \vec{CD}$ quand $ABDC$ est un parallélogramme.`,
      R`On peut dessiner un vecteur à partir de n'importe quel point.`,
    ],
    cartes: [
      { question: R`Que vaut la norme de $\vec{AB}$ ?`, reponse: R`La longueur du segment $[AB]$ : $\|\vec{AB}\| = |AB|$.` },
      { question: R`Dans le cube $ABCDEFGH$, cite trois vecteurs égaux à $\vec{AE}$.`, reponse: R`$\vec{BF}$, $\vec{CG}$ et $\vec{DH}$.` },
      { question: R`Si $\vec{AB} = \vec{CD}$, quel quadrilatère est un parallélogramme ?`, reponse: R`$ABDC$ (et non $ABCD$).` },
      { question: R`Deux vecteurs de même norme sont-ils égaux ?`, reponse: R`Pas forcément : il faut aussi la même direction et le même sens.` },
    ],
    blocks: [
      {
        kind: 'rappel',
        label: 'Ce que tu sais déjà (4e)',
        items: [
          R`Un vecteur $\vec{AB}$ va de son **origine** $A$ à son **extrémité** $B$. Il a une direction (la droite $(AB)$), un sens (de $A$ vers $B$) et une longueur ([[4e/calcul-vectoriel#definition]]).`,
          R`Le vecteur $\vec{AA}$ est le **vecteur nul** $\vec{0}$. L'opposé de $\vec{AB}$ est $-\vec{AB} = \vec{BA}$.`,
        ],
      },
      {
        kind: 'para',
        text: R`Dans l'espace, rien ne change. Un vecteur est toujours donné par deux points, ou par une direction, un sens et une longueur. Cette longueur est la **norme** du vecteur : $\|\vec{AB}\| = |AB|$. Elle est toujours positive ou nulle.`,
      },
      {
        kind: 'definition',
        label: 'Vecteurs égaux, vecteurs opposés',
        items: [
          R`Deux vecteurs non nuls sont **égaux** s'ils ont la même direction, le même sens et la même norme. $\vec{AB} = \vec{CD}$ exactement quand $ABDC$ est un parallélogramme. Si $A$, $B$, $C$ et $D$ sont alignés, ce parallélogramme est « aplati ».`,
          R`Deux vecteurs sont **opposés** s'ils ont la même direction, la même norme et des sens contraires.`,
        ],
      },
      { kind: 'illustration', illustration: figEgaux },
      {
        kind: 'intuition',
        label: 'Un parallélogramme, donc un plan',
        text: R`Deux vecteurs égaux $\vec{AB}$ et $\vec{CD}$ forment un parallélogramme $ABDC$. Or un parallélogramme est toujours dans un plan. Même dans l'espace, deux représentants d'un même vecteur sont donc toujours dans un même plan. C'est pour cela que tout ce que tu sais des vecteurs du plan reste vrai.`,
      },
      {
        kind: 'definition',
        label: 'Choisir l\'origine d\'un vecteur',
        items: [
          R`Pour tout point $A$ de l'espace et tout vecteur $\vec{u}$, il existe un seul point $B$ tel que $\vec{AB} = \vec{u}$. On dit que $B$ est l'image de $A$ par la translation de vecteur $\vec{u}$.`,
        ],
      },
      {
        kind: 'para',
        text: R`On peut donc dessiner un vecteur à partir de n'importe quel point. C'est ce qui permet d'additionner deux vecteurs, au point suivant.`,
      },
      {
        kind: 'exemple',
        badge: 'vecteurs égaux dans un cube',
        formula: R`$ABCDEFGH$ est un cube. Cite les vecteurs égaux à $\vec{AE}$, puis ceux qui sont opposés à $\vec{AB}$, en n'utilisant que des sommets.`,
        steps: [
          { tag: 'égaux à AE', text: R`$\vec{BF}$, $\vec{CG}$, $\vec{DH}$ : mêmes arêtes verticales, orientées vers le haut` },
          { tag: 'opposés à AB', text: R`$\vec{BA}$, $\vec{CD}$, $\vec{FE}$, $\vec{GH}$ : même direction, même longueur, sens contraire` },
        ],
        result: { tag: 'contrôle', text: R`$ABFE$ est un carré, donc un parallélogramme : $\vec{AE} = \vec{BF}$` },
      },
      {
        kind: 'piege',
        label: 'L\'ordre des lettres',
        text: R`Si $\vec{AB} = \vec{CD}$, le parallélogramme s'appelle $ABDC$. On le parcourt $A \to B \to D \to C$. Pour que $ABCD$ soit un parallélogramme, il faut $\vec{AB} = \vec{DC}$.`,
      },
      {
        kind: 'featureTable',
        headers: ['Relation', 'Norme', 'Direction', 'Sens'],
        rows: [
          ['Vecteurs égaux', 'la même', 'la même', 'le même'],
          ['Vecteurs opposés', 'la même', 'la même', 'contraire'],
          ['Même norme seulement', 'la même', 'pas forcément', 'sans objet'],
        ],
      },
      {
        kind: 'piege',
        label: 'Même longueur ne veut pas dire égaux',
        text: R`Dans un cube, $\vec{AB}$ et $\vec{AE}$ ont la même norme. Pourtant, ils n'ont pas la même direction. Ils ne sont donc ni égaux, ni opposés.`,
      },
    ],
  },

  {
    id: 'somme-chasles',
    number: 3,
    title: 'Additionner des vecteurs : la relation de Chasles',
    kicker: 'AB + BC = AC — bout à bout ou par le parallélogramme',
    titreCourt: 'Somme et Chasles',
    partie: 'L\'espace, comme le plan',
    essentiel: [
      R`**Relation de Chasles** : $\vec{AB} + \vec{BC} = \vec{AC}$, pour tous points $A$, $B$, $C$ de l'espace.`,
      R`$\vec{AD} = \vec{AB} + \vec{AC}$ exactement quand $ABDC$ est un parallélogramme. L'addition est commutative et associative ; $\vec{0}$ est neutre et $\vec{u} + (-\vec{u}) = \vec{0}$.`,
    ],
    enTroisPhrases: [
      R`Additionner deux vecteurs, c'est les mettre bout à bout.`,
      R`La **relation de Chasles** dit : $\vec{AB} + \vec{BC} = \vec{AC}$, même dans l'espace.`,
      R`Soustraire un vecteur, c'est ajouter son opposé : $\vec{AB} - \vec{AC} = \vec{CB}$.`,
    ],
    cartes: [
      { question: R`Que vaut $\vec{AB} + \vec{BC} + \vec{CD}$ ?`, reponse: R`$\vec{AD}$.` },
      { question: R`Dans le cube $ABCDEFGH$, que vaut $\vec{AB} + \vec{AD} + \vec{AE}$ ?`, reponse: R`$\vec{AG}$ : la diagonale du cube.` },
      { question: R`$\vec{AB} - \vec{AC}$ vaut-il $\vec{BC}$ ?`, reponse: R`Non : $\vec{AB} - \vec{AC} = \vec{CB}$.` },
      { question: R`Que dit l'associativité de l'addition ?`, reponse: R`$(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$ : on peut regrouper comme on veut.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Pour additionner $\vec{u}$ et $\vec{v}$, dessine $\vec{u} = \vec{AB}$, puis $\vec{v}$ à partir de $B$ : $\vec{v} = \vec{BC}$. C'est possible pour n'importe quel point, d'après le point [[#vecteurs-espace]]. La somme va du point de départ au point d'arrivée.`,
      },
      {
        kind: 'definition',
        label: 'Somme de deux vecteurs',
        items: [
          R`**Relation de Chasles** : pour tous points $A$, $B$ et $C$ de l'espace, $\vec{AB} + \vec{BC} = \vec{AC}$.`,
          R`**Méthode du parallélogramme** : $\vec{AD} = \vec{AB} + \vec{AC}$ exactement quand $ABDC$ est un parallélogramme.`,
        ],
      },
      {
        kind: 'para',
        text: R`Les trois points $A$, $B$, $C$ sont toujours dans un même plan. La somme de deux vecteurs se construit donc dans ce plan, exactement comme en 4e ([[4e/calcul-vectoriel#chasles]]).`,
      },
      { kind: 'illustration', illustration: figChaslesPave },
      {
        kind: 'definition',
        label: 'Propriétés de l\'addition',
        items: [
          R`La somme de deux vecteurs de l'espace est encore un vecteur de l'espace.`,
          R`**Associativité** : $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$.`,
          R`**Élément neutre** : $\vec{0} + \vec{v} = \vec{v} + \vec{0} = \vec{v}$.`,
          R`**Opposé** : pour tout $\vec{u}$, $\vec{u} + (-\vec{u}) = (-\vec{u}) + \vec{u} = \vec{0}$.`,
          R`**Commutativité** : $\vec{u} + \vec{v} = \vec{v} + \vec{u}$.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — l\'associativité, avec trois vecteurs de l\'espace',
        blocks: [
          {
            kind: 'para',
            text: R`Prends trois vecteurs $\vec{u}$, $\vec{v}$, $\vec{w}$, même s'ils ne sont pas dans un même plan. Dessine-les bout à bout : $\vec{u} = \vec{AB}$, $\vec{v} = \vec{BC}$ et $\vec{w} = \vec{CD}$.`,
          },
          {
            kind: 'para',
            text: R`D'un côté, $(\vec{u} + \vec{v}) + \vec{w} = (\vec{AB} + \vec{BC}) + \vec{CD}$ $= \vec{AC} + \vec{CD}$ $= \vec{AD}$, par Chasles deux fois.`,
          },
          {
            kind: 'para',
            text: R`De l'autre, $\vec{u} + (\vec{v} + \vec{w}) = \vec{AB} + (\vec{BC} + \vec{CD})$ $= \vec{AB} + \vec{BD}$ $= \vec{AD}$. Les deux sommes donnent le même vecteur $\vec{AD}$.`,
          },
          {
            kind: 'para',
            text: R`On peut donc écrire $\vec{u} + \vec{v} + \vec{w}$ sans parenthèses. Si les trois vecteurs partent d'un même point, leur somme est la diagonale du parallélépipède construit sur eux.`,
          },
          { kind: 'illustration', illustration: figTroisVecteurs },
        ],
      },
      {
        kind: 'methode',
        label: 'Réduire une somme de vecteurs',
        items: [
          R`**Télescoper** : dans une chaîne de vecteurs qui se suivent, on garde le premier point et le dernier.`,
          R`Un vecteur égal à un autre peut le remplacer : dans un cube, $\vec{DH}$ peut devenir $\vec{AE}$.`,
          R`Soustraire, c'est ajouter l'opposé : $\vec{AB} - \vec{AC} = \vec{AB} + \vec{CA} = \vec{CB}$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'la diagonale d\'un parallélépipède',
        formula: R`$ABCDEFGH$ est un parallélépipède rectangle. Réduis $\vec{AB} + \vec{DH} + \vec{EH}$.`,
        steps: [
          { tag: 'remplacer', text: R`$\vec{DH} = \vec{AE}$ et $\vec{EH} = \vec{AD}$` },
          { tag: 'regrouper', text: R`$\vec{AB} + \vec{AD} + \vec{AE} = \vec{AC} + \vec{AE}$, car $ABCD$ est un parallélogramme` },
          { tag: 'remplacer encore', text: R`$\vec{AE} = \vec{CG}$, donc $\vec{AC} + \vec{CG} = \vec{AG}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AB} + \vec{DH} + \vec{EH} = \vec{AG}$, la diagonale qui part de $A$` },
      },
      {
        kind: 'exemple',
        badge: 'quatre sommes dans un cube',
        formula: R`$ABCDEFGH$ est un cube. Écris chaque somme comme un seul vecteur nommé par deux sommets : $\vec{CD} + \vec{CG}$ ; $\vec{AE} + \vec{FG}$ ; $\vec{EF} + \vec{BF}$ ; $\vec{AC} + \vec{HD}$.`,
        steps: [
          { tag: 'même origine', text: R`$\vec{CD} + \vec{CG} = \vec{CH}$, car $CDHG$ est un carré (méthode du parallélogramme)` },
          { tag: 'remplacer FG', text: R`$\vec{AE} + \vec{FG} = \vec{AE} + \vec{EH} = \vec{AH}$` },
          { tag: 'remplacer EF', text: R`$\vec{EF} + \vec{BF} = \vec{AB} + \vec{BF} = \vec{AF}$` },
          { tag: 'remplacer HD', text: R`$\vec{AC} + \vec{HD} = \vec{EA} + \vec{AC} = \vec{EC}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{CH}$, $\vec{AH}$, $\vec{AF}$ et $\vec{EC}$` },
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — deux vecteurs parallèles dans un parallélépipède',
        blocks: [
          {
            kind: 'para',
            text: R`$ABCDEFGH$ est un parallélépipède rectangle. On veut montrer que $\vec{BA} + \vec{DB} + \vec{BF}$ et $\vec{FC}$ sont colinéaires.`,
          },
          {
            kind: 'para',
            text: R`Change l'ordre, puis télescope : $\vec{DB} + \vec{BA} = \vec{DA}$. Ensuite $\vec{BF} = \vec{AE}$, donc $\vec{DA} + \vec{AE} = \vec{DE}$.`,
          },
          {
            kind: 'para',
            text: R`D'autre part, $\vec{FC} = \vec{FB} + \vec{BC}$ $= \vec{EA} + \vec{AD}$ $= \vec{ED}$. Donc $\vec{BA} + \vec{DB} + \vec{BF} = \vec{DE} = -\vec{FC}$. Les deux vecteurs sont opposés, donc colinéaires : ils sont parallèles.`,
          },
        ],
      },
      {
        kind: 'atelier',
        tag: 'somme-vecteurs-espace-widget',
        label: 'Manipule toi-même : additionner des vecteurs dans l\'espace',
        caption:
          'Règle les composantes de u et de v avec les curseurs. Choisis « bout à bout » ou « parallélogramme » : la somme est la même. ' +
          'Passe à la différence u − v ou à k·u. Fais tourner la figure pour voir que tout se passe dans un plan. ' +
          'Les composantes de la somme se calculent une par une (point [[#composantes]]).',
      },
      {
        kind: 'historique',
        titre: "Pourquoi « relation de Chasles » ?",
        text: R`**Michel Chasles** (1793–1880) est un géomètre français. En 1846, la Sorbonne, à Paris, crée pour lui un cours de géométrie supérieure. Ses livres de géométrie ont fait connaître cette relation dans les pays francophones. C'est pourquoi elle porte son nom en France et en Belgique. Ailleurs, elle n'a pas de nom de personne. En anglais, on dit simplement qu'on additionne les vecteurs « bout à bout ». L'idée est celle d'un trajet. Aller de $A$ à $B$, puis de $B$ à $C$, revient à aller de $A$ à $C$.`,
      },
      {
        kind: 'application',
        titre: "Le vent pousse l'avion de côté",
        text: R`Un avion vole à $800$ km/h par rapport à l'air, vers le nord. Mais l'air lui-même bouge : un vent souffle vers l'est à $60$ km/h. En une heure, l'avion avance de $800$ km vers le nord dans l'air. Pendant ce temps, l'air l'emporte de $60$ km vers l'est. Son déplacement par rapport au sol est la somme des deux vecteurs, mis bout à bout : c'est la relation de Chasles. Pour arriver au bon endroit, le pilote vise donc un peu vers l'ouest. Les ordinateurs de bord font cette addition sans arrêt, avec trois composantes quand l'avion monte ou descend.`,
        domaines: ['Aviation', 'Navigation'],
      },
      {
        kind: 'entrainement',
        title: 'Somme de vecteurs dans un parallélépipède',
        generatorId: '56gen134',
        description: ['Sur un parallélépipède, écris une somme de vecteurs comme un seul vecteur. Touche ses deux sommets sur la figure.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 134. Somme de vecteurs dans un parallélépipède »',
      },
      {
        kind: 'entrainement',
        title: "Parallélogramme dans l'espace",
        generatorId: '56gen141',
        description: ["Trouve le quatrième sommet d'un parallélogramme avec AB = DC. Puis dis quelle est sa nature."],
        chantier: '5e-6h',
        whereLabel: "5e (6h) → « 141. Parallélogramme dans l'espace »",
      },
    ],
  },

  {
    id: 'produit-reel',
    number: 4,
    title: 'Multiplier un vecteur par un réel',
    kicker: 'même direction, norme |k|·‖u‖, sens selon le signe de k',
    titreCourt: 'Multiplier par un réel',
    partie: 'L\'espace, comme le plan',
    essentiel: [
      R`Pour $k \neq 0$, $k \cdot \vec{u}$ a la même direction que $\vec{u}$, le même sens si $k > 0$, le sens contraire si $k < 0$, et pour norme $|k| \cdot \|\vec{u}\|$. Et $0 \cdot \vec{u} = \vec{0}$.`,
      R`On calcule comme avec des nombres : $r \cdot (s \cdot \vec{v}) = (rs) \cdot \vec{v}$, $(r + s)\cdot\vec{v} = r\vec{v} + s\vec{v}$ et $r(\vec{u} + \vec{v}) = r\vec{u} + r\vec{v}$.`,
    ],
    enTroisPhrases: [
      R`Multiplier un vecteur par un nombre $k$ l'allonge ou le raccourcit.`,
      R`Sa direction ne change jamais ; si $k$ est négatif, son sens s'inverse.`,
      R`Sa norme est multipliée par $|k|$ : $\|k \cdot \vec{u}\| = |k| \cdot \|\vec{u}\|$.`,
    ],
    cartes: [
      { question: R`Quelle est la norme de $-3\vec{u}$ si $\|\vec{u}\| = 2$ ?`, reponse: R`$|-3| \cdot 2 = 6$.` },
      { question: R`Quand $r \cdot \vec{v}$ est-il le vecteur nul ?`, reponse: R`Quand $r = 0$ ou $\vec{v} = \vec{0}$.` },
      { question: R`Dans le cube $ABCDEFGH$, $\vec{AM} = \vec{AE} + \dfrac{1}{2}\vec{EH}$. Où est $M$ ?`, reponse: R`Au milieu de $[EH]$.` },
    ],
    blocks: [
      {
        kind: 'definition',
        label: 'Produit d\'un vecteur par un réel',
        items: [
          R`Soit $\vec{u}$ un vecteur et $r$ un réel non nul. Le vecteur $r \cdot \vec{u}$ a la même direction que $\vec{u}$. Il a le même sens si $r > 0$, le sens contraire si $r < 0$. Sa norme vaut $|r| \cdot \|\vec{u}\|$.`,
          R`Le produit d'un vecteur par $0$ est le vecteur nul : $0 \cdot \vec{u} = \vec{0}$.`,
        ],
      },
      { kind: 'illustration', illustration: figMultiples },
      {
        kind: 'definition',
        label: 'Propriétés de la multiplication par un réel',
        items: [
          R`**Associativité mixte** : $r \cdot (s \cdot \vec{v}) = (r \cdot s) \cdot \vec{v}$.`,
          R`**1 est neutre** : $1 \cdot \vec{v} = \vec{v}$.`,
          R`**Produit nul** : $r \cdot \vec{v} = \vec{0}$ exactement quand $r = 0$ ou $\vec{v} = \vec{0}$.`,
          R`**Distributivités** : $(r + s) \cdot \vec{v} = r \cdot \vec{v} + s \cdot \vec{v}$ et $r \cdot (\vec{u} + \vec{v}) = r \cdot \vec{u} + r \cdot \vec{v}$.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Calculer comme avec des lettres',
        text: R`Ces propriétés disent une chose simple. Avec des vecteurs et des nombres, tu calcules comme en algèbre. Tu peux développer, mettre en évidence, regrouper : $2\vec{u} + 3\vec{u} = 5\vec{u}$ et $2(\vec{u} - \vec{v}) = 2\vec{u} - 2\vec{v}$. La seule différence : on ne multiplie jamais deux vecteurs ensemble par ce produit-là.`,
      },
      {
        kind: 'exemple',
        badge: 'trois points définis dans un cube',
        formula: R`$ABCDEFGH$ est un cube. Place les points $M$, $P$ et $N$ tels que $\vec{AM} = \vec{CG} + \dfrac{1}{2}\vec{FG}$, $\vec{EP} = \dfrac{1}{2}\vec{AB} + \dfrac{1}{2}\vec{AC}$ et $\vec{AN} = \dfrac{1}{2}\vec{BF} + \vec{BC}$.`,
        steps: [
          { tag: 'M', text: R`$\vec{CG} = \vec{AE}$ et $\vec{FG} = \vec{EH}$, donc $\vec{AM} = \vec{AE} + \dfrac{1}{2}\vec{EH}$ : on monte en $E$, puis on va à mi-chemin vers $H$` },
          { tag: 'P', text: R`$\vec{AC} = \vec{AB} + \vec{AD}$, donc $\vec{EP} = \vec{AB} + \dfrac{1}{2}\vec{AD} = \vec{EF} + \dfrac{1}{2}\vec{FG}$` },
          { tag: 'N', text: R`$\vec{BF} = \vec{AE} = \vec{DH}$ et $\vec{BC} = \vec{AD}$, donc $\vec{AN} = \vec{AD} + \dfrac{1}{2}\vec{DH}$` },
        ],
        result: { tag: 'résultat', text: R`$M$ est le milieu de $[EH]$, $P$ celui de $[FG]$ et $N$ celui de $[DH]$` },
        illustration: figPointsCube,
      },
      {
        kind: 'exemple',
        badge: 'un point défini par une égalité',
        formula: R`Le point $M$ vérifie $2\vec{MA} + \vec{MB} = \vec{0}$. Exprime $\vec{AM}$ en fonction de $\vec{AB}$.`,
        steps: [
          { tag: 'insérer A dans MB', text: R`$2\vec{MA} + \vec{MA} + \vec{AB} = \vec{0}$, donc $3\vec{MA} + \vec{AB} = \vec{0}$` },
          { tag: 'retourner', text: R`$\vec{MA} = -\vec{AM}$, donc $-3\vec{AM} + \vec{AB} = \vec{0}$` },
        ],
        result: { tag: 'résultat', text: R`$\vec{AM} = \dfrac{1}{3}\vec{AB}$ : $M$ est sur $[AB]$, au tiers en partant de $A$. C'est vrai dans le plan comme dans l'espace` },
      },
      {
        kind: 'entrainement',
        title: 'Placer un point dans un cube',
        generatorId: '56gen135',
        description: ['Dans un cube, suis une relation vectorielle pas à pas. Touche le point atteint, puis le point M.'],
        chantier: '5e-6h',
        whereLabel: '5e (6h) → « 135. Placer un point dans un cube »',
      },
    ],
  },
]

export const recapItemsEspace: string[] = [
  R`Repère orthonormé de l'espace — trois axes perpendiculaires deux à deux, même origine $O$, même unité. Un point a trois coordonnées $(x\,;y\,;z)$ : abscisse, ordonnée, cote.`,
  R`Vecteurs de l'espace — direction, sens, norme $\|\vec{AB}\| = |AB|$. $\vec{AB} = \vec{CD} \iff ABDC$ est un parallélogramme. On peut dessiner un vecteur à partir de n'importe quel point.`,
  R`Somme — relation de Chasles $\vec{AB} + \vec{BC} = \vec{AC}$ ; l'addition est associative et commutative. Produit par un réel — $\|k \cdot \vec{u}\| = |k| \cdot \|\vec{u}\|$, direction inchangée.`,
]

export const formulaireGroupesEspace: FormulaireGroupe[] = [
  {
    title: 'Repère et vecteurs de l\'espace',
    formulas: [
      { text: R`$P(x_P\,;y_P\,;z_P)$`, condition: R`abscisse, ordonnée, cote` },
      { text: R`$\|\vec{AB}\| = |AB|$`, condition: 'norme d\'un vecteur' },
      { text: R`$\vec{AB} = \vec{CD}$`, condition: R`$ABDC$ est un parallélogramme` },
      { text: R`$\vec{AB} + \vec{BC} = \vec{AC}$`, condition: 'relation de Chasles' },
      { text: R`$\vec{AB} - \vec{AC} = \vec{CB}$` },
      { text: R`$\|k \cdot \vec{u}\| = |k| \cdot \|\vec{u}\|$` },
    ],
  },
]
