/**
 * Surfaces qui ne sont pas des fonctions z = f(x ; y) (08/12/2026, demande du professeur) : relations F(x ; y ; z) = G(x ; y ; z)
 * — « z² = x² + y² » (cône), « x² + y² + z² = 9 » (sphère), « x² + y² = 4 » (cylindre), « x²/4 + y²/9 + z² = 1 » (ellipsoïde),
 * « z² − x² − y² = 1 », « x = y² + z² » (paraboloïde). Partie PURE (aucun DOM, aucun React).
 *
 * Une relation est une `SurfaceEspace` avec `relation: true` (champ FACULTATIF : une page d'avant, sans ce champ, est relue et
 * dessinée à l'identique) ; sa saisie garde les deux membres (« x² + y² + z² = 9 ») et sa boîte est `domaine` (x, y) +
 * `domaineZ`. Dessin : maillage par « marching cubes » dans la boîte (grille de valeurs de F − G ; dans chaque cube, les points
 * où F − G change de signe sur les arêtes, reliés face par face — une face ambiguë est tranchée par la valeur en son centre,
 * la même pour les deux cubes qui la partagent : jamais de fente) ; un polygone par morceau de surface dans un cube, colorié
 * selon la hauteur comme une surface-fonction, ombré selon sa pente (face arrière plus sombre), ordre du peintre par la
 * profondeur ; filet = coupes régulières par x, y, z = constante. Coupes x ⁄ y ⁄ z = k : marching squares dans le plan de coupe
 * (cône coupé par z = 2 : le cercle x² + y² = 4, équation simplifiée quand la coupe est un polynôme). Point et plan tangent :
 * seulement pour les surfaces-fonctions.
 */
import { analyser, decouper, enLatex, ErreurCalcul } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { compilerXY } from './traceur'
import type { Fonction2 } from './traceur'
import { reconnaitre, substituer, valeursCourbe } from './traceurEnrichi'
import { chainer, contourGrille, latexNb, niveauxReguliers, texteCourt } from './surfaces'
import type { Maillage, SurfaceEspace, SurfacePreparee } from './surfaces'
import type { P2, V } from './espace'

// ---------- données ----------

/** Boîte d'office d'une relation : [−4 ; 4]³ (la sphère de rayon 3 et l'ellipsoïde y entrent entiers). */
export const DOMAINE_RELATION: [number, number, number, number] = [-4, 4, -4, 4]
export const DOMAINE_Z_RELATION: [number, number] = [-4, 4]
/** Cubes le long du plus grand côté de la boîte : fin au repos, allégé pendant un geste ou une animation (fluide). */
export const MAILLAGE_RELATION = 32
export const MAILLAGE_RELATION_LEGER = 16
/** Noms des relations : S₁, S₂… (jamais f(x ; y) : ce n'est pas une fonction). */
export const NOMS_RELATIONS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9']

export type Boite = [number, number, number, number, number, number]
/** Boîte [x0, x1, y0, y1, z0, z1] d'une relation. */
export const boiteRelation = (s: Pick<SurfaceEspace, 'domaine' | 'domaineZ'>): Boite => {
  const dz = s.domaineZ ?? DOMAINE_Z_RELATION
  return [s.domaine[0], s.domaine[1], s.domaine[2], s.domaine[3], dz[0], dz[1]]
}

/** « S1 » → « S_{1} ». */
export const latexNomRelation = (nom: string) => nom.replace(/^([A-Za-z])(\d+)$/, '$1_{$2}')

// ---------- saisie ----------

export type LectureRelation = { ok: true; nom: string | null; saisie: string; params: string[]; latex: string } | { ok: false; erreur: string }

const OPTIONS = { variable: true, parametres: true } as const

/** Lettres d'un membre : paramètres (autres que y, z) et variables présentes. */
function lettresDe(t: string): { params: string[]; variables: Set<string> } {
  const params: string[] = []
  const variables = new Set<string>()
  for (const j of decouper(t, OPTIONS)) {
    if (j.t === 'var') variables.add('x')
    else if (j.t === 'param') {
      if (j.v === 'y' || j.v === 'z') variables.add(j.v)
      else if (!params.includes(j.v)) params.push(j.v)
    }
  }
  return { params, variables }
}

