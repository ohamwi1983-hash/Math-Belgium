/**
 * Traceur 3D — autres solides et sections (lot 1 des traceurs, 11/12/2026) — partie PURE (aucun DOM).
 *
 * - Polyèdres construits ici (les générateurs de 4e n'ont pas ces gabarits, et on n'y touche pas) : prisme droit à base
 *   régulière à n côtés (3 à 8) et octaèdre régulier. Nommage des gabarits : base du bas A, B, C…, base du haut les lettres
 *   suivantes (ABC-DEF, ABCD-EFGH…) ; octaèdre : carré du milieu ABCD (A devant à gauche, D derrière), E en haut, F en bas.
 *   La section de ces polyèdres passe par le mécanisme existant (`sectionSolide` d'`espace.ts`).
 * - Solides courbes (cylindre, cône, sphère) : convexes, décrits par des CONTRAINTES (marge > 0 dedans) ; section par un plan
 *   calculée exactement (point le plus « intérieur » du plan, puis rayons depuis ce point : bord exact par bissection, coins
 *   ajoutés là où la contrainte active change) ; parties cachées par la normale de la surface ; nature dite en mots.
 * - Cône DOUBLE de révolution (6e, coniques) : intersection avec un plan calculée sur les génératrices (t = k / (n·g(θ))),
 *   nature selon l'angle du plan comparé à celui des génératrices (tolérance `TOLERANCE_CONIQUE`).
 * - Plan RÉGLÉ (curseurs h, β, d, animables) : plan qui coupe l'axe vertical du solide à la hauteur h, incliné de β autour d'un
 *   axe horizontal parallèle à y (il monte vers le fond : en cavalière, on le voit presque de face — la courbe garde sa forme),
 *   avancé de d vers l'observateur (x).
 *
 * Repère du cours : x vers l'observateur, y vers la droite, z vers le haut.
 */
import type { Solide3D } from '../../entrainement/4e/core/geometrieEspace.types'
import type { Parametre } from './traceurEnrichi'
import type { P2, Plan, Primitive, V } from './espace'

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
const EZ: V = { x: 0, y: 0, z: 1 }
const deg = (r: number) => (r * 180) / Math.PI
const rad = (d: number) => (d * Math.PI) / 180

/** Nombre en texte court (« 2,5 », « −1 »). */
function texteCourt(v: number, dec = 2): string {
  const f = 10 ** dec
  const w = Math.round(v * f) / f
  return String(w === 0 ? 0 : w).replace('.', ',').replace('-', '−')
}

/** Longueur en texte : décimal court exact, sinon racine reconnue (« 2√3 ≈ 3,46 »), sinon « ≈ 3,46 ». */
export function texteLongueur(v: number): string {
  const w = Math.round(v * 1000) / 1000
  if (Math.abs(v - w) < 1e-9) return texteCourt(w, 3)
  const c = v * v
  for (let q = 1; q <= 4; q++) {
    const n = Math.round(c * q)
    if (n > 0 && n <= 4000 && Math.abs(c * q - n) < 1e-7 * Math.max(1, c)) {
      if (q === 1) {
        // a√b, b sans facteur carré.
        let a = 1
        let b = n
        for (let f = Math.floor(Math.sqrt(n)); f >= 2; f--)
          if (n % (f * f) === 0) {
            a = f
            b = n / (f * f)
            break
          }
        if (b > 1) return `${a > 1 ? a : ''}√${b} ≈ ${texteCourt(v)}`
      }
      break
    }
  }
  return `≈ ${texteCourt(v)}`
}

// ---------- polyèdres construits ici ----------

export const LETTRES_SOMMETS = 'ABCDEFGHIJKLMNPQRSTUVW'

/** Décale les sommets pour que le solide soit dans l'octant positif (x, y ≥ 0, z ≥ 0), comme les gabarits. */
function versOctant(sommets: Record<string, V>): Record<string, V> {
  const ps = Object.values(sommets)
  const mx = Math.min(...ps.map((p) => p.x))
  const my = Math.min(...ps.map((p) => p.y))
  const mz = Math.min(...ps.map((p) => p.z))
  const r: Record<string, V> = {}
  for (const [n, p] of Object.entries(sommets)) r[n] = { x: p.x - mx + 0, y: p.y - my + 0, z: p.z - mz + 0 }
  return r
}

export const NOMS_BASES: Record<number, string> = { 3: 'triangle équilatéral', 4: 'carré', 5: 'pentagone régulier', 6: 'hexagone régulier', 7: 'heptagone régulier', 8: 'octogone régulier' }

/** Prisme droit à base régulière à n côtés (3 ≤ n ≤ 8), côté a, hauteur h : A devant à gauche, B devant à droite. */
export function prismeRegulier(n: number, a: number, h: number): Solide3D {
  const R = a / (2 * Math.sin(Math.PI / n))
  const bas = LETTRES_SOMMETS.slice(0, n).split('')
  const haut = LETTRES_SOMMETS.slice(n, 2 * n).split('')
  const s: Record<string, V> = {}
  // Devant = +x ; on tourne vers la droite (+y) puis vers le fond. Base du bas d'abord, puis celle du haut (ordre des noms).
  const angle = (i: number) => ((2 * i - 1) * Math.PI) / n
  for (let i = 0; i < n; i++) s[bas[i]] = { x: R * Math.cos(angle(i)), y: R * Math.sin(angle(i)), z: 0 }
  for (let i = 0; i < n; i++) s[haut[i]] = { x: R * Math.cos(angle(i)), y: R * Math.sin(angle(i)), z: h }
  const faces: string[][] = [bas.slice(), haut.slice()]
  for (let i = 0; i < n; i++) faces.push([bas[i], bas[(i + 1) % n], haut[(i + 1) % n], haut[i]])
  return { id: 'prisme', label: `Prisme droit ${bas.join('')}${haut.join('')}`, sommets: versOctant(s), faces }
}

