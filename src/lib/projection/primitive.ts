/**
 * Aire / intégrale EXACTE du traceur 2D (décision du professeur du 11/12/2026 : « peut-on avoir une aire exacte lorsque c'est
 * possible ? » → oui, par une PRIMITIVE SYMBOLIQUE ; affichage « calcul sur demande ») — PUR (aucun React, aucune dépendance).
 *
 * 1. PRIMITIVE à partir de l'arbre de l'expression (`calculatrice.ts`, paramètres déjà remplacés : `fermer`) :
 *    linéarité ; polynômes (produits et puissances entières développés, quotient par une constante) ; xⁿ (n rationnel ≠ −1),
 *    1/x → ln|x| ; pour u = ax + b : uⁿ, 1/u, √u, 1/√u, e^u, sin u, cos u (RAD seulement), ln u (→ u ln u − u) ; polynôme ⁄ xᵏ ;
 *    u′·eᵘ, u′·uⁿ, u′⁄u, u′⁄uⁿ quand u′ est EXACTEMENT proportionnel au facteur (égalité de polynômes, jamais une ressemblance).
 *    Tout le reste (x·eˣ — pas d'intégration par parties —, tan, valeur absolue, fonctions par morceaux, degrés…) : pas de primitive.
 * 2. VALEUR EXACTE F(b) − F(a) : rationnels en BigInt et termes symboliques π, √k, e^r, ln p (p premier : ln 4 − ln 2 = ln 2),
 *    sin / cos des multiples de π⁄6 et π⁄4 ; bornes lues exactes (`borneExacte` : 1/3, π/2, √2, ln 2, e…).
 * 3. CONTRÔLE : la valeur exacte est TOUJOURS comparée à une intégration numérique adaptative (écart < 10⁻⁷ × ∫|f|) ; une
 *    primitive qui traverse une discontinuité (1/(x − 1) sur [0 ; 2]), un ln d'un négatif, une borne hors domaine… → null : le
 *    traceur garde alors sa valeur approchée d'avant. Une valeur exacte fausse ne s'affiche jamais.
 */
import { formaterDecimal } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { racines } from './traceur'
import type { Fonction } from './traceur'

class PasExact extends Error {}
const non = (): never => {
  throw new PasExact('pas exact')
}
const essayer = <T>(f: () => T): T | null => {
  try {
    return f()
  } catch (e) {
    if (e instanceof PasExact) return null
    throw e
  }
}

// =====================================================================================================================
// Rationnels (BigInt)
// =====================================================================================================================

interface Q {
  n: bigint
  d: bigint
}
const LIMITE = 10n ** 40n
const absB = (a: bigint) => (a < 0n ? -a : a)
function pgcdB(a: bigint, b: bigint): bigint {
  a = absB(a)
  b = absB(b)
  while (b) [a, b] = [b, a % b]
  return a
}
function q(n: bigint, d = 1n): Q {
  if (d === 0n) non()
  if (d < 0n) [n, d] = [-n, -d]
  const g = pgcdB(n, d) || 1n
  n /= g
  d /= g
  if (absB(n) > LIMITE || d > LIMITE) non()
  return { n, d }
}
const Q0 = q(0n)
const Q1 = q(1n)
const qAdd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d)
const qMul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d)
const qDiv = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n)
const qNeg = (a: Q): Q => ({ n: -a.n, d: a.d })
const qEgal = (a: Q, b: Q) => a.n === b.n && a.d === b.d
const qEntier = (a: Q) => a.d === 1n
const qNum = (a: Q) => Number(a.n) / Number(a.d)
const qDe = (k: number) => q(BigInt(k))

/** Rationnel d'un décimal écrit (« 2,5 », « .5 », « 0.437219 ») ; sinon null. */
function qDepuisTexte(t: string): Q | null {
  const s = t.trim().replace(',', '.')
  const m = /^(-?)(\d*)(?:\.(\d*))?$/.exec(s)
  if (!m || (!m[2] && !m[3])) return null
  const dec = m[3] ?? ''
  if (dec.length > 15) return null
  const n = BigInt((m[2] || '0') + dec) * (m[1] ? -1n : 1n)
  return q(n, 10n ** BigInt(dec.length))
}

/** Rationnel d'une valeur de curseur : décimal à 6 chiffres après la virgule au plus (sinon null : valeur d'animation). */
export function qCurseur(v: number): Q | null {
  if (!Number.isFinite(v) || Math.abs(v) > 1e9) return null
  const k = 1e6
  const r = Math.round(v * k)
  if (Math.abs(v * k - r) > 1e-6) return null
  return q(BigInt(r), BigInt(k))
}

// =====================================================================================================================
// Nombres exacts : sommes de monômes c · π^pi · √s · e^e · ln p
// =====================================================================================================================

interface Mono {
  c: Q
  pi: number
  /** Sans facteur carré (1 = pas de racine). */
  s: bigint
  /** Exposant de e (0 = pas de e). */
  e: Q
  /** Nombre premier (ou cofacteur non factorisé) du logarithme ; 1 = pas de ln. */
  ln: bigint
}
export type Exact = Mono[]

const cleMono = (m: Mono) => `${m.pi}|${m.s}|${m.e.n}/${m.e.d}|${m.ln}`
function normaliser(ms: Mono[]): Exact {
  const parCle = new Map<string, Mono>()
  for (const m of ms) {
    const k = cleMono(m)
    const p = parCle.get(k)
    parCle.set(k, p ? { ...p, c: qAdd(p.c, m.c) } : m)
  }
  const res = [...parCle.values()].filter((m) => m.c.n !== 0n)
  if (res.length > 48) non()
  return res.sort((a, b) => (cleMono(a) < cleMono(b) ? -1 : 1))
}
const mono = (c: Q, o: Partial<Omit<Mono, 'c'>> = {}): Mono => ({ c, pi: 0, s: 1n, e: Q0, ln: 1n, ...o })
const ex = (c: Q): Exact => (c.n === 0n ? [] : [mono(c)])
const EX0: Exact = []
const EX1: Exact = ex(Q1)
const PI: Exact = [mono(Q1, { pi: 1 })]
const E: Exact = [mono(Q1, { e: Q1 })]

const xAdd = (a: Exact, b: Exact) => normaliser([...a, ...b])
const xNeg = (a: Exact): Exact => a.map((m) => ({ ...m, c: qNeg(m.c) }))
const xSub = (a: Exact, b: Exact) => xAdd(a, xNeg(b))
function mulMono(a: Mono, b: Mono): Mono {
  if (a.ln !== 1n && b.ln !== 1n) non()
  const g = pgcdB(a.s, b.s)
  return { c: qMul(qMul(a.c, b.c), q(g)), pi: a.pi + b.pi, s: (a.s / g) * (b.s / g), e: qAdd(a.e, b.e), ln: a.ln !== 1n ? a.ln : b.ln }
}
const xMul = (a: Exact, b: Exact) => normaliser(a.flatMap((x) => b.map((y) => mulMono(x, y))))
const xEchelle = (a: Exact, k: Q) => normaliser(a.map((m) => ({ ...m, c: qMul(m.c, k) })))
const estZero = (a: Exact) => a.length === 0
/** Rationnel pur (sans π, √, e, ln) ; sinon null. */
function rationnel(a: Exact): Q | null {
  if (a.length === 0) return Q0
  if (a.length === 1 && a[0].pi === 0 && a[0].s === 1n && a[0].e.n === 0n && a[0].ln === 1n) return a[0].c
  return null
}
function xInv(a: Exact): Exact {
  if (a.length !== 1 || a[0].ln !== 1n) non()
  const m = a[0]
  return [{ c: qDiv(Q1, qMul(m.c, q(m.s))), pi: -m.pi, s: m.s, e: qNeg(m.e), ln: 1n }]
}
const xDiv = (a: Exact, b: Exact) => xMul(a, xInv(b))
function xPuissanceEntiere(a: Exact, k: number): Exact {
  if (Math.abs(k) > 64) non()
  if (k < 0) return xInv(xPuissanceEntiere(a, -k))
  let r = EX1
  for (let i = 0; i < k; i++) r = xMul(r, a)
  return r
}

