/**
 * VOLUMES DE RÉVOLUTION du traceur (demande du professeur du 03/12/2026 : « voir un volume généré par la rotation de l'aire
 * sous une courbe ou entre des courbes autour d'un axe » ; décision : axe des x, droite y = k, axe des y) — PUR (aucun React).
 * Mêmes mots que le cours de 6e (« Primitives et intégrales », point « Volumes de révolution ») : méthode des DISQUES (une
 * courbe, jusqu'à l'axe), des RONDELLES (deux courbes : disque troué, rayon extérieur / rayon intérieur, « on soustrait les
 * carrés »), et, autour de l'axe des y, des CYLINDRES (rayon x, hauteur f(x) − g(x)).
 *
 * Région : celle de l'aire posée (sous une courbe, entre deux courbes, zone touchée — `aireCourbes.ts`), vue comme une suite
 * de BANDES verticales [u ; v] bordées par deux fonctions (une courbe, ou l'axe des x). À chaque x, la région est le segment
 * vertical entre les deux bords.
 * - Axe horizontal y = k (k = 0 : axe des x) : à chaque x, le segment [lo ; hi] tourne en une rondelle de rayons |hi − k| et
 *   |lo − k| — ou, si le segment TRAVERSE l'axe (lo < k < hi), en un disque PLEIN du rayon le plus grand (les deux morceaux se
 *   superposent en tournant : seul le plus éloigné compte, jamais la somme). Découpage aux points où une courbe croise
 *   l'autre, croise l'axe, ou où les deux rayons s'égalent (le rayon extérieur change de courbe) : sur chaque morceau, une
 *   formule π∫(R² − r²) dx avec des courbes NOMMÉES.
 * - Axe des y : cylindres 2π∫ |x| (haut − bas) dx (région à gauche : rayon −x). Région qui traverse l'axe des y : les deux
 *   côtés se superposent ; le volume réel est calculé en réunissant, à chaque distance ρ de l'axe, les segments en x = ρ et
 *   x = −ρ (dit en clair, pas d'intégrale simple à écrire).
 * Intégration : tanh-sinh (double exponentielle) sur chaque morceau — précise même là où une dérivée est infinie au bord
 * (√x en 0) ; valeur exacte reconnue (multiple de π compris : « 8π/3 ≈ 8,38 »), sinon « ≈ » à 0,01.
 */
import { formaterDecimal } from './calculatrice'
import { aimanter, racines } from './traceur'
import type { Fonction } from './traceur'
import type { Courbe, ElementAnnotation, PageBlanche } from './annotations'
import { COULEUR_AIRE, fonctionCourbe, reconnaitre, valeursCourbe } from './traceurEnrichi'
import type { Aire } from './traceurEnrichi'
import { BORD_AXE, bordsEquation, courbesBords, equationsBords, fenetreDe, latexBorne, resoudreAire, texteDeLatex, traitAire } from './aireCourbes'
import { repereVue } from './vue'
import { rotationDe } from './vueRevolution'
import type { Rotation } from './vueRevolution'

// ---------- nombres ----------

const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b))
const approx = (v: number) => {
  const w = Math.round(v * 100) / 100
  return formaterDecimal(w === 0 ? 0 : w).latex
}

/** « = 8\pi \approx 25{,}13 », « = \frac{8\pi}{3} \approx 8{,}38 », « = \frac{9}{2} = 4{,}5 », « \approx 3{,}21 ». */
export function latexValeurVolume(v: number, tol = 1e-9): string {
  if (!Number.isFinite(v)) return '\\approx ?'
  const a = Math.abs(v)
  if (a < 1e-12) return '= 0'
  const t = a / Math.PI
  for (let q = 1; q <= 60; q++) {
    const p = Math.round(t * q)
    if (p > 0 && pgcd(p, q) === 1 && Math.abs(t - p / q) < tol * Math.max(1, t)) {
      const n = p === 1 ? '' : String(p)
      return `= ${q === 1 ? `${n}\\pi` : `\\frac{${n}\\pi}{${q}}`} \\approx ${approx(a)}`
    }
  }
  const r = reconnaitre(a, tol)
  if (r !== null) return r.includes('\\') ? `= ${r} \\approx ${approx(a)}` : `= ${r}`
  return `\\approx ${approx(a)}`
}

/** « = 2 », « = \sqrt{2} \approx 1{,}41 », « \approx 1{,}23 » (valeurs de la tranche). */
export function egal(v: number): string {
  const r = reconnaitre(v, 1e-9)
  if (r === null) return `\\approx ${approx(v)}`
  return r.includes('\\') ? `= ${r} \\approx ${approx(v)}` : `= ${r}`
}

// ---------- intégration (tanh-sinh) ----------

