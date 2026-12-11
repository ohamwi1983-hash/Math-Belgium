/**
 * Traceur 3D — lot 3 des traceurs (11/12/2026, propositions 3D 3 à 7 retenues par le professeur) — partie PURE (aucun DOM).
 *
 * - Ombre au soleil (4e, comme le générateur gen41, lu sans y toucher) : rayons parallèles de direction réglée par deux curseurs
 *   (α : hauteur du soleil au-dessus de l'horizon, θ : direction d'où vient la lumière), ombre au sol de chaque sommet construite
 *   comme au corrigé (pied X₀, rayon d ∥ rayons par le sommet X, trace au sol d′ ∥ ombres par le pied, X′ = d ∩ d′), ombre du
 *   solide = enveloppe de la base et des ombres des sommets.
 * - Trois plans (systèmes 3 × 3) : rang du système en fractions EXACTES (BigInt) quand les coefficients sont rationnels ; un point,
 *   une droite, aucun point (plans parallèles ou prisme), un plan — la nature dite en mots.
 * - Deux droites : sécantes, parallèles, confondues, gauches ; perpendiculaire commune, ses pieds, la distance (exacte si simple).
 * - Patron : dépliage ANIMÉ d'un polyèdre (arbre des faces : chaque face tourne autour de l'arête qui la relie à sa face mère,
 *   d'un angle t·(π − angle dièdre)) ; cylindre (surface latérale déroulée puis couchée, disques attachés) et cône (surface
 *   latérale ouverte sur son plan tangent puis couchée) ; à 100 % tout est au sol.
 *
 * Repère du cours : x vers l'observateur, y vers la droite, z vers le haut.
 */
import type { Solide3D } from '../../entrainement/4e/core/geometrieEspace.types'
import type { Parametre } from './traceurEnrichi'
import type { P2, Primitive, V } from './espace'
import type { SolideCourbe } from './solidesEspace'

// ---------- outils ----------

const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z })
const sub = (a: V, b: V): V => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
const mul = (a: V, k: number): V => ({ x: a.x * k, y: a.y * k, z: a.z * k })
const dot = (a: V, b: V) => a.x * b.x + a.y * b.y + a.z * b.z
const cross = (a: V, b: V): V => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x })
const norm = (a: V) => Math.sqrt(dot(a, a))
const unit = (a: V): V => {
  const m = norm(a)
  return m < 1e-15 ? { x: 0, y: 0, z: 0 } : mul(a, 1 / m)
}
const rad = (d: number) => (d * Math.PI) / 180
const centre = (pts: V[]): V => mul(pts.reduce((a, b) => add(a, b), { x: 0, y: 0, z: 0 }), 1 / Math.max(1, pts.length))

/** Nombre en texte court (« 2,5 », « −1 »). */
export function texteCourt(v: number, dec = 2): string {
  const f = 10 ** dec
  const w = Math.round(v * f) / f
  return String(w === 0 ? 0 : w).replace('.', ',').replace('-', '−')
}

/** Paramètre valide (lecture tolérante). */
const paramOk = (p: Parametre | undefined) => !!p && [p.v, p.min, p.max, p.pas].every((x) => typeof x === 'number' && Number.isFinite(x)) && p.pas > 0 && p.max > p.min
/** Animation valide : nom d'un paramètre, début fini. */
const animationOk = (a: unknown, params: Record<string, Parametre>) => a === undefined || a === null || (typeof a === 'object' && typeof (a as { nom: unknown }).nom === 'string' && !!params[(a as { nom: string }).nom] && Number.isFinite((a as { debut: unknown }).debut))

// ---------- fractions exactes (BigInt) ----------

export interface Q {
  n: bigint
  d: bigint
}
const absB = (a: bigint) => (a < 0n ? -a : a)
const pgcdB = (a: bigint, b: bigint): bigint => {
  a = absB(a)
  b = absB(b)
  while (b) [a, b] = [b, a % b]
  return a
}
export function q(n: bigint, d = 1n): Q {
  if (d === 0n) throw new Error('division par zéro')
  if (d < 0n) [n, d] = [-n, -d]
  const g = pgcdB(n, d) || 1n
  return { n: n / g, d: d / g }
}
const qAdd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d)
const qSub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d)
const qMul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d)
const qDiv = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n)
const qNum = (a: Q) => Number(a.n) / Number(a.d)

/** Fraction d'un nombre décimal (dénominateur ≤ 10 000, à 1e-9 près) ; null s'il n'est pas « rationnel simple ». */
export function versQ(x: number): Q | null {
  if (!Number.isFinite(x)) return null
  if (Number.isInteger(x) && Math.abs(x) < 1e12) return q(BigInt(x))
  // Fractions continues.
  let [h0, h1, k0, k1] = [0, 1, 1, 0]
  let r = x
  for (let i = 0; i < 30; i++) {
    const a = Math.floor(r)
    ;[h0, h1] = [h1, a * h1 + h0]
    ;[k0, k1] = [k1, a * k1 + k0]
    if (k1 > 10000) return null
    if (Math.abs(x - h1 / k1) < 1e-9 * Math.max(1, Math.abs(x))) return Math.abs(h1) < 1e12 ? q(BigInt(h1), BigInt(k1)) : null
    const f = r - a
    if (f < 1e-12) break
    r = 1 / f
  }
  return null
}

/** Texte d'une fraction (« 1/3 », « −2 », « 2,5 » si décimale courte). */
export function texteQ(a: Q): string {
  const neg = a.n < 0n
  const n = absB(a.n)
  if (a.d === 1n) return `${neg ? '−' : ''}${n}`
  // Décimal court (dénominateur 2^i·5^j ≤ 1000).
  let d = a.d
  for (const p of [2n, 5n]) while (d % p === 0n) d /= p
  if (d === 1n && a.d <= 1000n) return texteCourt(qNum(a), 3)
  return `${neg ? '−' : ''}${n}/${a.d}`
}
/** LaTeX d'une fraction. */
export function latexQ(a: Q): string {
  const neg = a.n < 0n
  const n = absB(a.n)
  if (a.d === 1n) return `${neg ? '-' : ''}${n}`
  let d = a.d
  for (const p of [2n, 5n]) while (d % p === 0n) d /= p
  if (d === 1n && a.d <= 1000n) return texteCourt(qNum(a), 3).replace('−', '-').replace(',', '{,}')
  return `${neg ? '-' : ''}\\frac{${n}}{${a.d}}`
}

