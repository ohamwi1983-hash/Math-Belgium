/**
 * Surfaces z = f(x ; y) du traceur 3D (08/12/2026, demande du professeur) — partie PURE (aucun DOM, aucun React).
 *
 * Une surface est tapée dans le même champ que les autres objets de la page « Espace (3D) » (« z = x² − y² »,
 * « f(x ; y) = sin(x)·cos(y) », ou l'expression seule) et gardée dans `Espace.surfaces` (champ FACULTATIF : une page sans
 * surface se relit et se dessine à l'identique). Tout est recalculé depuis la saisie : maillage (≈ 40 × 40, allégé pendant une
 * animation), facettes coloriées selon la hauteur en 24 bandes (bords = vraies lignes de niveau), triées par profondeur
 * HORIZONTALE (ordre du peintre exact pour un graphe), trous là où f n'est pas définie ou explose (pas de facette géante), axe
 * des z réduit (½, ⅓…) quand la surface est très haute pour son domaine ; coupes x = k, y = k, z = k (courbe sur la surface + encart « à plat » avec son équation), lignes de niveau (marching squares), points (x ; y) avec
 * z = f(x ; y) lu et plan tangent (dérivées partielles numériques, coefficients aimantés).
 *
 * Paramètres (« z = a·x² + y² ») : mêmes curseurs, bornes, pas et animation que le traceur 2D (`traceurEnrichi.ts`,
 * `AvecParametres`) ; la coupe (k) et les points (x, y) sont eux aussi des objets à paramètres (animables).
 */
import { analyser, decouper, enLatex, ErreurCalcul, evaluer, formaterDecimal } from './calculatrice'
import type { ModeAngle, Noeud } from './calculatrice'
import { compilerXY } from './traceur'
import type { Fonction2 } from './traceur'
import { PARAMETRE_DEFAUT, reconnaitre, substituer, valeursCourbe } from './traceurEnrichi'
import type { Parametre } from './traceurEnrichi'
import type { Cadre, P2, Primitive, V } from './espace'
import { DOMAINE_RELATION, DOMAINE_Z_RELATION, latexRelation, MAILLAGE_RELATION, notesRelation, preparerRelation } from './surfacesImplicites'
import type { RelationPreparee } from './surfacesImplicites'

// ---------- données ----------

export type Teinte = 'vif' | 'feu' | 'vert' | 'violet'
export const TEINTES: Teinte[] = ['vif', 'feu', 'vert', 'violet']
/** Dégradés selon la hauteur (du bas vers le haut) : foncé en bas, clair en haut, chaque surface sa teinte — lisibles sur le
 * fond clair de la projection (les deux thèmes du site : la scène 3D reste claire). */
export const DEGRADES: Record<Teinte, string[]> = {
  vif: ['#2e2f7a', '#2468ad', '#1f9a8a', '#86c241', '#f2d33c'],
  feu: ['#5a1530', '#a3322c', '#d6662a', '#eba63a', '#f6da86'],
  vert: ['#123f33', '#1f6e52', '#3d9e68', '#8cca83', '#d6eebc'],
  violet: ['#2d1b55', '#573893', '#8a62c2', '#c09ade', '#ecdaf5'],
}
/** Couleur « pastille » d'une teinte (milieu du dégradé). */
export const couleurTeinte = (t: Teinte) => DEGRADES[t][2]

type Anim = { nom: string; debut: number } | null

/** Point posé sur une surface : x et y sont deux paramètres (curseurs, animables) ; z = f(x ; y) est calculé. */
export interface PointSurface {
  id: string
  nom: string
  params: { x: Parametre; y: Parametre }
  animation?: Anim
  /** Plan tangent dessiné (petit carré translucide) et son équation écrite. */
  tangent?: boolean
}
/** Coupe d'une surface par x = k, y = k ou z = k (k : curseur, animable). */
export interface CoupeSurface {
  id: string
  axe: 'x' | 'y' | 'z'
  params: { k: Parametre }
  animation?: Anim
}
export interface SurfaceEspace {
  id: string
  /** f, g, h… */
  nom: string
  /** Expression en x et y (sans « z = » ni « f(x ; y) = »), telle que tapée (signe moins normalisé). */
  saisie: string
  teinte: Teinte
  cache?: boolean
  /** [xmin, xmax, ymin, ymax]. */
  domaine: [number, number, number, number]
  /** Paramètres (lettres autres que x et y), comme une courbe du traceur 2D. */
  params?: Record<string, Parametre>
  animation?: Anim
  coupe?: CoupeSurface
  /** Lignes de niveau z = k régulières dessinées sur la surface. */
  niveaux?: boolean
  points?: PointSurface[]
  /** Relation F(x ; y ; z) = G(x ; y ; z) (08/12/2026, `surfacesImplicites.ts`) : `saisie` garde les deux membres
   * (« x² + y² + z² = 9 ») ; pas de point ni de lignes de niveau. FACULTATIF : absent = surface z = f(x ; y), comme avant. */
  relation?: true
  /** Relation : bornes de z de la boîte (x et y : `domaine`). */
  domaineZ?: [number, number]
}

export const DOMAINE_DEFAUT: [number, number, number, number] = [-3, 3, -3, 3]
export const NOMS_SURFACES = ['f', 'g', 'h', 'k', 'm', 'p', 'q', 'r', 's']
/** Maillage : 40 × 40 d'office, 24 × 24 pendant une animation (fluide), plus fin quand on zoome. */
export const MAILLAGE = 40
export const MAILLAGE_ANIME = 24
export const couleurCoupe = '#b23a3a'
export const COULEUR_TANGENT = '#1d52a8'

const fini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
function parametreLu(p: unknown): Parametre | null {
  if (!p || typeof p !== 'object') return null
  const o = p as Partial<Parametre>
  if (!fini(o.v) || !fini(o.min) || !fini(o.max) || !fini(o.pas) || !(o.max > o.min) || !(o.pas > 0)) return null
  return { v: o.v, min: o.min, max: o.max, pas: o.pas }
}
const animLue = (a: unknown, params: Record<string, Parametre>): Anim => {
  if (!a || typeof a !== 'object') return null
  const o = a as { nom?: unknown; debut?: unknown }
  return typeof o.nom === 'string' && fini(o.debut) && params[o.nom] ? { nom: o.nom, debut: o.debut } : null
}

/** Lecture tolérante des surfaces d'une page (conservation, autre écran) : une donnée abîmée est ignorée, jamais une erreur. */
export function surfacesDe(e: { surfaces?: unknown }): SurfaceEspace[] {
  if (!Array.isArray(e.surfaces)) return []
  const res: SurfaceEspace[] = []
  for (const brut of e.surfaces) {
    if (!brut || typeof brut !== 'object') continue
    const s = brut as Partial<SurfaceEspace>
    if (typeof s.id !== 'string' || typeof s.nom !== 'string' || typeof s.saisie !== 'string') continue
    const rel = s.relation === true
    const d = Array.isArray(s.domaine) && s.domaine.length === 4 && s.domaine.every(fini) && s.domaine[1] > s.domaine[0] && s.domaine[3] > s.domaine[2] ? (s.domaine as [number, number, number, number]) : rel ? DOMAINE_RELATION : DOMAINE_DEFAUT
    const dz = Array.isArray(s.domaineZ) && s.domaineZ.length === 2 && s.domaineZ.every(fini) && s.domaineZ[1] > s.domaineZ[0] ? (s.domaineZ as [number, number]) : DOMAINE_Z_RELATION
    const params: Record<string, Parametre> = {}
    if (s.params && typeof s.params === 'object') for (const [k, p] of Object.entries(s.params)) {
      const q = parametreLu(p)
      if (q && /^[a-zA-Z]$/.test(k)) params[k] = q
    }
    let coupe: CoupeSurface | undefined
    if (s.coupe && typeof s.coupe === 'object' && ['x', 'y', 'z'].includes(s.coupe.axe as string)) {
      const k = parametreLu(s.coupe.params?.k)
      if (k) coupe = { id: typeof s.coupe.id === 'string' ? s.coupe.id : `${s.id}-c`, axe: s.coupe.axe, params: { k }, animation: animLue(s.coupe.animation, { k }) }
    }
    const points: PointSurface[] = []
    if (Array.isArray(s.points) && !rel)
      for (const p of s.points) {
        if (!p || typeof p !== 'object' || typeof p.id !== 'string' || typeof p.nom !== 'string') continue
        const x = parametreLu(p.params?.x)
        const y = parametreLu(p.params?.y)
        if (x && y) points.push({ id: p.id, nom: p.nom, params: { x, y }, animation: animLue(p.animation, { x, y }), ...(p.tangent ? { tangent: true } : {}) })
      }
    res.push({
      id: s.id,
      nom: s.nom,
      saisie: s.saisie,
      teinte: TEINTES.includes(s.teinte as Teinte) ? (s.teinte as Teinte) : 'vif',
      domaine: [...d] as [number, number, number, number],
      ...(s.cache ? { cache: true } : {}),
      ...(Object.keys(params).length ? { params, animation: animLue(s.animation, params) } : {}),
      ...(coupe ? { coupe } : {}),
      ...(s.niveaux && !rel ? { niveaux: true } : {}),
      ...(points.length ? { points } : {}),
      ...(rel ? { relation: true as const, domaineZ: [...dz] as [number, number] } : {}),
    })
  }
  return res
}

