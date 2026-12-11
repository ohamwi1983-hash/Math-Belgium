/**
 * Traceur 2D de l'écran blanc « repère », lot 2 du 11/12/2026 (statistique et probabilités ; propositions 9 et 10 retenues par le
 * professeur), PUR (aucun React, aucun canvas) :
 * - NUAGE DE POINTS + DROITE D'AJUSTEMENT (5e, statistique à deux variables) : série (x ; y) tapée ou collée d'un tableur,
 *   point moyen G(x̄ ; ȳ), droite des moindres carrés y = ax + b, droite de Mayer (G₁G₂), coefficient de corrélation r et son
 *   intensité (tableau du cours), valeur estimée (x donné → y lu sur la droite) — notations et arrondis du chapitre
 *   « Statistique à deux variables » (5e 6h) ;
 * - LOI NORMALE 𝒩(μ ; σ) (σ = ÉCART-TYPE, comme le cours de 6e) : cloche, P(a ≤ X ≤ b), P(X ≤ b), P(X ≥ a) coloriée, repères
 *   μ ± kσ ; LOI BINOMIALE 𝓑(n ; p) : histogramme (barre de k sur [k − 0,5 ; k + 0,5]), P(X = k), P(a ≤ X ≤ b)…, normale
 *   superposée 𝒩(np ; √(np(1 − p))) et approximation avec correction de continuité (conditions du cours : n > 30, 0,3 < p < 0,7).
 * Les paramètres μ, σ, n, p sont des `Parametre` (curseurs animables du traceur enrichi : même ▶ / ⏸, même calcul dans chaque
 * fenêtre d'après `debut`). Lecture tolérante : un champ abîmé donne « rien à dessiner », jamais une erreur.
 */
import { formaterDecimal } from './calculatrice'
import { lireK } from './analyse'
import { estAnimee, valeursCourbe } from './traceurEnrichi'
import type { Parametre } from './traceurEnrichi'
import type { ElementAnnotation, VueRepere } from './annotations'

const fini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const genreDe = (e: unknown) => (e && typeof e === 'object' ? (e as { genre?: unknown }).genre : undefined)

// =====================================================================================================================
// 0. Nombres : exacts quand ils sont simples, sinon arrondis comme le cours
// =====================================================================================================================

/** Décimales d'un arrondi « selon la taille » (conventions du chapitre) : |v| ≥ 1 → 0,01 (b ≈ 77,88 ; 2,79) ; 0,1 ≤ |v| < 1 →
 * 0,001 (a ≈ 0,212) ; plus petit → trois chiffres significatifs (a ≈ 0,0267). */
export function decimalesArrondi(v: number): number {
  const a = Math.abs(v)
  if (a >= 1 || a === 0) return 2
  if (a >= 0.1) return 3
  return Math.min(8, 2 - Math.floor(Math.log10(a)))
}

/** Valeur « simple » : au plus quatre décimales (0,6 ; 2,2 ; 37,625 ; 79,3625), à l'erreur d'arrondi des calculs près. */
export function estSimple(v: number, decimales = 4): boolean {
  if (!fini(v)) return false
  const q = v * 10 ** decimales
  return Math.abs(q - Math.round(q)) <= 1e-9 * Math.max(1, Math.abs(q))
}

const arrondi = (v: number, d: number) => {
  const q = 10 ** d
  const w = Math.round(v * q) / q
  return w === 0 ? 0 : w
}

/** Écriture décimale du cours : virgule, partie entière groupée par trois (« 6\\,668 »), décimales NON groupées (« 0{,}0267 »,
 * « 0{,}211875 »), vrai signe moins dans le texte. */
export function decimal(v: number): { latex: string; texte: string } {
  if (!fini(v)) return { latex: '?', texte: '?' }
  const w = Number(v.toPrecision(12))
  const abs = Math.abs(w)
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-7)) {
    const f = formaterDecimal(w)
    return { latex: f.latex, texte: f.texte }
  }
  const s = abs.toFixed(Math.min(12, Math.max(0, 11 - Math.floor(Math.log10(abs || 1)))))
  let [ent, dec = ''] = s.split('.')
  dec = dec.replace(/0+$/, '')
  const grouper = (t: string, sep: string) => (t.length > 3 ? t.replace(/\B(?=(\d{3})+$)/g, sep) : t)
  const neg = w < 0
  return { latex: `${neg ? '-' : ''}${grouper(ent, '\\,')}${dec ? `{,}${dec}` : ''}`, texte: `${neg ? '−' : ''}${grouper(ent, ' ')}${dec ? `,${dec}` : ''}` }
}

export interface NombreStat {
  /** Valeur montrée (exacte, ou arrondie). */
  v: number
  latex: string
  texte: string
  exact: boolean
}

/** « 0{,}6 » (exact) ou « 0{,}212 » (arrondi, `exact: false` : le signe « ≈ » est posé par l'appelant). */
export function nombreStat(v: number): NombreStat {
  const exact = estSimple(v)
  const w = exact ? arrondi(v, 4) : arrondi(v, decimalesArrondi(v))
  const f = decimal(w)
  return { v: w, latex: f.latex, texte: f.texte, exact }
}

/** Un nombre seul : « = 0{,}6 » ou « \approx 0{,}212 ». */
export const egalLatex = (n: NombreStat) => `${n.exact ? '=' : '\\approx'} ${n.latex}`
const egalTexte = (n: NombreStat) => `${n.exact ? '=' : '≈'} ${n.texte}`

/** Équation y = ax + b : « y = 0{,}6x + 2{,}2 », « y \approx 0{,}212x + 77{,}88 » (a et b calculés SANS arrondi : seul
 * l'affichage arrondit, comme le cours le demande). */
export function equationDroite(a: number, b: number): { latex: string; texte: string; exact: boolean } {
  const na = nombreStat(a)
  const nb = nombreStat(b)
  const exact = na.exact && nb.exact
  const termeX = (latex: boolean) => {
    if (na.v === 0) return ''
    if (na.v === 1) return 'x'
    if (na.v === -1) return latex ? '-x' : '−x'
    return `${latex ? na.latex : na.texte}x`
  }
  const corps = (latex: boolean) => {
    const tx = termeX(latex)
    const bAbs = latex ? decimal(Math.abs(nb.v)).latex : decimal(Math.abs(nb.v)).texte
    if (!tx) return latex ? nb.latex : nb.texte
    if (nb.v === 0) return tx
    return `${tx} ${nb.v < 0 ? (latex ? '-' : '−') : '+'} ${bAbs}`
  }
  return { latex: `y ${exact ? '=' : '\\approx'} ${corps(true)}`, texte: `y ${exact ? '=' : '≈'} ${corps(false)}`, exact }
}