/** √(N/D) exacte (« 2√6/3 ») quand c'est simple ; sinon null. */
export function racineQ(a: Q): { texte: string; latex: string } | null {
  if (a.n < 0n) return null
  if (a.n === 0n) return { texte: '0', latex: '0' }
  const M = a.n * a.d
  if (M > 1_000_000_000_000n) return null
  // M = c²·b, b sans facteur carré.
  let c = 1n
  let b = M
  for (let f = 2n; f * f <= b; f++) while (b % (f * f) === 0n) {
    b /= f * f
    c *= f
  }
  // √(N/D) = √(N·D)/D = c√b / D.
  const g = pgcdB(c, a.d)
  const cc = c / g
  const dd = a.d / g
  if (b === 1n) {
    const v = q(cc, dd)
    return { texte: texteQ(v), latex: latexQ(v) }
  }
  const coef = cc === 1n ? '' : `${cc}`
  return dd === 1n ? { texte: `${coef}√${b}`, latex: `${coef}\\sqrt{${b}}` } : { texte: `${coef}√${b}/${dd}`, latex: `\\frac{${coef}\\sqrt{${b}}}{${dd}}` }
}

/** Longueur : exacte si simple (« 2√6/3 ≈ 1,63 », « 4 »), sinon « ≈ 1,63 ». */
export function texteDistance(v: number, exacte: Q | null): { texte: string; latex: string } {
  const r = exacte ? racineQ(exacte) : null
  const approx = texteCourt(v)
  if (r) {
    const decimal = !r.texte.includes('√') && !r.texte.includes('/')
    return decimal ? r : { texte: `${r.texte} ≈ ${approx}`, latex: `${r.latex} \\approx ${approx.replace('−', '-').replace(',', '{,}')}` }
  }
  return { texte: `≈ ${approx}`, latex: `\\approx ${approx.replace('−', '-').replace(',', '{,}')}` }
}

// ---------- ombre au soleil ----------

/** Ombre au soleil : α (hauteur du soleil, degrés au-dessus de l'horizon), θ (direction d'où vient la lumière, degrés :
 * 0 = devant (vers l'observateur, x), 90 = à droite (y), 180 = derrière, 270 = à gauche) — curseurs animables (`debut` : même
 * instant sur les deux écrans). `construction` : pieds, rayons et traces au sol (comme au corrigé de gen41). `piquet` : un bâton
 * vertical [P₀P] (pied (x ; y), hauteur h), seul ou à côté du solide. */
export interface SoleilEspace {
  id: string
  params: Record<string, Parametre>
  animation?: { nom: string; debut: number } | null
  construction?: boolean
  piquet?: { x: number; y: number; h: number } | null
}
export const NOMS_SOLEIL = ['α', 'θ'] as const
export function nouveauSoleil(id: string, piquet: SoleilEspace['piquet'] = null): SoleilEspace {
  return { id, params: { α: { v: 40, min: 15, max: 80, pas: 1 }, θ: { v: 240, min: 0, max: 360, pas: 5 } }, animation: null, construction: true, ...(piquet ? { piquet } : {}) }
}
export function soleilValide(s: unknown): s is SoleilEspace {
  if (!s || typeof s !== 'object') return false
  const p = (s as SoleilEspace).params
  if (!p || typeof p !== 'object' || !NOMS_SOLEIL.every((k) => paramOk(p[k]))) return false
  if (!animationOk((s as SoleilEspace).animation, p)) return false
  const pq = (s as SoleilEspace).piquet
  return pq === undefined || pq === null || (typeof pq === 'object' && [pq.x, pq.y, pq.h].every((x) => typeof x === 'number' && Number.isFinite(x)) && pq.h > 0)
}

/** Direction des rayons (du soleil vers le sol) : (−cos α cos θ ; −cos α sin θ ; −sin α). */
export function directionRayons(alpha: number, theta: number): V {
  const a = rad(alpha)
  const t = rad(theta)
  return { x: -Math.cos(a) * Math.cos(t), y: -Math.cos(a) * Math.sin(t), z: -Math.sin(a) }
}
/** Ombre au sol (z = 0) du point p : intersection du rayon issu de p avec le sol. */
export function ombrePoint(p: V, d: V): V {
  const t = -p.z / d.z
  return { x: p.x + t * d.x, y: p.y + t * d.y, z: 0 }
}
/** Longueur de l'ombre d'un segment vertical de hauteur h : h / tan α. */
export const longueurOmbre = (h: number, alpha: number) => h / Math.tan(rad(alpha))

/** Enveloppe convexe au sol (plan xy), sens trigonométrique ; points confondus retirés. */
export function enveloppe2D(points: V[]): V[] {
  const pts = points.map((p) => ({ x: p.x, y: p.y, z: 0 })).sort((a, b) => a.x - b.x || a.y - b.y)
  const u: V[] = []
  for (const p of pts) if (!u.length || Math.hypot(p.x - u[u.length - 1].x, p.y - u[u.length - 1].y) > 1e-9) u.push(p)
  if (u.length < 3) return u
  const c = (o: V, a: V, b: V) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const bas: V[] = []
  for (const p of u) {
    while (bas.length >= 2 && c(bas[bas.length - 2], bas[bas.length - 1], p) <= 1e-12) bas.pop()
    bas.push(p)
  }
  const haut: V[] = []
  for (let i = u.length - 1; i >= 0; i--) {
    const p = u[i]
    while (haut.length >= 2 && c(haut[haut.length - 2], haut[haut.length - 1], p) <= 1e-12) haut.pop()
    haut.push(p)
  }
  return [...bas.slice(0, -1), ...haut.slice(0, -1)]
}
/** Aire d'un polygone au sol. */
export function aire2D(pts: V[]): number {
  let s = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    s += a.x * b.y - b.x * a.y
  }
  return Math.abs(s) / 2
}