const NOEUDS: [number, number][] = (() => {
  const h = 1 / 32
  const res: [number, number][] = []
  for (let i = -120; i <= 120; i++) {
    const t = i * h
    const u = (Math.PI / 2) * Math.sinh(t)
    const x = Math.tanh(u)
    const c = Math.cosh(u)
    const w = (h * (Math.PI / 2) * Math.cosh(t)) / (c * c)
    if (1 - Math.abs(x) <= 0 || w < 1e-300) continue
    res.push([x, w])
  }
  return res
})()

/** ∫ₚ^q g(x) dx (tanh-sinh) ; NaN si g n'est pas définie partout (ou infinie). */
export function integrer(g: Fonction, p: number, q: number): number {
  if (p === q) return 0
  const c = (p + q) / 2
  const r = (q - p) / 2
  let s = 0
  for (const [x, w] of NOEUDS) {
    const y = g(c + r * x)
    if (!Number.isFinite(y)) return NaN
    s += w * y
  }
  // Contrôle : la fonction doit aussi être définie sur une grille régulière (un trou étroit échapperait aux nœuds).
  for (let i = 1; i < 64; i++) if (!Number.isFinite(g(p + ((q - p) * i) / 64))) return NaN
  return s * r
}

function simpsonN(g: Fonction, p: number, q: number, n = 4000): number {
  if (p === q) return 0
  const h = (q - p) / n
  let s = 0
  for (let i = 0; i <= n; i++) {
    const y = g(p + i * h)
    if (!Number.isFinite(y)) return NaN
    s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * y
  }
  return (s * h) / 3
}

/** Points où h change de signe strictement entre u et v (h ≡ 0 : aucun), valeurs exactes « aimantées ». */
function coupures(h: Fonction, u: number, v: number): number[] {
  let nul = true
  for (let i = 0; i <= 8 && nul; i++) {
    const y = h(u + ((v - u) * i) / 8)
    if (Number.isFinite(y) && Math.abs(y) > 1e-12) nul = false
  }
  if (nul) return []
  const tol = 1e-9 * Math.max(1, v - u)
  return racines(h, u, v, 1200)
    .map((x) => {
      const hx = Math.abs(h(x))
      return aimanter(x, (c) => Math.abs(h(c)) <= hx + 1e-12)
    })
    .filter((x) => x > u + tol && x < v - tol)
}

// ---------- région ----------

/** Bande [u ; v] de la région, bordée par deux fonctions (ids : une courbe, ou `BORD_AXE`). */
export interface Bande {
  u: number
  v: number
  a: string
  b: string
}

export interface Region {
  bandes: Bande[]
  fonctions: Map<string, Fonction>
  noms: Record<string, string>
  u: number
  v: number
}

const kDe = (r: Rotation) => (r.axe === 'k' ? (r.k ?? 0) : 0)

// ---------- morceaux du volume ----------

export type Methode = 'disques' | 'rondelles' | 'cylindres'

export interface MorceauVolume {
  u: number
  v: number
  /** Axe horizontal : bord qui donne le rayon extérieur, et le rayon intérieur (null : disque plein). */
  ext?: string
  int?: string | null
  /** Signe de (bord − k) sur le morceau (rayon écrit positif : « f(x) − 2 » ou « 2 − f(x) »). */
  sExt?: number
  sInt?: number
  /** Axe des y : bord du haut et du bas ; région à gauche de l'axe (rayon −x). */
  haut?: string
  bas?: string
  gauche?: boolean
  /** La région traverse l'axe de rotation sur ce morceau (les deux parties se superposent). */
  traverse: boolean
  valeur: number
}

export type ResultatVolume =
  | {
      ok: true
      methode: Methode
      morceaux: MorceauVolume[]
      total: number
      latexTotal: string
      /** Écriture : une intégrale par morceau (vide quand il n'y en a pas de simple : région qui traverse l'axe des y). */
      integrales: string[]
      /** Région qui traverse l'axe : de x = … à x = … (null sinon). */
      traverse: [number, number] | null
      /** Points où le rayon extérieur (ou la courbe du dessus) change de courbe. */
      croisements: number[]
      /** Messages en clair (vouvoiement : panneau du professeur). */
      messages: string[]
    }
  | { ok: false; erreur: string }

const ERREUR_DOMAINE = 'Une des courbes n’est pas définie partout sur la région (ou le volume est infini) : volume non calculé.'

export const nomAxe = (r: Rotation) => (r.axe === 'x' ? 'l’axe des x' : r.axe === 'y' ? 'l’axe des y' : `la droite y = ${texteDeLatex(latexBorne(kDe(r)))}`)
/** Axe en LaTeX neutre (écran de la classe) : « \text{axe des } x », « y = 2 ». */
export const latexAxe = (r: Rotation) => (r.axe === 'x' ? '\\text{l’axe des } x' : r.axe === 'y' ? '\\text{l’axe des } y' : `\\text{la droite } y = ${latexBorne(kDe(r))}`)

