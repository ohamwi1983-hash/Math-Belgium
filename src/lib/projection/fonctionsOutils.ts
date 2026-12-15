/**
 * Traceur 2D de l'écran blanc « repère », lot 3 du 11/12/2026 (décision du professeur : toutes les propositions retenues), PUR
 * (aucun React, aucun canvas) :
 * - TRANSFORMER UNE COURBE (4e, « Caractéristiques d'une fonction et fonctions de référence ») : f(x − a) + b, −f(x), f(−x), k·f(x),
 *   |f(x)| ; a, b, k sont des curseurs animables (les paramètres du traceur enrichi) ; l'originale reste en gris, un point
 *   caractéristique et son image sont reliés par une flèche (vecteur de la translation ; flèche perpendiculaire à l'axe pour une
 *   symétrie, verticale pour l'étirement et la valeur absolue) ; expression de la transformée écrite ;
 * - RÉCIPROQUE (6e, « Fonctions réciproques & cyclométriques ») : f⁻¹ par symétrie par rapport à y = x, point M(a ; f(a)) mobile et
 *   son symétrique M′(f(a) ; a) ; seulement là où f est bijective (sinon : « f n'est pas bijective sur … » et des intervalles
 *   proposés pour la restreindre) ;
 * - FONCTION PAR MORCEAUX (5e (6h), « Continuité ») : « x² si x < 1 ; 2x − 1 sinon », points pleins / creux aux raccords, continuité
 *   dite en chaque raccord (limites à gauche, à droite et valeur, exactes quand elles sont simples) ;
 * - CERCLE ET SINUSOÏDE LIÉS (5e, trigonométrie) : un point tourne sur le cercle trigonométrique, la courbe de sin (ou cos) se
 *   déroule jusqu'à x, pointillé de liaison, graduations en radians ;
 * - NOMS DES AXES (problèmes en contexte) : « temps (s) », « hauteur (m) » au bout des axes.
 * Toute animation est une DONNÉE (`debut`) : chaque fenêtre calcule la même valeur au même instant (deux écrans). Lecture
 * tolérante : un élément abîmé est ignoré (ni dessin, ni étiquette, ni note), jamais une erreur.
 */
import { analyser, enLatex, evaluer } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { depuisPxX, depuisPxY, echantillonner, extremums, lireFonction, NOMS_COURBES, sansPrefixe, versPxX, versPxY, xMax, xMin } from './traceur'
import type { Fonction, Polyligne, Repere } from './traceur'
import { estAnimee, fonctionCourbe, parametresDe, reconnaitre, substituer, valeursCourbe } from './traceurEnrichi'
import type { Parametre } from './traceurEnrichi'
import type { Courbe, ElementAnnotation, PageBlanche, VueRepere } from './annotations'
import { repereVue } from './vue'
import type { StyleTrait } from './stylesTrait'

const fini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const genreDe = (e: unknown) => (e && typeof e === 'object' ? (e as { genre?: unknown }).genre : undefined)
const parametreLisible = (p: unknown): p is Parametre =>
  !!p && typeof p === 'object' && fini((p as Parametre).v) && fini((p as Parametre).min) && fini((p as Parametre).max) && fini((p as Parametre).pas) && (p as Parametre).pas > 0 && (p as Parametre).max >= (p as Parametre).min

// ---------- nombres ----------

