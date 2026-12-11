/**
 * Traceur 2D de l'écran blanc « repère », lot 1 du 11/12/2026 (décision du professeur : toutes les propositions retenues), PUR
 * (aucun React, aucun canvas) :
 * - SÉCANTE → TANGENTE (5e, dérivées) : A(a ; f(a)) et B(a + h ; f(a + h)), taux [f(a + h) − f(a)] / h, curseur h animable vers 0
 *   (des deux côtés, h = 0 interdit : on s'arrête à ±0,01) ; à la limite, la tangente en a (celle de l'outil Tangente) ;
 * - COURBE DE LA DÉRIVÉE qui se dessine (5e) : un point glisse sur la courbe avec sa tangente, le point (x ; pente) laisse sa
 *   trace (f′) ; option f″ (même principe sur f′) ;
 * - ASYMPTOTES sur demande (5e, limites) : AV, AH, AO et leur équation exacte quand on sait la trouver ;
 * - RÉSOLUTION GRAPHIQUE (4e, 5e, 6e) : f(x) ≥ g(x), f(x) < k, f(x) = k… → ensemble des solutions (intervalles) ;
 * - RECTANGLES sous la courbe (6e, intégrales) : n rectangles à gauche / à droite / au milieu, ou trapèzes (sommes de Riemann).
 * Toute animation est une DONNÉE (`debut`) : chaque fenêtre calcule la même valeur au même instant (deux écrans), rien n'est
 * diffusé image par image. Lecture tolérante : un champ abîmé donne « rien à dessiner », jamais une erreur.
 */
import { analyser, formaterDecimal } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { compilerXY, sansPrefixe, xMax, xMin } from './traceur'
import type { Fonction, Repere } from './traceur'
import { calculerAire, calculerTangente, fonctionCourbe, reconnaitre, valeursCourbe } from './traceurEnrichi'
import type { Aire } from './traceurEnrichi'
import type { Courbe, ElementAnnotation, PageBlanche } from './annotations'
import { intersectionsCourbes } from './aireCourbes'
import { aDesAppels, resoudreAppels } from './appelsFonctions'
import { repereVue } from './vue'

const fini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

// ---------- nombres ----------

const approxLatex = (v: number, d = 2) => {
  const q = 10 ** d
  const w = Math.round(v * q) / q
  return formaterDecimal(w === 0 ? 0 : w).latex
}
/** « 2,5 », « −1 » (texte du panneau, des notes) : arrondi à `d` décimales, virgule, vrai signe moins. */
export const texteNombre = (v: number, d = 2) => {
  const q = 10 ** d
  const w = Math.round(v * q) / q
  return String(w === 0 ? 0 : w).replace('.', ',').replace('-', '−')
}
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b))

/** Racine carrée simplifiée : √m = k√r. */
function sortirCarres(m: number): [number, number] {
  let k = 1
  let r = m
  for (let i = 2; i * i <= r; i++)
    while (r % (i * i) === 0) {
      r /= i * i
      k *= i
    }
  return [k, r]
}

/**
 * Forme exacte d'une borne : celles de `reconnaitre` (entier, décimal court, fraction, multiple de π, racine), puis
 * (p ± k√r) / d (racines d'un trinôme : 1 + √2, (−1 + √5) / 2) ; null sinon. Tolérance serrée (les racines sont calculées
 * par bissection jusqu'au bout) et `verifier` (la forme trouvée annule-t-elle vraiment la fonction ?) contre les faux amis.
 */
export function formeBorne(v: number, verifier?: (c: number) => boolean): string | null {
  if (!Number.isFinite(v)) return null
  const r = reconnaitre(v, 1e-9)
  if (r !== null) return r
  for (const d of [1, 2, 3, 4, 6]) {
    for (let p = -12 * d; p <= 12 * d; p++) {
      if (p === 0 || pgcd(Math.abs(p), d) !== 1 && d !== 1) continue
      const w = v - p / d
      const m = w * w * d * d
      const mr = Math.round(m)
      if (mr < 2 || mr > 300 || Math.abs(m - mr) > 1e-8 * Math.max(1, mr)) continue
      const [k, rad] = sortirCarres(mr)
      if (rad === 1) continue
      const c = p / d + (w < 0 ? -1 : 1) * (k * Math.sqrt(rad)) / d
      if (verifier && !verifier(c)) continue
      const g = pgcd(pgcd(Math.abs(p), k), d)
      const [pp, kk, dd] = [p / g, k / g, d / g]
      const surd = `${kk === 1 ? '' : kk}\\sqrt{${rad}}`
      const num = `${pp}${w < 0 ? ' - ' : ' + '}${surd}`
      return dd === 1 ? num : `\\frac{${num}}{${dd}}`
    }
  }
  return null
}

// =====================================================================================================================
// 1. SÉCANTE → TANGENTE
// =====================================================================================================================

/** Sécante à une courbe de la page : A(a ; f(a)), B(a + h ; f(a + h)). `animation` : h va vers 0 (de `de` à ±0,01). */
export interface Secante {
  genre: 'secante'
  id: string
  courbe: string
  a: number
  h: number
  animation?: { debut: number; de: number } | null
}

export const COULEUR_SECANTE = '#6a3d9a'
/** h ne vaut jamais 0 (division par 0) : on s'arrête à ±0,01. */
export const H_MIN = 0.01
export const H_MAX = 5
/** Durée de l'approche de h vers 0 (ms) : même temps pour chaque décade (5 → 0,5 → 0,05…). */
export const DUREE_SECANTE = 6000

/** h sans jamais 0 : |h| ≥ 0,01 (le signe est gardé ; 0 → +0,01), |h| ≤ 5. */
export function hPermis(h: number, signe: 1 | -1 = 1): number {
  if (!fini(h)) return H_MIN * signe
  const s = h === 0 ? signe : Math.sign(h)
  return s * borne(Math.round(Math.abs(h) * 1e6) / 1e6, H_MIN, H_MAX)
}

/** h à l'instant donné (animation comprise) : décroissance géométrique de |de| à 0,01, du même côté. */
export function hSecante(s: Pick<Secante, 'h' | 'animation'>, maintenant = Date.now()): number {
  const an = s.animation
  if (!an || !fini(an.debut) || !fini(an.de)) return hPermis(s.h)
  const de = hPermis(an.de)
  const p = borne((maintenant - an.debut) / DUREE_SECANTE, 0, 1)
  const abs = Math.abs(de) * (H_MIN / Math.abs(de)) ** p
  return Math.sign(de) * Math.max(H_MIN, abs)
}

/** L'animation de h est-elle encore en cours (sinon : h est arrivé à ±0,01) ? */
export const secanteAnimee = (s: Pick<Secante, 'animation'>, maintenant = Date.now()) =>
  !!s.animation && fini(s.animation.debut) && maintenant - s.animation.debut < DUREE_SECANTE

/** h est-il à la limite (±0,01) ? La tangente en a apparaît. */
export const aLaLimite = (h: number) => Math.abs(h) <= H_MIN * 1.000001

export type ResultatSecante =
  | { ok: true; a: number; h: number; ya: number; yb: number; taux: number; latexTaux: string; exact: boolean; latexA: string; latexB: string; limite: boolean }
  | { ok: false; erreur: string }