/** Probabilité : exacte si elle a au plus quatre décimales (0,5 ; 0,25), sinon ≈ à quatre décimales (0,6827) ; une très petite
 * valeur garde deux chiffres significatifs (≈ 3,2 · 10⁻⁵) plutôt qu'un « 0,0000 » trompeur. */
export function nombreProba(p: number): NombreStat {
  if (!fini(p)) return { v: NaN, latex: '?', texte: '?', exact: false }
  const v = borne(p, 0, 1)
  if (estSimple(v)) {
    const w = arrondi(v, 4)
    const f = decimal(w)
    return { v: w, latex: f.latex, texte: f.texte, exact: true }
  }
  if (v < 0.00005) {
    const [m, e] = v.toExponential(1).split('e')
    const mant = m.replace('.', ',')
    return { v, latex: `${mant.replace(',', '{,}')} \\cdot 10^{${Number(e)}}`, texte: `${mant} × 10^${Number(e)}`.replace('-', '−'), exact: false }
  }
  if (v > 0.99995) return { v, latex: '1', texte: '1', exact: false }
  // « 0{,}6827 », « 0{,}9500 » : quatre décimales toujours écrites (comme la table de Φ).
  const w = arrondi(v, 4)
  return { v: w, latex: w.toFixed(4).replace('.', '{,}'), texte: w.toFixed(4).replace('.', ','), exact: false }
}

/** « 2,5 », « −1 » (texte des notes, des champs). */
export const texteNb = (v: number, d = 6) => decimal(arrondi(v, d)).texte
const latexNb = (v: number, d = 6) => decimal(arrondi(v, d)).latex

// =====================================================================================================================
// 1. Série (x ; y) : saisie libre, collage depuis un tableur
// =====================================================================================================================

export type Couple = [number, number]

/** Nombre d'une cellule : « 1,5 », « −2 », « 6 668 », « 1.5 », « 3e2 » ; à défaut, une expression de la calculatrice (« 1/3 »,
 * « √2 »). null si illisible. */
export function lireNombreCellule(s: string): number | null {
  if (typeof s !== 'string') return null
  const brut = s.replace(/[−–—]/g, '-').trim()
  if (!brut) return null
  const t = brut.replace(/[\s  ]/g, '').replace(',', '.')
  if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?%?$/i.test(t)) {
    const v = Number(t.replace('%', ''))
    return Number.isFinite(v) ? v : null
  }
  // Un mot (« Puissance », « x ») n'est pas un nombre : la calculatrice y verrait une lettre à 0.
  if (/\p{L}/u.test(brut.replace(/sqrt|racine|pi|π|ln|log|exp|sin|cos|tan/gi, ''))) return null
  // Une seule virgule décimale : « 1,2,3 » ou « 1,5;2 » ne sont pas UN nombre (la calculatrice en lirait un morceau).
  const expr = brut.replace(/(\d),(\d)/, '$1.$2')
  if (/[,;]/.test(expr)) return null
  return lireK(expr)
}

/** Cellules d'une ligne collée : tabulations (tableur), points-virgules, « , » suivie d'une espace, espaces ; sans aucun de ces
 * séparateurs, une virgule seule sépare deux entiers (« 1,5 » = (1 ; 5) : une série a deux colonnes) et trois virgules deux
 * décimaux à la belge (« 1,5,2,3 » = (1,5 ; 2,3)). */
export function cellulesLigne(ligne: string): string[] {
  const l = ligne.trim()
  let c: string[]
  if (l.includes('\t')) c = l.split('\t')
  else if (l.includes(';')) c = l.split(';')
  else if (/,\s/.test(l)) c = l.split(/\s*,\s*/)
  else if (/\s/.test(l)) c = l.split(/\s+/)
  else if (l.includes(',')) {
    const morceaux = l.split(',')
    if (l.includes('.')) c = morceaux
    else if (morceaux.length === 2) c = morceaux
    else if (morceaux.length === 4) c = [`${morceaux[0]},${morceaux[1]}`, `${morceaux[2]},${morceaux[3]}`]
    else c = [l]
  } else c = [l]
  return c.map((x) => x.trim()).filter((x) => x !== '')
}

export interface SerieLue {
  points: Couple[]
  /** Lignes (numérotées à partir de 1) écartées : ni en-tête, ni deux nombres. */
  ignorees: number[]
  /** Tableau « en lignes » (une ligne des x, une ligne des y) reconnu. */
  enLignes: boolean
  /** Une ligne d'en-tête (« x ; y », « Puissance ; Consommation ») sautée. */
  entete: boolean
}

/**
 * Série tapée ou collée (tableur, texte du cours) : une ligne par couple (« 1 ; 8 », « 1⇥8 », « 1,5 2,3 »), ou les couples du cours
 * « (1 ; 8), (2 ; 9) », ou un tableau en lignes (« x ⇥ 1 ⇥ 2 ⇥ 3 » puis « y ⇥ 8 ⇥ 9 ⇥ 11 »). Une première ligne sans nombre
 * (en-tête) est sautée ; une étiquette en tête de ligne (« x », « yᵢ ») aussi. Jamais d'erreur : ce qui ne se lit pas est signalé.
 */
