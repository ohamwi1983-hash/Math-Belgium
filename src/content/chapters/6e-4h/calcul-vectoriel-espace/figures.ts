import type { IllustrationSpec } from '../../../types'
import { figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, milieu, add, sub, mul, R3, axesRepere, paveCoordonnees, type V3 } from '../../5e-6h/geometrie-vectorielle/figures'

/**
 * Figures 3D du chapitre 6e (4h) « Calcul vectoriel dans l'espace ». Moteur repris tel quel (aucun composant nouveau) :
 * `figure3D` de « Orthogonalité dans l'espace » et le repère `R3` ⁄ `axesRepere` ⁄ `paveCoordonnees` de « Géométrie
 * vectorielle » (5e 6h) — perspective cavalière à 30°, axe Ox vers l'observateur, Oy vers la droite, Oz vers le haut,
 * cadrage automatique (étiquettes jamais rognées). Figures redessinées d'après les situations du manuel 4h, jamais
 * copiées. Étiquettes en lettres seules (la flèche combinante « ⃗ » n'existe pas dans les polices du site) : la légende
 * KaTeX porte la notation vectorielle. Conventions des solides : cube ou pavé ABCDEFGH comme en 4e (E au-dessus de A,
 * F de B, G de C, H de D) ; cube OABCDEFG du repère (A sur Ox, C sur Oy, D sur Oz ; E, F, G au-dessus de A, B, C).
 */

const R = String.raw

// ─────────────────────────────── point 1 : repère ───────────────────────────────

/** Les trois plans de coordonnées. */
export const figPlans: IllustrationSpec = figure3D({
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
  caption: R`les trois plans de coordonnées. Le plan horizontal $xOy$ est le « sol ». Le plan frontal $yOz$ est le mur du fond, le plan vertical $zOx$ le mur de gauche`,
})

/** Le point P(2 ; 3 ; 2) : P′ sur le sol, P″ sur l'axe Oz, parallélépipède construit sur ses coordonnées. */
const axP = { x: [0, 2.9] as [number, number], y: [0, 4] as [number, number], z: [0, 3] as [number, number] }
export const figLirePoint: IllustrationSpec = figure3D({
  segments: [
    ...axesRepere({ ...axP, uns: true }).segments,
    ...paveCoordonnees(2, 3, 2),
    { de: R3(2, 3, 0), a: R3(2, 0, 0), ton: 'good', pointille: true },
    { de: R3(2, 3, 0), a: R3(0, 3, 0), ton: 'good', pointille: true },
    { de: R3(2, 3, 2), a: R3(2, 3, 0), ton: 'accent', pointille: true },
    { de: R3(2, 3, 2), a: R3(0, 0, 2), ton: 'accent', pointille: true },
  ],
  points: [
    ...axesRepere(axP).points,
    { p: R3(2, 3, 2), nom: 'P', ton: 'accent', dx: 7, dy: -7 },
    { p: R3(2, 3, 0), nom: "P'", ton: 'good', dx: 6, dy: 15 },
    { p: R3(0, 0, 2), nom: "P''", ton: 'accent', dx: -28, dy: 4 },
  ],
  etiquettes: axesRepere({ ...axP, uns: true }).etiquettes,
  caption: R`lire les coordonnées de $P$ : on descend sur le sol en $P'$, on lit $x_P = 2$ et $y_P = 3$, puis la hauteur $z_P = 2$. Donc $P(2\,;3\,;2)$`,
})