/**
 * « x² + y² + z² = 9 », « S : z² = x² + y² » : relation entre x, y et z (un seul « = »), ses paramètres (a, k… : curseurs) et
 * son LaTeX. Message clair sinon (la saisie n'est jamais effacée).
 */
export function lireRelation(saisie: string, mode: ModeAngle = 'rad'): LectureRelation {
  const s = saisie.replace(/[−–—]/g, '-').replace(/ /g, ' ').trim()
  let nom: string | null = null
  let corps = s
  const pn = /^([a-zA-Z]\d?)\s*:\s*(.+)$/.exec(s)
  if (pn && !/^[xyz]$/.test(pn[1])) {
    nom = pn[1]
    corps = pn[2]
  }
  const parts = corps.split('=')
  if (parts.length !== 2) return { ok: false, erreur: 'Une surface s’écrit avec un seul « = », par exemple x² + y² + z² = 9.' }
  const [g, d] = parts.map((t) => t.trim())
  if (!g || !d) return { ok: false, erreur: `Il manque ce qui est ${g ? 'à droite' : 'à gauche'} du « = » : par exemple x² + y² + z² = 9.` }
  if (/\bans\b/i.test(corps)) return { ok: false, erreur: '« Ans » n’a pas de sens dans une surface.' }
  try {
    const ag = analyser(g, OPTIONS)
    const ad = analyser(d, OPTIONS)
    const [lg, ld] = [lettresDe(g), lettresDe(d)]
    const params = [...lg.params, ...ld.params.filter((p) => !lg.params.includes(p))]
    if (lg.variables.size + ld.variables.size === 0) return { ok: false, erreur: 'Il manque x, y ou z : par exemple x² + y² + z² = 9.' }
    const maj = params.find((p) => /[A-Z]/.test(p))
    if (maj) return { ok: false, erreur: `La lettre « ${maj} » n’est pas connue ici : x, y, z et des paramètres en minuscules (a, k…).` }
    return { ok: true, nom, saisie: `${g} = ${d}`, params, latex: `${enLatex(ag, mode, { fractions: true })} = ${enLatex(ad, mode, { fractions: true })}` }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? `${e.message}. Exemple : x² + y² + z² = 9.` : 'Relation illisible. Exemple : x² + y² + z² = 9.' }
  }
}

/** Membres analysés d'une relation (null si illisible). */
function membres(saisie: string): [Noeud, Noeud] | null {
  const parts = saisie.split('=')
  if (parts.length !== 2) return null
  try {
    return [analyser(parts[0].trim() || '0', OPTIONS), analyser(parts[1].trim() || '0', OPTIONS)]
  } catch {
    return null
  }
}

/** LaTeX d'une relation : « S_{1} : x^{2} + y^{2} + z^{2} = 9 ». */
export function latexRelation(s: Pick<SurfaceEspace, 'nom' | 'saisie'>, mode: ModeAngle = 'rad'): string {
  const m = membres(s.saisie)
  if (!m) return `${latexNomRelation(s.nom)} : \\text{?}`
  return `${latexNomRelation(s.nom)} : ${enLatex(m[0], mode, { fractions: true })} = ${enLatex(m[1], mode, { fractions: true })}`
}

// ---------- évaluation ----------

export interface FonctionRelation {
  /** F − G à z fixé (fonction de x et y) ; NaN hors du domaine de définition. */
  tranche: (z: number) => Fonction2
  /** F − G en (x ; y ; z). */
  F: (x: number, y: number, z: number) => number
}