const approx = (v: number, d = 2) => {
  const q = 10 ** d
  const w = Math.round(v * q) / q
  return String(w === 0 ? 0 : w).replace('.', '{,}')
}
/** LaTeX d'un nombre : forme exacte reconnue (entier, décimal court, fraction, multiple de π, racine), sinon « ≈ » à 0,01. */
export function latexValeur(v: number, tol = 1e-9): string {
  if (v === Infinity) return '+\\infty'
  if (v === -Infinity) return '-\\infty'
  return reconnaitre(v, tol) ?? `\\approx ${approx(v)}`
}
/** LaTeX d'un nombre sans « ≈ » (arrondi à 0,01 si non reconnu) : pour les écritures « x − 2 ». */
const latexSimple = (v: number) => reconnaitre(v, 1e-9) ?? approx(v)
/** Texte simple (notes) : « 2,5 », « −1 ». */
export const texteValeur = (v: number, d = 2) => {
  if (v === Infinity) return '+∞'
  if (v === -Infinity) return '−∞'
  const q = 10 ** d
  const w = Math.round(v * q) / q
  return String(w === 0 ? 0 : w).replace('.', ',').replace('-', '−')
}
/** Texte exact d'un nombre à remettre dans une case (« π/2 », « 2π/3 », « −0,5 », « √2 ») ; arrondi à 0,01 sinon. */
export function texteExact(v: number): string {
  const r = reconnaitre(v, 1e-9)
  if (r === null) return texteValeur(v)
  return r
    .replace(/^(-?)\\frac\{([^}]*)\}\{([^}]*)\}$/, '$1$2/$3')
    .replace(/\\pi/g, 'π')
    .replace(/\\sqrt\{([^}]*)\}/g, '√$1')
    .replace(/\{,\}/g, ',')
    .replace(/[{}\\]/g, '')
    .replace(/^-/, '−')
}
/** Valeur tapée (« 1/2 », « π », « −√2 ») : nombre ou message. */
export function lireNombre(t: string): number | null {
  const s = t.replace(/[−–—]/g, '-').trim()
  if (!s) return null
  try {
    const v = evaluer(analyser(s), 'rad', 0)
    return Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}
/** Noms déjà pris sur la page (courbes, fonctions par morceaux, transformées) : un nouveau nom ne les reprend pas. */
export function nomsPris(elements: ElementAnnotation[]): Set<string> {
  const s = new Set<string>()
  for (const e of elements) {
    const g = genreDe(e)
    if (g === 'courbe' || g === 'parMorceaux' || g === 'transformee') {
      const n = (e as { nom?: unknown }).nom
      if (typeof n === 'string') s.add(n)
    }
  }
  return s
}
export function nomLibre(elements: ElementAnnotation[], prefere: string[] = NOMS_COURBES): string {
  const pris = nomsPris(elements)
  return prefere.find((n) => !pris.has(n)) ?? `f${pris.size + 1}`
}

// =====================================================================================================================
// 1. TRANSFORMER UNE COURBE
// =====================================================================================================================

export type SorteTransformation = 'translation' | 'symetrieX' | 'symetrieY' | 'etirement' | 'valeurAbsolue'
/** Sortes, dans l'ordre du panneau ; écriture (LaTeX) et nom du cours (4e, tableau « Une autre notation possible »). */
export const SORTES_TRANSFORMATION: { sorte: SorteTransformation; latex: string; nom: string }[] = [
  { sorte: 'translation', latex: 'f(x-a)+b', nom: 'translation' },
  { sorte: 'symetrieX', latex: '-f(x)', nom: 'symétrie d’axe Ox' },
  { sorte: 'symetrieY', latex: 'f(-x)', nom: 'symétrie d’axe Oy' },
  { sorte: 'etirement', latex: 'k\\cdot f(x)', nom: 'étirement / compression vertical' },
  { sorte: 'valeurAbsolue', latex: '\\left|f(x)\\right|', nom: 'valeur absolue' },
]

/** Transformée d'une courbe y = f(x) de la page (l'originale reste en gris tant que la transformée existe). */
export interface Transformee {
  genre: 'transformee'
  id: string
  /** Id de la courbe originale. */
  courbe: string
  /** Pas « sorte » : ce champ des courbes (et des paramètres animés) a un autre sens. */
  transformation: SorteTransformation
  /** a, b (translation), k (étirement) : curseurs du traceur enrichi, animables ; {} pour les symétries et la valeur absolue. */
  params: Record<string, Parametre>
  animation?: { nom: string; debut: number } | null
  /** Abscisse du point choisi sur l'originale (glissé au doigt) ; absente = point caractéristique trouvé seul (sommet…). */
  point?: number | null
  /** Nom de la transformée (g, h…) et sa couleur (celle de l'originale, qui passe en gris). */
  nom: string
  couleur: string
}

export const GRIS_ORIGINALE = '#9aa3ab'
export const COULEUR_FLECHE = '#b65c1f'

export function paramsTransformation(sorte: SorteTransformation): Record<string, Parametre> {
  if (sorte === 'translation')
    return {
      a: { v: 2, min: -5, max: 5, pas: 0.5 },
      b: { v: 1, min: -5, max: 5, pas: 0.5 },
    }
  if (sorte === 'etirement') return { k: { v: 2, min: -3, max: 3, pas: 0.25 } }
  return {}
}

const SORTES = SORTES_TRANSFORMATION.map((s) => s.sorte)
export const transformeeLisible = (e: unknown): e is Transformee => {
  if (genreDe(e) !== 'transformee') return false
  const t = e as Partial<Transformee>
  if (typeof t.courbe !== 'string' || !SORTES.includes(t.transformation as SorteTransformation) || !t.params || typeof t.params !== 'object') return false
  const besoin = t.transformation === 'translation' ? ['a', 'b'] : t.transformation === 'etirement' ? ['k'] : []
  return besoin.every((n) => parametreLisible(t.params![n]))
}

/** Valeurs de a, b, k à l'instant donné (animation comprise). */
export function valeursTransformee(t: Transformee, maintenant = Date.now()): { a: number; b: number; k: number } {
  const v = valeursCourbe(t, maintenant) ?? {}
  return { a: v.a ?? 0, b: v.b ?? 0, k: v.k ?? 1 }
}

export function fonctionTransformee(f: Fonction, sorte: SorteTransformation, v: { a: number; b: number; k: number }): Fonction {
  switch (sorte) {
    case 'translation':
      return (x) => f(x - v.a) + v.b
    case 'symetrieX':
      return (x) => -f(x)
    case 'symetrieY':
      return (x) => f(-x)
    case 'etirement':
      return (x) => v.k * f(x)
    case 'valeurAbsolue':
      return (x) => Math.abs(f(x))
  }
}

/** Image d'un point (x ; y) de l'originale par la transformation. */
export function imagePoint(sorte: SorteTransformation, v: { a: number; b: number; k: number }, [x, y]: [number, number]): [number, number] {
  switch (sorte) {
    case 'translation':
      return [x + v.a, y + v.b]
    case 'symetrieX':
      return [x, -y]
    case 'symetrieY':
      return [-x, y]
    case 'etirement':
      return [x, v.k * y]
    case 'valeurAbsolue':
      return [x, Math.abs(y)]
  }
}

const memoPoints = new Map<string, number>()
/**
 * Point caractéristique de l'originale (abscisse) : le sommet / l'extremum visible le plus proche du centre de la vue, sinon
 * x = 0 (point d'inflexion de x³, début du domaine de √x), x = 1, x = −1, enfin le centre de la vue.
 */
export function abscisseCaracteristique(f: Fonction, r: Repere, cle = ''): number {
  const k = `${cle}|${r.ex}|${r.ey}|${r.cx ?? 0}|${r.cy ?? 0}`
  const m = memoPoints.get(k)
  if (m !== undefined) return m
  const [u, v] = [xMin(r), xMax(r)]
  const centre = (u + v) / 2
  const visible = (x: number) => {
    const y = f(x)
    if (!Number.isFinite(y)) return false
    const py = versPxY(y, r)
    return py > 20 && py < 700 && x > u && x < v
  }
  let res: number | null = null
  const ex = extremums(f, u, v, 1280).filter((p) => visible(p.x))
  if (ex.length) res = ex.reduce((a, b) => (Math.abs(b.x - centre) < Math.abs(a.x - centre) ? b : a)).x
  if (res === null) res = [0, 1, -1].find(visible) ?? null
  if (res === null) res = Math.round(centre)
  if (memoPoints.size > 80) memoPoints.delete(memoPoints.keys().next().value as string)
  memoPoints.set(k, res)
  return res
}

/** Remplace la variable x par un nœud (écriture de f(x − a), f(−x)). */
function remplacerX(n: Noeud, par: Noeud): Noeud {
  const s = (m: Noeud) => remplacerX(m, par)
  switch (n.t) {
    case 'var':
      return par
    case 'par':
    case 'neg':
      return { t: n.t, a: s(n.a) }
    case 'pow':
      return { t: 'pow', a: s(n.a), b: s(n.b) }
    case 'fn':
      return { t: 'fn', nom: n.nom, a: s(n.a) }
    case 'bin':
      return { t: 'bin', op: n.op, a: s(n.a), b: s(n.b) }
    default:
      return n
  }
}
const noeudNb = (v: number): Noeud => {
  const w = Math.round(v * 1e6) / 1e6
  return { t: 'nb', v: Math.abs(w), src: String(Math.abs(w)) }
}
/** Un seul « terme » (pas de + ou − au premier niveau) : −terme et k·terme s'écrivent sans parenthèses. */
const unTerme = (n: Noeud) => n.t === 'var' || n.t === 'nb' || n.t === 'param' || n.t === 'cst' || n.t === 'pow' || n.t === 'fn' || n.t === 'par'

/** « − 2 » / « + 1,5 » (signe compris), vide pour 0. */
const plusMoins = (v: number) => (Math.abs(v) < 1e-12 ? '' : ` ${v > 0 ? '+' : '-'} ${latexSimple(Math.abs(v))}`)

/** Écritures de la transformée : « g(x) = f(x − 2) + 1 » et, quand la courbe se lit, « = (x − 2)² + 1 ». */
export function latexTransformee(t: Transformee, c: Courbe, mode: ModeAngle, maintenant = Date.now()): { notation: string; explicite: string | null } {
  const v = valeursTransformee(t, maintenant)
  const f = c.nom
  let notation: string
  switch (t.transformation) {
    case 'translation':
      notation = `${f}(x${plusMoins(-v.a)})${plusMoins(v.b)}`
      break
    case 'symetrieX':
      notation = `-${f}(x)`
      break
    case 'symetrieY':
      notation = `${f}(-x)`
      break
    case 'etirement':
      notation = Math.abs(v.k - 1) < 1e-12 ? `${f}(x)` : Math.abs(v.k + 1) < 1e-12 ? `-${f}(x)` : `${latexSimple(v.k)}\\,${f}(x)`
      break
    case 'valeurAbsolue':
      notation = `\\left|${f}(x)\\right|`
      break
  }
  let explicite: string | null = null
  try {
    const n = substituer(analyser(sansPrefixe(c.saisie), { variable: true, parametres: true }), valeursCourbe(c, maintenant) ?? {})
    const lx = (m: Noeud) => enLatex(m, mode, { fractions: true })
    switch (t.transformation) {
      case 'translation': {
        const inner = Math.abs(v.a) < 1e-12 ? n : remplacerX(n, { t: 'par', a: { t: 'bin', op: v.a > 0 ? '-' : '+', a: { t: 'var' }, b: noeudNb(v.a) } })
        // Constante finale réunie avec b : (x − 2)² − 1 + 1 s'écrit (x − 2)².
        if (Math.abs(v.b) > 1e-12 && inner.t === 'bin' && (inner.op === '+' || inner.op === '-') && inner.b.t === 'nb') {
          const k = Math.round(((inner.op === '+' ? 1 : -1) * inner.b.v + v.b) * 1e9) / 1e9
          explicite = `${lx(inner.a)}${plusMoins(k)}`
        } else explicite = `${lx(inner)}${plusMoins(v.b)}`
        break
      }
      case 'symetrieX':
        explicite = n.t === 'neg' ? lx(n.a) : unTerme(n) ? `-${lx(n)}` : `-\\left(${lx(n)}\\right)`
        break
      case 'symetrieY':
        explicite = lx(remplacerX(n, { t: 'par', a: { t: 'neg', a: { t: 'var' } } }))
        break
      case 'etirement':
        explicite = Math.abs(v.k - 1) < 1e-12 ? lx(n) : `${Math.abs(v.k + 1) < 1e-12 ? '-' : `${latexSimple(v.k)}\\,`}${unTerme(n) ? lx(n) : `\\left(${lx(n)}\\right)`}`
        break
      case 'valeurAbsolue':
        explicite = `\\left|${lx(n)}\\right|`
        break
    }
  } catch {
    explicite = null
  }
  return { notation: `${t.nom}(x) = ${notation}`, explicite }
}

export type ResultatTransformee =
  | {
      ok: true
      f: Fonction
      g: Fonction
      /** Point choisi P sur l'originale et son image P′. */
      P: [number, number]
      Q: [number, number]
      valeurs: { a: number; b: number; k: number }
      originale: Courbe
    }
  | { ok: false; erreur: string }

/** Tout ce qu'il faut pour dessiner / écrire une transformée (courbe retirée, P non défini : message). */
export function calculerTransformee(t: Transformee, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): ResultatTransformee {
  const c = elements.find((e): e is Courbe => e.genre === 'courbe' && e.id === t.courbe)
  const f = c ? fonctionCourbe(c, page, maintenant) : null
  if (!c || !f) return { ok: false, erreur: 'La courbe d’origine a été retirée.' }
  const valeurs = valeursTransformee(t, maintenant)
  const g = fonctionTransformee(f, t.transformation, valeurs)
  const r = repereVue(page)
  const x0 = fini(t.point) ? t.point : abscisseCaracteristique(f, r, `${c.saisie}|${JSON.stringify(valeursCourbe(c, maintenant) ?? {})}`)
  const y0 = f(x0)
  if (!Number.isFinite(y0)) return { ok: false, erreur: `${c.nom} n’est pas définie en x = ${texteValeur(x0)} : glissez le point ailleurs sur la courbe.` }
  const P: [number, number] = [x0, y0]
  return { ok: true, f, g, P, Q: imagePoint(t.transformation, valeurs, P), valeurs, originale: c }
}

const latexPoint = (nom: string, [x, y]: [number, number]) => `${nom}\\left(${latexValeur(x).replace('\\approx ', '')}\\,;\\,${latexValeur(y).replace('\\approx ', '')}\\right)`
export const latexPointNomme = latexPoint

/** Écriture de la flèche : vecteur de la translation, « symétrie d'axe Ox »… */
export function latexFleche(t: Transformee, v: { a: number; b: number; k: number }): string {
  switch (t.transformation) {
    case 'translation':
      return `\\vec{v}\\left(${latexSimple(v.a)}\\,;\\,${latexSimple(v.b)}\\right)`
    case 'symetrieX':
      return '\\text{symétrie d’axe } Ox'
    case 'symetrieY':
      return '\\text{symétrie d’axe } Oy'
    case 'etirement':
      return `y \\mapsto ${latexSimple(v.k)}\\,y`
    case 'valeurAbsolue':
      return 'y \\mapsto |y|'
  }
}

// =====================================================================================================================
// 2. RÉCIPROQUE
// =====================================================================================================================

/** Réciproque d'une courbe y = f(x) de la page, sur l'intervalle où elle est bijective. */
export interface Reciproque {
  genre: 'reciproque'
  id: string
  courbe: string
  /** Restriction tapée (« 0 », « π/2 », « » = bord de la vue, « −∞ » / « +∞ » aussi). */
  de?: string
  jusqua?: string
  /** a : abscisse du point M(a ; f(a)) — curseur animable (aller-retour). */
  params: Record<string, Parametre>
  animation?: { nom: string; debut: number } | null
  couleur: string
}

export const COULEUR_RECIPROQUE = '#0f7c80'
export const COULEUR_DIAGONALE = '#4b5866'

export const reciproqueLisible = (e: unknown): e is Reciproque => {
  if (genreDe(e) !== 'reciproque') return false
  const r = e as Partial<Reciproque>
  return typeof r.courbe === 'string' && !!r.params && parametreLisible(r.params.a) && (r.de === undefined || typeof r.de === 'string') && (r.jusqua === undefined || typeof r.jusqua === 'string')
}

/** Borne tapée : « » = bord, « −∞ », « +∞ », « inf », sinon un nombre ; null si illisible. */
export function lireBorne(t: string | undefined, bord: number): number | null {
  const s = (t ?? '').replace(/\s/g, '').replace(/[−–—]/g, '-').toLowerCase()
  if (!s) return bord
  if (/^[-]?(∞|inf|infini)$/.test(s)) return s.startsWith('-') ? -Infinity : bord
  if (/^\+(∞|inf|infini)$/.test(s)) return Infinity
  return lireNombre(s)
}

export interface Morceau1 {
  /** Extrémités (abscisses) et images extrêmes d'un morceau continu et strictement monotone. */
  u: number
  v: number
  ymin: number
  ymax: number
  sens: 1 | -1
}

export type Bijection =
  | { ok: true; morceaux: Morceau1[]; sens: 'croissante' | 'decroissante' | 'mixte' }
  | { ok: false; raison: string; tournants: number[]; constante?: boolean }

/** f saute-t-elle entre x0 et x1 (discontinuité, asymptote) ? Bissection vers le plus grand écart. */
function saute(f: Fonction, x0: number, x1: number): boolean {
  let [a, b] = [x0, x1]
  let [fa, fb] = [f(a), f(b)]
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2
    const fm = f(m)
    if (!Number.isFinite(fm)) return true
    if (Math.abs(fm - fa) > Math.abs(fb - fm)) [b, fb] = [m, fm]
    else [a, fa] = [m, fm]
  }
  return Math.abs(fb - fa) > 1e-6 * (1 + Math.abs(fa))
}