function volumeHorizontal(R: Region, rot: Rotation): ResultatVolume {
  const k = kDe(rot)
  const morceaux: MorceauVolume[] = []
  for (const b of R.bandes) {
    const A = R.fonctions.get(b.a)
    const B = R.fonctions.get(b.b)
    if (!A || !B) return { ok: false, erreur: 'Une des courbes de l’aire a été retirée : volume non calculé.' }
    const dA: Fonction = (x) => A(x) - k
    const dB: Fonction = (x) => B(x) - k
    const cuts = [...coupures((x) => A(x) - B(x), b.u, b.v), ...coupures(dA, b.u, b.v), ...coupures(dB, b.u, b.v), ...coupures((x) => dA(x) + dB(x), b.u, b.v)].sort((p, q) => p - q)
    const bornes = [b.u]
    for (const x of cuts) if (x - bornes[bornes.length - 1] > 1e-9 * Math.max(1, b.v - b.u)) bornes.push(x)
    if (b.v - bornes[bornes.length - 1] > 1e-12) bornes.push(b.v)
    for (let i = 0; i + 1 < bornes.length; i++) {
      const [p, q] = [bornes[i], bornes[i + 1]]
      const m = (p + q) / 2
      const [a, c] = [dA(m), dB(m)]
      if (!Number.isFinite(a) || !Number.isFinite(c)) return { ok: false, erreur: ERREUR_DOMAINE }
      const eps = 1e-12 * Math.max(1, Math.abs(a), Math.abs(c))
      const traverse = (a > eps && c < -eps) || (a < -eps && c > eps)
      const [ext, int] = Math.abs(a) >= Math.abs(c) ? [b.a, b.b] : [b.b, b.a]
      const intId = traverse || (int === BORD_AXE && k === 0) ? null : int
      const E = R.fonctions.get(ext)!
      const I = intId ? R.fonctions.get(intId)! : null
      const valeur = Math.PI * integrer((x) => (E(x) - k) ** 2 - (I ? (I(x) - k) ** 2 : 0), p, q)
      if (!Number.isFinite(valeur)) return { ok: false, erreur: ERREUR_DOMAINE }
      const sExt = E(m) - k >= 0 ? 1 : -1
      const sInt = I ? (I(m) - k >= 0 ? 1 : -1) : 1
      const d = morceaux[morceaux.length - 1]
      if (d && d.ext === ext && d.int === intId && d.traverse === traverse && d.sExt === sExt && d.sInt === sInt && Math.abs(d.v - p) < 1e-9 * Math.max(1, Math.abs(p))) {
        d.v = q
        d.valeur += valeur
      } else morceaux.push({ u: p, v: q, ext, int: intId, sExt, sInt, traverse, valeur })
    }
  }
  return terminer(morceaux, morceaux.every((m) => m.int === null) ? 'disques' : 'rondelles', R, rot)
}

function volumeCylindres(R: Region): ResultatVolume {
  const eps = 1e-9 * Math.max(1, Math.abs(R.u), Math.abs(R.v))
  if (R.u < -eps && R.v > eps) return volumeCylindresTraverse(R)
  const gauche = R.v <= eps
  const morceaux: MorceauVolume[] = []
  for (const b of R.bandes) {
    const A = R.fonctions.get(b.a)
    const B = R.fonctions.get(b.b)
    if (!A || !B) return { ok: false, erreur: 'Une des courbes de l’aire a été retirée : volume non calculé.' }
    const bornes = [b.u, ...coupures((x) => A(x) - B(x), b.u, b.v), b.v]
    for (let i = 0; i + 1 < bornes.length; i++) {
      const [p, q] = [bornes[i], bornes[i + 1]]
      if (q - p < 1e-12) continue
      const m = (p + q) / 2
      const dh = A(m) - B(m)
      if (!Number.isFinite(dh)) return { ok: false, erreur: ERREUR_DOMAINE }
      const [haut, bas] = dh >= 0 ? [b.a, b.b] : [b.b, b.a]
      const H = R.fonctions.get(haut)!
      const L = R.fonctions.get(bas)!
      const valeur = 2 * Math.PI * integrer((x) => Math.abs(x) * (H(x) - L(x)), p, q)
      if (!Number.isFinite(valeur)) return { ok: false, erreur: ERREUR_DOMAINE }
      const d = morceaux[morceaux.length - 1]
      if (d && d.haut === haut && d.bas === bas && Math.abs(d.v - p) < 1e-9 * Math.max(1, Math.abs(p))) {
        d.v = q
        d.valeur += valeur
      } else morceaux.push({ u: p, v: q, haut, bas, gauche, traverse: false, valeur })
    }
  }
  return terminer(morceaux, 'cylindres', R, { axe: 'y' })
}

