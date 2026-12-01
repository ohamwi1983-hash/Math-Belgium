/**
 * Lieu géométrique avec trace (planche 3 de « projection 2 », validée le 29/11/2026 avec toutes ses propositions), PUR :
 * - le point M se pose sur une courbe DÉJÀ tracée (cercle, ellipse, droite, parabole, fonction, courbe paramétrée), piloté
 *   par un curseur animable (`Lieu.u` : angle en degrés sur une courbe fermée, abscisse ou paramètre sinon) ;
 * - le point P se construit à partir de M et des points de l'onglet Points : milieu, symétrique (d'un point ou d'une
 *   droite), projeté orthogonal, point à une distance donnée, intersection de deux droites mobiles (génératrices) ;
 * - P laisse sa trace (intervalle balayé `Lieu.balaye`, une donnée : les deux écrans dessinent la même chose) ;
 * - l'équation du lieu : reconnue par le site quand c'est une droite ou une conique (ajustement sur des points du lieu,
 *   coefficients ENTIERS retrouvés, sinon rien n'est inventé), cachée jusqu'au clic ; ou tapée par le professeur ;
 * - coordonnées de P en fonction du paramètre (constructions affines, supports cercle / ellipse / droite / parabole /
 *   fonction).
 */
import type { Courbe, PageBlanche } from './annotations'
import type { ModeAngle } from './calculatrice'
import { ajouterA, coefficientsConique, developper, estFonction, lireBornesT, lireCourbe, lireCourbeElement, reconnaitreConique } from './equations'
import type { CoefficientsConique, LectureCourbe } from './equations'
import type { Fonction2 } from './traceur'
import { xMax, xMin, depuisPxY } from './traceur'
import { fonctionCourbe, lirePoint, reconnaitre, valeurAnimee, valeursCourbe } from './traceurEnrichi'
import type { PointRepere } from './traceurEnrichi'
import { repereVue } from './vue'

export type Pt = [number, number]
export type Construction = 'milieu' | 'symetrique' | 'projete' | 'distance' | 'generatrices'

/** Élément « lieu » d'une page « repère ». */
export interface Lieu {
  genre: 'lieu'
  id: string
  /** Courbe de la page sur laquelle M se déplace. */
  support: string
  /** Position de M : angle en degrés (courbe fermée, sans borne : plusieurs tours) ou abscisse / paramètre. */
  u: number
  /** Animation de M (valeur calculée dans chaque fenêtre d'après `debut`) ; `depart` = u au départ. */
  animation?: { debut: number; depart: number } | null
  /** Intervalle de u déjà parcouru : la trace de P. */
  balaye: [number, number]
  construction: Construction
  /** Champs de la phrase de construction (textes tapés : « A », « M », « (AB) », « Ox », « 2 »). */
  a: string
  b: string
  /** Génératrices : la seconde droite passe par B, perpendiculaire à (AM) ou parallèle à (OM). */
  variante?: 'perpendiculaire' | 'parallele'
  trace: boolean
  coordonnees: boolean
  /** Équation reconnue par le site, superposée (décochée d'office). */
  equation: boolean
  /** Équation tapée par le professeur (dessinée en pointillé vert). */
  equationTapee?: string
}

export const CONSTRUCTIONS: [Construction, string][] = [
  ['milieu', 'milieu'],
  ['symetrique', 'symétrique'],
  ['projete', 'projeté orthogonal'],
  ['distance', 'à une distance'],
  ['generatrices', 'génératrices'],
]

/** Un tour de M en 8 s (courbe fermée) ; aller-retour en 6 s sinon (comme les curseurs). */
export const PERIODE_TOUR = 8000

// ---------- support : la courbe où M se déplace ----------

export interface Support {
  ferme: boolean
  /** Bornes de u (courbe fermée : 0 à 360). */
  min: number
  max: number
  point: (u: number) => Pt | null
  /** M = Σ vecs[i] · g_i(t), g_0 = 1 (pour écrire les coordonnées de P) ; absent : pas d'écriture. */
  base?: { vecs: Pt[]; tex: string[] }
  /** « 110° », « x = 2,5 ». */
  texteU: (u: number) => string
}

const deg = Math.PI / 180
const texteNb = (v: number, d = 2) => {
  const r = Number(v.toFixed(d))
  return String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−')
}

/** Coefficients A…F d'une équation lue (polynôme de degré ≤ 2 en x et y), ou null. */
export function coefficientsLecture(l: LectureCourbe, mode: ModeAngle, valeurs: Record<string, number> = {}): CoefficientsConique | null {
  if (!l.ok || l.sorte !== 'equation') return null
  const o = { mode, valeurs, lettreY: 'y' }
  const g = developper(l.gauche, o)
  const d = developper(l.droite, o)
  if (!g || !d) return null
  return coefficientsConique(ajouterA(g, d, -1))
}