/**
 * f est-elle bijective (de [u ; v] sur son image) ? Échantillons fins ; morceaux continus (coupés aux trous du domaine et aux
 * sauts) ; chacun doit être strictement monotone, et leurs images deux à deux disjointes (1/x sur [−8 ; 8] privé de 0 : oui).
 * Sinon : les abscisses où f change de sens (« tournants »), pour proposer des intervalles où la restreindre.
 */
export function analyserBijection(f: Fonction, u: number, v: number, n = 3000): Bijection {
  if (!(v > u)) return { ok: false, raison: 'L’intervalle est vide.', tournants: [] }
  const xs: number[] = []
  const ys: number[] = []
  for (let i = 0; i <= n; i++) {
    const x = u + ((v - u) * i) / n
    xs.push(x)
    ys.push(f(x))
  }
  const morceaux: Morceau1[] = []
  const tournants: number[] = []
  let debut = -1
  let sens: 0 | 1 | -1 = 0
  let constante = false
  const fermer = (fin: number) => {
    if (debut < 0) return
    if (fin > debut) {
      let [mn, mx] = [Infinity, -Infinity]
      for (let k = debut; k <= fin; k++) {
        mn = Math.min(mn, ys[k])
        mx = Math.max(mx, ys[k])
      }
      morceaux.push({ u: xs[debut], v: xs[fin], ymin: mn, ymax: mx, sens: sens === -1 ? -1 : 1 })
    }
    debut = -1
    sens = 0
  }
  for (let i = 0; i <= n; i++) {
    if (!Number.isFinite(ys[i])) {
      fermer(i - 1)
      continue
    }
    if (debut < 0) {
      debut = i
      sens = 0
      continue
    }
    const d = ys[i] - ys[i - 1]
    const echelle = 1e-12 * (1 + Math.abs(ys[i]))
    if (Math.abs(d) > 1e3 * (1 + Math.abs(ys[i - 1])) || (sens !== 0 && Math.sign(d) !== sens && saute(f, xs[i - 1], xs[i]))) {
      // Saut : un nouveau morceau commence.
      fermer(i - 1)
      debut = i
      continue
    }
    if (Math.abs(d) <= echelle) {
      constante = true
      continue
    }
    const s = d > 0 ? 1 : -1
    if (sens === 0) sens = s
    else if (s !== sens) {
      // Changement de sens : f n'est pas injective ; le tournant est affiné (extremum le plus proche).
      const ex = extremums(f, xs[Math.max(0, i - 2)], xs[Math.min(n, i + 1)], 64)
      tournants.push(ex.length ? ex[0].x : xs[i - 1])
      sens = s
    }
  }
  fermer(n)
  if (constante && !tournants.length && morceaux.every((m) => m.ymax - m.ymin < 1e-9 * (1 + Math.abs(m.ymax))))
    return { ok: false, raison: 'f est constante : tous les réels ont la même image.', tournants: [], constante: true }
  if (constante) return { ok: false, raison: 'f est constante sur une partie de l’intervalle : plusieurs réels y ont la même image.', tournants, constante: true }
  if (tournants.length) return { ok: false, raison: 'f change de sens de variation : deux réels différents ont la même image.', tournants }
  if (!morceaux.length) return { ok: false, raison: 'f n’est définie nulle part sur cet intervalle.', tournants: [] }
  // Images des morceaux deux à deux disjointes ?
  const tries = [...morceaux].sort((a, b) => a.ymin - b.ymin)
  for (let i = 1; i < tries.length; i++)
    if (tries[i].ymin < tries[i - 1].ymax - 1e-9 * (1 + Math.abs(tries[i].ymin))) return { ok: false, raison: 'Deux morceaux de la courbe ont des images communes : deux réels différents ont la même image.', tournants: [] }
  const sensTous = new Set(morceaux.map((m) => m.sens))
  return { ok: true, morceaux, sens: sensTous.size > 1 ? 'mixte' : sensTous.has(1) ? 'croissante' : 'decroissante' }
}