/** Une animation tourne-t-elle sur une surface (paramètres, coupe, points) ? */
export function surfacesAnimees(liste: SurfaceEspace[]): boolean {
  return liste.some((s) => !s.cache && (!!s.animation || !!s.coupe?.animation || (s.points ?? []).some((p) => !!p.animation)))
}

// ---------- saisie ----------

export type LectureSurface = { ok: true; nom: string | null; saisie: string; params: string[]; latex: string } | { ok: false; erreur: string }

const PREFIXE_FONCTION = /^\s*([a-zA-Z])\s*\(\s*x\s*[;,]\s*y\s*\)\s*=\s*/
const PREFIXE_Z = /^\s*z\s*=\s*/

/** Lettres-paramètres (autres que x et y) d'une expression, dans l'ordre d'apparition. */
export function parametresSurface(expr: string): string[] {
  try {
    const noms: string[] = []
    for (const j of decouper(expr, { variable: true, parametres: true })) if (j.t === 'param' && j.v !== 'y' && !noms.includes(j.v)) noms.push(j.v)
    return noms
  } catch {
    return []
  }
}

/**
 * « z = x² − y² », « f(x ; y) = sin(x)·cos(y) », « f(x,y) = … » ou l'expression seule (`seule`) : expression en x et y, ses
 * paramètres (a, k… : curseurs) et son LaTeX. Message clair sinon (la saisie n'est jamais effacée).
 */
export function lireSurface(saisie: string, mode: ModeAngle = 'rad', seule = false): LectureSurface {
  const s = saisie.replace(/[−–—]/g, '-').replace(/ /g, ' ').trim()
  let nom: string | null = null
  let expr: string
  const pf = PREFIXE_FONCTION.exec(s)
  if (pf) {
    nom = pf[1]
    expr = s.slice(pf[0].length)
  } else if (PREFIXE_Z.test(s)) expr = s.replace(PREFIXE_Z, '')
  else if (seule) expr = s
  else return { ok: false, erreur: 'Écrivez « z = … » ou « f(x ; y) = … », par exemple z = x² − y².' }
  expr = expr.replace(/[=\s]+$/, '').trim()
  if (!expr) return { ok: false, erreur: 'Il manque l’expression en x et y, par exemple z = x² − y².' }
  if (expr.includes('=')) return { ok: false, erreur: 'Une surface s’écrit avec un seul « = » : z = (expression en x et y).' }
  try {
    const arbre = analyser(expr, { variable: true, parametres: true })
    if (/\bans\b/i.test(expr)) return { ok: false, erreur: '« Ans » n’a pas de sens dans une surface.' }
    const params = parametresSurface(expr)
    if (params.includes('z')) return { ok: false, erreur: 'z ne peut être que d’un côté : écrivez z = (expression en x et y).' }
    return { ok: true, nom, saisie: expr, params, latex: enLatex(arbre, mode, { fractions: true }) }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? `${e.message}. Exemple : z = x² − y².` : 'Expression illisible. Exemple : z = x² − y².' }
  }
}

/** « z = x + y » sans paramètre : du premier degré (c'est un PLAN, lu comme avant par `lireSaisie`). */
export function estPremierDegre(expr: string, mode: ModeAngle = 'rad'): boolean {
  try {
    const f = compilerXY(analyser(expr, { variable: true, parametres: true }), mode, {}, 'y')
    const c = f(0, 0)
    const a = f(1, 0) - c
    const b = f(0, 1) - c
    if (![a, b, c].every(Number.isFinite)) return false
    return [[1.7, -2.3], [-3.1, 0.4], [0.37, 2.9]].every(([x, y]) => Math.abs(f(x, y) - (c + a * x + b * y)) < 1e-9 * (1 + Math.abs(c) + Math.abs(a * x) + Math.abs(b * y)))
  } catch {
    return false
  }
}

/** LaTeX de la surface : « f(x\,;y) = x^{2} - y^{2} » (relation : « S_{1} : x^{2} + y^{2} + z^{2} = 9 »). */
export function latexSurface(s: Pick<SurfaceEspace, 'nom' | 'saisie' | 'relation'>, mode: ModeAngle = 'rad'): string {
  if (s.relation) return latexRelation(s, mode)
  try {
    return `${s.nom}(x\\,;y) = ${enLatex(analyser(s.saisie, { variable: true, parametres: true }), mode, { fractions: true })}`
  } catch {
    return `${s.nom}(x\\,;y) = \\text{?}`
  }
}

/** Valeurs des paramètres d'une surface à l'instant donné (animation comprise). */
export const valeursSurface = (s: SurfaceEspace, maintenant = Date.now()) => valeursCourbe(s, maintenant) ?? {}

const memoFonctions = new Map<string, Fonction2 | null>()
/** f(x ; y) compilée (NaN hors du domaine de définition) ; null si la saisie est illisible. */
export function fonctionSurface(s: Pick<SurfaceEspace, 'saisie'>, mode: ModeAngle, valeurs: Record<string, number> = {}): Fonction2 | null {
  const cle = `${mode}|${s.saisie}|${Object.entries(valeurs).map(([k, v]) => `${k}=${v}`).join(',')}`
  if (memoFonctions.has(cle)) return memoFonctions.get(cle)!
  let f: Fonction2 | null = null
  try {
    f = compilerXY(analyser(s.saisie, { variable: true, parametres: true }), mode, valeurs, 'y')
  } catch {
    f = null
  }
  if (memoFonctions.size > 300) memoFonctions.clear()
  memoFonctions.set(cle, f)
  return f
}

/** Valeur tapée (« −3 », « π », « 1,5 ») ; erreur claire sinon. */
export function lireNombre(t: string, quoi: string): number {
  const s = t.replace(/[−–—]/g, '-').trim()
  if (!s) throw new ErreurCalcul(`Il manque ${quoi}.`, 'syntaxe')
  const v = evaluer(analyser(s), 'rad', 0)
  if (!Number.isFinite(v)) throw new ErreurCalcul(`${quoi[0].toUpperCase()}${quoi.slice(1)} n’est pas un nombre.`, 'syntaxe')
  return v
}

/** « −3 ; 3 » (ou « −3 à 3 ») → [−3, 3] ; message clair sinon. */
export function lireIntervalle(t: string): { ok: true; a: number; b: number } | { ok: false; erreur: string } {
  const s = t.replace(/[[\]]/g, ' ').trim()
  const parts = s.includes(';') ? s.split(';') : /\s+à\s+/.test(s) ? s.split(/\s+à\s+/) : /,\s+/.test(s) ? s.split(/,\s+/) : [s]
  if (parts.length !== 2) return { ok: false, erreur: 'Écrivez deux bornes séparées par « ; », par exemple −3 ; 3.' }
  try {
    const a = lireNombre(parts[0], 'la première borne')
    const b = lireNombre(parts[1], 'la deuxième borne')
    if (!(b > a)) return { ok: false, erreur: 'La deuxième borne doit dépasser la première.' }
    if (Math.max(Math.abs(a), Math.abs(b)) > 50) return { ok: false, erreur: 'Des bornes entre −50 et 50.' }
    return { ok: true, a, b }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Bornes illisibles.' }
  }
}

/** Nombre en texte court (« − », virgule) : jusqu'au centième. */
export function texteCourt(v: number): string {
  const w = Math.round(v * 100) / 100
  return String(w === 0 ? 0 : w).replace('.', ',').replace('-', '−')
}

/** Point sur une surface tapé : « P(1 ; 2) sur f ». */
export type LecturePointSurface = { ok: true; nom: string; surface: string; x: number; y: number; latex: string } | { ok: false; erreur: string } | null

export interface SurfaceConnue {
  nom: string
  domaine: [number, number, number, number]
  valeur: (x: number, y: number) => number
}

/**
 * « P(1 ; 2) sur f » (ou « ∈ f ») → point de la surface f en x = 1, y = 2 ; null si ce n'est pas cette forme. `pris` : noms
 * déjà utilisés ; `surfaces` : surfaces de la page.
 */
