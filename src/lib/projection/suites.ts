/**
 * Suites et tableau de valeurs relié à la courbe (planche 3 de « projection 2 », validée le 29/11/2026), PUR :
 * - SUITE : uₙ₊₁ = f(uₙ) (« 0,7u+3 », « un » ou « u » pour uₙ, virgule décimale) avec u₀, ou forme explicite (« 2×1,5^n ») ;
 *   termes en points (n ; uₙ), toile d'araignée entre y = f(x) et y = x, UN PAS PAR CLIC (« Terme suivant »), limite
 *   (point fixe, quand la suite converge) ;
 * - TABLEAU DE VALEURS : bornes et pas modifiables, images tapées par la classe (jugées : un point faux est signalé) ou
 *   remplies d'office, colonne et point reliés.
 * Tout est un ÉLÉMENT de la page (des textes et des nombres) : annuler, deux écrans, export, conservation.
 */
import { analyser, decouper, enLatex, ErreurCalcul } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { compilerXY } from './traceur'
import { reconnaitre } from './traceurEnrichi'
import type { VueRepere } from './vue'

// ---------- suites ----------

export interface Suite {
  genre: 'suite'
  id: string
  /** Relation tapée (« 0,7u+3 ») ou forme explicite (« 2×1,5^n »). */
  saisie: string
  /** Premier terme tapé (récurrence). */
  u0: string
  vue: 'points' | 'toile' | 'deux'
  /** Nombre de pas déjà montrés (« jusqu'à n = 5 »). */
  n: number
  limite: boolean
  couleur: string
}

export const N_MAX = 40
export type LectureSuite =
  | { ok: true; recurrence: boolean; dependN: boolean; f: (u: number, n: number) => number; latex: string; u0: number; saisie: string }
  | { ok: false; erreur: string }

/** « un+1 = », « u(n+1)= », « u_{n+1} = » en tête retirés ; uₙ, u_n, u(n), « un » → u. */
export function normaliserSuite(s: string): { texte: string; explicite: boolean | null } {
  let t = s.trim().replace(/[−–—]/g, '-')
  let explicite: boolean | null = null
  const tete = /^u\s*(?:_?\s*\{?\s*n\s*\+\s*1\s*\}?|\(\s*n\s*\+\s*1\s*\)|ₙ₊₁)\s*=/i
  const teteExpl = /^u\s*(?:_?\s*\{?\s*n\s*\}?|\(\s*n\s*\)|ₙ)\s*=/i
  if (tete.test(t)) {
    t = t.replace(tete, '')
    explicite = false
  } else if (teteExpl.test(t)) {
    t = t.replace(teteExpl, '')
    explicite = true
  }
  t = t
    .replace(/uₙ/g, 'u')
    .replace(/u\s*\(\s*n\s*\)/g, 'u')
    .replace(/u\s*_\s*\{?\s*n\s*\}?/g, 'u')
    .replace(/u\s*n(?![a-z])/g, 'u')
    .replace(/[×·]/g, '*')
  return { texte: t, explicite }
}

const renommer = (n: Noeud, de: string, vers: string): Noeud => {
  const r = (m: Noeud) => renommer(m, de, vers)
  switch (n.t) {
    case 'param':
      return n.nom === de ? { ...n, nom: vers } : n
    case 'par':
    case 'neg':
      return { ...n, a: r(n.a) }
    case 'fn':
      return { ...n, a: r(n.a) }
    case 'pow':
      return { ...n, a: r(n.a), b: r(n.b) }
    case 'bin':
      return { ...n, a: r(n.a), b: r(n.b) }
    default:
      return n
  }
}