/** Bornes d'abscisse de la vue (un peu au-delà du cadre). */
function bornesVue(page: PageBlanche): [number, number] {
  const r = repereVue(page)
  return [xMin(r), xMax(r)]
}

/** Courbes de la page où M peut se poser (fonction, cercle, ellipse, droite, parabole, paramétrée). */
export function supportDe(c: Courbe, page: PageBlanche): Support | null {
  const valeurs = valeursCourbe(c)
  const [x0, x1] = bornesVue(page)
  const texteX = (u: number) => `x = ${texteNb(u)}`
  if (estFonction(c)) {
    const f = fonctionCourbe(c, page)
    if (!f) return null
    return { ferme: false, min: x0, max: x1, point: (u) => (Number.isFinite(f(u)) ? [u, f(u)] : null), base: { vecs: [[0, 0], [1, 0], [0, 1]], tex: ['', 't', `${c.nom}(t)`] }, texteU: texteX }
  }
  const l = lireCourbeElement(c, page.angle, valeurs)
  if (!l.ok) return null
  if (l.sorte === 'parametree') {
    const b = lireBornesT(c.tDe, c.tA)
    if (!b) return null
    return { ferme: false, min: b.de, max: b.a, point: (u) => (Number.isFinite(l.X(u)) && Number.isFinite(l.Y(u)) ? [l.X(u), l.Y(u)] : null), texteU: (u) => `t = ${texteNb(u)}` }
  }
  if (l.sorte !== 'equation') return null
  const q = coefficientsLecture(l, page.angle, valeurs)
  if (!q) return null
  const nul = (v: number) => Math.abs(v) < 1e-10
  if (nul(q.A) && nul(q.B) && nul(q.C)) {
    if (nul(q.D) && nul(q.E)) return null
    if (!nul(q.E)) {
      const [m, p] = [-q.D / q.E, -q.F / q.E]
      return { ferme: false, min: x0, max: x1, point: (u) => [u, m * u + p], base: { vecs: [[0, p], [1, m]], tex: ['', 't'] }, texteU: texteX }
    }
    const xc = -q.F / q.D
    const r = repereVue(page)
    const [y0, y1] = [depuisPxY(720, r), depuisPxY(0, r)]
    return { ferme: false, min: y0, max: y1, point: (u) => [xc, u], base: { vecs: [[xc, 0], [0, 1]], tex: ['', 't'] }, texteU: (u) => `y = ${texteNb(u)}` }
  }
  const k = reconnaitreConique(q)
  if (k.genre === 'cercle' || k.genre === 'ellipse') {
    const [px, py] = k.genre === 'cercle' ? [k.r, k.r] : k.axe === 'x' ? [k.a, k.b] : [k.b, k.a]
    return {
      ferme: true,
      min: 0,
      max: 360,
      point: (u) => [k.h + px * Math.cos(u * deg), k.k + py * Math.sin(u * deg)],
      base: { vecs: [[k.h, k.k], [px, 0], [0, py]], tex: ['', '\\cos t', '\\sin t'] },
      texteU: (u) => `${texteNb((((u % 360) + 360) % 360), 0)}°`,
    }
  }
  if (k.genre === 'parabole') {
    const a = 1 / (2 * k.p)
    if (k.axe === 'y') return { ferme: false, min: x0, max: x1, point: (u) => [u, k.k + a * (u - k.h) ** 2], base: { vecs: [[0, k.k + a * k.h * k.h], [1, -2 * a * k.h], [0, a]], tex: ['', 't', 't^2'] }, texteU: texteX }
    const r = repereVue(page)
    const [y0, y1] = [depuisPxY(720, r), depuisPxY(0, r)]
    return { ferme: false, min: y0, max: y1, point: (u) => [k.h + a * (u - k.k) ** 2, u], base: { vecs: [[k.h + a * k.k * k.k, 0], [-2 * a * k.k, 1], [a, 0]], tex: ['', 't', 't^2'] }, texteU: (u) => `y = ${texteNb(u)}` }
  }
  return null
}

/** Position de M à l'instant `maintenant` (animation comprise). */
export function positionM(l: Pick<Lieu, 'u' | 'animation'>, s: Pick<Support, 'ferme' | 'min' | 'max'>, maintenant = Date.now()): number {
  if (!l.animation) return l.u
  if (s.ferme) return l.animation.depart + (360 * (maintenant - l.animation.debut)) / PERIODE_TOUR
  return valeurAnimee({ v: l.u, min: s.min, max: s.max, pas: 1 }, l.animation.debut, maintenant)
}

/** Début d'une animation qui part de `u` (courbe ouverte : en montant, sans saut). */
export function debutAnimationLieu(u: number, s: Pick<Support, 'ferme' | 'min' | 'max'>, maintenant: number): number {
  if (s.ferme || s.max <= s.min) return maintenant
  const t = Math.max(0, Math.min(1, (u - s.min) / (s.max - s.min)))
  return maintenant - t * 3000
}