/** Octaèdre régulier d'arête a : carré du milieu ABCD (A devant à gauche), E en haut, F en bas. */
export function octaedre(a: number): Solide3D {
  const c = a / Math.SQRT2
  const s: Record<string, V> = {
    A: { x: a / 2, y: -a / 2, z: 0 },
    B: { x: a / 2, y: a / 2, z: 0 },
    C: { x: -a / 2, y: a / 2, z: 0 },
    D: { x: -a / 2, y: -a / 2, z: 0 },
    E: { x: 0, y: 0, z: c },
    F: { x: 0, y: 0, z: -c },
  }
  const faces = [
    ['A', 'B', 'E'],
    ['B', 'C', 'E'],
    ['C', 'D', 'E'],
    ['D', 'A', 'E'],
    ['A', 'B', 'F'],
    ['B', 'C', 'F'],
    ['C', 'D', 'F'],
    ['D', 'A', 'F'],
  ]
  return { id: 'octaedre', label: 'Octaèdre ABCDEF', sommets: versOctant(s), faces }
}

// ---------- solides courbes ----------

export type SolideCourbe =
  /** c : centre de la base du bas ; axe vertical. */
  | { genre: 'cylindre'; c: V; r: number; h: number }
  /** c : centre de la base ; sommet en c + (0 ; 0 ; h). */
  | { genre: 'cone'; c: V; r: number; h: number }
  | { genre: 'sphere'; c: V; r: number }
  /** c : sommet ; alpha : demi-angle au sommet (radians) ; chaque nappe a la hauteur H. */
  | { genre: 'coneDouble'; c: V; alpha: number; H: number }

/** Points nommés d'un solide courbe : centres des bases (O, O′), sommet S, centre O. */
export function pointsNommesCourbe(sc: SolideCourbe): Record<string, V> {
  if (sc.genre === 'cylindre') return { O: sc.c, "O'": add(sc.c, mul(EZ, sc.h)) }
  if (sc.genre === 'cone') return { S: add(sc.c, mul(EZ, sc.h)), O: sc.c }
  if (sc.genre === 'sphere') return { O: sc.c }
  return { S: sc.c }
}

/** Rayon des bords d'un cône double. */
export const rayonConeDouble = (sc: Extract<SolideCourbe, { genre: 'coneDouble' }>) => sc.H * Math.tan(sc.alpha)

/** Points extrêmes (cadrage de la vue). */
export function pointsCadreCourbe(sc: SolideCourbe): V[] {
  const r = sc.genre === 'sphere' ? sc.r : sc.genre === 'coneDouble' ? rayonConeDouble(sc) : sc.r
  const z0 = sc.genre === 'sphere' ? sc.c.z - sc.r : sc.genre === 'coneDouble' ? sc.c.z - sc.H : sc.c.z
  const z1 = sc.genre === 'sphere' ? sc.c.z + sc.r : sc.genre === 'coneDouble' ? sc.c.z + sc.H : sc.c.z + sc.h
  const pts: V[] = []
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    for (const z of [z0, z1]) pts.push({ x: sc.c.x + r * Math.cos(a), y: sc.c.y + r * Math.sin(a), z })
  }
  if (sc.genre === 'sphere') for (let i = 0; i < 8; i++) pts.push({ x: sc.c.x + r * Math.cos((i * Math.PI) / 4), y: sc.c.y + r * Math.sin((i * Math.PI) / 4), z: sc.c.z })
  return pts
}

/** Centre (axe vertical) et étendue d'un solide courbe. */
export function boiteCourbe(sc: SolideCourbe): { lo: V; hi: V } {
  const pts = pointsCadreCourbe(sc)
  return {
    lo: { x: Math.min(...pts.map((p) => p.x)), y: Math.min(...pts.map((p) => p.y)), z: Math.min(...pts.map((p) => p.z)) },
    hi: { x: Math.max(...pts.map((p) => p.x)), y: Math.max(...pts.map((p) => p.y)), z: Math.max(...pts.map((p) => p.z)) },
  }
}

interface Contrainte {
  /** > 0 dedans. */
  f: (p: V) => number
  /** Normale extérieure en un point de la surface. */
  n: (p: V) => V
  /** Contrainte plane (base) : normale extérieure et hauteur. */
  plane?: { n: V; z: number }
  role: 'laterale' | 'base' | 'sphere'
}

const radial = (c: V, p: V): V => {
  const u = { x: p.x - c.x, y: p.y - c.y, z: 0 }
  const m = Math.hypot(u.x, u.y)
  return m < 1e-12 ? { x: 1, y: 0, z: 0 } : { x: u.x / m, y: u.y / m, z: 0 }
}
const rho = (c: V, p: V) => Math.hypot(p.x - c.x, p.y - c.y)

function contraintes(sc: Exclude<SolideCourbe, { genre: 'coneDouble' }>): Contrainte[] {
  if (sc.genre === 'sphere') return [{ f: (p) => sc.r - norm(sub(p, sc.c)), n: (p) => unit(sub(p, sc.c)), role: 'sphere' }]
  const bas: Contrainte = { f: (p) => p.z - sc.c.z, n: () => ({ x: 0, y: 0, z: -1 }), plane: { n: { x: 0, y: 0, z: -1 }, z: sc.c.z }, role: 'base' }
  if (sc.genre === 'cylindre')
    return [
      { f: (p) => sc.r - rho(sc.c, p), n: (p) => radial(sc.c, p), role: 'laterale' },
      bas,
      { f: (p) => sc.c.z + sc.h - p.z, n: () => EZ, plane: { n: EZ, z: sc.c.z + sc.h }, role: 'base' },
    ]
  // Cône : ρ ≤ r(1 − (z − z0)/h), normalisée (distance au bord latéral, pour comparer aux autres contraintes).
  const g = Math.hypot(sc.r, sc.h)
  return [{ f: (p) => ((sc.r * (sc.c.z + sc.h - p.z)) / sc.h - rho(sc.c, p)) * (sc.h / g), n: (p) => unit(add(mul(radial(sc.c, p), sc.h), mul(EZ, sc.r))), role: 'laterale' }, bas]
}