export function lirePointSurface(saisie: string, pris: string[], surfaces: SurfaceConnue[], nomLibre: (pris: string[]) => string): LecturePointSurface {
  const s = saisie.replace(/[−–—]/g, '-').replace(/ /g, ' ').trim()
  const m = /^([A-Z]'?)?\s*\(\s*([^()]*)\)\s*(?:[Ss]ur|∈|appartient\s+à)\s*(?:la\s+surface\s+)?(?:de\s+)?([a-zA-Z]\d?)\s*$/.exec(s)
  if (!m) return null
  const surf = surfaces.find((x) => x.nom === m[3])
  if (!surf) return { ok: false, erreur: surfaces.length ? `La surface ${m[3]} n’existe pas : ${surfaces.map((x) => x.nom).join(', ')}.` : 'Placez d’abord une surface, par exemple z = x² − y².' }
  const parts = m[2].includes(';') ? m[2].split(';') : /,\s+/.test(m[2]) ? m[2].split(/,\s+/) : [m[2]]
  if (parts.length !== 2) return { ok: false, erreur: `Sur une surface, un point se donne par deux coordonnées : ${m[1] ?? 'P'}(x ; y) sur ${surf.nom}.` }
  try {
    const x = lireNombre(parts[0], 'x')
    const y = lireNombre(parts[1], 'y')
    const [a, b, c, d] = surf.domaine
    if (x < a - 1e-9 || x > b + 1e-9 || y < c - 1e-9 || y > d + 1e-9) return { ok: false, erreur: `Ce point est hors du domaine dessiné de ${surf.nom} (x de ${texteCourt(a)} à ${texteCourt(b)}, y de ${texteCourt(c)} à ${texteCourt(d)}).` }
    if (!Number.isFinite(surf.valeur(x, y))) return { ok: false, erreur: `${surf.nom} n’est pas définie en (${texteCourt(x)} ; ${texteCourt(y)}).` }
    const nom = m[1] ?? nomLibre(pris)
    if (pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
    return { ok: true, nom, surface: surf.nom, x, y, latex: `${nom}\\left(${latexNb(x)}\\,;\\,${latexNb(y)}\\right) \\text{ sur } ${surf.nom}` }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Coordonnées illisibles.' }
  }
}

/** LaTeX d'une valeur : exacte quand elle est reconnue (entier, décimal court, fraction, π, racine), sinon « ≈ » au centième. */
export function latexNb(v: number): string {
  const r = reconnaitre(v, 1e-9)
  if (r !== null) return r
  const w = Math.round(v * 100) / 100
  return `\\approx ${formaterDecimal(w === 0 ? 0 : w).latex}`
}

// ---------- maillage ----------

export interface Maillage {
  n: number
  dom: [number, number, number, number]
  xs: number[]
  ys: number[]
  /** z[i * (n + 1) + j] = f(xs[i], ys[j]) (NaN hors du domaine de définition). */
  z: Float64Array
  /** Hauteurs montrées : la surface est coupée nettement hors de [zlo ; zhi]. */
  zlo: number
  zhi: number
  /** Valeurs extrêmes réellement atteintes dans la partie montrée. */
  zmin: number
  zmax: number
  /** La surface a été coupée (valeurs qui explosent : trous, pas de facette géante). */
  coupee: boolean
  /** Nombre de nœuds où f n'est pas définie. */
  trous: number
}

/** Échelles possibles de l'axe des z (repère non orthonormé quand une surface est très haute pour son domaine). */
export const ECHELLES_Z = [1, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 10, 1 / 20]

/**
 * Échelle de l'axe des z de la scène : 1 (repère orthonormé) tant que les hauteurs restent de l'ordre du domaine, sinon la plus
 * grande échelle « ronde » (½, ⅓, ¼, ⅕, 1/10, 1/20) qui ramène la hauteur à 1,2 fois le domaine au plus — la selle z = x² − y² sur
 * [−3 ; 3]² (z de −9 à 9) garde ainsi sa forme de selle au lieu d'un mur (comme ex et ey du traceur 2D). Écrite dans la légende.
 */
export function echelleZ(preps: Pick<SurfacePreparee, 'bas' | 'haut'>[]): number {
  if (!preps.length) return 1
  const etendue = Math.max(...preps.map((p) => Math.max(p.haut.x - p.bas.x, p.haut.y - p.bas.y)))
  const hauteur = Math.max(...preps.map((p) => p.haut.z)) - Math.min(...preps.map((p) => p.bas.z))
  const brut = hauteur > 1e-9 ? (1.2 * etendue) / hauteur : 1
  return ECHELLES_Z.find((e) => e <= brut + 1e-9) ?? ECHELLES_Z[ECHELLES_Z.length - 1]
}
/** « 1/2 » : l'échelle en texte. */
export const texteEchelle = (e: number) => `1/${Math.round(1 / e)}`

/**
 * Valeurs de f sur une grille (n + 1) × (n + 1) du domaine, et hauteurs montrées : toutes, ou resserrées quand quelques valeurs
 * explosent (percentiles 2 % – 98 %, élargis de moitié) — jamais de facette géante.
 */
export function maillage(f: Fonction2, dom: [number, number, number, number], n: number): Maillage {
  const [a, b, c, d] = dom
  const xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
  const ys = Array.from({ length: n + 1 }, (_, j) => c + ((d - c) * j) / n)
  const z = new Float64Array((n + 1) * (n + 1))
  const valeurs: number[] = []
  let trous = 0
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++) {
      const v = f(xs[i], ys[j])
      z[i * (n + 1) + j] = Number.isFinite(v) ? v : NaN
      if (Number.isFinite(v)) valeurs.push(v)
      else trous++
    }
  if (!valeurs.length) return { n, dom, xs, ys, z, zlo: -1, zhi: 1, zmin: 0, zmax: 0, coupee: false, trous }
  valeurs.sort((p, q) => p - q)
  const q = (t: number) => valeurs[Math.min(valeurs.length - 1, Math.max(0, Math.round(t * (valeurs.length - 1))))]
  const mn = valeurs[0]
  const mx = valeurs[valeurs.length - 1]
  let lo = mn
  let hi = mx
  const [q2, q98] = [q(0.02), q(0.98)]
  const ecart = Math.max(q98 - q2, 1e-9)
  if (mx - mn > 3 * ecart) {
    lo = Math.max(mn, q2 - 0.5 * ecart)
    hi = Math.min(mx, q98 + 0.5 * ecart)
  }
  if (hi < lo) [lo, hi] = [Math.min(lo, hi), Math.max(lo, hi)]
  const coupee = lo > mn + 1e-9 || hi < mx - 1e-9
  return { n, dom, xs, ys, z, zlo: lo, zhi: hi, zmin: Math.max(mn, lo), zmax: Math.min(mx, hi), coupee, trous }
}

/** Plage des valeurs, resserrée quand quelques-unes explosent (percentiles 2 % – 98 %, élargis de moitié). */
export function plageRobuste(valeurs: number[]): [number, number] {
  if (!valeurs.length) return [-1, 1]
  const v = [...valeurs].sort((p, q) => p - q)
  const q = (t: number) => v[Math.min(v.length - 1, Math.max(0, Math.round(t * (v.length - 1))))]
  const [mn, mx, q2, q98] = [v[0], v[v.length - 1], q(0.02), q(0.98)]
  const ecart = Math.max(q98 - q2, 1e-9)
  return mx - mn > 3 * ecart ? [Math.max(mn, q2 - 0.5 * ecart), Math.min(mx, q98 + 0.5 * ecart)] : [mn, mx]
}

/** Couleur du dégradé d'une teinte en t ∈ [0 ; 1], assombrie par `ombre` (1 = telle quelle). */
export function couleurHauteur(teinte: Teinte, t: number, ombre = 1): string {
  const pal = DEGRADES[teinte] ?? DEGRADES.vif
  const u = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0.5)) * (pal.length - 1)
  const i = Math.min(pal.length - 2, Math.floor(u))
  const f = u - i
  const rgb = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16))
  const [p, q] = [rgb(pal[i]), rgb(pal[i + 1])]
  return `#${p.map((x, k) => Math.round(Math.max(0, Math.min(255, (x + (q[k] - x) * f) * ombre))).toString(16).padStart(2, '0')).join('')}`
}