const memoRelations = new Map<string, FonctionRelation | null>()
/** F − G compilée (une fonction de x et y par valeur de z, gardée en mémoire) ; null si la saisie est illisible. */
export function fonctionRelation(s: Pick<SurfaceEspace, 'saisie'>, mode: ModeAngle, valeurs: Record<string, number> = {}): FonctionRelation | null {
  const cle = `${mode}|${s.saisie}|${Object.entries(valeurs).map(([k, v]) => `${k}=${v}`).join(',')}`
  if (memoRelations.has(cle)) return memoRelations.get(cle)!
  const m = membres(s.saisie)
  let res: FonctionRelation | null = null
  if (m) {
    const arbre: Noeud = { t: 'bin', op: '-', a: m[0], b: { t: 'par', a: m[1] } }
    const tranches = new Map<number, Fonction2>()
    const tranche = (z: number): Fonction2 => {
      let f = tranches.get(z)
      if (!f) {
        if (tranches.size > 600) tranches.clear()
        try {
          f = compilerXY(arbre, mode, { ...valeurs, z }, 'y')
        } catch {
          f = () => NaN
        }
        tranches.set(z, f)
      }
      return f
    }
    res = { tranche, F: (x, y, z) => tranche(z)(x, y) }
  }
  if (memoRelations.size > 200) memoRelations.clear()
  memoRelations.set(cle, res)
  return res
}

/** Relation du premier degré sans paramètre (« x + y + z = 3 ») : c'est un PLAN, lu comme avant. */
export function estPlanRelation(saisie: string, mode: ModeAngle = 'rad'): boolean {
  const r = fonctionRelation({ saisie }, mode, {})
  if (!r) return false
  const k = r.F(0, 0, 0)
  const [a, b, c] = [r.F(1, 0, 0) - k, r.F(0, 1, 0) - k, r.F(0, 0, 1) - k]
  if (![k, a, b, c].every(Number.isFinite)) return false
  return [[1.7, -2.3, 0.6], [-3.1, 0.4, 2.9], [0.37, 2.9, -1.4]].every(([x, y, z]) => Math.abs(r.F(x, y, z) - (k + a * x + b * y + c * z)) < 1e-9 * (1 + Math.abs(k) + Math.abs(a * x) + Math.abs(b * y) + Math.abs(c * z)))
}

// ---------- maillage : marching cubes (polygone par morceau de surface dans un cube) ----------

export interface PolyRelation {
  pts: V[]
  /** Normale unitaire, tournée vers les F − G positifs (la même face partout). */
  n: V
}
export interface MailleRelation {
  polys: PolyRelation[]
  /** Hauteurs atteintes par la surface dans la boîte (couleurs). */
  zmin: number
  zmax: number
  /** Nœuds où F − G n'est pas définie. */
  trous: number
  /** Cubes le long de chaque axe. */
  nx: number
  ny: number
  nz: number
}

/** Coins d'un cube : bit 0 = x, bit 1 = y, bit 2 = z. Faces : quatre coins dans l'ordre du tour. */
const FACES: [number, number, number, number][] = [
  [0, 2, 6, 4],
  [1, 3, 7, 5],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
  [0, 1, 3, 2],
  [4, 5, 7, 6],
]
const cleArete = (a: number, b: number) => (a < b ? a * 8 + b : b * 8 + a)

/**
 * Maillage de F − G = 0 dans la boîte : grille de valeurs (z par tranches : une compilation par valeur de z), puis, dans chaque
 * cube où le signe change, les points de passage sur les arêtes reliés face par face (marching squares sur les six faces) en
 * boucles — un polygone par boucle. Cube touchant un point où F − G n'est pas définie : un trou.
 */