/** Taux de variation [f(a + h) − f(a)] / h : exact quand il est simple (fraction, décimal court…), sinon « ≈ » à 0,01. */
export function calculerSecante(f: Fonction, a: number, h: number): ResultatSecante {
  if (!fini(a) || !fini(h) || h === 0) return { ok: false, erreur: 'h ne peut pas valoir 0 : on diviserait par 0.' }
  const ya = f(a)
  const yb = f(a + h)
  if (!Number.isFinite(ya)) return { ok: false, erreur: `La fonction n’est pas définie en a = ${texteNombre(a)}.` }
  if (!Number.isFinite(yb)) return { ok: false, erreur: `La fonction n’est pas définie en a + h = ${texteNombre(a + h)}.` }
  const taux = (yb - ya) / h
  const r = reconnaitre(taux, 1e-9)
  const pt = (x: number, y: number) => `\\left(${reconnaitre(x, 1e-9) ?? approxLatex(x)}\\,;\\,${reconnaitre(y, 1e-9) ?? `${approxLatex(y)}`}\\right)`
  return { ok: true, a, h, ya, yb, taux, latexTaux: r !== null ? `= ${r}` : `\\approx ${approxLatex(taux)}`, exact: r !== null, latexA: `A${pt(a, ya)}`, latexB: `B${pt(a + h, yb)}`, limite: aLaLimite(h) }
}

/** « \dfrac{f(1{,}5) - f(1)}{0{,}5} » : le taux écrit avec les valeurs. */
export function latexQuotient(nom: string, a: number, h: number): string {
  const n = (v: number) => reconnaitre(v, 1e-9) ?? approxLatex(v)
  const hb = n(h)
  return `\\dfrac{${nom}(${n(a + h)}) - ${nom}(${n(a)})}{${h < 0 ? `(${hb})` : hb}}`
}

// =====================================================================================================================
// 2. COURBE DE LA DÉRIVÉE QUI SE DESSINE
// =====================================================================================================================

/** Courbe de la dérivée d'une courbe de la page, tracée de `de` jusqu'au point courant x (≤ `a`). */
export interface Derivee {
  genre: 'derivee'
  id: string
  courbe: string
  /** Début et fin du parcours (abscisses : bords de la vue au départ). */
  de: number
  a: number
  /** Position du point à l'arrêt. */
  x: number
  /** Même principe sur f′ : tangente à f′ et trace de f″. */
  seconde: boolean
  /** Le point avance de `depart` vers `a` (toute la largeur de-a en `DUREE_DERIVEE`). */
  animation?: { debut: number; depart: number } | null
}

export const COULEUR_DERIVEE = '#b0307a'
export const COULEUR_DERIVEE2 = '#0f7c80'
export const DUREE_DERIVEE = 8000

/** Abscisse du point à l'instant donné (animation comprise), entre `de` et `a`. */
export function xDerivee(d: Pick<Derivee, 'de' | 'a' | 'x' | 'animation'>, maintenant = Date.now()): number {
  const [de, a] = [fini(d.de) ? d.de : 0, fini(d.a) ? d.a : 0]
  const [u, v] = de <= a ? [de, a] : [a, de]
  const an = d.animation
  if (!an || !fini(an.debut) || !fini(an.depart)) return borne(fini(d.x) ? d.x : u, u, v)
  return borne(an.depart + ((v - u) * (maintenant - an.debut)) / DUREE_DERIVEE, u, v)
}

export const deriveeAnimee = (d: Pick<Derivee, 'de' | 'a' | 'x' | 'animation'>, maintenant = Date.now()) => !!d.animation && xDerivee(d, maintenant) < Math.max(d.de, d.a) - 1e-12

/** Dérivée numérique (différences centrées + Richardson, comme la tangente) ; NaN là où il n'y a pas de tangente. */
export function deriveeEn(f: Fonction, x: number): number {
  const y0 = f(x)
  if (!Number.isFinite(y0)) return NaN
  const h = 1e-4 * Math.max(1, Math.abs(x))
  const [a, b, c, d] = [f(x - 2 * h), f(x - h), f(x + h), f(x + 2 * h)]
  if (![a, b, c, d].every(Number.isFinite)) return NaN
  const d1 = (c - b) / (2 * h)
  const d2 = (d - a) / (4 * h)
  const m = (4 * d1 - d2) / 3
  const mg = (y0 - b) / h
  const md = (c - y0) / h
  // Point anguleux : pas de tangente (le saut de pente reste au pas le plus fin).
  if (Math.abs(mg - md) > 1e-2 * (1 + Math.abs(m)) + 50 * h * (1 + Math.abs(m))) return NaN
  return Math.abs(m) > 1e7 ? NaN : m
}

/** Dérivée seconde numérique (différence seconde, Richardson) ; NaN si f n'est pas deux fois dérivable là. */
export function derivee2En(f: Fonction, x: number): number {
  const y0 = f(x)
  if (!Number.isFinite(y0)) return NaN
  const h = 1e-3 * Math.max(1, Math.abs(x))
  const [a, b, c, d] = [f(x - 2 * h), f(x - h), f(x + h), f(x + 2 * h)]
  if (![a, b, c, d].every(Number.isFinite)) return NaN
  const s1 = (c - 2 * y0 + b) / (h * h)
  const s2 = (d - 2 * y0 + a) / (4 * h * h)
  const v = (4 * s1 - s2) / 3
  if (!Number.isFinite(deriveeEn(f, x))) return NaN
  return Math.abs(v) > 1e7 ? NaN : v
}

/** Points (repère) de la courbe de f′ (ou f″) de u à v, coupés là où elle n'existe pas ou fait un saut. */
export function traceDerivee(f: Fonction, u: number, v: number, r: Repere, ordre: 1 | 2 = 1): [number, number][][] {
  const res: [number, number][][] = []
  if (!(v > u)) return res
  const largeurPx = ((v - u) / r.ex) * 40
  const n = Math.max(2, Math.min(1400, Math.ceil(largeurPx / 1.5)))
  const g = ordre === 1 ? (x: number) => deriveeEn(f, x) : (x: number) => derivee2En(f, x)
  let courant: [number, number][] = []
  let prec: [number, number] | null = null
  const px = (dy: number) => (Math.abs(dy) / r.ey) * 40
  /** Saut entre x0 et x1 (f′ de |x| en 0, asymptote de f′) : l'écart reste grand au pas le plus fin, ou un trou au milieu. */
  const saut = (x0: number, y0: number, x1: number, y1: number): boolean => {
    for (let k = 0; k < 30; k++) {
      if (px(y1 - y0) <= 24) return false
      const xm = (x0 + x1) / 2
      const ym = g(xm)
      if (!Number.isFinite(ym)) return true
      if (Math.abs(ym - y0) >= Math.abs(y1 - ym)) [x1, y1] = [xm, ym]
      else [x0, y0] = [xm, ym]
    }
    return px(y1 - y0) > 24
  }
  for (let i = 0; i <= n; i++) {
    const x = u + ((v - u) * i) / n
    const y = g(x)
    if (!Number.isFinite(y)) {
      if (courant.length > 1) res.push(courant)
      courant = []
      prec = null
      continue
    }
    if (prec !== null && px(y - prec[1]) > 24 && saut(prec[0], prec[1], x, y)) {
      if (courant.length > 1) res.push(courant)
      courant = []
    }
    courant.push([x, y])
    prec = [x, y]
  }
  if (courant.length > 1) res.push(courant)
  return res
}

// =====================================================================================================================
// 3. ASYMPTOTES SUR DEMANDE
// =====================================================================================================================

export type CoteAsymptote = 'gauche' | 'droite' | 'deux'
export type Asymptote =
  | { sorte: 'AV'; x: number; cote: CoteAsymptote; latex: string; exacte: boolean }
  | { sorte: 'AH' | 'AO'; m: number; p: number; cote: CoteAsymptote; latex: string; exacte: boolean }

type Poly = number[]
interface Rat {
  n: Poly
  d: Poly
}

const DEG_MAX = 16