const tailleCourbe = (sc: SolideCourbe) => (sc.genre === 'sphere' ? sc.r : sc.genre === 'coneDouble' ? Math.hypot(sc.H, rayonConeDouble(sc)) : Math.hypot(sc.r, sc.h))
const centreCourbe = (sc: SolideCourbe): V => (sc.genre === 'sphere' || sc.genre === 'coneDouble' ? sc.c : add(sc.c, mul(EZ, sc.genre === 'cone' ? sc.h / 4 : sc.h / 2)))

/**
 * Point caché par un solide courbe CONVEXE (dedans, ou derrière lui vu de l'observateur) : la marge (concave) le long du rayon
 * vers l'observateur est maximisée (recherche ternaire) ; caché si elle devient positive. Le cône double (non convexe) ne cache
 * rien.
 */
export function cacheParCourbe(sc: SolideCourbe, p: V, obs: V): boolean {
  if (sc.genre === 'coneDouble') return false
  const cs = contraintes(sc)
  const m = (q: V) => Math.min(...cs.map((c) => c.f(q)))
  const S = tailleCourbe(sc)
  if (m(p) > 1e-4 * S) return true
  let a = 0
  let b = 4 * S + norm(sub(p, centreCourbe(sc)))
  for (let i = 0; i < 60; i++) {
    const t1 = a + (b - a) / 3
    const t2 = b - (b - a) / 3
    if (m(add(p, mul(obs, t1))) < m(add(p, mul(obs, t2)))) a = t1
    else b = t2
  }
  return m(add(p, mul(obs, (a + b) / 2))) > 1e-4 * S
}

// ---------- section d'un solide courbe convexe ----------

export interface SectionCourbe {
  sorte: 'vide' | 'point' | 'segment' | 'region'
  /** Région : bord fermé (dans l'ordre) ; point : [p] ; segment : [a, b]. */
  bord: V[]
  /** Pour chaque point du bord : contraintes actives (indices). */
  actives: number[][]
  /** Le plan contient une base (indice de la contrainte). */
  surBase?: number
  /** Rôles des contraintes (pour la nature). */
  roles: Contrainte['role'][]
}

function basePlan(n: V): [V, V] {
  const a = Math.abs(n.x) < 0.9 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 }
  const u = unit(cross(n, a))
  return [u, unit(cross(n, u))]
}

/** Plan normalisé (normale unitaire). */
function planUnitaire(pl: Plan): { n: V; k: number } {
  const m = norm(pl.n)
  return { n: mul(pl.n, 1 / m), k: pl.k / m }
}

export function sectionCourbe(sc: Exclude<SolideCourbe, { genre: 'coneDouble' }>, pl: Plan): SectionCourbe {
  const { n, k } = planUnitaire(pl)
  const S = tailleCourbe(sc)
  const cs = contraintes(sc)
  const roles = cs.map((c) => c.role)
  // Le plan contient-il une base ? Elle ne compte plus (la section EST la base).
  let surBase: number | undefined
  cs.forEach((c, i) => {
    if (!c.plane) return
    if (norm(cross(n, EZ)) < 1e-9 && Math.abs(k / n.z - c.plane.z) < 1e-9 * Math.max(1, S)) surBase = i
  })
  const actifs = cs.map((_, i) => i).filter((i) => i !== surBase)
  const p0 = mul(n, k)
  const [u, w] = basePlan(n)
  const P = (a: number, b: number) => add(p0, add(mul(u, a), mul(w, b)))
  const g = (q: V) => Math.min(...actifs.map((i) => cs[i].f(q)))
  // Maximum de la marge (concave) dans le plan : grille puis recherche par motifs (16 directions).
  const c0 = centreCourbe(sc)
  const a0 = dot(sub(c0, p0), u)
  const b0 = dot(sub(c0, p0), w)
  const R = 1.6 * S + 1
  let best = { a: a0, b: b0, v: g(P(a0, b0)) }
  const N = 24
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N; j++) {
      const a = a0 - R + (2 * R * i) / N
      const b = b0 - R + (2 * R * j) / N
      const v = g(P(a, b))
      if (v > best.v) best = { a, b, v }
    }
  let pas = R / N
  while (pas > 1e-11 * S) {
    let mieux = false
    for (let d = 0; d < 16; d++) {
      const t = (d * Math.PI) / 8
      const a = best.a + pas * Math.cos(t)
      const b = best.b + pas * Math.sin(t)
      const v = g(P(a, b))
      if (v > best.v) {
        best = { a, b, v }
        mieux = true
      }
    }
    if (!mieux) pas /= 2
  }
  const q = P(best.a, best.b)
  const tol = 1e-7 * S
  const activesEn = (p: V) => cs.map((c, i) => ({ i, v: c.f(p) })).filter((x) => x.i === surBase || Math.abs(x.v) < 1e-6 * S).map((x) => x.i)
  if (best.v < -tol) return { sorte: 'vide', bord: [], actives: [], roles }
  if (best.v <= tol && surBase === undefined) {
    // Plan tangent : un point, ou une génératrice (cylindre : plan vertical ; cône : plan par le sommet, comme les génératrices).
    if (sc.genre === 'cylindre' && Math.abs(n.z) < 1e-9) {
      const t = radial(sc.c, q)
      const b = { x: sc.c.x + sc.r * t.x, y: sc.c.y + sc.r * t.y, z: sc.c.z }
      return { sorte: 'segment', bord: [b, add(b, mul(EZ, sc.h))], actives: [[0], [0]], roles }
    }
    if (sc.genre === 'cone') {
      const sommet = add(sc.c, mul(EZ, sc.h))
      if (Math.abs(dot(n, sommet) - k) < 1e-7 * S) {
        const nxy = Math.hypot(n.x, n.y)
        if (nxy > 1e-9 && Math.abs(nxy * sc.r - Math.abs(n.z) * sc.h) < 1e-6 * S) {
          // u tel que n·(r u − h ez) = 0.
          const s = Math.sign(n.z) || 1
          const b = { x: sc.c.x + (sc.r * s * n.x) / nxy, y: sc.c.y + (sc.r * s * n.y) / nxy, z: sc.c.z }
          return { sorte: 'segment', bord: [sommet, b], actives: [[0], [0, 1]], roles }
        }
        return { sorte: 'point', bord: [sommet], actives: [[0]], roles }
      }
    }
    if (sc.genre === 'sphere') {
      const c = sub(sc.c, mul(n, dot(n, sc.c) - k))
      return { sorte: 'point', bord: [c], actives: [[0]], roles }
    }
    return { sorte: 'point', bord: [q], actives: [activesEn(q)], roles }
  }
  // Région : rayons depuis q (bissection sur le signe, la marge est concave le long d'un rayon).
  const M = 200
  const bordEn = (t: number): V => {
    const d = add(mul(u, Math.cos(t)), mul(w, Math.sin(t)))
    let lo = 0
    let hi = 2.5 * R
    for (let i = 0; i < 48; i++) {
      const m = (lo + hi) / 2
      if (g(add(q, mul(d, m))) >= 0) lo = m
      else hi = m
    }
    return add(q, mul(d, lo))
  }
  const principale = (p: V) => {
    let im = -1
    let vm = Infinity
    for (const i of actifs) {
      const v = Math.abs(cs[i].f(p))
      if (v < vm) [vm, im] = [v, i]
    }
    return im
  }
  const pts: { t: number; p: V }[] = []
  for (let j = 0; j < M; j++) pts.push({ t: (2 * Math.PI * j) / M, p: bordEn((2 * Math.PI * j) / M) })
  const bord: V[] = []
  for (let j = 0; j < M; j++) {
    const A = pts[j]
    const B = j + 1 < M ? pts[j + 1] : { t: 2 * Math.PI, p: pts[0].p }
    bord.push(A.p)
    const ia = principale(A.p)
    const ib = principale(B.p)
    if (ia !== ib) {
      // Coin : là où la contrainte active change.
      let lo = A.t
      let hi = B.t
      for (let i = 0; i < 40; i++) {
        const m = (lo + hi) / 2
        if (principale(bordEn(m)) === ia) lo = m
        else hi = m
      }
      bord.push(bordEn((lo + hi) / 2))
    }
  }
  return { sorte: 'region', bord, actives: bord.map(activesEn), roles, ...(surBase !== undefined ? { surBase } : {}) }
}