/** Segment vertical [lo ; hi] de la région en x (null hors de la région). */
export function segmentEn(R: Region, x: number): [number, number] | null {
  const tol = 1e-9 * Math.max(1, R.v - R.u)
  const b = R.bandes.find((d) => x >= d.u - tol && x <= d.v + tol)
  if (!b) return null
  const [ya, yb] = [R.fonctions.get(b.a)?.(x), R.fonctions.get(b.b)?.(x)]
  if (typeof ya !== 'number' || typeof yb !== 'number' || !Number.isFinite(ya) || !Number.isFinite(yb)) return null
  return [Math.min(ya, yb), Math.max(ya, yb)]
}

/** Hauteur, à la distance ρ de l'axe des y, de la réunion des segments de la région en x = ρ et en x = −ρ. */
export function hauteurReunie(R: Region, rho: number): number {
  const s1 = rho <= R.v ? segmentEn(R, rho) : null
  const s2 = -rho >= R.u ? segmentEn(R, -rho) : null
  if (!s1 && !s2) return 0
  if (!s1 || !s2) {
    const s = (s1 ?? s2)!
    return s[1] - s[0]
  }
  return s1[1] - s1[0] + (s2[1] - s2[0]) - Math.max(0, Math.min(s1[1], s2[1]) - Math.max(s1[0], s2[0]))
}

function volumeCylindresTraverse(R: Region): ResultatVolume {
  const rm = Math.max(-R.u, R.v)
  const m = Math.min(-R.u, R.v)
  const g: Fonction = (rho) => 2 * Math.PI * rho * hauteurReunie(R, rho)
  const valeur = simpsonN(g, 0, m) + simpsonN(g, m, rm)
  if (!Number.isFinite(valeur)) return { ok: false, erreur: ERREUR_DOMAINE }
  return terminer([{ u: 0, v: rm, traverse: true, valeur }], 'cylindres', R, { axe: 'y' }, [R.u, R.v])
}

function terminer(morceaux: MorceauVolume[], methode: Methode, R: Region, rot: Rotation, traverseY?: [number, number]): ResultatVolume {
  const total = morceaux.reduce((t, m) => t + m.valeur, 0)
  if (!Number.isFinite(total)) return { ok: false, erreur: 'Volume infini ou trop grand : choisissez d’autres bornes.' }
  const messages: string[] = []
  const tr = morceaux.filter((m) => m.traverse)
  const traverse: [number, number] | null = traverseY ?? (tr.length ? [Math.min(...tr.map((m) => m.u)), Math.max(...tr.map((m) => m.v))] : null)
  const x = (v: number) => texteDeLatex(latexBorne(v))
  if (traverseY)
    messages.push(
      `La région traverse l’axe des y (elle va de x = ${x(traverseY[0])} à x = ${x(traverseY[1])}) : en tournant, la partie de gauche et celle de droite se superposent. Le volume affiché est celui du solide réel (chaque point compté une fois : à chaque distance de l’axe, les deux côtés réunis), pas la somme des deux volumes. Il ne s’écrit pas en une intégrale simple : prenez des bornes d’un seul côté de l’axe pour l’écrire.`,
    )
  else if (traverse)
    messages.push(
      `La région traverse l’axe de rotation (${nomAxe(rot)}) de x = ${x(traverse[0])} à x = ${x(traverse[1])} : en tournant, la partie au-dessus et la partie en dessous se superposent. Le volume affiché est celui du solide réel : à chaque x, seule la partie la plus éloignée de l’axe compte (disque plein de ce rayon), jamais la somme des deux.`,
    )
  const croisements: number[] = []
  for (let i = 1; i < morceaux.length; i++) {
    const [p, q] = [morceaux[i - 1], morceaux[i]]
    if (methode === 'cylindres' ? p.haut !== q.haut || p.bas !== q.bas : p.ext !== q.ext || p.int !== q.int) croisements.push(q.u)
  }
  if (croisements.length) {
    const ou = croisements.map((c) => `x = ${x(c)}`).join(', ')
    messages.push(
      methode === 'cylindres'
        ? `En ${ou}, la courbe du dessus change : la hauteur s’écrit autrement de part et d’autre. Le calcul est découpé en morceaux (hauteur toujours positive).`
        : `En ${ou}, le rayon extérieur et le rayon intérieur changent de courbe (les courbes se croisent, ou l’axe passe entre elles). Le calcul est découpé en morceaux.`,
    )
  }
  if (methode === 'cylindres' && morceaux.some((m) => m.gauche)) messages.push('La région est à gauche de l’axe des y : le rayon d’un cylindre vaut |x| = −x.')
  const integrales = traverseY ? [] : morceaux.map((m) => latexMorceau(m, R.noms, rot))
  return { ok: true, methode, morceaux, total, latexTotal: latexValeurVolume(total, traverseY ? 1e-6 : 1e-9), integrales, traverse, croisements, messages }
}