function nettoyerPoly(p: Poly): Poly {
  const max = Math.max(0, ...p.map(Math.abs))
  const q = p.map((c) => (Math.abs(c) <= 1e-12 * max ? 0 : c))
  while (q.length > 1 && q[q.length - 1] === 0) q.pop()
  return q.length ? q : [0]
}
const degre = (p: Poly) => nettoyerPoly(p).length - 1
const estNul = (p: Poly) => nettoyerPoly(p).every((c) => c === 0)
function addPoly(p: Poly, q: Poly, k = 1): Poly {
  const r = new Array(Math.max(p.length, q.length)).fill(0)
  p.forEach((c, i) => (r[i] += c))
  q.forEach((c, i) => (r[i] += k * c))
  return nettoyerPoly(r)
}
function mulPoly(p: Poly, q: Poly): Poly {
  const r = new Array(p.length + q.length - 1).fill(0)
  for (let i = 0; i < p.length; i++) for (let j = 0; j < q.length; j++) r[i + j] += p[i] * q[j]
  return nettoyerPoly(r)
}
export function evalPoly(p: Poly, x: number): number {
  let s = 0
  for (let i = p.length - 1; i >= 0; i--) s = s * x + p[i]
  return s
}
/** Division euclidienne : p = q·d + r. */
function divPoly(p: Poly, d: Poly): { q: Poly; r: Poly } {
  const dd = nettoyerPoly(d)
  let r = nettoyerPoly(p)
  const q = new Array(Math.max(1, r.length - dd.length + 1)).fill(0)
  const lead = dd[dd.length - 1]
  while (degre(r) >= degre(dd) && !estNul(r)) {
    const k = degre(r) - degre(dd)
    const c = r[r.length - 1] / lead
    q[k] = c
    const t = new Array(k + 1).fill(0)
    t[k] = c
    r = addPoly(r, mulPoly(t, dd), -1)
    if (r.length > p.length + 2) break
  }
  return { q: nettoyerPoly(q), r }
}
const constanteRat = (v: number): Rat | null => (Number.isFinite(v) ? { n: [v], d: [1] } : null)
const estConstant = (x: Rat) => degre(x.n) === 0 && degre(x.d) === 0
const valeurRat = (x: Rat) => nettoyerPoly(x.n)[0] / nettoyerPoly(x.d)[0]
function borneRat(x: Rat): Rat | null {
  const n = nettoyerPoly(x.n)
  const d = nettoyerPoly(x.d)
  if (n.length - 1 > DEG_MAX || d.length - 1 > DEG_MAX || ![...n, ...d].every(Number.isFinite) || estNul(d)) return null
  // Dénominateur normalisé (coefficient dominant 1) : nombres raisonnables.
  const lead = d[d.length - 1]
  return { n: n.map((c) => c / lead), d: d.map((c) => c / lead) }
}

/** Fraction rationnelle P(x) / Q(x) (coefficients numériques, paramètres à leur valeur) ; null si l'expression n'en est pas une. */
export function rationnel(n: Noeud, mode: ModeAngle, valeurs: Record<string, number> = {}): Rat | null {
  const r = (m: Noeud) => rationnel(m, mode, valeurs)
  switch (n.t) {
    case 'nb':
      return constanteRat(n.v)
    case 'cst':
      return n.nom === 'pi' ? constanteRat(Math.PI) : n.nom === 'e' ? constanteRat(Math.E) : null
    case 'var':
      return { n: [0, 1], d: [1] }
    case 'param':
      return constanteRat(valeurs[n.nom] ?? 1)
    case 'par':
      return r(n.a)
    case 'neg': {
      const a = r(n.a)
      return a && { n: a.n.map((c) => -c), d: a.d }
    }
    case 'bin': {
      const a = r(n.a)
      const b = r(n.b)
      if (!a || !b) return null
      if (n.op === '+' || n.op === '-') return borneRat({ n: addPoly(mulPoly(a.n, b.d), mulPoly(b.n, a.d), n.op === '+' ? 1 : -1), d: mulPoly(a.d, b.d) })
      if (n.op === '/') return estNul(b.n) ? null : borneRat({ n: mulPoly(a.n, b.d), d: mulPoly(a.d, b.n) })
      return borneRat({ n: mulPoly(a.n, b.n), d: mulPoly(a.d, b.d) })
    }
    case 'pow': {
      const a = r(n.a)
      const b = r(n.b)
      if (!a || !b || !estConstant(b)) return null
      const e = valeurRat(b)
      if (estConstant(a)) return constanteRat(Math.pow(valeurRat(a), e))
      if (!Number.isInteger(e) || Math.abs(e) > 8) return null
      let res: Rat | null = { n: [1], d: [1] }
      for (let i = 0; i < Math.abs(e) && res; i++) res = borneRat({ n: mulPoly(res.n, a.n), d: mulPoly(res.d, a.d) })
      if (!res) return null
      return e < 0 ? (estNul(res.n) ? null : borneRat({ n: res.d, d: res.n })) : res
    }
    case 'fn': {
      const a = r(n.a)
      if (!a || !estConstant(a)) return null
      return constanteRat(compilerXY(n, mode, valeurs)(0, 0))
    }
  }
}

/** Racines réelles distinctes d'un polynôme (intervalles de monotonie par les racines de la dérivée, puis bissection). */
export function racinesPoly(p0: Poly): number[] {
  const p = nettoyerPoly(p0)
  const deg = p.length - 1
  if (deg < 1) return []
  if (deg === 1) return [-p[0] / p[1]]
  const lead = p[deg]
  const borneR = 1 + Math.max(...p.slice(0, deg).map((c) => Math.abs(c / lead)))
  const der = p.slice(1).map((c, i) => c * (i + 1))
  const crit = racinesPoly(der).filter((c) => c > -borneR && c < borneR)
  const pts = [-borneR, ...crit, borneR]
  const echelle = Math.max(...p.map(Math.abs))
  const res: number[] = []
  const ajouter = (x: number) => {
    if (!res.some((y) => Math.abs(y - x) < 1e-7 * Math.max(1, Math.abs(x)))) res.push(x)
  }
  for (let i = 0; i < pts.length - 1; i++) {
    let [u, v] = [pts[i], pts[i + 1]]
    let fu = evalPoly(p, u)
    const fv = evalPoly(p, v)
    if (fu === 0) ajouter(u)
    if (fu * fv < 0) {
      for (let k = 0; k < 200 && v - u > 1e-15 * Math.max(1, Math.abs(u)); k++) {
        const m = (u + v) / 2
        const fm = evalPoly(p, m)
        if (fm === 0) {
          u = v = m
          break
        }
        if (fm * fu < 0) v = m
        else {
          u = m
          fu = fm
        }
      }
      ajouter((u + v) / 2)
    }
  }
  // Racine multiple paire (contact sans changement de signe) : une racine de la dérivée où p s'annule.
  for (const c of crit) if (Math.abs(evalPoly(p, c)) <= 1e-9 * echelle * Math.max(1, Math.abs(c) ** deg)) ajouter(c)
  return res.sort((a, b) => a - b)
}

/** Une valeur exacte reconnue est substituée (2 au lieu de 1,9999999999999998) quand elle est aussi bonne. */
function aimanterValeur(v: number): { v: number; latex: string | null } {
  const t = formeBorne(v)
  if (t === null) return { v, latex: null }
  return { v, latex: t }
}

/**
 * Asymptote verticale en x0 vérifiée numériquement : |f| grandit sans limite d'au moins un côté (valeurs croissantes en
 * s'approchant, accroissements qui ne s'éteignent pas : 1/x, ln x, e^(1/x)…) ; un trou (x² − 1)/(x − 1) en 1, sin(x)/x en 0 ne
 * passent pas. Rend le côté (ou null).
 */
export function verifierAV(f: Fonction, x0: number): CoteAsymptote | null {
  const echelle = Math.max(1, Math.abs(x0))
  const cotes: ('gauche' | 'droite')[] = []
  for (const [s, nom] of [
    [-1, 'gauche'],
    [1, 'droite'],
  ] as const) {
    const vals = [1e-2, 1e-4, 1e-6, 1e-8].map((e) => Math.abs(f(x0 + s * e * echelle)))
    if (vals.some((v) => Number.isNaN(v))) continue
    const [a, b, c, d] = vals
    const croit = b > a && c > b && (d > c || d === Infinity)
    const sansFin = d === Infinity || (c - b >= 0.5 * (b - a) && d - c >= 0.5 * (c - b))
    if (croit && sansFin && (d === Infinity || d >= 5)) cotes.push(nom)
  }
  return cotes.length === 2 ? 'deux' : cotes.length === 1 ? cotes[0] : null
}