/** Valeur tapée (« 2 », « 1,5 », « −3/4 ») ; null sinon. */
export function lireValeurSimple(t: string): number | null {
  try {
    const n = analyser(t.trim())
    const f = compilerXY(n, 'rad')
    const v = f(0, 0)
    return Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}

/** Lit la relation de récurrence (ou la forme explicite) et u₀ ; message clair sinon (rien n'est effacé). */
export function lireSuite(saisie: string, u0Texte: string, mode: ModeAngle = 'rad'): LectureSuite {
  const { texte, explicite } = normaliserSuite(saisie)
  if (!texte) return { ok: false, erreur: 'Écrivez la relation, par exemple « 0,7u + 3 ».' }
  let arbre: Noeud
  try {
    arbre = analyser(texte, { variable: true, parametres: true })
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Relation illisible.' }
  }
  const lettres = new Set<string>()
  let avecX = false
  try {
    for (const j of decouper(texte, { variable: true, parametres: true })) {
      if (j.t === 'param') lettres.add(j.v)
      if (j.t === 'var') avecX = true
    }
  } catch {
    /* déjà lu */
  }
  if (avecX) return { ok: false, erreur: 'Écrivez u pour le terme (« 0,7u + 3 ») et n pour le rang, pas x.' }
  const autres = [...lettres].filter((l) => l !== 'u' && l !== 'n')
  if (autres.length) return { ok: false, erreur: `Lettre inconnue : ${autres[0]}. Seules u (le terme) et n (le rang) sont permises.` }
  const recurrence = lettres.has('u') && explicite !== true
  if (lettres.has('u') && explicite === true) return { ok: false, erreur: 'Une forme explicite s’écrit avec n seulement (« 2 × 1,5^n »).' }
  const F = compilerXY(arbre, mode, {}, 'u', 'n')
  const f = (u: number, n: number) => F(n, u)
  const latexDroite = enLatex(renommer(renommer(arbre, 'u', 'u_n'), 'n', 'n'), mode, { fractions: true })
  if (!recurrence) return { ok: true, recurrence: false, dependN: true, f, latex: `u_n = ${latexDroite}`, u0: f(0, 0), saisie: texte }
  const u0 = lireValeurSimple(u0Texte)
  if (u0 === null) return { ok: false, erreur: 'Écrivez le premier terme u₀ (un nombre).' }
  return { ok: true, recurrence: true, dependN: lettres.has('n'), f, latex: `u_{n+1} = ${latexDroite}`, u0, saisie: texte }
}

/** Termes u₀ … u_N (NaN dès qu'un terme n'existe pas). */
export function termes(l: Extract<LectureSuite, { ok: true }>, N: number): number[] {
  const res: number[] = []
  if (!l.recurrence) {
    for (let k = 0; k <= N; k++) res.push(l.f(0, k))
    return res
  }
  let u = l.u0
  for (let k = 0; k <= N; k++) {
    res.push(u)
    u = Number.isFinite(u) ? l.f(u, k) : NaN
  }
  return res
}

/** Limite (numérique, reconnue exacte quand c'est possible) ; null si la suite ne converge pas visiblement. */
export function limiteSuite(l: Extract<LectureSuite, { ok: true }>): { valeur: number; latex: string } | null {
  const t = termes(l, 3000)
  const a = t[t.length - 1]
  const b = t[t.length - 2]
  if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a) > 1e12) return null
  if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a))) return null
  return { valeur: a, latex: reconnaitre(a, 1e-7) ?? `\\approx ${String(Math.round(a * 100) / 100).replace('.', '{,}')}` }
}

/** « u_3 \approx 7{,}26 » : terme exact quand il a au plus deux décimales, sinon arrondi au centième. */
export function latexTerme(k: number, v: number): string {
  if (!Number.isFinite(v)) return `u_{${k}} \\text{ n’existe pas}`
  const r2 = Math.round(v * 100) / 100
  const exact = Math.abs(v - r2) < 1e-9 * Math.max(1, Math.abs(v))
  const txt = String(r2 === 0 ? 0 : r2).replace('.', '{,}')
  return `u_{${k}} ${exact ? '=' : '\\approx'} ${txt}`
}

/** Toile d'araignée : (u₀ ; 0) → (u₀ ; u₁) → (u₁ ; u₁) → (u₁ ; u₂) → … jusqu'au pas `k`. */
export function toile(t: number[], k: number): [number, number][] {
  const res: [number, number][] = []
  if (!t.length || !Number.isFinite(t[0])) return res
  res.push([t[0], 0])
  for (let i = 0; i < Math.min(k, t.length - 1); i++) {
    if (!Number.isFinite(t[i + 1])) break
    res.push([t[i], t[i + 1]])
    res.push([t[i + 1], t[i + 1]])
  }
  return res
}

/** Pas « joli » (1, 2, 5 × 10ᵏ) pour que `etendue` tienne dans `carreaux` carreaux. */
export function pasJoli(etendue: number, carreaux: number): number {
  const brut = Math.max(1e-6, etendue / carreaux)
  const p = 10 ** Math.floor(Math.log10(brut))
  for (const m of [1, 2, 5, 10]) if (m * p >= brut) return m * p
  return 10 * p
}

/**
 * Vue conseillée : toile (x et y de 0 à la plus grande valeur, origine en bas à gauche, même échelle sur les deux axes) ou
 * points (n de 0 à N, uₙ sur la hauteur).
 */
export function vueSuite(t: number[], mode: Suite['vue'], limite: number | null, nVisibles: number): VueRepere {
  const vals = t.slice(0, Math.max(2, nVisibles + 1)).filter(Number.isFinite)
  if (limite !== null) vals.push(limite)
  const lo = Math.min(0, ...vals)
  const hi = Math.max(0, ...vals)
  if (mode === 'points') {
    const nMax = Math.max(10, nVisibles + 2)
    // Une graduation par rang (jamais de « 0,5 » sur l'axe des n) tant que les rangs tiennent dans la largeur.
    const ex = Math.max(1, pasJoli(nMax + 2, 28))
    const ey = pasJoli(hi - lo || 1, 14)
    // n de −1 à nMax + 1 sur la largeur (32 carreaux), uₙ de lo à hi au milieu de la hauteur (18 carreaux).
    return { ex, ey, cx: -1 * ex + 16 * ex, cy: (lo + hi) / 2 }
  }
  const e = pasJoli(hi - lo || 1, 13)
  // Toile : origine vers le bas (2,5 carreaux au-dessus du bord, la barre du bas n'y touche pas), même unité sur les deux
  // axes ; à gauche (3 carreaux de marge) — ou dans la moitié droite en vue « les deux » (le petit repère (n ; uₙ) est en bas
  // à gauche).
  const gauche = mode === 'deux' ? 17.5 : 3
  return { ex: e, ey: e, cx: lo + (16 - gauche) * e, cy: lo + 6.5 * e }
}