export function maillerRelation(rel: FonctionRelation, boite: Boite, n: number): MailleRelation {
  const [x0, x1, y0, y1, z0, z1] = boite
  const pas = Math.max(x1 - x0, y1 - y0, z1 - z0) / Math.max(2, n)
  const [nx, ny, nz] = [x1 - x0, y1 - y0, z1 - z0].map((e) => Math.max(2, Math.round(e / pas)))
  const xs = Array.from({ length: nx + 1 }, (_, i) => x0 + ((x1 - x0) * i) / nx)
  const ys = Array.from({ length: ny + 1 }, (_, j) => y0 + ((y1 - y0) * j) / ny)
  const zs = Array.from({ length: nz + 1 }, (_, k) => z0 + ((z1 - z0) * k) / nz)
  const NY = ny + 1
  const NZ = nz + 1
  const idx = (i: number, j: number, k: number) => (i * NY + j) * NZ + k
  const v = new Float64Array((nx + 1) * NY * NZ)
  let trous = 0
  for (let k = 0; k <= nz; k++) {
    const f = rel.tranche(zs[k])
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= ny; j++) {
        let w = f(xs[i], ys[j])
        if (!Number.isFinite(w)) {
          w = NaN
          trous++
        } else if (w === 0) w = 1e-12 // un nœud exactement sur la surface : du côté positif (pas de polygone dégénéré)
        v[idx(i, j, k)] = w
      }
  }
  const polys: PolyRelation[] = []
  let [zmin, zmax] = [Infinity, -Infinity]
  const c = new Float64Array(8)
  const P: V[] = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0 }))
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nz; k++) {
        let pos = 0
        let nan = false
        for (let b = 0; b < 8; b++) {
          const w = v[idx(i + (b & 1), j + ((b >> 1) & 1), k + ((b >> 2) & 1))]
          if (Number.isNaN(w)) {
            nan = true
            break
          }
          c[b] = w
          if (w > 0) pos++
        }
        if (nan || pos === 0 || pos === 8) continue
        for (let b = 0; b < 8; b++) {
          P[b].x = xs[i + (b & 1)]
          P[b].y = ys[j + ((b >> 1) & 1)]
          P[b].z = zs[k + ((b >> 2) & 1)]
        }
        // Points de passage sur les arêtes (interpolation linéaire) et segments face par face.
        const points = new Map<number, V>()
        const point = (a: number, b: number) => {
          const cl = cleArete(a, b)
          let p = points.get(cl)
          if (!p) {
            const t = c[a] / (c[a] - c[b])
            p = { x: P[a].x + (P[b].x - P[a].x) * t, y: P[a].y + (P[b].y - P[a].y) * t, z: P[a].z + (P[b].z - P[a].z) * t }
            points.set(cl, p)
          }
          return cl
        }
        const segs: [number, number][] = []
        for (const q of FACES) {
          const coupe: number[] = []
          for (let e = 0; e < 4; e++) {
            const [a, b] = [q[e], q[(e + 1) % 4]]
            coupe.push(c[a] > 0 !== c[b] > 0 ? point(a, b) : -1)
          }
          const pris = coupe.filter((x) => x >= 0)
          if (pris.length === 2) segs.push([pris[0], pris[1]])
          else if (pris.length === 4) {
            // Face ambiguë : le centre tranche (même décision pour les deux cubes qui partagent la face).
            const centre = (c[q[0]] + c[q[1]] + c[q[2]] + c[q[3]]) / 4
            if (centre > 0 === c[q[0]] > 0) {
              segs.push([coupe[0], coupe[1]])
              segs.push([coupe[2], coupe[3]])
            } else {
              segs.push([coupe[3], coupe[0]])
              segs.push([coupe[1], coupe[2]])
            }
          }
        }
        // Boucles : chaque point de passage appartient à deux faces, donc à deux segments.
        const vu = new Uint8Array(segs.length)
        // Gradient grossier du cube (orientation de la normale vers les valeurs positives).
        const g = {
          x: c[1] + c[3] + c[5] + c[7] - c[0] - c[2] - c[4] - c[6],
          y: c[2] + c[3] + c[6] + c[7] - c[0] - c[1] - c[4] - c[5],
          z: c[4] + c[5] + c[6] + c[7] - c[0] - c[1] - c[2] - c[3],
        }
        for (let s0 = 0; s0 < segs.length; s0++) {
          if (vu[s0]) continue
          vu[s0] = 1
          const boucle = [segs[s0][0], segs[s0][1]]
          for (;;) {
            const bout = boucle[boucle.length - 1]
            const s = segs.findIndex((x, ix) => !vu[ix] && (x[0] === bout || x[1] === bout))
            if (s < 0) break
            vu[s] = 1
            const autre = segs[s][0] === bout ? segs[s][1] : segs[s][0]
            if (autre === boucle[0]) break
            boucle.push(autre)
          }
          if (boucle.length < 3) continue
          const pts = boucle.map((cl) => points.get(cl)!)
          // Normale de Newell (polygone pas tout à fait plan), tournée vers le gradient.
          let nn = { x: 0, y: 0, z: 0 }
          for (let a = 0; a < pts.length; a++) {
            const p = pts[a]
            const q = pts[(a + 1) % pts.length]
            nn.x += (p.y - q.y) * (p.z + q.z)
            nn.y += (p.z - q.z) * (p.x + q.x)
            nn.z += (p.x - q.x) * (p.y + q.y)
          }
          const ln = Math.hypot(nn.x, nn.y, nn.z)
          if (ln < 1e-14) continue
          const sg = nn.x * g.x + nn.y * g.y + nn.z * g.z < 0 ? -1 : 1
          nn = { x: (sg * nn.x) / ln, y: (sg * nn.y) / ln, z: (sg * nn.z) / ln }
          for (const p of pts) {
            if (p.z < zmin) zmin = p.z
            if (p.z > zmax) zmax = p.z
          }
          polys.push({ pts, n: nn })
        }
      }
  if (!polys.length) [zmin, zmax] = [0, 0]
  return { polys, zmin, zmax, trous, nx, ny, nz }
}