export function lireSerie(texte: string): SerieLue {
  const res: SerieLue = { points: [], ignorees: [], enLignes: false, entete: false }
  if (typeof texte !== 'string') return res
  const t = texte.replace(/[−–—]/g, '-')
  // Couples du cours : (1 ; 8), (2 ; 9)…
  if (/\(\s*[^()]*[;\t]\s*[^()]*\)/.test(t)) {
    for (const m of t.matchAll(/\(([^()]*)\)/g)) {
      const c = cellulesLigne(m[1]).map(lireNombreCellule)
      if (c.length === 2 && c[0] !== null && c[1] !== null) res.points.push([c[0], c[1]])
    }
    if (res.points.length) return res
  }
  const lignes = t.split(/\r\n|\n|\r/).map((l, i) => ({ l: l.trim(), n: i + 1 })).filter((x) => x.l !== '')
  const lues = lignes.map(({ l, n }) => {
    const cellules = cellulesLigne(l)
    const nombres = cellules.map(lireNombreCellule)
    // Étiquette en tête de ligne (« x », « Puissance (ch) ») suivie de nombres : retirée.
    const etiquette = nombres.length > 1 && nombres[0] === null && nombres.slice(1).every((v) => v !== null)
    return { n, nombres: etiquette ? nombres.slice(1) : nombres, sansNombre: nombres.every((v) => v === null) }
  })
  // En-tête : la première ligne, si elle n'a aucun nombre.
  let debut = 0
  if (lues.length && lues[0].sansNombre) {
    res.entete = true
    debut = 1
  }
  const utiles = lues.slice(debut)
  // Tableau en lignes : exactement deux lignes de nombres, de même longueur ≥ 3.
  if (utiles.length === 2 && utiles.every((u) => u.nombres.length >= 3 && u.nombres.every((v) => v !== null)) && utiles[0].nombres.length === utiles[1].nombres.length) {
    res.enLignes = true
    res.points = utiles[0].nombres.map((x, i) => [x as number, utiles[1].nombres[i] as number])
    return res
  }
  for (const u of utiles) {
    if (u.nombres.length === 2 && u.nombres[0] !== null && u.nombres[1] !== null) res.points.push([u.nombres[0], u.nombres[1]])
    else res.ignorees.push(u.n)
  }
  return res
}

// =====================================================================================================================
// 2. Statistique à deux variables
// =====================================================================================================================

export interface StatsSerie {
  n: number
  xb: number
  yb: number
  /** Variances et écarts-types : on divise par n (convention du cours, 4e). */
  vx: number
  vy: number
  cov: number
  sx: number
  sy: number
}

export function statsSerie(points: Couple[]): StatsSerie | null {
  const n = points.length
  if (!n) return null
  let sx = 0
  let sy = 0
  for (const [x, y] of points) {
    sx += x
    sy += y
  }
  const xb = sx / n
  const yb = sy / n
  let vx = 0
  let vy = 0
  let cov = 0
  for (const [x, y] of points) {
    vx += (x - xb) ** 2
    vy += (y - yb) ** 2
    cov += (x - xb) * (y - yb)
  }
  vx /= n
  vy /= n
  cov /= n
  return { n, xb, yb, vx, vy, cov, sx: Math.sqrt(vx), sy: Math.sqrt(vy) }
}

export type Droite = { ok: true; a: number; b: number } | { ok: false; erreur: string }

/** Droite des moindres carrés (régression de y en x) : a = Σ XᵢYᵢ / Σ Xᵢ², b = ȳ − a x̄. */
export function moindresCarres(points: Couple[]): Droite {
  const s = statsSerie(points)
  if (!s || s.n < 2) return { ok: false, erreur: 'Il faut au moins deux points.' }
  if (s.vx <= 1e-15 * Math.max(1, s.xb * s.xb)) return { ok: false, erreur: 'Tous les x sont égaux : pas de droite y = ax + b.' }
  const a = s.cov / s.vx
  return { ok: true, a, b: s.yb - a * s.xb }
}

export type ResultatMayer =
  | { ok: true; a: number; b: number; g1: Couple; g2: Couple; n1: number; n2: number; groupe1: Couple[]; groupe2: Couple[] }
  | { ok: false; erreur: string }

/**
 * Droite de Mayer (cours de 5e) : données triées selon les xᵢ (à x égal, selon les yᵢ), deux groupes d'effectifs égaux — n impair
 * (n = 2k + 1) : k données dans le PREMIER groupe, k + 1 dans le second —, points moyens G₁ et G₂, droite (G₁G₂) ; b calculé
 * par G₁ avec la pente non arrondie.
 */
export function mayer(points: Couple[]): ResultatMayer {
  if (points.length < 2) return { ok: false, erreur: 'Il faut au moins deux points.' }
  const tries = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1])
  const n1 = Math.floor(tries.length / 2)
  const groupe1 = tries.slice(0, n1)
  const groupe2 = tries.slice(n1)
  const g1 = statsSerie(groupe1)!
  const g2 = statsSerie(groupe2)!
  if (Math.abs(g2.xb - g1.xb) <= 1e-12 * Math.max(1, Math.abs(g1.xb))) return { ok: false, erreur: 'G₁ et G₂ ont la même abscisse : la droite de Mayer serait verticale.' }
  const a = (g2.yb - g1.yb) / (g2.xb - g1.xb)
  return { ok: true, a, b: g1.yb - a * g1.xb, g1: [g1.xb, g1.yb], g2: [g2.xb, g2.yb], n1, n2: groupe2.length, groupe1, groupe2 }
}

export type ResultatCorrelation = { ok: true; r: number } | { ok: false; erreur: string }

/** r = Cov(x, y) / (σx σy), borné à [−1 ; 1] (erreurs d'arrondi). */
export function correlation(points: Couple[]): ResultatCorrelation {
  const s = statsSerie(points)
  if (!s || s.n < 2) return { ok: false, erreur: 'Il faut au moins deux points.' }
  if (s.sx <= 1e-12 * Math.max(1, Math.abs(s.xb))) return { ok: false, erreur: 'r n’est pas défini : tous les x sont égaux.' }
  if (s.sy <= 1e-12 * Math.max(1, Math.abs(s.yb))) return { ok: false, erreur: 'r n’est pas défini : tous les y sont égaux.' }
  return { ok: true, r: borne(s.cov / (s.sx * s.sy), -1, 1) }
}

/** Intensité selon |r| (tableau du cours) : nulle sous 0,35, faible jusqu'à 0,60, moyenne jusqu'à 0,80, forte jusqu'à 0,98,
 * très forte au-delà, parfaite pour |r| = 1. */
export function classeR(r: number): 'nulle' | 'faible' | 'moyenne' | 'forte' | 'très forte' | 'parfaite' {
  const a = Math.abs(r)
  if (a >= 1 - 1e-12) return 'parfaite'
  if (a >= 0.98) return 'très forte'
  if (a >= 0.8) return 'forte'
  if (a >= 0.6) return 'moyenne'
  if (a >= 0.35) return 'faible'
  return 'nulle'
}

export function intensiteR(r: number): string {
  const c = classeR(r)
  return c === 'nulle' ? 'corrélation nulle' : `corrélation ${r > 0 ? 'positive' : 'négative'} ${c}`
}

/** r arrondi à 0,01 (comme le cours) — avec plus de décimales seulement quand l'arrondi changerait la ligne du tableau
 * (0,977 n'est pas « très forte » ; 0,9996 n'est pas « parfaite »). */