/** Intervalle parcouru (trace) à l'instant `maintenant`, animation comprise. */
export function balayeA(l: Pick<Lieu, 'u' | 'animation' | 'balaye'>, s: Pick<Support, 'ferme' | 'min' | 'max'>, maintenant = Date.now()): [number, number] {
  let [a, b] = l.balaye
  if (!l.animation) return [a, b]
  if (s.ferme) {
    const u = positionM(l, s, maintenant)
    return [Math.min(a, l.animation.depart, u), Math.max(b, l.animation.depart, u)]
  }
  const duree = maintenant - l.animation.debut
  if (duree >= 6000) return [Math.min(a, s.min), Math.max(b, s.max)]
  const n = Math.max(2, Math.ceil(duree / 30))
  for (let i = 0; i <= n; i++) {
    const v = valeurAnimee({ v: l.u, min: s.min, max: s.max, pas: 1 }, l.animation.debut, l.animation.debut + (duree * i) / n)
    a = Math.min(a, v)
    b = Math.max(b, v)
  }
  return [a, b]
}

/** Nouvelle valeur de u quand le curseur d'une courbe fermée indique `v` (0–360) : le représentant le plus proche (pas de saut). */
export function uDepuisCurseur(u: number, v: number, ferme: boolean): number {
  if (!ferme) return v
  const mod = ((u % 360) + 360) % 360
  return u + ((((v - mod + 540) % 360) + 360) % 360) - 180
}

// ---------- constructions ----------

export type Objet = { genre: 'M' } | { genre: 'point'; p: Pt; tex: string } | { genre: 'droite'; p: Pt; d: Pt; tex: string }
export type LectureObjet = { ok: true; objet: Objet } | { ok: false; erreur: string }

/** « A » (point de l'onglet Points), « M », « (AB) » ou « AB » (droite), « Ox », « Oy », « (6 ; 0) ». */
export function lireObjet(texte: string, points: Pick<PointRepere, 'nom' | 'x' | 'y'>[]): LectureObjet {
  const t = texte.trim().replace(/\s+/g, '')
  if (!t) return { ok: false, erreur: 'Écrivez le nom d’un point (onglet Points).' }
  if (t === 'M' || t === 'm') return { ok: true, objet: { genre: 'M' } }
  const parNom = new Map(points.map((p) => [p.nom, p]))
  const direct = parNom.get(t)
  if (direct) return { ok: true, objet: { genre: 'point', p: [direct.x, direct.y], tex: direct.nom } }
  const axe = /^[([]?O([xy])[)\]]?$/i.exec(t)
  if (axe) {
    const x = axe[1].toLowerCase() === 'x'
    return { ok: true, objet: { genre: 'droite', p: [0, 0], d: x ? [1, 0] : [0, 1], tex: x ? '(Ox)' : '(Oy)' } }
  }
  if (t.includes(';')) {
    const l = lirePoint(t.startsWith('(') ? t : `(${t}`, [])
    if (l.ok && l.genre === 'point') return { ok: true, objet: { genre: 'point', p: [l.x, l.y], tex: `\\left(${reconnaitre(l.x) ?? texteNb(l.x)}\\,;\\,${reconnaitre(l.y) ?? texteNb(l.y)}\\right)` } }
    return { ok: false, erreur: l.ok ? 'Coordonnées illisibles.' : l.erreur }
  }
  const s = t.replace(/^[([](.*)[)\]]$/, '$1')
  for (const A of points)
    for (const B of points)
      if (A !== B && A.nom + B.nom === s) {
        if (A.x === B.x && A.y === B.y) return { ok: false, erreur: `${A.nom} et ${B.nom} sont confondus : pas de droite.` }
        return { ok: true, objet: { genre: 'droite', p: [A.x, A.y], d: [B.x - A.x, B.y - A.y], tex: `(${A.nom}${B.nom})` } }
      }
  if (s.includes('M') && s.length > 1) return { ok: false, erreur: 'La droite ne peut pas passer par M ici.' }
  const nom = s.length <= 2 ? s : null
  return { ok: false, erreur: nom ? `Le point ${nom} n’existe pas : placez-le d’abord (onglet Points).` : 'Écrivez un point (« A »), une droite (« (AB) », « Ox », « Oy »).' }
}

export interface TraitConstruction {
  sorte: 'segment' | 'droite'
  a: Pt
  b: Pt
  style: 'plein' | 'tirets' | 'clair'
}
export interface ResultatConstruction {
  P: Pt | null
  traits: TraitConstruction[]
  /** Segment gardé en gris très clair aux positions passées ([AM] pour le milieu). */
  principal: [Pt, Pt] | null
}
export type Preparation = { ok: true; f: (M: Pt) => ResultatConstruction; latex: string; affine: boolean } | { ok: false; erreur: string }