/** Filet d'une relation : segments des coupes régulières par x, y, z = constante (≈ 5 par direction), posés sur la surface. */
export function filetRelation(polys: PolyRelation[], boite: Boite): [V, V][] {
  const res: [V, V][] = []
  const axes: (keyof V)[] = ['x', 'y', 'z']
  axes.forEach((a, ia) => {
    for (const L of niveauxReguliers(boite[2 * ia], boite[2 * ia + 1], 6)) {
      for (const { pts } of polys) {
        const croise: V[] = []
        for (let e = 0; e < pts.length; e++) {
          const p = pts[e]
          const q = pts[(e + 1) % pts.length]
          const [dp, dq] = [p[a] - L, q[a] - L]
          if (dp < 0 === dq < 0) continue
          const t = dp / (dp - dq)
          croise.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: p.z + (q.z - p.z) * t })
        }
        if (croise.length === 2) res.push([croise[0], croise[1]])
      }
    }
  })
  return res
}

/** Petite mémoire (la plus ancienne entrée part la première). */
function memoire<T>(taille: number) {
  const m = new Map<string, T>()
  return (cle: string, calcul: () => T): T => {
    const v = m.get(cle)
    if (v !== undefined) return v
    const r = calcul()
    if (m.size >= taille) m.delete(m.keys().next().value as string)
    m.set(cle, r)
    return r
  }
}
const memoMailles = memoire<MailleRelation & { filet: [V, V][] }>(12)
const memoCoupes = memoire<{ c: ReturnType<typeof coupeRelation>; equation: string | null }>(24)
const cleValeurs = (valeurs: Record<string, number>) => Object.entries(valeurs).map(([k, v]) => `${k}=${v}`).join(',')

// ---------- coupes x ⁄ y ⁄ z = k ----------

/** Variables du plan de coupe (dans l'ordre de l'encart « à plat »). */
export const LETTRES_COUPE: Record<'x' | 'y' | 'z', [string, string]> = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] }

/** F − G dans le plan de coupe, fonction des deux autres variables (u, v) ; et le point 3D de (u, v). */
function dansCoupe(rel: FonctionRelation, axe: 'x' | 'y' | 'z', k: number): { val: (u: number, v: number) => number; point: (u: number, v: number) => V } {
  if (axe === 'z') {
    const f = rel.tranche(k)
    return { val: (u, v) => f(u, v), point: (u, v) => ({ x: u, y: v, z: k }) }
  }
  if (axe === 'x') return { val: (u, v) => rel.tranche(v)(k, u), point: (u, v) => ({ x: k, y: u, z: v }) }
  return { val: (u, v) => rel.tranche(v)(u, k), point: (u, v) => ({ x: u, y: k, z: v }) }
}

