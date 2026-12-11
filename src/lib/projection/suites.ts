/**
 * Suites et tableau de valeurs relié à la courbe (planche 3 de « projection 2 », validée le 29/11/2026), PUR :
 * - SUITE : uₙ₊₁ = f(uₙ) (« 0,7u+3 », « un » ou « u » pour uₙ, virgule décimale) avec u₀, ou forme explicite (« 2×1,5^n ») ;
 *   termes en points (n ; uₙ), toile d'araignée entre y = f(x) et y = x, UN PAS PAR CLIC (« Terme suivant »), limite
 *   (point fixe, quand la suite converge) ; PLUSIEURS suites sur la même page (u, v, w, t ; 08/12/2026) : noms, couleurs,
 *   formes, points d'un même rang écartés, tableau des termes côte à côte ;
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
  /** Nom (u, v, w, t) ; absent sur une page d'avant = u. Plusieurs suites sur la même page (08/12/2026). */
  nom?: NomSuite
  /** Cachée (œil) : ni dessinée, ni dans la légende, ni dans le tableau des termes. */
  cachee?: boolean
  /** Toile de CETTE suite quand la page en a plusieurs (une seule à la fois ; une suite seule suit `vue`, comme avant). */
  toile?: boolean
}

export const N_MAX = 40

// ---------- plusieurs suites sur la même page (demande du professeur, 08/12/2026) ----------

/** Noms des suites d'une page, dans l'ordre où on les ajoute (quatre au plus). */
export const NOMS_SUITES = ['u', 'v', 'w', 't'] as const
export type NomSuite = (typeof NOMS_SUITES)[number]
export const SUITES_MAX = NOMS_SUITES.length
/** Forme des points de chaque suite : deux suites au même rang ne se confondent jamais. */
export type FormeSuite = 'rond' | 'carre' | 'triangle' | 'losange'
export const FORMES_SUITES: Record<NomSuite, FormeSuite> = { u: 'rond', v: 'carre', w: 'triangle', t: 'losange' }
/** Couleurs des suites : la palette des courbes du traceur, dans le même ordre (bleu, rouge, vert, noir). */
export const PALETTE_SUITES = ['#1d52a8', '#b23a3a', '#2f7a4f', '#182430']

/** Nom d'une suite (u pour une page d'avant, sans nom). */
export const nomSuite = (s: { nom?: string }): NomSuite => ((NOMS_SUITES as readonly string[]).includes(s.nom ?? '') ? (s.nom as NomSuite) : 'u')
export const formeSuite = (s: { nom?: string }): FormeSuite => FORMES_SUITES[nomSuite(s)]
/** Premier nom pas encore pris sur la page ; null quand les quatre le sont. */
export const nomLibre = (suites: { nom?: string }[]): NomSuite | null => NOMS_SUITES.find((n) => !suites.some((s) => nomSuite(s) === n)) ?? null
/** Couleur d'une nouvelle suite : la première de la palette pas encore prise. */
export const couleurLibreSuite = (suites: { couleur: string }[]): string => PALETTE_SUITES.find((c) => !suites.some((s) => s.couleur.toLowerCase() === c)) ?? PALETTE_SUITES[suites.length % PALETTE_SUITES.length]

/**
 * Décalage horizontal (px) des points d'un même rang n : ceux de suites différentes qui se toucheraient (ordonnées à moins de
 * `seuil` px) sont écartés de `ecart` px les uns des autres, centrés sur le rang ; un point seul ne bouge pas.
 */
export function decalagesPoints(ys: (number | null)[], seuil = 18, ecart = 10): number[] {
  const res = ys.map(() => 0)
  const ordre = ys.map((y, i) => [y, i] as const).filter((p): p is readonly [number, number] => p[0] !== null && Number.isFinite(p[0])).sort((a, b) => a[0] - b[0])
  let groupe: number[] = []
  const vider = () => {
    const g = [...groupe].sort((a, b) => a - b)
    g.forEach((i, j) => (res[i] = (j - (g.length - 1) / 2) * ecart))
    groupe = []
  }
  ordre.forEach(([y, i], j) => {
    if (groupe.length && y - ordre[j - 1][0] >= seuil) vider()
    groupe.push(i)
  })
  if (groupe.length) vider()
  return res
}