/** Valeur décimale d'un nombre exact. */
export function valeurExacte(a: Exact): number {
  let s = 0
  for (const m of a) s += qNum(m.c) * Math.PI ** m.pi * Math.sqrt(Number(m.s)) * Math.exp(qNum(m.e)) * (m.ln === 1n ? 1 : Math.log(Number(m.ln)))
  return s
}

// ---------- racines, logarithmes, exponentielles, sinus et cosinus exacts ----------

/** Facteurs premiers d'un entier ≤ 10¹² (division par essais) ; plus grand : pas exact. */
function facteurs(n: bigint): Map<bigint, number> {
  if (n < 1n || n > 10n ** 12n) non()
  let m = Number(n)
  const res = new Map<bigint, number>()
  for (let p = 2; p * p <= m; p += p === 2 ? 1 : 2) {
    while (m % p === 0) {
      res.set(BigInt(p), (res.get(BigInt(p)) ?? 0) + 1)
      m /= p
    }
  }
  if (m > 1) res.set(BigInt(m), (res.get(BigInt(m)) ?? 0) + 1)
  return res
}

/** √(n/d) = k√s / d. */
function racineQ(c: Q): Exact {
  if (c.n < 0n) non()
  if (c.n === 0n) return EX0
  let k = 1n
  let s = 1n
  for (const [p, v] of facteurs(c.n * c.d)) {
    k *= p ** BigInt(Math.floor(v / 2))
    if (v % 2) s *= p
  }
  return [mono(q(k, c.d), { s })]
}

function racineCarree(a: Exact): Exact {
  if (a.length === 0) return EX0
  if (a.length !== 1) non()
  const m = a[0]
  if (m.ln !== 1n || m.s !== 1n || m.pi % 2 !== 0 || m.c.n < 0n) non()
  return xMul(racineQ(m.c), [mono(Q1, { pi: m.pi / 2, e: qDiv(m.e, qDe(2)) })])
}

/** Racine k-ième entière d'un BigInt (k impair : signe gardé) ; null si ce n'est pas une puissance k-ième. */
function racineEntiere(n: bigint, k: number): bigint | null {
  if (n < 0n) {
    if (k % 2 === 0) return null
    const r = racineEntiere(-n, k)
    return r === null ? null : -r
  }
  const r = BigInt(Math.round(Number(n) ** (1 / k)))
  for (const t of [r - 1n, r, r + 1n]) if (t >= 0n && t ** BigInt(k) === n) return t
  return null
}

function racineK(a: Exact, k: number): Exact {
  if (k === 1) return a
  if (k === 2) return racineCarree(a)
  const r = rationnel(a)
  if (!r) non()
  const n = racineEntiere(r!.n, k)
  const d = racineEntiere(r!.d, k)
  if (n === null || d === null) non()
  return ex(q(n!, d!))
}

/** a^r (r rationnel). */
function xPuissance(a: Exact, r: Q): Exact {
  if (r.d > 12n) non()
  if (estZero(a)) return r.n > 0n ? EX0 : non()
  return xPuissanceEntiere(racineK(a, Number(r.d)), Number(r.n))
}

/** ln d'un rationnel positif : Σ v · ln p. */
function lnQ(c: Q): Exact {
  if (c.n <= 0n) non()
  const res: Mono[] = []
  for (const [p, v] of facteurs(c.n)) res.push(mono(qDe(v), { ln: p }))
  for (const [p, v] of facteurs(c.d)) res.push(mono(qDe(-v), { ln: p }))
  return normaliser(res)
}

function lnExact(a: Exact): Exact {
  if (a.length !== 1) non()
  const m = a[0]
  if (m.c.n <= 0n || m.pi !== 0 || m.ln !== 1n) non()
  return xAdd(xAdd(lnQ(m.c), ex(m.e)), xEchelle(lnQ(q(m.s)), q(1n, 2n)))
}

function expExact(a: Exact): Exact {
  let r = Q0
  let res = EX1
  for (const m of a) {
    if (m.pi !== 0 || m.s !== 1n || m.e.n !== 0n) non()
    if (m.ln === 1n) r = qAdd(r, m.c)
    else {
      if (m.c.d > 2n) non()
      res = xMul(res, xPuissance(ex(q(m.ln)), m.c))
    }
  }
  return xMul(res, [mono(Q1, { e: r })])
}

const SINUS: Record<number, [number, number, bigint]> = {
  // degré → (numérateur, dénominateur, racine)
  0: [0, 1, 1n],
  30: [1, 2, 1n],
  45: [1, 2, 2n],
  60: [1, 2, 3n],
  90: [1, 1, 1n],
  120: [1, 2, 3n],
  135: [1, 2, 2n],
  150: [1, 2, 1n],
  180: [0, 1, 1n],
  210: [-1, 2, 1n],
  225: [-1, 2, 2n],
  240: [-1, 2, 3n],
  270: [-1, 1, 1n],
  300: [-1, 2, 3n],
  315: [-1, 2, 2n],
  330: [-1, 2, 1n],
}

/** sin / cos d'un multiple rationnel de π (angles remarquables : multiples de π/6 et de π/4). */
function trigExact(nom: 'sin' | 'cos', a: Exact): Exact {
  let t = Q0
  if (a.length > 1) non()
  if (a.length === 1) {
    const m = a[0]
    if (m.pi !== 1 || m.s !== 1n || m.e.n !== 0n || m.ln !== 1n) non()
    t = m.c
  }
  // Angle en degrés ramené dans [0 ; 360[.
  const deg = qMul(t, qDe(180))
  if (!qEntier(deg)) non()
  let d = Number(((deg.n % 360n) + 360n) % 360n)
  if (nom === 'cos') d = (d + 90) % 360
  const v = SINUS[d]
  if (!v) non()
  return v[0] === 0 ? EX0 : [mono(q(BigInt(v[0]), BigInt(v[1])), { s: v[2] })]
}

// =====================================================================================================================
// Écriture d'un nombre exact (LaTeX)
// =====================================================================================================================

interface TermeEcrit {
  c: Q
  num: string[]
  den: string[]
  rang: number
}

function latexQ(c: Q): string {
  const s = c.n < 0n ? '-' : ''
  return c.d === 1n ? `${s}${absB(c.n)}` : `${s}\\frac{${absB(c.n)}}{${c.d}}`
}

/** Exposant de e : « \mathrm{e} », « \mathrm{e}^{2} », « \mathrm{e}^{-1} », « \mathrm{e}^{\frac{1}{2}} ». */
const latexE = (r: Q) => (qEgal(r, Q1) ? '\\mathrm{e}' : `\\mathrm{e}^{${latexQ(r)}}`)