/** Visibilité d'un point du bord d'une section : une des surfaces qui le portent regarde l'observateur. */
function vuSurCourbe(sc: Exclude<SolideCourbe, { genre: 'coneDouble' }>, p: V, actives: number[], obs: V): boolean {
  const cs = contraintes(sc)
  return actives.some((i) => dot(cs[i].n(p), obs) > 1e-9)
}

/** Nature d'une section de solide courbe, en mots (« cercle de rayon 2 », « ellipse », « rectangle de 2√3 ≈ 3,46 sur 4 »). */
export function natureSectionCourbe(sc: Exclude<SolideCourbe, { genre: 'coneDouble' }>, pl: Plan, sec: SectionCourbe): string | null {
  const { n, k } = planUnitaire(pl)
  if (sec.sorte === 'vide') return null
  if (sec.sorte === 'point') return 'point'
  if (sec.sorte === 'segment') return 'segment (une génératrice)'
  const horizontal = norm(cross(n, EZ)) < 1e-9
  const vertical = Math.abs(n.z) < 1e-9
  const basesTouchees = new Set(sec.actives.flat().filter((i) => sec.roles[i] === 'base' && i !== sec.surBase))
  if (sc.genre === 'sphere') {
    const d = Math.abs(dot(n, sc.c) - k)
    return `cercle de rayon ${texteLongueur(Math.sqrt(Math.max(0, sc.r * sc.r - d * d)))}`
  }
  if (horizontal) {
    const z = k / n.z
    const r = sc.genre === 'cylindre' ? sc.r : sc.r * (1 - (z - sc.c.z) / sc.h)
    return `cercle de rayon ${texteLongueur(r)}${sec.surBase !== undefined ? ' (une base)' : ''}`
  }
  if (sc.genre === 'cylindre') {
    if (vertical) {
      const d = Math.abs(dot(n, sc.c) - k)
      return `rectangle de ${texteLongueur(2 * Math.sqrt(Math.max(0, sc.r * sc.r - d * d)))} sur ${texteLongueur(sc.h)}`
    }
    return basesTouchees.size === 0 ? 'ellipse' : basesTouchees.size === 1 ? 'ellipse coupée par une base' : 'ellipse coupée par les deux bases'
  }
  // Cône : angle du plan comparé à celui des génératrices.
  const sommet = add(sc.c, mul(EZ, sc.h))
  if (Math.abs(dot(n, sommet) - k) < 1e-7 * tailleCourbe(sc)) return 'triangle isocèle'
  const nat = natureConique(deg(Math.acos(Math.min(1, Math.abs(n.z)))), deg(Math.atan(sc.r / sc.h)))
  if (nat === 'ellipse' || nat === 'cercle') return basesTouchees.size === 0 ? 'ellipse' : 'ellipse coupée par la base'
  return nat === 'parabole' ? 'morceau de parabole (fermé par la base)' : 'morceau d’hyperbole (fermé par la base)'
}

// ---------- cône double : coniques ----------

/** Tolérance (degrés) entre l'inclinaison du plan et celle des génératrices : « parabole » à ± 0,25° près (le curseur, par crans
 * de 1°, y arrive aussi grâce au cran aimanté : `aimanterRegle`) ; « cercle » si le plan est incliné de moins de 0,25°. */
export const TOLERANCE_CONIQUE = 0.25

export type NatureConique = 'cercle' | 'ellipse' | 'parabole' | 'hyperbole'
/** β : angle du plan avec un plan perpendiculaire à l'axe ; alpha : demi-angle du cône (degrés). Génératrices à 90° − alpha. */
export function natureConique(beta: number, alpha: number): NatureConique {
  const g = 90 - alpha
  if (Math.abs(beta - g) <= TOLERANCE_CONIQUE) return 'parabole'
  if (beta <= TOLERANCE_CONIQUE) return 'cercle'
  return beta < g ? 'ellipse' : 'hyperbole'
}