/** Intervalles proposés pour restreindre f (entre deux tournants, bornes « jolies »). */
export function intervallesProposes(u: number, v: number, tournants: number[]): [number, number][] {
  const t = [...new Set(tournants.map((x) => Math.round(x * 1e9) / 1e9))].sort((a, b) => a - b).filter((x) => x > u && x < v)
  const bornes = [u, ...t, v]
  const res: [number, number][] = []
  for (let i = 0; i + 1 < bornes.length && res.length < 4; i++) if (bornes[i + 1] - bornes[i] > 1e-6) res.push([bornes[i], bornes[i + 1]])
  return res
}

/** Intervalle de travail : restriction tapée ∩ ce qui peut se voir (abscisses de la vue ET ordonnées de la vue, puisque f⁻¹
 * échange les deux). */
export function intervalleReciproque(rc: Pick<Reciproque, 'de' | 'jusqua'>, r: Repere): { u: number; v: number; tape: [number, number] } | { erreur: string } {
  const [x0, x1] = [xMin(r), xMax(r)]
  const [y0, y1] = [depuisPxY(720, r), depuisPxY(0, r)]
  const g = Math.min(x0, y0)
  const d = Math.max(x1, y1)
  const de = lireBorne(rc.de, -Infinity)
  const a = lireBorne(rc.jusqua, Infinity)
  if (de === null) return { erreur: `Borne « ${rc.de} » illisible : écrivez un nombre (0, −1/2, π/2) ou laissez vide.` }
  if (a === null) return { erreur: `Borne « ${rc.jusqua} » illisible : écrivez un nombre (0, −1/2, π/2) ou laissez vide.` }
  if (!(a > de)) return { erreur: 'La restriction est vide : la première borne doit être plus petite que la seconde.' }
  const u = Math.max(de, g)
  const v = Math.min(a, d)
  if (!(v > u)) return { erreur: 'La restriction est hors de la vue.' }
  return { u, v, tape: [de, a] }
}

/** Abscisses de [u ; v] où le point (x ; f(x)) se voit (marge de 20 px) : plage du curseur de M ; null si aucune. */
export function plageVisible(f: Fonction, u: number, v: number, r: Repere): [number, number] | null {
  const [y0, y1] = [depuisPxY(700, r), depuisPxY(20, r)]
  const [g, d] = [Math.max(u, depuisPxX(20, r)), Math.min(v, depuisPxX(1260, r))]
  let [a, b] = [Infinity, -Infinity]
  for (let i = 0; i <= 600; i++) {
    const x = g + ((d - g) * i) / 600
    const y = f(x)
    if (Number.isFinite(y) && y >= y0 && y <= y1) {
      a = Math.min(a, x)
      b = Math.max(b, x)
    }
  }
  return b > a ? [a, b] : null
}

/** Curseur de M : la plage visible de f sur [u ; v], posée sur les crans de `pas` (vers l'intérieur). */
export function parametreM(f: Fonction, u: number, v: number, r: Repere, pas: number, prefere?: number): Parametre {
  const p = plageVisible(f, u, v, r) ?? [u, v]
  const arr = (x: number) => Number(x.toFixed(6))
  let min = arr(Math.ceil(p[0] / pas - 1e-9) * pas)
  let max = arr(Math.floor(p[1] / pas + 1e-9) * pas)
  if (!(max > min)) [min, max] = [arr(p[0]), arr(p[1])]
  const v0 = prefere !== undefined && prefere >= min && prefere <= max ? prefere : arr(Math.round((min + (max - min) * 0.6) / pas) * pas)
  return { v: Math.max(min, Math.min(max, v0)), min, max, pas }
}

export type ResultatReciproque =
  | { ok: true; f: Fonction; u: number; v: number; tape: [number, number]; bij: Extract<Bijection, { ok: true }>; a: number; M: [number, number]; Mp: [number, number]; originale: Courbe; nom: string }
  | { ok: false; erreur: string; u?: number; v?: number; tournants?: number[]; originale?: Courbe }

const memoBij = new Map<string, Bijection>()
export function calculerReciproque(rc: Reciproque, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): ResultatReciproque {
  const c = elements.find((e): e is Courbe => e.genre === 'courbe' && e.id === rc.courbe)
  const f = c ? fonctionCourbe(c, page, maintenant) : null
  if (!c || !f) return { ok: false, erreur: 'La courbe d’origine a été retirée.' }
  const r = repereVue(page)
  const iv = intervalleReciproque(rc, r)
  if ('erreur' in iv) return { ok: false, erreur: iv.erreur, originale: c }
  const cle = `${c.saisie}|${JSON.stringify(valeursCourbe(c, maintenant) ?? {})}|${page.angle}|${iv.u}|${iv.v}`
  let bij = memoBij.get(cle)
  if (!bij) {
    bij = analyserBijection(f, iv.u, iv.v)
    if (memoBij.size > 60) memoBij.delete(memoBij.keys().next().value as string)
    memoBij.set(cle, bij)
  }
  const sur = `[${texteValeur(iv.u)} ; ${texteValeur(iv.v)}]`
  if (!bij.ok) return { ok: false, erreur: `${c.nom} n’est pas bijective sur ${sur} : ${bij.raison.replace(/^f /, `${c.nom} `)}`, u: iv.u, v: iv.v, tournants: bij.tournants, originale: c }
  const p = rc.params.a
  const brute = rc.animation?.nom === 'a' ? (valeursCourbe(rc, maintenant)?.a ?? p.v) : p.v
  // M reste sur la partie gardée (restriction) : là où f est définie.
  let a = borne(brute, iv.u, iv.v)
  if (!Number.isFinite(f(a))) {
    const m = bij.morceaux.reduce((x, y) => (Math.abs((y.u + y.v) / 2 - a) < Math.abs((x.u + x.v) / 2 - a) ? y : x))
    a = borne(a, m.u, m.v)
  }
  const fa = f(a)
  return { ok: true, f, u: iv.u, v: iv.v, tape: iv.tape, bij, a, M: [a, fa], Mp: [fa, a], originale: c, nom: `${c.nom}^{-1}` }
}

/** Polylignes (px) de f⁻¹ : points (f(x) ; x) de chaque morceau, affinés où ils s'écartent de plus de 5 px. */
export function polylignesReciproque(f: Fonction, morceaux: Morceau1[], r: Repere): Polyligne[] {
  const res: Polyligne[] = []
  const px = (x: number): [number, number] => [borne(versPxX(f(x), r), -4000, 5280), borne(versPxY(x, r), -4000, 4720)]
  for (const m of morceaux) {
    const ligne: Polyligne = []
    const ajouter = (x0: number, x1: number, p0: [number, number], p1: [number, number], prof: number) => {
      if (prof < 10 && Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 5) {
        const xm = (x0 + x1) / 2
        const pm = px(xm)
        if (Number.isFinite(pm[0])) {
          ajouter(x0, xm, p0, pm, prof + 1)
          ajouter(xm, x1, pm, p1, prof + 1)
          return
        }
      }
      ligne.push(p1)
    }
    const N = 600
    let xp = m.u
    let pp = px(m.u)
    if (!Number.isFinite(pp[0])) continue
    ligne.push(pp)
    for (let i = 1; i <= N; i++) {
      const x = m.u + ((m.v - m.u) * i) / N
      const p = px(x)
      if (!Number.isFinite(p[0])) continue
      ajouter(xp, x, pp, p, 0)
      xp = x
      pp = p
    }
    if (ligne.length > 1) res.push(ligne)
  }
  return res
}