function termesEcrits(a: Exact): TermeEcrit[] {
  const res: TermeEcrit[] = []
  const lns: Mono[] = []
  for (const m of a) {
    if (m.ln !== 1n && m.pi === 0 && m.s === 1n && m.e.n === 0n) {
      lns.push(m)
      continue
    }
    const num: string[] = []
    const den: string[] = []
    if (m.s !== 1n) num.push(`\\sqrt{${m.s}}`)
    if (m.pi > 0) num.push(m.pi === 1 ? '\\pi' : `\\pi^{${m.pi}}`)
    if (m.pi < 0) den.push(m.pi === -1 ? '\\pi' : `\\pi^{${-m.pi}}`)
    if (m.e.n !== 0n) num.push(latexE(m.e))
    if (m.ln !== 1n) num.push(`\\ln ${m.ln}`)
    const rang = m.e.n !== 0n ? 0 : m.pi !== 0 ? 1 : m.s !== 1n ? 2 : m.ln !== 1n ? 3 : 4
    res.push({ c: m.c, num, den, rang })
  }
  if (lns.length) {
    // Logarithmes : un seul nombre premier → c · ln p (ln 4 = 2 ln 2, ½ ln 5) ; plusieurs → regroupés, g · ln R avec g = 1/L
    // (L : dénominateur commun) — ln 3 − ln 2 = ln(3/2). R trop grand : chaque ln écrit à part.
    const L = lns.reduce((l, m) => (l * m.c.d) / pgcdB(l, m.c.d), 1n)
    let g = q(1n, L)
    let N = 1n
    let D = 1n
    let trop = false
    for (const m of lns) {
      const e = qMul(m.c, q(L))
      if (absB(e.n) > 40n || m.ln > 10n ** 9n) trop = true
      else if (e.n > 0n) N *= m.ln ** e.n
      else D *= m.ln ** -e.n
      if (N > 10n ** 9n || D > 10n ** 9n) trop = true
      if (trop) break
    }
    if (lns.length === 1) res.push({ c: lns[0].c, num: [`\\ln ${lns[0].ln}`], den: [], rang: 3 })
    else if (trop) for (const m of lns) res.push({ c: m.c, num: [`\\ln ${m.ln}`], den: [], rang: 3 })
    else {
      if (N < D) {
        ;[N, D] = [D, N]
        g = qNeg(g)
      }
      res.push({ c: g, num: [D === 1n ? `\\ln ${N}` : `\\ln\\left(\\frac{${N}}{${D}}\\right)`], den: [], rang: 3 })
    }
  }
  return res.sort((x, y) => x.rang - y.rang)
}

function corpsTerme(c: Q, num: string[], den: string[]): string {
  const n = absB(c.n)
  const haut = num.length ? `${n === 1n ? '' : n}${num.join('')}` : `${n}`
  const bas = `${c.d === 1n ? '' : c.d}${den.join('')}`
  return bas ? `\\frac{${haut}}{${bas}}` : haut
}

function joindre(termes: { neg: boolean; corps: string }[]): string {
  if (!termes.length) return '0'
  return termes.map((t, i) => (i === 0 ? `${t.neg ? '-' : ''}${t.corps}` : ` ${t.neg ? '-' : '+'} ${t.corps}`)).join('')
}

/** « \mathrm{e} - 1 », « \frac{\mathrm{e}^{2} - 1}{2} », « \ln 2 », « \frac{16}{3} », « 1 - \ln 2 ». */
export function latexExact(a: Exact): string {
  const t = termesEcrits(a)
  if (!t.length) return '0'
  // Le premier terme positif devant (« 1 − ln 2 » plutôt que « −ln 2 + 1 »).
  if (t[0].c.n < 0n) {
    const i = t.findIndex((x) => x.c.n > 0n)
    if (i > 0) t.unshift(...t.splice(i, 1))
  }
  // Dénominateur commun (deux termes au moins, tous avec ce même dénominateur, sans π au dénominateur) : (e² − 1)/2.
  const L = t.reduce((l, x) => (l * x.c.d) / pgcdB(l, x.c.d), 1n)
  if (t.length >= 2 && L > 1n && t.every((x) => !x.den.length && x.c.d === L)) {
    const haut = joindre(t.map((x) => ({ neg: x.c.n < 0n, corps: corpsTerme(qMul(x.c, q(L)), x.num, []) })))
    return `\\frac{${haut}}{${L}}`
  }
  return joindre(t.map((x) => ({ neg: x.c.n < 0n, corps: corpsTerme(x.c, x.num, x.den) })))
}

/** Écriture courte (coefficients ≤ 10⁷, dénominateurs ≤ 10⁵, six termes au plus) : sinon, on garde la valeur approchée. */
function lisible(a: Exact): boolean {
  return a.length <= 6 && a.every((m) => absB(m.c.n) <= 10n ** 7n && m.c.d <= 10n ** 5n && Math.abs(m.pi) <= 3 && m.e.d <= 12n && absB(m.e.n) <= 60n)
}

const approx = (v: number) => {
  const w = Math.round(v * 100) / 100
  return formaterDecimal(w === 0 ? 0 : w).latex
}

/**
 * Valeur affichée d'une intégrale exacte : « = 2 », « = 0{,}5 » (entier, décimal court : seuls, comme avant), « = \frac{1}{3}
 * \approx 0{,}33 », « = \mathrm{e} - 1 \approx 1{,}72 ».
 */
export function latexValeurExacte(a: Exact): string {
  const r = rationnel(a)
  const v = valeurExacte(a)
  if (r) {
    if (qEntier(r)) return `= ${r.n}`
    if (1000n % r.d === 0n) return `= ${formaterDecimal(qNum(r)).latex}`
    return `= ${latexQ(r)} \\approx ${approx(v)}`
  }
  return `= ${latexExact(a)} \\approx ${approx(v)}`
}

// =====================================================================================================================
// Bornes lues exactes
// =====================================================================================================================

/** Tolérance d'une borne TAPÉE (« π/2 », « ln 2 », « 1/3 » : relue à 10⁻¹² près) ; d'une intersection : 10⁻⁹ (`reconnaitre`). */
export const TOL_SAISIE = 1e-12
export const TOL_INTERSECTION = 1e-9

/** Meilleure fraction p/q (q ≤ qMax) de v à `tol` près (relatif), par fractions continues ; sinon null. */
function fractionProche(v: number, qMax: number, tol: number): [number, number] | null {
  const signe = v < 0 ? -1 : 1
  const a0 = Math.abs(v)
  const e = tol * Math.max(1, a0)
  let [h0, h1, k0, k1] = [0, 1, 1, 0]
  let x = a0
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(x)
    ;[h0, h1] = [h1, a * h1 + h0]
    ;[k0, k1] = [k1, a * k1 + k0]
    if (k1 > qMax) return null
    if (Math.abs(a0 - h1 / k1) <= e) return [signe * h1, k1]
    const f = x - a
    if (f < 1e-15) return null
    x = 1 / f
  }
  return null
}

/** Forme exacte d'une borne : rationnel (q ≤ 1 000, ou décimal à 6 chiffres), multiple de π, ±√(p/q), multiple de ln n, e^r. */
export function borneExacte(v: number, tol = TOL_SAISIE): Exact | null {
  if (!Number.isFinite(v)) return null
  return essayer(() => {
    if (Math.abs(v) < 1e-300) return EX0
    const f = fractionProche(v, 1000, tol)
    if (f) return ex(q(BigInt(f[0]), BigInt(f[1])))
    const dec = qCurseur(v)
    if (dec && Math.abs(qNum(dec) - v) <= tol * Math.max(1, Math.abs(v))) return ex(dec)
    const fp = fractionProche(v / Math.PI, 12, tol)
    if (fp && Math.abs(fp[0]) <= 100) return [mono(q(BigInt(fp[0]), BigInt(fp[1])), { pi: 1 })]
    const f2 = fractionProche(v * v, 60, tol)
    if (f2 && f2[0] > 0 && f2[0] <= 10000) {
      const r = racineQ(q(BigInt(f2[0]), BigInt(f2[1])))
      if (r.length === 1 && r[0].s !== 1n) return v < 0 ? xNeg(r) : r
    }
    for (let n = 2; n <= 100; n++) {
      const fl = fractionProche(v / Math.log(n), 6, tol)
      if (fl && Math.abs(fl[0]) <= 12) return xEchelle(lnQ(qDe(n)), q(BigInt(fl[0]), BigInt(fl[1])))
    }
    if (v > 0) {
      const fe = fractionProche(Math.log(v), 6, tol)
      if (fe && Math.abs(fe[0]) <= 24) return [mono(Q1, { e: q(BigInt(fe[0]), BigInt(fe[1])) })]
    }
    return null
  })
}