/** Volume du solide engendré par la rotation de la région autour de l'axe. */
export function calculerVolume(R: Region, rot: Rotation): ResultatVolume {
  if (!(R.v > R.u)) return { ok: false, erreur: 'Bornes égales : pas de région à faire tourner.' }
  return rot.axe === 'y' ? volumeCylindres(R) : volumeHorizontal(R, rot)
}

/** Piège central du cours : π∫(f − g)² dx (FAUX pour des rondelles) — sert aux vérifications et au rappel du panneau. */
export function volumeDifferenceAuCarre(R: Region, rot: Rotation): number {
  const k = kDe(rot)
  let s = 0
  for (const b of R.bandes) {
    const A = R.fonctions.get(b.a)!
    const B = R.fonctions.get(b.b)!
    s += Math.PI * integrer((x) => (Math.abs(A(x) - k) - Math.abs(B(x) - k)) ** 2, b.u, b.v)
  }
  return s
}

// ---------- écritures ----------

const nomF = (id: string, noms: Record<string, string>) => `${noms[id] ?? '?'}(x)`

/** Rayon écrit POSITIF : « f(x) », « −f(x) », « f(x) − 2 », « 2 − f(x) » ; bord = axe des x : le nombre |k|. */
export function latexRayon(id: string, s: number, noms: Record<string, string>, k: number): string {
  if (id === BORD_AXE) return latexBorne(Math.abs(k))
  const f = nomF(id, noms)
  if (k === 0) return s >= 0 ? f : `-${f}`
  return s >= 0 ? `${f} ${k > 0 ? '-' : '+'} ${latexBorne(Math.abs(k))}` : `${latexBorne(k)} - ${f}`
}

/** Carré du rayon, comme au cours : « [f(x)]^2 », « [f(x) − 2]^2 », « 2^2 ». */
function latexCarre(id: string, s: number, noms: Record<string, string>, k: number): string {
  if (id === BORD_AXE) return `${latexBorne(Math.abs(k))}^{2}`
  return `\\left[${k === 0 ? nomF(id, noms) : latexRayon(id, s, noms, k)}\\right]^{2}`
}

/** Hauteur d'un cylindre : « f(x) », « (−g(x)) », « (f(x) − g(x)) ». */
export function latexHauteur(haut: string, bas: string, noms: Record<string, string>, parentheses = true): string {
  if (bas === BORD_AXE) return nomF(haut, noms)
  if (haut === BORD_AXE) return parentheses ? `\\left(-${nomF(bas, noms)}\\right)` : `-${nomF(bas, noms)}`
  const t = `${nomF(haut, noms)} - ${nomF(bas, noms)}`
  return parentheses ? `\\left(${t}\\right)` : t
}

export function latexMorceau(m: MorceauVolume, noms: Record<string, string>, rot: Rotation): string {
  const bornes = `_{${latexBorne(m.u)}}^{${latexBorne(m.v)}}`
  if (rot.axe === 'y') return `2\\pi \\int${bornes} ${m.gauche ? '(-x)' : 'x'}\\,${latexHauteur(m.haut!, m.bas!, noms)}\\,\\mathrm{d}x`
  const k = kDe(rot)
  const E = latexCarre(m.ext!, m.sExt ?? 1, noms, k)
  if (!m.int) return `\\pi \\int${bornes} ${E}\\,\\mathrm{d}x`
  return `\\pi \\int${bornes} \\left(${E} - ${latexCarre(m.int, m.sInt ?? 1, noms, k)}\\right)\\mathrm{d}x`
}

export const NOMS_METHODES: Record<Methode, string> = { disques: 'méthode des disques', rondelles: 'méthode des rondelles', cylindres: 'méthode des cylindres' }

// ---------- tranche ----------

export type Tranche =
  | { sorte: 'disque' | 'rondelle'; x: number; yExt: number; yInt: number; R: number; r: number; lignes: string[] }
  | { sorte: 'cylindre'; x: number; lo: number; hi: number; rayon: number; hauteur: number; lignes: string[] }