const projeter = (M: Pt, p: Pt, d: Pt): Pt => {
  const k = ((M[0] - p[0]) * d[0] + (M[1] - p[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])
  return [p[0] + k * d[0], p[1] + k * d[1]]
}
/** Intersection des droites (p, d) et (q, e) ; null si parallèles. */
export function intersection(p: Pt, d: Pt, q: Pt, e: Pt): Pt | null {
  const det = d[0] * e[1] - d[1] * e[0]
  if (Math.abs(det) < 1e-12 * Math.max(1, Math.hypot(...d) * Math.hypot(...e))) return null
  const k = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / det
  return [p[0] + k * d[0], p[1] + k * d[1]]
}

function lireNombreSimple(t: string): number | null {
  const s = t.trim().replace(/\s+/g, '').replace(',', '.').replace(/[−–—]/g, '-')
  if (!/^-?\d+(\.\d+)?$|^-?\d+\/\d+$/.test(s)) return null
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number)
    return b === 0 ? null : a / b
  }
  return Number(s)
}

/** Lit la phrase de construction : fonction M → P (et traits de construction), LaTeX « P = milieu de [AM] ». */
export function preparer(l: Pick<Lieu, 'construction' | 'a' | 'b' | 'variante'>, points: Pick<PointRepere, 'nom' | 'x' | 'y'>[]): Preparation {
  const A = lireObjet(l.a, points)
  if (!A.ok) return A
  const a = A.objet
  let prep: { f: (M: Pt) => ResultatConstruction; latex: string }
  switch (l.construction) {
    case 'milieu': {
      const B = lireObjet(l.b || 'M', points)
      if (!B.ok) return B
      const b = B.objet
      if (a.genre === 'droite' || b.genre === 'droite') return { ok: false, erreur: 'Le milieu se prend entre deux points.' }
      if ((a.genre === 'M') === (b.genre === 'M')) return { ok: false, erreur: a.genre === 'M' ? 'Il faut un autre point que M.' : 'Un des deux points doit être M.' }
      const fixe = (a.genre === 'point' ? a : b) as Extract<Objet, { genre: 'point' }>
      prep = {
        latex: `P = \\text{milieu de } [${a.genre === 'M' ? 'M' : fixe.tex}${b.genre === 'M' ? 'M' : fixe.tex}]`,
        f: (M) => ({ P: [(fixe.p[0] + M[0]) / 2, (fixe.p[1] + M[1]) / 2], traits: [{ sorte: 'segment', a: fixe.p, b: M, style: 'plein' }], principal: [fixe.p, M] }),
      }
      break
    }
    case 'symetrique': {
      if (a.genre === 'M') return { ok: false, erreur: 'Le centre (ou l’axe) doit être un autre point que M, ou une droite.' }
      if (a.genre === 'point')
        prep = {
          latex: `P = \\text{symétrique de } M \\text{ par rapport à } ${a.tex}`,
          f: (M) => {
            const P: Pt = [2 * a.p[0] - M[0], 2 * a.p[1] - M[1]]
            return { P, traits: [{ sorte: 'segment', a: M, b: P, style: 'tirets' }], principal: [M, P] }
          },
        }
      else
        prep = {
          latex: `P = \\text{symétrique de } M \\text{ par rapport à } ${a.tex}`,
          f: (M) => {
            const H = projeter(M, a.p, a.d)
            const P: Pt = [2 * H[0] - M[0], 2 * H[1] - M[1]]
            return { P, traits: [{ sorte: 'droite', a: a.p, b: [a.p[0] + a.d[0], a.p[1] + a.d[1]], style: 'clair' }, { sorte: 'segment', a: M, b: P, style: 'tirets' }], principal: [M, P] }
          },
        }
      break
    }
    case 'projete': {
      if (a.genre !== 'droite') return { ok: false, erreur: 'Il faut une droite : « (AB) », « Ox » ou « Oy ».' }
      prep = {
        latex: `P = \\text{projeté orthogonal de } M \\text{ sur } ${a.tex}`,
        f: (M) => {
          const P = projeter(M, a.p, a.d)
          return { P, traits: [{ sorte: 'droite', a: a.p, b: [a.p[0] + a.d[0], a.p[1] + a.d[1]], style: 'clair' }, { sorte: 'segment', a: M, b: P, style: 'tirets' }], principal: [M, P] }
        },
      }
      break
    }
    case 'distance': {
      if (a.genre !== 'point') return { ok: false, erreur: 'Il faut un point fixe autre que M (onglet Points).' }
      const d = lireNombreSimple(l.b)
      if (d === null) return { ok: false, erreur: 'Écrivez la distance MP (un nombre : « 2 », « 1,5 »).' }
      const dTex = reconnaitre(d) ?? texteNb(d)
      prep = {
        latex: `P \\in [${a.tex}M),\\ MP = ${dTex}`,
        f: (M) => {
          const L = Math.hypot(M[0] - a.p[0], M[1] - a.p[1])
          if (L < 1e-12) return { P: null, traits: [], principal: null }
          const P: Pt = [M[0] + (d * (M[0] - a.p[0])) / L, M[1] + (d * (M[1] - a.p[1])) / L]
          const loin = Math.hypot(P[0] - a.p[0], P[1] - a.p[1]) > L ? P : M
          return { P, traits: [{ sorte: 'segment', a: a.p, b: loin, style: 'plein' }], principal: [a.p, loin] }
        },
      }
      break
    }
    case 'generatrices': {
      if (a.genre !== 'point') return { ok: false, erreur: 'La première droite passe par M et par un point fixe A (onglet Points).' }
      if (!l.b.trim()) return { ok: false, erreur: 'La seconde droite passe par un point fixe B (onglet Points, ou ses coordonnées « (10 ; 0) »).' }
      const B = lireObjet(l.b, points)
      if (!B.ok) return B
      const b = B.objet
      if (b.genre !== 'point') return { ok: false, erreur: 'La seconde droite passe par un point fixe B (onglet Points).' }
      const para = l.variante === 'parallele'
      prep = {
        latex: para ? `P = (${a.tex}M) \\cap d_2,\\ d_2 \\parallel (OM) \\text{ par } ${b.tex}` : `P = (${a.tex}M) \\cap d_2,\\ d_2 \\perp (${a.tex}M) \\text{ par } ${b.tex}`,
        f: (M) => {
          const u: Pt = [M[0] - a.p[0], M[1] - a.p[1]]
          if (Math.hypot(...u) < 1e-12) return { P: null, traits: [], principal: null }
          const e: Pt = para ? M : [-u[1], u[0]]
          if (Math.hypot(...e) < 1e-12) return { P: null, traits: [], principal: null }
          const P = intersection(a.p, u, b.p, e)
          return {
            P,
            traits: [
              { sorte: 'droite', a: a.p, b: M, style: 'clair' },
              { sorte: 'droite', a: b.p, b: [b.p[0] + e[0], b.p[1] + e[1]], style: 'clair' },
            ],
            principal: [a.p, M],
          }
        },
      }
      break
    }
  }
  return { ok: true, ...prep, affine: estAffine(prep.f) }
}