// =====================================================================================================================
// 3. FONCTION PAR MORCEAUX
// =====================================================================================================================

/** Un morceau tel qu'il est tapé : expression et condition (« x < 1 », « 1 ≤ x < 3 », « x = 0 », « x ≠ 0 », « sinon »). */
export interface MorceauFonction {
  expr: string
  cond: string
}

export interface ParMorceaux {
  genre: 'parMorceaux'
  id: string
  nom: string
  couleur: string
  epaisseur: number
  morceaux: MorceauFonction[]
  /** « Dire la continuité aux raccords » (décochée d'office). */
  continuite?: boolean
  /** Style du trait (15/12/2026, `stylesTrait.ts`) : absent = trait continu (rendu d'avant). */
  trait?: StyleTrait
}

/** Intervalle : bornes et crochets (fa / fb : borne comprise). [v ; v] = un seul réel. */
export interface Intervalle {
  a: number
  b: number
  fa: boolean
  fb: boolean
}
export type Ensemble = Intervalle[]

export function contient(E: Ensemble, x: number): boolean {
  return E.some((I) => (x > I.a || (I.fa && x === I.a)) && (x < I.b || (I.fb && x === I.b)))
}

/** Ensemble des réels qui vérifient `test`, sachant que `test` ne change qu'en ces bornes. */
export function reconstruire(bornes: number[], test: (x: number) => boolean): Ensemble {
  const p = [...new Set(bornes.filter(Number.isFinite))].sort((a, b) => a - b)
  const out: Ensemble = []
  let cur: { a: number; fa: boolean } | null = null
  const ecart = (l: number, r: number) => (l === -Infinity ? (r === Infinity ? 0 : r - 1) : r === Infinity ? l + 1 : (l + r) / 2)
  const items: ({ t: 'g'; l: number; r: number } | { t: 'p'; v: number })[] = []
  let l = -Infinity
  for (const v of p) {
    items.push({ t: 'g', l, r: v }, { t: 'p', v })
    l = v
  }
  items.push({ t: 'g', l, r: Infinity })
  for (const it of items) {
    if (it.t === 'g') {
      const dedans = test(ecart(it.l, it.r))
      if (dedans && !cur) cur = { a: it.l, fa: false }
      else if (!dedans && cur) {
        out.push({ a: cur.a, fa: cur.fa, b: it.l, fb: true })
        cur = null
      }
    } else {
      const dedans = test(it.v)
      if (dedans && !cur) cur = { a: it.v, fa: true }
      else if (!dedans && cur) {
        out.push({ a: cur.a, fa: cur.fa, b: it.v, fb: false })
        cur = null
      }
    }
  }
  if (cur) out.push({ a: cur.a, fa: cur.fa, b: Infinity, fb: false })
  return out
}
const bornesDe = (E: Ensemble) => E.flatMap((I) => [I.a, I.b])

export type Relation = '<' | '<=' | '>' | '>=' | '=' | '!='
const LATEX_REL: Record<Relation, string> = { '<': '<', '<=': '\\leqslant', '>': '>', '>=': '\\geqslant', '=': '=', '!=': '\\neq' }
const TEXTE_REL: Record<Relation, string> = { '<': '<', '<=': '≤', '>': '>', '>=': '≥', '=': '=', '!=': '≠' }
const INVERSE: Record<Relation, Relation> = { '<': '>', '<=': '>=', '>': '<', '>=': '<=', '=': '=', '!=': '!=' }

export type ConditionLue = { ok: true; ensemble: Ensemble; latex: string; texte: string; sinon: boolean } | { ok: false; erreur: string }

const latexNombreTape = (t: string): string => {
  try {
    return enLatex(analyser(t.replace(/[−–—]/g, '-').trim()), 'rad', { fractions: true })
  } catch {
    return t
  }
}

/** Lit une condition : « x < 1 », « 1 ≤ x < 3 », « x >= −2 », « x = 0 », « x ≠ 0 », « 3 > x », « sinon » / « autrement ». */
export function lireCondition(brut: string): ConditionLue {
  const s0 = brut
    .replace(/[−–—]/g, '-')
    .replace(/[≤⩽]|=</g, '<=')
    .replace(/[≥⩾]|=>/g, '>=')
    .replace(/≠|<>/g, '!=')
    .replace(/\bsi\b/gi, '')
    .trim()
  if (/^(sinon|autrement|ailleurs|ailleurs\s+)$/i.test(s0) || s0 === '')
    return { ok: true, ensemble: [{ a: -Infinity, b: Infinity, fa: false, fb: false }], latex: '\\text{sinon}', texte: 'sinon', sinon: true }
  const parts = s0.split(/(<=|>=|!=|<|>|=)/).map((p) => p.trim())
  const estX = (p: string) => /^x$/i.test(p)
  const illisible = { ok: false as const, erreur: `Condition « ${brut.trim()} » illisible : écrivez par exemple x < 1, x ≥ 1, 1 < x ≤ 3, x = 0, x ≠ 0 ou « sinon ».` }
  const val = (p: string) => {
    const v = lireNombre(p)
    return v === null ? null : { v, tex: latexNombreTape(p), txt: p.replace('.', ',').replace(/-/g, '−') }
  }
  const simple = (rel: Relation, v: number): Ensemble => {
    switch (rel) {
      case '<':
        return [{ a: -Infinity, b: v, fa: false, fb: false }]
      case '<=':
        return [{ a: -Infinity, b: v, fa: false, fb: true }]
      case '>':
        return [{ a: v, b: Infinity, fa: false, fb: false }]
      case '>=':
        return [{ a: v, b: Infinity, fa: true, fb: false }]
      case '=':
        return [{ a: v, b: v, fa: true, fb: true }]
      case '!=':
        return [
          { a: -Infinity, b: v, fa: false, fb: false },
          { a: v, b: Infinity, fa: false, fb: false },
        ]
    }
  }
  if (parts.length === 3) {
    const rel = parts[1] as Relation
    if (estX(parts[0])) {
      const v = val(parts[2])
      if (!v) return illisible
      return { ok: true, ensemble: simple(rel, v.v), latex: `x ${LATEX_REL[rel]} ${v.tex}`, texte: `x ${TEXTE_REL[rel]} ${v.txt}`, sinon: false }
    }
    if (estX(parts[2])) {
      const v = val(parts[0])
      if (!v) return illisible
      return { ok: true, ensemble: simple(INVERSE[rel], v.v), latex: `${v.tex} ${LATEX_REL[rel]} x`, texte: `${v.txt} ${TEXTE_REL[rel]} x`, sinon: false }
    }
    return illisible
  }
  if (parts.length === 5 && estX(parts[2])) {
    const [r1, r2] = [parts[1] as Relation, parts[3] as Relation]
    const a = val(parts[0])
    const b = val(parts[4])
    if (!a || !b) return illisible
    const montant = (r1 === '<' || r1 === '<=') && (r2 === '<' || r2 === '<=')
    const descendant = (r1 === '>' || r1 === '>=') && (r2 === '>' || r2 === '>=')
    if (!montant && !descendant) return illisible
    const [g, d, fg, fd] = montant ? [a.v, b.v, r1 === '<=', r2 === '<='] : [b.v, a.v, r2 === '>=', r1 === '>=']
    if (!(d > g) && !(d === g && fg && fd)) return { ok: false, erreur: `Condition « ${brut.trim()} » : aucun réel ne la vérifie.` }
    return { ok: true, ensemble: [{ a: g, b: d, fa: fg, fb: fd }], latex: `${a.tex} ${LATEX_REL[r1]} x ${LATEX_REL[r2]} ${b.tex}`, texte: `${a.txt} ${TEXTE_REL[r1]} x ${TEXTE_REL[r2]} ${b.txt}`, sinon: false }
  }
  return illisible
}

export interface MorceauLu {
  expr: string
  cond: string
  f: Fonction
  latexExpr: string
  condition: Extract<ConditionLue, { ok: true }>
  /** Où ce morceau s'applique vraiment : sa condition, privée de celles des morceaux d'avant. */
  domaine: Ensemble
}
export type LectureMorceaux = { ok: true; morceaux: MorceauLu[]; latex: string } | { ok: false; erreur: string }