/** Tableau des termes côte à côte : une ligne par rang (0 … le plus grand n montré), une case par suite (null au-delà de son n). */
export function tableauTermes(series: { n: number; t: number[] }[]): { k: number; valeurs: (number | null)[] }[] {
  const nMax = Math.max(-1, ...series.map((s) => s.n))
  const lignes: { k: number; valeurs: (number | null)[] }[] = []
  for (let k = 0; k <= nMax; k++) lignes.push({ k, valeurs: series.map((s) => (k <= s.n && k < s.t.length ? s.t[k] : null)) })
  return lignes
}
export type LectureSuite =
  | { ok: true; recurrence: boolean; dependN: boolean; f: (u: number, n: number) => number; latex: string; u0: number; saisie: string; nom: NomSuite }
  | { ok: false; erreur: string }

/** « un+1 = », « u(n+1)= », « u_{n+1} = » en tête retirés ; uₙ, u_n, u(n), « un » → u (v, w, t de même pour leur suite). */
export function normaliserSuite(s: string, nom: NomSuite = 'u'): { texte: string; explicite: boolean | null } {
  let t = s.trim().replace(/[−–—]/g, '-')
  let explicite: boolean | null = null
  // Une lettre d'une autre suite ne se confond pas avec une fin de mot (« sqrt n » n'est pas « t »).
  const L = nom === 'u' ? '' : '(?<![a-zA-Z])'
  const tete = new RegExp(`^${nom}\\s*(?:_?\\s*\\{?\\s*n\\s*\\+\\s*1\\s*\\}?|\\(\\s*n\\s*\\+\\s*1\\s*\\)|ₙ₊₁)\\s*=`, 'i')
  const teteExpl = new RegExp(`^${nom}\\s*(?:_?\\s*\\{?\\s*n\\s*\\}?|\\(\\s*n\\s*\\)|ₙ)\\s*=`, 'i')
  if (tete.test(t)) {
    t = t.replace(tete, '')
    explicite = false
  } else if (teteExpl.test(t)) {
    t = t.replace(teteExpl, '')
    explicite = true
  }
  t = t
    .replace(new RegExp(`${L}${nom}ₙ`, 'g'), nom)
    .replace(new RegExp(`${L}${nom}\\s*\\(\\s*n\\s*\\)`, 'g'), nom)
    .replace(new RegExp(`${L}${nom}\\s*_\\s*\\{?\\s*n\\s*\\}?`, 'g'), nom)
    .replace(new RegExp(`${L}${nom}\\s*n(?![a-z])`, 'g'), nom)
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

/** Lit la relation de récurrence (ou la forme explicite) et u₀ ; message clair sinon (rien n'est effacé). `nom` : lettre de la suite. */
export function lireSuite(saisie: string, u0Texte: string, mode: ModeAngle = 'rad', nom: NomSuite = 'u'): LectureSuite {
  const { texte, explicite } = normaliserSuite(saisie, nom)
  if (!texte) return { ok: false, erreur: `Écrivez la relation, par exemple « 0,7${nom} + 3 ».` }
  // « uₙ₊₁ = … » tapé dans la case de v : ce n'est pas la tête de cette suite.
  const autreTete = /^([uvwt])\s*(?:_?\s*\{?\s*n\s*(?:\+\s*1\s*)?\}?|\(\s*n\s*(?:\+\s*1\s*)?\)|ₙ₊₁|ₙ)\s*=/i.exec(texte)
  if (autreTete && autreTete[1].toLowerCase() !== nom) return { ok: false, erreur: `Cette case est celle de la suite ${nom} : écrivez ${nom} pour le terme (« 1,2${nom} ») et n pour le rang.` }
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
  if (avecX) return { ok: false, erreur: `Écrivez ${nom} pour le terme (« 0,7${nom} + 3 ») et n pour le rang, pas x.` }
  const autres = [...lettres].filter((l) => l !== nom && l !== 'n')
  if (autres.length) {
    const l = autres[0]
    if ((NOMS_SUITES as readonly string[]).includes(l)) return { ok: false, erreur: `Lettre ${l} : cette case est celle de la suite ${nom}. Écrivez ${nom} pour le terme (« 1,2${nom} ») et n pour le rang.` }
    return { ok: false, erreur: `Lettre inconnue : ${l}. Seules ${nom} (le terme) et n (le rang) sont permises.` }
  }
  const recurrence = lettres.has(nom) && explicite !== true
  if (lettres.has(nom) && explicite === true) return { ok: false, erreur: 'Une forme explicite s’écrit avec n seulement (« 2 × 1,5^n »).' }
  const F = compilerXY(arbre, mode, {}, nom, 'n')
  const f = (u: number, n: number) => F(n, u)
  const latexDroite = enLatex(renommer(renommer(arbre, nom, `${nom}_n`), 'n', 'n'), mode, { fractions: true })
  if (!recurrence) return { ok: true, recurrence: false, dependN: true, f, latex: `${nom}_n = ${latexDroite}`, u0: f(0, 0), saisie: texte, nom }
  const u0 = lireValeurSimple(u0Texte)
  if (u0 === null) return { ok: false, erreur: `Écrivez le premier terme ${nom}₀ (un nombre).` }
  return { ok: true, recurrence: true, dependN: lettres.has('n'), f, latex: `${nom}_{n+1} = ${latexDroite}`, u0, saisie: texte, nom }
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

/** Valeur d'un terme : exacte quand elle a au plus deux décimales, sinon arrondie au centième (« ≈ ») ; null s'il n'existe pas. */
export function valeurTerme(v: number): { exact: boolean; tex: string } | null {
  if (!Number.isFinite(v)) return null
  const r2 = Math.round(v * 100) / 100
  const exact = Math.abs(v - r2) < 1e-9 * Math.max(1, Math.abs(v))
  return { exact, tex: String(r2 === 0 ? 0 : r2).replace('.', '{,}') }
}

/** « u_3 \approx 7{,}26 » : terme exact quand il a au plus deux décimales, sinon arrondi au centième. */
export function latexTerme(k: number, v: number, nom: NomSuite = 'u'): string {
  const t = valeurTerme(v)
  if (!t) return `${nom}_{${k}} \\text{ n’existe pas}`
  return `${nom}_{${k}} ${t.exact ? '=' : '\\approx'} ${t.tex}`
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
  return vueDepuisValeurs(vals, mode, nVisibles)
}

/** Plusieurs suites en points sur le même repère : leurs valeurs montrées (et leurs limites) tiennent toutes dans la vue. */
export function vueSuites(ts: number[][], limites: (number | null)[], nVisibles: number): VueRepere {
  const vals: number[] = []
  for (const t of ts) vals.push(...t.slice(0, Math.max(2, nVisibles + 1)).filter(Number.isFinite))
  for (const l of limites) if (l !== null) vals.push(l)
  return vueDepuisValeurs(vals, 'points', nVisibles)
}

function vueDepuisValeurs(vals: number[], mode: Suite['vue'], nVisibles: number): VueRepere {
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
export const courbeCachee = (elements: { genre?: string }[], id: string) =>
  elements.some((e) => (e.genre === 'valeurs' && (e as TableValeurs).courbe === id && (e as TableValeurs).cachee) || (e.genre === 'courbe' && (e as { id?: string }).id === id && (e as { masquee?: unknown }).masquee === true))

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
