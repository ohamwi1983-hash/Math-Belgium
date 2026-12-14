import type { IllustrationSpec } from '../../../types'
import {
  figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, entre, add, sub, mul, R3, axesRepere, planDansBoite, FACES_PAVE,
  type V3,
} from '../../5e-6h/geometrie-analytique-espace/figures'

/**
 * Figures 3D du chapitre 6e (4h) « Géométrie analytique de l'espace ». Moteur repris tel quel (aucun composant nouveau) :
 * `figure3D` de « Orthogonalité dans l'espace », le repère `R3` ⁄ `axesRepere` de « Géométrie vectorielle » et le découpage
 * `planDansBoite` de « Géométrie analytique de l'espace » (5e 6h) — perspective cavalière à 30°, axe Ox vers
 * l'observateur, Oy vers la droite, Oz vers le haut, cadrage automatique (étiquettes jamais rognées). Figures redessinées
 * d'après les situations du manuel 4h, jamais copiées. Étiquettes en lettres seules (la flèche « ⃗ » n'existe pas dans les
 * polices du site) : la légende KaTeX porte la notation vectorielle. Paramètres notés comme le manuel : r (et s pour un
 * plan), k pour une droite donnée par deux points. Cube ou pavé ABCDEFGH : E au-dessus de A, F de B, G de C, H de D ;
 * pavé OABCDEFG du repère : A sur Ox, C sur Oy, D sur Oz, E, F, G au-dessus de A, B, C.
 */

const R = String.raw

// ─────────────────────────────── point 1 : vecteurs directeurs ───────────────────────────────