/** Découpe une saisie libre « x² si x < 1 ; 2x − 1 sinon » en morceaux (points-virgules, retours à la ligne, ou « , » suivie
 * d'une espace devant un morceau qui a son « si » / « sinon » — « 0,5x » reste un nombre). */
export function decouperSaisieMorceaux(texte: string): { ok: true; morceaux: MorceauFonction[] } | { ok: false; erreur: string } {
  const t = sansPrefixe(texte.replace(/[−–—]/g, '-').trim())
  let parts = t.split(/[;\n]/)
  if (parts.length === 1) parts = t.split(/,\s+(?=[^,]*\b(?:si|sinon|autrement)\b)/i)
  const res: MorceauFonction[] = []
  for (const p0 of parts) {
    const p = p0.trim()
    if (!p) continue
    let m = /^(.*?)\s*\b(sinon|autrement|ailleurs)\s*$/i.exec(p)
    if (m) {
      res.push({ expr: m[1].trim(), cond: 'sinon' })
      continue
    }
    m = /^(.*?)\s*\bsi\b\s*(.+)$/i.exec(p)
    if (m) {
      res.push({ expr: m[1].trim(), cond: m[2].trim() })
      continue
    }
    return { ok: false, erreur: `« ${p} » : chaque morceau s’écrit « expression si condition » (ou « expression sinon »), par exemple x² si x < 1 ; 2x − 1 sinon.` }
  }
  if (!res.length) return { ok: false, erreur: 'Écrivez au moins un morceau, par exemple x² si x < 1 ; 2x − 1 sinon.' }
  return { ok: true, morceaux: res }
}

/** La saisie ressemble-t-elle à une fonction par morceaux (« si » ou « sinon ») ? */
export const ressembleMorceaux = (t: string) => /\b(si|sinon)\b/i.test(t)

/** Texte d'une fonction par morceaux (pour la remettre dans la case) : « x^2 si x < 1 ; 2x - 1 sinon ». */
export const texteMorceaux = (m: MorceauFonction[]) => m.map((p) => (/^sinon$/i.test(p.cond.trim()) ? `${p.expr} sinon` : `${p.expr} si ${p.cond}`)).join(' ; ')

/** Lit les morceaux : expressions (parseur de la calculatrice), conditions, domaines effectifs. */
export function lireMorceaux(morceaux: MorceauFonction[], mode: ModeAngle): LectureMorceaux {
  if (!Array.isArray(morceaux) || !morceaux.length) return { ok: false, erreur: 'Aucun morceau.' }
  const lus: MorceauLu[] = []
  const conds: Ensemble[] = []
  for (const [i, m] of morceaux.entries()) {
    const n = morceaux.length > 1 ? `Morceau ${i + 1} : ` : ''
    if (typeof m?.expr !== 'string' || typeof m?.cond !== 'string') return { ok: false, erreur: `${n}morceau abîmé.` }
    if (!m.expr.trim()) return { ok: false, erreur: `${n}il manque l’expression (avant « si »).` }
    const lettres = parametresDe(m.expr)
    if (lettres.length) return { ok: false, erreur: `${n}lettre « ${lettres[0]} » : une fonction par morceaux s’écrit avec x et des nombres.` }
    const l = lireFonction(m.expr, mode)
    if (!l.ok) return { ok: false, erreur: `${n}${l.erreur}` }
    const c = lireCondition(m.cond)
    if (!c.ok) return { ok: false, erreur: `${n}${c.erreur}` }
    if (c.sinon && i < morceaux.length - 1) return { ok: false, erreur: `${n}« sinon » vient en dernier.` }
    const avant = [...conds]
    const domaine = reconstruire([...bornesDe(c.ensemble), ...avant.flatMap(bornesDe)], (x) => contient(c.ensemble, x) && !avant.some((E) => contient(E, x)))
    conds.push(c.ensemble)
    lus.push({ expr: m.expr, cond: m.cond, f: l.f, latexExpr: l.latex, condition: c, domaine })
  }
  const latex = `\\begin{cases} ${lus.map((m) => `${m.latexExpr} & ${m.condition.sinon ? '\\text{sinon}' : `\\text{si } ${m.condition.latex}`}`).join(' \\\\ ')} \\end{cases}`
  return { ok: true, morceaux: lus, latex }
}

/** f(x) : le premier morceau dont la condition est vérifiée ; NaN si aucun. */
export function evaluerMorceaux(lus: MorceauLu[], x: number): number {
  for (const m of lus) if (contient(m.domaine, x)) return m.f(x)
  return NaN
}

/** Limite de g en c d'un côté (s = −1 : à gauche) : valeur en c si g y est continue, sinon extrapolée ; ±∞ ; NaN si aucune. */
export function limiteCote(g: Fonction, c: number, s: 1 | -1): number {
  const hs = [1e-3, 1e-4, 1e-5, 1e-6, 1e-7]
  const ech = Math.max(1, Math.abs(c))
  const vals = hs.map((h) => g(c + s * h * ech))
  if (vals.slice(2).some((v) => !Number.isFinite(v))) return NaN
  const [v5, v6, v7] = [vals[2], vals[3], vals[4]]
  if (Math.abs(v7) > 1e5 && Math.abs(v7) > 5 * Math.abs(v6) && Math.abs(v6) > 5 * Math.abs(v5)) return v7 > 0 ? Infinity : -Infinity
  // Convergence : les écarts diminuent.
  const d1 = Math.abs(v6 - v5)
  const d2 = Math.abs(v7 - v6)
  if (d2 > 1e-3 * (1 + Math.abs(v7)) && d2 > 0.5 * d1) return NaN
  const L = v7 - (v6 - v7) / 9
  const g0 = g(c)
  if (Number.isFinite(g0) && Math.abs(g0 - L) < 1e-5 * (1 + Math.abs(L))) return g0
  return L
}

export interface Raccord {
  x: number
  gauche: number
  droite: number
  /** f(c) : NaN si f n'est pas définie en c. */
  valeur: number
  continue: boolean
  /** Phrase au tableau / dans le panneau (LaTeX) et en texte (notes). */
  latex: string
  latexRaison: string
  texte: string
}

const egaux = (a: number, b: number) => (a === b) || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6 * (1 + Math.abs(a) + Math.abs(b)))

/** Les raccords (bornes finies des domaines où des deux côtés la fonction est définie par un morceau) et leur continuité. */
export function raccordsMorceaux(lus: MorceauLu[], nom = 'f'): Raccord[] {
  const xs = [...new Set(lus.flatMap((m) => bornesDe(m.domaine)).filter(Number.isFinite))].sort((a, b) => a - b)
  const res: Raccord[] = []
  const morceauEn = (x: number) => lus.find((m) => contient(m.domaine, x))
  for (const c of xs) {
    const e = 1e-9 * Math.max(1, Math.abs(c))
    const mg = morceauEn(c - e)
    const md = morceauEn(c + e)
    if (!mg || !md) continue
    const gauche = limiteCote(mg.f, c, -1)
    const droite = limiteCote(md.f, c, 1)
    const valeur = evaluerMorceaux(lus, c)
    const cl = latexValeur(c).replace('\\approx ', '')
    const lim = (s: '-' | '+') => `\\lim\\limits_{x \\to ${cl}^{${s}}} ${nom}(x)`
    const vl = (v: number) => (Number.isNaN(v) ? '\\text{?}' : latexValeur(v, 1e-6))
    const vt = (v: number) => (Number.isNaN(v) ? '?' : texteValeur(v))
    const continue_ = Number.isFinite(valeur) && Number.isFinite(gauche) && egaux(gauche, droite) && egaux(gauche, valeur)
    let latexRaison: string
    let latex: string
    let texte: string
    if (!Number.isFinite(valeur)) {
      latex = `${nom} \\text{ n’est pas définie en } ${cl}`
      latexRaison = `${lim('-')} = ${vl(gauche)},\\ ${lim('+')} = ${vl(droite)}`
      texte = `${nom} n’est pas définie en ${texteValeur(c)} (limite à gauche ${vt(gauche)}, à droite ${vt(droite)})`
    } else if (continue_) {
      latex = `${nom} \\text{ est continue en } ${cl}`
      latexRaison = `${lim('-')} = ${lim('+')} = ${nom}(${cl}) = ${vl(valeur)}`
      texte = `${nom} est continue en ${texteValeur(c)} : limites à gauche et à droite = ${nom}(${texteValeur(c)}) = ${vt(valeur)}`
    } else if (!egaux(gauche, droite)) {
      latex = `${nom} \\text{ est discontinue en } ${cl}`
      latexRaison = `${lim('-')} = ${vl(gauche)} \\neq ${vl(droite)} = ${lim('+')}`
      texte = `${nom} est discontinue en ${texteValeur(c)} : limite à gauche ${vt(gauche)}, limite à droite ${vt(droite)}`
    } else {
      latex = `${nom} \\text{ est discontinue en } ${cl}`
      latexRaison = `\\lim\\limits_{x \\to ${cl}} ${nom}(x) = ${vl(gauche)} \\neq ${nom}(${cl}) = ${vl(valeur)}`
      texte = `${nom} est discontinue en ${texteValeur(c)} : limite ${vt(gauche)}, mais ${nom}(${texteValeur(c)}) = ${vt(valeur)}`
    }
    res.push({ x: c, gauche, droite, valeur, continue: continue_, latex, latexRaison, texte })
  }
  return res
}