/** Points d'un solide rond pour son ombre (cercles des bases, sommet, sphère échantillonnée). */
export function pointsOmbreCourbe(sc: SolideCourbe): V[] {
  const cercle = (c: V, r: number, n = 72) => Array.from({ length: n }, (_, i) => ({ x: c.x + r * Math.cos((2 * Math.PI * i) / n), y: c.y + r * Math.sin((2 * Math.PI * i) / n), z: c.z }))
  if (sc.genre === 'cylindre') return [...cercle(sc.c, sc.r), ...cercle(add(sc.c, { x: 0, y: 0, z: sc.h }), sc.r)]
  if (sc.genre === 'cone') return [...cercle(sc.c, sc.r), add(sc.c, { x: 0, y: 0, z: sc.h })]
  if (sc.genre === 'sphere') {
    const pts: V[] = []
    for (let i = 0; i <= 24; i++) {
      const f = -Math.PI / 2 + (Math.PI * i) / 24
      for (let j = 0; j < 48; j++) {
        const t = (2 * Math.PI * j) / 48
        pts.push({ x: sc.c.x + sc.r * Math.cos(f) * Math.cos(t), y: sc.c.y + sc.r * Math.cos(f) * Math.sin(t), z: sc.c.z + sc.r * Math.sin(f) })
      }
    }
    return pts
  }
  return []
}

export interface SommetOmbre {
  nom: string
  sommet: V
  pied: V
  nomPied: string
  ombre: V
}
export interface OmbreCalculee {
  d: V
  /** Contour de l'ombre du solide (enveloppe), vide sans solide. */
  contour: V[]
  /** Sommets hors sol : sommet, pied, ombre (construction du corrigé). */
  sommets: SommetOmbre[]
  /** Pyramide : diagonales de la base (le pied du sommet S est le centre O de la base). */
  diagonales: [V, V][]
  piquet: SommetOmbre | null
}

/** Ombre du solide (sommets des polyèdres ; points échantillonnés d'un solide rond) et du piquet. */
export function calculerOmbre(alpha: number, theta: number, solide: Solide3D | null, sorte: string | null, courbe: SolideCourbe | null, nommes: Record<string, V>, piquet: SoleilEspace['piquet'], nomPiquet = 'P'): OmbreCalculee {
  const d = directionRayons(alpha, theta)
  const sommets: SommetOmbre[] = []
  const diagonales: [V, V][] = []
  let pts: V[] = []
  if (solide) {
    pts = Object.values(solide.sommets)
    const base = Object.entries(solide.sommets).filter(([, p]) => Math.abs(p.z) < 1e-9)
    for (const [nom, p] of Object.entries(solide.sommets)) {
      if (p.z < 1e-9) continue
      // Pied : le point du sol à la verticale du sommet (un coin de la base, ou le centre O de la base de la pyramide).
      const pied = { x: p.x, y: p.y, z: 0 }
      const coin = base.find(([, b]) => Math.hypot(b.x - p.x, b.y - p.y) < 1e-9)
      let nomPied = coin ? coin[0] : `${nom}₀`
      if (sorte === 'pyramide' && nom === 'S') {
        nomPied = 'O'
        const [A, B, C, D] = ['A', 'B', 'C', 'D'].map((n) => solide.sommets[n])
        if (A && B && C && D) diagonales.push([A, C], [B, D])
      }
      sommets.push({ nom, sommet: p, pied, nomPied, ombre: ombrePoint(p, d) })
    }
  } else if (courbe) {
    pts = pointsOmbreCourbe(courbe)
    for (const [nom, p] of Object.entries(nommes)) {
      if (p.z < 1e-9 || courbe.genre === 'sphere') continue
      // Cylindre : O′ au-dessus de O ; cône : S au-dessus de O (pied = le centre de la base).
      sommets.push({ nom, sommet: p, pied: { x: p.x, y: p.y, z: 0 }, nomPied: 'O', ombre: ombrePoint(p, d) })
    }
  }
  const contour = pts.length ? enveloppe2D(pts.map((p) => (p.z < 1e-9 ? { x: p.x, y: p.y, z: 0 } : ombrePoint(p, d)))) : []
  const pq = piquet ? { x: piquet.x, y: piquet.y, z: piquet.h } : null
  return { d, contour, sommets, diagonales, piquet: pq ? { nom: nomPiquet, sommet: pq, pied: { x: pq.x, y: pq.y, z: 0 }, nomPied: `${nomPiquet}₀`, ombre: ombrePoint(pq, d) } : null }
}

// ---------- trois plans (système 3 × 3) ----------

/** Trois plans tapés par leur équation (saisie gardée telle quelle, jamais filtrée ; lue à chaque dessin). */
export interface SystemeEspace {
  saisies: [string, string, string]
  cache?: boolean
}
export function systemeValide(s: unknown): s is SystemeEspace {
  return !!s && typeof s === 'object' && Array.isArray((s as SystemeEspace).saisies) && (s as SystemeEspace).saisies.length === 3 && (s as SystemeEspace).saisies.every((x) => typeof x === 'string')
}

type Eq = [number, number, number, number]
interface Champ<T> {
  zero: T
  add: (a: T, b: T) => T
  sub: (a: T, b: T) => T
  mul: (a: T, b: T) => T
  div: (a: T, b: T) => T
  nul: (a: T) => boolean
  num: (a: T) => number
}
const CHAMP_Q: Champ<Q> = { zero: q(0n), add: qAdd, sub: qSub, mul: qMul, div: qDiv, nul: (a) => a.n === 0n, num: qNum }
const CHAMP_R: Champ<number> = { zero: 0, add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b, nul: (a) => Math.abs(a) < 1e-9, num: (a) => a }