export function nombreR(r: number): NombreStat {
  if (Math.abs(Math.abs(r) - 1) < 1e-12) return { v: Math.sign(r), latex: r < 0 ? '-1' : '1', texte: r < 0 ? '−1' : '1', exact: true }
  if (Math.abs(r) < 1e-12) return { v: 0, latex: '0', texte: '0', exact: true }
  let d = 2
  while (d < 6 && classeR(arrondi(r, d)) !== classeR(r)) d++
  const w = arrondi(r, d)
  const exact = estSimple(r, d)
  const f = decimal(w)
  return { v: w, latex: f.latex, texte: f.texte, exact }
}

// ---------- l'élément « nuage » ----------

export interface Nuage {
  genre: 'nuage'
  id: string
  /** Série (nombres, jamais des pixels), dans l'ordre de saisie. */
  points: Couple[]
  /** Options (absentes = décochées). */
  pointMoyen?: boolean
  moindresCarres?: boolean
  mayer?: boolean
  correlation?: boolean
  /** Valeur estimée : x donné → y lu sur la (les) droite(s) ; null / absent = pas d'estimation. */
  estimation?: number | null
}

export const COULEUR_POINTS = '#1d4f91'
export const COULEUR_G = '#b65c1f'
export const COULEUR_MC = '#b23a3a'
export const COULEUR_MAYER = '#6a3d9a'
export const COULEUR_ESTIMATION = '#00684c'
export const POINTS_MAX = 500

/** Couples lisibles d'un nuage (un couple abîmé est écarté, jamais une erreur). */
export function pointsDe(n: Partial<Nuage> | null | undefined): Couple[] {
  if (!n || !Array.isArray(n.points)) return []
  return n.points.filter((p): p is Couple => Array.isArray(p) && fini(p[0]) && fini(p[1])).slice(0, POINTS_MAX).map((p) => [p[0], p[1]])
}

export const nuageLisible = (e: unknown): e is Nuage => genreDe(e) === 'nuage' && typeof (e as Nuage).id === 'string' && Array.isArray((e as Nuage).points)

export interface ResultatNuage {
  points: Couple[]
  stats: StatsSerie | null
  mc: Droite | null
  mayer: ResultatMayer | null
  r: ResultatCorrelation | null
  /** x de l'estimation (si demandée et lisible) et y lu sur chaque droite tracée. */
  estimation: { x: number; mc: number | null; mayer: number | null } | null
}

export function calculerNuage(n: Nuage): ResultatNuage {
  const points = pointsDe(n)
  const stats = statsSerie(points)
  const mc = n.moindresCarres ? moindresCarres(points) : null
  const my = n.mayer ? mayer(points) : null
  const r = n.correlation ? correlation(points) : null
  let estimation: ResultatNuage['estimation'] = null
  if (fini(n.estimation)) {
    const x = n.estimation
    estimation = {
      x,
      mc: mc?.ok ? mc.a * x + mc.b : null,
      mayer: my?.ok ? my.a * x + my.b : null,
    }
  }
  return { points, stats, mc, mayer: my, r, estimation }
}

/** « G(3{,}5\,;11{,}5) » (coordonnées exactes quand elles sont simples, sinon ≈). */
export function latexPoint(nom: string, [x, y]: Couple): string {
  const nx = nombreStat(x)
  const ny = nombreStat(y)
  const exact = nx.exact && ny.exact
  return `${nom}${exact ? '' : ' \\approx '}(${nx.latex}\\,;${ny.latex})`
}
export function textePoint(nom: string, [x, y]: Couple): string {
  const nx = nombreStat(x)
  const ny = nombreStat(y)
  return `${nom}${nx.exact && ny.exact ? '' : ' ≈ '}(${nx.texte} ; ${ny.texte})`
}

/** Estimation : « x = 110 : y \approx 5{,}73 ». */
export function latexEstimation(x: number, y: number): string {
  return `x = ${latexNb(x)} :\\ y ${egalLatex(nombreStat(y))}`
}
export function texteEstimation(x: number, y: number): string {
  return `x = ${texteNb(x)} : y ${egalTexte(nombreStat(y))}`
}

// =====================================================================================================================
// 3. Lois de probabilité
// =====================================================================================================================

// ---------- loi normale : Φ par erf / erfc (précision ≈ 1e−15) ----------

/** erf(x) par la série à termes positifs erf(x) = (2/√π) e^(−x²) Σ 2ⁿ x^(2n+1) / (1·3·…·(2n + 1)) — sans compensation de signes,
 * précise pour |x| < 3 —, erfc(x) par la fraction continue de Laplace au-delà (évaluée de droite à gauche). */
export function erf(x: number): number {
  if (Number.isNaN(x)) return NaN
  if (x < 0) return -erf(-x)
  if (x >= 3) return 1 - erfc(x)
  let terme = x
  let somme = x
  for (let n = 1; n < 200; n++) {
    terme *= (2 * x * x) / (2 * n + 1)
    somme += terme
    if (terme < 1e-17 * somme) break
  }
  return (2 / Math.sqrt(Math.PI)) * Math.exp(-x * x) * somme
}

export function erfc(x: number): number {
  if (Number.isNaN(x)) return NaN
  if (x < 3) return 1 - erf(x)
  if (x > 27) return 0
  // erfc(x) = e^(−x²)/√π · 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + 2/(x + …))))).
  let k = x
  for (let n = 120; n >= 1; n--) k = x + n / 2 / k
  return Math.exp(-x * x) / (Math.sqrt(Math.PI) * k)
}

/** Fonction de répartition de 𝒩(0 ; 1) : Φ(z) = P(Z ≤ z) = ½ erfc(−z/√2). */
export function phi(z: number): number {
  if (Number.isNaN(z)) return NaN
  if (z === Infinity) return 1
  if (z === -Infinity) return 0
  return 0.5 * erfc(-z / Math.SQRT2)
}

export function densiteNormale(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
}

/** P(u ≤ X ≤ v) pour X ∼ 𝒩(μ ; σ) (bornes infinies permises), sans perte de précision dans les queues. */
export function probaIntervalleNormale(mu: number, sigma: number, u: number, v: number): number {
  if (!(sigma > 0) || !(v >= u)) return 0
  const zu = (u - mu) / sigma
  const zv = (v - mu) / sigma
  // Dans la queue droite, 1 − Φ perdrait des chiffres : on passe par Φ(−z).
  if (zu > 0) return phi(-zu) - phi(-zv)
  return phi(zv) - phi(zu)
}