// =====================================================================================================================
// Polynômes à coefficients exacts
// =====================================================================================================================

type Poly = Exact[]
const X: Poly = [EX0, EX1]
function pNet(p: Poly): Poly {
  const r = [...p]
  while (r.length && estZero(r[r.length - 1])) r.pop()
  return r
}
const pDeg = (p: Poly) => pNet(p).length - 1
function pAdd(a: Poly, b: Poly): Poly {
  const r: Poly = []
  for (let i = 0; i < Math.max(a.length, b.length); i++) r.push(xAdd(a[i] ?? EX0, b[i] ?? EX0))
  return pNet(r)
}
const pEchelle = (a: Poly, k: Exact): Poly => pNet(a.map((c) => xMul(c, k)))
const pNeg = (a: Poly) => pEchelle(a, ex(qDe(-1)))
function pMul(a: Poly, b: Poly): Poly {
  if (a.length + b.length > 42) non()
  const r: Poly = Array.from({ length: Math.max(0, a.length + b.length - 1) }, () => EX0)
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] = xAdd(r[i + j], xMul(x, y)))))
  return pNet(r)
}
function pPuissance(a: Poly, k: number): Poly {
  let r: Poly = [EX1]
  for (let i = 0; i < k; i++) r = pMul(r, a)
  return r
}
const pDerivee = (a: Poly): Poly => pNet(a.slice(1).map((c, i) => xEchelle(c, qDe(i + 1))))
function pEval(a: Poly, x: Exact): Exact {
  let r = EX0
  for (let i = a.length - 1; i >= 0; i--) r = xAdd(xMul(r, x), a[i])
  return r
}
function pEvalNum(a: Poly, x: number): number {
  let r = 0
  for (let i = a.length - 1; i >= 0; i--) r = r * x + valeurExacte(a[i])
  return r
}
const pCle = (a: Poly) => pNet(a).map((c) => c.map(cleMono).join('+') + ':' + c.map((m) => `${m.c.n}/${m.c.d}`).join('+')).join(';')
const pEgal = (a: Poly, b: Poly) => pCle(a) === pCle(b)
const estX = (u: Poly) => pEgal(u, X)

/** k tel que P = k · D (même degré, égalité exacte) ; sinon null. */
function proportion(P: Poly, D: Poly): Exact | null {
  const [p, d] = [pNet(P), pNet(D)]
  if (!d.length || p.length !== d.length) return null
  const k = essayer(() => xDiv(p[p.length - 1], d[d.length - 1]))
  if (!k) return null
  return pNet(pAdd(p, pNeg(pEchelle(d, k)))).length === 0 ? k : null
}

// =====================================================================================================================
// Lecture de l'arbre : constantes, polynômes, puissances d'un polynôme
// =====================================================================================================================

const sansPar = (n: Noeud): Noeud => (n.t === 'par' ? sansPar(n.a) : n)
function aX(n: Noeud): boolean {
  switch (n.t) {
    case 'var':
      return true
    case 'param':
      return non()
    case 'nb':
    case 'cst':
      return false
    case 'neg':
    case 'par':
    case 'fn':
      return aX(n.a)
    case 'bin':
    case 'pow':
      return aX(n.a) || aX(n.b)
  }
}

function constante(n: Noeud, angle: ModeAngle): Exact {
  const c = (m: Noeud) => constante(m, angle)
  switch (n.t) {
    case 'nb': {
      const r = qDepuisTexte(n.src) ?? qCurseur(n.v)
      if (!r || Math.abs(qNum(r) - n.v) > 1e-12 * Math.max(1, Math.abs(n.v))) return non()
      return ex(r)
    }
    case 'cst':
      return n.nom === 'pi' ? PI : n.nom === 'e' ? E : non()
    case 'par':
      return c(n.a)
    case 'neg':
      return xNeg(c(n.a))
    case 'bin': {
      const [a, b] = [c(n.a), c(n.b)]
      if (n.op === '+') return xAdd(a, b)
      if (n.op === '-') return xSub(a, b)
      if (n.op === '/') return xDiv(a, b)
      return xMul(a, b)
    }
    case 'pow': {
      const base = sansPar(n.a)
      const b = c(n.b)
      if (base.t === 'cst' && base.nom === 'e') return expExact(b)
      const r = rationnel(b)
      return r ? xPuissance(c(n.a), r) : non()
    }
    case 'fn': {
      const a = c(n.a)
      if (n.nom === 'racine') return racineCarree(a)
      if (n.nom === 'ln') return lnExact(a)
      if ((n.nom === 'sin' || n.nom === 'cos') && angle === 'rad') return trigExact(n.nom, a)
      if (n.nom === 'abs') return valeurExacte(a) < 0 ? xNeg(a) : a
      return non()
    }
    default:
      return non()
  }
}

function poly(n: Noeud, angle: ModeAngle): Poly | null {
  if (!aX(n)) return pNet([constante(n, angle)])
  switch (n.t) {
    case 'var':
      return X
    case 'par':
      return poly(n.a, angle)
    case 'neg': {
      const p = poly(n.a, angle)
      return p && pNeg(p)
    }
    case 'bin': {
      if (n.op === '/') {
        if (aX(n.b)) return null
        const p = poly(n.a, angle)
        return p && pEchelle(p, xInv(constante(n.b, angle)))
      }
      const [a, b] = [poly(n.a, angle), poly(n.b, angle)]
      if (!a || !b) return null
      if (n.op === '+') return pAdd(a, b)
      if (n.op === '-') return pAdd(a, pNeg(b))
      return pMul(a, b)
    }
    case 'pow': {
      if (aX(n.b)) return null
      const r = rationnel(constante(n.b, angle))
      if (!r || !qEntier(r) || r.n < 0n || r.n > 20n) return null
      const p = poly(n.a, angle)
      return p && pDeg(p) * Number(r.n) <= 40 ? pPuissance(p, Number(r.n)) : null
    }
    default:
      return null
  }
}

/** c · u^r (u polynôme de degré ≥ 1, r rationnel). */
interface PuissanceU {
  c: Exact
  u: Poly
  r: Q
}

