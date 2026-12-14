import type { ChapterSection, FormulaireGroupe } from '../../../types'
import { figure3D, aretesPave, aretesPolyedre, pave, sommetsPave, milieu, entre, sub, vueTournee, type V3 } from './figures'

/**
 * 5e (6h) — Orthogonalité dans l'espace, partie A « Droites orthogonales, droite perpendiculaire à un plan » (points 1
 * à 3). Manuel du professeur, chapitre « Orthogonalité dans l'espace » : introduction p. 310–311, explorations 1 et 2
 * p. 312–313, synthèses 1 à 3 (9.1 à 9.4) p. 315–318, exercices 1, 2, 7, 8, 9 et 10 p. 324–326 (reformulés ; sommets
 * renommés ABCDEFGH comme en 4e : E au-dessus de A, F de B, G de C, H de D). Démonstrations complètes, en douceur,
 * repliables. Cartes : 56gen126 (point 1), 56gen127 (point 2). Figures : moteur `./figures.ts` (planeSketch calculés).
 */

const R = String.raw

// ─────────────────────────────── figures ───────────────────────────────

/** Parallélépipède rectangle de l'exploration 1 (longueur 3, profondeur 2, hauteur 1,5). */
const P1 = pave(3, 2, 1.5)
const figAretesAB = figure3D({
  segments: [
    ...aretesPave(P1),
    { de: P1.A, a: P1.B, ton: 'accent' },
    { de: P1.A, a: P1.D, ton: 'good', pointille: true },
    { de: P1.A, a: P1.E, ton: 'good' },
    { de: P1.B, a: P1.C, ton: 'good' },
    { de: P1.B, a: P1.F, ton: 'good' },
  ],
  points: sommetsPave(P1),
  caption: R`l'arête $(AB)$ en orange ; en vert, les quatre arêtes qui la coupent à angle droit, en $A$ et en $B$`,
})
const figCGorthogonale = figure3D({
  segments: [
    ...aretesPave(P1),
    { de: P1.A, a: P1.B, ton: 'accent' },
    { de: P1.C, a: P1.G, ton: 'good' },
    { de: P1.B, a: P1.F, ton: 'good', pointille: true },
  ],
  anglesDroits: [{ sommet: P1.B, u: sub(P1.A, P1.B), v: sub(P1.F, P1.B), taille: 0.28, ton: 'good' }],
  points: sommetsPave(P1),
  caption: R`$(CG)$ ne coupe pas $(AB)$. Sa parallèle $(BF)$, menée par le point $B$ de $(AB)$, coupe $(AB)$ à angle droit : $(CG)$ et $(AB)$ sont orthogonales`,
})

/** Plan π de la définition : droites e et f perpendiculaires en A, droite d au-dessus, parallèle à f. */
const PI: V3[] = [[0, 0, 0], [4.4, 0, 0], [4.4, 3, 0], [0, 3, 0]]
const DA: V3 = [2.2, 1.5, 0]
const figDefinition = figure3D({
  plans: [{ pts: PI }],
  segments: [
    { de: [0.3, 1.5, 0], a: [4.1, 1.5, 0], ton: 'ink' },
    { de: [2.2, 0.2, 0], a: [2.2, 2.8, 0], ton: 'ink' },
    { de: [0.3, 0.6, 1.6], a: [4.1, 0.6, 1.6], ton: 'accent' },
  ],
  anglesDroits: [{ sommet: DA, u: [1, 0, 0], v: [0, 1, 0], taille: 0.3 }],
  points: [{ p: DA, nom: 'A', dx: -16, dy: -8 }],
  etiquettes: [
    { p: [4.1, 1.5, 0], texte: 'f', dx: 6, dy: 5 },
    { p: [2.2, 2.8, 0], texte: 'e', dx: 6, dy: -2 },
    { p: [4.1, 0.6, 1.6], texte: 'd', ton: 'accent', dx: 6, dy: 5 },
    { p: [0.2, 0.3, 0], texte: 'π', ton: 'plan', dx: 4, dy: -6 },
  ],
  caption: R`$d \parallel f$ et $f \perp e$ en $A$ : la droite $d$ est orthogonale à $e$, sans la couper`,
})

/** Plan α horizontal et droite d perpendiculaire en P. */
const AL: V3[] = [[0, 0, 0], [5, 0, 0], [5, 3.4, 0], [0, 3.4, 0]]
const PP: V3 = [2.2, 1.7, 0]
const figDroitePlan = figure3D({
  plans: [{ pts: AL }],
  segments: [
    { de: [2.2, 1.7, 2.1], a: [2.2, 1.7, -1.4], ton: 'accent', cache: true },
    { de: [0.3, 1.7, 0], a: [4.7, 1.7, 0] },
    { de: [1.75, 0.2, 0], a: [2.75, 3.3, 0] },
    { de: [0.4, 0.3, 0], a: [4.6, 1.0, 0], ton: 'faint' },
  ],
  anglesDroits: [
    { sommet: PP, u: [1, 0, 0], v: [0, 0, 1], taille: 0.3 },
    { sommet: PP, u: [0.32, 1, 0], v: [0, 0, 1], taille: 0.3 },
  ],
  points: [{ p: PP, nom: 'P', dx: -18, dy: 16 }],
  etiquettes: [
    { p: [2.2, 1.7, 2.1], texte: 'd', ton: 'accent', dx: 7, dy: 4 },
    { p: [4.7, 1.7, 0], texte: 'a', dx: 6, dy: 5 },
    { p: [2.75, 3.3, 0], texte: 'b', dx: 6, dy: 0 },
    { p: [4.6, 1.0, 0], texte: 'c', dx: 6, dy: 6 },
    { p: [0.2, 0.2, 0], texte: 'α', ton: 'plan', dx: 4, dy: -6 },
  ],
  caption: R`$d \perp \alpha$ : la droite $d$ est orthogonale à toutes les droites de $\alpha$, celles qui passent par son pied $P$ ($a$, $b$) et les autres ($c$)`,
})

/** Figure de la démonstration du critère (premier cas) : Q et R symétriques par rapport à P sur d. */
const QD: V3 = [2.2, 1.7, 1.5]
const RD: V3 = [2.2, 1.7, -1.5]
const PD: V3 = [2.2, 1.7, 0]
/** Trois droites a′, b′, c′ du plan par P, et une droite e qui les coupe en A, B, C. */
function interPlan(P: V3, u: [number, number], E1: [number, number], E2: [number, number]): V3 {
  // P + t·u = E1 + s·(E2 − E1) dans le plan z = 0
  const w: [number, number] = [E2[0] - E1[0], E2[1] - E1[1]]
  const det = u[0] * -w[1] - u[1] * -w[0]
  const rx = E1[0] - P[0]
  const ry = E1[1] - P[1]
  const t = (rx * -w[1] - ry * -w[0]) / det
  return [P[0] + t * u[0], P[1] + t * u[1], 0]
}
const E1: [number, number] = [0.25, 0.25]
const E2: [number, number] = [5.1, 0.7]
const DA2 = interPlan(PD, [1, -0.6], E1, E2)
const DB2 = interPlan(PD, [0, -1], E1, E2)
const DC2 = interPlan(PD, [-1, -0.9], E1, E2)
const figDemoCritere = figure3D({
  vue: vueTournee(12, 34),
  plans: [{ pts: [[0, 0, 0], [5.4, 0, 0], [5.4, 3.4, 0], [0, 3.4, 0]] }],
  segments: [
    { de: [2.2, 1.7, 2.1], a: [2.2, 1.7, -2.0], ton: 'accent', cache: true },
    { de: entre(PD, DA2, -0.9), a: entre(PD, DA2, 1.25) },
    { de: entre(PD, DB2, -1.0), a: entre(PD, DB2, 1.3) },
    { de: entre(PD, DC2, -0.9), a: entre(PD, DC2, 1.2) },
    { de: [E1[0], E1[1], 0], a: [E2[0], E2[1], 0], ton: 'good' },
    { de: QD, a: DA2, ton: 'faint' },
    { de: QD, a: DB2, ton: 'faint' },
    { de: QD, a: DC2, ton: 'faint' },
    { de: RD, a: DA2, ton: 'faint', cache: true },
    { de: RD, a: DB2, ton: 'faint', cache: true },
    { de: RD, a: DC2, ton: 'faint', cache: true },
  ],
  points: [
    { p: PD, nom: 'P', dx: -16, dy: -6 },
    { p: QD, nom: 'Q', ton: 'accent', dx: -18, dy: 4 },
    { p: RD, nom: 'R', ton: 'accent', dx: -18, dy: 4 },
    { p: DA2, nom: 'A', dx: 4, dy: 16 },
    { p: DB2, nom: 'B', dx: 6, dy: 15 },
    { p: DC2, nom: 'C', dx: 6, dy: -6 },
  ],
  etiquettes: [
    { p: entre(PD, DA2, -0.9), texte: 'a′', dx: -18, dy: 0 },
    { p: entre(PD, DB2, -1.0), texte: 'b′', dx: 4, dy: -4 },
    { p: entre(PD, DC2, -0.9), texte: 'c′', dx: 5, dy: -2 },
    { p: [E2[0], E2[1], 0], texte: 'e', ton: 'good', dx: 6, dy: 4 },
    { p: [2.2, 1.7, 2.1], texte: 'd', ton: 'accent', dx: 7, dy: 4 },
    { p: [0.2, 3.2, 0], texte: 'α', ton: 'plan', dx: -2, dy: -6 },
  ],
  caption: R`$|PQ| = |PR|$. La droite $e$ coupe $a'$, $b'$ et $c'$ en $A$, $B$ et $C$. On montre que $|QC| = |RC|$`,
})