// ---------- loi binomiale : coefficients en logarithmes ----------

const lnFact: number[] = [0]
/** ln(n!) : somme des ln k jusqu'à 256 (tableau gardé), série de Stirling au-delà (erreur de la série < 1e−20 : seule reste
 * l'erreur d'arrondi du calcul, ≈ 1e−16 en relatif — une somme de milliers de ln k accumulerait, elle, ≈ 1e−10). */
export function lnFactorielle(n: number): number {
  if (!(n >= 0)) return NaN
  const m = Math.floor(n)
  if (m > 256) {
    const i = 1 / m
    const i2 = i * i
    return (m + 0.5) * Math.log(m) - m + 0.5 * Math.log(2 * Math.PI) + i * (1 / 12 - i2 * (1 / 360 - i2 * (1 / 1260 - i2 / 1680)))
  }
  for (let k = lnFact.length; k <= m; k++) lnFact[k] = lnFact[k - 1] + Math.log(k)
  return lnFact[m]
}

/** Erreur de Stirling : ln(n!) − [(n + ½) ln n − n + ½ ln 2π] (série au-delà de 15, tableau en deçà). */
function stirlerr(n: number): number {
  // n ≥ 1 ici (k = 0 et k = n sont traités à part).
  if (n <= 15) return lnFactorielle(n) - (n + 0.5) * Math.log(n) + n - 0.5 * Math.log(2 * Math.PI)
  const nn = n * n
  const [s0, s1, s2, s3, s4] = [1 / 12, 1 / 360, 1 / 1260, 1 / 1680, 1 / 1188]
  if (n > 500) return (s0 - s1 / nn) / n
  if (n > 80) return (s0 - (s1 - s2 / nn) / nn) / n
  if (n > 35) return (s0 - (s1 - (s2 - s3 / nn) / nn) / nn) / n
  return (s0 - (s1 - (s2 - (s3 - s4 / nn) / nn) / nn) / nn) / n
}

/** x ln(x/M) + M − x, sans perte de chiffres quand x est proche de M (Loader, 2000). */
function bd0(x: number, M: number): number {
  if (Math.abs(x - M) < 0.1 * (x + M)) {
    const v = (x - M) / (x + M)
    let somme = (x - M) * v
    let ej = 2 * x * v
    const v2 = v * v
    for (let j = 1; j < 1000; j++) {
      ej *= v2
      const s1 = somme + ej / (2 * j + 1)
      if (s1 === somme) return s1
      somme = s1
    }
    return somme
  }
  return x * Math.log(x / M) + M - x
}

/** P(X = k) pour X ∼ 𝓑(n ; p), par la méthode de Loader (celle des logiciels de statistique) : les grands termes de
 * ln Cₙᵏ + k ln p + (n − k) ln(1 − p) se compensent SANS être calculés (précision ≈ 1e−15 en relatif, même pour n = 10⁶) ;
 * p = 0 ou 1, k = 0 ou n traités à part. */
export function probaBinomialeK(n: number, p: number, k: number): number {
  if (!Number.isInteger(n) || n < 0 || !Number.isInteger(k) || k < 0 || k > n || !(p >= 0 && p <= 1)) return 0
  if (p === 0) return k === 0 ? 1 : 0
  if (p === 1) return k === n ? 1 : 0
  const q = 1 - p
  if (k === 0) return Math.exp(n * Math.log1p(-p))
  if (k === n) return Math.exp(n * Math.log(p))
  const lc = stirlerr(n) - stirlerr(k) - stirlerr(n - k) - bd0(k, n * p) - bd0(n - k, n * q)
  return Math.exp(lc) * Math.sqrt(n / (2 * Math.PI * k * (n - k)))
}

/** Les P(X = k), k = 0 … n. */
export function distributionBinomiale(n: number, p: number): number[] {
  const out: number[] = []
  for (let k = 0; k <= n; k++) out.push(probaBinomialeK(n, p, k))
  return out
}

/** Conditions du cours pour l'approximation normale : n > 30 et 0,3 < p < 0,7. */
export const conditionsApproximation = (n: number, p: number) => n > 30 && p > 0.3 && p < 0.7

// ---------- l'élément « loi » ----------

export type SorteLoi = 'normale' | 'binomiale'
/** « entre » : P(a ≤ X ≤ b) ; « gauche » : P(X ≤ b) ; « droite » : P(X ≥ a) ; « egal » : P(X = a) (binomiale). */
export type TypeCalcul = 'entre' | 'gauche' | 'droite' | 'egal'
export interface CalculLoi {
  type: TypeCalcul
  a: number
  b: number
}

export interface Loi {
  genre: 'loi'
  id: string
  loi: SorteLoi
  /** Normale : μ, σ ; binomiale : n, p — curseurs du traceur enrichi (animables). */
  params: Record<string, Parametre>
  animation?: { nom: string; debut: number } | null
  /** Probabilité coloriée (absente / null = aucune). */
  calcul?: CalculLoi | null
  /** Normale : repères μ ± σ, μ ± 2σ, μ ± 3σ (décochés d'office). */
  reperes?: boolean
  /** Binomiale : normale 𝒩(np ; √(np(1 − p))) superposée (décochée d'office). */
  normale?: boolean
}

export const N_MAX_BINOMIALE = 100
export const COULEUR_LOI = '#1d4f91'
export const COULEUR_COLORIEE = '#e0913f'
export const COULEUR_SUPERPOSEE = '#b0307a'
export const COULEUR_REPERES = '#4b5866'

const TYPES: TypeCalcul[] = ['entre', 'gauche', 'droite', 'egal']
const parametreLisible = (p: unknown): p is Parametre => !!p && typeof p === 'object' && fini((p as Parametre).v) && fini((p as Parametre).min) && fini((p as Parametre).max) && fini((p as Parametre).pas) && (p as Parametre).pas > 0

export const loiLisible = (e: unknown): e is Loi => {
  if (genreDe(e) !== 'loi') return false
  const l = e as Loi
  if (typeof l.id !== 'string' || !l.params || typeof l.params !== 'object') return false
  if (l.loi === 'normale') return parametreLisible(l.params['μ']) && parametreLisible(l.params['σ'])
  if (l.loi === 'binomiale') return parametreLisible(l.params.n) && parametreLisible(l.params.p)
  return false
}