/** Tranche en x (légende « rayon f(x) = … », « épaisseur dx ») ; null hors de la région. */
export function trancheEn(res: Extract<ResultatVolume, { ok: true }>, R: Region, rot: Rotation, t: number): Tranche | null {
  const tol = 1e-9 * Math.max(1, R.v - R.u)
  if (t < R.u - tol || t > R.v + tol) return null
  const xL = `x = ${latexBorne(t)}`
  const epaisseur = '\\text{épaisseur } \\mathrm{d}x'
  if (rot.axe === 'y') {
    const s = segmentEn(R, t)
    if (!s) return null
    if (res.traverse) {
      const h = hauteurReunie(R, Math.abs(t))
      return { sorte: 'cylindre', x: t, lo: s[0], hi: s[1], rayon: Math.abs(t), hauteur: h, lignes: [xL, `\\text{rayon } |x| ${egal(Math.abs(t))}`, `\\text{hauteur (deux côtés réunis) } ${egal(h)}`, epaisseur] }
    }
    const m = res.morceaux.find((d) => t >= d.u - tol && t <= d.v + tol) ?? res.morceaux[0]
    const h = s[1] - s[0]
    return {
      sorte: 'cylindre',
      x: t,
      lo: s[0],
      hi: s[1],
      rayon: Math.abs(t),
      hauteur: h,
      lignes: [xL, `\\text{rayon } ${m.gauche ? '-x' : 'x'} ${egal(Math.abs(t))}`, `\\text{hauteur } ${latexHauteur(m.haut!, m.bas!, R.noms, false)} ${egal(h)}`, epaisseur],
    }
  }
  const k = kDe(rot)
  // À la frontière de deux morceaux : celui de droite (la tranche « commence » en x).
  const m = res.morceaux.find((d) => t >= d.u - tol && t < d.v - tol) ?? res.morceaux.find((d) => t >= d.u - tol && t <= d.v + tol)
  if (!m) return null
  const E = R.fonctions.get(m.ext!)!
  const yExt = E(t)
  const I = m.int ? R.fonctions.get(m.int)! : null
  const yInt = I ? I(t) : k
  if (!Number.isFinite(yExt) || !Number.isFinite(yInt)) return null
  const Rv = Math.abs(yExt - k)
  const rv = I ? Math.abs(yInt - k) : 0
  const rayon = (id: string, s: number, v: number) => (id === BORD_AXE ? latexRayon(id, s, R.noms, k) : `${latexRayon(id, s, R.noms, k)} ${egal(v)}`)
  if (!m.int)
    return { sorte: 'disque', x: t, yExt, yInt, R: Rv, r: 0, lignes: [xL, `\\text{rayon } ${rayon(m.ext!, m.sExt ?? 1, Rv)}`, epaisseur] }
  return {
    sorte: 'rondelle',
    x: t,
    yExt,
    yInt,
    R: Rv,
    r: rv,
    lignes: [xL, `\\text{rayon extérieur } ${rayon(m.ext!, m.sExt ?? 1, Rv)}`, `\\text{rayon intérieur } ${rayon(m.int, m.sInt ?? 1, rv)}`, epaisseur],
  }
}

// ---------- une aire de la page, résolue en volume ----------

export type VolumeResolu =
  | {
      ok: true
      rotation: Rotation
      region: Region
      res: Extract<ResultatVolume, { ok: true }>
      couleur: string
      trait: string
      /** « V » (aire sous une courbe) ou « V_{1} » (aire A₁). */
      latexNom: string
      /** Texte des notes : « V₁ (rotation de A₁ autour de l'axe des x, méthode des rondelles) : π ∫ … = 18π ≈ 56,55 ». */
      texte: string
    }
  | { ok: false; rotation: Rotation | null; couleur: string; trait: string; erreur: string }

const indice = (n: number) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])