/** Facette du maillage (polygone 3D coupé à [zlo ; zhi]) ; null : trou (f non définie, saut, valeur qui explose). */
export function facette(m: Maillage, i: number, j: number): V[] | null {
  const N = m.n + 1
  const coins: V[] = [
    { x: m.xs[i], y: m.ys[j], z: m.z[i * N + j] },
    { x: m.xs[i + 1], y: m.ys[j], z: m.z[(i + 1) * N + j] },
    { x: m.xs[i + 1], y: m.ys[j + 1], z: m.z[(i + 1) * N + j + 1] },
    { x: m.xs[i], y: m.ys[j + 1], z: m.z[i * N + j + 1] },
  ]
  if (coins.some((p) => !Number.isFinite(p.z))) return null
  const plage = Math.max(m.zhi - m.zlo, 1e-9)
  const zs = coins.map((p) => p.z)
  // Saut (asymptote, discontinuité) ou valeur qui explose loin hors de la boîte : un trou, jamais une facette géante.
  if (Math.max(...zs) - Math.min(...zs) > 0.6 * plage && m.zhi - m.zlo > 1e-9) return null
  if (Math.max(...zs) > m.zhi + 0.5 * plage || Math.min(...zs) < m.zlo - 0.5 * plage) return null
  // Coupe nette aux plans z = zlo et z = zhi.
  const pts = bandeZ(coins, m.zlo, m.zhi)
  return pts.length >= 3 ? pts : null
}

/** Partie d'un polygone 3D entre les plans z = lo et z = hi (Sutherland–Hodgman, deux passes). */
export function bandeZ(pts: V[], lo: number, hi: number): V[] {
  const couper = (l: V[], dedans: (p: V) => boolean, k: number): V[] => {
    const res: V[] = []
    for (let a = 0; a < l.length; a++) {
      const p = l[a]
      const q = l[(a + 1) % l.length]
      const [dp, dq] = [dedans(p), dedans(q)]
      if (dp) res.push(p)
      if (dp !== dq) {
        const t = (k - p.z) / (q.z - p.z)
        res.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: k })
      }
    }
    return res
  }
  let r = pts
  if (r.some((p) => p.z > hi)) r = couper(r, (p) => p.z <= hi + 1e-12, hi)
  if (r.length && r.some((p) => p.z < lo)) r = couper(r, (p) => p.z >= lo - 1e-12, lo)
  return r
}

/** Bandes de couleur selon la hauteur (dégradé en 24 marches : leurs bords sont de vraies lignes de niveau). */
export const BANDES = 24

// ---------- coupes et lignes de niveau ----------

/** Segments d'une ligne de niveau val = k sur une grille (marching squares, cas ambigus tranchés par le centre). */
export function contourGrille(xs: number[], ys: number[], val: (i: number, j: number) => number, k: number): [P2, P2][] {
  const segs: [P2, P2][] = []
  const nx = xs.length - 1
  const ny = ys.length - 1
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const v = [val(i, j), val(i + 1, j), val(i + 1, j + 1), val(i, j + 1)]
      if (v.some((x) => !Number.isFinite(x))) continue
      const p: P2[] = [
        [xs[i], ys[j]],
        [xs[i + 1], ys[j]],
        [xs[i + 1], ys[j + 1]],
        [xs[i], ys[j + 1]],
      ]
      // Points de passage sur les quatre bords.
      const bords: (P2 | null)[] = [0, 1, 2, 3].map((e) => {
        const [a, b] = [e, (e + 1) % 4]
        const [va, vb] = [v[a] - k, v[b] - k]
        if ((va < 0) === (vb < 0)) return null
        const t = va / (va - vb)
        return [p[a][0] + (p[b][0] - p[a][0]) * t, p[a][1] + (p[b][1] - p[a][1]) * t]
      })
      const pris = bords.map((q, e) => (q ? e : -1)).filter((e) => e >= 0)
      if (pris.length === 2) segs.push([bords[pris[0]]!, bords[pris[1]]!])
      else if (pris.length === 4) {
        const centre = (v[0] + v[1] + v[2] + v[3]) / 4 - k
        const bas0 = v[0] - k < 0
        // Le centre du même côté que le coin 0 : on relie les bords autour des coins 1 et 3.
        if ((centre < 0) === bas0) {
          segs.push([bords[0]!, bords[1]!])
          segs.push([bords[2]!, bords[3]!])
        } else {
          segs.push([bords[3]!, bords[0]!])
          segs.push([bords[1]!, bords[2]!])
        }
      }
    }
  return segs
}

/** Ligne de niveau f(x ; y) = k sur une grille fine du domaine (encart « à plat », courbe sur la surface). */
export function ligneNiveau(f: Fonction2, dom: [number, number, number, number], k: number, n = 160): [P2, P2][] {
  const [a, b, c, d] = dom
  const xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
  const ys = Array.from({ length: n + 1 }, (_, j) => c + ((d - c) * j) / n)
  const g = new Float64Array((n + 1) * (n + 1))
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) g[i * (n + 1) + j] = f(xs[i], ys[j])
  return contourGrille(xs, ys, (i, j) => g[i * (n + 1) + j], k)
}