/** Endroits où une asymptote verticale est possible : zéros des dénominateurs, des bases d'exposant négatif, des arguments de
 * ln / log, des cosinus des tangentes. Polynôme : toutes ses racines réelles ; autre expression : ses zéros dans la fenêtre. */
function candidatsAV(n: Noeud, mode: ModeAngle, valeurs: Record<string, number>, fenetre: [number, number]): number[] {
  const res: number[] = []
  const zeros = (m: Noeud) => {
    const r = rationnel(m, mode, valeurs)
    if (r) {
      res.push(...racinesPoly(r.n))
      return
    }
    const g = compilerXY(m, mode, valeurs)
    const h = (x: number) => g(x, 0)
    res.push(...intersectionsCourbes(h, () => 0, fenetre[0], fenetre[1]))
  }
  const visiter = (m: Noeud) => {
    switch (m.t) {
      case 'par':
      case 'neg':
        visiter(m.a)
        return
      case 'bin':
        if (m.op === '/') zeros(m.b)
        visiter(m.a)
        visiter(m.b)
        return
      case 'pow': {
        const e = rationnel(m.b, mode, valeurs)
        if (!e || !estConstant(e) || valeurRat(e) < 0) zeros(m.a)
        visiter(m.a)
        visiter(m.b)
        return
      }
      case 'fn':
        if (m.nom === 'ln' || m.nom === 'log') zeros(m.a)
        if (m.nom === 'tan') zeros({ t: 'fn', nom: 'cos', a: m.a })
        visiter(m.a)
        return
      default:
        return
    }
  }
  visiter(n)
  return res.filter(Number.isFinite)
}

const echantillonsInfini = [1e2, 1e3, 1e4, 1e5, 1e6]

/** Suite qui converge (accroissements qui décroissent, dernier très petit) : limite extrapolée (Richardson en 1/x) et résidu. */
function limite(vals: number[]): { L: number; residu: number } | null {
  if (!vals.every(Number.isFinite)) return null
  const d = vals.slice(1).map((v, i) => Math.abs(v - vals[i]))
  const k = d.length
  const tol = 1e-12 * Math.max(1, Math.abs(vals[vals.length - 1]))
  if (!(d[k - 1] < 1e-3 * Math.max(1, Math.abs(vals[vals.length - 1])))) return null
  if (!(d[k - 1] <= d[k - 2] + tol && d[k - 2] <= d[k - 3] + tol)) return null
  const [v3, v4, v5] = vals.slice(-3)
  const L1 = (10 * v5 - v4) / 9
  const L0 = (10 * v4 - v3) / 9
  return { L: L1, residu: Math.abs(L1 - L0) }
}

/** Nombre reconnu exactement (tolérance d'après le résidu de l'extrapolation, plafonnée) : LaTeX, sinon null. */
function exactNumerique(v: number, residu: number): string | null {
  if (Math.abs(v) < Math.max(1e-9, 10 * residu) && residu < 1e-4) return '0'
  return reconnaitre(v, Math.min(1e-6, Math.max(1e-10, (10 * residu) / Math.max(1, Math.abs(v)))))
}

function droiteLatex(m: number, p: number, mL: string | null, pL: string | null): { latex: string; exacte: boolean } {
  const exacte = mL !== null && pL !== null
  if (Math.abs(m) < 1e-12) return { latex: pL !== null ? `y = ${pL}` : `y \\approx ${approxLatex(p)}`, exacte: pL !== null }
  const mm = exacte ? mL! : approxLatex(m)
  const terme = mm === '1' ? 'x' : mm === '-1' ? '-x' : `${mm}x`
  const pAbs = exacte ? (pL!.startsWith('-') ? pL!.slice(1) : pL!) : approxLatex(Math.abs(p))
  const reste = Math.abs(p) < 1e-12 || pAbs === '0' ? '' : `${p > 0 ? ' + ' : ' - '}${pAbs}`
  return { latex: `y ${exacte ? '=' : '\\approx'} ${terme}${reste}`, exacte }
}

/** AH / AO d'un côté (s = ±1), détection numérique PRUDENTE (convergence vérifiée, exacte seulement si reconnue). */
function asymptoteInfinie(f: Fonction, s: 1 | -1): { m: number; p: number; latex: string; exacte: boolean } | null {
  const xs = echantillonsInfini.map((x) => s * x)
  const vals = xs.map(f)
  if (!vals.every(Number.isFinite)) return null
  // Contrôle : mêmes conclusions un peu plus loin (une fonction périodique ne passe pas).
  const ah = limite(vals)
  if (ah) {
    const loin = f(s * 1.618e6)
    if (Number.isFinite(loin) && Math.abs(loin - vals[4]) < 1e-3 * Math.max(1, Math.abs(ah.L))) {
      const L = exactNumerique(ah.L, ah.residu)
      const { latex, exacte } = droiteLatex(0, L === '0' ? 0 : ah.L, '0', L)
      return { m: 0, p: L === '0' ? 0 : ah.L, latex, exacte }
    }
    return null
  }
  // Oblique : pentes entre points lointains et ordonnées à l'origine qui convergent.
  const pentes = xs.slice(1).map((x, i) => (vals[i + 1] - vals[i]) / (x - xs[i]))
  const ordonnees = pentes.map((m, i) => vals[i + 1] - m * xs[i + 1])
  const lm = limite([pentes[0], ...pentes])
  const lp = limite([ordonnees[0], ...ordonnees])
  if (!lm || !lp || Math.abs(lm.L) < 1e-6) return null
  // Limites extrapolées (Richardson) : √(x² + 1) − x vaut encore 5·10⁻⁷ en 10⁶, sa limite 0.
  const m = lm.L
  const p = lp.L
  const loin = f(s * 1.618e6)
  if (!Number.isFinite(loin) || Math.abs(loin - (m * s * 1.618e6 + p)) > 1e-3 * Math.max(1, Math.abs(p))) return null
  const mL = exactNumerique(m, lm.residu)
  const pL = exactNumerique(p, lp.residu)
  const { latex, exacte } = droiteLatex(m, pL === '0' ? 0 : p, mL, pL)
  return { m, p: pL === '0' ? 0 : p, latex, exacte }
}

const memoAsymptotes = new Map<string, Asymptote[]>()

/**
 * Asymptotes d'une courbe y = f(x) de la page (case « Asymptotes » cochée) :
 * - fraction rationnelle (même avec des paramètres à leur valeur) : AV = zéros du dénominateur où |f| tend vers l'infini
 *   ((x² − 1)/(x − 1) : AUCUNE, le trou en 1 n'en est pas une) ; AH / AO par la division euclidienne (degré du numérateur ≤
 *   degré du dénominateur + 1 ; reste nul = la fonction EST un polynôme hors de quelques trous : rien) — équations exactes ;
 * - autre expression (exp, ln, racines…) : AV aux zéros des dénominateurs / arguments de ln / cosinus des tangentes, vérifiées
 *   numériquement (`verifierAV`) ; AH / AO en ±∞ par une détection numérique prudente (`asymptoteInfinie` : convergence
 *   vérifiée sur cinq ordres de grandeur, contrôle plus loin ; équation exacte seulement si elle est reconnue, sinon « ≈ ») ;
 * - rien n'est affiché plutôt qu'une fausse asymptote.
 */