/** Forme échelonnée réduite (Gauss-Jordan) ; colonnes pivots. */
function echelonner<T>(m: T[][], k: Champ<T>, colonnes: number): { r: T[][]; pivots: number[] } {
  const r = m.map((l) => l.slice())
  const pivots: number[] = []
  let ligne = 0
  for (let c = 0; c < colonnes && ligne < r.length; c++) {
    // Pivot : la plus grande valeur absolue (réels) ou le premier non nul (fractions).
    let p = -1
    for (let i = ligne; i < r.length; i++) if (!k.nul(r[i][c]) && (p < 0 || Math.abs(k.num(r[i][c])) > Math.abs(k.num(r[p][c])))) p = i
    if (p < 0) continue
    ;[r[ligne], r[p]] = [r[p], r[ligne]]
    const piv = r[ligne][c]
    r[ligne] = r[ligne].map((x) => k.div(x, piv))
    for (let i = 0; i < r.length; i++) {
      if (i === ligne || k.nul(r[i][c])) continue
      const f = r[i][c]
      r[i] = r[i].map((x, j) => k.sub(x, k.mul(f, r[ligne][j])))
    }
    pivots.push(c)
    ligne++
  }
  return { r, pivots }
}

export type NatureSysteme =
  | { sorte: 'point'; point: V; exact: Q[] | null }
  | { sorte: 'droite'; p: V; d: V; exactP: Q[] | null; exactD: bigint[] | null }
  | { sorte: 'aucune' }
  | { sorte: 'plan' }
export interface ResolutionSysteme {
  nature: NatureSysteme
  /** Nature en mots : « un seul point commun », « une droite commune », « aucun point commun », « un plan commun ». */
  titre: string
  /** Précision : point, représentation paramétrique, plans parallèles, prisme, plans confondus. */
  detail: string
  /** Même précision en LaTeX (panneau). */
  detailTex: string
}

const NOMS_PI = ['π₁', 'π₂', 'π₃']
const LATEX_PI = ['\\pi_1', '\\pi_2', '\\pi_3']
const proportionnels = (a: number[], b: number[]) => {
  // a ∥ b (tous les produits croisés nuls, à une tolérance relative).
  const m = Math.max(...a.map(Math.abs), ...b.map(Math.abs), 1)
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (Math.abs(a[i] * b[j] - a[j] * b[i]) > 1e-9 * m * m) return false
  return true
}
/** Vecteur directeur entier, premier entre ses composantes, première non nulle positive. */
function directionEntiere(d: Q[]): bigint[] {
  let l = 1n
  for (const x of d) l = (l * x.d) / pgcdB(l, x.d)
  let e = d.map((x) => (x.n * l) / x.d)
  const g = e.reduce((a, b) => pgcdB(a, b), 0n) || 1n
  e = e.map((x) => x / g)
  const premier = e.find((x) => x !== 0n) ?? 1n
  return premier < 0n ? e.map((x) => -x) : e
}

/** Résout le système des trois plans a·x + b·y + c·z = d (exact en fractions quand c'est possible). */
export function resoudreSysteme(eqs: [Eq, Eq, Eq]): ResolutionSysteme {
  const qs = eqs.map((e) => e.map(versQ))
  const exact = qs.every((l) => l.every((x) => x !== null))
  const rangs = <T,>(m: T[][], k: Champ<T>) => {
    const A = echelonner(m.map((l) => l.slice(0, 3)), k, 3)
    const Ab = echelonner(m, k, 4)
    return { rA: A.pivots.length, rAb: Ab.pivots.filter((c) => c < 4).length, Ab }
  }
  const resultat = exact ? rangs(qs as Q[][], CHAMP_Q) : rangs(eqs.map((e) => e.slice()), CHAMP_R)
  const { rA, rAb } = resultat
  const num = (x: unknown) => (exact ? qNum(x as Q) : (x as number))
  const r = resultat.Ab.r as unknown[][]
  const pivots = resultat.Ab.pivots
  // Paires de plans parallèles (distincts) ou confondus.
  const paires: { i: number; j: number; confondus: boolean }[] = []
  for (let i = 0; i < 3; i++)
    for (let j = i + 1; j < 3; j++) if (proportionnels(eqs[i].slice(0, 3), eqs[j].slice(0, 3))) paires.push({ i, j, confondus: proportionnels(eqs[i], eqs[j]) })
  const nomsPaire = (p: { i: number; j: number }) => `${NOMS_PI[p.i]} et ${NOMS_PI[p.j]}`
  const texPaire = (p: { i: number; j: number }) => `${LATEX_PI[p.i]} \\text{ et } ${LATEX_PI[p.j]}`
  if (rA === 3) {
    const sol = [0, 1, 2].map((c) => r[pivots.indexOf(c)][3])
    const point = { x: num(sol[0]), y: num(sol[1]), z: num(sol[2]) }
    const ex = exact ? (sol as Q[]) : null
    const t = ex ? ex.map(texteQ) : [point.x, point.y, point.z].map((v) => texteCourt(v))
    const tex = ex ? ex.map(latexQ) : [point.x, point.y, point.z].map((v) => texteCourt(v).replace('−', '-').replace(',', '{,}'))
    return { nature: { sorte: 'point', point, exact: ex }, titre: 'un seul point commun', detail: `I(${t.join(' ; ')})`, detailTex: `I\\left(${tex.join('\\,;\\,')}\\right)` }
  }
  if (rA === rAb && rA === 2) {
    // Une droite : variable libre = la colonne sans pivot.
    const libre = [0, 1, 2].find((c) => !pivots.includes(c))!
    const P: unknown[] = [0, 1, 2].map((c) => (c === libre ? (exact ? q(0n) : 0) : r[pivots.indexOf(c)][3]))
    const D: unknown[] = [0, 1, 2].map((c) => (c === libre ? (exact ? q(1n) : 1) : exact ? qSub(q(0n), r[pivots.indexOf(c)][libre] as Q) : -(r[pivots.indexOf(c)][libre] as number)))
    const p = { x: num(P[0]), y: num(P[1]), z: num(P[2]) }
    const dE = exact ? directionEntiere(D as Q[]) : null
    const d = dE ? { x: Number(dE[0]), y: Number(dE[1]), z: Number(dE[2]) } : unit({ x: num(D[0]), y: num(D[1]), z: num(D[2]) })
    const tp = exact ? (P as Q[]).map(texteQ) : [p.x, p.y, p.z].map((v) => texteCourt(v))
    const td = dE ? dE.map((x) => String(x).replace('-', '−')) : [d.x, d.y, d.z].map((v) => texteCourt(v))
    const texp = exact ? (P as Q[]).map(latexQ) : [p.x, p.y, p.z].map((v) => texteCourt(v).replace('−', '-').replace(',', '{,}'))
    const texd = dE ? dE.map(String) : [d.x, d.y, d.z].map((v) => texteCourt(v).replace('−', '-').replace(',', '{,}'))
    const conf = paires.filter((x) => x.confondus)
    const pourquoi = conf.length === 3 ? '' : conf.length ? ` (${nomsPaire(conf[0])} confondus)` : ''
    return {
      nature: { sorte: 'droite', p, d, exactP: exact ? (P as Q[]) : null, exactD: dE },
      titre: 'une droite commune',
      detail: `(x ; y ; z) = (${tp.join(' ; ')}) + k(${td.join(' ; ')})${pourquoi}`,
      detailTex: `(x\\,;y\\,;z) = \\left(${texp.join('\\,;\\,')}\\right) + k\\left(${texd.join('\\,;\\,')}\\right)${conf.length && conf.length < 3 ? `\\text{ (}${texPaire(conf[0])}\\text{ confondus)}` : ''}`,
    }
  }
  if (rA === 1 && rAb === 1) return { nature: { sorte: 'plan' }, titre: 'un plan commun', detail: 'les trois plans sont confondus', detailTex: '\\text{les trois plans sont confondus}' }
  // Aucun point commun.
  if (rA === 1) {
    const conf = paires.filter((x) => x.confondus)
    return { nature: { sorte: 'aucune' }, titre: 'aucun point commun', detail: `les trois plans sont parallèles${conf.length ? ` (${nomsPaire(conf[0])} confondus)` : ''}`, detailTex: `\\text{les trois plans sont parallèles${conf.length ? ` (` : ''}}${conf.length ? `${texPaire(conf[0])}\\text{ confondus)}` : ''}` }
  }
  const par = paires.filter((x) => !x.confondus)
  if (par.length) return { nature: { sorte: 'aucune' }, titre: 'aucun point commun', detail: `${nomsPaire(par[0])} sont parallèles (distincts)`, detailTex: `${texPaire(par[0])}\\text{ sont parallèles (distincts)}` }
  return { nature: { sorte: 'aucune' }, titre: 'aucun point commun', detail: 'les plans se coupent deux à deux selon trois droites parallèles (prisme)', detailTex: '\\text{trois droites d’intersection parallèles (prisme)}' }
}