/** Région d'une aire de la page (courbes du moment, paramètres animés compris). */
export function regionDeAire(a: Aire, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): { ok: true; region: Region; rang: number | null; quoi: string } | { ok: false; erreur: string } {
  if (!a.mode) {
    const c = elements.find((e): e is Courbe => e.genre === 'courbe' && e.id === a.courbe)
    const f = c && fonctionCourbe(c, page, maintenant)
    if (!c || !f) return { ok: false, erreur: 'La courbe de cette aire a été retirée (ou n’est plus une fonction) : volume non calculé.' }
    const [u, v] = a.a <= a.b ? [a.a, a.b] : [a.b, a.a]
    if (!(v > u)) return { ok: false, erreur: 'Bornes égales : pas de région à faire tourner.' }
    return {
      ok: true,
      region: { bandes: [{ u, v, a: c.id, b: BORD_AXE }], fonctions: new Map<string, Fonction>([[c.id, f], [BORD_AXE, () => 0]]), noms: { [c.id]: c.nom, [BORD_AXE]: '0' }, u, v },
      rang: null,
      quoi: `l’aire sous ${c.nom}`,
    }
  }
  const r = resoudreAire(a, elements, page, maintenant)
  if (!r.ok) return { ok: false, erreur: r.erreur }
  if (!r.morceaux.length) return { ok: false, erreur: 'Bornes égales : pas de région à faire tourner.' }
  const fonctions = new Map<string, Fonction>([[BORD_AXE, () => 0]])
  for (const c of courbesBords(elements)) {
    const f = fonctionCourbe(c, page, maintenant)
    if (f) fonctions.set(c.id, f)
  }
  // Équations « y = 0 », « 2y = x + 1 » qui bordent une zone touchée (07/12/2026) ; les murs x = c n'ont pas de fonction.
  const fen = fenetreDe(repereVue(page))
  for (const e of equationsBords(elements)) {
    const f = bordsEquation(e, page, fen, maintenant).f
    if (f) fonctions.set(e.id, f)
  }
  const bandes = r.morceaux.map((m) => ({ u: m.u, v: m.v, a: m.haut, b: m.bas }))
  return { ok: true, region: { bandes, fonctions, noms: r.noms, u: bandes[0].u, v: bandes[bandes.length - 1].v }, rang: r.rang, quoi: `A${indice(r.rang)}` }
}

const memoire = new Map<string, VolumeResolu>()

/** Volume de révolution d'une aire de la page (null : l'aire n'a pas de rotation) ; mémoire de 30 résultats. */
export function resoudreVolume(a: Aire, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): VolumeResolu | null {
  const rotation = rotationDe(a)
  if (!rotation) return null
  const r = repereVue(page)
  const courbes = [...courbesBords(elements), ...equationsBords(elements)]
  const cle = JSON.stringify([a, page.angle, a.mode === 'zone' ? [r.ex, r.ey, r.cx, r.cy] : 0, courbes.map((c) => [c.id, c.nom, c.saisie, valeursCourbe(c, maintenant)])])
  const deja = memoire.get(cle)
  if (deja) return deja
  const res = calculerResolu(a, rotation, elements, page, maintenant)
  if (memoire.size > 30) memoire.delete(memoire.keys().next().value as string)
  memoire.set(cle, res)
  return res
}

function calculerResolu(a: Aire, rotation: Rotation, elements: ElementAnnotation[], page: PageBlanche, maintenant: number): VolumeResolu {
  const couleur = typeof a.couleur === 'string' ? a.couleur : COULEUR_AIRE
  const base = { rotation, couleur, trait: traitAire(couleur) }
  const reg = regionDeAire(a, elements, page, maintenant)
  if (!reg.ok) return { ...base, ok: false, erreur: reg.erreur }
  const res = calculerVolume(reg.region, rotation)
  if (!res.ok) return { ...base, ok: false, erreur: res.erreur }
  const latexNom = reg.rang === null ? 'V' : `V_{${reg.rang}}`
  const nomTexte = reg.rang === null ? 'V' : `V${indice(reg.rang)}`
  const ecrit = res.integrales.length ? `${res.integrales.map(texteIntegrale).join(' + ')} ` : ''
  return { ...base, ok: true, region: reg.region, res, latexNom, texte: `${nomTexte} (rotation de ${reg.quoi} autour de ${nomAxe(rotation)}, ${NOMS_METHODES[res.methode]}${res.traverse ? ', la région traverse l’axe : solide réel' : ''}) : ${ecrit}${texteDeLatex(res.latexTotal)}` }
}

/** Intégrale en texte (notes, PDF) : « π ∫ de 0 à 3 ([f(x)]² − [g(x)]²) dx ». */
export function texteIntegrale(t: string): string {
  return texteDeLatex(
    t
      .replace(/\\int_\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\^\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, (_m, p: string, q: string) => `∫ de ${p} à ${q}`)
      .replace(/\^\{2\}/g, '²')
      .replace(/\\,/g, ' ')
      .replace(/\\mathrm\{d\}x/g, ' dx')
      .replace(/\\left|\\right/g, ''),
  )
    .replace(/\s+/g, ' ')
    .trim()
}

/** Étiquette du volume (boîte de la scène) : « V = 8π ≈ 25,13 » ; avec l'intégrale : une ligne par morceau. */
export function lignesVolume(v: Extract<VolumeResolu, { ok: true }>, integrale: boolean): string[] {
  const { res, latexNom } = v
  if (!integrale || !res.integrales.length) return [`${latexNom} ${res.latexTotal}`]
  if (res.integrales.length === 1) return [`${latexNom} = ${res.integrales[0]}`, res.latexTotal]
  return [`${latexNom} = ${res.integrales[0]}`, ...res.integrales.slice(1).map((t) => `+ ${t}`), res.latexTotal]
}

// ---------- géométrie du solide (maillage, vue) ----------