/** Le plan π, une droite d de π, des vecteurs directeurs de d (u, w, t) et du plan (v, s). */
const pl = (s: number, t: number): V3 => [s, 0.55 * t, 0.7 * t]
const DU: V3 = sub(pl(1.3, 0.35), pl(0, 0))
export const figVecteursDirecteurs: IllustrationSpec = figure3D({
  plans: [{ pts: [pl(0, 0), pl(4.8, 0), pl(4.8, 3.2), pl(0, 3.2)] }],
  segments: [
    { de: pl(0.3, 1.1), a: pl(4.5, 2.23), ton: 'ink' },
    { de: pl(0.9, 1.6), a: add(pl(0.9, 1.6), DU), ton: 'good', fleche: true },
    { de: pl(2.6, 0.5), a: add(pl(2.6, 0.5), [0.9, 0.2, 0.35]), ton: 'accent', fleche: true },
    { de: [0.6, 0.2, 3.1], a: add([0.6, 0.2, 3.1], mul(1.1, DU)), ton: 'good', fleche: true },
    { de: [3.4, 0.9, 3.4], a: add([3.4, 0.9, 3.4], mul(-0.9, DU)), ton: 'good', fleche: true },
    { de: [2.4, -0.2, 2.6], a: add([2.4, -0.2, 2.6], [0.9, 0.2, 0.35]), ton: 'accent', fleche: true },
  ],
  etiquettes: [
    { p: pl(4.5, 2.23), texte: 'd', dx: 6, dy: 4 },
    { p: add(pl(0.9, 1.6), mul(0.5, DU)), texte: 'u', ton: 'good', dx: -4, dy: -8 },
    { p: add(pl(2.6, 0.5), [0.45, 0.1, 0.17]), texte: 'v', ton: 'accent', dx: 2, dy: 16 },
    { p: add([0.6, 0.2, 3.1], mul(0.55, DU)), texte: 'w', ton: 'good', dx: -4, dy: -8 },
    { p: add([3.4, 0.9, 3.4], mul(-0.45, DU)), texte: 't', ton: 'good', dx: -2, dy: -8 },
    { p: add([2.4, -0.2, 2.6], [0.45, 0.1, 0.17]), texte: 's', ton: 'accent', dx: 2, dy: -8 },
    { p: pl(4.8, 0), texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`$\vec{u}$, $\vec{w}$ et $\vec{t}$ sont parallèles à $d$ : ce sont des vecteurs directeurs de la droite $d$. Ils le sont aussi du plan $\pi$, comme $\vec{v}$ et $\vec{s}$, qui sont parallèles à $\pi$ sans l'être à $d$`,
})

/** Le plan z = 2 et la droite x = 1, y = 1 (exploration 1). */
const axE = axesRepere({ x: [0, 2.6], y: [0, 3], z: [0, 3.3], uns: true })
export const figEnsembles: IllustrationSpec = figure3D({
  plans: [{ pts: [R3(-0.6, -0.6, 2), R3(2.4, -0.6, 2), R3(2.4, 2.6, 2), R3(-0.6, 2.6, 2)] }],
  segments: [
    ...axE.segments,
    { de: R3(1, 1, -0.6), a: R3(1, 1, 3.2), ton: 'accent', cache: true },
    { de: R3(1, 0, 0), a: R3(1, 1, 0), ton: 'faint', pointille: true },
    { de: R3(0, 1, 0), a: R3(1, 1, 0), ton: 'faint', pointille: true },
  ],
  points: [
    { p: R3(0, 0, 0), nom: 'O', dx: -16, dy: -4 },
    { p: R3(1, 1, 2), ton: 'accent' },
    { p: R3(1, 1, 0), ton: 'accent' },
  ],
  etiquettes: [
    ...axE.etiquettes,
    { p: R3(1, 1, 3.2), texte: 'd', ton: 'accent', dx: 6, dy: 4 },
    { p: R3(2.4, 2.6, 2), texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`le plan $\pi \equiv z = 2$ est parallèle au plan $xOy$, deux unités plus haut. La droite $d \equiv \begin{cases} x = 1 \\ y = 1 \end{cases}$ est verticale : elle perce $\pi$ au point $(1\,;1\,;2)$`,
})

/** Pavé ABCDEFGH et diagonale [AG] : le milieu et le point aux deux tiers. */
const PV = pave(4, 2.4, 2)
export const figDiagonale: IllustrationSpec = figure3D({
  segments: [...aretesPave(PV), { de: PV.A, a: PV.G, ton: 'accent' }],
  points: [
    ...sommetsPave(PV),
    { p: entre(PV.A, PV.G, 0.5), nom: 'M', ton: 'good', dx: 6, dy: 14 },
    { p: entre(PV.A, PV.G, 2 / 3), nom: 'P', ton: 'accent', dx: 6, dy: 14 },
  ],
  caption: R`sur la diagonale $[AG]$ : le milieu $M$ vérifie $\vec{AM} = \dfrac{1}{2}\vec{AG}$ ; le point $P$ deux fois plus loin de $A$ que de $G$ vérifie $\vec{AP} = \dfrac{2}{3}\vec{AG}$`,
})

// ─────────────────────────────── point 2 : équations d'une droite ───────────────────────────────

/** Une droite d, un point A, un vecteur directeur u et le point P tel que AP = r·u (sans repère). */
const DA: V3 = [0.6, 0.4, 0.5]
const DV: V3 = [1.1, 0.9, 0.45]
export const figDroite: IllustrationSpec = figure3D({
  segments: [
    { de: entre(DA, add(DA, DV), -0.9), a: entre(DA, add(DA, DV), 3.6), ton: 'faint' },
    { de: DA, a: add(DA, mul(2.4, DV)), ton: 'accent', fleche: true },
    { de: add(DA, [0, 0, -1.1]), a: add(add(DA, [0, 0, -1.1]), DV), ton: 'good', fleche: true },
  ],
  points: [
    { p: DA, nom: 'A', dx: -6, dy: -10 },
    { p: add(DA, mul(2.4, DV)), nom: 'P', ton: 'accent', dx: 2, dy: -10 },
  ],
  etiquettes: [
    { p: add(DA, mul(3.6, DV)), texte: 'd', dx: 6, dy: 4 },
    { p: add(add(DA, [0, 0, -1.1]), mul(0.5, DV)), texte: 'u', ton: 'good', dx: 2, dy: 16 },
    { p: add(DA, mul(1.3, DV)), texte: 'ru', ton: 'accent', dx: -10, dy: -10 },
  ],
  caption: R`la droite $d$ est fixée par le point $A$ et la direction de $\vec{u}$. Chaque point $P$ de $d$ s'obtient en partant de $A$ et en avançant de $r\vec{u}$ : $\vec{AP} = r\vec{u}$`,
})

/** Le pavé de l'exploration : O origine, A(1 ; 0 ; 0), C(0 ; 2 ; 0), D(0 ; 0 ; 3) ; la droite AG. */
const Q = { O: R3(0, 0, 0), A: R3(1, 0, 0), B: R3(1, 2, 0), C: R3(0, 2, 0), D: R3(0, 0, 3), E: R3(1, 0, 3), F: R3(1, 2, 3), G: R3(0, 2, 3) }
const axQ = axesRepere({ x: [0, 1.8], y: [0, 3], z: [0, 3.8], graduations: false })
export const figRepereDiagonale: IllustrationSpec = figure3D({
  segments: [
    ...axQ.segments,
    { de: Q.A, a: Q.B }, { de: Q.B, a: Q.C, ton: 'faint', pointille: true }, { de: Q.A, a: Q.E }, { de: Q.B, a: Q.F },
    { de: Q.E, a: Q.F }, { de: Q.F, a: Q.G }, { de: Q.G, a: Q.D }, { de: Q.D, a: Q.E }, { de: Q.C, a: Q.G, ton: 'faint', pointille: true },
    { de: Q.A, a: Q.G, ton: 'accent', fleche: true },
  ],
  points: [
    { p: Q.O, nom: 'O', dx: -16, dy: -4 },
    { p: Q.A, nom: 'A', dx: 6, dy: 18 },
    { p: Q.B, nom: 'B', dx: 4, dy: 16 },
    { p: Q.C, nom: 'C', dx: 4, dy: 14 },
    { p: Q.D, nom: 'D', dx: -16, dy: -6 },
    { p: Q.E, nom: 'E', dx: -16, dy: -4 },
    { p: Q.F, nom: 'F', dx: 6, dy: 14 },
    { p: Q.G, nom: 'G', ton: 'accent', dx: 6, dy: -6 },
  ],
  etiquettes: axQ.etiquettes,
  caption: R`le repère est posé sur les arêtes du pavé : $O$ est l'origine, $A(1\,;0\,;0)$, $C(0\,;2\,;0)$ et $D(0\,;0\,;3)$. Alors $G(0\,;2\,;3)$ et $\vec{AG}$ a pour composantes $(-1\,;2\,;3)$`,
})

// ─────────────────────────────── point 3 : équations d'un plan ───────────────────────────────

const PA = pl(0.8, 0.7)
const PU: V3 = sub(pl(2, 0.7), PA)
const PW: V3 = sub(pl(0.8, 1.7), PA)
const PP = add(PA, add(mul(1.6, PU), mul(1.5, PW)))
export const figPlanVectoriel: IllustrationSpec = figure3D({
  plans: [{ pts: [pl(0, 0), pl(4.6, 0), pl(4.6, 3.4), pl(0, 3.4)] }],
  segments: [
    { de: PA, a: add(PA, PU), ton: 'good', fleche: true },
    { de: PA, a: add(PA, PW), ton: 'bad', fleche: true },
    { de: PA, a: add(PA, mul(1.6, PU)), ton: 'good', pointille: true },
    { de: add(PA, mul(1.6, PU)), a: PP, ton: 'bad', pointille: true },
    { de: PA, a: PP, ton: 'accent', fleche: true },
  ],
  points: [
    { p: PA, nom: 'A', dx: -16, dy: 6 },
    { p: PP, nom: 'P', ton: 'accent', dx: 7, dy: -4 },
  ],
  etiquettes: [
    { p: add(PA, mul(0.5, PU)), texte: 'u', ton: 'good', dx: -2, dy: 16 },
    { p: add(PA, mul(0.55, PW)), texte: 'v', ton: 'bad', dx: -16, dy: 2 },
    { p: add(PA, mul(1.6, PU)), texte: 'ru', ton: 'good', dx: 2, dy: 16 },
    { p: pl(4.3, 3.1), texte: 'π', ton: 'plan', dx: -6, dy: 4 },
  ],
  caption: R`le plan $\pi$ passe par $A$ et a pour vecteurs directeurs $\vec{u}$ et $\vec{v}$. On atteint chaque point $P$ de $\pi$ en avançant de $r\vec{u}$ puis de $s\vec{v}$ : $\vec{AP} = r\vec{u} + s\vec{v}$`,
})

// ─────────────────────────────── point 4 : traces ───────────────────────────────

const axT = axesRepere({ x: [0, 4], y: [0, 3.2], z: [0, 5], uns: true })
export const figTraces: IllustrationSpec = figure3D({
  plans: [{ pts: [R3(3, 0, 0), R3(0, 2, 0), R3(0, 0, 4)] }],
  segments: [
    ...axT.segments,
    { de: R3(3, 0, 0), a: R3(0, 2, 0), ton: 'accent' },
    { de: R3(0, 2, 0), a: R3(0, 0, 4), ton: 'accent' },
    { de: R3(0, 0, 4), a: R3(3, 0, 0), ton: 'accent' },
  ],
  points: [
    { p: [0, 0, 0], nom: 'O', dx: -16, dy: -4 },
    { p: R3(3, 0, 0), nom: 'A', ton: 'accent', dx: -18, dy: 4 },
    { p: R3(0, 2, 0), nom: 'B', ton: 'accent', dx: 2, dy: 16 },
    { p: R3(0, 0, 4), nom: 'C', ton: 'accent', dx: -18, dy: 4 },
  ],
  etiquettes: axT.etiquettes,
  caption: R`le plan $4x + 6y + 3z - 12 = 0$ coupe les axes en $A(3\,;0\,;0)$, $B(0\,;2\,;0)$ et $C(0\,;0\,;4)$. Ses trois traces $[AB]$, $[BC]$ et $[CA]$ dessinent un triangle`,
})

const axT2 = axesRepere({ x: [0, 4], y: [0, 3.6], z: [0, 5], uns: true })
export const figTracesOy: IllustrationSpec = figure3D({
  plans: [{ pts: [R3(3, 0, 0), R3(3, 3, 0), R3(0, 3, 4), R3(0, 0, 4)] }],
  segments: [
    ...axT2.segments,
    { de: R3(3, 0, 0), a: R3(0, 0, 4), ton: 'accent' },
    { de: R3(3, 0, 0), a: R3(3, 3, 0), ton: 'accent' },
    { de: R3(0, 0, 4), a: R3(0, 3, 4), ton: 'accent' },
  ],
  points: [
    { p: [0, 0, 0], nom: 'O', dx: -16, dy: -4 },
    { p: R3(3, 0, 0), nom: 'A', ton: 'accent', dx: -18, dy: 4 },
    { p: R3(0, 0, 4), nom: 'C', ton: 'accent', dx: -18, dy: 4 },
  ],
  etiquettes: axT2.etiquettes,
  caption: R`le plan $4x + 3z - 12 = 0$ n'a pas de terme en $y$ : il est parallèle à l'axe $Oy$. Il coupe $Ox$ en $A(3\,;0\,;0)$ et $Oz$ en $C(0\,;0\,;4)$`,
})

// ─────────────────────────────── point 5 : vecteur normal ───────────────────────────────

const NA: V3 = [1.6, 1.2, 0]
const NP: V3 = [3.4, 0.6, 0]
export const figNormal: IllustrationSpec = figure3D({
  plans: [{ pts: [[0, 0, 0], [4.4, 0, 0], [4.4, 2.6, 0], [0, 2.6, 0]] }],
  segments: [
    { de: NA, a: [1.6, 1.2, 1.7], ton: 'good', fleche: true },
    { de: NA, a: NP, ton: 'accent', fleche: true },
  ],
  anglesDroits: [{ sommet: NA, u: [0, 0, 1], v: sub(NP, NA), taille: 0.28 }],
  points: [
    { p: NA, nom: 'A', dx: -16, dy: 12 },
    { p: NP, nom: 'P', ton: 'accent', dx: 6, dy: 14 },
  ],
  etiquettes: [
    { p: [1.6, 1.2, 1.7], texte: 'n', ton: 'good', dx: 8, dy: 4 },
    { p: [4.4, 2.6, 0], texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`le vecteur normal $\vec{n}$ est orthogonal à tous les vecteurs du plan $\pi$. Pour tout point $P$ de $\pi$, $\vec{AP}$ est orthogonal à $\vec{n}$`,
})

// ─────────────────────────────── point 6 : droites orthogonales ───────────────────────────────

const PO = pave(4, 2.4, 2)
const aretesOrtho = aretesPave(PO).filter((s) => {
  const memes = (a: V3, b: V3) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9)
  const est = (X: V3, Y: V3) => (memes(s.de, X) && memes(s.a, Y)) || (memes(s.de, Y) && memes(s.a, X))
  return ![[PO.A, PO.B], [PO.D, PO.H], [PO.C, PO.G], [PO.E, PO.H], [PO.F, PO.G], [PO.A, PO.D], [PO.B, PO.C], [PO.A, PO.E], [PO.B, PO.F]].some(([X, Y]) => est(X, Y))
})
export const figOrthogonales: IllustrationSpec = figure3D({
  segments: [
    ...aretesOrtho,
    { de: PO.A, a: PO.B, ton: 'bad' },
    { de: PO.D, a: PO.H, ton: 'good', pointille: true }, { de: PO.C, a: PO.G, ton: 'good' }, { de: PO.E, a: PO.H, ton: 'good' }, { de: PO.F, a: PO.G, ton: 'good' },
    { de: PO.A, a: PO.D, ton: 'accent', pointille: true }, { de: PO.B, a: PO.C, ton: 'accent' }, { de: PO.A, a: PO.E, ton: 'accent' }, { de: PO.B, a: PO.F, ton: 'accent' },
  ],
  points: sommetsPave(PO),
  caption: R`dans le pavé droit $ABCDEFGH$, l'arête $[AB]$ (en rouge). Les droites $AD$, $BC$, $AE$ et $BF$ (en orange) lui sont **perpendiculaires** : elles la coupent à angle droit. Les droites $DH$, $CG$, $EH$ et $FG$ (en vert) lui sont **orthogonales** sans la couper : ce sont des droites gauches`,
})

// ─────────────────────────────── point 8 : intersections ───────────────────────────────

export const figDeuxPlans: IllustrationSpec = figure3D({
  plans: [
    { pts: [[0, 0, 0], [4, 0, 0], [4, 2.6, 0], [0, 2.6, 0]], style: 'ground' },
    { pts: [[0.4, 1.3, -1.4], [3.6, 1.3, -1.4], [3.6, 1.3, 1.6], [0.4, 1.3, 1.6]] },
  ],
  segments: [{ de: [-0.6, 1.3, 0], a: [4.6, 1.3, 0], ton: 'accent', cache: true }],
  etiquettes: [
    { p: [4.6, 1.3, 0], texte: 'i', ton: 'accent', dx: 6, dy: 4 },
    { p: [3.6, 1.3, 1.6], texte: 'π', ton: 'plan', dx: 6, dy: 4 },
    { p: [4, 2.6, 0], texte: "π'", dx: 6, dy: 4 },
  ],
  caption: R`deux plans sécants $\pi$ et $\pi'$ ont une droite commune $i$. Les coordonnées des points de $i$ vérifient les deux équations à la fois`,
})

const IP: V3 = [2.2, 1.3, 0]
const ID: V3 = [0.5, 0.35, 1]
export const figPercee: IllustrationSpec = figure3D({
  plans: [{ pts: [[0, 0, 0], [4.4, 0, 0], [4.4, 2.6, 0], [0, 2.6, 0]] }],
  segments: [{ de: add(IP, mul(-1.4, ID)), a: add(IP, mul(1.9, ID)), ton: 'accent', cache: true }],
  points: [{ p: IP, nom: 'I', ton: 'accent', dx: 8, dy: 12 }],
  etiquettes: [
    { p: add(IP, mul(1.9, ID)), texte: 'd', ton: 'accent', dx: 6, dy: 4 },
    { p: [4.4, 2.6, 0], texte: 'π', ton: 'plan', dx: 6, dy: 4 },
  ],
  caption: R`la droite $d$ perce le plan $\pi$ en un seul point $I$ : le **point de percée**. Sous le plan, la droite est cachée (pointillés)`,
})

/** Toit à deux pans : α ≡ x + z = 5 (pan avant) et β ≡ −x + z = 1 (pan arrière) ; faîtage x = 2, z = 3, parallèle à Oy. */
export const figToit: IllustrationSpec = figure3D({
  plans: [
    { pts: [R3(4, 0, 1), R3(4, 5, 1), R3(2, 5, 3), R3(2, 0, 3)] },
    { pts: [R3(2, 0, 3), R3(2, 5, 3), R3(0, 5, 1), R3(0, 0, 1)], style: 'planDashed' },
  ],
  segments: [
    { de: R3(2, -0.9, 3), a: R3(2, 5.9, 3), ton: 'accent' },
    { de: R3(4, 0, 0), a: R3(4, 0, 1), ton: 'faint' }, { de: R3(4, 5, 0), a: R3(4, 5, 1), ton: 'faint' },
    { de: R3(0, 5, 0), a: R3(0, 5, 1), ton: 'faint' },
    { de: R3(4, 0, 0), a: R3(4, 5, 0), ton: 'faint' }, { de: R3(4, 5, 0), a: R3(0, 5, 0), ton: 'faint' },
  ],
  etiquettes: [
    { p: R3(2, 5.9, 3), texte: 'faîtage', ton: 'accent', dx: 6, dy: -6 },
    { p: R3(4, 5, 1), texte: 'α', ton: 'plan', dx: 6, dy: 12 },
    { p: R3(0, 5, 1), texte: 'β', dx: 8, dy: 0 },
  ],
  caption: R`les deux pans d'un toit : $\alpha \equiv x + z = 5$ et $\beta \equiv -x + z = 1$. Leur droite commune est le faîtage, à la hauteur $z = 3$`,
})

// ─────────────────────────────── points 9 et 11 : trois plans ───────────────────────────────

/** Rectangle de centre c, de côtés portés par e1 et e2 (demi-longueurs s et t). */
const rect = (c: V3, e1: V3, e2: V3, s: number, t: number): V3[] => [
  add(c, add(mul(-s, e1), mul(-t, e2))), add(c, add(mul(s, e1), mul(-t, e2))), add(c, add(mul(s, e1), mul(t, e2))), add(c, add(mul(-s, e1), mul(t, e2))),
]
const X: V3 = [1, 0, 0]
const Y: V3 = [0, 1, 0]
const Z: V3 = [0, 0, 1]
const c45 = Math.SQRT1_2
const L3 = 220

export const figTroisParallelesDistincts: IllustrationSpec = figure3D({
  largeur: L3,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1), style: 'ground' },
    { pts: rect([0, 0, 0.8], X, Y, 1.6, 1) },
    { pts: rect([0, 0, 1.6], X, Y, 1.6, 1), style: 'planDashed' },
  ],
  etiquettes: [
    { p: [1.6, 1, 0], texte: 'γ', dx: 4, dy: 4 },
    { p: [1.6, 1, 0.8], texte: 'β', ton: 'plan', dx: 4, dy: 4 },
    { p: [1.6, 1, 1.6], texte: 'α', dx: 4, dy: 4 },
  ],
  caption: R`trois plans parallèles distincts : aucun point commun`,
})

export const figDeuxConfondusUnParallele: IllustrationSpec = figure3D({
  largeur: L3,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1), style: 'ground' },
    { pts: rect([0, 0, 1], X, Y, 1.6, 1) },
  ],
  etiquettes: [
    { p: [1.6, 1, 0], texte: 'γ', dx: 4, dy: 4 },
    { p: [1.6, 1, 1], texte: 'α = β', ton: 'plan', dx: 4, dy: 4 },
  ],
  caption: R`deux plans confondus et un plan parallèle distinct : aucun point commun`,
})