/** Pyramide régulière SABCD (exercice 9). */
const PY: Record<string, V3> = { A: [0, 0, 0], B: [2.4, 0, 0], C: [2.4, 2.4, 0], D: [0, 2.4, 0], S: [1.2, 1.2, 2.2] }
const PYO: V3 = [1.2, 1.2, 0]
const PYM = milieu(PY.A, PY.D)
const figPyramide = figure3D({
  segments: [
    ...aretesPolyedre([PY.A, PY.B, PY.C, PY.D, PY.S], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]),
    { de: PY.A, a: PY.D, ton: 'accent', pointille: true },
    { de: PY.S, a: PYM, ton: 'good' },
    { de: PY.S, a: PYO, ton: 'faint', pointille: true },
    { de: PYO, a: PYM, ton: 'good', pointille: true },
  ],
  anglesDroits: [
    { sommet: PYM, u: sub(PY.D, PYM), v: sub(PY.S, PYM), taille: 0.25, ton: 'good' },
    { sommet: PYM, u: sub(PY.A, PYM), v: sub(PYO, PYM), taille: 0.25, ton: 'good' },
  ],
  points: [
    { p: PY.A, nom: 'A', dx: -16, dy: 14 },
    { p: PY.B, nom: 'B', dx: 6, dy: 15 },
    { p: PY.C, nom: 'C', dx: 7, dy: 6 },
    { p: PY.D, nom: 'D', dx: -16, dy: -5 },
    { p: PY.S, nom: 'S', dx: -4, dy: -10 },
    { p: PYO, nom: 'O', dx: 7, dy: 14 },
    { p: PYM, nom: 'M', ton: 'good', dx: -22, dy: 16 },
  ],
  caption: R`$(SM)$ et $(OM)$ coupent $(AD)$ à angle droit en $M$ : $(AD) \perp (SOM)$`,
})