/** La construction est-elle affine (P = c + L·M) ? Vérifiée sur deux points de contrôle. */
function estAffine(f: (M: Pt) => ResultatConstruction): boolean {
  const aff = affineDe(f)
  if (!aff) return false
  for (const M of [
    [2.37, -1.21],
    [-3.13, 4.71],
  ] as Pt[]) {
    const P = f(M).P
    if (!P) return false
    const Q = appliquer(aff, M)
    if (Math.hypot(P[0] - Q[0], P[1] - Q[1]) > 1e-9 * Math.max(1, Math.hypot(...P))) return false
  }
  return true
}
type Affine = { c: Pt; L: [[number, number], [number, number]] }
function affineDe(f: (M: Pt) => ResultatConstruction): Affine | null {
  const O = f([0, 0]).P
  const X = f([1, 0]).P
  const Y = f([0, 1]).P
  if (!O || !X || !Y) return null
  return {
    c: O,
    L: [
      [X[0] - O[0], Y[0] - O[0]],
      [X[1] - O[1], Y[1] - O[1]],
    ],
  }
}
const appliquer = (a: Affine, M: Pt): Pt => [a.c[0] + a.L[0][0] * M[0] + a.L[0][1] * M[1], a.c[1] + a.L[1][0] * M[0] + a.L[1][1] * M[1]]

// ---------- coordonnées de P en fonction du paramètre ----------

/** Coefficient exact en LaTeX (« 2 », « \frac{3}{2} », « \sqrt{2} ») ou null. */
const exact = (v: number) => {
  const r = reconnaitre(v, 1e-9)
  return r
}

/** Somme Σ c_i · g_i en LaTeX (« 3 + 2\cos t »), ou null si un coefficient n'est pas exact. */
export function latexCombinaison(coefs: number[], tex: string[]): string | null {
  let s = ''
  for (let i = 0; i < coefs.length; i++) {
    const c = coefs[i]
    if (Math.abs(c) < 1e-10) continue
    const r = exact(Math.abs(c))
    if (r === null) return null
    const signe = c < 0 ? '-' : s ? '+' : ''
    const corps = !tex[i] ? r : r === '1' ? tex[i] : `${r}${/^[0-9]/.test(tex[i]) ? '\\cdot ' : '\\,'}${tex[i]}`
    s += `${s && signe ? ` ${signe} ` : signe}${corps}`
  }
  return s || '0'
}