export const figTroisConfondus: IllustrationSpec = figure3D({
  largeur: L3,
  plans: [{ pts: rect([0, 0, 0], X, Y, 1.6, 1.2) }],
  etiquettes: [{ p: [1.6, 1.2, 0], texte: 'α = β = γ', ton: 'plan', dx: -70, dy: -6 }],
  caption: R`trois plans confondus : tous leurs points sont communs`,
})

export const figDeuxConfondusUnSecant: IllustrationSpec = figure3D({
  largeur: L3,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1.1), style: 'ground' },
    { pts: rect([0, 0, 0], X, [0, c45, c45], 1.6, 1.1) },
  ],
  segments: [{ de: [-1.6, 0, 0], a: [1.6, 0, 0], ton: 'accent' }],
  etiquettes: [
    { p: [1.6, 1.1, 0], texte: 'α = β', dx: 4, dy: 4 },
    { p: [1.6, 1.1 * c45, 1.1 * c45], texte: 'γ', ton: 'plan', dx: 4, dy: 4 },
  ],
  caption: R`deux plans confondus coupés par le troisième : une droite commune`,
})

export const figDeuxParallelesUnSecant: IllustrationSpec = figure3D({
  largeur: L3,
  plans: [
    { pts: rect([0, 0, 0], X, Y, 1.6, 1), style: 'ground' },
    { pts: rect([0, 0, 1], X, Y, 1.6, 1), style: 'planDashed' },
    { pts: rect([0, 0, 0.5], X, [0, c45, c45], 1.6, 1.1) },
  ],
  segments: [
    { de: [-1.6, -0.5, 0], a: [1.6, -0.5, 0], ton: 'accent' },
    { de: [-1.6, 0.5, 1], a: [1.6, 0.5, 1], ton: 'accent' },
  ],
  etiquettes: [
    { p: [1.6, 1, 0], texte: 'β', dx: 4, dy: 4 },
    { p: [-1.6, -1, 1], texte: 'α', dx: -18, dy: 6 },
    { p: [1.6, 1.1 * c45, 0.5 + 1.1 * c45], texte: 'γ', ton: 'plan', dx: 4, dy: 4 },
  ],
  caption: R`deux plans parallèles distincts coupés par le troisième suivant deux droites parallèles : aucun point commun`,
})