export function asymptotesCourbe(c: Courbe, page: PageBlanche, maintenant = Date.now()): Asymptote[] {
  if (c.sorte && c.sorte !== 'fonction') return []
  const valeurs = valeursCourbe(c, maintenant) ?? {}
  const r = repereVue(page)
  const fenetre: [number, number] = [xMin(r), xMax(r)]
  // Fonction construite à partir d'autres (ajouts au lot 3) : l'arbre développé (sans f′) sert aux candidates ; sinon rien.
  const appels = aDesAppels(c) ? resoudreAppels(c, page.angle, maintenant) : null
  if (appels && (!appels.ok || !appels.arbre)) return []
  const cle = JSON.stringify([appels?.ok ? appels.cle : c.saisie, page.angle, valeurs, fenetre.map((v) => Math.round(v * 1e6) / 1e6)])
  const deja = memoAsymptotes.get(cle)
  if (deja) return deja
  let res: Asymptote[] = []
  try {
    res = calculerAsymptotes(appels?.ok && appels.arbre ? appels.arbre : c.saisie, page.angle, appels ? {} : valeurs, fenetre, fonctionCourbe(c, page, maintenant))
  } catch {
    res = []
  }
  if (memoAsymptotes.size > 60) memoAsymptotes.clear()
  memoAsymptotes.set(cle, res)
  return res
}

export function calculerAsymptotes(saisie: string | Noeud, mode: ModeAngle, valeurs: Record<string, number>, fenetre: [number, number], f: Fonction | null): Asymptote[] {
  if (!f) return []
  const arbre = typeof saisie === 'string' ? analyser(sansPrefixe(saisie), { variable: true, parametres: true }) : saisie
  const res: Asymptote[] = []
  // Verticales.
  const vus: number[] = []
  for (const x0 of candidatsAV(arbre, mode, valeurs, fenetre).sort((a, b) => a - b)) {
    if (vus.some((y) => Math.abs(y - x0) < 1e-7 * Math.max(1, Math.abs(x0)))) continue
    vus.push(x0)
    const cote = verifierAV(f, x0)
    if (!cote) continue
    const { latex } = aimanterValeur(x0)
    res.push({ sorte: 'AV', x: x0, cote, latex: latex !== null ? `x = ${latex}` : `x \\approx ${approxLatex(x0)}`, exacte: latex !== null })
  }
  // Horizontales / obliques.
  const rat = rationnel(arbre, mode, valeurs)
  if (rat) {
    const n = nettoyerPoly(rat.n)
    const d = nettoyerPoly(rat.d)
    if (degre(d) === 0 || estNul(n)) return res
    const { q, r: reste } = divPoly(n, d)
    if (estNul(reste) || degre(q) > 1) return res
    const m = degre(q) === 1 ? q[1] : 0
    const p = q[0] ?? 0
    const mL = reconnaitre(m, 1e-9)
    const pL = reconnaitre(p, 1e-9)
    const { latex, exacte } = droiteLatex(m, p, mL, pL)
    res.push({ sorte: Math.abs(m) < 1e-12 ? 'AH' : 'AO', m: Math.abs(m) < 1e-12 ? 0 : m, p, cote: 'deux', latex, exacte })
    return res
  }
  const g = asymptoteInfinie(f, -1)
  const dte = asymptoteInfinie(f, 1)
  const meme = g && dte && Math.abs(g.m - dte.m) < 1e-7 * Math.max(1, Math.abs(g.m)) && Math.abs(g.p - dte.p) < 1e-6 * Math.max(1, Math.abs(g.p))
  for (const [a, cote] of meme ? ([[dte, 'deux']] as const) : ([[g, 'gauche'], [dte, 'droite']] as const)) {
    if (!a) continue
    res.push({ sorte: Math.abs(a.m) < 1e-12 ? 'AH' : 'AO', m: a.m, p: a.p, cote, latex: a.latex, exacte: a.exacte })
  }
  return res
}

/** « AV : x = 2 », « AH (en −∞) : y = 0 ». */
export function texteAsymptote(a: Asymptote): string {
  const cote = a.sorte === 'AV' ? (a.cote === 'gauche' ? ' (à gauche)' : a.cote === 'droite' ? ' (à droite)' : '') : a.cote === 'gauche' ? ' (en −∞)' : a.cote === 'droite' ? ' (en +∞)' : ''
  return `${a.sorte}${cote}`
}
export function latexCoteAsymptote(a: Asymptote): string {
  if (a.cote === 'deux') return ''
  if (a.sorte === 'AV') return a.cote === 'gauche' ? '\\ (x \\to x_0^-)' : '\\ (x \\to x_0^+)'
  return a.cote === 'gauche' ? '\\ \\text{en } -\\infty' : '\\ \\text{en } +\\infty'
}

// =====================================================================================================================
// 4. RÉSOLUTION GRAPHIQUE
// =====================================================================================================================

export type RelationResolution = '<' | '<=' | '>' | '>=' | '='
export const RELATIONS: RelationResolution[] = ['<', '<=', '>', '>=', '=']
export const LATEX_RELATION: Record<RelationResolution, string> = { '<': '<', '<=': '\\leqslant', '>': '>', '>=': '\\geqslant', '=': '=' }
export const TEXTE_RELATION: Record<RelationResolution, string> = { '<': '<', '<=': '≤', '>': '>', '>=': '≥', '=': '=' }

/** f(x) relation g(x) (courbe `g`) ou f(x) relation k (`k` : nombre TAPÉ, lu par la calculatrice). */
export interface Resolution {
  genre: 'resolution'
  id: string
  f: string
  relation: RelationResolution
  g?: string
  k?: string
}

export interface Intervalle {
  a: number
  b: number
  /** Bornes comprises (crochets tournés vers l'intérieur). Une borne infinie n'est jamais comprise. */
  aFerme: boolean
  bFerme: boolean
}

export type ResultatResolution =
  | {
      ok: true
      /** Intervalles solutions (un point isolé : a = b, fermé). */
      intervalles: Intervalle[]
      /** « = » : abscisses des points d'intersection. */
      points: number[]
      /** Calculé sur la fenêtre seulement (on ne peut rien dire au-delà) : le résultat est S ∩ [u ; v]. */
      fenetre: [number, number] | null
      latexEnsemble: string
      texteEnsemble: string
      latexEnonce: string
      approche: boolean
    }
  | { ok: false; erreur: string }

/** h = f − g vérifie-t-il la relation au sens STRICT (h < 0, h > 0) ? « = » : jamais (un point d'intersection se teste à part). */
const strictement = (rel: RelationResolution, h: number) => !Number.isNaN(h) && (rel === '<' || rel === '<=' ? h < 0 : rel === '>' || rel === '>=' ? h > 0 : false)