// ---------- tableau de valeurs ----------

export interface TableValeurs {
  genre: 'valeurs'
  id: string
  /** Fonction de la page (id de la courbe). */
  courbe: string
  de: string
  a: string
  pas: string
  /** Images remplies d'office (sinon : tapées par la classe). */
  office: boolean
  /** Placer les points tapés (cochée d'office). */
  placer: boolean
  /** Courbe cachée (les points d'abord, la courbe ensuite). */
  cachee: boolean
  /** Images tapées, par abscisse (clé = rang de la colonne). */
  images: Record<string, string>
  /** Colonne allumée (son point sur la courbe). */
  choisi?: number | null
}

export const COLONNES_MAX = 13

/** Abscisses du tableau (bornes et pas tapés) ; message clair sinon. */
export function abscissesTable(de: string, a: string, pas: string): { ok: true; xs: number[] } | { ok: false; erreur: string } {
  const x0 = lireValeurSimple(de)
  const x1 = lireValeurSimple(a)
  const p = lireValeurSimple(pas)
  if (x0 === null || x1 === null || p === null) return { ok: false, erreur: 'Écrivez trois nombres : de, à et le pas.' }
  if (p <= 0) return { ok: false, erreur: 'Le pas doit être positif.' }
  if (x1 < x0) return { ok: false, erreur: 'La seconde borne doit dépasser la première.' }
  const n = Math.floor((x1 - x0) / p + 1e-9) + 1
  if (n > COLONNES_MAX) return { ok: false, erreur: `Trop de colonnes (${n}) : ${COLONNES_MAX} au plus. Agrandissez le pas.` }
  const xs: number[] = []
  for (let i = 0; i < n; i++) xs.push(Math.round((x0 + i * p) * 1e9) / 1e9)
  return { ok: true, xs }
}

export type JugementImage = { etat: 'vide' } | { etat: 'illisible' } | { etat: 'juste' | 'fausse'; valeur: number }

/** Image tapée par la classe comparée à f(x) (un centième près pour une image qui n'est pas un nombre décimal court). */
export function jugerImage(texte: string | undefined, fx: number): JugementImage {
  if (!texte || !texte.trim()) return { etat: 'vide' }
  const v = lireValeurSimple(texte)
  if (v === null) return { etat: 'illisible' }
  if (!Number.isFinite(fx)) return { etat: 'fausse', valeur: v }
  const tol = Math.max(0.006, 1e-3 * Math.abs(fx))
  return { etat: Math.abs(v - fx) <= tol ? 'juste' : 'fausse', valeur: v }
}

/** Image écrite en LaTeX (exacte quand elle est simple, sinon arrondie au centième). */
export function latexImage(v: number): string {
  if (!Number.isFinite(v)) return '\\text{—}'
  return reconnaitre(v, 1e-9) ?? `\\approx ${String(Math.round(v * 100) / 100).replace('.', '{,}')}`
}

/** Tableau d'une page qui cache la courbe `id`. */
export const courbeCachee = (elements: { genre?: string }[], id: string) => elements.some((e) => e.genre === 'valeurs' && (e as TableValeurs).courbe === id && (e as TableValeurs).cachee)

/** Vue conseillée pour un tableau de valeurs : les points (x ; f(x)) au-dessus du tableau posé en bas de la page. */
export function vueValeurs(xs: number[], ys: number[]): VueRepere {
  const fy = ys.filter(Number.isFinite)
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)]
  const [y0, y1] = fy.length ? [Math.min(0, ...fy), Math.max(0, ...fy)] : [-1, 1]
  const ex = pasJoli(Math.max(1, x1 - x0) + 2, 20)
  const ey = pasJoli(Math.max(1, y1 - y0), 9)
  // Milieu des abscisses au centre ; milieu des ordonnées à 260 px du haut (la bande libre au-dessus du tableau).
  return { ex, ey, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 - (100 / 40) * ey }
}

/**
 * Cadrage d'un tableau de valeurs (« Cadrer la vue » et cadrage de départ) : les images f(x) ET les points faux tapés par la
 * classe (placés quand « Placer les points tapés » est coché), tous au-dessus du tableau — une image fausse très basse ne
 * passe jamais derrière lui.
 */
export function cadrageValeurs(t: Pick<TableValeurs, 'office' | 'placer' | 'images'>, xs: number[], f: (x: number) => number): VueRepere {
  const ys = xs.map(f)
  if (!t.office && t.placer)
    xs.forEach((x, i) => {
      const j = jugerImage(t.images[String(i)], f(x))
      if (j.etat === 'fausse' && Number.isFinite(j.valeur)) ys.push(j.valeur)
    })
  return vueValeurs(xs, ys)
}