/** Les points A(2 ; 3 ; 1) (au-dessus du sol) et B(−2 ; 1 ; −2) (en dessous, abscisse négative). */
const axAB = { x: [-2.8, 2.8] as [number, number], y: [0, 3.8] as [number, number], z: [-2.6, 2.4] as [number, number] }
export const figDeuxPoints: IllustrationSpec = figure3D({
  segments: [
    ...axesRepere(axAB).segments,
    { de: R3(2, 0, 0), a: R3(2, 3, 0), ton: 'faint', pointille: true },
    { de: R3(0, 3, 0), a: R3(2, 3, 0), ton: 'faint', pointille: true },
    { de: R3(2, 3, 0), a: R3(2, 3, 1), ton: 'accent', pointille: true },
    { de: R3(-2, 0, 0), a: R3(-2, 1, 0), ton: 'faint', pointille: true },
    { de: R3(0, 1, 0), a: R3(-2, 1, 0), ton: 'faint', pointille: true },
    { de: R3(-2, 1, 0), a: R3(-2, 1, -2), ton: 'good', pointille: true },
  ],
  points: [
    ...axesRepere(axAB).points,
    { p: R3(2, 3, 1), nom: 'A', ton: 'accent', dx: 7, dy: -6 },
    { p: R3(2, 3, 0), nom: "A'", ton: 'accent', dx: 7, dy: 14 },
    { p: R3(-2, 1, -2), nom: 'B', ton: 'good', dx: 7, dy: 12 },
    { p: R3(-2, 1, 0), nom: "B'", ton: 'good', dx: -26, dy: -4 },
  ],
  etiquettes: axesRepere(axAB).etiquettes,
  caption: R`$A(2\,;3\,;1)$ est au-dessus du sol. $B(-2\,;1\,;-2)$ est en dessous, derrière le plan $yOz$ (abscisse négative)`,
})