/** Valeur k tapée (« 4 », « −√2 », « 1/2 ») ; null si illisible. */
export function lireK(texte: string | undefined): number | null {
  if (typeof texte !== 'string' || !texte.trim()) return null
  try {
    const v = compilerXY(analyser(texte.replace(/[−–—]/g, '-').trim()), 'rad')(0, 0)
    return Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}

/** Bord du domaine entre u (défini) et v (non défini), par bissection : le dernier point défini. */
function bordDomaine(h: Fonction, u: number, v: number): number {
  for (let i = 0; i < 80; i++) {
    const m = (u + v) / 2
    if (Number.isFinite(h(m))) u = m
    else v = m
  }
  return u
}

/** Saut de signe sans zéro (discontinuité) entre u et v : bissection jusqu'à la coupure. */
function coupure(h: Fonction, u: number, v: number): number {
  let fu = h(u)
  for (let i = 0; i < 80; i++) {
    const m = (u + v) / 2
    const fm = h(m)
    if (!Number.isFinite(fm)) return m
    if (fm * fu < 0) v = m
    else {
      u = m
      fu = fm
    }
  }
  return (u + v) / 2
}

/** Statut au-delà d'une extrémité de la fenêtre (s = −1 : à gauche) : tous les échantillons ont-ils le même statut ? Le
 * calcul rend NaN quand un nombre dépasse 10³⁰⁸ (eˣ en 800) : après des valeurs énormes, ce n'est pas un bord du domaine. */
function exterieurUniforme(test: (x: number) => number | null, taille: (x: number) => number, depuis: number, s: 1 | -1, attendu: number | null): boolean {
  let derniere = 0
  for (let j = 1; j <= 240; j++) {
    const x = depuis + s * (10 ** (j / 40) - 1)
    const t = test(x)
    if (t === null && attendu !== null && derniere > 1e100) return true
    if (t !== attendu) return false
    derniere = taille(x)
  }
  return true
}

/** Une borne : exacte (fraction, racine, (p ± √r)/d) sinon arrondie à 0,01 (et l'ensemble entier porte « ≈ »). */
function latexBorneEnsemble(v: number, verifier?: (c: number) => boolean): { tex: string; approche: boolean } {
  if (v === Infinity) return { tex: '+\\infty', approche: false }
  if (v === -Infinity) return { tex: '-\\infty', approche: false }
  const t = formeBorne(v, verifier)
  return t !== null ? { tex: t, approche: false } : { tex: approxLatex(v), approche: true }
}

export function latexIntervalles(intervalles: Intervalle[], points: number[], verifier?: (c: number) => boolean): { latex: string; texte: string; approche: boolean } {
  let approche = false
  const nb = (v: number) => {
    const b = latexBorneEnsemble(v, verifier)
    approche ||= b.approche
    return b.tex
  }
  const isoles = intervalles.filter((i) => i.a === i.b)
  const vrais = intervalles.filter((i) => i.a !== i.b)
  if (vrais.length === 1 && vrais[0].a === -Infinity && vrais[0].b === Infinity && !isoles.length && !points.length) return { latex: '\\mathbb{R}', texte: 'ℝ', approche: false }
  const parts: string[] = vrais.map((i) => `\\mathopen{${i.aFerme ? '[' : ']'}}${nb(i.a)}\\,;\\,${nb(i.b)}\\mathclose{${i.bFerme ? ']' : '['}}`)
  const singletons = [...isoles.map((i) => i.a), ...points].sort((a, b) => a - b)
  if (singletons.length) parts.push(`\\left\\{${singletons.map(nb).join('\\,;\\,')}\\right\\}`)
  if (!parts.length) return { latex: '\\varnothing', texte: '∅', approche: false }
  const latex = parts.join(' \\cup ')
  return { latex, texte: latexEnTexteSimple(latex), approche }
}

/** LaTeX d'ensemble → texte (notes du PowerPoint, PDF, panneau). */
export function latexEnTexteSimple(t: string): string {
  let s = t
  for (let i = 0; i < 3; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, p: string, q: string) => `${/^[\w\\{},]+$/.test(p) ? p : `(${p})`}/${/^[\w{},]+$/.test(q) ? q : `(${q})`}`)
  return s
    .replace(/\\mathopen\{(.)\}|\\mathclose\{(.)\}/g, (_, a: string | undefined, b: string | undefined) => a ?? b ?? '')
    .replace(/\\left\\\{|\\right\\\}/g, (m) => (m.includes('left') ? '⟪' : '⟫'))
    .replace(/\\sqrt\{([^{}]*)\}/g, '√$1')
    .replace(/\\pi/g, 'π')
    .replace(/\\infty/g, '∞')
    .replace(/\\cup/g, '∪')
    .replace(/\\cap/g, '∩')
    .replace(/\\varnothing/g, '∅')
    .replace(/\\mathbb\{R\}/g, 'ℝ')
    .replace(/\\leqslant/g, '≤')
    .replace(/\\geqslant/g, '≥')
    .replace(/\\approx/g, '≈')
    .replace(/\{,\}/g, ',')
    .replace(/\\,|\\;|\\ /g, ' ')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/⟪/g, '{')
    .replace(/⟫/g, '}')
    .replace(/-/g, '−')
    .replace(/\s*;\s*/g, ' ; ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Résolution graphique sur la fenêtre de la vue, prolongée à ±∞ quand c'est sûr : au-delà de chaque bord, le statut
 * (solution ou non, défini ou non) est contrôlé jusqu'à 10⁶ ; s'il change, le résultat est donné « sur la fenêtre » (S ∩ [u ; v]).
 * Bornes : points d'intersection (exacts quand on sait : rationnels, racines), bords du domaine, coupures (asymptotes). Une borne
 * est comprise si la fonction y est définie et y vérifie la relation (≤, ≥ : à égalité aussi).
 */
export function resoudreGraphiquement(f: Fonction, g: Fonction, rel: RelationResolution, u: number, v: number): Omit<Extract<ResultatResolution, { ok: true }>, 'latexEnonce' | 'ok'> {
  // NaN hors du domaine ; ±∞ gardé (eˣ − 3 en 10⁶ : défini, seulement très grand).
  const h: Fonction = (x) => {
    const a = f(x)
    const b = g(x)
    return Number.isNaN(a) || Number.isNaN(b) ? NaN : a - b
  }
  const zeros = intersectionsCourbes(f, g, u, v)
  const coupures: number[] = []
  const n = 2560
  let x0 = u
  let y0 = h(u)
  for (let i = 1; i <= n; i++) {
    const x1 = u + ((v - u) * i) / n
    const y1 = h(x1)
    const d0 = Number.isFinite(y0)
    const d1 = Number.isFinite(y1)
    if (d0 && !d1) coupures.push(bordDomaine(h, x0, x1))
    else if (!d0 && d1) coupures.push(bordDomaine(h, x1, x0))
    else if (d0 && d1 && y0 * y1 < 0 && !zeros.some((z) => z >= x0 - 1e-12 && z <= x1 + 1e-12)) coupures.push(coupure(h, x0, x1))
    x0 = x1
    y0 = y1
  }
  // Coupures aimantées (0 au lieu de 1e-26, 1/3…) quand une fraction simple est aussi bonne.
  const aimanter = (x: number) => {
    for (let q = 1; q <= 12; q++) {
      const c = Math.round(x * q) / q
      if (Math.abs(c - x) <= 1e-9 * Math.max(1, Math.abs(x))) return c === 0 ? 0 : c
    }
    return x
  }
  const bornes = [...zeros, ...coupures.map(aimanter)].filter((x) => x > u && x < v).sort((a, b) => a - b)
  const pts: number[] = []
  for (const b of bornes) if (!pts.length || b - pts[pts.length - 1] > 1e-9 * Math.max(1, Math.abs(b))) pts.push(b)
  const coupes = [u, ...pts, v]
  const zeroEn = (x: number, y: number) => Math.abs(y) <= 1e-9 * Math.max(1, Math.abs(f(x)))
  // Statut d'un morceau ouvert (milieu ; « = » : f = g sur tout le morceau, contrôlé à 1/4, 1/2, 3/4).
  const dansMorceau = (a: number, b: number) => {
    if (rel === '=') return [0.25, 0.5, 0.75].every((t) => {
      const x = a + (b - a) * t
      const y = h(x)
      return Number.isFinite(y) && zeroEn(x, y)
    })
    return strictement(rel, h((a + b) / 2))
  }
  const morceaux = coupes.slice(1).map((b, i) => ({ a: coupes[i], b, dedans: dansMorceau(coupes[i], b) }))
  /** Une borne est comprise si h y est définie et y vérifie la relation (≤, ≥, = : à égalité aussi). */
  const pointDedans = (x: number) => {
    const y = h(x)
    if (!Number.isFinite(y)) return false
    if (zeroEn(x, y)) return rel === '<=' || rel === '>=' || rel === '='
    return strictement(rel, y)
  }
  // Au-delà des bords : statut uniforme jusqu'à 10⁶ ? (« = » : le signe de f − g, une intersection se cacherait au-delà.)
  const statut = (x: number): number | null => {
    const y = h(x)
    if (Number.isNaN(y)) return null
    return rel === '=' ? Math.sign(y) : strictement(rel, y) ? 1 : 0
  }
  const taille = (x: number) => Math.max(Math.abs(f(x)), Math.abs(g(x)))
  const gaucheSure = exterieurUniforme(statut, taille, u, -1, statut(u))
  const droiteSure = exterieurUniforme(statut, taille, v, 1, statut(v))
  const fenetre: [number, number] | null = gaucheSure && droiteSure ? null : [u, v]
  morceaux[0].a = gaucheSure ? -Infinity : u
  morceaux[morceaux.length - 1].b = droiteSure ? Infinity : v
  const dernier = morceaux.length - 1
  const incluse = morceaux.map((m, i) => (i < dernier ? pointDedans(m.b) : false))
  const intervalles: Intervalle[] = []
  const points: number[] = []
  let courant: Intervalle | null = null
  for (let i = 0; i <= dernier; i++) {
    const m = morceaux[i]
    if (m.dedans) {
      if (!courant) courant = { a: m.a, b: m.b, aFerme: Number.isFinite(m.a) ? (i === 0 ? pointDedans(m.a) : incluse[i - 1]) : false, bFerme: false }
      courant.b = m.b
      if (i < dernier && incluse[i] && morceaux[i + 1].dedans) continue
      courant.bFerme = i < dernier ? incluse[i] : Number.isFinite(m.b) && pointDedans(m.b)
      intervalles.push(courant)
      courant = null
    } else if (i < dernier && incluse[i] && !morceaux[i + 1].dedans) {
      // Point isolé solution (x² ≤ 0 en 0 ; « = » : les points d'intersection).
      if (rel === '=') points.push(m.b)
      else intervalles.push({ a: m.b, b: m.b, aFerme: true, bFerme: true })
    }
  }
  const { latex, texte, approche } = latexIntervalles(intervalles, points, (c) => {
    const y = h(c)
    return Number.isFinite(y) && zeroEn(c, y)
  })
  return { intervalles, points, fenetre, latexEnsemble: latex, texteEnsemble: texte, approche }
}

const memoResolutions = new Map<string, ResultatResolution>()

/** Résolution d'un élément de la page (courbes à leur valeur du moment : curseurs animés compris), mémorisée. */
export function resoudreElement(res: Resolution, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): ResultatResolution {
  const courbes = elements.filter((e): e is Courbe => e.genre === 'courbe')
  const cf = courbes.find((c) => c.id === res.f)
  if (!cf) return { ok: false, erreur: 'La courbe de gauche n’est plus sur la page.' }
  const cg = res.g ? courbes.find((c) => c.id === res.g) : undefined
  if (res.g && !cg) return { ok: false, erreur: 'La courbe de droite n’est plus sur la page.' }
  const k = cg ? null : lireK(res.k)
  if (!cg && k === null) return { ok: false, erreur: 'Écrivez un nombre à droite (par exemple 4, −1/2 ou √2).' }
  if (!RELATIONS.includes(res.relation)) return { ok: false, erreur: 'Relation inconnue.' }
  const f = fonctionCourbe(cf, page, maintenant)
  const g = cg ? fonctionCourbe(cg, page, maintenant) : () => k as number
  if (!f || !g) return { ok: false, erreur: 'Seules les courbes y = f(x) se comparent ainsi.' }
  const r = repereVue(page)
  const [u, v] = [xMin(r), xMax(r)]
  const cle = JSON.stringify([res, cf.saisie, valeursCourbe(cf, maintenant), cg?.saisie, cg && valeursCourbe(cg, maintenant), page.angle, Math.round(u * 1e6), Math.round(v * 1e6)])
  const deja = memoResolutions.get(cle)
  if (deja) return deja
  const kL = k !== null ? (reconnaitre(k, 1e-9) ?? approxLatex(k)) : ''
  const latexEnonce = `${cf.nom}(x) ${LATEX_RELATION[res.relation]} ${cg ? `${cg.nom}(x)` : kL}`
  let out: ResultatResolution
  try {
    out = { ok: true, latexEnonce, ...resoudreGraphiquement(f, g, res.relation, u, v) }
  } catch {
    out = { ok: false, erreur: 'Résolution impossible pour ces courbes.' }
  }
  if (memoResolutions.size > 40) memoResolutions.clear()
  memoResolutions.set(cle, out)
  return out
}

/** « S = ]−∞ ; −2] ∪ [2 ; +∞[ » (ou « S ∩ [−16 ; 16] = … » quand on ne peut rien dire au-delà de la fenêtre). */
export function latexSolution(r: Extract<ResultatResolution, { ok: true }>): string {
  const egal = r.approche ? '\\approx' : '='
  if (!r.fenetre) return `S ${egal} ${r.latexEnsemble}`
  const [u, v] = r.fenetre
  return `S \\cap \\mathopen{[}${approxLatex(u)}\\,;\\,${approxLatex(v)}\\mathclose{]} ${egal} ${r.latexEnsemble}`
}

// =====================================================================================================================
// 5. RECTANGLES SOUS LA COURBE (sommes de Riemann)
// =====================================================================================================================

export type MethodeRiemann = 'gauche' | 'droite' | 'milieu' | 'trapezes'
export const METHODES_RIEMANN: [MethodeRiemann, string][] = [
  ['gauche', 'à gauche'],
  ['droite', 'à droite'],
  ['milieu', 'au milieu'],
  ['trapezes', 'trapèzes'],
]

/** Champ FACULTATIF d'une aire « sous une courbe » : ses n rectangles (ou trapèzes) entre ses bornes a et b. */
export interface Rectangles {
  n: number
  methode: MethodeRiemann
  /** n grandit de `de` à 100 (géométriquement) en `DUREE_RECTANGLES`, puis s'arrête. */
  animation?: { debut: number; de: number } | null
}

export const N_MAX = 100
export const DUREE_RECTANGLES = 8000
export const COULEUR_RECTANGLES = '#2f6fb5'
export const TRAIT_RECTANGLES = '#1b4f8a'

const methodeLue = (m: unknown): MethodeRiemann => (m === 'droite' || m === 'milieu' || m === 'trapezes' ? m : 'gauche')
const nPermis = (n: unknown) => (fini(n) ? borne(Math.round(n), 1, N_MAX) : 4)

/** Lecture tolérante du champ `rectangles` d'une aire : null s'il manque ou est abîmé. */
export function rectanglesDe(a: Pick<Aire, 'rectangles'>): Rectangles | null {
  const r = a.rectangles
  if (!r || typeof r !== 'object') return null
  const an = r.animation && fini(r.animation.debut) && fini(r.animation.de) ? r.animation : null
  return { n: nPermis(r.n), methode: methodeLue(r.methode), animation: an }
}

/** n à l'instant donné (animation comprise). */
export function nRectangles(r: Rectangles, maintenant = Date.now()): number {
  const an = r.animation
  if (!an) return nPermis(r.n)
  const de = nPermis(an.de)
  const p = borne((maintenant - an.debut) / DUREE_RECTANGLES, 0, 1)
  return nPermis(de * (N_MAX / de) ** p)
}

export const rectanglesAnimes = (r: Rectangles | null, maintenant = Date.now()) => !!r?.animation && maintenant - r.animation.debut < DUREE_RECTANGLES

/** Morceaux à dessiner : rectangles (x0, x1, hauteur) ou trapèzes (x0, x1, y0, y1) ; null si f n'est pas définie partout. */
export function morceauxRiemann(f: Fonction, a: number, b: number, n: number, methode: MethodeRiemann): { x0: number; x1: number; y0: number; y1: number }[] | null {
  if (!fini(a) || !fini(b) || a === b) return []
  const res: { x0: number; x1: number; y0: number; y1: number }[] = []
  const dx = (b - a) / n
  for (let i = 0; i < n; i++) {
    const x0 = a + i * dx
    const x1 = a + (i + 1) * dx
    if (methode === 'trapezes') {
      const [y0, y1] = [f(x0), f(x1)]
      if (!Number.isFinite(y0) || !Number.isFinite(y1)) return null
      res.push({ x0, x1, y0, y1 })
    } else {
      const xe = methode === 'gauche' ? x0 : methode === 'droite' ? x1 : (x0 + x1) / 2
      const y = f(xe)
      if (!Number.isFinite(y)) return null
      res.push({ x0, x1, y0: y, y1: y })
    }
  }
  return res
}

/** Somme de Riemann (aire algébrique : une partie sous l'axe compte négativement ; bornes dans l'ordre a → b). */
export function sommeRiemann(f: Fonction, a: number, b: number, n: number, methode: MethodeRiemann): number {
  const m = morceauxRiemann(f, a, b, n, methode)
  if (!m) return NaN
  return m.reduce((s, q) => s + ((q.y0 + q.y1) / 2) * (q.x1 - q.x0), 0)
}

/** « 0{,}285 » exact (décimal court, fraction) sinon « \approx 0{,}328 » (3 décimales : on voit la somme s'approcher). */
export function latexSomme(v: number): string {
  if (!Number.isFinite(v)) return '?'
  const r = reconnaitre(v, 1e-9)
  if (r !== null && !r.includes('\\pi') && !r.includes('\\sqrt')) return `= ${r}`
  return `\\approx ${approxLatex(v, 3)}`
}

export type ResultatRectangles =
  | { ok: true; n: number; methode: MethodeRiemann; somme: number; latexSomme: string; integrale: number; latexIntegrale: string; morceaux: { x0: number; x1: number; y0: number; y1: number }[]; nomSomme: string }
  | { ok: false; erreur: string }

export function calculerRectangles(f: Fonction, aire: Pick<Aire, 'a' | 'b'>, r: Rectangles, maintenant = Date.now()): ResultatRectangles {
  const n = nRectangles(r, maintenant)
  const morceaux = morceauxRiemann(f, aire.a, aire.b, n, r.methode)
  if (!morceaux) return { ok: false, erreur: 'La fonction n’est pas définie partout entre les bornes : pas de rectangles.' }
  const somme = morceaux.reduce((s, q) => s + ((q.y0 + q.y1) / 2) * (q.x1 - q.x0), 0)
  const integ = calculerAire(f, aire.a, aire.b)
  return {
    ok: true,
    n,
    methode: r.methode,
    somme,
    latexSomme: latexSomme(somme),
    integrale: integ.ok ? integ.valeur : NaN,
    latexIntegrale: integ.ok ? integ.latexValeur : '',
    morceaux,
    nomSomme: r.methode === 'trapezes' ? 'T' : 'S',
  }
}

// =====================================================================================================================
// Commun : éléments animés, lecture tolérante, notes de l'export
// =====================================================================================================================

const estGenre = <G extends string>(g: G) => (e: ElementAnnotation): boolean => (e as { genre?: string }).genre === g

/** La page a-t-elle une animation de ces outils en cours (le canvas doit être repeint à chaque image) ? Prolongée de 400 ms :
 * la dernière image est peinte avec la valeur d'arrivée (h = 0,01 : la tangente limite apparaît ; n = 100). */
export function animationAnalyse(elements: ElementAnnotation[], instant = Date.now()): boolean {
  const maintenant = instant - 400
  for (const e of elements) {
    const g = (e as { genre?: string }).genre
    if (g === 'secante' && secanteAnimee(e as unknown as Secante, maintenant)) return true
    if (g === 'derivee' && deriveeAnimee(e as unknown as Derivee, maintenant)) return true
    if (g === 'aire' && rectanglesAnimes(rectanglesDe(e as Aire), maintenant)) return true
  }
  return false
}

/** La page « repère » a-t-elle des éléments de ces outils (export : le repère est alors rendu en image) ? */
export const aDesElementsAnalyse = (elements: ElementAnnotation[]) => elements.some((e) => estGenre('secante')(e) || estGenre('derivee')(e) || estGenre('resolution')(e) || (e.genre === 'courbe' && (e as Courbe).asymptotes === true))

/** Sécante lisible (champs numériques) — sinon ignorée au dessin. */
export const secanteLisible = (s: Partial<Secante>): s is Secante => typeof s.courbe === 'string' && fini(s.a) && fini(s.h)
export const deriveeLisible = (d: Partial<Derivee>): d is Derivee => typeof d.courbe === 'string' && fini(d.de) && fini(d.a) && d.a !== d.de
export const resolutionLisible = (r: Partial<Resolution>): r is Resolution => typeof r.f === 'string' && RELATIONS.includes(r.relation as RelationResolution)

/** Notes de l'export (PowerPoint, texte invisible du PDF) : une ligne par outil posé. */
export function notesAnalyse(elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): string[] {
  const courbes = elements.filter((e): e is Courbe => e.genre === 'courbe')
  const nom = (id: string) => courbes.find((c) => c.id === id)?.nom ?? '?'
  const out: string[] = []
  for (const c of courbes) {
    if (c.asymptotes !== true) continue
    const as = asymptotesCourbe(c, page, maintenant)
    out.push(`Asymptotes de ${c.nom} : ${as.length ? as.map((a) => `${texteAsymptote(a)} ${latexEnTexteSimple(a.latex)}`).join(' ; ') : 'aucune trouvée'}`)
  }
  for (const e of elements) {
    const g = (e as { genre?: string }).genre
    if (g === 'secante' && secanteLisible(e as unknown as Secante)) {
      const s = e as unknown as Secante
      const c = courbes.find((k) => k.id === s.courbe)
      const f = c && fonctionCourbe(c, page, maintenant)
      const h = hSecante(s, maintenant)
      const r = f ? calculerSecante(f, s.a, h) : null
      out.push(`Sécante à ${nom(s.courbe)} en a = ${texteNombre(s.a)}, h = ${texteNombre(h)} : ${r?.ok ? `taux de variation ${latexEnTexteSimple(r.latexTaux)}` : (r?.erreur ?? 'courbe retirée')}${r?.ok && r.limite && f ? (() => {
        const t = calculerTangente(f, s.a)
        return t.ok ? ` ; à la limite, tangente ${latexEnTexteSimple(t.latexEquation)}` : ''
      })() : ''}`)
    } else if (g === 'derivee' && deriveeLisible(e as unknown as Derivee)) {
      const d = e as unknown as Derivee
      out.push(`Courbe de la dérivée de ${nom(d.courbe)}${d.seconde ? ' et de la dérivée seconde' : ''}, tracée de x = ${texteNombre(Math.min(d.de, d.a))} à x = ${texteNombre(xDerivee(d, maintenant))}`)
    } else if (g === 'resolution' && resolutionLisible(e as unknown as Resolution)) {
      const r = resoudreElement(e as unknown as Resolution, elements, page, maintenant)
      out.push(r.ok ? `Résolution graphique de ${latexEnTexteSimple(r.latexEnonce)} : ${latexEnTexteSimple(latexSolution(r))}` : `Résolution graphique : ${r.erreur}`)
    } else if (g === 'aire') {
      const a = e as Aire
      const rect = !a.mode ? rectanglesDe(a) : null
      if (!rect) continue
      const c = courbes.find((k) => k.id === a.courbe)
      const f = c && fonctionCourbe(c, page, maintenant)
      const r = f ? calculerRectangles(f, a, rect, maintenant) : null
      const nomM = METHODES_RIEMANN.find(([m]) => m === rect.methode)?.[1] ?? ''
      out.push(r?.ok ? `${r.n} ${rect.methode === 'trapezes' ? 'trapèzes' : `rectangles ${nomM}`} sous ${nom(a.courbe)} de ${texteNombre(a.a)} à ${texteNombre(a.b)} : ${r.nomSomme} ${latexEnTexteSimple(r.latexSomme)} (intégrale ${latexEnTexteSimple(r.latexIntegrale)})` : `Rectangles sous ${nom(a.courbe)} : ${r?.erreur ?? 'courbe retirée'}`)
    }
  }
  return out
}