export const figPrisme: IllustrationSpec = figure3D({
  largeur: L3,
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
  caption: R`sécants deux à deux suivant trois droites parallèles : aucun point commun`,
})

export const figDroiteCommune: IllustrationSpec = figure3D({
  largeur: L3,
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
  caption: R`trois plans qui ont une droite commune, comme les pages d'un livre ouvert`,
})

export const figUnPoint: IllustrationSpec = figure3D({
  largeur: L3,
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
  caption: R`trois plans qui ont un seul point commun, comme le coin d'une boîte`,
})

// ─────────────────────────────── point 12 : problèmes ───────────────────────────────

/** Cube OABCDEFG d'arête 3 et sa section par le plan (PQR) ≡ 6x − 3y + 5z = 12 (exercice « section plane d'un cube »). */
const C3 = [R3(0, 0, 0), R3(3, 0, 0), R3(3, 3, 0), R3(0, 3, 0), R3(0, 0, 3), R3(3, 0, 3), R3(3, 3, 3), R3(0, 3, 3)]
const hexa = planDansBoite([6, -3, 5], 12, [0, 0, 0], [3, 3, 3])
export const figSectionCube: IllustrationSpec = figure3D({
  plans: [{ pts: hexa }],
  segments: [...aretesPolyedre(C3, FACES_PAVE), ...hexa.map((p, i) => ({ de: p, a: hexa[(i + 1) % hexa.length], ton: 'accent' as const }))],
  points: [
    { p: R3(0, 0, 0), nom: 'O', dx: 6, dy: -6 },
    { p: R3(3, 0, 0), nom: 'A', dx: -16, dy: 10 },
    { p: R3(3, 3, 0), nom: 'B', dx: 6, dy: 14 },
    { p: R3(0, 3, 0), nom: 'C', dx: 6, dy: 4 },
    { p: R3(0, 0, 3), nom: 'D', dx: -16, dy: -4 },
    { p: R3(3, 0, 3), nom: 'E', dx: -16, dy: 4 },
    { p: R3(3, 3, 3), nom: 'F', dx: 6, dy: 14 },
    { p: R3(0, 3, 3), nom: 'G', dx: 6, dy: -4 },
    { p: R3(3, 2, 0), nom: 'P', ton: 'accent', dx: -6, dy: 16 },
    { p: R3(1, 3, 3), nom: 'Q', ton: 'accent', dx: 4, dy: -6 },
    { p: R3(0, 1, 3), nom: 'R', ton: 'accent', dx: -4, dy: -8 },
  ],
  caption: R`le cube $OABCDEFG$ d'arête $3$ et le plan $(PQR) \equiv 6x - 3y + 5z = 12$. La section est un hexagone : ses sommets sont $P$, $Q$, $R$ et trois points calculés sur les arêtes $[OA]$, $[OD]$ et $[BF]$`,
})