/** Courbe de coupe : segments (marching squares) dans le plan de coupe, en (u ; v), sur une grille fine de la boîte. */
export function coupeRelation(rel: FonctionRelation, boite: Boite, axe: 'x' | 'y' | 'z', k: number, n = 120): { segs: [P2, P2][]; courbes: V[][]; u: [number, number]; v: [number, number] } {
  const [x0, x1, y0, y1, z0, z1] = boite
  const [u, v]: [[number, number], [number, number]] = axe === 'x' ? [[y0, y1], [z0, z1]] : axe === 'y' ? [[x0, x1], [z0, z1]] : [[x0, x1], [y0, y1]]
  const us = Array.from({ length: n + 1 }, (_, i) => u[0] + ((u[1] - u[0]) * i) / n)
  const vs = Array.from({ length: n + 1 }, (_, j) => v[0] + ((v[1] - v[0]) * j) / n)
  const { val, point } = dansCoupe(rel, axe, k)
  const g = new Float64Array((n + 1) * (n + 1))
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) g[i * (n + 1) + j] = val(us[i], vs[j])
  const segs = contourGrille(us, vs, (i, j) => g[i * (n + 1) + j], 0)
  return { segs, courbes: chainer(segs).map((l) => l.map(([a, b]) => point(a, b))), u, v }
}

/** Coefficients (du plus petit degré au plus grand) du polynôme de degré ≤ 4 qui passe par g(−2) … g(2) ; null s'il ne colle pas. */
function coefficients(g: (t: number) => number, verifier = true): number[] | null {
  const ts = [-2, -1, 0, 1, 2]
  const dd = ts.map(g)
  if (!dd.every(Number.isFinite)) return null
  for (let k = 1; k < 5; k++) for (let i = 4; i >= k; i--) dd[i] = (dd[i] - dd[i - 1]) / (ts[i] - ts[i - k])
  let coef = [dd[4]]
  for (let k = 3; k >= 0; k--) {
    const nv = new Array(coef.length + 1).fill(0)
    coef.forEach((c, i) => {
      nv[i + 1] += c
      nv[i] -= c * ts[k]
    })
    nv[0] += dd[k]
    coef = nv
  }
  if (verifier) {
    const P = (t: number) => coef.reduce((s, c, i) => s + c * Math.pow(t, i), 0)
    for (const t of [0.5, 1.7, -1.3, 2.9, -3.7]) {
      const w = g(t)
      if (!Number.isFinite(w) || Math.abs(w - P(t)) > 1e-7 * (1 + Math.abs(w))) return null
    }
  }
  return coef
}

/** Polynôme en (u ; v) (degré ≤ 4 en chaque lettre) qui coïncide avec F : C[i][j] devant u^i v^j, coefficients reconnus ; null sinon. */
export function polynome2(F: (u: number, v: number) => number): number[][] | null {
  const ts = [-2, -1, 0, 1, 2]
  const lignes: number[][] = []
  for (const v of ts) {
    const c = coefficients((u) => F(u, v))
    if (!c) return null
    lignes.push(c)
  }
  const C: number[][] = []
  for (let i = 0; i < 5; i++) {
    const c = coefficients((v) => {
      const j = ts.indexOf(v)
      return j >= 0 ? lignes[j][i] : NaN
    }, false)
    if (!c) return null
    C.push(c)
  }
  const P = (u: number, v: number) => C.reduce((s, row, i) => s + row.reduce((t, c, j) => t + c * Math.pow(u, i) * Math.pow(v, j), 0), 0)
  for (const [u, v] of [[0.5, 1.3], [1.7, -0.4], [-1.3, 2.2], [2.9, 0.7], [-0.37, -2.6], [3.3, 3.1]]) {
    const w = F(u, v)
    if (!Number.isFinite(w) || Math.abs(w - P(u, v)) > 1e-6 * (1 + Math.abs(w))) return null
  }
  for (const row of C)
    for (let j = 0; j < row.length; j++) {
      if (Math.abs(row[j]) < 1e-9) row[j] = 0
      else if (reconnaitre(row[j], 1e-7) === null) return null
    }
  return C
}

const pgcdEntiers = (a: number, b: number): number => (b === 0 ? a : pgcdEntiers(b, a % b))