/** Demi-côté de la boîte des trois plans : 5 d'office, agrandie pour montrer le point commun. */
export function boiteSysteme(r: ResolutionSysteme | null): number {
  if (r?.nature.sorte === 'point') {
    const m = Math.max(Math.abs(r.nature.point.x), Math.abs(r.nature.point.y), Math.abs(r.nature.point.z))
    return Math.min(20, Math.max(5, Math.ceil(m) + 1))
  }
  return 5
}

// ---------- deux droites ----------

/** Une droite du tool « Deux droites » : par deux points, ou par un point et un vecteur directeur (textes tapés, gardés tels quels). */
export interface DroiteSaisie {
  mode: 'points' | 'vecteur'
  a: string
  b: string
}
export interface DeuxDroitesEspace {
  d: [DroiteSaisie, DroiteSaisie]
  /** Droites gauches : perpendiculaire commune, ses pieds, la distance (absent = oui). */
  perpendiculaire?: boolean
  cache?: boolean
}
export function deuxDroitesValide(s: unknown): s is DeuxDroitesEspace {
  if (!s || typeof s !== 'object' || !Array.isArray((s as DeuxDroitesEspace).d) || (s as DeuxDroitesEspace).d.length !== 2) return false
  return (s as DeuxDroitesEspace).d.every((x) => !!x && typeof x === 'object' && (x.mode === 'points' || x.mode === 'vecteur') && typeof x.a === 'string' && typeof x.b === 'string')
}

export type PositionDeuxDroites =
  | { sorte: 'secantes'; point: V }
  | { sorte: 'paralleles'; distance: number; distanceExacte: Q | null }
  | { sorte: 'confondues' }
  | { sorte: 'gauches'; H: V; K: V; distance: number; distanceExacte: Q | null }

const qV = (v: V): Q[] | null => {
  const r = [v.x, v.y, v.z].map(versQ)
  return r.every((x) => x !== null) ? (r as Q[]) : null
}
const qDot = (a: Q[], b: Q[]) => a.reduce((s, x, i) => qAdd(s, qMul(x, b[i])), q(0n))
const qCross = (a: Q[], b: Q[]): Q[] => [qSub(qMul(a[1], b[2]), qMul(a[2], b[1])), qSub(qMul(a[2], b[0]), qMul(a[0], b[2])), qSub(qMul(a[0], b[1]), qMul(a[1], b[0]))]

/** Position relative de deux droites (p₁ + s·u₁, p₂ + t·u₂) ; gauches : pieds H ∈ d₁, K ∈ d₂ de la perpendiculaire commune. */
export function positionDeuxDroites(p1: V, u1: V, p2: V, u2: V): PositionDeuxDroites {
  const n = cross(u1, u2)
  const w = sub(p2, p1)
  const e = norm(u1) * norm(u2)
  const ex = [qV(p1), qV(u1), qV(p2), qV(u2)]
  const exact = ex.every((x) => x !== null) ? (ex as Q[][]) : null
  if (norm(n) < 1e-9 * e) {
    const ecart = norm(cross(w, u1)) / norm(u1)
    if (ecart < 1e-7 * Math.max(1, norm(w))) return { sorte: 'confondues' }
    let d2: Q | null = null
    if (exact) {
      const [a, u] = [qCross(qSub3(exact[2], exact[0]), exact[1]), exact[1]]
      d2 = qDiv(qDot(a, a), qDot(u, u))
    }
    return { sorte: 'paralleles', distance: ecart, distanceExacte: d2 }
  }
  const dist = Math.abs(dot(w, n)) / norm(n)
  // Pieds : (p₁ + s·u₁ − p₂ − t·u₂) ⟂ u₁ et u₂.
  const a = dot(u1, u1)
  const b = dot(u1, u2)
  const c = dot(u2, u2)
  const dd = dot(u1, w)
  const ee = dot(u2, w)
  const det = a * c - b * b
  const s = (dd * c - b * ee) / det
  const t = (b * dd - a * ee) / det
  const H = add(p1, mul(u1, s))
  const K = add(p2, mul(u2, t))
  if (dist < 1e-7 * Math.max(1, norm(w))) return { sorte: 'secantes', point: H }
  let d2: Q | null = null
  if (exact) {
    const nq = qCross(exact[1], exact[3])
    const wn = qDot(qSub3(exact[2], exact[0]), nq)
    d2 = qDiv(qMul(wn, wn), qDot(nq, nq))
  }
  return { sorte: 'gauches', H, K, distance: dist, distanceExacte: d2 }
}
const qSub3 = (a: Q[], b: Q[]) => a.map((x, i) => qSub(x, b[i]))