function puissanceU(n0: Noeud, angle: ModeAngle): PuissanceU | null {
  const n = sansPar(n0)
  if (!aX(n)) return null
  const p = (m: Noeud) => puissanceU(m, angle)
  const polyDeg = (m: Noeud): PuissanceU | null => {
    const P = poly(m, angle)
    return P && pDeg(P) >= 1 ? { c: EX1, u: P, r: Q1 } : null
  }
  switch (n.t) {
    case 'var':
      return { c: EX1, u: X, r: Q1 }
    case 'neg': {
      const a = p(n.a)
      return a && { ...a, c: xNeg(a.c) }
    }
    case 'bin': {
      if (n.op === '+' || n.op === '-') return polyDeg(n)
      if (n.op === '/') {
        if (!aX(n.b)) {
          const a = p(n.a)
          return a && { ...a, c: xDiv(a.c, constante(n.b, angle)) }
        }
        const b = p(n.b)
        if (!b) return null
        if (!aX(n.a)) return { c: xDiv(constante(n.a, angle), b.c), u: b.u, r: qNeg(b.r) }
        const a = p(n.a)
        return a && pEgal(a.u, b.u) ? { c: xDiv(a.c, b.c), u: a.u, r: qAdd(a.r, qNeg(b.r)) } : null
      }
      if (!aX(n.a)) {
        const b = p(n.b)
        return b && { ...b, c: xMul(constante(n.a, angle), b.c) }
      }
      if (!aX(n.b)) {
        const a = p(n.a)
        return a && { ...a, c: xMul(a.c, constante(n.b, angle)) }
      }
      const [a, b] = [p(n.a), p(n.b)]
      if (a && b && pEgal(a.u, b.u)) return { c: xMul(a.c, b.c), u: a.u, r: qAdd(a.r, b.r) }
      return polyDeg(n)
    }
    case 'pow': {
      if (aX(n.b)) return null
      const base = sansPar(n.a)
      if (base.t === 'cst') return null
      const r0 = rationnel(constante(n.b, angle))
      if (!r0) return null
      if (!qEntier(r0)) {
        // (x²)^(1/2) = |x| : un exposant fractionnaire porte sur le polynôme lui-même, jamais sur une puissance.
        const P = poly(n.a, angle)
        return P && pDeg(P) >= 1 ? { c: EX1, u: P, r: r0 } : null
      }
      const a = p(n.a)
      if (!a) return null
      const c = essayer(() => xPuissance(a.c, r0))
      return c ? { c, u: a.u, r: qMul(a.r, r0) } : null
    }
    case 'fn': {
      if (n.nom !== 'racine') return null
      const P = poly(n.a, angle)
      return P && pDeg(P) >= 1 ? { c: EX1, u: P, r: q(1n, 2n) } : null
    }
    default:
      return null
  }
}

// =====================================================================================================================
// Primitive
// =====================================================================================================================

type Noyau = { k: 'pow'; u: Poly; r: Q } | { k: 'ln' | 'exp' | 'sin' | 'cos' | 'ulnu'; u: Poly }
interface Terme {
  c: Exact
  n: Noyau
}
/** Primitive F (somme de termes c · noyau(u)) ; [] = 0. */
export type Primitive = Terme[]

const cleNoyau = (n: Noyau) => `${n.k}|${pCle(n.u)}|${n.k === 'pow' ? `${n.r.n}/${n.r.d}` : ''}`
const echelleT = (t: Terme[], k: Exact): Terme[] => t.map((x) => ({ ...x, c: xMul(x.c, k) }))
const MOINS_UN = ex(qDe(-1))

function integrerPoly(P: Poly): Terme[] {
  return pNet(P).map((c, k) => ({ c: xEchelle(c, q(1n, BigInt(k + 1))), n: { k: 'pow' as const, u: X, r: qDe(k + 1) } }))
}

function integrerPuissance(p: PuissanceU): Terme[] | null {
  if (p.r.n === 0n) return [{ c: p.c, n: { k: 'pow', u: X, r: Q1 } }]
  if (pDeg(p.u) === 1) {
    const a = p.u[1]
    if (p.r.n === -1n && p.r.d === 1n) return [{ c: xDiv(p.c, a), n: { k: 'ln', u: p.u } }]
    const r1 = qAdd(p.r, Q1)
    return [{ c: xEchelle(xDiv(p.c, a), qDiv(Q1, r1)), n: { k: 'pow', u: p.u, r: r1 } }]
  }
  if (qEntier(p.r) && p.r.n > 0n && p.r.n <= 20n && pDeg(p.u) * Number(p.r.n) <= 40) return integrerPoly(pEchelle(pPuissance(p.u, Number(p.r.n)), p.c))
  return null
}

/** u′·eᵘ, u′·uⁿ (et u′⁄u) : `facteur` doit être EXACTEMENT k·u′ (égalité de polynômes). */
function uPrime(composite: Noeud, facteur: Noeud, angle: ModeAngle): Terme[] | null {
  const P = poly(facteur, angle)
  if (!P || pDeg(P) < 0) return null
  const A = sansPar(composite)
  if (A.t === 'pow' && sansPar(A.a).t === 'cst' && (sansPar(A.a) as { nom: string }).nom === 'e') {
    const g = poly(A.b, angle)
    if (!g || pDeg(g) < 1) return null
    const k = proportion(P, pDerivee(g))
    return k && [{ c: k, n: { k: 'exp', u: g } }]
  }
  const pu = puissanceU(A, angle)
  if (!pu || pDeg(pu.u) < 1 || pu.r.n === 0n) return null
  const k = proportion(P, pDerivee(pu.u))
  if (!k) return null
  const c = xMul(pu.c, k)
  if (pu.r.n === -1n && pu.r.d === 1n) return [{ c, n: { k: 'ln', u: pu.u } }]
  const r1 = qAdd(pu.r, Q1)
  return [{ c: xEchelle(c, qDiv(Q1, r1)), n: { k: 'pow', u: pu.u, r: r1 } }]
}

function integrer(n0: Noeud, angle: ModeAngle): Terme[] {
  const n = sansPar(n0)
  const I = (m: Noeud) => integrer(m, angle)
  if (!aX(n)) return [{ c: constante(n, angle), n: { k: 'pow', u: X, r: Q1 } }]
  const viaPuissance = () => {
    const p = puissanceU(n, angle)
    return p ? integrerPuissance(p) : null
  }
  const viaPoly = () => {
    const P = poly(n, angle)
    return P ? integrerPoly(P) : null
  }
  switch (n.t) {
    case 'var':
      return [{ c: ex(q(1n, 2n)), n: { k: 'pow', u: X, r: qDe(2) } }]
    case 'neg':
      return echelleT(I(n.a), MOINS_UN)
    case 'bin': {
      if (n.op === '+') return [...I(n.a), ...I(n.b)]
      if (n.op === '-') return [...I(n.a), ...echelleT(I(n.b), MOINS_UN)]
      if (n.op === '/') {
        if (!aX(n.b)) return echelleT(I(n.a), xInv(constante(n.b, angle)))
        const v = viaPuissance()
        if (v) return v
        // P / (c·g^r) avec P = k·g′ : u′/u → ln|u|, u′/uⁿ → u^(1−n)/(1−n).
        const P = poly(n.a, angle)
        const B = puissanceU(n.b, angle)
        if (P && B) {
          const k = proportion(P, pDerivee(B.u))
          if (k) {
            const c = xDiv(k, B.c)
            const r = qNeg(B.r)
            if (r.n === -1n && r.d === 1n) return [{ c, n: { k: 'ln', u: B.u } }]
            const r1 = qAdd(r, Q1)
            return [{ c: xEchelle(c, qDiv(Q1, r1)), n: { k: 'pow', u: B.u, r: r1 } }]
          }
          // Polynôme ⁄ (c·xᵏ) : (x² + 1)/x = x + 1/x.
          if (estX(B.u) && qEntier(B.r) && B.r.n > 0n) {
            const res: Terme[] = []
            pNet(P).forEach((coef, i) => {
              if (estZero(coef)) return
              const e = i - Number(B.r.n)
              const cc = xDiv(coef, B.c)
              if (e === -1) res.push({ c: cc, n: { k: 'ln', u: X } })
              else res.push({ c: xEchelle(cc, q(1n, BigInt(e + 1))), n: { k: 'pow', u: X, r: qDe(e + 1) } })
            })
            return res
          }
        }
        return viaPoly() ?? non()
      }
      // Produit.
      if (!aX(n.a)) return echelleT(I(n.b), constante(n.a, angle))
      if (!aX(n.b)) return echelleT(I(n.a), constante(n.b, angle))
      return uPrime(n.a, n.b, angle) ?? uPrime(n.b, n.a, angle) ?? viaPuissance() ?? viaPoly() ?? non()
    }
    case 'pow': {
      const base = sansPar(n.a)
      if (base.t === 'cst' && base.nom === 'e') {
        const g = poly(n.b, angle)
        if (g && pDeg(g) === 1) return [{ c: xInv(g[1]), n: { k: 'exp', u: g } }]
        return non()
      }
      return viaPuissance() ?? viaPoly() ?? non()
    }
    case 'fn': {
      if (n.nom === 'racine') return viaPuissance() ?? non()
      const g = poly(n.a, angle)
      if (!g || pDeg(g) !== 1) return non()
      const inv = xInv(g[1])
      if ((n.nom === 'sin' || n.nom === 'cos') && angle === 'rad') return n.nom === 'sin' ? [{ c: xNeg(inv), n: { k: 'cos', u: g } }] : [{ c: inv, n: { k: 'sin', u: g } }]
      if (n.nom === 'ln')
        return [
          { c: inv, n: { k: 'ulnu', u: g } },
          { c: xNeg(inv), n: { k: 'pow', u: g, r: Q1 } },
        ]
      return non()
    }
    default:
      return non()
  }
}