/** Théorème des trois perpendiculaires (exercice 10, point P hors du plan). */
const T3P: V3 = [2.0, 1.4, 1.9]
const T3H: V3 = [2.0, 1.4, 0]
const T3d1: V3 = [0.3, 2.9, 0]
const T3d2: V3 = [4.9, 0.6, 0]
/** Pied Q de la perpendiculaire menée de H à la droite (T3d1 T3d2) dans le plan. */
const T3Q: V3 = (() => {
  const u = sub(T3d2, T3d1)
  const t = ((T3H[0] - T3d1[0]) * u[0] + (T3H[1] - T3d1[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1])
  return [T3d1[0] + t * u[0], T3d1[1] + t * u[1], 0]
})()
const figTroisPerp = figure3D({
  plans: [{ pts: [[0, 0, 0], [5.2, 0, 0], [5.2, 3.4, 0], [0, 3.4, 0]] }],
  segments: [
    { de: T3d1, a: T3d2, ton: 'good' },
    { de: T3P, a: T3H, ton: 'accent' },
    { de: T3P, a: T3Q, ton: 'accent' },
    { de: T3H, a: T3Q, ton: 'ink', pointille: true },
  ],
  anglesDroits: [
    { sommet: T3H, u: sub(T3Q, T3H), v: [0, 0, 1], taille: 0.25 },
    { sommet: T3Q, u: sub(T3d2, T3Q), v: sub(T3P, T3Q), taille: 0.25 },
    { sommet: T3Q, u: sub(T3d1, T3Q), v: sub(T3H, T3Q), taille: 0.25 },
  ],
  points: [
    { p: T3P, nom: 'P', ton: 'accent', dx: 7, dy: -4 },
    { p: T3H, nom: 'H', dx: -16, dy: 10 },
    { p: T3Q, nom: 'Q', dx: 4, dy: 17 },
  ],
  etiquettes: [
    { p: T3d2, texte: 'd', ton: 'good', dx: 4, dy: 14 },
    { p: [0.2, 3.2, 0], texte: 'α', ton: 'plan', dx: -2, dy: -6 },
  ],
  caption: R`$(PH) \perp \alpha$ et $(PQ) \perp d$. Alors $d$ est perpendiculaire au plan $(PHQ)$, donc aussi $(HQ) \perp d$`,
})

/** Critère d'orthogonalité de deux droites (synthèse 3) : β horizontal, α vertical. */
const figCritereOrtho = figure3D({
  plans: [
    { pts: [[0, 0, 0], [4.6, 0, 0], [4.6, 3, 0], [0, 3, 0]] },
    { pts: [[0, 1.5, -1.3], [4.6, 1.5, -1.3], [4.6, 1.5, 1.8], [0, 1.5, 1.8]], style: 'planDashed' },
  ],
  segments: [
    { de: [0.2, 1.5, 0], a: [4.4, 1.5, 0], ton: 'ink' },
    { de: [1.8, 0.1, 0], a: [1.8, 2.9, 0], ton: 'good' },
    { de: [1.8, 1.5, 0], a: [1.8, 1.5, 1.8], ton: 'accent' },
    { de: [1.8, 1.5, 0], a: [1.8, 1.5, -1.3], ton: 'accent', cache: true },
    { de: [3.9, -0.4, 1.0], a: [3.9, 3.4, 1.0], ton: 'good' },
  ],
  anglesDroits: [
    { sommet: [1.8, 1.5, 0], u: [1, 0, 0], v: [0, -1, 0], taille: 0.3 },
    { sommet: [1.8, 1.5, 0], u: [0, 0, 1], v: [0, -1, 0], taille: 0.3, ton: 'accent' },
  ],
  points: [{ p: [1.8, 1.5, 0], nom: 'P', dx: -17, dy: 15 }],
  etiquettes: [
    { p: [4.4, 1.5, 0], texte: 'a', dx: 6, dy: 4 },
    { p: [1.8, 0.1, 0], texte: 'b′', ton: 'good', dx: -18, dy: 10 },
    { p: [1.8, 1.5, 1.8], texte: 'd', ton: 'accent', dx: 7, dy: 4 },
    { p: [3.9, -0.4, 1.0], texte: 'b', ton: 'good', dx: 6, dy: 6 },
    { p: [0.1, 0.1, 0], texte: 'β', ton: 'plan', dx: 4, dy: -6 },
    { p: [0, 1.5, 1.8], texte: 'α', ton: 'plan', dx: 5, dy: 17 },
  ],
  caption: R`$a \perp b$ ; $b' \parallel b$ passe par $P$ ; $\beta = (a, b')$ ; $d \perp \beta$ en $P$ ; $\alpha = (a, d)$. Alors $b \perp \alpha$`,
})

/** Cube d'arête 4 (exercice 8) : O centre de EFGH. */
const C8 = pave(4, 4, 4)
const C8O: V3 = [2, 2, 4]
const figCube8 = figure3D({
  plans: [{ pts: [C8.D, C8.E, C8.G] }],
  segments: [
    ...aretesPave(C8),
    { de: C8.E, a: C8.G, ton: 'good' },
    { de: C8.H, a: C8.F, ton: 'faint' },
    { de: C8O, a: C8.D, ton: 'accent' },
    { de: C8.H, a: C8.B, ton: 'good' },
  ],
  points: [...sommetsPave(C8), { p: C8O, nom: 'O', ton: 'accent', dx: -6, dy: -8 }],
  caption: R`cube d'arête $4$ cm, $O$ centre de la face $EFGH$. Le plan $(DEG)$ est teinté ; $(OD)$ en orange, $(EG)$ et $(HB)$ en vert`,
})
const S2 = 4 * Math.SQRT2
const R8 = { D: [0, 0, 0] as V3, B: [S2, 0, 0] as V3, F: [S2, 0, 4] as V3, H: [0, 0, 4] as V3, O: [S2 / 2, 0, 4] as V3 }
const R8I = entre(R8.H, R8.B, 1 / 3)
const figRectangle8 = figure3D({
  largeur: 300,
  segments: [
    { de: R8.D, a: R8.B },
    { de: R8.B, a: R8.F },
    { de: R8.F, a: R8.H },
    { de: R8.H, a: R8.D },
    { de: R8.H, a: R8.B, ton: 'good' },
    { de: R8.O, a: R8.D, ton: 'accent' },
  ],
  anglesDroits: [{ sommet: R8I, u: sub(R8.B, R8I), v: sub(R8.O, R8I), taille: 0.4 }],
  points: [
    { p: R8.D, nom: 'D', dx: -16, dy: 14 },
    { p: R8.B, nom: 'B', dx: 6, dy: 14 },
    { p: R8.F, nom: 'F', dx: 6, dy: -6 },
    { p: R8.H, nom: 'H', dx: -16, dy: -6 },
    { p: R8.O, nom: 'O', ton: 'accent', dx: -5, dy: -9 },
  ],
  etiquettes: [
    { p: milieu(R8.D, R8.B), texte: '4√2', dx: -12, dy: 18 },
    { p: milieu(R8.B, R8.F), texte: '4', dx: 6, dy: 5 },
  ],
  caption: R`le rectangle $DBFH$ en vraie grandeur : $|DB| = 4\sqrt{2}$ cm, $|BF| = 4$ cm, $O$ milieu de $[HF]$`,
})

/** Tétraèdre MNPQ (exercice 7) : I milieu de [MN]. */
const T7: Record<string, V3> = { M: [0, 0, 0], N: [3.4, 0, 0], P: [1.7, 2.8, 0], Q: [1.7, 0.9, 2.4] }
const T7I = milieu(T7.M, T7.N)
const figTetra7 = figure3D({
  segments: [
    ...aretesPolyedre([T7.M, T7.N, T7.P, T7.Q], [[0, 1, 2], [0, 1, 3], [1, 2, 3], [2, 0, 3]]),
    { de: T7.M, a: T7.N, ton: 'accent' },
    { de: T7.P, a: T7.Q, ton: 'good' },
    { de: T7.P, a: T7I, ton: 'faint', pointille: true },
    { de: T7.Q, a: T7I, ton: 'faint' },
  ],
  anglesDroits: [
    { sommet: T7I, u: sub(T7.N, T7I), v: sub(T7.Q, T7I), taille: 0.22 },
    { sommet: T7I, u: sub(T7.M, T7I), v: sub(T7.P, T7I), taille: 0.22 },
  ],
  points: [
    { p: T7.M, nom: 'M', dx: -18, dy: 10 },
    { p: T7.N, nom: 'N', dx: 7, dy: 10 },
    { p: T7.P, nom: 'P', dx: 7, dy: -4 },
    { p: T7.Q, nom: 'Q', dx: -6, dy: -10 },
    { p: T7I, nom: 'I', ton: 'accent', dx: -3, dy: 17 },
  ],
  caption: R`$|PM| = |PN|$ et $|QM| = |QN|$ ; $I$ est le milieu de $[MN]$`,
})

// ─────────────────────────────── cartes des générateurs ───────────────────────────────

const carte126 = {
  kind: 'entrainement' as const,
  title: 'Positions relatives de deux droites',
  generatorId: '56gen126',
  description: [
    'Dans un cube ou un parallélépipède rectangle, deux droites passent par des sommets ou des milieux. Dis si elles sont sécantes et perpendiculaires, sécantes sans être perpendiculaires, parallèles, gauches et orthogonales, ou gauches sans être orthogonales.',
  ],
  chantier: '5e-6h',
  whereLabel: '5e (6h) → « 126. Positions relatives de deux droites »',
}
const carte127 = {
  kind: 'entrainement' as const,
  title: 'Droite perpendiculaire à un plan',
  generatorId: '56gen127',
  description: [
    'Une droite et un plan dans un cube ou un pavé. La droite est-elle perpendiculaire au plan ? Justifie avec le critère : deux droites sécantes du plan orthogonales à la droite, ou une droite du plan qui ne l\'est pas.',
  ],
  chantier: '5e-6h',
  whereLabel: '5e (6h) → « 127. Droite perpendiculaire à un plan »',
}

// ─────────────────────────────── points 1 à 3 ───────────────────────────────

export const sectionsDroites: ChapterSection[] = [
  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 1 — introduction, exploration 1 (parallélépipède rectangle), synthèse 1 (9.1), exercice 1.
  {
    id: 'droites-orthogonales',
    number: 1,
    title: 'Droites orthogonales',
    kicker: 'deux droites peuvent former un angle droit sans se couper',
    titreCourt: 'Droites orthogonales',
    partie: 'Droites orthogonales, droite perpendiculaire à un plan',
    essentiel: [
      R`Deux droites sont **orthogonales** si la parallèle à l'une, menée par un point de l'autre, est perpendiculaire à cette autre. On note $a \perp b$.`,
      R`Deux droites perpendiculaires se coupent à angle droit : elles sont orthogonales et coplanaires. Deux droites orthogonales peuvent aussi être gauches.`,
      R`L'orthogonalité ne dépend que des directions : si $a \perp b$ et $a' \parallel a$, alors $a' \perp b$.`,
    ],
    enTroisPhrases: [
      R`Deux droites qui ne se coupent pas peuvent quand même former un angle droit.`,
      R`On glisse l'une, parallèlement, jusqu'à l'autre : si l'angle est droit, elles sont orthogonales.`,
      R`Des droites perpendiculaires sont orthogonales et sécantes ; des droites orthogonales peuvent aussi être gauches.`,
    ],
    cartes: [
      { question: R`Quand deux droites de l'espace sont-elles orthogonales ?`, reponse: R`Quand la parallèle à l'une, menée par un point de l'autre, est perpendiculaire à cette autre.` },
      { question: R`Dans le cube $ABCDEFGH$, $(AB)$ et $(CG)$ sont-elles orthogonales ?`, reponse: R`Oui : $(CG) \parallel (BF)$ et $(BF) \perp (AB)$. Elles sont gauches et orthogonales.` },
      { question: R`Dans un cube, combien d'arêtes sont orthogonales à une arête donnée ?`, reponse: R`$8$ : $4$ perpendiculaires (elles la coupent) et $4$ gauches.` },
      { question: R`Deux droites parallèles peuvent-elles être orthogonales ?`, reponse: R`Non : la parallèle à l'une, menée par un point de l'autre, est l'autre elle-même. Elle ne fait pas d'angle droit avec elle.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Dans le plan, deux droites **perpendiculaires** se coupent en formant un angle droit. Dans l'espace, deux droites peuvent ne jamais se couper. Elles sont alors parallèles ou gauches ([[4e/geometrie-dans-espace#deux-droites]]). Deux droites **gauches** ne sont dans aucun plan commun.`,
      },
      {
        kind: 'para',
        text: R`Deux droites gauches peuvent-elles quand même « faire un angle droit » ? C'est la question de ce point.`,
      },
      {
        kind: 'intuition',
        label: 'Pour visualiser',
        text: R`Pose une boîte à chaussures sur la table. Regarde le bord avant du fond de la boîte et un bord vertical à l'arrière. Ils ne se touchent pas. Fais glisser le bord vertical, en le gardant vertical, jusqu'au coin avant. Là, les deux bords forment un angle droit. On dira que ces deux droites sont **orthogonales**.`,
      },
      { kind: 'subheading', text: 'Explorer : les arêtes d\'un parallélépipède rectangle' },
      {
        kind: 'para',
        text: R`Un **parallélépipède rectangle** est une boîte dont les six faces sont des rectangles. On le nomme $ABCDEFGH$, comme en 4e. La base est $ABCD$. Puis $E$ est au-dessus de $A$, $F$ au-dessus de $B$, $G$ au-dessus de $C$ et $H$ au-dessus de $D$.`,
      },
      { kind: 'illustration', illustration: figAretesAB },
      {
        kind: 'para',
        text: R`Quelles arêtes sont perpendiculaires à la droite $(AB)$ ? Ce sont celles qui la coupent à angle droit. Il y en a quatre : $(AD)$ et $(AE)$ en $A$, $(BC)$ et $(BF)$ en $B$.`,
      },
      {
        kind: 'para',
        text: R`Regarde maintenant $(CG)$. Elle ne coupe pas $(AB)$, et elle ne lui est pas parallèle : les deux droites sont gauches. Mais $(CG)$ est parallèle à $(BF)$. Et $(BF)$ coupe $(AB)$ à angle droit.`,
      },
      { kind: 'illustration', illustration: figCGorthogonale },
      {
        kind: 'definition',
        label: 'Définition — droites orthogonales',
        items: [
          R`Deux droites de l'espace sont **orthogonales** si et seulement si la parallèle à l'une, menée par un point de l'autre, est perpendiculaire à cette autre.`,
          R`On note $a \perp b$. Si les droites $a$ et $b$ sont coplanaires, on dit plutôt qu'elles sont perpendiculaires.`,
        ],
      },
      { kind: 'illustration', illustration: figDefinition },
      {
        kind: 'para',
        text: R`Cette définition prolonge la perpendicularité de la géométrie plane. Deux droites **perpendiculaires** sont orthogonales et sécantes. Deux droites orthogonales qui ne se coupent pas sont gauches.`,
      },
      {
        kind: 'attention',
        label: 'Seule la direction compte',
        text: R`Pour savoir si deux droites sont orthogonales, seules leurs directions comptent. Si $a \perp b$ et si $a'$ est parallèle à $a$, alors $a' \perp b$. Deux droites parallèles, elles, ne sont jamais orthogonales.`,
      },
      {
        kind: 'methode',
        label: 'Méthode — reconnaître deux droites orthogonales',
        items: [
          R`Si les deux droites se coupent, regarde l'angle qu'elles forment : droit ou pas.`,
          R`Sinon, remplace l'une d'elles par une parallèle qui coupe l'autre. Sur un solide, choisis une arête ou une diagonale connue.`,
          R`Si cette parallèle coupe l'autre droite à angle droit, les deux droites sont orthogonales. Sinon, elles ne le sont pas.`,
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — six paires de droites dans le parallélépipède',
        blocks: [
          {
            kind: 'para',
            text: R`Dans le parallélépipède rectangle $ABCDEFGH$, les paires suivantes sont-elles orthogonales, perpendiculaires, ou ni l'un ni l'autre ? On utilise les rectangles « en diagonale » vus en 4e, comme $ABGH$ et $BDHF$. On démontrera au point [[#droite-perpendiculaire-plan]] que ce sont bien des rectangles.`,
          },
          {
            kind: 'list',
            items: [
              R`$(AB)$ et $(BG)$ : elles se coupent en $B$. Or $ABGH$ est un rectangle, donc l'angle en $B$ est droit. Elles sont **perpendiculaires**.`,
              R`$(AD)$ et $(CG)$ : elles sont gauches. Or $(AD) \parallel (BC)$, et $(BC)$ coupe $(CG)$ à angle droit en $C$. Elles sont **orthogonales, pas perpendiculaires**.`,
              R`$(DC)$ et $(EB)$ : elles sont gauches. La parallèle à $(DC)$ menée par $B$ est $(AB)$. Dans le rectangle $ABFE$, la diagonale $(EB)$ ne fait pas un angle droit avec $(AB)$. **Ni l'un ni l'autre.**`,
              R`$(ED)$ et $(BG)$ : elles sont gauches. Or $(ED) \parallel (FC)$, et $(FC)$ coupe $(BG)$ au centre de la face $BCGF$. Deux diagonales d'un rectangle ne sont perpendiculaires que si c'est un carré. **Ni l'un ni l'autre**, sauf si $BCGF$ est un carré : alors orthogonales.`,
              R`$(DB)$ et $(CG)$ : elles sont gauches. Or $(CG) \parallel (DH)$, et $DBFH$ est un rectangle : $(DH)$ coupe $(DB)$ à angle droit. Elles sont **orthogonales, pas perpendiculaires**.`,
              R`$(DC)$ et $(HF)$ : elles sont gauches. Or $(HF) \parallel (DB)$, et $(DB)$ coupe $(DC)$ en $D$ sans angle droit : $[DB]$ est une diagonale du rectangle $ABCD$. **Ni l'un ni l'autre.**`,
            ],
          },
          {
            kind: 'para',
            text: R`Dans un parallélépipède rectangle, les douze arêtes se rangent ainsi autour de $(AB)$ : elle-même, trois parallèles, quatre perpendiculaires et quatre gauches. Les quatre gauches $(DH)$, $(CG)$, $(EH)$ et $(FG)$ sont orthogonales à $(AB)$.`,
          },
        ],
      },
      {
        kind: 'exemple',
        badge: 'Combien d\'arêtes ? Un cube et une arête',
        formula: R`Dans un cube $ABCDEFGH$, on choisit l'arête $[AB]$. Combien d'arêtes du cube sont parallèles à $(AB)$, perpendiculaires à $(AB)$, orthogonales à $(AB)$, gauches avec $(AB)$ ?`,
        steps: [
          { tag: 'parallèles', text: R`$(DC)$, $(EF)$ et $(HG)$ : $3$ arêtes.` },
          { tag: 'perpendiculaires', text: R`Celles qui coupent $(AB)$ : $(AD)$, $(AE)$ en $A$, $(BC)$, $(BF)$ en $B$. Les angles sont droits : $4$ arêtes.` },
          { tag: 'gauches', text: R`Les autres : $(DH)$, $(CG)$, $(EH)$, $(FG)$. Elles ne coupent pas $(AB)$ et ne lui sont pas parallèles : $4$ arêtes.` },
          { tag: 'orthogonales', text: R`Les $4$ perpendiculaires, et les $4$ gauches : chacune est parallèle à une arête qui coupe $(AB)$ à angle droit. Total : $8$ arêtes.` },
        ],
        result: { tag: 'résultat', text: R`$3$ parallèles, $4$ perpendiculaires, $8$ orthogonales, $4$ gauches. Et $1 + 3 + 4 + 4 = 12$ arêtes.` },
      },
      {
        kind: 'piege',
        label: '« Orthogonales » ne veut pas dire « gauches »',
        text: R`Deux droites perpendiculaires sont aussi orthogonales. Et deux droites gauches ne sont pas toujours orthogonales. Dans un cube, la diagonale $(EB)$ et l'arête $(DC)$ sont gauches. Pourtant, elles forment un angle de $45^\circ$.`,
      },
      {
        kind: 'atelier',
        tag: 'orthogonalite-cube-widget',
        label: 'Manipule toi-même : deux droites dans un cube',
        caption:
          'Choisis deux droites par leurs points nommés : arêtes, diagonales de faces, diagonales du cube. L\'atelier dit si elles sont parallèles, sécantes (perpendiculaires ou non) ou gauches (orthogonales ou non), et pourquoi. Pour deux droites gauches, il trace la parallèle qui fait voir l\'angle. Fais tourner le cube pour vérifier.',
      },
      carte126,
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 2 — exploration 2 (porte), synthèse 2 (9.2, propriétés admises, critère 9.3 démontré), conséquences
  // (exercice 2 k), exercices 9 et 10.
  {
    id: 'droite-perpendiculaire-plan',
    number: 2,
    title: 'Droite perpendiculaire à un plan',
    kicker: 'orthogonale à toutes les droites du plan ; deux droites sécantes suffisent pour le vérifier',
    titreCourt: 'Droite perpendiculaire à un plan',
    partie: 'Droites orthogonales, droite perpendiculaire à un plan',
    essentiel: [
      R`Une droite est **perpendiculaire à un plan** si elle est orthogonale à toutes les droites de ce plan. Elle le perce en un point : le **pied de la perpendiculaire**.`,
      R`**Critère** : une droite est perpendiculaire à un plan si et seulement si elle est orthogonale à deux droites sécantes de ce plan.`,
      R`Par un point, il passe une seule droite perpendiculaire à un plan donné, et un seul plan perpendiculaire à une droite donnée.`,
    ],
    enTroisPhrases: [
      R`Un mât planté bien droit fait un angle droit avec toutes les droites du sol.`,
      R`Pour le vérifier, deux droites sécantes du plan suffisent.`,
      R`Une seule droite du plan qui n'est pas orthogonale suffit pour dire « non ».`,
    ],
    cartes: [
      { question: R`Quand une droite est-elle perpendiculaire à un plan ?`, reponse: R`Quand elle est orthogonale à toutes les droites du plan.` },
      { question: R`Que suffit-il de vérifier pour montrer que $d \perp \alpha$ ?`, reponse: R`Que $d$ est orthogonale à deux droites **sécantes** de $\alpha$.` },
      { question: R`Dans le cube $ABCDEFGH$, pourquoi $(AB) \perp (BCGF)$ ?`, reponse: R`$(AB) \perp (BC)$ et $(AB) \perp (BF)$, deux droites sécantes de la face $BCGF$.` },
      { question: R`Deux droites perpendiculaires à un même plan sont…`, reponse: R`parallèles.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Un mât planté bien droit dans le sol est **vertical**. Il fait un angle droit avec la ligne du sol tracée à son pied, dans n'importe quelle direction. Il est aussi orthogonal à toutes les autres lignes du sol, même loin de lui.`,
      },
      { kind: 'subheading', text: 'Explorer : la porte et le sol' },
      {
        kind: 'para',
        text: R`Une porte tourne autour de l'axe de ses charnières. Pose une longue latte n'importe où sur le sol. On peut toujours tourner la porte pour que son bord du bas soit parallèle à la latte. Or le bord du bas est perpendiculaire à l'axe. Donc l'axe est orthogonal à la latte, quelle que soit sa place.`,
      },
      {
        kind: 'para',
        text: R`Boris pose une porte dans un vieux mur. Il pose son équerre le long du mur, entre le sol et le montant. L'angle est bien droit. Pourtant, une fois la porte posée, elle frotte sur le sol.`,
      },
      {
        kind: 'para',
        text: R`Que s'est-il passé ? L'axe était penché vers l'intérieur de la pièce. Une seule équerre ne voit pas ce défaut. Boris aurait dû vérifier l'angle droit dans **deux** directions : le long du mur, puis à travers le passage.`,
      },
      {
        kind: 'definition',
        label: 'Définition — droite perpendiculaire à un plan',
        items: [
          R`Une droite est **perpendiculaire à un plan** si et seulement si elle est orthogonale à toutes les droites incluses dans ce plan. On note $d \perp \alpha$.`,
          R`Elle perce le plan en un point, appelé le **pied de la perpendiculaire**. Ce **point de percée** est le seul point commun à la droite et au plan.`,
        ],
      },
      { kind: 'illustration', illustration: figDroitePlan },
      {
        kind: 'rappel',
        label: 'Deux propriétés admises',
        items: [
          R`Par un point donné, il passe une seule droite perpendiculaire à un plan donné.`,
          R`Par un point donné, il passe un seul plan perpendiculaire à une droite donnée.`,
        ],
      },
      {
        kind: 'intuition',
        label: 'Pourquoi deux droites suffisent ?',
        text: R`Un plan contient une infinité de droites : on ne peut pas toutes les vérifier. Heureusement, deux droites suffisent, si elles se coupent. C'est la leçon de la porte de Boris : deux équerres, posées dans deux directions différentes.`,
      },
      {
        kind: 'definition',
        label: 'Critère de perpendicularité d\'une droite et d\'un plan',
        items: [
          R`Une droite est perpendiculaire à un plan si et seulement si elle est orthogonale à deux droites sécantes de ce plan.`,
        ],
      },
      {
        kind: 'atelier',
        tag: 'droite-plan-widget',
        label: 'Manipule toi-même : deux équerres suffisent',
        caption:
          'Incline la droite d au-dessus du plan. L\'atelier mesure ses angles avec deux droites sécantes a et b du plan, puis avec une troisième droite c que tu fais tourner. Quand les deux premiers angles sont droits, regarde le troisième : il l\'est toujours.',
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le critère, sens « seulement si »',
        blocks: [
          { kind: 'para', text: R`**Hypothèses.** La droite $d$ est perpendiculaire au plan $\alpha$. Les droites $a$ et $b$ sont incluses dans $\alpha$ et sécantes.` },
          { kind: 'para', text: R`**Thèse.** $d$ est orthogonale à $a$ et à $b$.` },
          { kind: 'para', text: R`**Démonstration.** C'est la définition : $d$ est orthogonale à toutes les droites de $\alpha$, donc en particulier à $a$ et à $b$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le critère, cas de deux perpendiculaires en P',
        blocks: [
          { kind: 'para', text: R`**Hypothèses.** La droite $d$ perce le plan $\alpha$ en $P$. Les droites $a'$ et $b'$ sont incluses dans $\alpha$, se coupent en $P$, et $d \perp a'$, $d \perp b'$.` },
          { kind: 'para', text: R`**Thèse.** $d \perp \alpha$.` },
          { kind: 'para', text: R`**Idée.** Il faut montrer que $d$ est orthogonale à n'importe quelle droite $c$ de $\alpha$. Il suffit de le montrer pour la parallèle $c'$ à $c$ qui passe par $P$, car seule la direction compte.` },
          { kind: 'illustration', illustration: figDemoCritere },
          { kind: 'para', text: R`**Étape 1 — le décor.** Place deux points $Q$ et $R$ sur $d$, de part et d'autre de $P$, avec $|PQ| = |PR|$. Trace dans $\alpha$ une droite $e$ qui ne passe pas par $P$. Elle coupe $a'$, $b'$ et $c'$ en trois points $A$, $B$ et $C$.` },
          { kind: 'para', text: R`**Étape 2 —** $|QA| = |RA|$. Les triangles $QPA$ et $RPA$ ont un angle droit en $P$, car $d \perp a'$. Le côté $[PA]$ est commun et $|PQ| = |PR|$. Ils sont donc isométriques : $|QA| = |RA|$. De même, avec $b'$, on obtient $|QB| = |RB|$.` },
          { kind: 'para', text: R`**Étape 3 — deux angles égaux en** $B$. Les triangles $QAB$ et $RAB$ ont leurs trois côtés égaux deux à deux. Ils sont isométriques, donc $\widehat{QBA} = \widehat{RBA}$.` },
          { kind: 'para', text: R`Les angles $\widehat{QBC}$ et $\widehat{RBC}$ sont donc égaux aussi. Ils valent $\widehat{QBA}$ et $\widehat{RBA}$, ou leurs suppléments, selon la place de $C$ sur $e$.` },
          { kind: 'para', text: R`**Étape 4 —** $|QC| = |RC|$. Les triangles $QBC$ et $RBC$ ont un angle égal en $B$, compris entre des côtés de même longueur : $|QB| = |RB|$ et $[BC]$ commun. Ils sont isométriques, donc $|QC| = |RC|$.` },
          { kind: 'para', text: R`**Étape 5 — l'angle droit en** $P$. Les triangles $QPC$ et $RPC$ ont leurs trois côtés égaux deux à deux. Donc $\widehat{QPC} = \widehat{RPC}$. Or $Q$, $P$ et $R$ sont alignés : ces deux angles font ensemble $180^\circ$. Chacun vaut $90^\circ$.` },
          { kind: 'para', text: R`**Conclusion.** $d \perp c'$, donc $d$ est orthogonale à $c$. C'est vrai pour toute droite $c$ de $\alpha$ : $d \perp \alpha$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le critère, cas général',
        blocks: [
          { kind: 'para', text: R`**Hypothèses.** Les droites $a$ et $b$ sont incluses dans le plan $\alpha$ et sécantes. La droite $d$ est orthogonale à $a$ et à $b$.` },
          { kind: 'para', text: R`**Thèse.** $d \perp \alpha$.` },
          { kind: 'para', text: R`**Étape 1 —** $d$ **perce le plan.** Raisonnons par l'absurde. Si $d$ était parallèle à $\alpha$ ou incluse dans $\alpha$, il y aurait dans $\alpha$ une droite $d'$ parallèle à $d$. Alors $d'$ serait orthogonale à $a$ et à $b$.` },
          { kind: 'para', text: R`Mais $d'$, $a$ et $b$ sont dans le même plan $\alpha$. Deux droites d'un plan perpendiculaires à une même troisième sont parallèles : $a$ serait parallèle à $b$. C'est impossible, car $a$ et $b$ sont sécantes. Donc $d$ perce $\alpha$ en un point $P$.` },
          { kind: 'para', text: R`**Étape 2 — se ramener au premier cas.** Par $P$, trace dans $\alpha$ la parallèle $a'$ à $a$ et la parallèle $b'$ à $b$. Elles se coupent en $P$. Comme seule la direction compte, $d$ est orthogonale à $a'$ et à $b'$. Et comme elle les coupe en $P$, elle leur est perpendiculaire.` },
          { kind: 'para', text: R`**Conclusion.** Le premier cas s'applique : $d \perp \alpha$.` },
        ],
      },
      { kind: 'subheading', text: 'Deux conséquences utiles' },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — les perpendiculaires à une droite en un de ses points',
        blocks: [
          { kind: 'para', text: R`**Propriété.** Soit $P$ un point d'une droite $d$, et $\pi$ le plan perpendiculaire à $d$ qui passe par $P$. Toute droite $m$ perpendiculaire à $d$ en $P$ est incluse dans $\pi$.` },
          { kind: 'para', text: R`**Démonstration.** Les droites $d$ et $m$ se coupent en $P$ : elles forment un plan $\beta$. Ce plan $\beta$ coupe $\pi$ suivant une droite $m'$ qui passe par $P$.` },
          { kind: 'para', text: R`Comme $m'$ est incluse dans $\pi$, elle est perpendiculaire à $d$ en $P$. Dans le plan $\beta$, $m$ et $m'$ sont donc deux perpendiculaires à $d$ au même point $P$. Dans un plan, il n'y en a qu'une : $m = m'$, et $m$ est incluse dans $\pi$.` },
        ],
      },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — deux droites perpendiculaires à un même plan sont parallèles',
        blocks: [
          { kind: 'para', text: R`**Hypothèses.** Les droites $d_1$ et $d_2$ sont perpendiculaires au plan $\alpha$, avec pour pieds $P_1$ et $P_2$.` },
          { kind: 'para', text: R`**Thèse.** $d_1 \parallel d_2$.` },
          { kind: 'para', text: R`**Étape 1.** Par $P_2$, trace la parallèle $d'$ à $d_1$. Comme seule la direction compte, $d'$ est orthogonale à toutes les droites de $\alpha$, comme $d_1$. Donc $d' \perp \alpha$.` },
          { kind: 'para', text: R`**Étape 2.** Les droites $d_2$ et $d'$ passent par $P_2$ et sont perpendiculaires à $\alpha$. Par un point, il ne passe qu'une perpendiculaire à un plan : $d_2 = d'$. Donc $d_2 \parallel d_1$.` },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — montrer qu\'une droite est perpendiculaire à un plan',
        items: [
          R`Choisis dans le plan **deux droites sécantes** bien connues : arêtes, diagonales, hauteurs, médianes…`,
          R`Montre que la droite est orthogonale à chacune d'elles (angle droit d'un rectangle, d'un triangle isocèle, diagonales d'un carré…).`,
          R`Conclus par le critère. Pour montrer qu'une droite n'est **pas** perpendiculaire au plan, une seule droite du plan non orthogonale suffit.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'Une arête perpendiculaire à une face du cube',
        formula: R`Dans le cube $ABCDEFGH$, montre que $(AB)$ est perpendiculaire au plan de la face $BCGF$. Déduis-en que $ABGH$ est un rectangle.`,
        steps: [
          { tag: 'deux droites sécantes', text: R`Dans la face $BCGF$, $(BC)$ et $(BF)$ se coupent en $B$.` },
          { tag: 'angles droits', text: R`Les faces $ABCD$ et $ABFE$ sont des carrés : $(AB) \perp (BC)$ et $(AB) \perp (BF)$.` },
          { tag: 'critère', text: R`$(AB)$ est orthogonale à deux droites sécantes de $(BCGF)$ : $(AB) \perp (BCGF)$.` },
          { tag: 'conséquence', text: R`$(BG)$ est incluse dans $(BCGF)$, donc $(AB) \perp (BG)$. Le quadrilatère $ABGH$ a deux côtés opposés parallèles et de même longueur, et un angle droit en $B$.` },
        ],
        result: { tag: 'conclusion', text: R`$(AB) \perp (BCGF)$, et $ABGH$ est un rectangle. Le même raisonnement montre que $BDHF$ et $ACGE$ sont des rectangles.` },
      },
      {
        kind: 'exemple',
        badge: 'Une pyramide régulière à base carrée',
        formula: R`$SABCD$ est une pyramide régulière à base carrée : $S$ est à la même distance des quatre sommets $A$, $B$, $C$, $D$. $O$ est le centre de la base et $M$ le milieu de $[AD]$. Montre que $(AD) \perp (SOM)$.`,
        steps: [
          { tag: 'première droite', text: R`$|SA| = |SD|$ : le triangle $SAD$ est isocèle en $S$. Sa médiane $(SM)$ est aussi une hauteur : $(SM) \perp (AD)$.` },
          { tag: 'deuxième droite', text: R`$O$ est le centre du carré : $|OA| = |OD|$. Le triangle $OAD$ est isocèle en $O$, donc $(OM) \perp (AD)$.` },
          { tag: 'critère', text: R`$(SM)$ et $(OM)$ sont deux droites du plan $(SOM)$, sécantes en $M$. Toutes deux sont perpendiculaires à $(AD)$.` },
        ],
        result: { tag: 'conclusion', text: R`$(AD) \perp (SOM)$.` },
        illustration: figPyramide,
      },
      {
        kind: 'exempleLibre',
        label: 'Pour aller plus loin — le théorème des trois perpendiculaires',
        blocks: [
          { kind: 'para', text: R`**Énoncé.** Par un point $P$, on mène deux droites. La première est perpendiculaire à un plan $\alpha$. La seconde est perpendiculaire à une droite $d$ de $\alpha$. Alors $d$ est perpendiculaire au plan des deux perpendiculaires.` },
          { kind: 'illustration', illustration: figTroisPerp },
          { kind: 'para', text: R`**Cas 1 :** $P$ **est hors du plan** $\alpha$. La perpendiculaire à $\alpha$ perce le plan en $H$. La perpendiculaire à $d$ coupe $d$ en $Q$. On a $(PH) \perp \alpha$, donc $(PH)$ est orthogonale à $d$, qui est dans $\alpha$. Et $(PQ) \perp d$ par hypothèse.` },
          { kind: 'para', text: R`Les droites $(PH)$ et $(PQ)$ se coupent en $P$. Par le critère, $d \perp (PHQ)$. En particulier, $(HQ) \perp d$ : depuis le pied $H$, on retrouve le même point $Q$ de $d$. Si $H$ est sur $d$, alors $Q = H$ et il n'y a qu'une droite : ce cas est sans intérêt.` },
          { kind: 'para', text: R`**Cas 2 :** $P$ **est dans le plan** $\alpha$. La perpendiculaire $p$ à $\alpha$ en $P$ est orthogonale à $d$. La seconde droite $q$ est perpendiculaire à $d$ et passe par $P$. Si $q$ est différente de $p$, les deux droites se coupent en $P$. Par le critère, $d$ est perpendiculaire au plan $(p, q)$.` },
        ],
      },
      {
        kind: 'historique',
        titre: "Euclide et les deux droites qui suffisent",
        text: R`Vers 300 avant notre ère, à Alexandrie, **Euclide** écrit les **Éléments**, treize livres de géométrie. Le livre XI parle de l'espace. Sa définition est presque la nôtre. Une droite est perpendiculaire à un plan si elle fait un angle droit avec toutes les droites du plan qui passent par son pied. Juste après, Euclide démontre une première forme de notre critère. Une droite perpendiculaire à deux droites sécantes, en leur point commun, est perpendiculaire à leur plan. C'est la proposition 4 du livre XI. Pendant plus de deux mille ans, les élèves ont appris la géométrie dans ce livre.`,
        image: {
          src: '/images/historique/euclid.jpg',
          alt: "Détail de L'École d'Athènes représentant Euclide",
          caption:
            "Détail de L'École d'Athènes (1509–1511) de Raphaël, traditionnellement identifié comme Euclide — l'identification exacte de cette figure reste débattue par les historiens de l'art.",
        },
      },
      {
        kind: 'application',
        titre: "Le niveau à deux bulles du poseur de poteaux",
        text: R`Pour planter un poteau de clôture bien droit, un niveau à bulle posé sur une seule face ne suffit pas. Le poteau peut encore pencher dans l'autre direction, comme la porte de Boris. Les poseurs utilisent donc un niveau spécial, qui s'accroche au coin du poteau. Il porte deux fioles à bulle, sur deux faces à angle droit. La première vérifie que le poteau ne penche ni à gauche ni à droite. La seconde vérifie qu'il ne penche ni en avant ni en arrière. Le poteau fait alors un angle droit avec deux droites horizontales sécantes : les directions des deux faces. D'après le critère, il est perpendiculaire au sol horizontal.`,
        domaines: ['Construction', 'Bricolage'],
      },
      carte127,
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════════════════════
  // Point 3 — synthèse 3 (9.4) démontrée, exploration 4 A 1 (tétraèdre régulier), exercices 7 et 8.
  {
    id: 'critere-droites-orthogonales',
    number: 3,
    title: 'Critère d\'orthogonalité de deux droites',
    kicker: 'deux droites sont orthogonales quand l\'une est dans un plan perpendiculaire à l\'autre',
    titreCourt: 'Critère d\'orthogonalité',
    partie: 'Droites orthogonales, droite perpendiculaire à un plan',
    essentiel: [
      R`**Critère** : deux droites sont orthogonales si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre.`,
      R`Pour montrer que $a \perp b$, on cherche un plan qui contient $a$ et qui est perpendiculaire à $b$. On le montre avec deux droites sécantes de ce plan.`,
    ],
    enTroisPhrases: [
      R`Ce point donne un outil pour montrer que deux droites gauches sont orthogonales.`,
      R`On cherche un plan qui contient l'une et qui est perpendiculaire à l'autre.`,
      R`Pour ce plan, on vérifie deux droites sécantes avec le critère du point précédent.`,
    ],
    cartes: [
      { question: R`Énonce le critère d'orthogonalité de deux droites.`, reponse: R`Deux droites sont orthogonales si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre.` },
      { question: R`Dans un tétraèdre régulier $SABC$, comment sont les arêtes opposées $[AB]$ et $[SC]$ ?`, reponse: R`Gauches et orthogonales : $(AB)$ est perpendiculaire au plan $(SCM)$, où $M$ est le milieu de $[AB]$.` },
      { question: R`Dans un cube, pourquoi la diagonale $(HB)$ est-elle orthogonale à $(EG)$ ?`, reponse: R`$(EG) \perp (HF)$ et $(EG) \perp (HD)$ : $(EG)$ est perpendiculaire au plan $(DBFH)$, qui contient $(HB)$.` },
    ],
    blocks: [
      {
        kind: 'para',
        text: R`Pour montrer que deux droites gauches sont orthogonales, il faut parfois tracer une parallèle hors du solide. Le critère de ce point évite ce détour : on cherche un **plan**.`,
      },
      {
        kind: 'definition',
        label: 'Critère d\'orthogonalité de deux droites',
        items: [R`Deux droites sont orthogonales si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre.`],
      },
      { kind: 'illustration', illustration: figCritereOrtho },
      {
        kind: 'exempleLibre',
        label: 'Démonstration — le critère d\'orthogonalité de deux droites',
        blocks: [
          { kind: 'para', text: R`**Condition nécessaire.** Hypothèse : $a$ et $b$ sont orthogonales. Thèse : il existe un plan $\alpha$ qui contient $a$ et qui est perpendiculaire à $b$.` },
          { kind: 'para', text: R`**Étape 1 — construire le plan.** Prends un point $P$ sur $a$. Par $P$, trace la parallèle $b'$ à $b$. Les droites $a$ et $b'$ se coupent en $P$ : elles forment un plan $\beta$. Par $P$, trace la perpendiculaire $d$ à $\beta$. Enfin, $\alpha$ est le plan formé par $a$ et $d$.` },
          { kind: 'para', text: R`**Étape 2 —** $b$ **est orthogonale à** $d$. On a $d \perp \beta$ et $b' \subset \beta$, donc $d$ est perpendiculaire à $b'$ en $P$. Comme $b \parallel b'$, $d$ est orthogonale à $b$.` },
          { kind: 'para', text: R`**Étape 3 — conclure.** $b$ est orthogonale à $a$ (hypothèse) et à $d$. Les droites $a$ et $d$ sont dans $\alpha$ et se coupent en $P$. Par le critère de perpendicularité, $b \perp \alpha$.` },
          { kind: 'para', text: R`**Condition suffisante.** Hypothèses : $a \subset \alpha$ et $b \perp \alpha$. Thèse : $a \perp b$. C'est la définition : $b$ est orthogonale à toutes les droites de $\alpha$, donc à $a$.` },
        ],
      },
      {
        kind: 'methode',
        label: 'Méthode — montrer que deux droites sont orthogonales',
        items: [
          R`Cherche un plan $\alpha$ qui contient la première droite $a$ et qui « semble » perpendiculaire à la seconde $b$.`,
          R`Montre que $b \perp \alpha$ : trouve deux droites sécantes de $\alpha$ orthogonales à $b$.`,
          R`Conclus : $a \subset \alpha$ et $b \perp \alpha$, donc $a \perp b$.`,
        ],
      },
      {
        kind: 'exemple',
        badge: 'Un tétraèdre et deux triangles isocèles',
        formula: R`Dans le tétraèdre $MNPQ$, le triangle $MNP$ est isocèle en $P$ et le triangle $MNQ$ est isocèle en $Q$. Montre que $(PQ)$ est orthogonale à $(MN)$.`,
        steps: [
          { tag: 'le milieu', text: R`Soit $I$ le milieu de $[MN]$. Dans un triangle isocèle, la médiane issue du sommet principal est aussi une hauteur.` },
          { tag: 'deux perpendiculaires', text: R`$|PM| = |PN|$, donc $(PI) \perp (MN)$. $|QM| = |QN|$, donc $(QI) \perp (MN)$.` },
          { tag: 'un plan', text: R`$(PI)$ et $(QI)$ se coupent en $I$ : elles forment le plan $(PQI)$. Par le critère de perpendicularité, $(MN) \perp (PQI)$.` },
          { tag: 'critère', text: R`$(PQ)$ est incluse dans le plan $(PQI)$, perpendiculaire à $(MN)$.` },
        ],
        result: { tag: 'conclusion', text: R`$(PQ) \perp (MN)$ : ces deux arêtes opposées sont orthogonales.` },
        illustration: figTetra7,
      },
      {
        kind: 'para',
        text: R`Un **tétraèdre** régulier $SABC$ a ses six arêtes de même longueur : ses quatre faces sont des triangles équilatéraux. Prends deux arêtes opposées, par exemple $[AB]$ et $[SC]$. Les triangles $ABS$ et $ABC$ sont isocèles en $S$ et en $C$. L'exemple ci-dessus s'applique : $(SC) \perp (AB)$.`,
      },
      {
        kind: 'astuce',
        label: 'À retenir',
        text: R`Dans un tétraèdre régulier, deux arêtes opposées sont gauches et orthogonales.`,
      },
      {
        kind: 'exempleLibre',
        label: 'Exemple résolu — un cube de 4 cm et sa diagonale',
        blocks: [
          { kind: 'para', text: R`On considère un cube $ABCDEFGH$ d'arête $4$ cm. Le point $O$ est le centre de la face du dessus $EFGH$.` },
          { kind: 'illustration', illustration: figCube8 },
          { kind: 'para', text: R`**a)** $(OD)$ **est la droite commune aux plans** $(EDG)$ **et** $(HDB)$. Le point $D$ est dans les deux plans. $O$ est le milieu de $[EG]$, donc il est dans $(EDG)$. $O$ est aussi le milieu de $[HF]$, et le plan $(HDB)$ contient $F$ : c'est le plan du rectangle $DBFH$. Donc $O$ est dans les deux plans. Deux points communs distincts donnent la droite commune : $(OD)$.` },
          { kind: 'para', text: R`**b)** $(HB) \perp (OD)$. Dessine le rectangle $DBFH$ en vraie grandeur. $[DB]$ est une diagonale de carré : $|DB| = 4\sqrt{2}$ cm. Et $|BF| = 4$ cm.` },
          { kind: 'illustration', illustration: figRectangle8 },
          { kind: 'para', text: R`Place un repère dans ce rectangle : $D(0\,;0)$, $B(4\sqrt{2}\,;0)$, $H(0\,;4)$ et $O(2\sqrt{2}\,;4)$. La pente de $(HB)$ vaut $\dfrac{-4}{4\sqrt{2}} = -\dfrac{1}{\sqrt{2}}$. Celle de $(OD)$ vaut $\dfrac{4}{2\sqrt{2}} = \sqrt{2}$.` },
          { kind: 'para', text: R`Le produit des pentes vaut $-\dfrac{1}{\sqrt{2}} \cdot \sqrt{2} = -1$. Les droites $(HB)$ et $(OD)$ sont donc perpendiculaires.` },
          { kind: 'para', text: R`**c)** $(HB) \perp (DEG)$. D'abord, $(EG) \perp (HF)$ : ce sont les diagonales du carré $EFGH$. Ensuite, $(HD)$ est perpendiculaire à la face du dessus, donc $(EG) \perp (HD)$. Ainsi $(EG)$ est perpendiculaire au plan $(DBFH)$, qui contient $(HB)$. Par le critère d'orthogonalité, $(EG) \perp (HB)$.` },
          { kind: 'para', text: R`Enfin, $(HB)$ est orthogonale à $(EG)$ et à $(OD)$. Ces deux droites du plan $(DEG)$ se coupent en $O$. Par le critère de perpendicularité, $(HB) \perp (DEG)$.` },
        ],
      },
      {
        kind: 'para',
        text: R`Ce résultat est général : dans un cube, une diagonale est perpendiculaire au plan des trois sommets voisins de l'une de ses extrémités. Tu le retrouveras au point [[#plan-mediateur]] avec un autre outil, le plan médiateur.`,
      },
      {
        kind: 'historique',
        titre: "Le tétraèdre, un des cinq solides de Platon",
        text: R`Le tétraèdre régulier de ce point est un solide très ancien. Vers 360 avant notre ère, le philosophe grec **Platon** l'associe au feu, dans son livre **Timée**. Le cube y représente la terre. Platon cite cinq solides dont toutes les faces sont des polygones réguliers identiques : tétraèdre, cube, octaèdre, dodécaèdre et icosaèdre. Ce sont les « solides de Platon ». À la fin de ses **Éléments**, Euclide les construit un par un. Puis il démontre qu'il n'en existe pas d'autre. Aujourd'hui, les dés des jeux de rôle ont souvent ces cinq formes.`,
      },
    ],
  },
]

export const recapItemsDroites: string[] = [
  R`**Droites orthogonales** : $a \perp b$ si la parallèle à l'une, menée par un point de l'autre, est perpendiculaire à cette autre. Perpendiculaires $=$ orthogonales et sécantes.`,
  R`**Droite perpendiculaire à un plan** : $d \perp \alpha$ si $d$ est orthogonale à toutes les droites de $\alpha$. Critère : orthogonale à deux droites **sécantes** de $\alpha$.`,
  R`Par un point, une seule droite perpendiculaire à un plan, et un seul plan perpendiculaire à une droite. Deux droites perpendiculaires à un même plan sont parallèles.`,
  R`**Critère d'orthogonalité** : $a \perp b$ si et seulement si l'une est incluse dans un plan perpendiculaire à l'autre.`,
]

export const formulaireGroupesDroites: FormulaireGroupe[] = [
  {
    title: 'Droites et plans perpendiculaires',
    formulas: [
      { text: R`$a \perp b$ : la parallèle à $a$ menée par un point de $b$ est perpendiculaire à $b$.`, condition: R`Perpendiculaires $=$ orthogonales et coplanaires.` },
      { text: R`$d \perp \alpha$ $\iff$ $d$ est orthogonale à deux droites sécantes de $\alpha$.` },
      { text: R`$a \perp b$ $\iff$ l'une est incluse dans un plan perpendiculaire à l'autre.` },
      { text: R`$d_1 \perp \alpha$ et $d_2 \perp \alpha$ $\implies$ $d_1 \parallel d_2$.` },
    ],
  },
]