/** Calcul lisible (sinon : aucune probabilité coloriée). */
export function calculDe(l: Pick<Loi, 'calcul' | 'loi'>): CalculLoi | null {
  const c = l.calcul
  if (!c || typeof c !== 'object' || !TYPES.includes(c.type)) return null
  if (c.type === 'egal' && l.loi !== 'binomiale') return null
  const a = fini(c.a) ? c.a : null
  const b = fini(c.b) ? c.b : null
  if ((c.type === 'entre' || c.type === 'droite' || c.type === 'egal') && a === null) return null
  if ((c.type === 'entre' || c.type === 'gauche') && b === null) return null
  return { type: c.type, a: a ?? 0, b: b ?? 0 }
}

export type ValeursLoi = { loi: 'normale'; mu: number; sigma: number } | { loi: 'binomiale'; n: number; p: number }

/** Paramètres à l'instant `maintenant` (animation comprise), ramenés dans leur domaine : σ > 0, n entier de 1 à 100, p ∈ [0 ; 1]. */
export function valeursLoi(l: Loi, maintenant = Date.now()): ValeursLoi {
  const v = valeursCourbe(l, maintenant) ?? {}
  if (l.loi === 'normale') return { loi: 'normale', mu: fini(v['μ']) ? v['μ'] : 0, sigma: fini(v['σ']) && v['σ'] > 0 ? v['σ'] : 1e-3 }
  return { loi: 'binomiale', n: borne(Math.round(fini(v.n) ? v.n : 10), 1, N_MAX_BINOMIALE), p: borne(fini(v.p) ? v.p : 0.5, 0, 1) }
}

export const loiAnimee = (l: Loi) => estAnimee(l)
/** La page a-t-elle une loi dont un curseur tourne (le canvas doit être repeint à chaque image) ? */
export const animationStat = (elements: ElementAnnotation[]) => elements.some((e) => loiLisible(e) && estAnimee(e))
/** La page « repère » a-t-elle des éléments de ces outils (export : le repère est alors rendu en image) ? */
export const aDesElementsStat = (elements: ElementAnnotation[]) => elements.some((e) => nuageLisible(e) || loiLisible(e))

/** Paramètres de départ : 𝒩(0 ; 1) et 𝓑(10 ; 0,5). */
export function parametresDepart(loi: SorteLoi): Record<string, Parametre> {
  return loi === 'normale'
    ? { 'μ': { v: 0, min: -3, max: 3, pas: 0.1 }, 'σ': { v: 1, min: 0.2, max: 3, pas: 0.1 } }
    : { n: { v: 10, min: 1, max: N_MAX_BINOMIALE, pas: 1 }, p: { v: 0.5, min: 0, max: 1, pas: 0.01 } }
}

const pasJoli = (x: number) => {
  const p = 10 ** Math.floor(Math.log10(x))
  for (const m of [1, 2, 5, 10]) if (m * p >= x - 1e-12) return m * p
  return 10 * p
}

/** Bornes et pas d'un curseur pour une valeur TAPÉE (μ = 170 : de 146 à 194 si σ = 8) ; les bornes d'avant si la valeur y tient. */
export function parametreAjuste(nom: string, v: number, actuel: Parametre, autre: number): Parametre {
  const surCran = (x: number, p: Parametre) => Number((p.min + Math.round((x - p.min) / p.pas) * p.pas).toFixed(10))
  if (nom === 'n') return { v: borne(Math.round(v), 1, N_MAX_BINOMIALE), min: 1, max: N_MAX_BINOMIALE, pas: 1 }
  if (nom === 'p') return { v: borne(v, 0, 1), min: 0, max: 1, pas: 0.01 }
  if (v >= actuel.min && v <= actuel.max && Math.abs(surCran(v, actuel) - v) < 1e-9) return { ...actuel, v }
  const net = (x: number) => Number(x.toFixed(10))
  // La valeur tapée est TOUJOURS sur un cran (min + k × pas) : bornes posées à un nombre entier de pas de part et d'autre.
  if (nom === 'μ') {
    const s = Math.max(autre, 1e-6)
    const pas = pasJoli(s / 10)
    const k = Math.ceil((3 * s) / pas)
    return { v, min: net(v - k * pas), max: net(v + k * pas), pas }
  }
  // σ : du cinquième au triple environ.
  const pas = pasJoli(v / 10)
  return { v, min: net(v - Math.floor((0.8 * v) / pas + 1e-9) * pas), max: net(v + Math.ceil((2 * v) / pas) * pas), pas }
}

/** Paramètres ramenés dans leur domaine (bornes changées au clavier : n de 1 à 100 entier, p de 0 à 1, σ > 0). */
export function parametresSains(l: Loi): Record<string, Parametre> {
  const out: Record<string, Parametre> = {}
  for (const [k, p] of Object.entries(l.params)) {
    if (k === 'n') {
      const min = borne(Math.round(p.min), 1, N_MAX_BINOMIALE - 1)
      const max = borne(Math.round(p.max), min + 1, N_MAX_BINOMIALE)
      out[k] = { min, max, pas: Math.max(1, Math.round(p.pas)), v: borne(Math.round(p.v), min, max) }
    } else if (k === 'p') {
      const min = borne(p.min, 0, 1)
      const max = borne(p.max, min, 1)
      out[k] = { min, max, pas: p.pas, v: borne(p.v, min, max) }
    } else if (k === 'σ') {
      const min = p.min > 0 ? p.min : p.pas
      out[k] = { ...p, min, max: Math.max(p.max, min + p.pas), v: Math.max(p.v, min) }
    } else out[k] = p
  }
  return out
}

// ---------- calculs d'une loi ----------

const RELATIONS_LATEX = { le: '\\leq', ge: '\\geq' }

/** « P(-1 \leq X \leq 1) », « P(X \leq 65) », « P(X = 5) » (notations du cours de 6e). */
export function latexEvenement(c: CalculLoi): string {
  if (c.type === 'entre') return `P(${latexNb(c.a)} ${RELATIONS_LATEX.le} X ${RELATIONS_LATEX.le} ${latexNb(c.b)})`
  if (c.type === 'gauche') return `P(X ${RELATIONS_LATEX.le} ${latexNb(c.b)})`
  if (c.type === 'droite') return `P(X ${RELATIONS_LATEX.ge} ${latexNb(c.a)})`
  return `P(X = ${latexNb(c.a)})`
}
export function texteEvenement(c: CalculLoi): string {
  if (c.type === 'entre') return `P(${texteNb(c.a)} ≤ X ≤ ${texteNb(c.b)})`
  if (c.type === 'gauche') return `P(X ≤ ${texteNb(c.b)})`
  if (c.type === 'droite') return `P(X ≥ ${texteNb(c.a)})`
  return `P(X = ${texteNb(c.a)})`
}