/** Termes de même noyau regroupés, termes nuls retirés. */
function regrouper(t: Terme[]): Terme[] {
  const m = new Map<string, Terme>()
  for (const x of t) {
    const k = cleNoyau(x.n)
    const p = m.get(k)
    m.set(k, p ? { ...p, c: xAdd(p.c, x.c) } : x)
  }
  const res = [...m.values()].filter((x) => !estZero(x.c))
  // Famille « en x » (xʳ et ln|x|) écrite par degré décroissant, aux places qu'elle occupe : x³/3 + x²/2, x²/2 + ln x.
  const famille = (t: Terme) => estX(t.n.u) && (t.n.k === 'pow' || t.n.k === 'ln')
  const degre = (t: Terme) => (t.n.k === 'pow' ? qNum(t.n.r) : 0)
  const tries = res.filter(famille).sort((a, b) => degre(b) - degre(a))
  return res.map((t) => (famille(t) ? tries.shift()! : t))
}

const contientTrig = (n: Noeud): boolean =>
  n.t === 'fn' ? ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'].includes(n.nom) || contientTrig(n.a) : n.t === 'bin' || n.t === 'pow' ? contientTrig(n.a) || contientTrig(n.b) : n.t === 'neg' || n.t === 'par' ? contientTrig(n.a) : false

/** Primitive de l'expression (arbre FERMÉ : sans paramètre) ; null quand il n'y en a pas de simple. Degrés + trigonométrie : null. */
export function primitiveDe(arbre: Noeud, angle: ModeAngle): Primitive | null {
  if (angle === 'deg' && contientTrig(arbre)) return null
  return essayer(() => regrouper(integrer(arbre, angle)))
}

/**
 * Arbre FERMÉ : chaque paramètre remplacé par sa valeur, gardée exacte seulement si c'est un cran du curseur (décimal à 6
 * chiffres au plus) ; une valeur d'animation (0,437218…) → null (valeur approchée, comme avant). Paramètre sans valeur : 1.
 */
export function fermer(n: Noeud, valeurs: Record<string, number>): Noeud | null {
  return essayer(() => {
    const f = (m: Noeud): Noeud => {
      switch (m.t) {
        case 'param': {
          const v = valeurs[m.nom] ?? 1
          const r = qCurseur(v) ?? non()
          return { t: 'nb', v: qNum(r), src: String(qNum(r)) }
        }
        case 'neg':
        case 'par':
          return { t: m.t, a: f(m.a) }
        case 'fn':
          return { t: 'fn', nom: m.nom, a: f(m.a) }
        case 'pow':
          return { t: 'pow', a: f(m.a), b: f(m.b) }
        case 'bin':
          return { t: 'bin', op: m.op, a: f(m.a), b: f(m.b) }
        default:
          return m
      }
    }
    return f(n)
  })
}

// ---------- valeur exacte de F en un point ----------

function noyauEn(n: Noyau, x: Exact): Exact {
  const u = pEval(n.u, x)
  switch (n.k) {
    case 'pow':
      return xPuissance(u, n.r)
    case 'ln': {
      const v = valeurExacte(u)
      if (estZero(u) || v === 0) non()
      return lnExact(v < 0 ? xNeg(u) : u)
    }
    case 'exp':
      return expExact(u)
    case 'sin':
    case 'cos':
      return trigExact(n.k, u)
    case 'ulnu':
      if (!(valeurExacte(u) > 0)) non()
      return xMul(u, lnExact(u))
  }
}

function primitiveEn(F: Primitive, x: Exact): Exact {
  let r = EX0
  for (const t of F) r = xAdd(r, xMul(t.c, noyauEn(t.n, x)))
  return r
}

// ---------- écriture de F (en x, ou en une borne) ----------

/** Morceau écrit : `atome` = se multiplie ou s'élève à une puissance sans parenthèses ; `seul` = peut être un terme d'une somme
 * sans parenthèses (ni signe devant, ni somme). */
interface Ecrit {
  tex: string
  atome: boolean
  seul: boolean
}
const entre = (e: Ecrit) => (e.atome ? e.tex : `\\left(${e.tex}\\right)`)
const ATOME: Pick<Ecrit, 'atome' | 'seul'> = { atome: true, seul: true }