/** « P = (3 + 2\cos t\,;\,2\sin t) » : construction affine et support écrit (sinon null). */
export function coordonneesP(prep: Preparation, s: Support | null): string | null {
  if (!prep.ok || !prep.affine || !s?.base) return null
  const aff = affineDe(prep.f)
  if (!aff) return null
  const { vecs, tex } = s.base
  const cx: number[] = []
  const cy: number[] = []
  vecs.forEach((v, i) => {
    cx.push(aff.L[0][0] * v[0] + aff.L[0][1] * v[1] + (i === 0 ? aff.c[0] : 0))
    cy.push(aff.L[1][0] * v[0] + aff.L[1][1] * v[1] + (i === 0 ? aff.c[1] : 0))
  })
  const x = latexCombinaison(cx, tex)
  const y = latexCombinaison(cy, tex)
  if (x === null || y === null) return null
  return `P = \\left(${x}\\,;\\,${y}\\right)`
}

// ---------- points du lieu ----------

/** Points P(u) pour u de `a` à `b` (n + 1 échantillons ; null hors domaine). */
export function pointsLieu(s: Support, f: (M: Pt) => ResultatConstruction, a: number, b: number, n: number): (Pt | null)[] {
  const res: (Pt | null)[] = []
  for (let i = 0; i <= n; i++) {
    const M = s.point(a + ((b - a) * i) / n)
    const P = M ? f(M).P : null
    res.push(P && Number.isFinite(P[0]) && Number.isFinite(P[1]) ? P : null)
  }
  return res
}

// ---------- équation du lieu (droite ou conique, coefficients entiers) ----------

/** Valeurs propres / vecteurs propres d'une matrice symétrique (Jacobi). */
function jacobi(m: number[][]): { valeurs: number[]; vecteurs: number[][] } {
  const n = m.length
  const a = m.map((r) => [...r])
  const v: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  for (let tour = 0; tour < 100; tour++) {
    let hors = 0
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) hors += a[i][j] * a[i][j]
    if (hors < 1e-30) break
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-300) continue
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q])
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const akp = a[k][p]
          const akq = a[k][q]
          a[k][p] = c * akp - s * akq
          a[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k]
          const aqk = a[q][k]
          a[p][k] = c * apk - s * aqk
          a[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k][p]
          const vkq = v[k][q]
          v[k][p] = c * vkp - s * vkq
          v[k][q] = s * vkp + c * vkq
        }
      }
  }
  return { valeurs: a.map((r, i) => r[i]), vecteurs: v }
}

const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b))

/** Coefficients rendus entiers (le premier non nul positif, pgcd 1) ; null si ce n'est pas possible (≤ 60 au dénominateur). */
export function entiers(coefs: number[]): number[] | null {
  const max = Math.max(...coefs.map(Math.abs))
  if (max === 0) return null
  const ref = coefs.find((c) => Math.abs(c) > 1e-9 * max)!
  const base = coefs.map((c) => c / ref)
  for (let q = 1; q <= 60; q++) {
    const essai = base.map((c) => c * q)
    if (essai.every((c) => Math.abs(c - Math.round(c)) < 1e-6 * Math.max(1, Math.abs(c)))) {
      const n = essai.map((c) => Math.round(c))
      const g = n.reduce((acc, c) => pgcd(acc, Math.abs(c)), 0) || 1
      return n.map((c) => c / g + 0)
    }
  }
  return null
}

/** Nombre écrit pour la calculatrice (« 3 », « 3/2 », « 1,5 ») ; null s'il n'est pas rationnel simple. */
function nbCalc(v: number): string | null {
  for (let q = 1; q <= 60; q++) {
    const p = Math.round(v * q)
    if (Math.abs(v * q - p) < 1e-7 * Math.max(1, Math.abs(v * q))) {
      const g = pgcd(Math.abs(p), q) || 1
      const [pp, qq] = [p / g, q / g]
      return qq === 1 ? String(pp) : `${pp}/${qq}`
    }
  }
  return null
}
/** « x » , « (x-3) », « (x+3/2) ». */
function decale(lettre: string, h: number): string | null {
  if (Math.abs(h) < 1e-12) return lettre
  const t = nbCalc(Math.abs(h))
  if (t === null) return null
  return `(${lettre}${h > 0 ? '-' : '+'}${t})`
}
/** « 4 », « −(x−1)^2 »… : coefficient devant un terme. */
function facteur(a: number, terme: string): string | null {
  if (Math.abs(a - 1) < 1e-12) return terme
  if (Math.abs(a + 1) < 1e-12) return `-${terme}`
  const t = nbCalc(a)
  return t === null ? null : `${t}${terme}`
}
const plus = (s: string) => (s.startsWith('-') ? s : `+${s}`)