export interface Conique {
  /** cercle, ellipse, parabole, hyperbole ; par le sommet : point, droite, deux droites. */
  nature: NatureConique | 'point' | 'droite' | 'deux droites'
  /** Texte de la nature (« ellipse », « deux droites sécantes (deux génératrices) »…). */
  texte: string
  /** Détail : l'angle du plan comparé à celui des génératrices. */
  detail: string
  /** Inclinaison du plan et des génératrices (degrés). */
  beta: number
  generatrices: number
  /** Morceaux de courbe dans la partie dessinée (|z| ≤ H) ; fermee : la courbe fait le tour (cercle, ellipse). */
  branches: { pts: V[]; fermee: boolean }[]
  /** Le plan passe par le sommet. */
  parSommet: boolean
}

const texteDegres = (v: number) => `${texteCourt(v, 1)}°`

export function coniqueConeDouble(sc: Extract<SolideCourbe, { genre: 'coneDouble' }>, pl: Plan): Conique {
  const { n, k } = planUnitaire(pl)
  const alpha = deg(sc.alpha)
  const beta = deg(Math.acos(Math.min(1, Math.abs(n.z))))
  const gen = 90 - alpha
  const nat = natureConique(beta, alpha)
  const S = tailleCourbe(sc)
  const k0 = k - dot(n, sc.c)
  const parSommet = Math.abs(k0) < 1e-9 * Math.max(1, S)
  const sa = Math.sin(sc.alpha)
  const ca = Math.cos(sc.alpha)
  const g = (t: number): V => ({ x: sa * Math.cos(t), y: sa * Math.sin(t), z: ca })
  const comparaison = nat === 'parabole' ? `plan incliné de ${texteDegres(beta)}, comme les génératrices` : nat === 'cercle' ? 'plan perpendiculaire à l’axe' : `plan incliné de ${texteDegres(beta)} ${beta < gen ? '<' : '>'} ${texteDegres(gen)} (génératrices)`
  const branches: { pts: V[]; fermee: boolean }[] = []
  const tmax = sc.H / ca
  if (parSommet) {
    // Par le sommet : génératrices contenues dans le plan (n·g(θ) = 0).
    const A = n.x * sa
    const B = n.y * sa
    const C = n.z * ca
    const Rr = Math.hypot(A, B)
    const phi = Math.atan2(B, A)
    const ligne = (t: number) => branches.push({ pts: [add(sc.c, mul(g(t), -tmax)), add(sc.c, mul(g(t), tmax))], fermee: false })
    if (nat === 'parabole') {
      ligne(phi + Math.acos(Math.max(-1, Math.min(1, -C / (Rr || 1)))))
      return { nature: 'droite', texte: 'droite (une génératrice)', detail: comparaison, beta, generatrices: gen, branches, parSommet }
    }
    if (nat === 'hyperbole') {
      const c = Math.acos(Math.max(-1, Math.min(1, -C / (Rr || 1))))
      ligne(phi + c)
      ligne(phi - c)
      return { nature: 'deux droites', texte: 'deux droites sécantes (deux génératrices)', detail: comparaison, beta, generatrices: gen, branches, parSommet }
    }
    branches.push({ pts: [sc.c], fermee: false })
    return { nature: 'point', texte: 'point (le sommet)', detail: comparaison, beta, generatrices: gen, branches, parSommet }
  }
  // Point de la courbe sur la génératrice θ : t = k0 / (n·g(θ)) ; gardé si |z| ≤ H.
  const N = 720
  const tEn = (th: number) => {
    const den = dot(n, g(th))
    return Math.abs(den) < 1e-14 ? Infinity : k0 / den
  }
  const ok = (th: number) => Math.abs(tEn(th)) <= tmax * (1 + 1e-12)
  const pt = (th: number) => add(sc.c, mul(g(th), tEn(th)))
  // Bord de la partie dessinée (|t| = tmax) entre deux θ, par bissection.
  const bordEntre = (a: number, b: number) => {
    let [lo, hi] = [a, b]
    const oka = ok(a)
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2
      if (ok(m) === oka) lo = m
      else hi = m
    }
    return oka ? lo : hi
  }
  const valides = Array.from({ length: N }, (_, i) => ok((2 * Math.PI * i) / N))
  if (valides.every(Boolean)) {
    branches.push({ pts: Array.from({ length: N }, (_, i) => pt((2 * Math.PI * i) / N)), fermee: true })
  } else if (valides.some(Boolean)) {
    // Départ sur un échantillon non valide : chaque suite de valides est un morceau (passages par 2π compris).
    const depart = valides.findIndex((v) => !v)
    let courant: V[] | null = null
    for (let s = 1; s <= N; s++) {
      const i = (depart + s) % N
      const th = (2 * Math.PI * (depart + s)) / N
      const avant = (2 * Math.PI * (depart + s - 1)) / N
      if (valides[i]) {
        if (!courant) courant = [pt(bordEntre(avant, th))]
        courant.push(pt(th))
      } else if (courant) {
        courant.push(pt(bordEntre(avant, th)))
        branches.push({ pts: courant, fermee: false })
        courant = null
      }
    }
    if (courant) branches.push({ pts: courant, fermee: false })
  }
  const textes: Record<NatureConique, string> = { cercle: 'cercle', ellipse: 'ellipse', parabole: 'parabole', hyperbole: 'hyperbole (deux branches)' }
  return { nature: nat, texte: textes[nat], detail: comparaison, beta, generatrices: gen, branches, parSommet }
}

// ---------- plan réglé (curseurs h, β, d) ----------

export interface PlanRegle {
  regle: true
  id: string
  /** h : hauteur où le plan coupe l'axe ; β : inclinaison (degrés, 0 = perpendiculaire à l'axe) ; d : décalage vers l'avant. */
  params: Record<string, Parametre>
  animation?: { nom: string; debut: number } | null
}