export interface PointRaccord {
  x: number
  y: number
  plein: boolean
}

/** Extrémités de chaque intervalle de chaque morceau : point plein (borne comprise et morceau défini) ou creux. */
export function pointsMorceaux(lus: MorceauLu[]): PointRaccord[] {
  const pts: PointRaccord[] = []
  for (const m of lus)
    for (const I of m.domaine) {
      if (I.a === I.b) {
        const y = m.f(I.a)
        if (Number.isFinite(y)) pts.push({ x: I.a, y, plein: true })
        continue
      }
      for (const [x, ferme, s] of [
        [I.a, I.fa, 1],
        [I.b, I.fb, -1],
      ] as [number, boolean, 1 | -1][]) {
        if (!Number.isFinite(x)) continue
        const vx = m.f(x)
        const y = ferme && Number.isFinite(vx) ? vx : limiteCote(m.f, x, s)
        if (!Number.isFinite(y)) continue
        pts.push({ x, y, plein: ferme && Number.isFinite(vx) })
      }
    }
  return pts
}

export const parMorceauxLisible = (e: unknown): e is ParMorceaux => {
  if (genreDe(e) !== 'parMorceaux') return false
  const p = e as Partial<ParMorceaux>
  return typeof p.nom === 'string' && typeof p.couleur === 'string' && Array.isArray(p.morceaux) && p.morceaux.length > 0 && p.morceaux.every((m) => m && typeof m.expr === 'string' && typeof m.cond === 'string')
}

const memoMorceaux = new Map<string, LectureMorceaux>()
export function lectureMemorisee(p: ParMorceaux, mode: ModeAngle): LectureMorceaux {
  const cle = `${mode}|${JSON.stringify(p.morceaux)}`
  let l = memoMorceaux.get(cle)
  if (!l) {
    l = lireMorceaux(p.morceaux, mode)
    if (memoMorceaux.size > 60) memoMorceaux.delete(memoMorceaux.keys().next().value as string)
    memoMorceaux.set(cle, l)
  }
  return l
}

const memoTraces = new Map<string, Polyligne[]>()
/** Polylignes (px) d'une fonction par morceaux : chaque intervalle de chaque morceau tracé à part (jamais de trait vertical au
 * raccord). */
export function polylignesMorceaux(p: ParMorceaux, page: PageBlanche): Polyligne[] {
  const l = lectureMemorisee(p, page.angle)
  if (!l.ok) return []
  const r = repereVue(page)
  const cle = `${page.angle}|${r.ex}|${r.ey}|${r.cx}|${r.cy}|${JSON.stringify(p.morceaux)}`
  const m0 = memoTraces.get(cle)
  if (m0) return m0
  const [u, v] = [xMin(r), xMax(r)]
  const res: Polyligne[] = []
  for (const m of l.morceaux)
    for (const I of m.domaine) {
      if (I.a === I.b || I.b < u || I.a > v) continue
      const g: Fonction = (x) => (x >= I.a && x <= I.b ? m.f(x) : NaN)
      res.push(...echantillonner(g, r).filter((ligne) => ligne.length > 1 && !(ligne.length === 2 && Math.abs(ligne[0][0] - ligne[1][0]) < 0.02)))
    }
  if (memoTraces.size > 40) memoTraces.delete(memoTraces.keys().next().value as string)
  memoTraces.set(cle, res)
  return res
}

// =====================================================================================================================
// 4. CERCLE TRIGONOMÉTRIQUE ET SINUSOÏDE LIÉS
// =====================================================================================================================

export interface CercleSinus {
  genre: 'cercleSinus'
  id: string
  fonction: 'sin' | 'cos'
  /** Angle x (radians) à l'arrêt. */
  x: number
  /** Fin du parcours (2π d'office ; 4π : deux tours). */
  fin: number
  /** Abscisse du centre du cercle (à gauche de la courbe ; −1,6 d'office). */
  centre: number
  /** L'angle avance de `depart` vers `fin` (2π en `DUREE_TOUR`). */
  animation?: { debut: number; depart: number } | null
}

export const DUREE_TOUR = 8000
export const CENTRE_DEFAUT = -1.6
export const COULEUR_ANGLE = '#6a3d9a'
export const COULEUR_SINUS = '#1d52a8'
export const COULEUR_VALEUR = '#b23a3a'
export const COULEUR_LIAISON = '#4b5866'

export const cercleSinusLisible = (e: unknown): e is CercleSinus => {
  if (genreDe(e) !== 'cercleSinus') return false
  const c = e as Partial<CercleSinus>
  return (c.fonction === 'sin' || c.fonction === 'cos') && fini(c.x) && fini(c.fin) && c.fin > 0 && c.fin <= 8 * Math.PI && fini(c.centre)
}

/** Angle à l'instant donné (animation comprise), entre 0 et `fin`. */
export function angleCercle(c: Pick<CercleSinus, 'x' | 'fin' | 'animation'>, maintenant = Date.now()): number {
  const an = c.animation
  if (!an || !fini(an.debut) || !fini(an.depart)) return borne(fini(c.x) ? c.x : 0, 0, c.fin)
  return borne(an.depart + ((2 * Math.PI) * (maintenant - an.debut)) / DUREE_TOUR, 0, c.fin)
}
export const cercleAnime = (c: Pick<CercleSinus, 'x' | 'fin' | 'animation'>, maintenant = Date.now()) => !!c.animation && angleCercle(c, maintenant) < c.fin - 1e-12

export const valeurTrigo = (fonction: 'sin' | 'cos', x: number) => (fonction === 'sin' ? Math.sin(x) : Math.cos(x))

export interface GeometrieCercle {
  x: number
  /** Point P du cercle, point Q de la courbe (x ; sin x), et le chemin de la liaison (pointillé) de P (ou du pied F′) à Q. */
  P: [number, number]
  Q: [number, number]
  valeur: number
  /** Segment de la valeur sur le cercle (sin : du pied de P sur le diamètre horizontal jusqu'à P ; cos : du centre au pied). */
  segment: [[number, number], [number, number]]
  /** cos : le pied F reporté sur le diamètre vertical (arc pointillé F → F′), puis la liaison horizontale F′ → Q. */
  report?: { F: [number, number]; Fp: [number, number] }
  liaison: [[number, number], [number, number]]
}

export function geometrieCercle(c: Pick<CercleSinus, 'fonction' | 'centre'>, x: number): GeometrieCercle {
  const P: [number, number] = [c.centre + Math.cos(x), Math.sin(x)]
  const valeur = valeurTrigo(c.fonction, x)
  const Q: [number, number] = [x, valeur]
  if (c.fonction === 'sin') return { x, P, Q, valeur, segment: [[P[0], 0], P], liaison: [P, Q] }
  const F: [number, number] = [c.centre + Math.cos(x), 0]
  const Fp: [number, number] = [c.centre, Math.cos(x)]
  return { x, P, Q, valeur, segment: [[c.centre, 0], F], report: { F, Fp }, liaison: [Fp, Q] }
}