/** Segments (marching squares) reliés bout à bout en polylignes. */
export function chainer(segs: [P2, P2][]): P2[][] {
  const cle = (p: P2) => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`
  const adj = new Map<string, number[]>()
  segs.forEach(([a, b], i) => {
    for (const p of [a, b]) {
      const k = cle(p)
      const l = adj.get(k)
      if (l) l.push(i)
      else adj.set(k, [i])
    }
  })
  const vu = new Uint8Array(segs.length)
  const res: P2[][] = []
  for (let i = 0; i < segs.length; i++) {
    if (vu[i]) continue
    vu[i] = 1
    const ligne: P2[] = [segs[i][0], segs[i][1]]
    for (const avant of [false, true]) {
      for (;;) {
        const bout = avant ? ligne[0] : ligne[ligne.length - 1]
        const kb = cle(bout)
        const j = (adj.get(kb) ?? []).find((x) => !vu[x])
        if (j === undefined) break
        vu[j] = 1
        const autre = cle(segs[j][0]) === kb ? segs[j][1] : segs[j][0]
        if (avant) ligne.unshift(autre)
        else ligne.push(autre)
      }
    }
    res.push(ligne)
  }
  return res
}

/** Niveaux réguliers « ronds » strictement entre lo et hi (environ `cible` niveaux). */
export function niveauxReguliers(lo: number, hi: number, cible = 8): number[] {
  if (!(hi > lo)) return []
  const brut = (hi - lo) / cible
  const p = Math.pow(10, Math.floor(Math.log10(brut)))
  const pas = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x >= brut) ?? 10 * p
  const res: number[] = []
  for (let v = Math.ceil(lo / pas + 1e-9) * pas; v < hi - 1e-9; v += pas) res.push(Math.round(v / pas) * pas)
  return res.filter((v) => v > lo + 1e-9 && v < hi - 1e-9)
}

/** Courbe d'intersection avec x = k ou y = k : morceaux de polylignes 3D (coupés aux trous, aux sauts et hors de [zlo ; zhi]). */
export function courbeCoupe(f: Fonction2, dom: [number, number, number, number], axe: 'x' | 'y', k: number, zlo: number, zhi: number, n = 200): V[][] {
  const [a, b] = axe === 'x' ? [dom[2], dom[3]] : [dom[0], dom[1]]
  const plage = Math.max(zhi - zlo, 1e-9)
  const res: V[][] = []
  let cour: V[] = []
  let avant: number | null = null
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n
    const z = axe === 'x' ? f(k, t) : f(t, k)
    const ok = Number.isFinite(z) && z >= zlo - 1e-9 && z <= zhi + 1e-9 && (avant === null || Math.abs(z - avant) < 0.5 * plage)
    if (!ok) {
      if (cour.length > 1) res.push(cour)
      cour = []
      avant = Number.isFinite(z) ? z : null
      continue
    }
    cour.push(axe === 'x' ? { x: k, y: t, z } : { x: t, y: k, z })
    avant = z
  }
  if (cour.length > 1) res.push(cour)
  return res
}

/** Remplace la variable x d'un arbre par un nombre. */
function remplacerX(n: Noeud, v: number): Noeud {
  const r = (m: Noeud) => remplacerX(m, v)
  switch (n.t) {
    case 'var':
      return v < 0 ? { t: 'par', a: { t: 'neg', a: { t: 'nb', v: -v, src: String(-v) } } } : { t: 'nb', v, src: String(v) }
    case 'par':
    case 'neg':
      return { ...n, a: r(n.a) }
    case 'fn':
      return { ...n, a: r(n.a) }
    case 'pow':
    case 'bin':
      return { ...n, a: r(n.a), b: r(n.b) } as Noeud
    default:
      return n
  }
}

/** Polynôme (degré ≤ 4) en t qui coïncide avec g, coefficients reconnus (exacts) ; null sinon. */
export function polynomeDe(g: (t: number) => number): number[] | null {
  const ts = [-2, -1, 0, 1, 2]
  const vs = ts.map(g)
  if (!vs.every(Number.isFinite)) return null
  // Différences divisées de Newton, puis passage aux coefficients usuels.
  const dd = [...vs]
  for (let k = 1; k < 5; k++) for (let i = 4; i >= k; i--) dd[i] = (dd[i] - dd[i - 1]) / (ts[i] - ts[i - k])
  let coef = [dd[4]]
  for (let k = 3; k >= 0; k--) {
    // coef(t) · (t − ts[k]) + dd[k]
    const nv = new Array(coef.length + 1).fill(0)
    coef.forEach((c, i) => {
      nv[i + 1] += c
      nv[i] -= c * ts[k]
    })
    nv[0] += dd[k]
    coef = nv
  }
  const P = (t: number) => coef.reduce((s, c, i) => s + c * Math.pow(t, i), 0)
  for (const t of [0.5, 1.7, -1.3, 2.9, -3.7, 0.123]) {
    const v = g(t)
    if (!Number.isFinite(v) || Math.abs(v - P(t)) > 1e-7 * (1 + Math.abs(v))) return null
  }
  const propres = coef.map((c) => {
    const r = reconnaitre(c, 1e-7)
    return r === null ? NaN : Math.abs(c) < 1e-9 ? 0 : c
  })
  if (propres.some((c) => Number.isNaN(c))) return null
  return propres
}

/** LaTeX d'un polynôme en `lettre` (coefficients du plus petit degré au plus grand) : « -y^{2} + 1 ». */
export function latexPolynome(coef: number[], lettre: string): string {
  const termes: string[] = []
  for (let d = coef.length - 1; d >= 0; d--) {
    const c = coef[d]
    if (Math.abs(c) < 1e-12) continue
    const abs = reconnaitre(Math.abs(c), 1e-7) ?? formaterDecimal(Math.abs(c)).latex
    const puiss = d === 0 ? '' : d === 1 ? lettre : `${lettre}^{${d}}`
    const corps = d === 0 ? abs : abs === '1' ? puiss : `${abs}${puiss}`
    termes.push(termes.length === 0 ? (c < 0 ? `-${corps}` : corps) : c < 0 ? `- ${corps}` : `+ ${corps}`)
  }
  return termes.length ? termes.join(' ') : '0'
}

/**
 * Équation de la coupe : x = k → « z = f(k ; y) » avec k remplacé (polynôme simplifié quand c'en est un, sinon l'expression
 * avec k et les paramètres remplacés) ; z = k → « f(x ; y) = k » (ligne de niveau).
 */
export function equationCoupe(s: Pick<SurfaceEspace, 'saisie'>, axe: 'x' | 'y' | 'z', k: number, mode: ModeAngle, valeurs: Record<string, number> = {}): string | null {
  let arbre: Noeud
  try {
    arbre = analyser(s.saisie, { variable: true, parametres: true })
  } catch {
    return null
  }
  const kk = Math.round(k * 1e6) / 1e6
  if (axe === 'z') {
    try {
      return `${enLatex(substituer(arbre, valeurs), mode, { fractions: true })} = ${latexNb(kk)}`
    } catch {
      return null
    }
  }
  const f = compilerXY(arbre, mode, valeurs, 'y')
  const g = axe === 'x' ? (t: number) => f(kk, t) : (t: number) => f(t, kk)
  const lettre = axe === 'x' ? 'y' : 'x'
  const poly = polynomeDe(g)
  if (poly) return `z = ${latexPolynome(poly, lettre)}`
  try {
    const sub = axe === 'x' ? substituer(remplacerX(arbre, kk), valeurs) : substituer(arbre, { ...valeurs, y: kk })
    return `z = ${enLatex(sub, mode, { fractions: true })}`
  } catch {
    return null
  }
}

// ---------- point et plan tangent ----------

/** Coefficient « aimanté » : une fraction simple (dénominateur ≤ 12) très proche, sinon la valeur calculée. */
export function aimanterCoef(v: number): number {
  for (let q = 1; q <= 12; q++) {
    const r = Math.round(v * q) / q
    if (Math.abs(r - v) < 2e-6 * Math.max(1, Math.abs(v))) return r === 0 ? 0 : r
  }
  return v
}

export interface PlanTangent {
  z0: number
  fx: number
  fy: number
  /** z = fx·x + fy·y + c. */
  c: number
  latex: string
  /** Équation exacte (coefficients reconnus) ou arrondie (« ≈ »). */
  exacte: boolean
}

/** Plan tangent en (a ; b) : dérivées partielles par différences centrées, coefficients aimantés ; null si f n'y est pas dérivable. */
export function planTangent(f: Fonction2, a: number, b: number): PlanTangent | null {
  const z0 = f(a, b)
  if (!Number.isFinite(z0)) return null
  const hx = 1e-5 * (1 + Math.abs(a))
  const hy = 1e-5 * (1 + Math.abs(b))
  const fx = aimanterCoef((f(a + hx, b) - f(a - hx, b)) / (2 * hx))
  const fy = aimanterCoef((f(a, b + hy) - f(a, b - hy)) / (2 * hy))
  if (!Number.isFinite(fx) || !Number.isFinite(fy)) return null
  // Dérivable : les différences à gauche et à droite s'accordent (pas de pointe, comme √(x² + y²) en 0).
  const gx = (f(a + hx, b) - z0) / hx
  const dx = (z0 - f(a - hx, b)) / hx
  const gy = (f(a, b + hy) - z0) / hy
  const dy = (z0 - f(a, b - hy)) / hy
  if (Math.abs(gx - dx) > 1e-2 * (1 + Math.abs(fx)) || Math.abs(gy - dy) > 1e-2 * (1 + Math.abs(fy))) return null
  const c = aimanterCoef(z0 - fx * a - fy * b)
  const lx = reconnaitre(fx, 1e-9)
  const ly = reconnaitre(fy, 1e-9)
  const lc = reconnaitre(c, 1e-9)
  const exacte = lx !== null && ly !== null && lc !== null
  const coefTex = (v: number) => reconnaitre(Math.abs(v), 1e-9) ?? formaterDecimal(Math.round(Math.abs(v) * 100) / 100).latex
  const termes: string[] = []
  ;([[fx, 'x'], [fy, 'y'], [c, '']] as [number, string][]).forEach(([v, l]) => {
    if (Math.abs(v) < 1e-12) return
    const abs = coefTex(v)
    const corps = l ? (abs === '1' ? l : `${abs}${l}`) : abs
    termes.push(termes.length === 0 ? (v < 0 ? `-${corps}` : corps) : v < 0 ? `- ${corps}` : `+ ${corps}`)
  })
  return { z0, fx, fy, c, exacte, latex: `z ${exacte ? '=' : '\\approx'} ${termes.length ? termes.join(' ') : '0'}` }
}

// ---------- préparation (indépendante de la vue) ----------

export interface PointPrepare {
  p: PointSurface
  x: number
  y: number
  z: number
  tangent: PlanTangent | null
}
export interface SurfacePreparee {
  s: SurfaceEspace
  f: Fonction2
  m: Maillage
  valeurs: Record<string, number>
  /** Boîte de la partie montrée (cadrage de la vue). */
  bas: V
  haut: V
  /** Coupe : courbes sur la surface (dans la boîte), courbe ENTIÈRE pour l'encart « à plat » (x = k, y = k), ligne de niveau
   * fine (z = k), équation. */
  coupe: {
    axe: 'x' | 'y' | 'z'
    k: number
    courbes: V[][]
    courbes2D: V[][]
    segments2D: [P2, P2][]
    equation: string | null
    /** Relation : encart « à plat » en repère orthonormé, bornes et lettres des deux autres variables. */
    plat?: { u: [number, number]; v: [number, number]; lettres: [string, string] }
  } | null
  niveaux: { k: number; segs: [V, V][] }[]
  points: PointPrepare[]
  /** Relation F = G : polygones du maillage (marching cubes), filet, boîte. */
  rel?: RelationPreparee
}

/** Tout ce qui ne dépend pas de la vue : maillage, coupes, lignes de niveau, points et plans tangents (surfaces montrées). */
export function preparerSurfaces(liste: SurfaceEspace[], mode: ModeAngle, maintenant = Date.now(), n = MAILLAGE, nRelation = MAILLAGE_RELATION): SurfacePreparee[] {
  const res: SurfacePreparee[] = []
  for (const s of liste) {
    if (s.cache) continue
    if (s.relation) {
      const r = preparerRelation(s, mode, maintenant, nRelation)
      if (r) res.push(r)
      continue
    }
    const valeurs = valeursSurface(s, maintenant)
    const f = fonctionSurface(s, mode, valeurs)
    if (!f) continue
    const m = maillage(f, s.domaine, n)
    const [a, b, c, d] = s.domaine
    // Surface à paramètres : cadrage (et échelle des z) sur les hauteurs atteintes aux bornes des curseurs aussi — rien ne saute
    // quand un curseur bouge ou pendant l'animation.
    let [zb, zh] = [m.zlo, m.zhi]
    for (const [p, q] of Object.entries(s.params ?? {}))
      for (const v of [q.min, q.max]) {
        const g = fonctionSurface(s, mode, { ...valeurs, [p]: v })
        if (!g) continue
        const mm = maillage(g, s.domaine, 12)
        if (mm.trous < 13 * 13) {
          zb = Math.min(zb, mm.zlo)
          zh = Math.max(zh, mm.zhi)
        }
      }
    const bas = { x: a, y: c, z: zb }
    const haut = { x: b, y: d, z: zh }
    let coupe: SurfacePreparee['coupe'] = null
    if (s.coupe) {
      const k = valeursCourbe(s.coupe, maintenant)?.k ?? s.coupe.params.k.v
      if (s.coupe.axe === 'z') {
        const fins = ligneNiveau(f, s.domaine, k, 160)
        const dedans = k >= m.zlo - 1e-9 && k <= m.zhi + 1e-9
        coupe = { axe: 'z', k, courbes: dedans ? chainer(fins).map((l) => l.map(([x, y]) => ({ x, y, z: k }))) : [], courbes2D: [], segments2D: fins, equation: equationCoupe(s, 'z', k, mode, valeurs) }
      } else {
        // Encart : la courbe entière (hors de la boîte des hauteurs aussi), coupée seulement là où elle explose.
        const [ta, tb] = s.coupe.axe === 'x' ? [c, d] : [a, b]
        const zs: number[] = []
        for (let i = 0; i <= 200; i++) {
          const t = ta + ((tb - ta) * i) / 200
          const z = s.coupe.axe === 'x' ? f(k, t) : f(t, k)
          if (Number.isFinite(z)) zs.push(z)
        }
        const [lo, hi] = plageRobuste(zs)
        coupe = { axe: s.coupe.axe, k, courbes: courbeCoupe(f, s.domaine, s.coupe.axe, k, m.zlo, m.zhi), courbes2D: courbeCoupe(f, s.domaine, s.coupe.axe, k, lo, hi), segments2D: [], equation: equationCoupe(s, s.coupe.axe, k, mode, valeurs) }
      }
    }
    const niveaux = s.niveaux
      ? niveauxReguliers(m.zmin, m.zmax).map((k) => ({
          k,
          segs: contourGrille(m.xs, m.ys, (i, j) => m.z[i * (n + 1) + j], k).map(([p, q]) => [{ x: p[0], y: p[1], z: k }, { x: q[0], y: q[1], z: k }] as [V, V]),
        }))
      : []
    const points: PointPrepare[] = []
    for (const p of s.points ?? []) {
      const v = valeursCourbe(p, maintenant) ?? { x: p.params.x.v, y: p.params.y.v }
      const z = f(v.x, v.y)
      if (!Number.isFinite(z)) continue
      points.push({ p, x: v.x, y: v.y, z, tangent: p.tangent ? planTangent(f, v.x, v.y) : null })
    }
    res.push({ s, f, m, valeurs, bas, haut, coupe, niveaux, points })
  }
  return res
}

// ---------- dessin (une vue) ----------

const dot = (a: V, b: V) => a.x * b.x + a.y * b.y + a.z * b.z

/** Index des facettes à l'écran (grille de cases) : un point 3D est-il caché par une surface (plus proche de l'observateur) ? */
function indexOcclusion(polys: { e: P2[]; prof: number[] }[], eps: number) {
  if (!polys.length) return () => false
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const p of polys)
    for (const [x, y] of p.e) {
      x0 = Math.min(x0, x)
      y0 = Math.min(y0, y)
      x1 = Math.max(x1, x)
      y1 = Math.max(y1, y)
    }
  const C = 48
  const w = Math.max(1e-6, (x1 - x0) / C)
  const h = Math.max(1e-6, (y1 - y0) / C)
  const cases: number[][] = Array.from({ length: C * C }, () => [])
  polys.forEach((p, k) => {
    const xs = p.e.map((q) => q[0])
    const ys = p.e.map((q) => q[1])
    const [i0, i1] = [Math.floor((Math.min(...xs) - x0) / w), Math.floor((Math.max(...xs) - x0) / w)].map((i) => Math.max(0, Math.min(C - 1, i)))
    const [j0, j1] = [Math.floor((Math.min(...ys) - y0) / h), Math.floor((Math.max(...ys) - y0) / h)].map((j) => Math.max(0, Math.min(C - 1, j)))
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) cases[j * C + i].push(k)
  })
  return (q: P2, prof: number) => {
    const i = Math.floor((q[0] - x0) / w)
    const j = Math.floor((q[1] - y0) / h)
    if (i < 0 || j < 0 || i >= C || j >= C) return false
    for (const k of cases[j * C + i]) {
      const { e, prof: d } = polys[k]
      // Éventail de triangles : profondeur interpolée au point.
      for (let t = 1; t + 1 < e.length; t++) {
        const [a, b, c] = [e[0], e[t], e[t + 1]]
        const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if (Math.abs(det) < 1e-9) continue
        const l1 = ((b[1] - c[1]) * (q[0] - c[0]) + (c[0] - b[0]) * (q[1] - c[1])) / det
        const l2 = ((c[1] - a[1]) * (q[0] - c[0]) + (a[0] - c[0]) * (q[1] - c[1])) / det
        const l3 = 1 - l1 - l2
        if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue
        if (l1 * d[0] + l2 * d[t] + l3 * d[t + 1] > prof + eps) return true
      }
    }
    return false
  }
}

export interface RenduSurfaces {
  /** Facettes, du plus loin au plus proche (dessinées sous tout le reste). */
  facettes: Primitive[]
  /** Par-dessus : plans de coupe, courbes de coupe, lignes de niveau, plans tangents, points (dessinés après les objets). */
  dessus: Primitive[]
  /** Point 3D caché par une surface (axes, droites, points : parties cachées en pointillé). */
  cache: (p: V) => boolean
}

/**
 * Primitives des surfaces préparées dans une vue : facettes coloriées selon la hauteur (ombrées un peu selon leur pente, le
 * dessous plus sombre), filet fin, triées du plus loin au plus proche ; coupes (courbe épaisse, partie cachée en pointillé),
 * lignes de niveau (parties vues), plans tangents, points.
 */
export function dessinerSurfaces(preps: SurfacePreparee[], ecran: (p: V) => P2, obs: V, options: { etiquettes?: boolean } = {}): RenduSurfaces {
  const items: { prof: number; cle: number; prim: Primitive; e: P2[]; profs: number[] }[] = []
  // Ordre du peintre d'une surface z = f(x ; y) : le long d'un rayon de vue, la profondeur HORIZONTALE croît toujours ; trier les
  // cases par leur profondeur horizontale est donc exact (même là où la surface se replie à l'écran, plus raide que le regard),
  // alors que le centre 3D se trompe sur les pentes raides. Vue de dessus (pas de composante horizontale) : la hauteur départage.
  const horiz = Math.hypot(obs.x, obs.y)
  const cleCase = (c: V) => (obs.x * c.x + obs.y * c.y) + (horiz < 1e-6 ? obs.z * c.z : 1e-3 * obs.z * c.z)
  const lumiere = (() => {
    const l = { x: obs.x * 0.6, y: obs.y * 0.6 - 0.3, z: obs.z * 0.6 + 0.75 }
    const n = Math.hypot(l.x, l.y, l.z) || 1
    return { x: l.x / n, y: l.y / n, z: l.z / n }
  })()
  let taille = 1
  // Grilles du filet (dessinées après coup, parties vues seulement).
  const filets: { s: SurfaceEspace; segs: [V, V][] }[] = []
  // Relations F = G (pas de graphe) : l'ordre du peintre se fait par la profondeur 3D ; avec elles, les surfaces-fonctions
  // aussi (une seule clé de tri commune). Sans relation : exactement comme avant.
  const avecRelations = preps.some((sp) => sp.rel)
  for (const sp of preps) {
    const { m, s } = sp
    taille = Math.max(taille, m.dom[1] - m.dom[0], m.dom[3] - m.dom[2])
    if (sp.rel) {
      taille = Math.max(taille, m.zhi - m.zlo)
      const plageR = Math.max(m.zmax - m.zmin, 1e-9)
      for (const { pts, n } of sp.rel.polys) {
        const c = pts.reduce((acc, p) => ({ x: acc.x + p.x / pts.length, y: acc.y + p.y / pts.length, z: acc.z + p.z / pts.length }), { x: 0, y: 0, z: 0 })
        const dessous = dot(n, obs) < 0
        const ombre = (0.82 + 0.18 * Math.abs(dot(n, lumiere))) * (dessous ? 0.8 : 1)
        const bd = Math.max(0, Math.min(BANDES - 1, Math.floor(((c.z - m.zmin) / plageR) * BANDES)))
        const fill = couleurHauteur(s.teinte, (bd + 0.5) / BANDES, ombre)
        const e = pts.map(ecran)
        const profs = pts.map((p) => dot(p, obs))
        const moy = profs.reduce((x, y) => x + y, 0) / profs.length
        items.push({ prof: moy, cle: moy, prim: { k: 'poly', pts: e, fill, opacite: 1, stroke: fill, filet: 0.7, role: `surface-${s.nom}` }, e, profs })
      }
      filets.push({ s, segs: sp.rel.filet })
      continue
    }
    const plage = Math.max(m.zhi - m.zlo, 1e-9)
    for (let i = 0; i < m.n; i++)
      for (let j = 0; j < m.n; j++) {
        const pts = facette(m, i, j)
        if (!pts) continue
        // Couleur et ombre de la CASE (ses deux triangles ont la même : pas de losanges sur les pentes raides).
        const c = pts.reduce((acc, p) => ({ x: acc.x + p.x / pts.length, y: acc.y + p.y / pts.length, z: acc.z + p.z / pts.length }), { x: 0, y: 0, z: 0 })
        // Normale « vers le haut » (graphe de f) : sa pente ombre un peu ; vue par-dessous, la face est plus sombre.
        const [p0, p1, p2] = [pts[0], pts[1], pts[pts.length - 1]]
        const u = { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z }
        const w = { x: p2.x - p0.x, y: p2.y - p0.y, z: p2.z - p0.z }
        let nrm = { x: u.y * w.z - u.z * w.y, y: u.z * w.x - u.x * w.z, z: u.x * w.y - u.y * w.x }
        if (nrm.z < 0) nrm = { x: -nrm.x, y: -nrm.y, z: -nrm.z }
        const ln = Math.hypot(nrm.x, nrm.y, nrm.z) || 1
        nrm = { x: nrm.x / ln, y: nrm.y / ln, z: nrm.z / ln }
        const dessous = dot(nrm, obs) < 0
        const ombre = (0.82 + 0.18 * Math.abs(dot(nrm, lumiere))) * (dessous ? 0.8 : 1)
        // Couleur selon la hauteur, par BANDES : une case raide est découpée le long des lignes de niveau des bandes (des
        // marches nettes et lisses, jamais des dents de scie dues à une case d'une seule couleur sur une pente raide).
        const h = plage / BANDES
        const zs = pts.map((p) => p.z)
        const b0 = Math.max(0, Math.min(BANDES - 1, Math.floor((Math.min(...zs) - m.zlo) / h)))
        const b1 = Math.max(0, Math.min(BANDES - 1, Math.floor((Math.max(...zs) - m.zlo) / h - 1e-9)))
        const cle = avecRelations ? dot(c, obs) : cleCase(c)
        for (let bd = b0; bd <= b1; bd++) {
          const morceau = b0 === b1 ? pts : bandeZ(pts, m.zlo + bd * h, m.zlo + (bd + 1) * h)
          if (morceau.length < 3) continue
          const fill = couleurHauteur(s.teinte, (bd + 0.5) / BANDES, ombre)
          const e = morceau.map(ecran)
          const profs = morceau.map((p) => dot(p, obs))
          const moy = profs.reduce((x, y) => x + y, 0) / profs.length
          // Bord de la couleur du morceau : pas de fin liseré blanc entre deux morceaux voisins.
          items.push({ prof: moy, cle: avecRelations ? cle : cle + 1e-6 * moy, prim: { k: 'poly', pts: e, fill, opacite: 1, stroke: fill, filet: 0.7, role: `surface-${s.nom}` }, e, profs })
        }
      }
    // Filet : une ligne de grille toutes les `pas` facettes (≈ 10 par direction, jamais une moirure de 40 lignes).
    const pas = Math.max(1, Math.round(m.n / 10))
    const N = m.n + 1
    const dans = (z: number) => Number.isFinite(z) && z >= m.zlo - 1e-9 && z <= m.zhi + 1e-9
    const P = (i: number, j: number): V => ({ x: m.xs[i], y: m.ys[j], z: m.z[i * N + j] })
    const segs: [V, V][] = []
    const arete = (a: V, b: V) => {
      if (dans(a.z) && dans(b.z) && Math.abs(a.z - b.z) < 0.6 * plage) segs.push([a, b])
    }
    for (let i = 0; i <= m.n; i += i + pas > m.n && i < m.n ? m.n - i : pas) for (let j = 0; j < m.n; j++) arete(P(i, j), P(i, j + 1))
    for (let j = 0; j <= m.n; j += j + pas > m.n && j < m.n ? m.n - j : pas) for (let i = 0; i < m.n; i++) arete(P(i, j), P(i + 1, j))
    filets.push({ s, segs })
  }
  items.sort((a, b) => a.cle - b.cle)
  const occl = indexOcclusion(
    items.map((it) => ({ e: it.e, prof: it.profs })),
    0.03 * taille,
  )
  const cache = (p: V) => occl(ecran(p), dot(p, obs))
  const dessus: Primitive[] = []
  // Polyligne posée sur la surface : morceaux vus (trait plein) et cachés (pointillé continu), au milieu de chaque petit côté.
  const polyligne = (pts: V[], stroke: string, ep: number, role: string) => {
    if (pts.length < 2) return
    const milieu = (p: V, q: V) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, z: (p.z + q.z) / 2 })
    let cour: P2[] = [ecran(pts[0])]
    let etat = cache(milieu(pts[0], pts[1]))
    for (let i = 1; i < pts.length; i++) {
      const e = cache(milieu(pts[i - 1], pts[i]))
      if (e !== etat) {
        if (cour.length > 1) dessus.push({ k: 'ligne', pts: cour, stroke, ep, cache: etat, role })
        cour = [ecran(pts[i - 1])]
        etat = e
      }
      cour.push(ecran(pts[i]))
    }
    if (cour.length > 1) dessus.push({ k: 'ligne', pts: cour, stroke, ep, cache: etat, role })
  }
  for (const sp of preps) {
    const { s, m } = sp
    // Lignes de niveau : parties vues seulement (sinon trop chargé).
    for (const nv of sp.niveaux) for (const [a, b] of nv.segs) if (!cache({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: nv.k })) dessus.push({ k: 'seg', a: ecran(a), b: ecran(b), stroke: '#182430', ep: 1.6, role: `niveau-${s.nom}` })
    if (sp.coupe) {
      const { axe, k } = sp.coupe
      const [a, b, c, d] = m.dom
      const [lo, hi] = [m.zlo, m.zhi]
      // Plan de coupe (translucide, borné au domaine et aux hauteurs montrées).
      const coins: V[] =
        axe === 'x'
          ? [{ x: k, y: c, z: lo }, { x: k, y: d, z: lo }, { x: k, y: d, z: hi }, { x: k, y: c, z: hi }]
          : axe === 'y'
            ? [{ x: a, y: k, z: lo }, { x: b, y: k, z: lo }, { x: b, y: k, z: hi }, { x: a, y: k, z: hi }]
            : [{ x: a, y: c, z: k }, { x: b, y: c, z: k }, { x: b, y: d, z: k }, { x: a, y: d, z: k }]
      dessus.push({ k: 'poly', pts: coins.map(ecran), fill: couleurCoupe, opacite: 0.1, stroke: couleurCoupe, filet: 1.5, opaciteTrait: 0.5, role: `plan-coupe-${s.nom}` })
      for (const pl of sp.coupe.courbes) polyligne(pl, couleurCoupe, 4.5, `coupe-${s.nom}`)
    }
    for (const pp of sp.points) {
      const P = { x: pp.x, y: pp.y, z: pp.z }
      if (pp.tangent) {
        const t = pp.tangent
        // Petit carré : assez grand pour se voir, jamais plus haut que la moitié de la boîte quand le plan est très penché.
        const h = Math.min(0.12 * Math.min(m.dom[1] - m.dom[0], m.dom[3] - m.dom[2]), (0.35 * Math.max(m.zhi - m.zlo, 1)) / (Math.abs(t.fx) + Math.abs(t.fy) + 1e-9))
        const z = (x: number, y: number) => t.z0 + t.fx * (x - pp.x) + t.fy * (y - pp.y)
        const coins = [
          [pp.x - h, pp.y - h],
          [pp.x + h, pp.y - h],
          [pp.x + h, pp.y + h],
          [pp.x - h, pp.y + h],
        ].map(([x, y]) => ecran({ x, y, z: z(x, y) }))
        dessus.push({ k: 'poly', pts: coins, fill: COULEUR_TANGENT, opacite: 0.32, stroke: COULEUR_TANGENT, filet: 2, opaciteTrait: 0.9, role: `tangent-${pp.p.nom}` })
      }
      // Pointillé de lecture : du point au plan z = 0 (x et y se lisent au sol).
      if (Math.abs(pp.z) > 1e-9) dessus.push({ k: 'seg', a: ecran(P), b: ecran({ x: pp.x, y: pp.y, z: 0 }), stroke: '#7a8791', ep: 1.5, cache: true, role: 'lecture' })
      const ep = ecran(P)
      dessus.push({ k: 'pt', p: ep, couleur: '#182430', r: 7, cache: cache(P), role: `point-${pp.p.nom}`, nom: pp.p.nom })
      if (options.etiquettes !== false) dessus.push({ k: 'txt', p: [ep[0] - 22, ep[1] - 16], texte: pp.p.nom, couleur: '#182430', taille: 30, italique: true, ancre: 'middle', role: `nom-${pp.p.nom}`, de: ep })
    }
  }
  // Filet par-dessus les facettes (sous les axes et les objets) : seulement ses parties vues.
  const grille: Primitive[] = []
  for (const { s, segs } of filets)
    for (const [a, b] of segs) if (!cache({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 })) grille.push({ k: 'seg', a: ecran(a), b: ecran(b), stroke: 'rgba(24,36,48,0.38)', ep: 1.1, role: `filet-${s.nom}` })
  return { facettes: [...items.map((it) => it.prim), ...grille], dessus, cache }
}

// ---------- colonne de droite : légendes, encarts « à plat », points lus ----------

export const LARGEUR_COLONNE = 290

/** Cadre de la figure et colonne de droite (encarts, légendes) quand des surfaces sont montrées. */
export function partagerCadre(c: Cadre): { figure: Cadre; colonne: Cadre } {
  return { figure: { ...c, w: c.w - LARGEUR_COLONNE - 12 }, colonne: { x: c.x + c.w - LARGEUR_COLONNE, y: c.y, w: LARGEUR_COLONNE - 8, h: c.h } }
}

export interface BoiteColonne {
  sorte: 'encart' | 'point' | 'legende'
  cadre: Cadre
  sp: SurfacePreparee
  point?: PointPrepare
}

/** Place les boîtes de la colonne : encarts des coupes en haut, points lus (et plans tangents) ensuite, légendes en bas. */
export function disposerColonne(preps: SurfacePreparee[], col: Cadre, echelle = 1): BoiteColonne[] {
  const g = 8
  const legendes = preps.map((sp) => ({ sorte: 'legende' as const, sp, h: 52 + (sp.m.coupee ? 14 : 0) + (echelle < 1 ? 14 : 0) }))
  const points = preps.flatMap((sp) => sp.points.map((pt) => ({ sorte: 'point' as const, sp, point: pt, h: pt.tangent ? 72 : 40 })))
  const encarts = preps.filter((sp) => sp.coupe).slice(0, 2)
  const fixe = legendes.reduce((s, x) => s + x.h + g, 0) + points.reduce((s, x) => s + x.h + g, 0)
  const hEncart = encarts.length ? Math.max(120, Math.min(270, (col.h - fixe) / encarts.length - g)) : 0
  const res: BoiteColonne[] = []
  let y = col.y
  for (const sp of encarts) {
    res.push({ sorte: 'encart', sp, cadre: { x: col.x, y, w: col.w, h: hEncart } })
    y += hEncart + g
  }
  for (const p of points) {
    if (y + p.h > col.y + col.h - legendes.reduce((s, x) => s + x.h + g, 0)) break
    res.push({ sorte: 'point', sp: p.sp, point: p.point, cadre: { x: col.x, y, w: col.w, h: p.h } })
    y += p.h + g
  }
  let yb = col.y + col.h
  for (const l of [...legendes].reverse()) {
    yb -= l.h
    res.push({ sorte: 'legende', sp: l.sp, cadre: { x: col.x, y: yb, w: col.w, h: l.h } })
    yb -= g
  }
  return res
}

/** Repère « à plat » d'un encart : échelles et polylignes de la coupe dans la zone `zone` (px de la diapo). */
export function tracerEncart(sp: SurfacePreparee, zone: Cadre): { segs: [P2, P2][]; axes: [P2, P2][]; bornes: { h: [number, number]; v: [number, number] }; extremes: [number, number] | null; lettres: [string, string]; versEcran: (u: number, v: number) => P2 } | null {
  const c = sp.coupe
  if (!c) return null
  const [a, b, cc, d] = sp.m.dom
  let hu: [number, number]
  let hv: [number, number]
  let segs2: [P2, P2][]
  let lettres: [string, string]
  let extremes: [number, number] | null = null
  if (c.plat) {
    // Relation : le plan de coupe dans la boîte (repère orthonormé : un cercle reste un cercle).
    hu = c.plat.u
    hv = c.plat.v
    segs2 = c.segments2D
    lettres = c.plat.lettres
  } else if (c.axe === 'z') {
    hu = [a, b]
    hv = [cc, d]
    segs2 = c.segments2D
    lettres = ['x', 'y']
  } else {
    hu = c.axe === 'x' ? [cc, d] : [a, b]
    const pts = c.courbes2D.flat()
    const zs = pts.map((p) => p.z)
    let lo = zs.length ? Math.min(...zs) : -1
    let hi = zs.length ? Math.max(...zs) : 1
    if (zs.length) extremes = [lo, hi]
    if (hi - lo < 1e-6) [lo, hi] = [lo - 1, hi + 1]
    const marge = (hi - lo) * 0.1
    hv = [lo - marge, hi + marge]
    segs2 = c.courbes2D.flatMap((pl) => pl.slice(1).map((p, i) => [[c.axe === 'x' ? pl[i].y : pl[i].x, pl[i].z], [c.axe === 'x' ? p.y : p.x, p.z]] as [P2, P2]))
    lettres = [c.axe === 'x' ? 'y' : 'x', 'z']
  }
  // Ligne de niveau : repère orthonormé (un cercle reste un cercle) ; coupe verticale : chaque axe sa propre échelle.
  let ku = zone.w / (hu[1] - hu[0])
  let kv = zone.h / (hv[1] - hv[0])
  let ox = zone.x
  let oy = zone.y
  if (c.axe === 'z' || c.plat) {
    const k = Math.min(ku, kv)
    ox += (zone.w - k * (hu[1] - hu[0])) / 2
    oy += (zone.h - k * (hv[1] - hv[0])) / 2
    ku = kv = k
  }
  const versEcran = (u: number, v: number): P2 => [ox + (u - hu[0]) * ku, oy + (hv[1] - v) * kv]
  const axes: [P2, P2][] = []
  if (hv[0] <= 0 && hv[1] >= 0) axes.push([versEcran(hu[0], 0), versEcran(hu[1], 0)])
  if (hu[0] <= 0 && hu[1] >= 0) axes.push([versEcran(0, hv[0]), versEcran(0, hv[1])])
  return { segs: segs2.map(([p, q]) => [versEcran(p[0], p[1]), versEcran(q[0], q[1])]), axes, bornes: { h: hu, v: hv }, extremes, lettres, versEcran }
}

/** Valeurs par défaut d'un nouveau paramètre (mêmes que le traceur 2D). */
export const nouveauParametre = (): Parametre => ({ ...PARAMETRE_DEFAUT })

/** Notes du PowerPoint (texte) d'une surface : expression, domaine, coupe, points lus et plans tangents. */
export function notesSurface(sp: SurfacePreparee, versTexte: (t: string) => string): string[] {
  if (sp.rel) return notesRelation(sp, versTexte)
  const { s, m } = sp
  // Vrai signe moins dans les notes (« z = 2x − 4y + 3 »).
  const texteLatex = (t: string) => versTexte(t).replace(/-/g, '−')
  const [a, b, c, d] = s.domaine
  const l = [`${texteLatex(latexSurface(s))} sur [${texteCourt(a)} ; ${texteCourt(b)}] × [${texteCourt(c)} ; ${texteCourt(d)}]${s.params ? ` (${Object.entries(sp.valeurs).map(([k, v]) => `${k} = ${texteCourt(v)}`).join(', ')})` : ''} ; z de ${texteCourt(m.zmin)} à ${texteCourt(m.zmax)}${m.coupee ? ' (surface coupée)' : ''}`]
  if (sp.coupe) l.push(`Coupe de ${s.nom} par ${sp.coupe.axe} = ${texteCourt(sp.coupe.k)}${sp.coupe.equation ? ` : ${texteLatex(sp.coupe.equation)}` : ''}`)
  if (s.niveaux) l.push(`Lignes de niveau de ${s.nom} : z = ${sp.niveaux.map((n) => texteCourt(n.k)).join(' ; ')}`)
  for (const pp of sp.points) {
    l.push(`${pp.p.nom}(${texteCourt(pp.x)} ; ${texteCourt(pp.y)} ; ${texteLatex(latexNb(pp.z))}) sur ${s.nom}${pp.tangent ? ` ; plan tangent : ${texteLatex(pp.tangent.latex)}` : ''}`)
  }
  return l
}