export type EquationLieu = { ok: true; saisie: string; latex: string; nature: string | null; lecture: LectureCourbe } | { ok: false; raison: string }

/** Écriture lisible d'une conique à coefficients entiers (formes réduites translatées), ou forme développée. */
function saisieConique(n: number[]): { saisie: string; nature: string | null } {
  const [A, B, C, D, E, F] = n
  const q = { A, B, C, D, E, F }
  const latexNb = (v: number) => reconnaitre(v, 1e-9) ?? texteNb(v)
  const point = (x: number, y: number) => `\\left(${latexNb(x)}\\,;\\,${latexNb(y)}\\right)`
  const k = B === 0 && (A !== 0 || C !== 0) ? reconnaitreConique(q) : null
  if (k?.genre === 'cercle') {
    const [X, Y, r2] = [decale('x', k.h), decale('y', k.k), nbCalc(k.r * k.r)]
    if (X && Y && r2) return { saisie: `${X}^2+${Y}^2=${r2}`, nature: `\\text{cercle de centre } ${point(k.h, k.k)} \\text{ et de rayon } ${latexNb(k.r)}` }
  }
  if (k && (k.genre === 'ellipse' || k.genre === 'hyperbole')) {
    const h = -D / (2 * A)
    const kk = -E / (2 * C)
    const K = (D * D) / (4 * A) + (E * E) / (4 * C) - F
    const [P, Q] = [K / A, K / C]
    const X = decale('x', h)
    const Y = decale('y', kk)
    const [p, qq] = [nbCalc(Math.abs(P)), nbCalc(Math.abs(Q))]
    if (X && Y && p && qq) {
      const t1 = `${P < 0 ? '-' : ''}${X}^2${p === '1' ? '' : `/${p.includes('/') ? `(${p})` : p}`}`
      const t2 = `${Q < 0 ? '-' : '+'}${Y}^2${qq === '1' ? '' : `/${qq.includes('/') ? `(${qq})` : qq}`}`
      return { saisie: `${t1}${t2}=1`, nature: `\\text{${k.genre} de centre } ${point(h, kk)}` }
    }
  }
  if (k?.genre === 'parabole') {
    const a = 1 / (2 * k.p)
    const T = k.axe === 'y' ? facteur(a, `${decale('x', k.h) ?? '?'}^2`) : facteur(a, `${decale('y', k.k) ?? '?'}^2`)
    const c = nbCalc(k.axe === 'y' ? k.k : k.h)
    if (T && c !== null && !T.includes('?')) {
      const fin = c === '0' ? '' : plus(c)
      return { saisie: `${k.axe === 'y' ? 'y' : 'x'}=${T}${fin}`, nature: `\\text{parabole de sommet } ${point(k.h, k.k)}` }
    }
  }
  if (A === 0 && C === 0 && B !== 0) {
    const h = -E / B
    const kk = -D / B
    const m = h * kk - F / B
    const [X, Y, M] = [decale('x', h), decale('y', kk), nbCalc(m)]
    if (X && Y && M) return { saisie: `${X}${Y}=${M}`, nature: `\\text{hyperbole équilatère}` }
  }
  // Forme développée.
  const termes: [number, string][] = [
    [A, 'x^2'],
    [B, 'xy'],
    [C, 'y^2'],
    [D, 'x'],
    [E, 'y'],
    [F, ''],
  ]
  let s = ''
  for (const [c, t] of termes) {
    if (c === 0) continue
    const corps = t ? (Math.abs(c) === 1 ? `${c < 0 ? '-' : ''}${t}` : `${c}${t}`) : String(c)
    s += s ? plus(corps) : corps
  }
  return { saisie: `${s}=0`, nature: null }
}

/**
 * Équation du lieu à partir de ses points : un point seul, une droite (y = mx + p, x = c) ou une conique (A x² + … = 0),
 * coefficients entiers retrouvés puis écrits proprement. Rien d'inventé : sinon `ok: false` avec la raison.
 */