/** Graduations en radians de 0 à `fin` : kπ/2 (π/2, π, 3π/2, 2π…), en LaTeX. */
export function graduationsRadians(fin: number): { x: number; latex: string }[] {
  const res: { x: number; latex: string }[] = []
  for (let k = 1; k * (Math.PI / 2) <= fin + 1e-9; k++) {
    const latex = k % 2 === 0 ? `${k / 2 === 1 ? '' : k / 2}\\pi` : `\\frac{${k === 1 ? '' : k}\\pi}{2}`
    res.push({ x: (k * Math.PI) / 2, latex })
  }
  return res
}

/** Vue qui montre le cercle (à gauche) et la courbe de 0 à `fin`, axes de MÊME échelle (le cercle reste rond), à droite du
 * panneau (`gauche` : son bord droit, px logiques ; 370 d'office). */
export function vueCercleSinus(c: Pick<CercleSinus, 'centre' | 'fin'>, gauche = 370): VueRepere {
  const g = borne(fini(gauche) ? gauche : 370, 40, 700)
  const [x0, x1] = [c.centre - 1.3, c.fin + 0.45]
  const [y0, y1] = [-1.75, 1.75]
  const k = Math.max((x1 - x0) / (1236 - g), (y1 - y0) / (640 - 92)) * 40
  // Centré dans la zone libre.
  const cxPx = (g + 1236) / 2
  const cyPx = (92 + 640) / 2
  return { ex: k, ey: k, cx: (x0 + x1) / 2 - ((cxPx - 640) / 40) * k, cy: (y0 + y1) / 2 + ((cyPx - 360) / 40) * k }
}

// =====================================================================================================================
// 5. NOMS DES AXES
// =====================================================================================================================

export interface NomsAxes {
  genre: 'nomsAxes'
  id: string
  x: string
  y: string
}

export const LONGUEUR_NOM_AXE = 40
const nomPropre = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, LONGUEUR_NOM_AXE) : '')

/** Noms des axes de la page (le dernier élément lisible) ; null = comme avant (« x », « y »). */
export function nomsAxesDe(elements: ElementAnnotation[] | undefined | null): { x: string; y: string } | null {
  if (!Array.isArray(elements)) return null
  for (let i = elements.length - 1; i >= 0; i--) {
    const e = elements[i]
    if (genreDe(e) !== 'nomsAxes') continue
    const x = nomPropre((e as Partial<NomsAxes>).x)
    const y = nomPropre((e as Partial<NomsAxes>).y)
    return x || y ? { x, y } : null
  }
  return null
}

// =====================================================================================================================
// Commun : animations, lecture tolérante, notes de l'export
// =====================================================================================================================

/** Couleur d'une courbe au dessin : grise si une transformée lisible la prend pour originale. */
export function originalesGrisees(elements: ElementAnnotation[]): Set<string> {
  return new Set(elements.filter(transformeeLisible).map((t) => t.courbe))
}

/** Une animation de ces outils est-elle en cours (le canvas est repeint à chaque image) ? Prolongée de 400 ms : la dernière
 * image est peinte avec la valeur d'arrivée. */
export function animationFonctions(elements: ElementAnnotation[], instant = Date.now()): boolean {
  for (const e of elements) {
    if ((transformeeLisible(e) || reciproqueLisible(e)) && estAnimee(e)) return true
    if (cercleSinusLisible(e) && cercleAnime(e, instant - 400)) return true
  }
  return false
}

export const aDesElementsFonctions = (elements: ElementAnnotation[]) => elements.some((e) => transformeeLisible(e) || reciproqueLisible(e) || parMorceauxLisible(e) || cercleSinusLisible(e))

/** LaTeX → texte simple (notes du PowerPoint, texte du PDF). */
export function texteDeLatexSimple(t: string): string {
  return t
    .replace(/\\,;\\,/g, ' ; ')
    .replace(/\\begin\{cases\}/g, '{ ')
    .replace(/\\end\{cases\}/g, ' }')
    .replace(/\\\\/g, ' ; ')
    .replace(/&/g, ' ')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\lim\\limits_\{x \\to ([^}]*)\^\{([+-])\}\}/g, 'lim (x→$1$2)')
    .replace(/\\lim\\limits_\{x \\to ([^}]*)\}/g, 'lim (x→$1)')
    .replace(/\\left|\\right|\\,|\\;|\\displaystyle|\\limits/g, '')
    .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}|\\frac\{([^}]*)\}\{([^}]*)\}/g, (_m, a, b, c, d) => {
      const p = (u: string) => (/[+\-\s]/.test(u) ? `(${u})` : u)
      return `${p(a ?? c)}/${p(b ?? d)}`
    })
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\pi/g, 'π')
    .replace(/\\infty/g, '∞')
    .replace(/\\leqslant/g, '≤')
    .replace(/\\geqslant/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\cdot/g, '·')
    .replace(/\\times/g, '×')
    .replace(/\\vec\{([^}]*)\}/g, 'vecteur $1')
    .replace(/\\mapsto/g, '→')
    .replace(/\\mathrm\{e\}/g, 'e')
    .replace(/\{,\}/g, ',')
    .replace(/\^\{-1\}/g, '⁻¹')
    .replace(/\^\{([^}]*)\}/g, '^$1')
    .replace(/[{}]/g, '')
    .replace(/\\([a-z]+)/g, '$1')
    .replace(/-/g, '−')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Notes de l'export (PowerPoint, texte invisible du PDF) : une ligne par outil posé. */
export function notesFonctions(elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): string[] {
  const out: string[] = []
  for (const e of elements) {
    if (transformeeLisible(e)) {
      const res = calculerTransformee(e, elements, page, maintenant)
      if (!res.ok) {
        out.push(`Transformée ${e.nom} : ${res.erreur}`)
        continue
      }
      const l = latexTransformee(e, res.originale, page.angle, maintenant)
      const nomS = SORTES_TRANSFORMATION.find((s) => s.sorte === e.transformation)?.nom ?? ''
      out.push(`Transformée (${nomS}) : ${texteDeLatexSimple(l.notation)}${l.explicite ? ` = ${texteDeLatexSimple(l.explicite)}` : ''} ; ${texteDeLatexSimple(latexPoint('P', res.P))} → ${texteDeLatexSimple(latexPoint('P′', res.Q))}`)
    } else if (reciproqueLisible(e)) {
      const res = calculerReciproque(e, elements, page, maintenant)
      const nom = res.originale?.nom ?? 'f'
      out.push(res.ok ? `Réciproque ${nom}⁻¹ (symétrie par rapport à y = x) sur [${texteValeur(res.u)} ; ${texteValeur(res.v)}] ; ${texteDeLatexSimple(latexPoint('M', res.M))} et ${texteDeLatexSimple(latexPoint('M′', res.Mp))}` : `Réciproque de ${nom} : ${res.erreur}`)
    } else if (parMorceauxLisible(e)) {
      const l = lectureMemorisee(e, page.angle)
      if (!l.ok) {
        out.push(`Fonction par morceaux ${e.nom} : ${l.erreur}`)
        continue
      }
      out.push(`${e.nom}(x) = ${e.morceaux.map((m) => (/^sinon$/i.test(m.cond.trim()) ? `${m.expr} sinon` : `${m.expr} si ${m.cond}`)).join(' ; ')}`.replace(/-/g, '−'))
      if (e.continuite) for (const rc of raccordsMorceaux(l.morceaux, e.nom)) out.push(rc.texte)
    } else if (cercleSinusLisible(e)) {
      const x = angleCercle(e, maintenant)
      out.push(`Cercle trigonométrique et courbe de ${e.fonction} : x = ${texteDeLatexSimple(latexValeur(x, 1e-6))} rad, ${e.fonction} x = ${texteDeLatexSimple(latexValeur(valeurTrigo(e.fonction, x), 1e-6))}`)
    }
  }
  const noms = nomsAxesDe(elements)
  if (noms) out.push(`Noms des axes : ${noms.x ? `axe des x « ${noms.x} »` : ''}${noms.x && noms.y ? ', ' : ''}${noms.y ? `axe des y « ${noms.y} »` : ''}`)
  return out
}