/** Le tétraèdre régulier OABC inscrit dans un cube d'arête 3, et la droite (OH) perpendiculaire au plan (ABC). */
const TA = R3(3, 0, 3)
const TB = R3(3, 3, 0)
const TC = R3(0, 3, 3)
const TO = R3(0, 0, 0)
const TH = R3(2, 2, 2)
export const figTetra: IllustrationSpec = figure3D({
  plans: [{ pts: [TA, TB, TC] }],
  segments: [
    ...aretesPolyedre(C3, FACES_PAVE).map((s) => ({ ...s, ton: 'faint' as const })),
    { de: TO, a: TA, ton: 'accent', pointille: true }, { de: TO, a: TB, ton: 'accent', pointille: true }, { de: TO, a: TC, ton: 'accent', pointille: true },
    { de: TA, a: TB, ton: 'accent' }, { de: TB, a: TC, ton: 'accent' }, { de: TC, a: TA, ton: 'accent' },
    { de: TO, a: TH, ton: 'good' },
  ],
  points: [
    { p: TO, nom: 'O', dx: 6, dy: 14 },
    { p: TA, nom: 'A', ton: 'accent', dx: -18, dy: 4 },
    { p: TB, nom: 'B', ton: 'accent', dx: 6, dy: 14 },
    { p: TC, nom: 'C', ton: 'accent', dx: 6, dy: -4 },
    { p: TH, nom: 'H', ton: 'good', dx: 6, dy: -4 },
  ],
  caption: R`$O$, $A(3\,;0\,;3)$, $B(3\,;3\,;0)$ et $C(0\,;3\,;3)$ sont quatre sommets d'un cube d'arête $3$ : le tétraèdre $OABC$ est régulier. La droite perpendiculaire au plan $(ABC)$ menée par $O$ le perce en $H(2\,;2\,;2)$`,
})