function latexPoly(P: Poly): Ecrit {
  const p = pNet(P)
  const termes: { neg: boolean; corps: string }[] = []
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i]
    if (estZero(c)) continue
    const x = i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`
    const r = rationnel(c)
    if (r) {
      const un = absB(r.n) === 1n && r.d === 1n
      termes.push({ neg: r.n < 0n, corps: i === 0 ? latexQ(q(absB(r.n), r.d)) : un ? x : r.d === 1n ? `${absB(r.n)}${x}` : `\\frac{${absB(r.n)}}{${r.d}}${x}` })
    } else {
      const l = latexExact(c)
      termes.push({ neg: false, corps: c.length > 1 || l.startsWith('-') ? `\\left(${l}\\right)${x}` : `${l} ${x}`.trim() })
    }
  }
  const tex = joindre(termes)
  return { tex, atome: estX(P), seul: termes.length === 1 && !termes[0].neg }
}

/** Nombre exact écrit comme valeur substituée : parenthèses s'il est négatif, une somme, une fraction, une racine, une puissance. */
function ecritValeur(v: Exact): Ecrit {
  const tex = latexExact(v)
  const seul = !tex.startsWith('-') && !/ [+-] /.test(tex)
  return { tex, seul, atome: seul && !/\\frac|\\sqrt|\^/.test(tex) }
}

/** Noyau écrit, `u` donné (en x : le polynôme ; en une borne : la valeur de u). `absolu` : ln|u| (u négatif sur l'intervalle).
 * `bas` : puissance négative, écrite au dénominateur. */
function ecritNoyau(n: Noyau, u: Ecrit, absolu: boolean): { haut: Ecrit; bas?: Ecrit } {
  const B = entre(u)
  switch (n.k) {
    case 'pow': {
      const r = n.r.n < 0n ? qNeg(n.r) : n.r
      let e: Ecrit
      if (qEgal(r, Q1)) e = u
      else if (qEntier(r)) e = { tex: `${B}^{${r.n}}`, ...ATOME }
      else if (r.d === 2n) {
        const k = (r.n - 1n) / 2n
        const rac = `\\sqrt{${u.tex}}`
        e = { tex: k === 0n ? rac : k === 1n ? `${B}${rac}` : `${B}^{${k}}${rac}`, ...ATOME }
      } else e = { tex: `${B}^{${latexQ(r)}}`, ...ATOME }
      return n.r.n < 0n ? { haut: { tex: '1', ...ATOME }, bas: e } : { haut: e }
    }
    case 'ln':
      return { haut: { tex: absolu ? `\\ln\\left|${u.tex}\\right|` : u.atome ? `\\ln ${u.tex}` : `\\ln\\left(${u.tex}\\right)`, ...ATOME } }
    case 'exp':
      return { haut: { tex: `\\mathrm{e}^{${u.tex}}`, ...ATOME } }
    case 'sin':
    case 'cos':
      return { haut: { tex: u.tex === 'x' ? `\\${n.k} x` : `\\${n.k}\\left(${u.tex}\\right)`, ...ATOME } }
    case 'ulnu':
      return { haut: { tex: `${B}${u.atome ? `\\ln ${u.tex}` : `\\ln\\left(${u.tex}\\right)`}`, ...ATOME } }
  }
}

/** Terme écrit : signe, puis corps (« \\frac{x^{3}}{3} », « 3 \\cdot 2^{2} », « \\frac{\\cos\\left(2x\\right)}{2} », « \\frac{1}{x} »). */
function ecritTerme(t: Terme, u: Ecrit, absolu: boolean): { neg: boolean; corps: string } {
  const { haut, bas } = ecritNoyau(t.n, u, absolu)
  const r = rationnel(t.c)
  let neg = false
  let n = '1'
  let d = ''
  let atomes = ''
  let atomesBas = ''
  if (r) {
    neg = r.n < 0n
    n = String(absB(r.n))
    d = r.d === 1n ? '' : String(r.d)
  } else if (t.c.length === 1) {
    const m = t.c[0]
    neg = m.c.n < 0n
    n = String(absB(m.c.n))
    d = m.c.d === 1n ? '' : String(m.c.d)
    const e = termesEcrits([{ ...m, c: Q1 }])[0]
    atomes = e.num.join('')
    atomesBas = e.den.join('')
  } else atomes = `\\left(${latexExact(t.c)}\\right)`
  const point = (avant: string, apres: string) => (avant && /^\d/.test(apres) ? ' \\cdot ' : '')
  const devant = `${n === '1' ? '' : n}${atomes}`
  const denCoef = `${d}${atomesBas}`
  if (bas) {
    const b = denCoef ? entre(bas) : bas.tex
    return { neg, corps: `\\frac{${devant || '1'}}{${denCoef}${point(denCoef, b)}${b}}` }
  }
  let h: string
  if (!devant) h = denCoef || haut.seul ? haut.tex : entre(haut)
  else h = `${devant}${point(devant, haut.tex)}${entre(haut)}`
  return { neg, corps: denCoef ? `\\frac{${h}}{${denCoef}}` : h }
}

function latexF(F: Primitive, x: Exact | null, absolus: Set<string>): string {
  return joindre(
    F.map((t) => {
      const u = x === null ? latexPoly(t.n.u) : ecritValeur(pEval(t.n.u, x))
      return ecritTerme(t, u, absolus.has(cleNoyau(t.n)))
    }),
  )
}

/** F(x) en LaTeX (« \frac{x^{3}}{3} - x », « \ln x », « -\cos x »). */
export function latexPrimitive(F: Primitive): string {
  return latexF(F, null, new Set())
}

// =====================================================================================================================
// Contrôles numériques
// =====================================================================================================================

/** ∫|f| (Simpson, 4 000 pas) : échelle de l'écart permis. NaN si f n'est pas définie partout. */
function integraleAbsolue(f: Fonction, a: number, b: number): number {
  const n = 4000
  const h = (b - a) / n
  let s = 0
  for (let i = 0; i <= n; i++) {
    const y = f(a + i * h)
    if (!Number.isFinite(y)) return NaN
    s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.abs(y)
  }
  return Math.abs((s * h) / 3)
}

/**
 * Intégrale numérique ADAPTATIVE (Simpson adaptatif, 32 morceaux de départ) : NaN si f n'est pas définie partout, ou si le
 * calcul ne se stabilise pas (pôle entre deux bornes). Les morceaux trop fins (racine au bord : √x en 0) sont acceptés quand
 * leur erreur estimée reste négligeable.
 */
function integraleAdaptative(f: Fonction, a: number, b: number, eps: number): number {
  let budget = 400000
  let reste = 0
  const ev = (x: number) => {
    budget--
    const y = f(x)
    if (!Number.isFinite(y)) non()
    return y
  }
  const plancher = eps * 1e-6
  const rec = (u: number, v: number, fu: number, fm: number, fv: number, S: number, e: number, prof: number): number => {
    const m = (u + v) / 2
    const [l, r] = [(u + m) / 2, (m + v) / 2]
    const [fl, fr] = [ev(l), ev(r)]
    const Sl = ((m - u) / 6) * (fu + 4 * fl + fm)
    const Sr = ((v - m) / 6) * (fm + 4 * fr + fv)
    const d = Sl + Sr - S
    if (budget < 0) non()
    if (Math.abs(d) <= 15 * e) return Sl + Sr + d / 15
    if (prof <= 0) {
      reste += Math.abs(d)
      return Sl + Sr
    }
    return rec(u, m, fu, fl, fm, Sl, Math.max(plancher, e / 2), prof - 1) + rec(m, v, fm, fr, fv, Sr, Math.max(plancher, e / 2), prof - 1)
  }
  const r = essayer(() => {
    const k = 32
    let s = 0
    for (let i = 0; i < k; i++) {
      const [u, v] = [a + ((b - a) * i) / k, a + ((b - a) * (i + 1)) / k]
      const [fu, fm, fv] = [ev(u), ev((u + v) / 2), ev(v)]
      s += rec(u, v, fu, fm, fv, ((v - u) / 6) * (fu + 4 * fm + fv), eps / k, 50)
    }
    return s
  })
  return r === null || reste > eps * 100 ? NaN : r
}

/** La valeur exacte `v` est-elle l'intégrale de f de a à b ? (écart < 10⁻⁷ × ∫|f|). */
export function controleIntegrale(f: Fonction, a: number, b: number, v: number): boolean {
  if (a === b) return v === 0
  const absI = integraleAbsolue(f, a, b)
  if (!Number.isFinite(absI) || !Number.isFinite(v)) return false
  if (absI === 0) return Math.abs(v) === 0
  const num = integraleAdaptative(f, a, b, 1e-11 * absI)
  return Number.isFinite(num) && Math.abs(num - v) <= 1e-7 * absI
}

/** Noyaux à pôle ou à domaine (ln, uⁿ avec n < 0 ou fractionnaire, u ln u) : u ne s'annule ni ne change de signe sur [a ; b]. */
function domaineSur(F: Primitive, a: number, b: number): boolean {
  const [lo, hi] = a < b ? [a, b] : [b, a]
  for (const t of F) {
    const n = t.n
    const sensible = n.k === 'ln' || n.k === 'ulnu' || (n.k === 'pow' && (n.r.n < 0n || !qEntier(n.r)))
    if (!sensible || pDeg(n.u) < 1) continue
    const positifSeul = n.k === 'ulnu' || (n.k === 'pow' && !qEntier(n.r) && n.r.d % 2n === 0n)
    const pole = n.k === 'ln' || (n.k === 'pow' && n.r.n < 0n)
    const s0 = Math.sign(pEvalNum(n.u, (lo + hi) / 2))
    const N = 2000
    for (let i = 0; i <= N; i++) {
      const v = pEvalNum(n.u, lo + ((hi - lo) * i) / N)
      if (!Number.isFinite(v)) return false
      if (positifSeul && v < 0) return false
      if (pole && (v === 0 || Math.sign(v) !== s0)) return false
    }
  }
  return true
}

// =====================================================================================================================
// Intégrale exacte et ligne de calcul
// =====================================================================================================================

export interface IntegraleExacte {
  valeur: Exact
  num: number
  /** LaTeX exact de la valeur (« \mathrm{e} - 1 »). */
  latex: string
  /** « \left[F(x)\right]_{a}^{b} = F(b) - F(a) = valeur » (sans le signe ∫ devant). */
  crochet: string
  /** Bornes écrites exactes. */
  latexA: string
  latexB: string
}

/**
 * ∫ₐᵇ (primitive F connue) en valeur exacte, CONTRÔLÉE contre f. `tol` : tolérance de lecture des bornes. null : pas de valeur
 * exacte sûre (borne non reconnue, F non définie, discontinuité, écart avec le calcul numérique, écriture trop longue).
 * `tolA`, `tolB` : tolérances de lecture des bornes (tapée : `TOL_SAISIE` ; intersection, changement de signe : `TOL_INTERSECTION`).
 */
export function integrerExact(F: Primitive, f: Fonction, a: number, b: number, tolA = TOL_SAISIE, tolB = tolA): IntegraleExacte | null {
  const A = borneExacte(a, tolA)
  const B = borneExacte(b, tolB)
  if (!A || !B || !domaineSur(F, a, b)) return null
  return essayer(() => {
    const FB = primitiveEn(F, B)
    const FA = primitiveEn(F, A)
    const V = xSub(FB, FA)
    if (!lisible(V)) return null
    const num = valeurExacte(V)
    if (!controleIntegrale(f, a, b, num)) return null
    // ln|u| quand u est négatif sur l'intervalle ; sinon ln u.
    const absolus = new Set(F.filter((t) => (t.n.k === 'ln' || t.n.k === 'ulnu') && pEvalNum(t.n.u, (a + b) / 2) < 0).map((t) => cleNoyau(t.n)))
    const ecrit = (x: Exact) => {
      const s = latexF(F, x, absolus)
      return F.length > 1 || s.startsWith('-') ? `\\left(${s}\\right)` : s
    }
    const latexA = latexExact(A)
    const latexB = latexExact(B)
    const latex = latexExact(V)
    const crochet = `\\left[${latexF(F, null, absolus)}\\right]_{${latexA}}^{${latexB}} = ${ecrit(B)} - ${ecrit(A)} = ${latex}`
    return { valeur: V, num, latex, crochet, latexA, latexB }
  })
}

export const sommeExacte = (vs: Exact[]): Exact => vs.reduce((s, v) => xAdd(s, v), EX0)
export const opposeExact = xNeg
export const exactLisible = lisible

/** Abscisses où f CHANGE DE SIGNE strictement entre a et b (dans l'ordre de a vers b). */
export function changementsDeSigne(f: Fonction, a: number, b: number): number[] {
  const [lo, hi] = a < b ? [a, b] : [b, a]
  const tol = 1e-9 * Math.max(1, hi - lo)
  const xs = racines(f, lo, hi).filter((x) => x > lo + tol && x < hi - tol)
  const d = 1e-6 * Math.max(1, hi - lo)
  const res = xs.filter((x) => {
    const [g, h] = [f(x - d), f(x + d)]
    return Number.isFinite(g) && Number.isFinite(h) && g * h < 0
  })
  return a < b ? res : res.reverse()
}

// =====================================================================================================================
// Calculs prêts pour le traceur (onglet Aire)
// =====================================================================================================================

/** Calcul exact d'une aire / intégrale : valeur exacte et lignes de calcul (LaTeX) pour « Montrer le calcul ». */
export interface CalculExact {
  valeur: Exact
  num: number
  lignes: string[]
}

const memoire = new Map<string, CalculExact | null>()
function memo(cle: string, calcul: () => CalculExact | null): CalculExact | null {
  if (memoire.has(cle)) return memoire.get(cle)!
  const r = calcul()
  if (memoire.size > 60) memoire.delete(memoire.keys().next().value as string)
  memoire.set(cle, r)
  return r
}

/** Valeur entre barres quand elle est négative (« \\left|-\\frac{1}{4}\\right| »). */
const absolue = (i: { num: number; latex: string }) => (i.num < 0 ? `\\left|${i.latex}\\right|` : i.latex)

/**
 * « Sous une courbe » : ∫ₐᵇ f(x) dx exacte. Ligne : ∫ₐᵇ f(x) dx = [F(x)]ₐᵇ = F(b) − F(a) = … ; si f CHANGE DE SIGNE entre a et b
 * (abscisses reconnues exactes), à la place : une ligne par morceau, puis l'aire = somme des valeurs absolues (comme l'aire entre
 * courbes). `integrande` : f(x) en LaTeX.
 */
export function calculSous(arbre: Noeud, angle: ModeAngle, f: Fonction, a: number, b: number, integrande: string): CalculExact | null {
  return memo(`s|${angle}|${a}|${b}|${integrande}|${JSON.stringify(arbre)}`, () => {
    const F = primitiveDe(arbre, angle)
    if (!F) return null
    const I = integrerExact(F, f, a, b)
    if (!I) return null
    const ligne = (i: IntegraleExacte) => `\\int_{${i.latexA}}^{${i.latexB}} ${integrande}\\,\\mathrm{d}x = ${i.crochet}`
    const lignes = [ligne(I)]
    const xs = changementsDeSigne(f, a, b)
    if (xs.length) {
      const pts = [a, ...xs, b]
      const morceaux: IntegraleExacte[] = []
      for (let i = 0; i + 1 < pts.length; i++) {
        const m = integrerExact(F, f, pts[i], pts[i + 1], i === 0 ? TOL_SAISIE : TOL_INTERSECTION, i + 2 === pts.length ? TOL_SAISIE : TOL_INTERSECTION)
        if (!m) break
        morceaux.push(m)
      }
      if (morceaux.length === pts.length - 1) {
        const aire = sommeExacte(morceaux.map((m) => (m.num < 0 ? xNeg(m.valeur) : m.valeur)))
        // Une ligne par morceau, puis l'aire (somme des valeurs absolues) : elles remplacent la ligne de l'intégrale entière.
        if (lisible(aire)) lignes.splice(0, 1, ...morceaux.map(ligne), `\\text{Aire} = ${morceaux.map(absolue).join(' + ')} = ${latexExact(aire)}`)
      }
    }
    return { valeur: I.valeur, num: I.num, lignes }
  })
}

/**
 * Un morceau d'aire entre deux bords (courbe y = f(x), ou l'axe : arbre null) de u à v : ∫ (haut − bas) dx exacte, ≥ 0. Bornes :
 * intersections reconnues exactes (`TOL_INTERSECTION`). `integrande` : « \\left(g(x) - f(x)\\right) ».
 */
export function calculMorceau(haut: Noeud | null, bas: Noeud | null, angle: ModeAngle, h: Fonction, u: number, v: number, integrande: string): CalculExact | null {
  const zero: Noeud = { t: 'nb', v: 0, src: '0' }
  const d: Noeud = !bas ? (haut ?? zero) : !haut ? { t: 'neg', a: { t: 'par', a: bas } } : { t: 'bin', op: '-', a: { t: 'par', a: haut }, b: { t: 'par', a: bas } }
  return memo(`m|${angle}|${u}|${v}|${integrande}|${JSON.stringify(d)}`, () => {
    const F = primitiveDe(d, angle)
    if (!F) return null
    const I = integrerExact(F, h, u, v, TOL_INTERSECTION)
    if (!I || I.num < -1e-12) return null
    return { valeur: I.valeur, num: I.num, lignes: [`\\int_{${I.latexA}}^{${I.latexB}} ${integrande}\\,\\mathrm{d}x = ${I.crochet}`] }
  })
}