/** « \mathcal{N}(170\,;8) », « \mathcal{B}(10\,;0{,}5) » ; texte : « N(170 ; 8) », « B(10 ; 0,5) ». Avec la loi `l` : le paramètre
 * ANIMÉ est écrit à une décimale de plus que son pas (μ = −0,73 et non −0,7262), comme les curseurs. */
export function latexLoi(v: ValeursLoi, l?: Pick<Loi, 'params' | 'animation'>): string {
  const d = (nom: string) => {
    const p = l?.params?.[nom]
    if (!p || l?.animation?.nom !== nom) return 4
    const t = String(p.pas)
    return Math.min(4, (t.includes('e-') ? Number(t.split('e-')[1]) : (t.split('.')[1] ?? '').length) + 1)
  }
  return v.loi === 'normale' ? `\\mathcal{N}(${latexNb(v.mu, d('μ'))}\\,;${latexNb(v.sigma, d('σ'))})` : `\\mathcal{B}(${v.n}\\,;${latexNb(v.p, d('p'))})`
}
export function texteLoi(v: ValeursLoi): string {
  return v.loi === 'normale' ? `N(${texteNb(v.mu, 4)} ; ${texteNb(v.sigma, 4)})` : `B(${v.n} ; ${texteNb(v.p, 4)})`
}

/** Intervalle [u ; v] (bornes infinies possibles) d'un calcul sur la loi normale. */
export function intervalleCalcul(c: CalculLoi): [number, number] {
  if (c.type === 'entre') return [Math.min(c.a, c.b), Math.max(c.a, c.b)]
  if (c.type === 'gauche') return [-Infinity, c.b]
  if (c.type === 'droite') return [c.a, Infinity]
  return [c.a, c.a]
}

/** Valeurs k comptées par un calcul sur la binomiale (entiers de [0 ; n]). */
export function valeursK(c: CalculLoi, n: number): [number, number] {
  if (c.type === 'egal') return [Math.ceil(c.a - 1e-9), Math.floor(c.a + 1e-9)]
  const [u, v] = intervalleCalcul(c)
  return [Math.max(0, Math.ceil(u - 1e-9)), Math.min(n, Math.floor(v + 1e-9))]
}

export type ResultatLoi =
  | {
      ok: true
      valeurs: ValeursLoi
      calcul: CalculLoi
      p: number
      latexEvenement: string
      latexP: string
      texteP: string
      /** Normale : la standardisation (« \Phi(1) - \Phi(-1) ») ; binomiale : rien. */
      latexDetail: string | null
      /** Binomiale avec la normale superposée : approximation avec correction de continuité. */
      approximation: { p: number; latex: string; texte: string; conditions: boolean } | null
    }
  | { ok: false; erreur: string }

const latexZ = (z: number) => (Math.abs(z) === Infinity ? (z > 0 ? '+\\infty' : '-\\infty') : estSimple(z, 2) ? latexNb(z, 2) : `${latexNb(arrondi(z, 2), 2)}`)

/** Probabilité demandée sur la loi (à l'instant `maintenant`) : valeur, notations, détail. */
export function calculerLoi(l: Loi, maintenant = Date.now()): ResultatLoi | null {
  const c = calculDe(l)
  if (!c) return null
  const v = valeursLoi(l, maintenant)
  if (v.loi === 'normale') {
    if (c.type === 'entre' && c.a > c.b) return { ok: false, erreur: 'La borne a doit être inférieure ou égale à b.' }
    const [u, w] = intervalleCalcul(c)
    const p = probaIntervalleNormale(v.mu, v.sigma, u, w)
    const np = nombreProba(p)
    const zu = (u - v.mu) / v.sigma
    const zw = (w - v.mu) / v.sigma
    const detail = c.type === 'gauche' ? `\\Phi(${latexZ(zw)})` : c.type === 'droite' ? `1 - \\Phi(${latexZ(zu)})` : `\\Phi(${latexZ(zw)}) - \\Phi(${latexZ(zu)})`
    return { ok: true, valeurs: v, calcul: c, p, latexEvenement: latexEvenement(c), latexP: egalLatex(np), texteP: egalTexte(np), latexDetail: detail, approximation: null }
  }
  if (c.type === 'egal' && !Number.isInteger(Math.round(c.a * 1e9) / 1e9)) return { ok: false, erreur: 'k est un nombre entier (X compte des succès).' }
  if (c.type === 'entre' && c.a > c.b) return { ok: false, erreur: 'La borne a doit être inférieure ou égale à b.' }
  const [k0, k1] = valeursK(c, v.n)
  let p = 0
  for (let k = k0; k <= k1; k++) p += probaBinomialeK(v.n, v.p, k)
  p = borne(p, 0, 1)
  const np = nombreProba(p)
  let approximation: Extract<ResultatLoi, { ok: true }>['approximation'] = null
  if (l.normale) {
    const mu = v.n * v.p
    const sigma = Math.sqrt(v.n * v.p * (1 - v.p))
    if (sigma > 0) {
      // Correction de continuité : la barre de k occupe [k − 0,5 ; k + 0,5].
      const u = c.type === 'gauche' ? -Infinity : k0 - 0.5
      const w = c.type === 'droite' ? Infinity : k1 + 0.5
      const pa = k1 < k0 ? 0 : probaIntervalleNormale(mu, sigma, u, w)
      const na = nombreProba(pa)
      approximation = { p: pa, latex: egalLatex(na), texte: egalTexte(na), conditions: conditionsApproximation(v.n, v.p) }
    }
  }
  return { ok: true, valeurs: v, calcul: c, p, latexEvenement: latexEvenement(c), latexP: egalLatex(np), texteP: egalTexte(np), latexDetail: null, approximation }
}

/** Espérance et écart-type de la loi (binomiale : E(X) = np, σ(X) = √(np(1 − p))). */
export function momentsLoi(v: ValeursLoi): { e: number; s: number } {
  return v.loi === 'normale' ? { e: v.mu, s: v.sigma } : { e: v.n * v.p, s: Math.sqrt(v.n * v.p * (1 - v.p)) }
}