/** Plan réglé lu (valeurs des curseurs) : normale (sin β ; 0 ; cos β) — tournée vers l'observateur de la cavalière —, passe par
 * (xc + d ; yc ; h). β = 90° : plan vertical face à l'observateur, à la distance |d| de l'axe. */
export function planDeRegle(axe: { x: number; y: number }, v: { h: number; β: number; d: number }): Plan {
  const b = rad(v.β)
  const n = { x: Math.sin(b), y: 0, z: Math.cos(b) }
  const q = { x: axe.x + v.d, y: axe.y, z: v.h }
  const nn = { x: Math.abs(n.x) < 1e-15 ? 0 : n.x, y: 0, z: Math.abs(n.z) < 1e-15 ? 0 : n.z }
  return { n: nn, k: dot(nn, q) }
}

/** Plan réglé : données valides ? (lecture tolérante : sinon ignoré). */
export function regleValide(s: unknown): s is PlanRegle {
  if (!s || typeof s !== 'object' || (s as PlanRegle).regle !== true) return false
  const p = (s as PlanRegle).params
  return !!p && ['h', 'β', 'd'].every((k) => p[k] && [p[k].v, p[k].min, p[k].max, p[k].pas].every((x) => typeof x === 'number' && Number.isFinite(x)) && p[k].pas > 0)
}

// ---------- dessin ----------