/** LaTeX simplifié de C(u ; v) = 0 : constante à droite, premier terme positif, entiers divisés par leur PGCD. */
export function latexPolynome2(C: number[][], lettres: [string, string]): string {
  const termes: { i: number; j: number; c: number }[] = []
  C.forEach((row, i) => row.forEach((c, j) => c !== 0 && (i > 0 || j > 0) && termes.push({ i, j, c })))
  let K = C[0]?.[0] ?? 0
  if (!termes.length) return Math.abs(K) < 1e-9 ? '\\text{tout le plan}' : '\\text{aucun point}'
  // Signe : constante positive à droite quand il y en a une (x² + y² = 4), sinon premier terme positif.
  let signe = Math.abs(K) > 1e-12 ? (K > 0 ? -1 : 1) : termes.reduce((a, b) => (b.i + b.j > a.i + a.j || (b.i + b.j === a.i + a.j && b.i > a.i) ? b : a)).c < 0 ? -1 : 1
  // Degré total décroissant, termes positifs d'abord (z² − x² = 1), puis la puissance de la première lettre.
  termes.sort((a, b) => b.i + b.j - (a.i + a.j) || Number(b.c * signe > 0) - Number(a.c * signe > 0) || b.i - a.i)
  const tous = [...termes.map((t) => t.c), K]
  if (tous.every((c) => Math.abs(c - Math.round(c)) < 1e-9)) {
    const g = tous.map((c) => Math.abs(Math.round(c))).filter((c) => c > 0).reduce((a, b) => pgcdEntiers(a, b), 0)
    if (g > 1) signe /= g
  }
  K *= signe
  const corps = termes.map((t, ix) => {
    const c = t.c * signe
    const mono = `${t.i ? (t.i === 1 ? lettres[0] : `${lettres[0]}^{${t.i}}`) : ''}${t.j ? (t.j === 1 ? lettres[1] : `${lettres[1]}^{${t.j}}`) : ''}`
    // Fraction simple : « x²/4 » s'écrit \frac{x^{2}}{4} (comme au cours), pas 0,25x².
    const q = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((d) => Math.abs(Math.abs(c) * d - Math.round(Math.abs(c) * d)) < 1e-9 && Math.abs(c - Math.round(c)) > 1e-9)
    const p = q ? Math.round(Math.abs(c) * q) : 0
    const abs = q ? '' : (reconnaitre(Math.abs(c), 1e-7) ?? texteCourt(Math.abs(c)))
    const terme = q ? `\\frac{${p === 1 ? '' : p}${mono}}{${q}}` : abs === '1' ? mono : `${abs}${mono}`
    return ix === 0 ? (c < 0 ? `-${terme}` : terme) : c < 0 ? `- ${terme}` : `+ ${terme}`
  })
  return `${corps.join(' ')} = ${latexNb(Math.abs(K) < 1e-12 ? 0 : -K)}`
}

/** Remplace x (ou un paramètre y, z) d'un arbre par un nombre. */
function remplacer(n: Noeud, lettre: 'x' | 'y' | 'z', v: number, valeurs: Record<string, number>): Noeud {
  if (lettre !== 'x') return substituer(n, { ...valeurs, [lettre]: v })
  const nombre = (w: number): Noeud => (w < 0 ? { t: 'par', a: { t: 'neg', a: { t: 'nb', v: -w, src: String(-w) } } } : { t: 'nb', v: w, src: String(w) })
  const r = (m: Noeud): Noeud => {
    switch (m.t) {
      case 'var':
        return nombre(v)
      case 'par':
      case 'neg':
      case 'fn':
        return { ...m, a: r(m.a) } as Noeud
      case 'pow':
      case 'bin':
        return { ...m, a: r(m.a), b: r(m.b) } as Noeud
      default:
        return m
    }
  }
  return substituer(r(n), valeurs)
}

/**
 * Équation de la coupe d'une relation par x ⁄ y ⁄ z = k : polynôme simplifié quand c'en est un (cône z² = x² + y² coupé par
 * z = 2 : « x² + y² = 4 »), sinon la relation avec k remplacé.
 */