// ---------- patron (dépliage animé) ----------

/** Patron : curseur t de 0 % (solide fermé) à 100 % (patron à plat, au sol), animable (`debut` : même instant sur deux écrans). */
export interface PatronEspace {
  id: string
  params: Record<string, Parametre>
  animation?: { nom: string; debut: number } | null
}
export function nouveauPatron(id: string): PatronEspace {
  return { id, params: { t: { v: 0, min: 0, max: 100, pas: 1 } }, animation: null }
}
export function patronValide(s: unknown): s is PatronEspace {
  if (!s || typeof s !== 'object') return false
  const p = (s as PatronEspace).params
  return !!p && typeof p === 'object' && paramOk(p.t) && animationOk((s as PatronEspace).animation, p)
}
/** Solides qui ont un patron (la sphère et le cône double n'en ont pas : surfaces non développables / infinies). */
export const SORTES_PATRON = ['cube', 'pave', 'pyramide', 'tetraedre', 'prisme', 'octaedre', 'cylindre', 'cone']

type Affine = { m: number[]; t: V }
const ID: Affine = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: { x: 0, y: 0, z: 0 } }
const appliquer = (A: Affine, p: V): V => ({ x: A.m[0] * p.x + A.m[1] * p.y + A.m[2] * p.z + A.t.x, y: A.m[3] * p.x + A.m[4] * p.y + A.m[5] * p.z + A.t.y, z: A.m[6] * p.x + A.m[7] * p.y + A.m[8] * p.z + A.t.z })
function composer(A: Affine, B: Affine): Affine {
  const m = new Array(9).fill(0)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) m[i * 3 + j] += A.m[i * 3 + k] * B.m[k * 3 + j]
  return { m, t: appliquer(A, B.t) }
}
/** Rotation d'angle a autour de l'axe (c, u) (u unitaire), règle de la main droite. */
function rotation(c: V, u: V, a: number): Affine {
  const [co, si] = [Math.cos(a), Math.sin(a)]
  const C = 1 - co
  const { x, y, z } = u
  const m = [co + x * x * C, x * y * C - z * si, x * z * C + y * si, y * x * C + z * si, co + y * y * C, y * z * C - x * si, z * x * C - y * si, z * y * C + x * si, co + z * z * C]
  const R: Affine = { m, t: { x: 0, y: 0, z: 0 } }
  return { m, t: sub(c, appliquer(R, c)) }
}

/** Arbre du patron classique (face mère → face fille) : croix latine du cube et du pavé, étoile de la pyramide et du
 * tétraèdre, bande du prisme (bases de part et d'autre d'un rectangle), bande de l'octaèdre. Faces par leur rang. */
export function arbrePatron(sorte: string, s: Solide3D): { racine: number; liens: [number, number][] } {
  if (sorte === 'cube' || sorte === 'pave') return { racine: 0, liens: [[0, 2], [0, 3], [0, 4], [0, 5], [3, 1]] }
  if (sorte === 'pyramide') return { racine: 0, liens: [[0, 1], [0, 2], [0, 3], [0, 4]] }
  if (sorte === 'tetraedre') return { racine: 0, liens: [[0, 1], [0, 2], [0, 3]] }
  if (sorte === 'prisme') {
    const n = s.faces.length - 2
    const liens: [number, number][] = [[0, 2]]
    const m = Math.floor((n - 1) / 2)
    for (let i = 1; i <= m; i++) liens.push([2 + i - 1, 2 + i])
    let prec = 2
    for (let i = n - 1; i > m; i--) {
      liens.push([prec, 2 + i])
      prec = 2 + i
    }
    liens.push([2, 1])
    return { racine: 0, liens }
  }
  // Octaèdre : deux éventails de part et d'autre de la face BCF (ABF, ABE, DAE, DAF d'un côté ; CDF, CDE, BCE de l'autre).
  return { racine: 5, liens: [[5, 1], [1, 0], [0, 4], [5, 6], [6, 2], [2, 3], [3, 7]] }
}

export interface FacePatron {
  /** Rang de la face dans le solide ; noms de ses sommets. */
  rang: number
  noms: string[]
  pts: V[]
  /** Normale extérieure (après dépliage). */
  n: V
}

/** Normale extérieure d'une face (Newell), tournée vers l'extérieur du solide (centre des sommets). */
function normaleFace(pts: V[], centreSolide: V): V {
  let n = { x: 0, y: 0, z: 0 }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    n = add(n, { x: (a.y - b.y) * (a.z + b.z), y: (a.z - b.z) * (a.x + b.x), z: (a.x - b.x) * (a.y + b.y) })
  }
  n = unit(n)
  return dot(n, sub(centre(pts), centreSolide)) < 0 ? mul(n, -1) : n
}

/** Polyèdre déplié à t ∈ [0 ; 1] : chaque face tourne autour de l'arête commune avec sa mère de t·(angle entre leurs normales) ;
 * la face racine se couche au sol (autour d'un axe horizontal par son point le plus bas). À t = 1 : tout au sol (z = 0). */