export type V3 = [number, number, number]

/** Point (x ; y) du plan tourné de l'angle t (radians) autour de l'axe ; t = 0 : le plan du repère (z = 0). */
export function tournerPoint(rot: Rotation, [x, y]: [number, number], t: number): V3 {
  if (rot.axe === 'y') return [x * Math.cos(t), y, x * Math.sin(t)]
  const k = kDe(rot)
  return [x, k + (y - k) * Math.cos(t), (y - k) * Math.sin(t)]
}

/** Contour fermé de la région (repère) : bord du haut de gauche à droite, bord droit, bas de droite à gauche, bord gauche. */
export function contourRegion(R: Region, n = 44): [number, number][] {
  const L = R.v - R.u
  const haut: [number, number][] = []
  const bas: [number, number][] = []
  for (const b of R.bandes) {
    const k = Math.max(4, Math.ceil((n * (b.v - b.u)) / L))
    for (let i = 0; i <= k; i++) {
      if (i === 0 && haut.length) continue
      const x = b.u + ((b.v - b.u) * i) / k
      const s = segmentEn({ ...R, bandes: [b] }, x)
      if (!s) continue
      haut.push([x, s[1]])
      bas.push([x, s[0]])
    }
  }
  if (haut.length < 2) return []
  const cote = (p: [number, number], q: [number, number]) => {
    const r: [number, number][] = []
    for (let i = 1; i < 6; i++) r.push([p[0] + ((q[0] - p[0]) * i) / 6, p[1] + ((q[1] - p[1]) * i) / 6])
    return r
  }
  const d = haut.length - 1
  return [...haut, ...cote(haut[d], bas[d]), ...bas.slice().reverse(), ...cote(bas[0], haut[0])]
}

export interface Boite {
  min: V3
  max: V3
}

/** Boîte du solide COMPLET (360°) et de l'axe dessiné : le cadrage ne bouge pas pendant l'animation. */
export function boiteSolide(contour: [number, number][], rot: Rotation): Boite {
  const min: V3 = [Infinity, Infinity, Infinity]
  const max: V3 = [-Infinity, -Infinity, -Infinity]
  const k = kDe(rot)
  for (const [x, y] of contour) {
    const r = rot.axe === 'y' ? Math.abs(x) : Math.abs(y - k)
    const pts: V3[] = rot.axe === 'y' ? [[-r, y, -r], [r, y, r]] : [[x, k - r, -r], [x, k + r, r]]
    for (const p of pts)
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], p[i])
        max[i] = Math.max(max[i], p[i])
      }
  }
  return { min, max }
}

export interface Cadre {
  x: number
  y: number
  w: number
  h: number
}

export interface Camera {
  ct: number
  st: number
  cp: number
  sp: number
  s: number
  cx: number
  cy: number
  centre: V3
}

export function camera(b: Boite, vue: { theta: number; phi: number; zoom: number }, cadre: Cadre): Camera {
  const centre: V3 = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2]
  const rayon = Math.max(1e-9, Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]) / 2)
  const rad = Math.PI / 180
  return {
    ct: Math.cos(vue.theta * rad),
    st: Math.sin(vue.theta * rad),
    cp: Math.cos(vue.phi * rad),
    sp: Math.sin(vue.phi * rad),
    s: (vue.zoom * Math.min(cadre.w, cadre.h) * 0.5) / rayon,
    cx: cadre.x + cadre.w / 2,
    cy: cadre.y + cadre.h / 2,
    centre,
  }
}

/** Point de l'espace → écran (px de la diapo) et profondeur (plus grand = plus proche de l'observateur). */
export function projeter(c: Camera, p: V3): V3 {
  const q0 = p[0] - c.centre[0]
  const q1 = p[1] - c.centre[1]
  const q2 = p[2] - c.centre[2]
  const x1 = q0 * c.ct + q2 * c.st
  const z1 = -q0 * c.st + q2 * c.ct
  const y2 = q1 * c.cp - z1 * c.sp
  const z2 = q1 * c.sp + z1 * c.cp
  return [c.cx + c.s * x1, c.cy - c.s * y2, z2]
}

/** Nombre de pas angulaires du maillage pour un angle balayé (degrés) : 48 pour un tour complet. */
export const pasAngulaires = (angle: number) => Math.max(2, Math.ceil((48 * Math.max(0, Math.min(360, angle))) / 360))

/** Orientation après un glisser (px) : comme le traceur 3D (0,4° par px), φ borné. */
export function tournerVue(theta: number, phi: number, dx: number, dy: number): [number, number] {
  return [((((theta + dx * 0.4) % 360) + 540) % 360) - 180, Math.max(-89, Math.min(89, phi + dy * 0.4))]
}