export function equationCoupeRelation(s: Pick<SurfaceEspace, 'saisie'>, axe: 'x' | 'y' | 'z', k: number, mode: ModeAngle, valeurs: Record<string, number> = {}): string | null {
  const rel = fonctionRelation(s, mode, valeurs)
  const m = membres(s.saisie)
  if (!rel || !m) return null
  const kk = Math.round(k * 1e6) / 1e6
  const { val } = dansCoupe(rel, axe, kk)
  const C = polynome2(val)
  if (C) return latexPolynome2(C, LETTRES_COUPE[axe])
  try {
    return `${enLatex(remplacer(m[0], axe, kk, valeurs), mode, { fractions: true })} = ${enLatex(remplacer(m[1], axe, kk, valeurs), mode, { fractions: true })}`
  } catch {
    return null
  }
}

// ---------- préparation (indépendante de la vue) ----------

export interface RelationPreparee {
  polys: PolyRelation[]
  filet: [V, V][]
  boite: Boite
}

/** Relation montrée : maillage (gardé en mémoire), filet, coupe ; même forme qu'une surface-fonction préparée. */
export function preparerRelation(s: SurfaceEspace, mode: ModeAngle, maintenant: number, n: number): SurfacePreparee | null {
  const valeurs = valeursCourbe(s, maintenant) ?? {}
  const rel = fonctionRelation(s, mode, valeurs)
  if (!rel) return null
  const boite = boiteRelation(s)
  // Maillage, filet et coupe gardés en mémoire : quand la vue tourne, rien n'est recalculé, tout est seulement projeté.
  const base = `${mode}|${s.saisie}|${cleValeurs(valeurs)}|${boite.join(',')}`
  const mm = memoMailles(`${base}|${n}`, () => {
    const r = maillerRelation(rel, boite, n)
    return { ...r, filet: filetRelation(r.polys, boite) }
  })
  const [x0, x1, y0, y1, z0, z1] = boite
  const m: Maillage = { n: mm.nx, dom: [x0, x1, y0, y1], xs: [], ys: [], z: new Float64Array(0), zlo: z0, zhi: z1, zmin: mm.zmin, zmax: mm.zmax, coupee: false, trous: mm.trous }
  let coupe: SurfacePreparee['coupe'] = null
  if (s.coupe) {
    const k = valeursCourbe(s.coupe, maintenant)?.k ?? s.coupe.params.k.v
    const axe = s.coupe.axe
    const { c, equation } = memoCoupes(`${base}|${axe}=${k}`, () => ({ c: coupeRelation(rel, boite, axe, k), equation: equationCoupeRelation(s, axe, k, mode, valeurs) }))
    coupe = { axe, k, courbes: c.courbes, courbes2D: [], segments2D: c.segs, equation, plat: { u: c.u, v: c.v, lettres: LETTRES_COUPE[axe] } }
  }
  return {
    s,
    f: () => NaN,
    m,
    valeurs,
    bas: { x: x0, y: y0, z: z0 },
    haut: { x: x1, y: y1, z: z1 },
    coupe,
    niveaux: [],
    points: [],
    rel: { polys: mm.polys, filet: mm.filet, boite },
  }
}

/** Notes du PowerPoint d'une relation : relation et boîte, coupe et son équation. */
export function notesRelation(sp: SurfacePreparee, versTexte: (t: string) => string): string[] {
  const t = (x: string) => versTexte(x).replace(/-/g, '−')
  const [x0, x1, y0, y1, z0, z1] = boiteRelation(sp.s)
  const b = (a: number, c: number) => `[${texteCourt(a)} ; ${texteCourt(c)}]`
  const l = [`${t(latexRelation(sp.s))} dans ${b(x0, x1)} × ${b(y0, y1)} × ${b(z0, z1)}${sp.s.params ? ` (${Object.entries(sp.valeurs).map(([k, v]) => `${k} = ${texteCourt(v)}`).join(', ')})` : ''}${sp.rel && !sp.rel.polys.length ? ' ; aucun point dans la boîte' : ''}`]
  if (sp.coupe) l.push(`Coupe de ${sp.s.nom} par ${sp.coupe.axe} = ${texteCourt(sp.coupe.k)}${sp.coupe.equation ? ` : ${t(sp.coupe.equation)}` : ''}`)
  return l
}