const CLAIR = [214, 229, 242]
const FONCE = [86, 120, 158]
function teinte(l: number): string {
  const c = CLAIR.map((x, i) => Math.round(FONCE[i] + (x - FONCE[i]) * Math.max(0, Math.min(1, l))))
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`
}
const lumiere = (obs: V) => unit(add(obs, { x: 0, y: -0.35, z: 0.85 }))
const eclairage = (n: V, L: V) => 0.3 + 0.7 * Math.max(0, dot(n, L))

/** Morceaux vus / cachés d'une polyligne (une visibilité par point ; une transition coupe au milieu). */
function morceauxPolyligne(pts: P2[], vus: boolean[], ferme: boolean): { pts: P2[]; cache: boolean }[] {
  const n = pts.length
  if (n < 2) return []
  const res: { pts: P2[]; cache: boolean }[] = []
  const m = ferme ? n : n - 1
  let cur: P2[] = [pts[0]]
  let etat = vus[0]
  for (let i = 0; i < m; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]
    const vb = vus[(i + 1) % n]
    if (vb === etat) cur.push(b)
    else {
      const mid: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      cur.push(mid)
      res.push({ pts: cur, cache: !etat })
      cur = [mid, b]
      etat = vb
    }
  }
  res.push({ pts: cur, cache: !etat })
  // Fermée : le premier et le dernier morceau se rejoignent s'ils ont le même état.
  if (ferme && res.length > 1 && res[0].cache === res[res.length - 1].cache) {
    const der = res.pop()!
    res[0] = { pts: [...der.pts, ...res[0].pts.slice(1)], cache: res[0].cache }
  }
  return res
}

const cercle = (c: V, r: number, n = 96): V[] => Array.from({ length: n }, (_, i) => ({ x: c.x + r * Math.cos((2 * Math.PI * i) / n), y: c.y + r * Math.sin((2 * Math.PI * i) / n), z: c.z }))

export interface DessinCourbe {
  /** Sous la surface : bords cachés (pointillés), axe. */
  dessous: Primitive[]
  /** Surface ombrée (groupe translucide). */
  surface: Primitive[]
  /** Par-dessus : bords et contours vus. */
  dessus: Primitive[]
}

const TRAIT = '#33434f'

/** Dessin d'un solide courbe : facettes vues ombrées (groupe translucide), bords des bases (cachés en pointillé), contours. */
export function dessinerCourbe(sc: SolideCourbe, ecran: (p: V) => P2, obs: V): DessinCourbe {
  const dessous: Primitive[] = []
  const dessus: Primitive[] = []
  const facettes: Primitive[] = []
  const L = lumiere(obs)
  const facette = (pts: V[], nrm: V, recto = true) => {
    const l = eclairage(recto ? nrm : mul(nrm, -1), L) * (recto ? 1 : 0.62)
    const c = teinte(l)
    facettes.push({ k: 'poly', pts: pts.map(ecran), fill: c, opacite: 1, stroke: c, filet: 0.8, role: 'facette-solide' })
  }
  const ligne = (pts: V[], vus: boolean[], ferme: boolean, role: string, ep = 3) => {
    for (const m of morceauxPolyligne(pts.map(ecran), vus, ferme)) (m.cache ? dessous : dessus).push({ k: 'ligne', pts: m.pts, stroke: TRAIT, ep: m.cache ? 2.5 : ep, cache: m.cache, role })
  }
  const N = 48
  if (sc.genre === 'cylindre' || sc.genre === 'cone') {
    const haut = add(sc.c, mul(EZ, sc.h))
    const nLat = (t: number): V => (sc.genre === 'cylindre' ? { x: Math.cos(t), y: Math.sin(t), z: 0 } : unit({ x: sc.h * Math.cos(t), y: sc.h * Math.sin(t), z: sc.r }))
    const P = (t: number, z: 0 | 1): V => (z === 1 && sc.genre === 'cone' ? haut : { x: sc.c.x + sc.r * Math.cos(t), y: sc.c.y + sc.r * Math.sin(t), z: sc.c.z + z * sc.h })
    // Facettes latérales vues.
    for (let i = 0; i < N; i++) {
      const [t0, t1] = [(2 * Math.PI * i) / N, (2 * Math.PI * (i + 1)) / N]
      const nm = nLat((t0 + t1) / 2)
      if (dot(nm, obs) <= 0) continue
      facette(sc.genre === 'cylindre' ? [P(t0, 0), P(t1, 0), P(t1, 1), P(t0, 1)] : [P(t0, 0), P(t1, 0), haut], nm)
    }
    // Bases (disques) vues.
    const basVu = -obs.z > 1e-9
    const hautVu = sc.genre === 'cylindre' && obs.z > 1e-9
    if (basVu) facette(cercle(sc.c, sc.r), { x: 0, y: 0, z: -1 })
    if (hautVu) facette(cercle(haut, sc.r), EZ)
    // Bords des bases : vus si la base ou la surface latérale voisine regarde l'observateur.
    const M = 120
    const angles = Array.from({ length: M }, (_, i) => (2 * Math.PI * i) / M)
    ligne(angles.map((t) => P(t, 0)), angles.map((t) => basVu || dot(nLat(t), obs) > 1e-9), true, 'arete-cercle')
    if (sc.genre === 'cylindre') ligne(angles.map((t) => P(t, 1)), angles.map((t) => hautVu || dot(nLat(t), obs) > 1e-9), true, 'arete-cercle')
    // Contours apparents (génératrices où la surface latérale tourne le dos).
    const oxy = Math.hypot(obs.x, obs.y)
    if (oxy > 1e-6) {
      const t0 = Math.atan2(obs.y, obs.x)
      const c = sc.genre === 'cylindre' ? 0 : (-sc.r * obs.z) / (sc.h * oxy)
      if (Math.abs(c) < 1) for (const s of [1, -1]) {
        const t = t0 + s * Math.acos(c)
        dessus.push({ k: 'seg', a: ecran(P(t, 0)), b: ecran(P(t, 1)), stroke: TRAIT, ep: 3, role: 'arete-generatrice' })
      }
    }
    // Axe / hauteur (pointillé fin).
    dessous.push({ k: 'seg', a: ecran(sc.c), b: ecran(haut), stroke: '#7a8791', ep: 1.5, cache: true, role: 'axe-solide' })
  } else if (sc.genre === 'sphere') {
    const LAT = 18
    const LON = 36
    const P = (la: number, lo: number): V => ({ x: sc.c.x + sc.r * Math.cos(la) * Math.cos(lo), y: sc.c.y + sc.r * Math.cos(la) * Math.sin(lo), z: sc.c.z + sc.r * Math.sin(la) })
    for (let i = 0; i < LAT; i++)
      for (let j = 0; j < LON; j++) {
        const [la0, la1] = [-Math.PI / 2 + (Math.PI * i) / LAT, -Math.PI / 2 + (Math.PI * (i + 1)) / LAT]
        const [lo0, lo1] = [(2 * Math.PI * j) / LON, (2 * Math.PI * (j + 1)) / LON]
        const nm = unit(sub(P((la0 + la1) / 2, (lo0 + lo1) / 2), sc.c))
        if (dot(nm, obs) <= 0) continue
        facette(i === 0 ? [P(la0, 0), P(la1, lo0), P(la1, lo1)] : i === LAT - 1 ? [P(la0, lo0), P(la0, lo1), P(la1, 0)] : [P(la0, lo0), P(la0, lo1), P(la1, lo1), P(la1, lo0)], nm)
      }
    // Contour apparent : grand cercle perpendiculaire à la direction de vue (ellipse en cavalière).
    const [e1, e2] = basePlan(obs)
    const M = 160
    const contour = Array.from({ length: M }, (_, i) => add(sc.c, add(mul(e1, sc.r * Math.cos((2 * Math.PI * i) / M)), mul(e2, sc.r * Math.sin((2 * Math.PI * i) / M)))))
    dessus.push({ k: 'ligne', pts: [...contour, contour[0]].map(ecran), stroke: TRAIT, ep: 3, role: 'arete-contour' })
    // Équateur : moitié cachée en pointillé.
    const eq = cercle(sc.c, sc.r, 120)
    ligne(eq, eq.map((p) => dot(unit(sub(p, sc.c)), obs) > 1e-9), true, 'arete-equateur', 2)
  } else {
    // Cône double : facettes des deux nappes, recto et verso, peintes du plus loin au plus proche.
    const R = rayonConeDouble(sc)
    // 4 anneaux × 40 secteurs × 2 nappes = 320 facettes (mesuré : comme une surface animée, voir la règle « Espace (3D) »).
    const ANNEAUX = 4
    const N = 40
    const quads: { pts: V[]; n: V; prof: number }[] = []
    for (const s of [1, -1])
      for (let a = 0; a < ANNEAUX; a++)
        for (let i = 0; i < N; i++) {
          const [t0, t1] = [(2 * Math.PI * i) / N, (2 * Math.PI * (i + 1)) / N]
          const [z0, z1] = [(sc.H * a) / ANNEAUX, (sc.H * (a + 1)) / ANNEAUX]
          const P = (t: number, z: number): V => ({ x: sc.c.x + (R * z * Math.cos(t)) / sc.H, y: sc.c.y + (R * z * Math.sin(t)) / sc.H, z: sc.c.z + s * z })
          const tm = (t0 + t1) / 2
          const nm = unit({ x: Math.cos(sc.alpha) * Math.cos(tm), y: Math.cos(sc.alpha) * Math.sin(tm), z: -s * Math.sin(sc.alpha) })
          const pts = a === 0 ? [P(t0, z1), P(t1, z1), sc.c] : [P(t0, z0), P(t1, z0), P(t1, z1), P(t0, z1)]
          const cen = mul(pts.reduce((x, y) => add(x, y), { x: 0, y: 0, z: 0 }), 1 / pts.length)
          quads.push({ pts, n: nm, prof: dot(cen, obs) })
        }
    quads.sort((a, b) => a.prof - b.prof)
    for (const q of quads) facette(q.pts, q.n, dot(q.n, obs) > 0)
    // Bords (z = ±H) et contours apparents de chaque nappe.
    for (const s of [1, -1]) {
      const bord = cercle(add(sc.c, mul(EZ, s * sc.H)), R, 120)
      dessus.push({ k: 'ligne', pts: [...bord, bord[0]].map(ecran), stroke: TRAIT, ep: 2.5, role: 'arete-bord' })
      const oxy = Math.hypot(obs.x, obs.y)
      if (oxy > 1e-6) {
        const c = (s * Math.tan(sc.alpha) * obs.z) / oxy
        if (Math.abs(c) < 1)
          for (const e of [1, -1]) {
            const t = Math.atan2(obs.y, obs.x) + e * Math.acos(c)
            dessus.push({ k: 'seg', a: ecran(sc.c), b: ecran({ x: sc.c.x + R * Math.cos(t), y: sc.c.y + R * Math.sin(t), z: sc.c.z + s * sc.H }), stroke: TRAIT, ep: 2.5, role: 'arete-generatrice' })
          }
      }
    }
    dessous.push({ k: 'seg', a: ecran(add(sc.c, mul(EZ, -sc.H - 0.6))), b: ecran(add(sc.c, mul(EZ, sc.H + 0.6))), stroke: '#7a8791', ep: 1.5, cache: true, role: 'axe-solide' })
  }
  return { dessous, surface: facettes.length ? [{ k: 'groupe', prims: facettes, opacite: sc.genre === 'coneDouble' ? 0.42 : 0.5, role: 'surface-solide' }] : [], dessus }
}

/** Section d'un solide courbe dessinée : région orange translucide, bord épais (parties cachées en pointillé). */
export function dessinerSectionCourbe(sc: Exclude<SolideCourbe, { genre: 'coneDouble' }>, sec: SectionCourbe, ecran: (p: V) => P2, obs: V, couleur: string): { dessous: Primitive[]; dessus: Primitive[] } {
  const dessous: Primitive[] = []
  const dessus: Primitive[] = []
  if (sec.sorte === 'vide') return { dessous, dessus }
  if (sec.sorte === 'point') {
    dessus.push({ k: 'pt', p: ecran(sec.bord[0]), couleur, r: 7, role: 'point-section' })
    return { dessous, dessus }
  }
  if (sec.sorte === 'segment') {
    dessus.push({ k: 'seg', a: ecran(sec.bord[0]), b: ecran(sec.bord[1]), stroke: couleur, ep: 5, role: 'cote-section' })
    return { dessous, dessus }
  }
  const pts = sec.bord.map(ecran)
  // Le plan contient une base : la section est cette base (vue ou cachée comme elle).
  const vus = sec.surBase !== undefined ? sec.bord.map((p) => vuSurCourbe(sc, p, [sec.surBase!], obs)) : sec.bord.map((p, i) => vuSurCourbe(sc, p, sec.actives[i], obs))
  dessus.push({ k: 'poly', pts, fill: couleur, opacite: 0.3, role: 'section' })
  for (const m of morceauxPolyligne(pts, vus, true)) (m.cache ? dessous : dessus).push({ k: 'ligne', pts: m.pts, stroke: couleur, ep: m.cache ? 3.5 : 4.5, cache: m.cache, role: 'bord-section' })
  return { dessous, dessus }
}

/** Conique dessinée : région de chaque morceau (fermé par la corde du bord) translucide, courbe épaisse, parties sur la face
 * cachée du cône en pointillé. */
export function dessinerConique(sc: Extract<SolideCourbe, { genre: 'coneDouble' }>, co: Conique, ecran: (p: V) => P2, obs: V, couleur: string): Primitive[] {
  const res: Primitive[] = []
  const vu = (p: V) => {
    const z = p.z - sc.c.z
    if (Math.abs(z) < 1e-9) return true
    const u = radial(sc.c, p)
    return dot(unit({ x: Math.cos(sc.alpha) * u.x, y: Math.cos(sc.alpha) * u.y, z: -Math.sign(z) * Math.sin(sc.alpha) }), obs) > 1e-9
  }
  if (co.nature === 'point') {
    res.push({ k: 'pt', p: ecran(sc.c), couleur, r: 8, role: 'conique-point' })
    return res
  }
  for (const b of co.branches) {
    const pts = b.pts.map(ecran)
    if (co.nature !== 'droite' && co.nature !== 'deux droites') res.push({ k: 'poly', pts, fill: couleur, opacite: 0.2, role: 'section' })
    if (co.nature === 'droite' || co.nature === 'deux droites') {
      res.push({ k: 'seg', a: pts[0], b: pts[1], stroke: couleur, ep: 5, role: 'conique' })
      continue
    }
    for (const m of morceauxPolyligne(pts, b.pts.map(vu), b.fermee)) res.push({ k: 'ligne', pts: m.pts, stroke: couleur, ep: m.cache ? 3.5 : 5, cache: m.cache, role: 'conique' })
  }
  return res
}

/** Polygone d'un plan coupé à une boîte [lo, hi] (dessin translucide du plan réglé). */
export function planDansBoite(pl: Plan, lo: V, hi: V): V[] {
  const { n, k } = planUnitaire(pl)
  const coins: V[] = []
  for (let i = 0; i < 8; i++) coins.push({ x: i & 1 ? hi.x : lo.x, y: i & 2 ? hi.y : lo.y, z: i & 4 ? hi.z : lo.z })
  const pts: V[] = []
  for (let i = 0; i < 8; i++)
    for (const b of [1, 2, 4]) {
      if (i & b) continue
      const p = coins[i]
      const q = coins[i | b]
      const dp = dot(n, p) - k
      const dq = dot(n, q) - k
      if ((dp < 0 && dq < 0) || (dp > 0 && dq > 0) || Math.abs(dp - dq) < 1e-15) continue
      const t = dp / (dp - dq)
      const x = add(p, mul(sub(q, p), t))
      if (!pts.some((y) => norm(sub(x, y)) < 1e-9)) pts.push(x)
    }
  if (pts.length < 3) return []
  const c = mul(pts.reduce((a, b) => add(a, b), { x: 0, y: 0, z: 0 }), 1 / pts.length)
  const [u, w] = basePlan(n)
  return pts.sort((a, b) => Math.atan2(dot(sub(a, c), w), dot(sub(a, c), u)) - Math.atan2(dot(sub(b, c), w), dot(sub(b, c), u)))
}