export function deplierPolyedre(s: Solide3D, sorte: string, t: number): FacePatron[] {
  const { racine, liens } = arbrePatron(sorte, s)
  const cs = centre(Object.values(s.sommets))
  const faces = s.faces.map((f) => f.map((n) => s.sommets[n]))
  const normales = faces.map((f) => normaleFace(f, cs))
  const T: (Affine | null)[] = s.faces.map(() => null)
  // Racine : sa normale extérieure va vers −z (posée au sol).
  const nr = normales[racine]
  const bas = faces[racine].reduce((a, b) => (b.z < a.z ? b : a))
  const axe = cross(nr, { x: 0, y: 0, z: -1 })
  if (norm(axe) < 1e-9) T[racine] = ID
  else {
    const u = unit(axe)
    const phi = Math.atan2(dot(cross(nr, { x: 0, y: 0, z: -1 }), u), dot(nr, { x: 0, y: 0, z: -1 }))
    T[racine] = rotation({ x: bas.x, y: bas.y, z: bas.z }, u, t * phi)
  }
  let reste = liens.slice()
  while (reste.length) {
    const suite: [number, number][] = []
    for (const [mere, fille] of reste) {
      const Tm = T[mere]
      if (!Tm) {
        suite.push([mere, fille])
        continue
      }
      const commun = s.faces[fille].filter((n) => s.faces[mere].includes(n))
      if (commun.length < 2) {
        T[fille] = Tm
        continue
      }
      const a = s.sommets[commun[0]]
      const b = s.sommets[commun[1]]
      const u = unit(sub(b, a))
      const nf = normales[fille]
      const nm = normales[mere]
      const phi = Math.atan2(dot(cross(nf, nm), u), dot(nf, nm))
      T[fille] = composer(Tm, rotation(a, u, t * phi))
    }
    if (suite.length === reste.length) break
    reste = suite
  }
  return s.faces.map((f, i) => {
    const A = T[i] ?? ID
    const pts = faces[i].map((p) => appliquer(A, p))
    return { rang: i, noms: f.slice(), pts, n: unit(sub(appliquer(A, add(faces[i][0], normales[i])), pts[0])) }
  })
}

/** Aire d'un polygone de l'espace (plan). */
export function aire3D(pts: V[]): number {
  let n = { x: 0, y: 0, z: 0 }
  for (let i = 0; i < pts.length; i++) n = add(n, cross(pts[i], pts[(i + 1) % pts.length]))
  return norm(n) / 2
}

export interface PatronCourbe {
  /** Facettes de la surface latérale (bandes / triangles) et des disques, avec leur normale extérieure. */
  facettes: { pts: V[]; n: V; partie: 'laterale' | 'base' | 'couvercle' }[]
  /** Bords (polylignes fermées ou non) : cercles des disques, contour de la surface latérale. */
  bords: { pts: V[]; ferme: boolean }[]
}

const cercle3D = (c: V, r: number, u: V, w: V, n: number) => Array.from({ length: n }, (_, i) => add(c, add(mul(u, r * Math.cos((2 * Math.PI * i) / n)), mul(w, r * Math.sin((2 * Math.PI * i) / n)))))
/** Partage du curseur : 0 → 60 % ouvre (déroule) la surface latérale, 60 → 100 % la couche au sol. */
const PHASE = 0.6

/** Cylindre ou cône déplié à t ∈ [0 ; 1] (voir l'en-tête) ; la base reste au sol, le patron s'étend vers l'observateur (x). */
export function deplierCourbe(sc: Extract<SolideCourbe, { genre: 'cylindre' | 'cone' }>, t: number, n = 36): PatronCourbe {
  const s1 = Math.max(0, Math.min(1, t / PHASE))
  const s2 = Math.max(0, Math.min(1, (t - PHASE) / (1 - PHASE)))
  const EX = { x: 1, y: 0, z: 0 }
  const EY = { x: 0, y: 1, z: 0 }
  const EZ = { x: 0, y: 0, z: 1 }
  const { c, r, h } = sc
  const T = add(c, mul(EX, r))
  const facettes: PatronCourbe['facettes'] = []
  const bords: PatronCourbe['bords'] = []
  const base = cercle3D(c, r, EX, EY, 48)
  facettes.push({ pts: base, n: { x: 0, y: 0, z: -1 }, partie: 'base' })
  bords.push({ pts: base, ferme: true })
  if (sc.genre === 'cylindre') {
    const k = (1 - s1) / r
    const B = (sg: number): V => {
      const S = k < 1e-9 ? sg : Math.sin(k * sg) / k
      const C = k < 1e-9 ? (k * sg * sg) / 2 : (1 - Math.cos(k * sg)) / k
      return add(T, add(mul(EY, S), mul(EX, -C)))
    }
    const coucher = rotation(T, EY, (s2 * Math.PI) / 2)
    const bas: V[] = []
    const haut: V[] = []
    for (let j = 0; j <= n; j++) {
      const sg = -Math.PI * r + (2 * Math.PI * r * j) / n
      bas.push(appliquer(coucher, B(sg)))
      haut.push(appliquer(coucher, add(B(sg), mul(EZ, h))))
    }
    for (let j = 0; j < n; j++) {
      const pts = [bas[j], bas[j + 1], haut[j + 1], haut[j]]
      // Normale extérieure de la bande : celle du cylindre (vers l'extérieur de l'arc), suivie dans le dépliage.
      const sg = -Math.PI * r + (2 * Math.PI * r * (j + 0.5)) / n
      const nIn = k < 1e-9 ? EX : add(mul(EX, Math.cos(k * sg)), mul(EY, Math.sin(k * sg)))
      facettes.push({ pts, n: unit(sub(appliquer(coucher, add(B(sg), nIn)), appliquer(coucher, B(sg)))), partie: 'laterale' })
    }
    bords.push({ pts: [...bas, ...haut.slice().reverse()], ferme: true })
    // Couvercle : tourne autour de la tangente au point du haut, puis suit la surface latérale.
    const Th = add(T, mul(EZ, h))
    const A = composer(coucher, rotation(Th, EY, (s1 * Math.PI) / 2))
    const couv = cercle3D(add(c, mul(EZ, h)), r, EX, EY, 48).map((p) => appliquer(A, p))
    facettes.push({ pts: couv, n: unit(sub(appliquer(A, add(Th, EZ)), appliquer(A, Th))), partie: 'couvercle' })
    bords.push({ pts: couv, ferme: true })
    return { facettes, bords }
  }
  // Cône : génératrice [ST] et plan tangent le long de [ST] fixes ; demi-angle β de β₀ à 90° (secteur sur le plan tangent).
  const S = add(c, mul(EZ, h))
  const g = Math.hypot(r, h)
  const e = unit(sub(T, S))
  const N = unit(cross(e, EY))
  const b0 = Math.asin(r / g)
  const beta = b0 + s1 * (Math.PI / 2 - b0)
  const a = sub(mul(e, Math.cos(beta)), mul(N, Math.sin(beta)))
  const C = add(S, mul(a, g * Math.cos(beta)))
  const rho = g * Math.sin(beta)
  const w1 = unit(sub(T, C))
  const coucher = rotation(T, EY, s2 * (Math.PI - Math.atan2(h, r)))
  const arc: V[] = []
  for (let j = 0; j <= n; j++) {
    const psi = -Math.PI * (r / rho) + (2 * Math.PI * (r / rho) * j) / n
    arc.push(appliquer(coucher, add(C, add(mul(w1, rho * Math.cos(psi)), mul(EY, rho * Math.sin(psi))))))
  }
  const Sc = appliquer(coucher, S)
  for (let j = 0; j < n; j++) {
    const pts = [Sc, arc[j], arc[j + 1]]
    let nn = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
    // Extérieure : du côté opposé à l'axe (le centre du cercle).
    const Cc = appliquer(coucher, C)
    if (dot(nn, sub(centre(pts), Cc)) < 0 && s1 < 0.999) nn = mul(nn, -1)
    if (s1 >= 0.999) nn = unit(sub(appliquer(coucher, add(T, N)), appliquer(coucher, T)))
    facettes.push({ pts, n: nn, partie: 'laterale' })
  }
  bords.push({ pts: [Sc, ...arc], ferme: true })
  return { facettes, bords }
}