export function equationLieu(echantillon: (Pt | null)[], mode: ModeAngle = 'rad'): EquationLieu {
  const pts = echantillon.filter((p): p is Pt => !!p)
  if (pts.length < 8) return { ok: false, raison: 'Trop peu de positions de P pour reconnaître le lieu.' }
  const echelle = Math.max(1, ...pts.map((p) => Math.max(Math.abs(p[0]), Math.abs(p[1]))))
  const [mx, my] = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]
  const etendue = Math.max(...pts.map((p) => Math.hypot(p[0] - mx, p[1] - my)))
  if (etendue < 1e-9 * echelle) return { ok: false, raison: 'Le lieu est un seul point.' }
  // Droite : axe principal des points.
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const [x, y] of pts) {
    sxx += (x - mx) ** 2
    sxy += (x - mx) * (y - my)
    syy += (y - my) ** 2
  }
  const { valeurs: vl, vecteurs: vv } = jacobi([
    [sxx, sxy],
    [sxy, syy],
  ])
  const iMin: number = vl[0] < vl[1] ? 0 : 1
  const nrm: Pt = [vv[0][iMin], vv[1][iMin]]
  const ecartDroite = Math.max(...pts.map((p) => Math.abs(nrm[0] * (p[0] - mx) + nrm[1] * (p[1] - my))))
  let n: number[] | null = null
  if (ecartDroite < 1e-7 * echelle) {
    const e = entiers([nrm[0], nrm[1], -(nrm[0] * mx + nrm[1] * my)])
    if (!e) return { ok: false, raison: 'C’est une droite, mais ses coefficients ne sont pas simples.' }
    const [a, b, c] = e
    let saisie: string
    if (b === 0) saisie = `x=${nbCalc(-c / a)}`
    else {
      const m = -a / b
      const p = -c / b
      const M = Math.abs(m) < 1e-12 ? '' : facteur(m, 'x')
      const P = nbCalc(p)
      if (M === null || P === null) return { ok: false, raison: 'C’est une droite, mais ses coefficients ne sont pas simples.' }
      saisie = `y=${M}${M && P === '0' ? '' : M ? plus(P) : P}`
    }
    const lecture = lireCourbe(saisie, mode)
    if (!lecture.ok) return { ok: false, raison: lecture.erreur }
    return { ok: true, saisie, latex: lecture.sorte === 'fonction' ? `y = ${lecture.latex}` : lecture.latex, nature: '\\text{droite}', lecture }
  }
  // Conique : noyau de la matrice des monômes (coordonnées réduites pour la précision).
  const k = echelle
  const M = Array.from({ length: 6 }, () => Array(6).fill(0) as number[])
  for (const [x0, y0] of pts) {
    const [x, y] = [x0 / k, y0 / k]
    const r = [x * x, x * y, y * y, x, y, 1]
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) M[i][j] += r[i] * r[j]
  }
  const { valeurs, vecteurs } = jacobi(M)
  let iv = 0
  for (let i = 1; i < 6; i++) if (valeurs[i] < valeurs[iv]) iv = i
  const v = vecteurs.map((r) => r[iv])
  // Écart géométrique : |Q| / |∇Q| en chaque point.
  let pire = 0
  for (const [x0, y0] of pts) {
    const [x, y] = [x0 / k, y0 / k]
    const Q = v[0] * x * x + v[1] * x * y + v[2] * y * y + v[3] * x + v[4] * y + v[5]
    const gx = 2 * v[0] * x + v[1] * y + v[3]
    const gy = v[1] * x + 2 * v[2] * y + v[4]
    pire = Math.max(pire, Math.abs(Q) / Math.max(1e-12, Math.hypot(gx, gy)))
  }
  if (pire > 1e-6) return { ok: false, raison: 'Ce lieu n’est ni une droite ni une conique : son équation n’est pas proposée ici.' }
  n = entiers([v[0] / (k * k), v[1] / (k * k), v[2] / (k * k), v[3] / k, v[4] / k, v[5]])
  if (!n) return { ok: false, raison: 'C’est une conique, mais ses coefficients ne sont pas simples.' }
  if (n[0] < 0 || (n[0] === 0 && n[2] < 0)) n = n.map((c) => -c + 0)
  const { saisie, nature } = saisieConique(n)
  const lecture = lireCourbe(saisie, mode)
  if (!lecture.ok) return { ok: false, raison: lecture.erreur }
  return { ok: true, saisie, latex: lecture.sorte === 'fonction' ? `${saisie.startsWith('x') ? 'x' : 'y'} = ${lecture.latex}` : lecture.latex, nature, lecture }
}

/** Équation tapée (par le professeur) : passe-t-elle par les points du lieu ? (tolérance d'un centième d'unité) */
export function colleALaTrace(l: LectureCourbe, echantillon: (Pt | null)[]): boolean | null {
  if (!l.ok) return null
  const pts = echantillon.filter((p): p is Pt => !!p)
  if (!pts.length) return null
  if (l.sorte === 'fonction') return pts.every(([x, y]) => Math.abs(l.f(x) - y) < 0.01 * Math.max(1, Math.abs(y)))
  if (l.sorte !== 'equation') return null
  const F: Fonction2 = l.F
  const h = 1e-5
  return pts.every(([x, y]) => {
    const v = F(x, y)
    const g = Math.hypot((F(x + h, y) - F(x - h, y)) / (2 * h), (F(x, y + h) - F(x, y - h)) / (2 * h))
    return Number.isFinite(v) && Math.abs(v) / Math.max(1e-9, g) < 0.01
  })
}

/** Lieu animé (le canvas est repeint à chaque image). */
export const lieuAnime = (e: { genre?: string; animation?: unknown }) => e.genre === 'lieu' && !!e.animation