/** Pourcentages exacts de la règle empirique (k = 1, 2, 3) : 68,27 %, 95,45 %, 99,73 %. */
export const regleEmpirique = (k: number) => 2 * phi(k) - 1

// =====================================================================================================================
// 4. Cadrage de la vue (« Cadrer », et à la pose)
// =====================================================================================================================

/** Zone de la scène (px logiques) où l'on cadre : sous la barre de l'écran blanc ; à gauche, le bord du panneau du traceur
 * (mesuré par l'appelant : `gauche`), 370 px à défaut. */
const ZONE = { x0: 370, x1: 1236, y0: 92, y1: 640 }

/** Vue qui montre exactement [x0 ; x1] × [y0 ; y1] dans la zone libre de la scène (de `gauche` à 1 236 px). */
export function vueRectangle(x0: number, x1: number, y0: number, y1: number, gauche = ZONE.x0): VueRepere {
  const g = borne(fini(gauche) ? gauche : ZONE.x0, 40, 700)
  const lx = Math.max(x1 - x0, 1e-9)
  const ly = Math.max(y1 - y0, 1e-9)
  const ex = (lx / (ZONE.x1 - g)) * 40
  const ey = (ly / (ZONE.y1 - ZONE.y0)) * 40
  return { ex, ey, cx: x0 - ((g - 640) / 40) * ex, cy: y1 + ((ZONE.y0 - 360) / 40) * ey }
}

/** Étendue d'un axe avec une marge ; 0 compris quand il est proche (pour voir l'axe), sinon l'axe « commence » plus loin (comme
 * la brisure des figures du cours). */
function etendue(vals: number[], marge = 0.1): [number, number] {
  let a = Math.min(...vals)
  let b = Math.max(...vals)
  if (!(b > a)) {
    const d = Math.max(1, Math.abs(a) * 0.2)
    a -= d
    b += d
  }
  const l = b - a
  if (a > 0 && a < 0.4 * l) a = 0
  if (b < 0 && -b < 0.4 * l) b = 0
  const m = (b - a) * marge
  return [a - m, b + m]
}

export function cadrageNuage(n: Nuage, gauche?: number): VueRepere | null {
  const pts = pointsDe(n)
  if (!pts.length) return null
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  if (fini(n.estimation)) {
    xs.push(n.estimation)
    const r = calculerNuage(n).estimation
    for (const y of [r?.mc, r?.mayer]) if (fini(y)) ys.push(y)
  }
  const [x0, x1] = etendue(xs)
  const [y0, y1] = etendue(ys, 0.12)
  return vueRectangle(x0, x1, y0, y1, gauche)
}

export function cadrageLoi(l: Loi, maintenant = Date.now(), gauche?: number): VueRepere {
  const v = valeursLoi(l, maintenant)
  if (v.loi === 'normale') {
    const pic = densiteNormale(v.mu, v.mu, v.sigma)
    return vueRectangle(v.mu - 4 * v.sigma, v.mu + 4 * v.sigma, -0.14 * pic, 1.2 * pic, gauche)
  }
  const dist = distributionBinomiale(v.n, v.p)
  const { e, s } = momentsLoi(v)
  let k0 = 0
  let k1 = v.n
  if (v.n > 30) {
    k0 = Math.max(0, Math.floor(e - 4.5 * s))
    k1 = Math.min(v.n, Math.ceil(e + 4.5 * s))
  }
  let m = Math.max(...dist)
  if (l.normale && s > 0) m = Math.max(m, densiteNormale(e, e, s))
  return vueRectangle(k0 - 1, k1 + 1, -0.14 * m, 1.2 * m, gauche)
}

// =====================================================================================================================
// 5. Notes de l'export (PowerPoint, texte invisible du PDF)
// =====================================================================================================================

export function notesStat(elements: ElementAnnotation[], maintenant = Date.now()): string[] {
  const out: string[] = []
  for (const e of elements) {
    if (nuageLisible(e)) {
      const r = calculerNuage(e)
      if (!r.points.length) continue
      const parts = [`Nuage de ${r.points.length} point${r.points.length > 1 ? 's' : ''}`]
      if (e.pointMoyen && r.stats) parts.push(`point moyen ${textePoint('G', [r.stats.xb, r.stats.yb])}`)
      if (r.mc) parts.push(r.mc.ok ? `droite des moindres carrés ${equationDroite(r.mc.a, r.mc.b).texte}` : `moindres carrés : ${r.mc.erreur}`)
      if (r.mayer) parts.push(r.mayer.ok ? `droite de Mayer ${equationDroite(r.mayer.a, r.mayer.b).texte} (${textePoint('G₁', r.mayer.g1)}, ${textePoint('G₂', r.mayer.g2)})` : `Mayer : ${r.mayer.erreur}`)
      if (r.r) parts.push(r.r.ok ? `r ${egalTexte(nombreR(r.r.r))} (${intensiteR(r.r.r)})` : r.r.erreur)
      if (r.estimation) {
        const ests = [r.estimation.mc !== null ? `${texteEstimation(r.estimation.x, r.estimation.mc)} (moindres carrés)` : null, r.estimation.mayer !== null ? `${texteEstimation(r.estimation.x, r.estimation.mayer)} (Mayer)` : null].filter(Boolean)
        if (ests.length) parts.push(`valeur estimée ${ests.join(', ')}`)
      }
      out.push(parts.join(' ; '))
    } else if (loiLisible(e)) {
      const v = valeursLoi(e, maintenant)
      const res = calculerLoi(e, maintenant)
      const nom = v.loi === 'normale' ? `Loi normale ${texteLoi(v)}` : `Loi binomiale ${texteLoi(v)}`
      const parts = [nom]
      if (res?.ok) parts.push(`${texteEvenement(res.calcul)} ${res.texteP}`)
      else if (res) parts.push(res.erreur)
      if (v.loi === 'normale' && e.reperes) parts.push('repères μ ± σ (68,27 %), μ ± 2σ (95,45 %), μ ± 3σ (99,73 %)')
      if (v.loi === 'binomiale' && e.normale) {
        const { e: m, s } = momentsLoi(v)
        parts.push(`normale superposée N(${texteNb(m, 2)} ; ${texteNb(s, 2)})${res?.ok && res.approximation ? `, approximation avec correction de continuité ${res.approximation.texte}` : ''}`)
      }
      out.push(parts.join(' ; '))
    }
  }
  return out
}