/** Patron d'un polyèdre en primitives : faces ombrées (ordre du peintre), arêtes ; un nom par position de sommet. */
export function dessinerPatronPolyedre(faces: FacePatron[], ecran: (p: V) => P2, obs: V): { prims: Primitive[]; etiquettes: { nom: string; p: V }[] } {
  const L = unit(add(obs, { x: 0, y: -0.35, z: 0.85 }))
  const tri = faces.map((f) => ({ f, prof: dot(centre(f.pts), obs) })).sort((a, b) => a.prof - b.prof)
  const prims: Primitive[] = tri.map(({ f }) => {
    const vue = dot(f.n, obs) > 0
    const l = 0.3 + 0.7 * Math.abs(dot(f.n, L))
    return { k: 'poly', pts: f.pts.map(ecran), fill: teinte(vue ? l : l * 0.6), opacite: 0.82, stroke: '#33434f', ep: 2.5, role: `patron-face-${f.rang}` }
  })
  const etiquettes: { nom: string; p: V }[] = []
  for (const f of faces) f.pts.forEach((p, i) => {
    if (!etiquettes.some((x) => x.nom === f.noms[i] && norm(sub(x.p, p)) < 1e-6)) etiquettes.push({ nom: f.noms[i], p })
  })
  return { prims, etiquettes }
}

/** Patron d'un cylindre ou d'un cône en primitives : petites facettes (disques découpés en éventail) et bords (segments),
 * TOUS triés ensemble du plus loin au plus proche (un bord passe juste après les facettes qu'il borde), peints opaques dans un
 * groupe translucide (aucune couture ; ce qui est derrière reste caché). */
export function dessinerPatronCourbe(pc: PatronCourbe, ecran: (p: V) => P2, obs: V): Primitive[] {
  const L = unit(add(obs, { x: 0, y: -0.35, z: 0.85 }))
  const items: { prof: number; prim: Primitive }[] = []
  for (const f of pc.facettes) {
    const vue = dot(f.n, obs) > 0
    const l = 0.3 + 0.7 * Math.abs(dot(f.n, L))
    const fill = teinte(vue ? l : l * 0.6)
    // Disque : éventail depuis son centre (l'ordre du peintre reste juste près de la surface latérale).
    const morceaux = f.partie === 'laterale' ? [f.pts] : f.pts.map((p, i) => [centre(f.pts), p, f.pts[(i + 1) % f.pts.length]])
    for (const m of morceaux) items.push({ prof: dot(centre(m), obs), prim: { k: 'poly', pts: m.map(ecran), fill, opacite: 1, stroke: fill, ep: 0.6, role: `patron-${f.partie}` } })
  }
  const taille = Math.max(1, ...pc.facettes.flatMap((f) => f.pts.map((p) => Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.z))))
  for (const b of pc.bords) {
    const pts = b.ferme ? [...b.pts, b.pts[0]] : b.pts
    for (let i = 0; i + 1 < pts.length; i++) items.push({ prof: dot(centre([pts[i], pts[i + 1]]), obs) + 0.004 * taille, prim: { k: 'seg', a: ecran(pts[i]), b: ecran(pts[i + 1]), stroke: '#33434f', ep: 2.5, role: 'arete-patron' } })
  }
  items.sort((a, b) => a.prof - b.prof)
  return [{ k: 'groupe', prims: items.map((x) => x.prim), opacite: 0.88, role: 'patron-surface' }]
}

const CLAIR = [214, 229, 242]
const FONCE = [86, 120, 158]
function teinte(l: number): string {
  const c = CLAIR.map((x, i) => Math.round(FONCE[i] + (x - FONCE[i]) * Math.max(0, Math.min(1, l))))
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

/** Points de cadrage d'un patron : tout le dépliage (0, 25, 50, 75, 100 %) — rien ne saute pendant l'animation. */
export function pointsCadrePatron(s: Solide3D | null, sorte: string, sc: SolideCourbe | null): V[] {
  const pts: V[] = []
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    if (s) for (const f of deplierPolyedre(s, sorte, t)) pts.push(...f.pts)
    else if (sc && (sc.genre === 'cylindre' || sc.genre === 'cone')) for (const f of deplierCourbe(sc, t, 12).facettes) pts.push(...f.pts)
  }
  return pts
}