/** Le parallélépipède rectangle OABCDEFG placé dans le repère : |OA| = 2, |OC| = 4, |OD| = 3. */
const OP: Record<string, V3> = {
  O: R3(0, 0, 0), A: R3(2, 0, 0), B: R3(2, 4, 0), C: R3(0, 4, 0),
  D: R3(0, 0, 3), E: R3(2, 0, 3), F: R3(2, 4, 3), G: R3(0, 4, 3),
}
export const figPaveRepere: IllustrationSpec = figure3D({
  segments: [
    ...aretesPolyedre(['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => OP[c]), [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]),
    { de: OP.A, a: OP.G, ton: 'accent', pointille: true },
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
    { p: milieu(OP.A, OP.G), nom: 'M', ton: 'accent', dx: 6, dy: -6 },
  ],
  etiquettes: [
    { p: R3(3, 0, 0), texte: 'x', dx: -14, dy: 10 },
    { p: R3(0, 5, 0), texte: 'y', dx: 4, dy: 14 },
    { p: R3(0, 0, 4), texte: 'z', dx: 8, dy: 6 },
  ],
  caption: R`le parallélépipède rectangle $OABCDEFG$ : $|OA| = 2$, $|OC| = 4$, $|OD| = 3$. $M$ est le milieu de la diagonale $[AG]$`,
})

// ─────────────────────────────── point 2 : distance à l'origine ───────────────────────────────

/** Pythagore deux fois : A(x ; y ; z), A′ sur le sol, A″ sur l'axe Oz. */
const PX = 1.6
const PY = 3
const PZ = 2.2
export const figPythagore: IllustrationSpec = figure3D({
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
    { p: R3(PX, PY, PZ), nom: 'A', ton: 'accent', dx: 7, dy: -6 },
    { p: R3(PX, PY, 0), nom: "A'", ton: 'good', dx: 7, dy: 14 },
  ],
  etiquettes: axesRepere({ x: [0, 2.4], y: [0, 3.8], z: [0, 3] }).etiquettes,
  caption: R`deux triangles rectangles : sur le sol, $|OA'|^2 = x_A^2 + y_A^2$ ; puis, debout, $|OA|^2 = |OA'|^2 + z_A^2$`,
})

// ─────────────────────────────── point 3 : vecteurs ───────────────────────────────

/** Cube : quatre représentants du même vecteur. */
const CU = pave(2, 2, 2)
export const figEgaux: IllustrationSpec = figure3D({
  segments: [
    ...aretesPave(CU),
    { de: CU.A, a: CU.B, ton: 'accent', fleche: true },
    { de: CU.D, a: CU.C, ton: 'accent', fleche: true },
    { de: CU.E, a: CU.F, ton: 'accent', fleche: true },
    { de: CU.H, a: CU.G, ton: 'accent', fleche: true },
  ],
  points: sommetsPave(CU),
  caption: R`dans le cube $ABCDEFGH$ : $\vec{AB} = \vec{DC} = \vec{EF} = \vec{HG}$. Ce sont quatre représentants du même vecteur`,
})

/** Le cube ABCDEFGH des exemples (sommets seulement). */
export const figCube: IllustrationSpec = figure3D({
  segments: aretesPave(CU),
  points: sommetsPave(CU),
  caption: R`le cube $ABCDEFGH$ : $E$, $F$, $G$, $H$ sont au-dessus de $A$, $B$, $C$, $D$`,
})

/** Trois vecteurs non coplanaires de même origine et leur somme, diagonale du parallélépipède construit sur eux. */
const U: V3 = [2.4, 0, 0.3]
const Vv: V3 = [0.4, 1.8, 0]
const W: V3 = [0.3, 0.2, 1.7]
const O0: V3 = [0, 0, 0]
const s1 = add(U, Vv)
const s2 = add(s1, W)
export const figTroisVecteurs: IllustrationSpec = figure3D({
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

/** Parallélépipède rectangle ABCDEFGH : u = AB, v = AD, t = AE et u + v + t = AG. */
const PV = pave(3, 2, 1.6)
export const figParallelepipede: IllustrationSpec = figure3D({
  segments: [
    ...aretesPave(PV),
    { de: PV.A, a: PV.B, ton: 'good', fleche: true },
    { de: PV.A, a: PV.D, ton: 'attn', fleche: true },
    { de: PV.A, a: PV.E, ton: 'bad', fleche: true },
    { de: PV.A, a: PV.G, ton: 'accent', fleche: true },
  ],
  points: sommetsPave(PV),
  caption: R`$\vec{u} = \vec{AB}$, $\vec{v} = \vec{AD}$, $\vec{t} = \vec{AE}$ : on part de $A$, on suit les trois arêtes, on arrive en $G$. Donc $\vec{u} + \vec{v} + \vec{t} = \vec{AG}$`,
})

// ─────────────────────────────── point 4 : colinéaires, coplanaires ───────────────────────────────

/** Cube OABCDEFG (côté 2) : trois familles de vecteurs colinéaires. */
const OC: Record<string, V3> = {
  O: R3(0, 0, 0), A: R3(2, 0, 0), B: R3(2, 2, 0), C: R3(0, 2, 0),
  D: R3(0, 0, 2), E: R3(2, 0, 2), F: R3(2, 2, 2), G: R3(0, 2, 2),
}
const ptsOC = [
  { p: OC.O, nom: 'O', dx: -16, dy: -4 },
  { p: OC.A, nom: 'A', dx: -16, dy: 6 },
  { p: OC.B, nom: 'B', dx: 6, dy: 16 },
  { p: OC.C, nom: 'C', dx: 7, dy: 14 },
  { p: OC.D, nom: 'D', dx: -16, dy: -6 },
  { p: OC.E, nom: 'E', dx: -17, dy: 2 },
  { p: OC.F, nom: 'F', dx: 8, dy: 14 },
  { p: OC.G, nom: 'G', dx: 7, dy: -7 },
]
const aretesOC = aretesPolyedre(['O', 'A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => OC[c]), [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]])
export const figCubeOC: IllustrationSpec = figure3D({
  segments: [
    ...aretesOC,
    { de: OC.D, a: OC.E, ton: 'good', fleche: true },
    { de: OC.C, a: OC.B, ton: 'good', fleche: true },
    { de: OC.B, a: OC.G, ton: 'accent', fleche: true },
    { de: OC.A, a: OC.D, ton: 'accent', fleche: true },
  ],
  points: ptsOC,
  caption: R`dans le cube $OABCDEFG$ : $\vec{DE} = \vec{CB}$ (en vert) et $\vec{BG} = \vec{AD}$ (en orange). Deux vecteurs égaux sont colinéaires`,
})

/** Plan (ABC) et le point D tel que AD = r·AB + s·AC. */
const pl = (u: number, v: number): V3 => [u, 0.5 * v, 0.85 * v]
const PA: V3 = pl(0.6, 0.6)
const PB: V3 = pl(2.6, 0.9)
const PC: V3 = pl(1.3, 2.6)
const PP = add(PA, mul(1.5, sub(PB, PA)))
const PD = add(PP, mul(0.7, sub(PC, PA)))
export const figCoplanaires: IllustrationSpec = figure3D({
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
  caption: R`$\vec{AD} = \vec{AP} + \vec{PD}$, avec $\vec{AP} = r\vec{AB}$ et $\vec{PD} = s\vec{AC}$ : ici $r = 1{,}5$ et $s = 0{,}7$. Le point $D$ reste dans le plan $\pi$ qui passe par $A$, $B$ et $C$`,
})

/** Cube d'arête 4 et le quadrilatère HIBJ (I milieu de [AE], J milieu de [CG]). */
const C4 = pave(4, 4, 4)
const I4 = milieu(C4.A, C4.E)
const J4 = milieu(C4.C, C4.G)
export const figLosange: IllustrationSpec = figure3D({
  plans: [{ pts: [C4.H, I4, C4.B, J4] }],
  segments: [...aretesPave(C4), { de: C4.H, a: I4, ton: 'accent' }, { de: I4, a: C4.B, ton: 'accent' }, { de: C4.B, a: J4, ton: 'accent' }, { de: J4, a: C4.H, ton: 'accent' }],
  points: [
    ...sommetsPave(C4),
    { p: I4, nom: 'I', ton: 'accent', dx: -14, dy: 4 },
    { p: J4, nom: 'J', ton: 'accent', dx: 7, dy: 4 },
  ],
  caption: R`le cube $ABCDEFGH$ d'arête $4$ : $I$ est le milieu de $[AE]$, $J$ celui de $[CG]$. Le quadrilatère $HIBJ$ est plan`,
})

/** Tétraèdre SABC et les points D, E, F, G. */
const tS: V3 = [1.9, 1.2, 3.4]
const tA: V3 = [0, 0, 0]
const tB: V3 = [2.6, -0.2, 0]
const tC: V3 = [3.4, 2.4, 0]
const tD = add(tS, mul(2 / 3, sub(tA, tS)))
const tE = add(tA, mul(1 / 3, sub(tB, tA)))
const tF = add(tB, mul(2 / 3, sub(tC, tB)))
const tG = add(tC, mul(1 / 3, sub(tS, tC)))
export const figTetraedre: IllustrationSpec = figure3D({
  plans: [{ pts: [tD, tE, tF, tG], style: 'planDashed' }],
  segments: [
    { de: tS, a: tA }, { de: tS, a: tB }, { de: tS, a: tC }, { de: tA, a: tB }, { de: tB, a: tC },
    { de: tA, a: tC, pointille: true },
    { de: tD, a: tE, ton: 'accent' }, { de: tE, a: tF, ton: 'accent' }, { de: tF, a: tG, ton: 'accent' }, { de: tG, a: tD, ton: 'accent', pointille: true },
  ],
  points: [
    { p: tS, nom: 'S', dx: -4, dy: -10 },
    { p: tA, nom: 'A', dx: -16, dy: 6 },
    { p: tB, nom: 'B', dx: -2, dy: 18 },
    { p: tC, nom: 'C', dx: 8, dy: 6 },
    { p: tD, nom: 'D', ton: 'accent', dx: -16, dy: 0 },
    { p: tE, nom: 'E', ton: 'accent', dx: -6, dy: 18 },
    { p: tF, nom: 'F', ton: 'accent', dx: 8, dy: 12 },
    { p: tG, nom: 'G', ton: 'accent', dx: 8, dy: -4 },
  ],
  caption: R`le tétraèdre $SABC$ : $\vec{SD} = \dfrac{2}{3}\vec{SA}$, $\vec{AE} = \dfrac{1}{3}\vec{AB}$, $\vec{BF} = \dfrac{2}{3}\vec{BC}$ et $\vec{CG} = \dfrac{1}{3}\vec{CS}$. Le quadrilatère $DEFG$ est plan`,
})

// ─────────────────────────────── points 5 à 7 : composantes, milieu, distance ───────────────────────────────

/** Les deux avions vus de la tour de contrôle O (km) : positions (1 ; 4 ; 0,7) et (5 ; 6 ; 4,2). */
const av1 = R3(1, 4, 0.7)
const av2 = R3(5, 6, 4.2)
export const figAvions: IllustrationSpec = figure3D({
  segments: [
    ...axesRepere({ x: [0, 6], y: [0, 7], z: [0, 4.8] }).segments,
    { de: R3(1, 4, 0), a: av1, ton: 'faint', pointille: true },
    { de: R3(5, 6, 0), a: av2, ton: 'faint', pointille: true },
    { de: R3(1, 0, 0), a: R3(1, 4, 0), ton: 'faint', pointille: true },
    { de: R3(0, 4, 0), a: R3(1, 4, 0), ton: 'faint', pointille: true },
    { de: R3(5, 0, 0), a: R3(5, 6, 0), ton: 'faint', pointille: true },
    { de: R3(0, 6, 0), a: R3(5, 6, 0), ton: 'faint', pointille: true },
    { de: R3(0, 0, 0), a: av1, ton: 'good', fleche: true },
    { de: R3(0, 0, 0), a: av2, ton: 'bad', fleche: true },
    { de: av1, a: av2, ton: 'accent', fleche: true },
  ],
  points: [
    { p: R3(0, 0, 0), nom: 'O', dx: -16, dy: -4 },
    { p: av1, nom: 'A₁', ton: 'good', dx: -24, dy: -6 },
    { p: av2, nom: 'A₂', ton: 'accent', dx: 7, dy: -6 },
  ],
  etiquettes: axesRepere({ x: [0, 6], y: [0, 7], z: [0, 4.8] }).etiquettes,
  caption: R`la tour de contrôle $O$ et les deux avions $A_1(1\,;4\,;0{,}7)$ et $A_2(5\,;6\,;4{,}2)$, en km. La flèche orange va du premier avion au second`,
})

/** Chasles : OB = OA + AB, donc AB = OB − OA. */
const cO: V3 = [0, 0, 0]
const cA: V3 = [2.2, 0.6, 1.8]
const cB: V3 = [3.4, 1.2, 0.4]
export const figChaslesAB: IllustrationSpec = figure3D({
  segments: [
    { de: cO, a: cA, ton: 'good', fleche: true },
    { de: cO, a: cB, ton: 'ink', fleche: true },
    { de: cA, a: cB, ton: 'accent', fleche: true },
  ],
  points: [
    { p: cO, nom: 'O', dx: -16, dy: 4 },
    { p: cA, nom: 'A', ton: 'good', dx: -4, dy: -10 },
    { p: cB, nom: 'B', ton: 'accent', dx: 8, dy: 6 },
  ],
  caption: R`$\vec{OA} + \vec{AB} = \vec{OB}$ (relation de Chasles), donc $\vec{AB} = \vec{OB} - \vec{OA}$`,
})

/** Le parallélogramme construit sur OA et OB : ses diagonales se coupent en leur milieu M. */
const mA: V3 = [2.6, 0.4, 1.6]
const mB: V3 = [3.2, 1.4, -0.2]
const mS = add(mA, mB)
const mM = milieu(mA, mB)
export const figMilieu: IllustrationSpec = figure3D({
  segments: [
    { de: cO, a: mA, ton: 'good', fleche: true },
    { de: cO, a: mB, ton: 'ink', fleche: true },
    { de: mA, a: mS, ton: 'faint' },
    { de: mB, a: mS, ton: 'faint' },
    { de: cO, a: mS, ton: 'faint', pointille: true },
    { de: mA, a: mB, ton: 'accent' },
    { de: cO, a: mM, ton: 'accent', fleche: true },
  ],
  points: [
    { p: cO, nom: 'O', dx: -16, dy: 4 },
    { p: mA, nom: 'A', ton: 'good', dx: -4, dy: -10 },
    { p: mB, nom: 'B', dx: 4, dy: 16 },
    { p: mM, nom: 'M', ton: 'accent', dx: 2, dy: -9 },
  ],
  caption: R`le parallélogramme construit sur $\vec{OA}$ et $\vec{OB}$ : ses diagonales se coupent en leur milieu $M$. Donc $\vec{OA} + \vec{OB} = 2\vec{OM}$`,
})

/** La poutre posée dans le coin d'un local : du point (3 ; 2 ; 0) du sol au point (0 ; 0 ; 3) du coin des murs. */
export const figPoutre: IllustrationSpec = figure3D({
  plans: [
    { pts: [R3(0, 0, 0), R3(3.6, 0, 0), R3(3.6, 3, 0), R3(0, 3, 0)], style: 'ground' },
  ],
  segments: [
    ...axesRepere({ x: [0, 3.8], y: [0, 3.4], z: [0, 3.8], graduations: true }).segments,
    { de: R3(3, 0, 0), a: R3(3, 2, 0), ton: 'faint', pointille: true },
    { de: R3(0, 2, 0), a: R3(3, 2, 0), ton: 'faint', pointille: true },
    { de: R3(3, 2, 0), a: R3(0, 0, 3), ton: 'bad' },
  ],
  points: [
    { p: R3(0, 0, 0), nom: 'O', dx: -16, dy: -4 },
    { p: R3(3, 2, 0), nom: 'P', ton: 'accent', dx: 7, dy: 12 },
    { p: R3(0, 0, 3), nom: 'H', ton: 'accent', dx: -18, dy: 2 },
  ],
  etiquettes: axesRepere({ x: [0, 3.8], y: [0, 3.4], z: [0, 3.8] }).etiquettes,
  caption: R`la poutre $[PH]$ : un bout sur le sol en $P(3\,;2\,;0)$, l'autre contre le coin des murs en $H(0\,;0\,;3)$ (en mètres)`,
})

// ─────────────────────────────── point 8 : orthogonaux ───────────────────────────────

/** u = OM et v = OP orthogonaux : le triangle OMP est rectangle en O. */
const oM: V3 = [2.4, 0.9, 2.2]
const oP0: V3 = [1.6, -0.4, -0.8]
// oP orthogonal à oM : on retire de oP0 sa partie le long de oM.
const kOM = (oP0[0] * oM[0] + oP0[1] * oM[1] + oP0[2] * oM[2]) / (oM[0] * oM[0] + oM[1] * oM[1] + oM[2] * oM[2])
const oP = sub(oP0, mul(kOM, oM))
export const figOrthogonaux: IllustrationSpec = figure3D({
  segments: [
    { de: cO, a: oM, ton: 'accent', fleche: true },
    { de: cO, a: oP, ton: 'good', fleche: true },
    { de: oM, a: oP, ton: 'faint', pointille: true },
  ],
  anglesDroits: [{ sommet: cO, u: oM, v: oP, taille: 0.3 }],
  points: [
    { p: cO, nom: 'O', dx: -16, dy: 4 },
    { p: oM, nom: 'M', ton: 'accent', dx: 7, dy: -6 },
    { p: oP, nom: 'P', ton: 'good', dx: 7, dy: 12 },
  ],
  etiquettes: [
    { p: mul(0.55, oM), texte: 'u', ton: 'accent', dx: -14, dy: -4 },
    { p: mul(0.55, oP), texte: 'v', ton: 'good', dx: -4, dy: 16 },
  ],
  caption: R`$\vec{u} = \vec{OM}$ et $\vec{v} = \vec{OP}$ sont orthogonaux : le triangle $OMP$ est rectangle en $O$`,
})

/** Cube ABCDEFGH d'arête 2 : M, N, P, Q milieux de [AB], [BC], [GH], [HE] ; MNPQ est un rectangle. */
const C2 = pave(2, 2, 2)
const rM = milieu(C2.A, C2.B)
const rN = milieu(C2.B, C2.C)
const rP = milieu(C2.G, C2.H)
const rQ = milieu(C2.H, C2.E)
export const figRectangle: IllustrationSpec = figure3D({
  plans: [{ pts: [rM, rN, rP, rQ] }],
  segments: [...aretesPave(C2), { de: rM, a: rN, ton: 'accent' }, { de: rN, a: rP, ton: 'accent' }, { de: rP, a: rQ, ton: 'accent' }, { de: rQ, a: rM, ton: 'accent' }],
  points: [
    ...sommetsPave(C2),
    { p: rM, nom: 'M', ton: 'accent', dx: -4, dy: 18 },
    { p: rN, nom: 'N', ton: 'accent', dx: 8, dy: 10 },
    { p: rP, nom: 'P', ton: 'accent', dx: -4, dy: -9 },
    { p: rQ, nom: 'Q', ton: 'accent', dx: -18, dy: -2 },
  ],
  caption: R`le cube $ABCDEFGH$ d'arête $2$ : $M$, $N$, $P$, $Q$ sont les milieux de $[AB]$, $[BC]$, $[GH]$ et $[HE]$`,
})
