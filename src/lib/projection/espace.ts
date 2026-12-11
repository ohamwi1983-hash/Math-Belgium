/**
 * Traceur 3D de l'écran blanc (planche 4 de « projection 2 », validée le 30/11/2026) — partie PURE (aucun DOM).
 *
 * Repère du cours : x vers l'observateur (oblique en perspective cavalière), y vers la droite, z vers le haut. Une page
 * « Espace (3D) » porte UN élément `Espace` (objets tapés, solide, section, réglages) ; sa vue (cavalière, libre qui
 * tourne, face, dessus, côté, les quatre ; zoom) est un réglage de la PAGE (`PageBlanche.espace`), partagé avec l'autre
 * écran. Tout est recalculé depuis les DONNÉES (définitions tapées), jamais une image : net à l'export.
 *
 * Géométrie réutilisée des générateurs de 4e (sans rien y changer) : gabarits des solides et leur nommage
 * (`generateurs/solide3D/gabarits.ts`, ramenés au repère du cours par `versRepere`), opérations vectorielles, droite ∩
 * plan et droite ∩ droite (`generateurs/solide3D/geometrieEspace.ts`), polygone de section d'un solide convexe dans le
 * cas transversal (`generateurs/sectionPlaneSolide/polygoneSection.ts` — un repli robuste traite les plans qui passent
 * par un sommet ou contiennent une face), normale extérieure d'une face (`ui/solide3DSketch.ts`) et constantes de la
 * perspective cavalière (`ui/projectionCavaliere.ts` : 45°, coefficient ½).
 */
import type { Point3D, Solide3D } from '../../entrainement/4e/core/geometrieEspace.types'
import { GABARITS_SOLIDE3D } from '../../entrainement/4e/generateurs/solide3D/gabarits'
import {
  additionner3D,
  intersectionDeuxDroites3D,
  intersectionDroitePlan,
  multiplierScalaire3D,
  produitScalaire3D,
  produitVectoriel3D,
  soustraire3D,
} from '../../entrainement/4e/generateurs/solide3D/geometrieEspace'
import { calculerPolygoneSection } from '../../entrainement/4e/generateurs/sectionPlaneSolide/polygoneSection'
import { normaleExterieureFace } from '../../entrainement/4e/ui/solide3DSketch'
import { ANGLE_CAVALIER, COEFFICIENT_REDUCTION, projeterPoint3D } from '../../entrainement/4e/ui/projectionCavaliere'
import { analyser, ErreurCalcul, evaluer } from './calculatrice'
import type { Noeud } from './calculatrice'
import { compilerXY } from './traceur'
import { arreterAnimation, latexNombre, PARAMETRE_DEFAUT } from './traceurEnrichi'
import type { Parametre } from './traceurEnrichi'
import { dessinerSurfaces, echelleZ, estPremierDegre, fonctionSurface, lirePointSurface, lireSurface, MAILLAGE, NOMS_SURFACES, preparerSurfaces, surfacesDe } from './surfaces'
import type { RenduSurfaces, SurfaceEspace, SurfacePreparee } from './surfaces'
import { DOMAINE_Z_RELATION, estPlanRelation, lireRelation, MAILLAGE_RELATION, NOMS_RELATIONS } from './surfacesImplicites'
import type { ModeAngle } from './calculatrice'
import { valeursCourbe } from './traceurEnrichi'
import {
  boiteCourbe,
  cacheParCourbe,
  coniqueConeDouble,
  dessinerConique,
  dessinerCourbe,
  dessinerSectionCourbe,
  NOMS_BASES,
  natureSectionCourbe,
  octaedre,
  planDansBoite,
  planDeRegle,
  pointsCadreCourbe,
  pointsNommesCourbe,
  prismeRegulier,
  rayonConeDouble,
  regleValide,
  sectionCourbe,
} from './solidesEspace'
import type { Conique, PlanRegle, SectionCourbe, SolideCourbe } from './solidesEspace'
export type { PlanRegle, SolideCourbe } from './solidesEspace'
import {
  boiteSysteme,
  calculerOmbre,
  deplierCourbe,
  deplierPolyedre,
  dessinerPatronCourbe,
  dessinerPatronPolyedre,
  deuxDroitesValide,
  longueurOmbre,
  patronValide,
  pointsCadrePatron,
  positionDeuxDroites,
  resoudreSysteme,
  SORTES_PATRON,
  soleilValide,
  systemeValide,
  texteCourt,
  texteDistance,
} from './outilsEspace'
import type { DeuxDroitesEspace, OmbreCalculee, PatronEspace, PositionDeuxDroites, ResolutionSysteme, SoleilEspace, SystemeEspace } from './outilsEspace'
export type { DeuxDroitesEspace, PatronEspace, SoleilEspace, SystemeEspace } from './outilsEspace'

export type V = Point3D
export type Coord = [number, number, number]

// ---------- données ----------

export type DefPoint = { c: Coord } | { milieu: [string, string] } | { arete: [string, string]; t: number }
export type DefVecteur = { c: Coord } | { de: string; a: string }
export type DefDroite = { par: [string, string] } | { point: string | Coord; dir: string | Coord }
export type DefPlan = { par: [string, string, string] } | { eq: [number, number, number, number] }

export type ObjetEspace =
  | { id: string; nom: string; sorte: 'point'; def: DefPoint; couleur: string; cache?: boolean }
  | { id: string; nom: string; sorte: 'vecteur'; def: DefVecteur; couleur: string; cache?: boolean }
  | { id: string; nom: string; sorte: 'droite'; def: DefDroite; couleur: string; cache?: boolean }
  | { id: string; nom: string; sorte: 'plan'; def: DefPlan; couleur: string; cache?: boolean }

/** Lot 1 des traceurs (11/12/2026) : prisme droit (base régulière à n côtés), octaèdre, cylindre, cône, sphère ; cône double
 * (coniques, 6e). Une sorte inconnue (séance venue d'une version plus récente) est ignorée (`solideValide`), jamais une erreur. */
export type SorteSolide = 'cube' | 'pave' | 'pyramide' | 'tetraedre' | 'prisme' | 'octaedre' | 'cylindre' | 'cone' | 'sphere' | 'coneDouble'
export interface SolideEspace {
  sorte: SorteSolide
  /** Cube : [arête] ; pavé : [longueur (x), largeur (y), hauteur (z)] ; pyramide : [côté de la base, hauteur] ; tétraèdre : [échelle] ;
   * prisme : [côtés de la base n (3 à 8), côté, hauteur] ; octaèdre : [arête] ; cylindre, cône : [rayon, hauteur] ; sphère : [rayon] ;
   * cône double : [demi-angle au sommet (degrés), hauteur d'une nappe]. */
  dims: number[]
}

/** Section d'un solide : par trois points nommés (« plan IJK »), par un plan de la liste, ou par un plan RÉGLÉ (curseurs h, β, d,
 * animables ; 11/12/2026 — `solidesEspace.ts`). */
export type SectionEspace = { noms: [string, string, string] } | { plan: string } | PlanRegle

export interface Espace {
  genre: 'espace'
  id: string
  objets: ObjetEspace[]
  solide?: SolideEspace
  section?: SectionEspace
  /** « d'un coup » (tout colorié) ou « face par face » (« Suivant » trace un côté de plus). */
  sectionMode?: 'coup' | 'faces'
  /** Face par face : nombre de côtés tracés. */
  sectionPas?: number
  /** Nature de la section écrite (sur demande). */
  nature?: boolean
  /** Axes du repère (cachés d'office quand un solide est posé). */
  axes: boolean
  /** Pointillés de lecture des coordonnées des points. */
  lecture: boolean
  /** Cartes de positions relatives cachées (clé « id1|id2 ») : la classe cherche d'abord. */
  masquees?: string[]
  /** Surfaces z = f(x ; y) (08/12/2026, `surfaces.ts`) — FACULTATIF : une page d'avant (sans ce champ) est relue et dessinée
   * à l'identique. */
  surfaces?: SurfaceEspace[]
  /** Lot 3 des traceurs 3D (11/12/2026, `outilsEspace.ts`) — champs FACULTATIFS, lus de façon tolérante (donnée abîmée ignorée) :
   * une page sans eux est relue et dessinée à l'identique. Ombre au soleil (curseurs α, θ ; piquet ; construction). */
  soleil?: SoleilEspace
  /** Trois plans (système 3 × 3) tapés par leur équation. */
  systeme?: SystemeEspace
  /** Deux droites (par deux points ou point + vecteur) : position relative, perpendiculaire commune, distance. */
  deuxDroites?: DeuxDroitesEspace
  /** Patron du solide posé : dépliage animé (curseur t de 0 à 100 %). */
  patron?: PatronEspace
}

export type { ModeVue, VueEspace } from './vueEspace'
export { VUE_DEPART, vueEspaceDe, ZOOM_MIN, ZOOM_MAX, validerVueEspace } from './vueEspace'
import type { ModeVue, VueEspace } from './vueEspace'

export const COULEURS_ESPACE = {
  point: '#1d52a8',
  vecteur: '#b23a3a',
  droite: '#33434f',
  section: '#b65c1f',
  intersection: '#182430',
}
/** Plans translucides : chacun sa couleur (orange, bleu, vert, violet, gris). */
export const COULEURS_PLANS = ['#d9822b', '#3a78c2', '#2f8a5f', '#7a52b3', '#7a8791']

export function nouvelEspace(id: string): Espace {
  return { genre: 'espace', id, objets: [], axes: true, lecture: true }
}

// ---------- outils ----------

const v3 = (c: Coord): V => ({ x: c[0], y: c[1], z: c[2] })
const norme = (v: V) => Math.sqrt(produitScalaire3D(v, v))
const EPS = 1e-9
const nul = (x: number, e = 1e-7) => Math.abs(x) < e
const pgcd = (a: number, b: number): number => (b < 1e-9 ? a : pgcd(b, a % b))

/** Nombre en texte français court (« − », virgule décimale). */
export function texteNombre(v: number): string {
  const w = Math.round(v * 1000) / 1000
  return String(w === 0 ? 0 : w).replace('.', ',').replace('-', '−')
}

/** LaTeX d'un nombre : décimal court, fraction, racine reconnue ; sinon « ≈ » au centième. */
const nb = (v: number) => latexNombre(Math.abs(v) < 1e-12 ? 0 : v)
export const latexTriplet = (p: V) => `\\left(${nb(p.x)}\\,;\\,${nb(p.y)}\\,;\\,${nb(p.z)}\\right)`

/** Vecteur directeur « propre » : composantes entières premières entre elles quand c'est possible, première non nulle > 0. */
export function directionPropre(d: V): V {
  const c = [d.x, d.y, d.z]
  const m = Math.max(...c.map(Math.abs))
  if (m < EPS) return d
  let w = c.map((x) => x / m)
  // Dénominateur commun ≤ 60.
  for (let q = 1; q <= 60; q++) {
    const e = w.map((x) => x * q)
    if (e.every((x) => Math.abs(x - Math.round(x)) < 1e-7)) {
      const ent = e.map((x) => Math.round(x))
      const g = ent.reduce((a, b) => pgcd(Math.abs(a), Math.abs(b)), 0) || 1
      w = ent.map((x) => x / g)
      break
    }
  }
  const premier = w.find((x) => Math.abs(x) > 1e-9) ?? 1
  if (premier < 0) w = w.map((x) => -x)
  return { x: w[0] + 0, y: w[1] + 0, z: w[2] + 0 }
}

// ---------- solides (gabarits des générateurs, ramenés au repère du cours) ----------

/**
 * Les gabarits des générateurs ont x horizontal (A → B), y en profondeur (A → D), z vers le haut ; le repère du cours a
 * x vers l'observateur, y vers la droite. On garde le NOMMAGE (ABCDEFGH : A devant à gauche, D derrière) :
 * x_cours = profondeur − y_gabarit, y_cours = x_gabarit.
 */
function versRepere(s: Solide3D, echelle: (p: V) => V): Solide3D {
  const sommets: Record<string, V> = {}
  const prof = Math.max(...Object.values(s.sommets).map((p) => echelle(p).y))
  for (const [nom, p] of Object.entries(s.sommets)) {
    const q = echelle(p)
    sommets[nom] = { x: prof - q.y + 0, y: q.x, z: q.z }
  }
  return { ...s, sommets, faces: s.faces.map((f) => [...f]) }
}

const DIMS_DEFAUT: Record<SorteSolide, number[]> = { cube: [4], pave: [6, 3, 4], pyramide: [4, 5], tetraedre: [5], prisme: [3, 4, 4], octaedre: [4], cylindre: [2, 4], cone: [2, 4], sphere: [2], coneDouble: [30, 4] }
export const SORTES_SOLIDES = Object.keys(DIMS_DEFAUT) as SorteSolide[]
/** Solides courbes (pas de sommets ni d'arêtes : section exacte, `solidesEspace.ts`). */
export const SOLIDES_COURBES: SorteSolide[] = ['cylindre', 'cone', 'sphere', 'coneDouble']
export const estCourbe = (s: SolideEspace | undefined) => !!s && SOLIDES_COURBES.includes(s.sorte)

export function dimsParDefaut(sorte: SorteSolide): number[] {
  return [...(DIMS_DEFAUT[sorte] ?? [4])]
}

/** Lecture tolérante : un solide d'une sorte inconnue (ou abîmé) est ignoré. */
export function solideValide(s: unknown): s is SolideEspace {
  return !!s && typeof s === 'object' && SORTES_SOLIDES.includes((s as SolideEspace).sorte) && Array.isArray((s as SolideEspace).dims)
}

const dimOk = (x: number | undefined, def: number) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : def)

/** Solide courbe (cylindre, cône, sphère, cône double) placé comme les gabarits : dans l'octant positif, posé sur le sol
 * (le cône double : sommet à l'origine). */
export function solideCourbeDe(s: SolideEspace): SolideCourbe | null {
  if (!estCourbe(s)) return null
  const d = s.dims.length ? s.dims : dimsParDefaut(s.sorte)
  const def = DIMS_DEFAUT[s.sorte]
  if (s.sorte === 'coneDouble') {
    const a = dimOk(d[0], 30)
    return { genre: 'coneDouble', c: { x: 0, y: 0, z: 0 }, alpha: (Math.max(5, Math.min(80, a)) * Math.PI) / 180, H: dimOk(d[1], 4) }
  }
  const r = dimOk(d[0], def[0])
  if (s.sorte === 'sphere') return { genre: 'sphere', c: { x: r, y: r, z: r }, r }
  return { genre: s.sorte as 'cylindre' | 'cone', c: { x: r, y: r, z: 0 }, r, h: dimOk(d[1], def[1]) }
}

/** Noms des sommets (polyèdres) ou des points nommés (solides courbes : O, O′, S). */
export function nomsSommets(s: SolideEspace): string[] {
  const c = solideCourbeDe(s)
  return Object.keys(c ? pointsNommesCourbe(c) : construireSolide(s).sommets)
}

export function construireSolide(s: SolideEspace): Solide3D {
  const d = s.dims.length ? s.dims : dimsParDefaut(s.sorte)
  const ok = dimOk
  if (s.sorte === 'prisme') {
    const n = Math.round(d[0])
    return prismeRegulier(Number.isFinite(n) && n >= 3 && n <= 8 ? n : 3, ok(d[1], 4), ok(d[2], 4))
  }
  if (s.sorte === 'octaedre') return octaedre(ok(d[0], 4))
  if (estCourbe(s)) {
    // Solide courbe : seulement ses points nommés (jamais de faces : le dessin et la section passent par `solidesEspace.ts`).
    const c = solideCourbeDe(s)!
    return { id: s.sorte, label: s.sorte, sommets: pointsNommesCourbe(c), faces: [] }
  }
  if (s.sorte === 'cube') {
    const k = ok(d[0], 4) / 4
    return versRepere(GABARITS_SOLIDE3D.cube, (p) => multiplierScalaire3D(p, k))
  }
  if (s.sorte === 'pave') {
    // Gabarit 6 × 3 × 4 : longueur selon x_gabarit (→ y du cours), largeur en profondeur (→ x du cours).
    const L = ok(d[0], 6)
    const l = ok(d[1], 3)
    const h = ok(d[2], 4)
    return versRepere(GABARITS_SOLIDE3D.parallelepipede, (p) => ({ x: (p.x * L) / 6, y: (p.y * l) / 3, z: (p.z * h) / 4 }))
  }
  if (s.sorte === 'pyramide') {
    const c = ok(d[0], 4)
    const h = ok(d[1], 5)
    return versRepere(GABARITS_SOLIDE3D.pyramideCarree, (p) => ({ x: (p.x * c) / 4, y: (p.y * c) / 4, z: (p.z * h) / 5 }))
  }
  const k = ok(d[0], 5) / 5
  return versRepere(GABARITS_SOLIDE3D.tetraedre, (p) => multiplierScalaire3D(p, k))
}

/** Renomme un point partout où il sert (définitions des autres objets, section). */
export function renommerPoint(e: Espace, ancien: string, nouveau: string): Espace {
  const rn = (n: string) => (n === ancien ? nouveau : n)
  const objets = e.objets.map((o): ObjetEspace => {
    if (o.sorte === 'point') {
      const d = o.def
      return { ...o, nom: rn(o.nom), def: 'milieu' in d ? { milieu: [rn(d.milieu[0]), rn(d.milieu[1])] } : 'arete' in d ? { arete: [rn(d.arete[0]), rn(d.arete[1])], t: d.t } : d }
    }
    if (o.sorte === 'vecteur') return 'de' in o.def ? { ...o, nom: o.nom === `${o.def.de}${o.def.a}` ? `${rn(o.def.de)}${rn(o.def.a)}` : o.nom, def: { de: rn(o.def.de), a: rn(o.def.a) } } : o
    if (o.sorte === 'droite') return 'par' in o.def ? { ...o, def: { par: [rn(o.def.par[0]), rn(o.def.par[1])] } } : { ...o, def: { point: typeof o.def.point === 'string' ? rn(o.def.point) : o.def.point, dir: o.def.dir } }
    return 'par' in o.def ? { ...o, def: { par: o.def.par.map(rn) as [string, string, string] } } : o
  })
  const section = e.section && 'noms' in e.section ? { noms: e.section.noms.map(rn) as [string, string, string] } : e.section
  return { ...e, objets, ...(section ? { section } : {}) }
}

/**
 * Pose (ou change) le solide : les points posés sur l'ancien solide partent (et la section) ; un point déjà nommé comme un
 * sommet (A(2 ; 1 ; 3) avant le cube ABCDEFGH) est renommé A′ (ou la lettre libre suivante), partout où il sert — sinon
 * « I milieu de [AB] » prendrait le mauvais A. Axes cachés d'office.
 */
export function poserSolide(e: Espace, s: SolideEspace | undefined): Espace {
  const ancien = solideValide(e.solide) ? nomsSommets(e.solide) : []
  const surSolide = (o: ObjetEspace) => o.sorte === 'point' && ('arete' in o.def || 'milieu' in o.def) && (('arete' in o.def ? o.def.arete : (o.def as { milieu: [string, string] }).milieu).some((n) => ancien.includes(n)))
  let x: Espace = { ...e, objets: e.objets.filter((o) => !surSolide(o)), section: undefined, sectionPas: 0, solide: s, axes: !s }
  // Ce qui dépendait des points retirés part aussi.
  const restants = new Set(x.objets.map((o) => o.nom))
  x = { ...x, objets: x.objets.filter((o) => !/"([A-Z]'?)"/.test(JSON.stringify(o.def)) || [...JSON.stringify(o.def).matchAll(/"([A-Z]'?)"/g)].every((m) => restants.has(m[1]) || ancien.includes(m[1]))) }
  if (!s) return x
  const sommets = nomsSommets(s)
  for (const o of [...x.objets]) {
    if (o.sorte !== 'point' || !sommets.includes(o.nom)) continue
    const pris = [...sommets, ...x.objets.map((y) => y.nom)]
    const nouveau = !pris.includes(`${o.nom}'`) ? `${o.nom}'` : nomPointLibre(pris)
    x = renommerPoint(x, o.nom, nouveau)
  }
  return x
}

export const NOMS_SOLIDES: Record<SorteSolide, string> = { cube: 'Cube', pave: 'Pavé', pyramide: 'Pyramide', tetraedre: 'Tétraèdre', prisme: 'Prisme droit', octaedre: 'Octaèdre', cylindre: 'Cylindre', cone: 'Cône', sphere: 'Sphère', coneDouble: 'Cône double' }
export function latexSolide(s: SolideEspace): string {
  const so = construireSolide(s)
  const noms = Object.keys(so.sommets).join('')
  const d = s.dims.length ? s.dims : dimsParDefaut(s.sorte)
  const c = solideCourbeDe(s)
  if (s.sorte === 'prisme') {
    const n = Object.keys(so.sommets).length / 2
    return `\\text{Prisme droit } ${noms.slice(0, n)}\\text{-}${noms.slice(n)}\\text{, base : ${NOMS_BASES[n]} de côté } ${nb(dimOk(d[1], 4))}\\text{, hauteur } ${nb(dimOk(d[2], 4))}`
  }
  if (s.sorte === 'octaedre') return `\\text{Octaèdre } ${noms}\\text{, arête } ${nb(dimOk(d[0], 4))}`
  if (c?.genre === 'cylindre') return `\\text{Cylindre d’axe } [OO']\\text{, rayon } ${nb(c.r)}\\text{, hauteur } ${nb(c.h)}`
  if (c?.genre === 'cone') return `\\text{Cône de sommet } S\\text{, rayon } ${nb(c.r)}\\text{, hauteur } ${nb(c.h)}`
  if (c?.genre === 'sphere') return `\\text{Sphère de centre } O\\text{, rayon } ${nb(c.r)}`
  if (c?.genre === 'coneDouble') return `\\text{Cône double de sommet } S\\text{, demi-angle } ${nb((c.alpha * 180) / Math.PI)}^{\\circ}`
  if (s.sorte === 'cube') return `\\text{Cube } ${noms}\\text{, arête } ${nb(d[0])}`
  if (s.sorte === 'pave') return `\\text{Pavé } ${noms}\\text{, } ${nb(d[0])} \\times ${nb(d[1])} \\times ${nb(d[2])}`
  if (s.sorte === 'pyramide') return `\\text{Pyramide } SABCD\\text{, base } ${nb(d[0])}\\text{, hauteur } ${nb(d[1])}`
  return `\\text{Tétraèdre } ${noms}`
}

/** Arêtes distinctes d'un solide (avec leurs faces). */
export function aretesSolide(s: Solide3D): { a: string; b: string; faces: number[] }[] {
  const t = new Map<string, { a: string; b: string; faces: number[] }>()
  s.faces.forEach((f, i) => {
    for (let k = 0; k < f.length; k++) {
      const [a, b] = [f[k], f[(k + 1) % f.length]].sort()
      const cle = `${a}${b}`
      const e = t.get(cle)
      if (e) e.faces.push(i)
      else t.set(cle, { a, b, faces: [i] })
    }
  })
  return [...t.values()]
}

const nomFace = (s: Solide3D, i: number) => s.faces[i].join('')

// ---------- résolution des objets ----------

export interface Plan {
  /** Normale et constante : n·X = k. */
  n: V
  k: number
}
export interface DroiteR {
  p: V
  d: V
}
export interface Resolu {
  solide: Solide3D | null
  points: Map<string, V>
  vecteurs: Map<string, V>
  droites: Map<string, DroiteR>
  plans: Map<string, Plan>
  /** Points posés sur une arête (glissables) : arête et t. */
  surArete: Map<string, { a: string; b: string; t: number }>
  /** Solide courbe (cylindre, cône, sphère, cône double) : `solide` est alors null. FACULTATIF (absent = aucun). */
  courbe?: SolideCourbe | null
}

export function planParPoints(a: V, b: V, c: V): Plan | null {
  const n = produitVectoriel3D(soustraire3D(b, a), soustraire3D(c, a))
  const m = norme(n)
  if (m < 1e-9 * Math.max(1, norme(soustraire3D(b, a)) * norme(soustraire3D(c, a)))) return null
  const np = directionPropre(n)
  return { n: np, k: produitScalaire3D(np, a) }
}

export function resoudre(e: Pick<Espace, 'objets' | 'solide'>): Resolu {
  const valide = solideValide(e.solide) ? e.solide : undefined
  const courbe = valide ? solideCourbeDe(valide) : null
  const solide = valide && !courbe ? construireSolide(valide) : null
  const points = new Map<string, V>()
  const vecteurs = new Map<string, V>()
  const droites = new Map<string, DroiteR>()
  const plans = new Map<string, Plan>()
  const surArete = new Map<string, { a: string; b: string; t: number }>()
  if (solide) for (const [n, p] of Object.entries(solide.sommets)) points.set(n, p)
  if (courbe) for (const [n, p] of Object.entries(pointsNommesCourbe(courbe))) points.set(n, p)
  for (const o of e.objets) {
    if (o.sorte === 'point') {
      const d = o.def
      if ('c' in d) points.set(o.nom, v3(d.c))
      else if ('milieu' in d) {
        const a = points.get(d.milieu[0])
        const b = points.get(d.milieu[1])
        if (a && b) points.set(o.nom, multiplierScalaire3D(additionner3D(a, b), 0.5))
      } else {
        const a = points.get(d.arete[0])
        const b = points.get(d.arete[1])
        if (a && b) {
          points.set(o.nom, additionner3D(a, multiplierScalaire3D(soustraire3D(b, a), d.t)))
          surArete.set(o.nom, { a: d.arete[0], b: d.arete[1], t: d.t })
        }
      }
    } else if (o.sorte === 'vecteur') {
      const d = o.def
      if ('c' in d) vecteurs.set(o.nom, v3(d.c))
      else {
        const a = points.get(d.de)
        const b = points.get(d.a)
        if (a && b) vecteurs.set(o.nom, soustraire3D(b, a))
      }
    } else if (o.sorte === 'droite') {
      const d = o.def
      if ('par' in d) {
        const a = points.get(d.par[0])
        const b = points.get(d.par[1])
        if (a && b && norme(soustraire3D(b, a)) > 1e-9) droites.set(o.id, { p: a, d: soustraire3D(b, a) })
      } else {
        const p = typeof d.point === 'string' ? points.get(d.point) : v3(d.point)
        const u = typeof d.dir === 'string' ? vecteurs.get(d.dir) : v3(d.dir)
        if (p && u && norme(u) > 1e-9) droites.set(o.id, { p, d: u })
      }
    } else {
      const d = o.def
      if ('par' in d) {
        const [a, b, c] = d.par.map((n) => points.get(n))
        const pl = a && b && c ? planParPoints(a, b, c) : null
        if (pl) plans.set(o.id, pl)
      } else {
        const [a, b, c, k] = d.eq
        if (norme({ x: a, y: b, z: c }) > 1e-12) plans.set(o.id, { n: { x: a, y: b, z: c }, k })
      }
    }
  }
  return { solide, points, vecteurs, droites, plans, surArete, ...(courbe ? { courbe } : {}) }
}

// ---------- LaTeX des objets ----------

const lettre = (s: string) => s.replace(/^([A-Za-z])(\d+)$/, '$1_{$2}').replace(/^pi_?(\d*)$/i, (_m, i: string) => (i ? `\\pi_{${i}}` : '\\pi'))

/** « x + y + z = 3 », « −x + y + z = 1 », « 2x + 2y + 2z = 1 ». */
export function latexEquationPlan(a: number, b: number, c: number, k: number): string {
  const termes: string[] = []
  ;([[a, 'x'], [b, 'y'], [c, 'z']] as [number, string][]).forEach(([co, l]) => {
    if (nul(co, 1e-12)) return
    const abs = Math.abs(co)
    const t = `${abs === 1 ? '' : nb(abs)}${l}`
    termes.push(termes.length === 0 ? (co < 0 ? `-${t}` : t) : co < 0 ? `- ${t}` : `+ ${t}`)
  })
  return `${termes.join(' ')} = ${nb(k)}`
}

export function latexObjet(o: ObjetEspace, r?: Resolu): string {
  const nom = lettre(o.nom)
  if (o.sorte === 'point') {
    const d = o.def
    if ('c' in d) return `${nom}${latexTriplet(v3(d.c))}`
    if ('milieu' in d) return `${nom}\\text{ milieu de } [${d.milieu[0]}${d.milieu[1]}]`
    const ab = r?.points.get(d.arete[0]) && r?.points.get(d.arete[1]) ? norme(soustraire3D(r.points.get(d.arete[1])!, r.points.get(d.arete[0])!)) : null
    const dist = ab !== null ? ab * d.t : null
    return `${nom}\\text{ sur } [${d.arete[0]}${d.arete[1]}]${dist !== null ? `\\text{, } ${d.arete[0]}${o.nom} = ${nb(dist)}` : ''}`
  }
  if (o.sorte === 'vecteur') {
    const d = o.def
    if ('c' in d) return `\\text{vecteur } \\vec{${nom}}${latexTriplet(v3(d.c))}`
    return `\\text{vecteur } \\overrightarrow{${d.de}${d.a}}`
  }
  if (o.sorte === 'droite') {
    const d = o.def
    if ('par' in d) return `\\text{droite } ${d.par[0]}${d.par[1]}`
    const p = typeof d.point === 'string' ? (r?.points.get(d.point) ? latexTriplet(r.points.get(d.point)!) : d.point) : latexTriplet(v3(d.point))
    const u = typeof d.dir === 'string' ? (r?.vecteurs.get(d.dir) ? latexTriplet(r.vecteurs.get(d.dir)!) : `\\vec{${d.dir}}`) : latexTriplet(v3(d.dir))
    return `${nom} \\equiv (x\\,;y\\,;z) = ${p} + k\\,${u}`
  }
  const d = o.def
  if ('par' in d) return `\\text{plan } ${d.par.join('')}`
  return `${nom} \\equiv ${latexEquationPlan(...d.eq)}`
}

/** Libellé court pour la liste (« droite d », « π₁ ≡ … »). */
export function latexCourt(o: ObjetEspace): string {
  const nom = lettre(o.nom)
  if (o.sorte === 'droite') return 'par' in o.def ? `\\text{droite } (${o.def.par.join('')})` : `\\text{droite } ${nom}`
  if (o.sorte === 'plan') return 'par' in o.def ? `\\text{plan } ${o.def.par.join('')}` : `${nom} \\equiv ${latexEquationPlan(...o.def.eq)}`
  return latexObjet(o)
}

/** Nom affiché d'un objet dans les positions relatives (« π₁ », « (AB) », « plan ABC », « d »). */
export function latexNom(o: ObjetEspace): string {
  if (o.sorte === 'droite' && 'par' in o.def) return `(${o.def.par.join('')})`
  if (o.sorte === 'plan' && 'par' in o.def) return `(${o.def.par.join('')})`
  return lettre(o.nom)
}

// ---------- saisie libre ----------

export type Lecture =
  | { ok: true; sorte: ObjetEspace['sorte']; nom: string; def: DefPoint | DefVecteur | DefDroite | DefPlan; latex: string }
  | { ok: false; erreur: string }

export interface ContexteSaisie {
  /** Noms des points connus (sommets compris) et des vecteurs. */
  points: string[]
  vecteurs: string[]
  /** Noms déjà pris (points, vecteurs, droites, plans). */
  pris: string[]
  /** En 4e : pas d'équation de plan (« plan ABC » à partir des points posés). */
  quatrieme: boolean
  /** Longueurs des segments (pour « J sur [BC], BJ = 1 »). */
  longueur?: (a: string, b: string) => number | null
}

const NOMS_POINTS = 'ABCDEFGHIJKLMNPQRSTUVW'.split('')
export function nomLibre(pris: string[], liste: string[]): string {
  return liste.find((n) => !pris.includes(n)) ?? `${liste[0]}${pris.length}`
}
export const nomPointLibre = (pris: string[]) => nomLibre(pris, NOMS_POINTS)
const NOMS_VECTEURS = ['u', 'v', 'w', 'a', 'b', 'c']
const NOMS_DROITES = ['d', 'e', 'g', 'h', 'm', 'n']
export const nomPlanLibre = (pris: string[]) => nomLibre(pris, ['pi1', 'pi2', 'pi3', 'pi4', 'pi5', 'pi6', 'pi7', 'pi8'])

function lireNb(t: string, quoi: string): number {
  const s = t.trim()
  if (!s) throw new ErreurCalcul(`Il manque ${quoi}.`, 'syntaxe')
  const v = evaluer(analyser(s), 'rad', 0)
  if (!Number.isFinite(v)) throw new ErreurCalcul(`${quoi[0].toUpperCase()}${quoi.slice(1)} n’est pas un nombre.`, 'syntaxe')
  return v
}

/** « 2 ; 1 ; 3 » → [2, 1, 3] (virgule décimale ; « ; » entre les coordonnées). */
export function lireTriplet(dedans: string): Coord {
  let parts: string[]
  if (dedans.includes(';')) parts = dedans.split(';')
  else if (/,\s+/.test(dedans)) parts = dedans.split(/,\s+/)
  else if (/^\s*-?\d+\s*,\s*-?\d+\s*,\s*-?\d+\s*$/.test(dedans)) throw new ErreurCalcul('Séparez les coordonnées par « ; » (la virgule sert aux nombres décimaux).', 'syntaxe')
  else parts = [dedans]
  if (parts.length !== 3) throw new ErreurCalcul(parts.length < 3 ? 'Il faut trois coordonnées séparées par « ; ».' : 'Il faut exactement trois coordonnées.', 'syntaxe')
  return [lireNb(parts[0], 'la première coordonnée'), lireNb(parts[1], 'la deuxième coordonnée'), lireNb(parts[2], 'la troisième coordonnée')]
}

function paramsDe(n: Noeud, acc = new Set<string>()): Set<string> {
  const m = n as unknown as Record<string, unknown>
  if (m.t === 'param') acc.add(m.nom as string)
  for (const k of ['a', 'b', 'arg']) if (m[k] && typeof m[k] === 'object') paramsDe(m[k] as Noeud, acc)
  if (Array.isArray(m.args)) for (const x of m.args) paramsDe(x as Noeud, acc)
  return acc
}

/** Équation de plan « ax + by + cz = d » (forme quelconque, du premier degré) → [a, b, c, d]. */
export function lireEquationPlan(s: string): [number, number, number, number] {
  const morceaux = s.split('=')
  if (morceaux.length !== 2) throw new ErreurCalcul('Une équation de plan a un seul « = ».', 'syntaxe')
  const noeuds = morceaux.map((m) => analyser(m.replace(/\s+/g, ' ').trim() || '0', { variable: true, parametres: true }))
  for (const n of noeuds) for (const p of paramsDe(n)) if (p !== 'y' && p !== 'z') throw new ErreurCalcul(`La lettre « ${p} » n’est pas connue ici : seules x, y et z.`, 'syntaxe')
  const F = (x: number, y: number, z: number) => {
    const [g, d] = noeuds.map((n) => compilerXY(n, 'rad', { z }, 'y')(x, y))
    return g - d
  }
  const k0 = F(0, 0, 0)
  const a = F(1, 0, 0) - k0
  const b = F(0, 1, 0) - k0
  const c = F(0, 0, 1) - k0
  if (![k0, a, b, c].every(Number.isFinite)) throw new ErreurCalcul('Équation illisible.', 'syntaxe')
  // Premier degré : vérifié en deux points quelconques.
  for (const [x, y, z] of [[1.7, -2.3, 0.6], [-3.1, 0.4, 2.9]]) if (Math.abs(F(x, y, z) - (k0 + a * x + b * y + c * z)) > 1e-7 * (1 + Math.abs(k0))) throw new ErreurCalcul('Ce n’est pas l’équation d’un plan (premier degré en x, y, z).', 'syntaxe')
  if (nul(a, 1e-12) && nul(b, 1e-12) && nul(c, 1e-12)) throw new ErreurCalcul('Il manque x, y ou z.', 'syntaxe')
  return [a, b, c, -k0]
}

/**
 * Saisie libre : « A(2 ; 1 ; 3) », « vecteur u(1 ; 2 ; −1) », « vecteur AB », « droite AB », « (AB) », « d : A + k·u »,
 * « (x ; y ; z) = (2 ; 1 ; 3) + k(1 ; 2 ; −1) », « plan ABC », « π : x + y + z = 3 » (pas en 4e), « I milieu de [AB] »,
 * « J sur [BC], BJ = 1 ». Message clair sinon (rien n'est effacé).
 */
export function lireSaisie(saisie: string, ctx: ContexteSaisie): Lecture {
  const s = saisie.replace(/[−–—]/g, '-').replace(/ /g, ' ').trim()
  if (!s) return { ok: false, erreur: 'Écrivez un objet, par exemple A(2 ; 1 ; 3), « droite AB » ou « plan ABC ».' }
  const connu = (n: string) => ctx.points.includes(n)
  const manque = (n: string) => ({ ok: false as const, erreur: `Le point ${n} n’est pas encore placé : écrivez d’abord ${n}( … ; … ; … ).` })
  try {
    // Milieu : « I milieu de [AB] », « milieu de [AB] ».
    let m = /^([A-Z]'?)?\s*(?:est\s+(?:le\s+)?)?milieu\s*(?:de|du)?\s*\[?\s*([A-Z]'?)\s*([A-Z]'?)\s*\]?$/i.exec(s)
    if (m) {
      const [a, b] = [m[2].toUpperCase(), m[3].toUpperCase()]
      if (a === b) return { ok: false, erreur: 'Choisissez deux points différents.' }
      for (const n of [a, b]) if (!connu(n)) return manque(n)
      const nom = m[1] ? m[1].toUpperCase() : nomPointLibre(ctx.pris)
      if (ctx.pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
      return { ok: true, sorte: 'point', nom, def: { milieu: [a, b] }, latex: `${nom}\\text{ milieu de } [${a}${b}]` }
    }
    // Point sur une arête : « J sur [BC], BJ = 1 », « J sur [BC] » (au milieu, à glisser).
    m = /^([A-Z]'?)?\s*(?:est\s+)?sur\s*\[?\s*([A-Z]'?)\s*([A-Z]'?)\s*\]?\s*(?:[,;]?\s*([A-Z]'?)\s*([A-Z]'?)\s*=\s*(.+))?$/i.exec(s)
    if (m) {
      const [a, b] = [m[2].toUpperCase(), m[3].toUpperCase()]
      if (a === b) return { ok: false, erreur: 'Choisissez deux points différents.' }
      for (const n of [a, b]) if (!connu(n)) return manque(n)
      const nom = m[1] ? m[1].toUpperCase() : nomPointLibre(ctx.pris)
      if (ctx.pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
      let t = 0.5
      if (m[4]) {
        const [p, q] = [m[4].toUpperCase(), m[5].toUpperCase()]
        const ext = p === nom ? q : q === nom ? p : null
        if (!ext || (ext !== a && ext !== b)) return { ok: false, erreur: `Écrivez la distance depuis ${a} ou ${b}, par exemple ${a}${nom} = 1.` }
        const L = ctx.longueur?.(a, b) ?? null
        if (!L) return { ok: false, erreur: 'Longueur du segment inconnue.' }
        const dist = lireNb(m[6], 'la distance')
        if (dist < 0 || dist > L + 1e-9) return { ok: false, erreur: `La distance doit être entre 0 et ${texteNombre(L)} (longueur de [${a}${b}]).` }
        t = ext === a ? dist / L : 1 - dist / L
      }
      const latex = `${nom}\\text{ sur } [${a}${b}]`
      return { ok: true, sorte: 'point', nom, def: { arete: [a, b], t }, latex }
    }
    // Plan par trois points : « plan ABC », « (ABC) ».
    m = /^(?:plan\s*|\(\s*(?=[A-Z]'?\s*[A-Z]'?\s*[A-Z]'?\s*\)))([A-Z]'?)\s*([A-Z]'?)\s*([A-Z]'?)\s*\)?$/i.exec(s)
    if (m) {
      const noms = [m[1], m[2], m[3]].map((x) => x.toUpperCase()) as [string, string, string]
      if (new Set(noms).size < 3) return { ok: false, erreur: 'Choisissez trois points différents.' }
      for (const n of noms) if (!connu(n)) return manque(n)
      return { ok: true, sorte: 'plan', nom: nomPlanLibre(ctx.pris), def: { par: noms }, latex: `\\text{plan } ${noms.join('')}` }
    }
    // Droite par deux points : « droite AB », « (AB) ».
    m = /^(?:droite\s*\(?\s*|\(\s*)([A-Z]'?)\s*([A-Z]'?)\s*\)?$/i.exec(s)
    if (m) {
      const [a, b] = [m[1].toUpperCase(), m[2].toUpperCase()]
      if (a === b) return { ok: false, erreur: 'Choisissez deux points différents.' }
      for (const n of [a, b]) if (!connu(n)) return manque(n)
      return { ok: true, sorte: 'droite', nom: nomLibre(ctx.pris, NOMS_DROITES), def: { par: [a, b] }, latex: `\\text{droite } ${a}${b}` }
    }
    // Vecteur : « vecteur AB », « vecteur u(1 ; 2 ; −1) », « u(1;2;-1) ».
    m = /^(?:vecteur|vect|vec)\s+([A-Z]'?)\s*([A-Z]'?)$/i.exec(s)
    if (m && m[1] === m[1].toUpperCase()) {
      const [a, b] = [m[1].toUpperCase(), m[2].toUpperCase()]
      if (a === b) return { ok: false, erreur: 'Choisissez deux points différents.' }
      for (const n of [a, b]) if (!connu(n)) return manque(n)
      const nom = `${a}${b}`
      return { ok: true, sorte: 'vecteur', nom, def: { de: a, a: b }, latex: `\\text{vecteur } \\overrightarrow{${a}${b}}` }
    }
    m = /^(?:(?:vecteur|vect|vec)\s+([a-z]\d?)?|([a-z]\d?))\s*\((.*?)\)?\s*$/.exec(s)
    if (m && !/^(?:plan|droite)/i.test(s) && (m[1] || m[2]) !== 'x') {
      const nom = m[1] || m[2] || nomLibre(ctx.pris, NOMS_VECTEURS)
      if (ctx.pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
      const c = lireTriplet(m[3])
      if (c.every((x) => nul(x, 1e-12))) return { ok: false, erreur: 'Le vecteur nul n’indique aucune direction.' }
      return { ok: true, sorte: 'vecteur', nom, def: { c }, latex: `\\text{vecteur } \\vec{${nom}}${latexTriplet(v3(c))}` }
    }
    // Droite paramétrique : « d : A + k·u », « (x;y;z) = (2;1;3) + k(1;2;-1) », « d ≡ … ».
    const pre = /^(?:droite\s+)?([a-z]\d?)\s*(?::|≡|=)\s*(.+)$/.exec(s)
    let nomD: string | null = null
    let corps = s.replace(/^droite\s+/i, '')
    if (pre && !/^[xyz]$/.test(pre[1]) && !/^pi\d*$/i.test(pre[1])) {
      nomD = pre[1]
      corps = pre[2]
    }
    corps = corps.replace(/^\(\s*x\s*;\s*y\s*;\s*z\s*\)\s*(?:=|≡)\s*/i, '')
    m = /^(?:\(([^()]*)\)|([A-Z]'?))\s*\+\s*([a-z])\s*[·*.]?\s*(?:\(([^()]*)\)?|([a-z]\d?|[A-Z]'?[A-Z]'?))\s*$/.exec(corps.replace(/\s+/g, ' ').trim())
    if (m) {
      const point: string | Coord = m[1] !== undefined ? lireTriplet(m[1]) : m[2]
      if (typeof point === 'string' && !connu(point)) return manque(point)
      let dir: string | Coord
      if (m[4] !== undefined) dir = lireTriplet(m[4])
      else if (/^[A-Z]/.test(m[5])) {
        const [a, b] = [m[5][0], m[5].slice(1)]
        for (const n of [a, b]) if (!connu(n)) return manque(n)
        return { ok: false, erreur: `Pour une droite par deux points, écrivez « droite ${a}${b} ».` }
      } else {
        dir = m[5]
        if (!ctx.vecteurs.includes(dir)) return { ok: false, erreur: `Le vecteur ${dir} n’est pas encore posé : écrivez d’abord « vecteur ${dir}( … ; … ; … ) ».` }
      }
      if (Array.isArray(dir) && dir.every((x) => nul(x, 1e-12))) return { ok: false, erreur: 'Le vecteur directeur ne peut pas être nul.' }
      const nom = nomD ?? nomLibre(ctx.pris, NOMS_DROITES)
      if (ctx.pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
      const def: DefDroite = { point, dir }
      return { ok: true, sorte: 'droite', nom, def, latex: latexObjet({ id: '', nom, sorte: 'droite', def, couleur: '' }) }
    }
    // Point : « A(2 ; 1 ; 3) », « (2 ; 1 ; 3) ».
    m = /^([A-Z]'?)?\s*\((.*?)\)?\s*$/.exec(s)
    if (m && (m[2].includes(';') || /,\s/.test(m[2]) || /,.*,/.test(m[2]))) {
      const nom = m[1] ?? nomPointLibre(ctx.pris)
      if (m[1] && ctx.pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
      const c = lireTriplet(m[2])
      return { ok: true, sorte: 'point', nom, def: { c }, latex: `${nom}${latexTriplet(v3(c))}` }
    }
    // Plan par équation : « π : x + y + z = 3 », « x + y + z = 3 ».
    if (/[xyz]/.test(s) && s.includes('=')) {
      const p = /^(?:plan\s+)?(pi\s*\d*|π\s*\d*|[a-zA-Z]\d?)\s*(?::|≡)\s*(.+)$/i.exec(s)
      const corpsEq = p ? p[2] : s
      if (ctx.quatrieme) return { ok: false, erreur: 'En 4e, un plan se donne par trois points posés : écrivez « plan ABC ».' }
      const eq = lireEquationPlan(corpsEq.replace(/^plan\s+/i, ''))
      let nom = p ? p[1].replace(/\s+/g, '').replace(/^π/, 'pi') : nomPlanLibre(ctx.pris)
      if (ctx.pris.includes(nom)) nom = nomPlanLibre(ctx.pris)
      return { ok: true, sorte: 'plan', nom, def: { eq }, latex: `${lettre(nom)} \\equiv ${latexEquationPlan(...eq)}` }
    }
    if (/^[A-Z]'?$/.test(s)) return { ok: false, erreur: `Donnez ses coordonnées : ${s}( … ; … ; … ), ou « ${s} milieu de [AB] », « ${s} sur [BC] ».` }
    return { ok: false, erreur: 'Je ne reconnais pas cet objet. Exemples : A(2 ; 1 ; 3) · vecteur u(1 ; 2 ; −1) · droite AB · d : A + k·u · plan ABC · I milieu de [AB].' }
  } catch (e) {
    return { ok: false, erreur: e instanceof ErreurCalcul ? e.message : 'Saisie illisible.' }
  }
}

export type LectureEspace =
  | Lecture
  | { ok: true; sorte: 'surface'; nom: string; saisie: string; params: string[]; latex: string }
  /** Relation F(x ; y ; z) = G(x ; y ; z) qui n'est ni « z = f(x ; y) » ni un plan (08/12/2026, `surfacesImplicites.ts`). */
  | { ok: true; sorte: 'relation'; nom: string; saisie: string; params: string[]; latex: string }
  | { ok: true; sorte: 'pointSurface'; nom: string; surface: string; x: number; y: number; latex: string }

/**
 * Saisie du champ de la page « Espace (3D) » avec les surfaces (08/12/2026) : « z = x² − y² », « f(x ; y) = sin(x)·cos(y) »,
 * l'expression seule (« x² − y² »), « P(1 ; 2) sur f » ; tout le reste comme avant (`lireSaisie`). « z = x + y » (premier
 * degré, sans paramètre) reste un PLAN, comme avant.
 */
export function lireSaisieEspace(saisie: string, ctx: ContexteSaisie, surfaces: SurfaceEspace[] = [], angle: ModeAngle = 'rad'): LectureEspace {
  const s = saisie.replace(/[−–—]/g, '-').replace(/ /g, ' ').trim()
  // « P(1 ; 2) sur S1 » : point et plan tangent seulement sur une surface z = f(x ; y).
  const surRelation = /^(?:[A-Z]'?)?\s*\([^()]*\)\s*(?:[Ss]ur|∈|appartient\s+à)\s*(?:la\s+surface\s+)?(?:de\s+)?([a-zA-Z]\d?)\s*$/.exec(s)
  if (surRelation && surfaces.some((x) => x.relation && x.nom === surRelation[1])) return { ok: false, erreur: `Point et plan tangent ne sont pas disponibles sur ${surRelation[1]} (pas une fonction z = f(x ; y)) : seulement sur une surface z = f(x ; y).` }
  const connues = surfaces.filter((x) => !x.relation).map((x) => {
    const f = fonctionSurface(x, angle, {})
    return { nom: x.nom, domaine: x.domaine, valeur: (a: number, b: number) => (f ? f(a, b) : NaN) }
  })
  const pris = [...ctx.pris, ...surfaces.flatMap((x) => [x.nom, ...(x.points ?? []).map((p) => p.nom)])]
  const pt = lirePointSurface(s, pris, connues, nomPointLibre)
  if (pt) return pt.ok ? { ok: true, sorte: 'pointSurface', nom: pt.nom, surface: pt.surface, x: pt.x, y: pt.y, latex: pt.latex } : pt
  const nomSurface = (nom: string | null): LectureEspace | string => {
    if (nom && pris.includes(nom)) return { ok: false, erreur: `Le nom ${nom} est déjà pris.` }
    return nom ?? nomLibre(pris, NOMS_SURFACES)
  }
  if (/^\s*[a-zA-Z]\s*\(\s*x\s*[;,]\s*y\s*\)\s*=/.test(s) || (/^\s*z\s*=/.test(s) && !/z/.test(s.replace(/^\s*z\s*=/, '')))) {
    const lu = lireSurface(s, angle)
    if (!lu.ok) return lu
    // « z = x + y » sans paramètre : un plan, lu comme avant.
    if (!(lu.nom === null && lu.params.length === 0 && estPremierDegre(lu.saisie, angle))) {
      const nom = nomSurface(lu.nom)
      if (typeof nom !== 'string') return nom
      return { ok: true, sorte: 'surface', nom, saisie: lu.saisie, params: lu.params, latex: `${nom}(x\\,;y) = ${lu.latex}` }
    }
  }
  const avant = lireSaisie(saisie, ctx)
  // Relation F(x ; y ; z) = G(x ; y ; z) (08/12/2026) : ce qui n'est lu ni comme « z = f(x ; y) » ni comme un objet d'avant
  // (plan du premier degré compris, refusé en 4e comme avant).
  if (!avant.ok && s.includes('=') && !s.includes(';') && /[xyz]/.test(s)) {
    const rel = lireRelation(s, angle)
    if (rel.ok && !(rel.params.length === 0 && estPlanRelation(rel.saisie, angle))) {
      const nom = rel.nom && pris.includes(rel.nom) ? null : (rel.nom ?? nomLibre(pris, NOMS_RELATIONS))
      if (!nom) return { ok: false, erreur: `Le nom ${rel.nom} est déjà pris.` }
      return { ok: true, sorte: 'relation', nom, saisie: rel.saisie, params: rel.params, latex: `${nom.replace(/^([A-Za-z])(\d+)$/, '$1_{$2}')} : ${rel.latex}` }
    }
    if (!rel.ok) return rel
  }
  if (avant.ok || s.includes('=') || s.includes(';')) {
    // « P(1 ; 2) » sans « sur f » : deux coordonnées, une surface sur la page → on dit comment l'écrire.
    if (!avant.ok && surfaces.length && /^[A-Z]'?\s*\([^();]*;[^();]*\)\s*$/.test(s)) return { ok: false, erreur: `Un point de l’espace a trois coordonnées. Sur une surface : ${s.replace(/\s*$/, '')} sur ${surfaces[0].nom}.` }
    return avant
  }
  // Expression seule en x et y (« x² − y² ») : une surface.
  const seule = lireSurface(s, angle, true)
  if (seule.ok && (/x/.test(seule.saisie) || /y/.test(seule.saisie)) && !seule.params.some((p) => /[A-Z]/.test(p))) {
    const nom = nomSurface(null)
    if (typeof nom !== 'string') return nom
    return { ok: true, sorte: 'surface', nom, saisie: seule.saisie, params: seule.params, latex: `${nom}(x\\,;y) = ${seule.latex}` }
  }
  return avant
}

// ---------- modifier un objet tapé (08/12/2026, « comme le traceur 2D ») ----------

/** Noms pris sur la page : points (sommets compris), objets, surfaces et points posés sur elles. */
export function nomsPrisEspace(e: Espace, r: Resolu = resoudre(e)): string[] {
  return [...r.points.keys(), ...e.objets.map((o) => o.nom), ...surfacesDe(e).flatMap((s) => [s.nom, ...(s.points ?? []).map((p) => p.nom)])]
}

/** Contexte de lecture du champ de la page ; `sauf` : noms libérés (l'objet qu'on modifie garde son nom). */
export function contexteEspace(e: Espace, quatrieme: boolean, sauf: string[] = []): ContexteSaisie {
  const r = resoudre(e)
  return {
    points: [...r.points.keys()],
    vecteurs: [...r.vecteurs.keys()],
    pris: nomsPrisEspace(e, r).filter((n) => !sauf.includes(n)),
    quatrieme,
    longueur: (a: string, b: string) => {
      const pa = r.points.get(a)
      const pb = r.points.get(b)
      return pa && pb ? Math.hypot(pa.x - pb.x, pa.y - pb.y, pa.z - pb.z) : null
    },
  }
}

/** Objet en cours de modification : un objet tapé, une surface (fonction ou relation), un point posé sur une surface. */
export type CibleEdition = { genre: 'objet'; id: string } | { genre: 'surface'; id: string } | { genre: 'point'; surface: string; id: string }

/** Nombre remis dans la case : décimal court, sinon fraction simple (« 1/3 »), sinon six décimales. */
function texteEdite(v: number): string {
  const r = Math.round(v * 1000) / 1000
  if (Math.abs(r - v) < 1e-9) return texteNombre(v).replace('−', '-')
  for (let q = 2; q <= 12; q++) if (Math.abs(v * q - Math.round(v * q)) < 1e-9) return `${Math.round(v * q)}/${q}`
  return String(Math.round(v * 1e6) / 1e6).replace('.', ',')
}
const tripletEdite = (c: Coord) => `(${c.map(texteEdite).join(' ; ')})`

/** Texte remis dans la case pour modifier un objet (relu comme à la création) ; null si l'objet n'existe plus. */
export function texteEdition(e: Espace, cible: CibleEdition): string | null {
  if (cible.genre === 'objet') {
    const o = e.objets.find((x) => x.id === cible.id)
    if (!o) return null
    if (o.sorte === 'point') {
      const d = o.def
      if ('c' in d) return `${o.nom}${tripletEdite(d.c)}`
      if ('milieu' in d) return `${o.nom} milieu de [${d.milieu.join('')}]`
      const r = resoudre(e)
      const [a, b] = [r.points.get(d.arete[0]), r.points.get(d.arete[1])]
      const L = a && b ? norme(soustraire3D(b, a)) : null
      return L ? `${o.nom} sur [${d.arete.join('')}], ${d.arete[0]}${o.nom} = ${texteEdite(L * d.t)}` : `${o.nom} sur [${d.arete.join('')}]`
    }
    if (o.sorte === 'vecteur') return 'c' in o.def ? `vecteur ${o.nom}${tripletEdite(o.def.c)}` : `vecteur ${o.def.de}${o.def.a}`
    if (o.sorte === 'droite') {
      const d = o.def
      if ('par' in d) return `droite ${d.par.join('')}`
      const p = typeof d.point === 'string' ? d.point : tripletEdite(d.point)
      const u = typeof d.dir === 'string' ? `·${d.dir}` : tripletEdite(d.dir)
      return `${o.nom} : ${p} + k${u}`
    }
    const d = o.def
    if ('par' in d) return `plan ${d.par.join('')}`
    const [a, b, c, k] = d.eq
    const termes: string[] = []
    ;([[a, 'x'], [b, 'y'], [c, 'z']] as [number, string][]).forEach(([co, l]) => {
      if (nul(co, 1e-12)) return
      const t = `${Math.abs(co) === 1 ? '' : texteEdite(Math.abs(co))}${l}`
      termes.push(termes.length === 0 ? (co < 0 ? `-${t}` : t) : co < 0 ? `- ${t}` : `+ ${t}`)
    })
    return `${o.nom} : ${termes.join(' ')} = ${texteEdite(k)}`
  }
  const surfaces = surfacesDe(e)
  if (cible.genre === 'surface') {
    const s = surfaces.find((x) => x.id === cible.id)
    if (!s) return null
    return s.relation ? `${s.nom} : ${s.saisie}` : `${s.nom}(x ; y) = ${s.saisie}`
  }
  const s = surfaces.find((x) => x.id === cible.surface)
  const p = s?.points?.find((x) => x.id === cible.id)
  return s && p ? `${p.nom}(${texteEdite(p.params.x.v)} ; ${texteEdite(p.params.y.v)}) sur ${s.nom}` : null
}

/** Nom (LaTeX) et couleur de l'objet modifié, pour la ligne « Modifier … : Entrée remplace, Échap annule ». */
export function nomEdition(e: Espace, cible: CibleEdition): { tex: string; couleur: string } | null {
  if (cible.genre === 'objet') {
    const o = e.objets.find((x) => x.id === cible.id)
    return o ? { tex: latexNom(o), couleur: o.couleur } : null
  }
  const s = surfacesDe(e).find((x) => x.id === (cible.genre === 'surface' ? cible.id : cible.surface))
  if (!s) return null
  const couleur = DEGRADES_PASTILLE[s.teinte] ?? '#1f9a8a'
  if (cible.genre === 'surface') return { tex: lettre(s.nom), couleur }
  const p = s.points?.find((x) => x.id === cible.id)
  return p ? { tex: p.nom, couleur: '#1d52a8' } : null
}
const DEGRADES_PASTILLE: Record<string, string> = { vif: '#1f9a8a', feu: '#d6662a', vert: '#3d9e68', violet: '#8a62c2' }

/** Noms (points, vecteurs) qu'une définition utilise. */
function nomsUtilises(def: ObjetEspace['def']): string[] {
  const d = def as Record<string, unknown>
  const res: string[] = []
  for (const k of ['milieu', 'arete', 'par']) if (Array.isArray(d[k])) res.push(...(d[k] as string[]))
  for (const k of ['point', 'dir', 'de', 'a']) if (typeof d[k] === 'string') res.push(d[k] as string)
  return res
}

/** Ce qui dépend (de proche en proche) d'un nom : droite par ce point, milieu, plan… */
function dependants(objets: ObjetEspace[], nom: string): Set<string> {
  const res = new Set([nom])
  let change = true
  while (change) {
    change = false
    for (const o of objets) if (!res.has(o.nom) && nomsUtilises(o.def).some((n) => res.has(n))) {
      res.add(o.nom)
      change = true
    }
  }
  return res
}

/** Ordre des objets tel que chacun vienne après ceux qu'il utilise (stable : l'ordre d'avant quand il convient). */
export function ordonnerObjets(objets: ObjetEspace[]): ObjetEspace[] {
  const definis = new Set(objets.filter((o) => o.sorte === 'point' || o.sorte === 'vecteur').map((o) => o.nom))
  const reste = [...objets]
  const res: ObjetEspace[] = []
  const places = new Set<string>()
  while (reste.length) {
    const i = reste.findIndex((o) => nomsUtilises(o.def).every((n) => places.has(n) || !definis.has(n) || n === o.nom))
    if (i < 0) {
      res.push(...reste)
      break
    }
    const [o] = reste.splice(i, 1)
    res.push(o)
    places.add(o.nom)
  }
  return res.every((o, i) => o === objets[i]) ? objets : res
}

/** Surfaces vues par la relecture d'une modification : sans l'objet modifié (son nom est libre, il le garde). */
export function surfacesSans(surfaces: SurfaceEspace[], cible: CibleEdition): SurfaceEspace[] {
  if (cible.genre === 'surface') return surfaces.filter((s) => s.id !== cible.id)
  if (cible.genre === 'point') return surfaces.map((s) => (s.id === cible.surface ? { ...s, points: (s.points ?? []).filter((p) => p.id !== cible.id) } : s))
  return surfaces
}

export type ResultatModification = { ok: true; espace: Espace; inchange: boolean } | { ok: false; erreur: string }

const QUOI: Record<ObjetEspace['sorte'], [string, string]> = {
  point: ['le point', 'un point, par exemple A(2 ; 1 ; 3)'],
  vecteur: ['le vecteur', 'un vecteur, par exemple vecteur u(1 ; 2 ; −1)'],
  droite: ['la droite', 'une droite, par exemple droite AB ou d : A + k·u'],
  plan: ['le plan', 'un plan, par exemple plan ABC ou x + y + z = 3'],
}

/**
 * Modifier un objet tapé « comme le traceur 2D » : le texte est relu comme à la création ; illisible → message (saisie gardée) ;
 * autre famille → message ; sinon le MÊME objet (id, nom, couleur, caché) avec sa nouvelle définition — ce qui en dépend (droite
 * par ce point, milieu, plan, section, coupes et points d'une surface) suit seul. Une surface garde son id, sa teinte, son
 * domaine, sa coupe ; paramètres de même nom gardés, nouveaux à leurs valeurs de départ, disparus retirés, animation arrêtée ;
 * fonction ↔ relation permis (les points et lignes de niveau d'une fonction partent avec elle, le nom suit la famille).
 */
export function modifierObjetEspace(e: Espace, cible: CibleEdition, saisie: string, quatrieme: boolean, angle: ModeAngle = 'rad', maintenant = Date.now()): ResultatModification {
  const surfaces = surfacesDe(e)
  if (cible.genre === 'objet') {
    const o = e.objets.find((x) => x.id === cible.id)
    if (!o) return { ok: false, erreur: 'Cet objet n’existe plus.' }
    const lu = lireSaisieEspace(saisie, contexteEspace(e, quatrieme, [o.nom]), surfaces, angle)
    if (!lu.ok) return lu
    if (lu.sorte !== o.sorte) return { ok: false, erreur: `On modifie ${QUOI[o.sorte][0]} ${o.nom.replace(/^pi/, 'π')} : écrivez ${QUOI[o.sorte][1]}.` }
    const def = lu.def as ObjetEspace['def']
    const boucle = nomsUtilises(def).find((n) => dependants(e.objets, o.nom).has(n))
    if (boucle) return { ok: false, erreur: boucle === o.nom ? `${o.nom} ne peut pas se définir à partir de lui-même.` : `${boucle} dépend de ${o.nom} : ${o.nom} ne peut pas se définir à partir de ${boucle}.` }
    // Vecteur par deux points : son nom suit ses points (« vecteur AC ») ; sinon le nom reste.
    const nom = o.sorte === 'vecteur' && 'de' in def && lu.nom !== o.nom && !nomsPrisEspace(e).includes(lu.nom) ? lu.nom : o.nom
    // Même définition (à 1e-9 près : « 1/3 » relu) : rien ne change.
    const arrondi = (d: unknown) => JSON.stringify(d, (_k, v) => (typeof v === 'number' ? Math.round(v * 1e9) / 1e9 : v))
    if (arrondi(def) === arrondi(o.def) && nom === o.nom) return { ok: true, espace: e, inchange: true }
    const objets = ordonnerObjets(e.objets.map((x) => (x.id === o.id ? ({ ...x, nom, def } as ObjetEspace) : x)))
    return { ok: true, espace: { ...e, objets }, inchange: false }
  }
  if (cible.genre === 'point') {
    const s = surfaces.find((x) => x.id === cible.surface)
    const p = s?.points?.find((x) => x.id === cible.id)
    if (!s || !p) return { ok: false, erreur: 'Ce point n’existe plus.' }
    const lu = lireSaisieEspace(saisie, contexteEspace(e, quatrieme, [p.nom]), surfacesSans(surfaces, cible), angle)
    if (!lu.ok) return lu
    if (lu.sorte !== 'pointSurface') return { ok: false, erreur: `On modifie le point ${p.nom} posé sur ${s.nom} : écrivez par exemple ${p.nom}(1 ; 2) sur ${s.nom}.` }
    if (lu.surface === s.nom && Math.abs(lu.x - p.params.x.v) < 1e-12 && Math.abs(lu.y - p.params.y.v) < 1e-12 && !p.animation) return { ok: true, espace: e, inchange: true }
    const cibleS = surfaces.find((x) => x.nom === lu.surface)!
    const [a, b, c, d] = cibleS.domaine
    const borne = (q: Parametre, v: number, lo: number, hi: number): Parametre => ({ ...q, min: lo, max: hi, v })
    const nouveau = { ...p, params: { x: borne(p.params.x, lu.x, a, b), y: borne(p.params.y, lu.y, c, d) }, animation: null }
    const liste = surfaces.map((x) => {
      if (x.id === s.id && x.id === cibleS.id) return { ...x, points: (x.points ?? []).map((q) => (q.id === p.id ? nouveau : q)) }
      if (x.id === s.id) return { ...x, points: (x.points ?? []).filter((q) => q.id !== p.id) }
      if (x.id === cibleS.id) return { ...x, points: [...(x.points ?? []), nouveau] }
      return x
    })
    return { ok: true, espace: { ...e, surfaces: liste }, inchange: false }
  }
  const s = surfaces.find((x) => x.id === cible.id)
  if (!s) return { ok: false, erreur: 'Cette surface n’existe plus.' }
  const autres = surfaces.filter((x) => x.id !== s.id)
  const lu = lireSaisieEspace(saisie, contexteEspace(e, quatrieme, [s.nom]), autres, angle)
  if (!lu.ok) return lu
  if (lu.sorte !== 'surface' && lu.sorte !== 'relation')
    return { ok: false, erreur: `On modifie la surface ${s.nom} : écrivez une surface, par exemple z = x² − y² ou x² + y² + z² = 9${lu.sorte === 'plan' ? ' (ceci est un plan : placez-le comme un nouvel objet)' : ''}.` }
  const relation = lu.sorte === 'relation'
  if (lu.saisie === s.saisie && relation === !!s.relation) return { ok: true, espace: e, inchange: true }
  // Paramètres : même nom gardés (valeur, bornes, pas), nouveaux à leurs valeurs de départ ; animation arrêtée.
  const arretee = arreterAnimation(s, maintenant)
  const params = Object.fromEntries(lu.params.map((n) => [n, arretee.params?.[n] ?? { ...PARAMETRE_DEFAUT }]))
  const pris = nomsPrisEspace(e).filter((n) => n !== s.nom)
  const nom = relation === !!s.relation ? s.nom : nomLibre(pris, relation ? NOMS_RELATIONS : NOMS_SURFACES)
  const base: SurfaceEspace = { id: s.id, nom, saisie: lu.saisie, teinte: s.teinte, domaine: s.domaine, ...(s.cache ? { cache: true } : {}), ...(lu.params.length ? { params, animation: null } : {}), ...(s.coupe ? { coupe: s.coupe } : {}) }
  const nouvelle: SurfaceEspace = relation
    ? { ...base, relation: true, domaineZ: s.domaineZ ?? DOMAINE_Z_RELATION }
    : { ...base, ...(s.niveaux && !s.relation ? { niveaux: true } : {}), ...(s.points && !s.relation ? { points: s.points } : {}) }
  return { ok: true, espace: { ...e, surfaces: surfaces.map((x) => (x.id === s.id ? nouvelle : x)) }, inchange: false }
}

// ---------- positions relatives ----------

export type Position =
  | { sorte: 'confondus' | 'paralleles' | 'gauches' | 'incluse' }
  | { sorte: 'secants-droite'; droite: DroiteR }
  | { sorte: 'secants-point'; point: V }

/** Point « propre » d'une droite d'intersection : une coordonnée nulle quand c'est possible (x d'abord). */
function droiteDeuxPlans(p1: Plan, p2: Plan): DroiteR | null {
  const d = produitVectoriel3D(p1.n, p2.n)
  if (norme(d) < 1e-9 * norme(p1.n) * norme(p2.n)) return null
  const dir = directionPropre(d)
  const comps: (keyof V)[] = ['x', 'y', 'z']
  for (const c of comps) {
    if (nul(d[c], 1e-12)) continue
    // On fixe la coordonnée c à 0 et on résout le système 2 × 2 des deux autres.
    const [u, w] = comps.filter((x) => x !== c)
    const det = p1.n[u] * p2.n[w] - p1.n[w] * p2.n[u]
    if (Math.abs(det) < 1e-12) continue
    const pu = (p1.k * p2.n[w] - p1.n[w] * p2.k) / det
    const pw = (p1.n[u] * p2.k - p1.k * p2.n[u]) / det
    const p = { x: 0, y: 0, z: 0 }
    p[u] = pu
    p[w] = pw
    return { p, d: dir }
  }
  return null
}

const surPlan = (p: V, pl: Plan) => Math.abs(produitScalaire3D(pl.n, p) - pl.k) < 1e-7 * Math.max(1, norme(pl.n)) * Math.max(1, norme(p))

export function positionPlans(p1: Plan, p2: Plan): Position {
  const d = droiteDeuxPlans(p1, p2)
  if (d) return { sorte: 'secants-droite', droite: d }
  // Parallèles : confondus si un point de l'un est sur l'autre.
  const n2 = produitScalaire3D(p1.n, p1.n)
  const p = multiplierScalaire3D(p1.n, p1.k / n2)
  return { sorte: surPlan(p, p2) ? 'confondus' : 'paralleles' }
}

export function positionDroitePlan(d: DroiteR, pl: Plan): Position {
  const den = produitScalaire3D(pl.n, d.d)
  if (Math.abs(den) < 1e-9 * norme(pl.n) * norme(d.d)) return { sorte: surPlan(d.p, pl) ? 'incluse' : 'paralleles' }
  const t = (pl.k - produitScalaire3D(pl.n, d.p)) / den
  return { sorte: 'secants-point', point: additionner3D(d.p, multiplierScalaire3D(d.d, t)) }
}

export function positionDroites(d1: DroiteR, d2: DroiteR): Position {
  const c = produitVectoriel3D(d1.d, d2.d)
  const ab = soustraire3D(d2.p, d1.p)
  if (norme(c) < 1e-9 * norme(d1.d) * norme(d2.d)) {
    const ecart = norme(produitVectoriel3D(ab, d1.d)) / norme(d1.d)
    return { sorte: ecart < 1e-7 ? 'confondus' : 'paralleles' }
  }
  if (Math.abs(produitScalaire3D(ab, c)) > 1e-7 * norme(c) * Math.max(1, norme(ab))) return { sorte: 'gauches' }
  const p = intersectionDeuxDroites3D([d1.p, additionner3D(d1.p, d1.d)], [d2.p, additionner3D(d2.p, d2.d)])
  return p ? { sorte: 'secants-point', point: p } : { sorte: 'gauches' }
}

export interface CartePosition {
  cle: string
  a: ObjetEspace
  b: ObjetEspace
  position: Position
  /** Titre : « π₁ et π₂ : sécants » ; détail : « selon (x ; y ; z) = … » / « en (1 ; 2 ; 3) ». */
  titre: string
  mot: string
  /** Détail : un mot en texte simple (« selon », « point de percée »…) puis une formule (KaTeX). */
  detail: { texte: string; tex: string | null } | null
}

export const cleCarte = (a: string, b: string) => [a, b].sort().join('|')

/** Toutes les paires de droites et de plans montrés, avec leur position relative calculée. */
export function cartesPositions(e: Pick<Espace, 'objets' | 'solide'>, r = resoudre(e)): CartePosition[] {
  const objs = e.objets.filter((o) => (o.sorte === 'droite' && r.droites.has(o.id)) || (o.sorte === 'plan' && r.plans.has(o.id))).filter((o) => !o.cache)
  const cartes: CartePosition[] = []
  for (let i = 0; i < objs.length; i++)
    for (let j = i + 1; j < objs.length; j++) {
      let [a, b] = [objs[i], objs[j]]
      if (a.sorte === 'plan' && b.sorte === 'droite') [a, b] = [b, a]
      let pos: Position
      let mot: string
      if (a.sorte === 'plan' && b.sorte === 'plan') {
        pos = positionPlans(r.plans.get(a.id)!, r.plans.get(b.id)!)
        mot = pos.sorte === 'secants-droite' ? 'sécants' : pos.sorte === 'confondus' ? 'confondus' : 'parallèles'
      } else if (a.sorte === 'droite' && b.sorte === 'plan') {
        pos = positionDroitePlan(r.droites.get(a.id)!, r.plans.get(b.id)!)
        mot = pos.sorte === 'secants-point' ? 'sécants' : pos.sorte === 'incluse' ? 'la droite est dans le plan' : 'parallèles'
      } else {
        pos = positionDroites(r.droites.get(a.id)!, r.droites.get(b.id)!)
        mot = pos.sorte === 'secants-point' ? 'sécantes' : pos.sorte === 'confondus' ? 'confondues' : pos.sorte === 'gauches' ? 'gauches' : 'parallèles'
      }
      const detail: CartePosition['detail'] =
        pos.sorte === 'secants-droite'
          ? { texte: 'selon', tex: `(x\\,;y\\,;z) = ${latexTriplet(pos.droite.p)} + k\\,${latexTriplet(pos.droite.d)}` }
          : pos.sorte === 'secants-point'
            ? { texte: a.sorte === 'droite' && b.sorte === 'plan' ? 'point de percée' : 'en', tex: latexTriplet(pos.point) }
            : pos.sorte === 'paralleles'
              ? { texte: a.sorte === 'droite' && b.sorte === 'droite' ? '(distinctes)' : a.sorte === 'droite' ? '(strictement)' : '(distincts)', tex: null }
              : pos.sorte === 'gauches'
                ? { texte: '(ni parallèles ni sécantes)', tex: null }
                : null
      cartes.push({ cle: cleCarte(a.id, b.id), a, b, position: pos, titre: `${latexNom(a)} \\text{ et } ${latexNom(b)}`, mot, detail })
    }
  return cartes
}

// ---------- lot 3 : lecture des outils « Trois plans » et « Deux droites » (11/12/2026) ----------

/** Une case du système : vide (null), lue, ou message clair (la saisie reste dans la case, jamais filtrée). */
export type LectureEquation = { ok: true; eq: [number, number, number, number] } | { ok: false; erreur: string } | null
export function lireSysteme(sy: SystemeEspace): { lectures: LectureEquation[]; resolution: ResolutionSysteme | null } {
  const lectures = sy.saisies.map((t): LectureEquation => {
    // « π1 : x + y + z = 3 » : le nom avant « : » est facultatif.
    const sans = t.replace(/[−–—]/g, '-').replace(/\u00a0/g, ' ').replace(/^\s*[^:=]*:/, '').trim()
    if (!sans) return null
    try {
      return { ok: true, eq: lireEquationPlan(sans) }
    } catch (err) {
      return { ok: false, erreur: err instanceof ErreurCalcul ? err.message : 'Équation illisible : écrivez par exemple x + 2y − z = 3.' }
    }
  })
  const eqs = lectures.map((l) => (l && l.ok ? l.eq : null))
  return { lectures, resolution: eqs.every((x) => x) ? resoudreSysteme(eqs as [[number, number, number, number], [number, number, number, number], [number, number, number, number]]) : null }
}

export interface PointLu {
  nom: string | null
  p: V
  /** Point déjà sur la page (sommet, point posé) : déjà dessiné et nommé. */
  connu: boolean
}
export interface DroiteLue {
  p: V
  u: V
  points: PointLu[]
}
export type LectureDroite = { ok: true; droite: DroiteLue } | { ok: false; erreur: string } | null

function lirePointDeux(t: string, r: Resolu): PointLu | null {
  const s = t.replace(/[−–—]/g, '-').replace(/\u00a0/g, ' ').trim()
  if (!s) return null
  if (/^[A-Z]'?$/.test(s)) {
    const p = r.points.get(s)
    if (!p) throw new ErreurCalcul(`Le point ${s} n’est pas sur la page : écrivez ses coordonnées, par exemple (1 ; 0 ; 2).`, 'syntaxe')
    return { nom: s, p, connu: true }
  }
  const m = /^([A-Z]'?)?\s*\(?([^()]*)\)?$/.exec(s)
  if (!m) throw new ErreurCalcul('Point non reconnu : écrivez ses coordonnées, par exemple (1 ; 0 ; 2), ou le nom d’un point de la page.', 'syntaxe')
  const c = lireTriplet(m[2])
  return { nom: m[1] ?? null, p: v3(c), connu: false }
}
function lireVecteurDeux(t: string, r: Resolu): V | null {
  const s = t.replace(/[−–—]/g, '-').replace(/\u00a0/g, ' ').trim()
  if (!s) return null
  const ab = /^([A-Z]'?)([A-Z]'?)$/.exec(s.replace(/^vecteur\s*/i, ''))
  if (ab) {
    const [a, b] = [r.points.get(ab[1]), r.points.get(ab[2])]
    if (!a || !b) throw new ErreurCalcul(`Les points ${ab[1]} et ${ab[2]} doivent être sur la page (ou écrivez les composantes, par exemple (1 ; 2 ; −1)).`, 'syntaxe')
    return soustraire3D(b, a)
  }
  const nomme = /^([a-z]\d?)$/.exec(s)
  if (nomme && r.vecteurs.get(nomme[1])) return r.vecteurs.get(nomme[1])!
  const m = /^(?:vecteur\s*)?(?:[a-z]\d?)?\s*\(?([^()]*)\)?$/i.exec(s)
  if (!m) throw new ErreurCalcul('Vecteur non reconnu : écrivez ses composantes, par exemple (1 ; 2 ; −1).', 'syntaxe')
  return v3(lireTriplet(m[1]))
}
/** Les deux droites du tool « Deux droites » lues (message clair par case) et leur position relative. */
export function lireDeuxDroites(dd: DeuxDroitesEspace, r: Resolu): { lectures: LectureDroite[]; position: PositionDeuxDroites | null } {
  const lectures = dd.d.map((x): LectureDroite => {
    try {
      const a = lirePointDeux(x.a, r)
      if (x.mode === 'points') {
        const b = lirePointDeux(x.b, r)
        if (!a || !b) return null
        if (norme(soustraire3D(b.p, a.p)) < 1e-9) return { ok: false, erreur: 'Les deux points sont confondus : ils ne fixent pas une droite.' }
        return { ok: true, droite: { p: a.p, u: soustraire3D(b.p, a.p), points: [a, b] } }
      }
      const u = lireVecteurDeux(x.b, r)
      if (!a || !u) return null
      if (norme(u) < 1e-9) return { ok: false, erreur: 'Le vecteur directeur est nul : il ne donne pas de direction.' }
      return { ok: true, droite: { p: a.p, u, points: [a] } }
    } catch (err) {
      return { ok: false, erreur: err instanceof ErreurCalcul ? err.message : 'Saisie illisible : écrivez par exemple (1 ; 0 ; 2).' }
    }
  })
  const [l1, l2] = lectures
  return { lectures, position: l1?.ok && l2?.ok ? positionDeuxDroites(l1.droite.p, l1.droite.u, l2.droite.p, l2.droite.u) : null }
}
/** Position de deux droites en mots (titre, précision en texte et en LaTeX). */
export function motsDeuxDroites(pos: PositionDeuxDroites): { mot: string; detail: string; detailTex: string } {
  if (pos.sorte === 'secantes') return { mot: 'sécantes', detail: `en I(${[pos.point.x, pos.point.y, pos.point.z].map((v) => texteNombreExact(v)).join(' ; ')})`, detailTex: `\\text{en } I${latexTriplet(pos.point)}` }
  if (pos.sorte === 'confondues') return { mot: 'confondues', detail: 'une seule et même droite', detailTex: '\\text{une seule et même droite}' }
  const dist = texteDistance(pos.distance, pos.distanceExacte)
  if (pos.sorte === 'paralleles') return { mot: 'parallèles (distinctes)', detail: `distance entre elles : ${dist.texte}`, detailTex: `\\text{distance : } ${dist.latex}` }
  return { mot: 'gauches', detail: `distance : HK = ${dist.texte}`, detailTex: `HK = ${dist.latex}` }
}
/** Nombre en texte, exact si simple (« 1/3 ») sinon arrondi. */
function texteNombreExact(v: number): string {
  const l = latexNombre(Math.abs(v) < 1e-12 ? 0 : v)
  const f = /^(-?)\\frac\{(\d+)\}\{(\d+)\}$/.exec(l)
  if (f) return `${f[1] ? '−' : ''}${f[2]}/${f[3]}`
  return l.includes('\\') ? `≈ ${texteCourt(v)}` : l.replace('{,}', ',').replace('-', '−')
}

// ---------- section d'un solide convexe par un plan ----------

export type NatureSection = 'vide' | 'point' | 'segment' | 'polygone'
export interface Section {
  sorte: NatureSection
  /** Sommets du polygone, dans l'ordre du contour. */
  points: V[]
  /** Côtés : de points[i] à points[i + 1], dans la face `face` (indice dans solide.faces). */
  faces: number[]
  /** Le plan contient une face du solide (la section EST cette face). */
  faceEntiere?: number
}

function basePlan(n: V): [V, V] {
  const a = Math.abs(n.x) < 0.9 * norme(n) ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 }
  const u = produitVectoriel3D(n, a)
  const w = produitVectoriel3D(n, u)
  return [multiplierScalaire3D(u, 1 / norme(u)), multiplierScalaire3D(w, 1 / norme(w))]
}

/** Face (indice) qui contient les deux points p et q. */
function faceCommune(s: Solide3D, p: V, q: V, exclure = -1): number {
  let meilleure = -1
  let ecart = Infinity
  s.faces.forEach((f, i) => {
    if (i === exclure) return
    const a = s.sommets[f[0]]
    const n = normaleExterieureFace(s, f)
    const m = norme(n)
    const e = Math.abs(produitScalaire3D(n, soustraire3D(p, a))) / m + Math.abs(produitScalaire3D(n, soustraire3D(q, a))) / m
    if (e < ecart) {
      ecart = e
      meilleure = i
    }
  })
  return ecart < 1e-6 ? meilleure : -1
}

/**
 * Section du solide (convexe) par le plan n·X = k. Cas transversal : polygone des générateurs de 4e
 * (`calculerPolygoneSection`) ; plan qui passe par un sommet, contient une arête ou une face : repli robuste (points
 * d'intersection des arêtes, rangés par angle dans le plan).
 */
export function sectionSolide(s: Solide3D, pl: Plan): Section {
  const m = norme(pl.n)
  const sommets = Object.values(s.sommets)
  const taille = Math.max(...sommets.map(norme), 1)
  const eps = 1e-9 * taille
  const dist = (p: V) => (produitScalaire3D(pl.n, p) - pl.k) / m
  // Trois points du plan pour le moteur des générateurs.
  const p0 = multiplierScalaire3D(pl.n, pl.k / (m * m))
  const [u, w] = basePlan(pl.n)
  const transversal = calculerPolygoneSection(s, [p0, additionner3D(p0, u), additionner3D(p0, w)])
  if (transversal) {
    const pts = transversal.ordreCyclique.map((i) => transversal.points[i])
    const faces = pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length]
      return p.faces.find((f) => q.faces.includes(f)) ?? -1
    })
    return { sorte: 'polygone', points: pts.map((p) => p.position), faces }
  }
  // Repli robuste.
  const ds = Object.fromEntries(Object.entries(s.sommets).map(([n, p]) => [n, dist(p)]))
  const pts: V[] = []
  const ajouter = (p: V) => {
    if (!pts.some((q) => norme(soustraire3D(p, q)) < 1e-7 * taille)) pts.push(p)
  }
  for (const [n, d] of Object.entries(ds)) if (Math.abs(d) <= eps) ajouter(s.sommets[n])
  for (const ar of aretesSolide(s)) {
    const [da, db] = [ds[ar.a], ds[ar.b]]
    if (Math.abs(da) <= eps || Math.abs(db) <= eps || Math.sign(da) === Math.sign(db)) continue
    const p = intersectionDroitePlan([s.sommets[ar.a], s.sommets[ar.b]], [p0, additionner3D(p0, u), additionner3D(p0, w)])
    if (p) ajouter(p)
  }
  if (pts.length === 0) return { sorte: 'vide', points: [], faces: [] }
  if (pts.length === 1) return { sorte: 'point', points: pts, faces: [] }
  if (pts.length === 2) return { sorte: 'segment', points: pts, faces: [] }
  const c = multiplierScalaire3D(pts.reduce((a, b) => additionner3D(a, b), { x: 0, y: 0, z: 0 }), 1 / pts.length)
  pts.sort((a, b) => {
    const [pa, pb] = [soustraire3D(a, c), soustraire3D(b, c)]
    return Math.atan2(produitScalaire3D(pa, w), produitScalaire3D(pa, u)) - Math.atan2(produitScalaire3D(pb, w), produitScalaire3D(pb, u))
  })
  // Le plan contient-il une face ? (tous les sommets d'un côté, au moins trois sur le plan)
  const tousDUnCote = Object.values(ds).every((d) => d >= -eps) || Object.values(ds).every((d) => d <= eps)
  let faceEntiere: number | undefined
  if (tousDUnCote) faceEntiere = s.faces.findIndex((f) => f.every((n) => Math.abs(ds[n]) <= eps))
  const faces = pts.map((p, i) => faceCommune(s, p, pts[(i + 1) % pts.length], faceEntiere ?? -1))
  return { sorte: 'polygone', points: pts, faces, ...(faceEntiere !== undefined && faceEntiere >= 0 ? { faceEntiere } : {}) }
}

/** Nature de la section : « triangle équilatéral », « rectangle », « hexagone régulier »… (`null` si ce n'est pas un polygone). */
export function natureSection(sec: Section): string | null {
  if (sec.sorte !== 'polygone') return null
  const p = sec.points
  const n = p.length
  const cotes = p.map((a, i) => norme(soustraire3D(p[(i + 1) % n], a)))
  const egal = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, a, b)
  const tousEgaux = cotes.every((c) => egal(c, cotes[0]))
  const vec = (i: number) => soustraire3D(p[(i + 1) % n], p[i])
  const angleDroit = (i: number) => Math.abs(produitScalaire3D(vec(i), vec((i + 1) % n))) < 1e-6 * cotes[i] * cotes[(i + 1) % n]
  const paralleles = (i: number, j: number) => norme(produitVectoriel3D(vec(i), vec(j))) < 1e-6 * cotes[i] * cotes[j]
  if (n === 3) {
    if (tousEgaux) return 'triangle équilatéral'
    const iso = egal(cotes[0], cotes[1]) || egal(cotes[1], cotes[2]) || egal(cotes[0], cotes[2])
    const rect = [0, 1, 2].some(angleDroit)
    return `triangle${rect ? ' rectangle' : ''}${iso ? ' isocèle' : ''}`
  }
  if (n === 4) {
    const para = paralleles(0, 2) && paralleles(1, 3)
    if (para) {
      const droit = angleDroit(0)
      if (tousEgaux) return droit ? 'carré' : 'losange'
      return droit ? 'rectangle' : 'parallélogramme'
    }
    if (paralleles(0, 2) || paralleles(1, 3)) return 'trapèze'
    return 'quadrilatère'
  }
  const noms: Record<number, string> = { 5: 'pentagone', 6: 'hexagone' }
  const nom = noms[n] ?? `polygone à ${n} côtés`
  if (tousEgaux && p.every((_, i) => egal(produitScalaire3D(vec(i), vec((i + 1) % n)), produitScalaire3D(vec(0), vec(1))))) return `${nom} régulier`
  return nom
}

/** Axe vertical du solide (plan réglé) : centre de la boîte d'un polyèdre, axe d'un solide courbe. */
export function axeSolide(r: Resolu): { x: number; y: number } {
  if (r.courbe) return { x: r.courbe.c.x, y: r.courbe.c.y }
  if (!r.solide) return { x: 0, y: 0 }
  const ps = Object.values(r.solide.sommets)
  return { x: (Math.min(...ps.map((p) => p.x)) + Math.max(...ps.map((p) => p.x))) / 2, y: (Math.min(...ps.map((p) => p.y)) + Math.max(...ps.map((p) => p.y))) / 2 }
}

/** Étendue du solide (bornes des curseurs du plan réglé). */
function etendueSolide(r: Resolu): { lo: V; hi: V } | null {
  if (r.courbe) return boiteCourbe(r.courbe)
  if (!r.solide) return null
  const ps = Object.values(r.solide.sommets)
  return {
    lo: { x: Math.min(...ps.map((p) => p.x)), y: Math.min(...ps.map((p) => p.y)), z: Math.min(...ps.map((p) => p.z)) },
    hi: { x: Math.max(...ps.map((p) => p.x)), y: Math.max(...ps.map((p) => p.y)), z: Math.max(...ps.map((p) => p.z)) },
  }
}

/** Bornes des curseurs h (hauteur sur l'axe) et d (décalage vers l'avant) pour le solide posé ; β de 0° à 90° par crans de 1°. */
export function bornesRegle(e: Pick<Espace, 'objets' | 'solide'>): Record<'h' | 'β' | 'd', { min: number; max: number; pas: number; v: number }> {
  const r = resoudre(e)
  const b = etendueSolide(r) ?? { lo: { x: 0, y: 0, z: 0 }, hi: { x: 4, y: 4, z: 4 } }
  const ax = axeSolide(r)
  const pas = 0.25
  const bas = Math.floor(b.lo.z / pas) * pas
  const haut = Math.ceil(b.hi.z / pas) * pas
  const ext = Math.ceil(Math.max(ax.x - b.lo.x, b.hi.x - ax.x) + 1)
  const milieu = Math.round((bas + haut) / 2 / pas) * pas
  return { h: { min: bas, max: haut, pas, v: r.courbe?.genre === 'coneDouble' ? Math.round(haut / 2 / pas) * pas : milieu }, β: { min: 0, max: 90, pas: 1, v: 0 }, d: { min: -ext, max: ext, pas, v: 0 } }
}

/** Nouveau plan réglé (section par curseurs) : perpendiculaire à l'axe, à mi-hauteur. */
export function nouveauPlanRegle(e: Pick<Espace, 'objets' | 'solide'>, id: string): PlanRegle {
  const b = bornesRegle(e)
  return { regle: true, id, params: { h: { ...b.h }, β: { ...b.β }, d: { ...b.d } }, animation: null }
}

/** Plan réglé dont les bornes suivent le solide (dimensions changées) ; valeurs ramenées dans les bornes. */
export function planRegleAjuste(e: Pick<Espace, 'objets' | 'solide'>, p: PlanRegle): PlanRegle {
  const b = bornesRegle(e)
  const params = { ...p.params }
  for (const k of ['h', 'd'] as const) {
    const q = params[k]
    params[k] = { ...q, min: b[k].min, max: b[k].max, v: Math.max(b[k].min, Math.min(b[k].max, q.v)) }
  }
  return { ...p, params, animation: null }
}

/** Le plan réglé de la section est-il animé (▶) ? */
/** Lot 3 : ombre ou patron animés (la scène suit à chaque image). */
export const lot3Anime = (e: Pick<Espace, 'soleil' | 'patron'> | null | undefined) => !!e && ((soleilValide(e.soleil) && !!e.soleil.animation) || (patronValide(e.patron) && !!e.patron.animation))
export const sectionAnimee = (e: Pick<Espace, 'section'> | null | undefined) => !!e?.section && 'regle' in e.section && regleValide(e.section) && !!e.section.animation

/** Inclinaison (degrés) des génératrices du cône (simple ou double) posé ; null sinon. */
export function inclinaisonGeneratrices(e: Pick<Espace, 'solide'>): number | null {
  const c = solideValide(e.solide) ? solideCourbeDe(e.solide) : null
  if (c?.genre === 'coneDouble') return 90 - (c.alpha * 180) / Math.PI
  if (c?.genre === 'cone') return (Math.atan(c.h / c.r) * 180) / Math.PI
  return null
}

/**
 * Cran AIMANTÉ du curseur β (cône, cône double) : le cran le plus proche de l'inclinaison des génératrices vaut EXACTEMENT
 * cette inclinaison — « parabole » est atteignable au curseur même quand elle tombe entre deux crans (cône de rayon 2 et de
 * hauteur 4 : 63,43°). Rien pendant une animation (la valeur y est continue ; la tolérance `TOLERANCE_CONIQUE` suffit).
 */
export function aimanterRegle(e: Pick<Espace, 'solide'>, p: PlanRegle): PlanRegle {
  const g = inclinaisonGeneratrices(e)
  const b = p.params.β
  if (g === null || !b || p.animation?.nom === 'β' || g < b.min || g > b.max) return p
  const cran = b.min + Math.round((g - b.min) / b.pas) * b.pas
  if (Math.abs(b.v - cran) > 1e-9 || b.v === g) return p
  return { ...p, params: { ...p.params, β: { ...b, v: g } } }
}

/** Valeurs des curseurs du plan réglé à l'instant donné (animation comprise). */
export function valeursRegle(p: PlanRegle, maintenant = Date.now()): { h: number; β: number; d: number } {
  const v = valeursCourbe(p, maintenant) ?? {}
  return { h: v.h ?? 0, β: v['β'] ?? 0, d: v.d ?? 0 }
}

/** Section d'un solide courbe par un plan : géométrie (section exacte ou conique) et nature en mots. */
function sectionDeCourbe(sc: SolideCourbe, pl: Plan): { sec: SectionCourbe | null; conique: Conique | null; nature: string | null; natureDetail: string | null; messageSection: string | null } {
  if (sc.genre === 'coneDouble') {
    const conique = coniqueConeDouble(sc, pl)
    return { sec: null, conique, nature: conique.texte, natureDetail: conique.detail, messageSection: conique.branches.length === 0 ? 'la courbe sort de la partie dessinée du cône' : null }
  }
  const sec = sectionCourbe(sc, pl)
  const messageSection = sec.sorte === 'region' ? null : sec.sorte === 'vide' ? 'le plan ne coupe pas le solide' : sec.sorte === 'point' ? 'le plan touche le solide en un point' : 'le plan touche le solide le long d’une génératrice'
  return { sec, conique: null, nature: sec.sorte === 'region' ? natureSectionCourbe(sc, pl, sec) : null, natureDetail: null, messageSection }
}

/** Nature de la section d'un solide courbe SANS dessin (panneau pendant une animation : léger) ; null sans solide courbe. */
export function natureSectionEspace(e: Espace, maintenant = Date.now()): { nature: string | null; natureDetail: string | null; messageSection: string | null } | null {
  const r = resoudre(e)
  const pl = r.courbe && e.section ? planSection(e, r, maintenant) : null
  if (!r.courbe || !pl) return null
  const { nature, natureDetail, messageSection } = sectionDeCourbe(r.courbe, pl)
  return { nature, natureDetail, messageSection }
}

/** Plan de la section (trois points nommés, un plan de la liste ou le plan réglé). */
export function planSection(e: Pick<Espace, 'section' | 'objets'>, r: Resolu, maintenant = Date.now()): Plan | null {
  const sec = e.section
  if (!sec) return null
  if ('regle' in sec) return regleValide(sec) ? planDeRegle(axeSolide(r), valeursRegle(sec, maintenant)) : null
  if ('plan' in sec) return r.plans.get(sec.plan) ?? null
  const [a, b, c] = sec.noms.map((n) => r.points.get(n))
  return a && b && c ? planParPoints(a, b, c) : null
}

// ---------- construction « face par face » ----------

export interface EtapeSection {
  /** Côté tracé à cette étape : extrémités et face. */
  a: V
  b: V
  face: number
  /** Raison dite à la classe. */
  raison: string
  /** Point d'appui construit (prolongements en pointillé), s'il en faut un. */
  appui?: { point: V; nom: string; traits: [V, V][] }
}

const nomPoint = (noms: Map<string, V>, p: V): string | null => {
  for (const [n, q] of noms) if (norme(soustraire3D(p, q)) < 1e-7) return n
  return null
}

/**
 * Ordre « face par face » des côtés de la section, avec la raison de chaque côté (règles du cours) :
 * 1. deux points connus d'une même face → on les joint ;
 * 2. face parallèle à une face où un côté est déjà tracé, un point connu → côté parallèle (faces parallèles) ;
 * 3. sinon on prolonge un côté tracé jusqu'à la droite d'une arête de la face voisine : point d'appui.
 * `connus` : points de départ (ceux qui définissent le plan, s'ils sont sur le solide) ; `noms` : noms de tous les points
 * (pour écrire les raisons ; les sommets de la section sans nom reçoivent ceux de `nomsSection`).
 */
export function etapesSection(s: Solide3D, sec: Section, connus: V[], noms: Map<string, V>): EtapeSection[] {
  if (sec.sorte !== 'polygone') return []
  const n = sec.points.length
  const cotes = sec.points.map((a, i) => ({ i, a, b: sec.points[(i + 1) % n], face: sec.faces[i] }))
  const connu = (p: V) => connusL.some((q) => norme(soustraire3D(p, q)) < 1e-7)
  const connusL = connus.filter((p) => sec.points.some((q) => norme(soustraire3D(p, q)) < 1e-7))
  const nom = (p: V) => nomPoint(noms, p) ?? '?'
  const traces: typeof cotes = []
  const restants = [...cotes]
  const etapes: EtapeSection[] = []
  const normaleF = (f: number) => (f >= 0 ? normaleExterieureFace(s, s.faces[f]) : { x: 0, y: 0, z: 1 })
  const facesParalleles = (f: number, g: number) => f >= 0 && g >= 0 && f !== g && norme(produitVectoriel3D(normaleF(f), normaleF(g))) < 1e-9 * norme(normaleF(f)) * norme(normaleF(g))
  const pris = [...noms.keys()]
  const prendre = (c: (typeof cotes)[number], raison: string, appui?: EtapeSection['appui']) => {
    restants.splice(restants.indexOf(c), 1)
    traces.push(c)
    if (!connu(c.a)) connusL.push(c.a)
    if (!connu(c.b)) connusL.push(c.b)
    etapes.push({ a: c.a, b: c.b, face: c.face, raison, ...(appui ? { appui } : {}) })
  }
  const nomF = (f: number) => (f >= 0 ? nomFace(s, f) : '?')
  while (restants.length) {
    // 1. Deux points connus de la même face.
    const r1 = restants.find((c) => connu(c.a) && connu(c.b))
    if (r1) {
      prendre(r1, `${nom(r1.a)} et ${nom(r1.b)} sont dans la face ${nomF(r1.face)} : on trace [${nom(r1.a)}${nom(r1.b)}].`)
      continue
    }
    // 2. Faces parallèles.
    let fait = false
    for (const c of restants) {
      if (!connu(c.a) && !connu(c.b)) continue
      const t = traces.find((x) => facesParalleles(x.face, c.face))
      if (!t) continue
      const [p, q] = connu(c.a) ? [c.a, c.b] : [c.b, c.a]
      prendre(c, `Les faces ${nomF(c.face)} et ${nomF(t.face)} sont parallèles : par ${nom(p)}, on trace la parallèle à [${nom(t.a)}${nom(t.b)}] ; elle coupe l’arête en ${nom(q)}.`)
      fait = true
      break
    }
    if (fait) continue
    // 3. Point d'appui : prolonger un côté tracé et une arête commune à sa face et à la face visée.
    for (const c of restants) {
      if (!connu(c.a) && !connu(c.b)) continue
      const [p, q] = connu(c.a) ? [c.a, c.b] : [c.b, c.a]
      const fc = s.faces[c.face] ?? []
      for (const t of traces) {
        const ft = s.faces[t.face] ?? []
        const commun = fc.filter((x) => ft.includes(x))
        if (commun.length !== 2) continue
        const [ea, eb] = [s.sommets[commun[0]], s.sommets[commun[1]]]
        const X = intersectionDeuxDroites3D([t.a, t.b], [ea, eb])
        if (!X || norme(soustraire3D(X, p)) < 1e-6) continue
        const nomX = nomLibre(pris, ['X', 'Y', 'Z', 'R', 'S', 'T'])
        pris.push(nomX)
        const proche = (a: V, b: V) => (norme(soustraire3D(X, a)) < norme(soustraire3D(X, b)) ? a : b)
        prendre(c, `On prolonge [${nom(t.a)}${nom(t.b)}] et (${commun.join('')}) : ils se coupent en ${nomX}, point du plan de coupe et de la face ${nomF(c.face)}. On trace (${nom(p)}${nomX}) : elle coupe l’arête en ${nom(q)}.`, {
          point: X,
          nom: nomX,
          traits: [
            [proche(t.a, t.b), X],
            [proche(ea, eb), X],
          ],
        })
        fait = true
        break
      }
      if (fait) break
    }
    if (fait) continue
    // Repli : le côté suivant du contour.
    const c = restants.find((x) => connu(x.a) || connu(x.b)) ?? restants[0]
    prendre(c, `Dans la face ${nomF(c.face)} : on trace [${nom(c.a)}${nom(c.b)}].`)
  }
  return etapes
}

/** Noms des sommets de la section qui n'en ont pas encore (L, M, N… comme la maquette). */
export function nommerSection(sec: Section, noms: Map<string, V>): Map<string, V> {
  const tous = new Map(noms)
  const pris = [...noms.keys()]
  const ordre = 'LMNPQRSTUVW'.split('')
  for (const p of sec.points) {
    if (nomPoint(tous, p)) continue
    const n = nomLibre(pris, ordre)
    pris.push(n)
    tous.set(n, p)
  }
  return tous
}

// ---------- projection ----------

export interface Projecteur {
  /** Coordonnées d'écran en unités (v vers le haut). */
  proj: (p: V) => [number, number]
  /** Direction du solide vers l'observateur (visibilité des faces). */
  obs: V
}

const rad = (d: number) => (d * Math.PI) / 180
export const ANGLES_VUES: Record<'face' | 'dessus' | 'cote', [number, number]> = { face: [0, 0], dessus: [0, 90], cote: [90, 0] }
/** Vue libre la plus proche de la cavalière (point de départ quand on fait tourner depuis la cavalière). */
export const ANGLES_CAVALIERE: [number, number] = (() => {
  const c = Math.cos(ANGLE_CAVALIER) * COEFFICIENT_REDUCTION
  const s = Math.sin(ANGLE_CAVALIER) * COEFFICIENT_REDUCTION
  return [(Math.atan2(c, 1) * 180) / Math.PI, (Math.atan2(s, Math.hypot(1, c)) * 180) / Math.PI]
})()

export function projecteur(mode: Exclude<ModeVue, 'quatre'>, theta: number, phi: number): Projecteur {
  if (mode === 'cavaliere') {
    // Perspective cavalière des générateurs (45°, ½) : leur profondeur est notre −x, leur horizontale notre y.
    const c = Math.cos(ANGLE_CAVALIER) * COEFFICIENT_REDUCTION
    const s = Math.sin(ANGLE_CAVALIER) * COEFFICIENT_REDUCTION
    const obs = { x: 1, y: c, z: s }
    return {
      proj: (p) => {
        const q = projeterPoint3D({ x: p.y, y: -p.x, z: p.z })
        return [q.x, q.y]
      },
      obs: multiplierScalaire3D(obs, 1 / norme(obs)),
    }
  }
  const [t, f] = mode === 'libre' ? [rad(theta), rad(phi)] : ANGLES_VUES[mode].map(rad)
  const d = { x: Math.cos(f) * Math.cos(t), y: Math.cos(f) * Math.sin(t), z: Math.sin(f) }
  const r = { x: -Math.sin(t), y: Math.cos(t), z: 0 }
  const u = { x: -Math.sin(f) * Math.cos(t), y: -Math.sin(f) * Math.sin(t), z: Math.cos(f) }
  return { proj: (p) => [produitScalaire3D(p, r), produitScalaire3D(p, u)], obs: d }
}

export function faceVisible(s: Solide3D, f: number, obs: V): boolean {
  return produitScalaire3D(normaleExterieureFace(s, s.faces[f]), obs) > 1e-9
}

/** Point caché par le solide convexe (dedans, ou derrière lui vu de l'observateur) — `pointCacheParSolide` des
 * générateurs, la direction de vue en paramètre. */
export function pointCache(s: Solide3D, p: V, obs: V): boolean {
  let tBas = -Infinity
  let tHaut = Infinity
  for (const face of s.faces) {
    const n = normaleExterieureFace(s, face)
    const m = norme(n) || 1
    const f0 = produitScalaire3D(n, soustraire3D(p, s.sommets[face[0]])) / m
    const pente = produitScalaire3D(n, obs) / m
    if (Math.abs(pente) < 1e-9) {
      if (f0 >= -1e-9) return false
      continue
    }
    const tl = -f0 / pente
    if (pente > 0) tHaut = Math.min(tHaut, tl)
    else tBas = Math.max(tBas, tl)
  }
  return tHaut - Math.max(tBas, 0) > 1e-4
}

/** Morceaux visibles / cachés d'un segment [a, b] (solide convexe). */
export function morceaux(s: Solide3D | null, a: V, b: V, obs: V): { a: V; b: V; cache: boolean }[] {
  if (!s) return [{ a, b, cache: false }]
  return morceauxPar(a, b, (p) => pointCache(s, p, obs))
}

/** Morceaux visibles / cachés d'un segment [a, b] selon un test « caché » (solide, surfaces). */
export function morceauxPar(a: V, b: V, estCache: (p: V) => boolean): { a: V; b: V; cache: boolean }[] {
  const N = 96
  const res: { a: V; b: V; cache: boolean }[] = []
  const at = (t: number) => additionner3D(a, multiplierScalaire3D(soustraire3D(b, a), t))
  let debut = 0
  let etat = estCache(at(0.5 / N))
  for (let i = 1; i < N; i++) {
    const e = estCache(at((i + 0.5) / N))
    if (e === etat) continue
    // Affinage du changement par bissection.
    let lo = (i - 0.5) / N
    let hi = (i + 0.5) / N
    for (let k = 0; k < 20; k++) {
      const mid = (lo + hi) / 2
      if (estCache(at(mid)) === etat) lo = mid
      else hi = mid
    }
    const t = (lo + hi) / 2
    res.push({ a: at(debut), b: at(t), cache: etat })
    debut = t
    etat = e
  }
  res.push({ a: at(debut), b: at(1), cache: etat })
  return res
}

/** Segment d'une droite dans la boîte [lo, hi]³ (null si elle ne la traverse pas). */
export function droiteDansBoite(d: DroiteR, lo: number, hi: number): [V, V] | null {
  let t0 = -Infinity
  let t1 = Infinity
  for (const c of ['x', 'y', 'z'] as const) {
    if (Math.abs(d.d[c]) < 1e-12) {
      if (d.p[c] < lo || d.p[c] > hi) return null
      continue
    }
    const a = (lo - d.p[c]) / d.d[c]
    const b = (hi - d.p[c]) / d.d[c]
    t0 = Math.max(t0, Math.min(a, b))
    t1 = Math.min(t1, Math.max(a, b))
  }
  if (!(t1 > t0 + 1e-9)) return null
  return [additionner3D(d.p, multiplierScalaire3D(d.d, t0)), additionner3D(d.p, multiplierScalaire3D(d.d, t1))]
}

/** Boîte (cube) comme solide, pour couper un plan : polygone du plan dans la boîte. */
export function boite(lo: number, hi: number): Solide3D {
  const s: Record<string, V> = {}
  const noms = 'ABCDEFGH'
  ;[
    [lo, lo, lo],
    [hi, lo, lo],
    [hi, hi, lo],
    [lo, hi, lo],
    [lo, lo, hi],
    [hi, lo, hi],
    [hi, hi, hi],
    [lo, hi, hi],
  ].forEach((c, i) => (s[noms[i]] = v3(c as Coord)))
  return {
    id: 'boite',
    label: 'boîte',
    sommets: s,
    faces: [
      ['A', 'B', 'C', 'D'],
      ['E', 'F', 'G', 'H'],
      ['A', 'B', 'F', 'E'],
      ['D', 'C', 'G', 'H'],
      ['A', 'D', 'H', 'E'],
      ['B', 'C', 'G', 'F'],
    ],
  }
}

// ---------- scène : primitives de dessin d'une vue ----------

export type P2 = [number, number]
export type Primitive =
  /** Groupe peint opaque puis rendu translucide d'un coup (surface ombrée d'un solide courbe : aucune couture entre facettes). */
  | { k: 'groupe'; prims: Primitive[]; opacite: number; role: string }
  | { k: 'poly'; pts: P2[]; fill: string; opacite: number; stroke?: string; ep?: number; role: string; filet?: number; opaciteTrait?: number }
  /** Polyligne (courbe de coupe d'une surface) : un pointillé continu quand elle est cachée. */
  | { k: 'ligne'; pts: P2[]; stroke: string; ep: number; cache?: boolean; role: string }
  | { k: 'seg'; a: P2; b: P2; stroke: string; ep: number; cache?: boolean; fleche?: boolean; role: string; tirets?: string }
  | { k: 'pt'; p: P2; couleur: string; r: number; cache?: boolean; role: string; nom?: string; anneau?: boolean }
  | {
      k: 'txt'
      p: P2
      texte: string
      couleur: string
      taille: number
      italique?: boolean
      ancre?: 'start' | 'middle' | 'end'
      role: string
      gras?: boolean
      /** Étiquette d'un point : le point nommé (placée par `placerEtiquettes` là où elle ne touche rien). */
      de?: P2
      /** Étiquette écrite le long d'un segment (droite d'intersection) : placée et tournée par `placerEtiquettes`. */
      long?: [P2, P2]
      /** Rotation (degrés, autour de `p`). */
      angle?: number
      /** Texte courant (pas une lettre de math) : police sans empattement, liseré clair. */
      sans?: boolean
    }

export interface Cadre {
  x: number
  y: number
  w: number
  h: number
}

/** Taille du repère : axes de 0 à L (au moins 4), assez long pour les objets posés. */
export function longueurAxes(r: Resolu): number {
  let m = 4
  for (const p of r.points.values()) m = Math.max(m, Math.ceil(Math.max(p.x, p.y, p.z)) + 1)
  return Math.min(m, 20)
}

export interface Scene {
  prims: Primitive[]
  /** Point d'écran (cadre) d'un point 3D (poignées, tests). */
  ecran: (p: V) => P2
  section: Section | null
  etapes: EtapeSection[]
  noms: Map<string, V>
  nature: string | null
  /** Solide courbe ou cône double (11/12/2026) : seconde ligne de la nature (angle du plan et des génératrices). */
  natureDetail?: string | null
  /** Solide courbe : message quand le plan ne coupe pas le solide / le touche seulement. */
  messageSection?: string | null
  /** Cône double : la conique (nature, morceaux). */
  conique?: Conique | null
  /** Surfaces montrées, préparées (légendes, encarts de la colonne de droite). */
  surfaces: SurfacePreparee[]
  /** Échelle de l'axe des z (1 : repère orthonormé ; ½, ⅓… quand une surface est très haute pour son domaine). */
  echelleZ: number
  /** Lot 3 (11/12/2026) : boîtes d'information en haut à droite (ombre, trois plans, deux droites), en texte simple. FACULTATIF. */
  infos?: InfoScene[]
}
export interface InfoScene {
  role: string
  couleur: string
  lignes: string[]
}

/**
 * Primitives d'une vue dans un cadre : axes (gradués, sol quadrillé), plans translucides (coupés à la boîte du repère),
 * solide (arêtes cachées en pointillé), section (colorée, côtés cachés en pointillé ; face par face : `sectionPas` côtés),
 * droites (coupées à la boîte, parties cachées en pointillé), vecteurs, points (pointillés de lecture), intersections
 * surlignées. Mise à l'échelle INDÉPENDANTE de l'angle (sphère englobante) : rien ne saute pendant la rotation.
 */
export function scene(
  e: Espace,
  mode: Exclude<ModeVue, 'quatre'>,
  vue: Pick<VueEspace, 'theta' | 'phi' | 'zoom'>,
  cadre: Cadre,
  options: { etiquettes?: boolean; angle?: ModeAngle; maintenant?: number; maillage?: number; maillageRelation?: number } = {},
): Scene {
  const r = resoudre(e)
  const s = r.solide
  // Solide courbe (11/12/2026) : sans lui, rien ne change (page d'avant dessinée à l'identique).
  const sc = r.courbe ?? null
  const maintenant = options.maintenant ?? Date.now()
  // Lot 3 (11/12/2026) : ombre au soleil, trois plans, deux droites, patron — chacun seulement s'il est sur la page (lecture
  // tolérante : donnée abîmée ignorée) ; sans eux, rien ne change (page d'avant dessinée à l'identique).
  const lot3 = preparerLot3(e, r, s, sc, maintenant)
  const L = longueurAxes(r)
  const lo = -1
  const hi = L + 0.5
  // Surfaces z = f(x ; y) montrées (08/12/2026) : sans elles, rien ne change (page d'avant dessinée à l'identique).
  const surfs = surfacesDe(e)
  const preps = surfs.some((x) => !x.cache) ? preparerSurfaces(surfs, options.angle ?? 'rad', options.maintenant ?? Date.now(), options.maillage ?? MAILLAGE, options.maillageRelation ?? MAILLAGE_RELATION) : []
  // Échelle de l'axe des z (surface très haute, pas de solide) : la projection de TOUTE la scène est celle de (x ; y ; sz·z) — axes,
  // points, droites, plans restent cohérents (une tangente reste tangente). Direction de vue ramenée au repère : (ox ; oy ; oz / sz),
  // qui sert aux faces vues, aux parties cachées et à la profondeur.
  const sz = preps.length && !s && !sc ? echelleZ(preps) : 1
  const pr0 = projecteur(mode, vue.theta, vue.phi)
  const pr: Projecteur =
    sz === 1
      ? pr0
      : (() => {
          const o = { x: pr0.obs.x, y: pr0.obs.y, z: pr0.obs.z / sz }
          return { proj: (p: V) => pr0.proj({ x: p.x, y: p.y, z: p.z * sz }), obs: multiplierScalaire3D(o, 1 / norme(o)) }
        })()
  const comps: (keyof V)[] = ['x', 'y', 'z']
  // Axes avec des surfaces : des deux côtés de l'origine, assez longs pour le domaine et les hauteurs montrées.
  const bornesSurfaces = preps.length
    ? comps.map((c): [number, number] => [Math.min(0, Math.floor(Math.min(...preps.map((p) => p.bas[c])))), Math.max(1, Math.ceil(Math.max(...preps.map((p) => p.haut[c]))), e.objets.some((o) => o.sorte === 'point') || s || sc ? L : 1)])
    : null
  // Trois plans (lot 3) : axes des deux côtés de l'origine, jusqu'au bord de la boîte des plans.
  const bSys = lot3.bSys
  const bornesAxes = bSys && !s && !sc ? comps.map((_, i): [number, number] => (bornesSurfaces ? [Math.min(bornesSurfaces[i][0], -bSys), Math.max(bornesSurfaces[i][1], bSys)] : [-bSys, bSys])) : bornesSurfaces
  // Centre et rayon : la boîte du repère (si les axes sont montrés ou sans solide), sinon le solide et les objets.
  const pointsCadre: V[] = []
  if (bornesAxes) {
    if (e.axes)
      bornesAxes.forEach(([a, b], i) => {
        for (const t of [a, b]) {
          const p = { x: 0, y: 0, z: 0 }
          p[comps[i]] = t
          pointsCadre.push(p)
        }
      })
    for (const p of preps) for (const x of [p.bas.x, p.haut.x]) for (const y of [p.bas.y, p.haut.y]) for (const z of [p.bas.z, p.haut.z]) pointsCadre.push({ x, y, z })
    if (bSys) for (const x of [-bSys, bSys]) for (const y of [-bSys, bSys]) for (const z of [-bSys, bSys]) pointsCadre.push({ x, y, z })
  } else if (e.axes || (!s && !sc)) for (const c of [[0, 0, 0], [L, L, L], [L, 0, 0], [0, L, 0], [0, 0, L]] as Coord[]) pointsCadre.push(v3(c))
  if (s) pointsCadre.push(...Object.values(s.sommets))
  if (sc) pointsCadre.push(...pointsCadreCourbe(sc))
  for (const o of e.objets) if (o.sorte === 'point' && !o.cache && r.points.get(o.nom)) pointsCadre.push(r.points.get(o.nom)!)
  pointsCadre.push(...lot3.cadre)
  // Sphère englobante dans le repère DESSINÉ (z multiplié par l'échelle des z).
  const pc = sz === 1 ? pointsCadre : pointsCadre.map((p) => ({ x: p.x, y: p.y, z: p.z * sz }))
  const mn = { x: Math.min(...pc.map((p) => p.x)), y: Math.min(...pc.map((p) => p.y)), z: Math.min(...pc.map((p) => p.z)) }
  const mx = { x: Math.max(...pc.map((p) => p.x)), y: Math.max(...pc.map((p) => p.y)), z: Math.max(...pc.map((p) => p.z)) }
  const centreDessin = multiplierScalaire3D(additionner3D(mn, mx), 0.5)
  const rayon = Math.max(0.5, ...pc.map((p) => norme(soustraire3D(p, centreDessin))))
  const centre = sz === 1 ? centreDessin : { x: centreDessin.x, y: centreDessin.y, z: centreDessin.z / sz }
  const k = ((0.46 * Math.min(cadre.w, cadre.h)) / rayon) * vue.zoom
  const [uc, vc] = pr.proj(centre)
  const ecran = (p: V): P2 => {
    const [u, v] = pr.proj(p)
    return [cadre.x + cadre.w / 2 + (u - uc) * k, cadre.y + cadre.h / 2 - (v - vc) * k]
  }
  const prims: Primitive[] = []
  const obs = pr.obs
  // Surfaces : facettes (ordre du peintre) sous tout le reste ; axes, droites et points cachés par elles en pointillé.
  const rendu: RenduSurfaces | null = preps.length ? dessinerSurfaces(preps, ecran, obs, { etiquettes: options.etiquettes }) : null
  if (rendu) prims.push(...rendu.facettes)
  // Ombre au soleil (lot 3) : sol clair sous tout le reste.
  if (lot3.ombre) prims.push(...dessinerSol(lot3.ombre, ecran))
  const coupe = (a: V, b: V, stroke: string, ep: number, role: string, fleche = false) => {
    const m = rendu || sc ? morceauxPar(a, b, (p) => (s ? pointCache(s, p, obs) : false) || (sc ? cacheParCourbe(sc, p, obs) : false) || (rendu ? rendu.cache(p) : false)) : morceaux(s, a, b, obs)
    m.forEach((x, i) => prims.push({ k: 'seg', a: ecran(x.a), b: ecran(x.b), stroke, ep, cache: x.cache, role, fleche: fleche && i === m.length - 1 }))
  }

  // Axes avec des surfaces : des deux côtés de l'origine, sans sol quadrillé (la surface le traverse), graduations « − ».
  if (e.axes && bornesAxes) {
    const o = ecran(v3([0, 0, 0]))
    // Nombres des graduations : jamais l'un sur l'autre (près de l'origine, les trois axes se croisent).
    const nombres: P2[] = []
    comps.forEach((c, ia) => {
      const nom = c
      const [a, b] = bornesAxes[ia]
      const fin = { x: 0, y: 0, z: 0 }
      fin[c] = b + 0.6
      const deb = { x: 0, y: 0, z: 0 }
      deb[c] = a - 0.4
      coupe(deb, fin, '#33434f', 2.5, `axe-${nom}`, true)
      const et = { x: 0, y: 0, z: 0 }
      et[c] = b + 1
      const pe = ecran(et)
      if (Math.hypot(pe[0] - o[0], pe[1] - o[1]) > 20) prims.push({ k: 'txt', p: pe, texte: nom, couleur: '#182430', taille: 30, italique: true, ancre: 'middle', role: `nom-axe-${nom}` })
      // Pas des graduations selon la longueur DESSINÉE de l'axe (axe des z réduit : moins de graduations).
      const ech = c === 'z' ? sz : 1
      const dessin = (b - a) * ech
      const base = dessin > 16 ? 5 : dessin > 9 ? 2 : 1
      const pas = [1, 2, 5, 10, 20, 50, 100].find((x) => x >= base / ech - 1e-9) ?? 100
      for (let i = Math.ceil(a / pas) * pas; i <= b; i += pas) {
        if (i === 0) continue
        const g = { x: 0, y: 0, z: 0 }
        g[c] = i
        const pg = ecran(g)
        if (Math.hypot(pg[0] - o[0], pg[1] - o[1]) < 8) continue
        prims.push({ k: 'pt', p: pg, couleur: '#33434f', r: 2.5, role: 'graduation' })
        const pn: P2 = [pg[0] + (c === 'z' ? -16 : 0), pg[1] + (c === 'z' ? 5 : 22)]
        if (nombres.some((q) => Math.abs(q[0] - pn[0]) < 22 && Math.abs(q[1] - pn[1]) < 15)) continue
        nombres.push(pn)
        prims.push({ k: 'txt', p: pn, texte: String(i).replace('-', '−'), couleur: '#6b7a86', taille: 15, ancre: 'middle', role: 'nombre' })
      }
    })
  }

  // Axes et sol quadrillé.
  if (e.axes && !bornesAxes) {
    for (let i = 0; i <= L; i++) {
      prims.push({ k: 'seg', a: ecran(v3([i, 0, 0])), b: ecran(v3([i, L, 0])), stroke: '#c9d3da', ep: 1, role: 'sol' })
      prims.push({ k: 'seg', a: ecran(v3([0, i, 0])), b: ecran(v3([L, i, 0])), stroke: '#c9d3da', ep: 1, role: 'sol' })
    }
    const axes: [keyof V, string][] = [['x', 'x'], ['y', 'y'], ['z', 'z']]
    for (const [c, nom] of axes) {
      const fin = { x: 0, y: 0, z: 0 }
      fin[c] = L + 0.6
      const deb = { x: 0, y: 0, z: 0 }
      deb[c] = -0.4
      coupe(deb, fin, '#33434f', 2.5, `axe-${nom}`, true)
      const et = { x: 0, y: 0, z: 0 }
      et[c] = L + 1
      const pe = ecran(et)
      // Axe vu de bout (vue de face, de dessus, de côté) : on n'écrit pas son nom au centre.
      const o = ecran(v3([0, 0, 0]))
      if (Math.hypot(pe[0] - o[0], pe[1] - o[1]) > 20) prims.push({ k: 'txt', p: pe, texte: nom, couleur: '#182430', taille: 30, italique: true, ancre: 'middle', role: `nom-axe-${nom}` })
      for (let i = 1; i <= L; i++) {
        const g = { x: 0, y: 0, z: 0 }
        g[c] = i
        const pg = ecran(g)
        if (Math.hypot(pg[0] - o[0], pg[1] - o[1]) < 8) continue
        prims.push({ k: 'pt', p: pg, couleur: '#33434f', r: 2.5, role: 'graduation' })
        prims.push({ k: 'txt', p: [pg[0] + (c === 'z' ? -16 : 0), pg[1] + (c === 'z' ? 5 : 22)], texte: String(i), couleur: '#6b7a86', taille: 15, ancre: 'middle', role: 'nombre' })
      }
    }
  }

  // Lot 3 : ombre portée (sous le solide), trois plans dans leur boîte.
  if (lot3.ombre) prims.push(...dessinerOmbre(lot3, ecran))
  if (lot3.systeme && bSys) prims.push(...dessinerSysteme(lot3, ecran, obs))

  // Plans translucides (coupés à la boîte du repère), du plus loin au plus proche.
  const plansVus = e.objets.filter((o) => o.sorte === 'plan' && !o.cache && r.plans.has(o.id))
  const polys = plansVus
    .map((o) => {
      const sec = sectionSolide(boite(lo, hi), r.plans.get(o.id)!)
      const prof = sec.points.length ? produitScalaire3D(multiplierScalaire3D(sec.points.reduce((a, b) => additionner3D(a, b), { x: 0, y: 0, z: 0 }), 1 / sec.points.length), obs) : 0
      return { o, sec, prof }
    })
    .filter((x) => x.sec.sorte === 'polygone')
    .sort((a, b) => a.prof - b.prof)
  for (const { o, sec } of polys) {
    const pts = sec.points.map(ecran)
    prims.push({ k: 'poly', pts, fill: o.couleur, opacite: 0.22, stroke: o.couleur, ep: 2, role: `plan-${o.id}` })
    // Nom du plan près du sommet le plus à droite.
    const droit = pts.reduce((a, b) => (b[0] > a[0] ? b : a))
    prims.push({ k: 'txt', p: [droit[0] - 34, droit[1] + 34], texte: o.nom.replace(/^pi_?/i, 'π'), couleur: o.couleur, taille: 32, italique: true, ancre: 'middle', role: `nom-plan-${o.id}` })
  }

  // Plan réglé (curseurs) : plan translucide coupé à une boîte un peu plus grande que le solide, sous le solide.
  const regle = !!e.section && 'regle' in e.section
  const plSec = regle ? planSection(e, r, maintenant) : null
  if (plSec && !lot3.patron) {
    const b = etendueSolide(r)
    if (b) {
      const m = sc?.genre === 'coneDouble' ? { x: 0.8, y: 0.8, z: 0.2 } : { x: 0.8, y: 0.8, z: 0.5 }
      const poly = planDansBoite(plSec, soustraire3D(b.lo, m), additionner3D(b.hi, m))
      if (poly.length >= 3) prims.push({ k: 'poly', pts: poly.map(ecran), fill: '#d9822b', opacite: 0.13, stroke: '#d9822b', ep: 1.5, opaciteTrait: 0.6, role: 'plan-section' })
    }
  }

  // Solide : arêtes cachées en pointillé (dessinées d'abord), arêtes vues ensuite.
  let section: Section | null = null
  let etapes: EtapeSection[] = []
  const noms = new Map(r.points)
  let nature: string | null = null
  let natureDetail: string | null = null
  let messageSection: string | null = null
  let conique: Conique | null = null
  // Patron (lot 3) : le solide est dessiné déplié (faces ombrées), sans section.
  if (lot3.patron && (s || sc)) prims.push(...dessinerPatron(lot3.tPatron, e.solide!.sorte, s, sc, ecran, obs))
  if (s && !lot3.patron) {
    const vis = s.faces.map((_, i) => faceVisible(s, i, obs))
    const aretes = aretesSolide(s).map((a) => ({ ...a, vue: a.faces.some((f) => vis[f]) }))
    for (const a of aretes.filter((x) => !x.vue)) prims.push({ k: 'seg', a: ecran(s.sommets[a.a]), b: ecran(s.sommets[a.b]), stroke: '#33434f', ep: 2.5, cache: true, role: `arete-${a.a}${a.b}` })
    const pl = regle ? plSec : planSection(e, r)
    if (pl) {
      section = sectionSolide(s, pl)
      if (section.sorte === 'polygone') {
        const tous = nommerSection(section, noms)
        for (const [n, p] of tous) noms.set(n, p)
        const connus = 'noms' in e.section! ? e.section.noms.map((n) => r.points.get(n)!).filter(Boolean) : []
        etapes = etapesSection(s, section, connus, noms)
        nature = natureSection(section)
        const parFaces = e.sectionMode === 'faces'
        const pas = parFaces ? Math.max(0, Math.min(etapes.length, e.sectionPas ?? 0)) : etapes.length
        const complet = pas >= etapes.length
        if (complet) prims.push({ k: 'poly', pts: section.points.map(ecran), fill: COULEURS_ESPACE.section, opacite: 0.3, role: 'section' })
        etapes.slice(0, pas).forEach((et, i) => {
          const cache = et.face >= 0 ? !vis[et.face] : false
          if (et.appui && parFaces && i === pas - 1) {
            for (const [a, b] of et.appui.traits) prims.push({ k: 'seg', a: ecran(a), b: ecran(b), stroke: '#7a52b3', ep: 2, cache: true, role: 'appui', tirets: '4 7' })
            prims.push({ k: 'pt', p: ecran(et.appui.point), couleur: '#7a52b3', r: 6, role: 'appui-point' })
            prims.push({ k: 'txt', p: [ecran(et.appui.point)[0] + 14, ecran(et.appui.point)[1] - 12], texte: et.appui.nom, couleur: '#7a52b3', taille: 26, italique: true, role: 'nom-appui' })
          }
          prims.push({ k: 'seg', a: ecran(et.a), b: ecran(et.b), stroke: COULEURS_ESPACE.section, ep: 4.5, cache, role: `cote-section${parFaces && i === pas - 1 ? '-dernier' : ''}` })
        })
        // Sommets de la section tracés (orange) avec leur nom.
        const montres: V[] = []
        etapes.slice(0, pas).forEach((et) => {
          for (const p of [et.a, et.b]) if (!montres.some((q) => norme(soustraire3D(p, q)) < 1e-7)) montres.push(p)
        })
        if (!parFaces && section.faceEntiere !== undefined) montres.push(...section.points)
        const centreS = multiplierScalaire3D(Object.values(s.sommets).reduce((a, b) => additionner3D(a, b), { x: 0, y: 0, z: 0 }), 1 / Object.keys(s.sommets).length)
        for (const p of montres) {
          const n = nomPoint(noms, p)
          const estSommet = n && s.sommets[n]
          prims.push({ k: 'pt', p: ecran(p), couleur: COULEURS_ESPACE.section, r: 7, role: 'point-section', ...(n ? { nom: n } : {}) })
          if (n && !estSommet && !e.objets.some((o) => o.sorte === 'point' && o.nom === n)) prims.push(etiquette(ecran, p, centreS, n, COULEURS_ESPACE.section, 'nom-section'))
        }
      }
    }
    for (const a of aretes.filter((x) => x.vue)) prims.push({ k: 'seg', a: ecran(s.sommets[a.a]), b: ecran(s.sommets[a.b]), stroke: '#33434f', ep: 3, role: `arete-${a.a}${a.b}` })
    const centreS = multiplierScalaire3D(Object.values(s.sommets).reduce((a, b) => additionner3D(a, b), { x: 0, y: 0, z: 0 }), 1 / Object.keys(s.sommets).length)
    for (const [n, p] of Object.entries(s.sommets)) prims.push(etiquette(ecran, p, centreS, n, '#182430', `sommet-${n}`))
  }

  // Solide courbe : bords cachés, surface ombrée translucide, section exacte (bord caché en pointillé), contours vus.
  if (sc && !lot3.patron) {
    const d = dessinerCourbe(sc, ecran, obs)
    prims.push(...d.dessous)
    const pl = e.section ? (regle ? plSec : planSection(e, r)) : null
    const sd = pl ? sectionDeCourbe(sc, pl) : null
    if (sd) ({ nature, natureDetail, messageSection, conique } = sd)
    if (sc.genre === 'coneDouble') {
      prims.push(...d.surface)
      if (sd?.conique) prims.push(...dessinerConique(sc, sd.conique, ecran, obs, COULEURS_ESPACE.section))
      prims.push(...d.dessus)
    } else {
      const ds = sd?.sec ? dessinerSectionCourbe(sc, sd.sec, ecran, obs, COULEURS_ESPACE.section) : null
      if (ds) prims.push(...ds.dessous)
      prims.push(...d.surface)
      if (ds) prims.push(...ds.dessus)
      prims.push(...d.dessus)
    }
    const nommes = pointsNommesCourbe(sc)
    const centreC = sc.genre === 'cylindre' || sc.genre === 'cone' ? additionner3D(sc.c, { x: 0, y: 0, z: sc.h / 2 }) : sc.genre === 'coneDouble' ? additionner3D(sc.c, { x: 0, y: -rayonConeDouble(sc), z: 0 }) : additionner3D(sc.c, { x: 0, y: -1, z: 1 })
    for (const [n, p] of Object.entries(nommes)) {
      prims.push({ k: 'pt', p: ecran(p), couleur: '#182430', r: 4.5, role: `centre-${n}` })
      prims.push(etiquette(ecran, p, centreC, n, '#182430', `sommet-${n}`))
    }
  }

  // Droites (coupées à la boîte), vecteurs.
  // Droites d'abord, vecteurs par-dessus (u se voit sur d, comme la maquette).
  for (const o of [...e.objets.filter((x) => x.sorte === 'droite'), ...e.objets.filter((x) => x.sorte !== 'droite')]) {
    if (o.cache) continue
    if (o.sorte === 'droite') {
      const d = r.droites.get(o.id)
      const seg = d && droiteDansBoite(d, lo - 0.5, hi + 0.5)
      if (!seg) continue
      coupe(seg[0], seg[1], o.couleur, 3.5, `droite-${o.id}`)
      // Nom au bout de la droite, un peu au-delà (jamais sur une graduation).
      const [ex, ey] = ecran(seg[1])
      const [sx, sy] = ecran(seg[0])
      const lg = Math.hypot(ex - sx, ey - sy) || 1
      prims.push({ k: 'txt', p: [ex + ((ex - sx) / lg) * 26 + ((ey - sy) / lg) * 16, ey + ((ey - sy) / lg) * 26 - ((ex - sx) / lg) * 16 + 10], texte: 'par' in o.def ? `(${o.def.par.join('')})` : o.nom, couleur: o.couleur, taille: 30, italique: true, ancre: 'middle', role: `nom-droite-${o.id}` })
    } else if (o.sorte === 'vecteur') {
      const u = r.vecteurs.get(o.nom)
      if (!u) continue
      // Origine : le point de la droite qui l'utilise (« d : A + k·u »), sinon l'origine du vecteur AB, sinon O.
      const util = e.objets.find((x) => x.sorte === 'droite' && 'dir' in x.def && x.def.dir === o.nom)
      const dep = 'de' in o.def ? r.points.get(o.def.de)! : util && util.sorte === 'droite' && 'point' in util.def ? (typeof util.def.point === 'string' ? r.points.get(util.def.point) : v3(util.def.point)) ?? v3([0, 0, 0]) : v3([0, 0, 0])
      const fin = additionner3D(dep, u)
      coupe(dep, fin, o.couleur, 4, `vecteur-${o.id}`, true)
      const [ax, ay] = ecran(dep)
      const [bx, by] = ecran(fin)
      const lg = Math.hypot(bx - ax, by - ay) || 1
      prims.push({ k: 'txt', p: [(ax + bx) / 2 + ((by - ay) / lg) * 22, (ay + by) / 2 - ((bx - ax) / lg) * 22 + 8], texte: `→${'de' in o.def ? o.nom : o.nom}`, couleur: o.couleur, taille: 26, italique: true, ancre: 'middle', role: `nom-vecteur-${o.id}` })
    }
  }

  // Intersections surlignées (cartes montrées).
  const masquees = new Set(e.masquees ?? [])
  for (const c of cartesPositions(e, r)) {
    if (masquees.has(c.cle)) continue
    if (c.position.sorte === 'secants-droite') {
      const seg = droiteDansBoite(c.position.droite, lo, hi)
      if (seg) {
        const [a, b] = [ecran(seg[0]), ecran(seg[1])]
        prims.push({ k: 'seg', a, b, stroke: COULEURS_ESPACE.intersection, ep: 7, role: 'intersection-droite' })
        // Étiquette le long de la droite surlignée : le nom d'une droite posée confondue avec elle, sinon « droite d'intersection ».
        const inter = c.position.droite
        const meme = e.objets.find((o) => o.sorte === 'droite' && !o.cache && r.droites.has(o.id) && positionDroites(r.droites.get(o.id)!, inter).sorte === 'confondus')
        const nom = meme && meme.sorte === 'droite' ? ('par' in meme.def ? `(${meme.def.par.join('')})` : meme.nom) : null
        prims.push(
          nom
            ? { k: 'txt', p: a, texte: nom, couleur: COULEURS_ESPACE.intersection, taille: 28, italique: true, ancre: 'middle', role: 'nom-intersection', long: [a, b] }
            : { k: 'txt', p: a, texte: 'droite d’intersection', couleur: COULEURS_ESPACE.intersection, taille: 22, ancre: 'middle', role: 'nom-intersection', long: [a, b], sans: true },
        )
      }
    } else if (c.position.sorte === 'secants-point') prims.push({ k: 'pt', p: ecran(c.position.point), couleur: COULEURS_ESPACE.intersection, r: 7, anneau: true, role: 'intersection-point' })
  }

  // Surfaces : plans et courbes de coupe, lignes de niveau, plans tangents, points posés sur elles.
  if (rendu) prims.push(...rendu.dessus)

  // Lot 3 : construction de l'ombre (pieds, rayons, traces, ombres des sommets), piquet ; deux droites.
  if (lot3.ombre) prims.push(...dessinerConstructionOmbre(lot3, ecran, s, sc, obs))
  if (lot3.deux) prims.push(...dessinerDeuxDroites(lot3, ecran, coupe, L))

  // Points posés (pointillés de lecture des coordonnées).
  const centreS = s ? multiplierScalaire3D(Object.values(s.sommets).reduce((a, b) => additionner3D(a, b), { x: 0, y: 0, z: 0 }), 1 / Object.keys(s.sommets).length) : null
  for (const o of e.objets) {
    if (o.sorte !== 'point' || o.cache) continue
    const p = r.points.get(o.nom)
    if (!p) continue
    if (e.lecture && e.axes && 'c' in o.def) {
      const sol = { x: p.x, y: p.y, z: 0 }
      const tir = (a: V, b: V) => {
        if (norme(soustraire3D(a, b)) > 1e-9) prims.push({ k: 'seg', a: ecran(a), b: ecran(b), stroke: '#7a8791', ep: 1.5, cache: true, role: 'lecture' })
      }
      tir(p, sol)
      tir(sol, { x: p.x, y: 0, z: 0 })
      tir(sol, { x: 0, y: p.y, z: 0 })
    }
    const cache = (s ? pointCache(s, p, obs) : false) || (sc ? cacheParCourbe(sc, p, obs) : false) || (rendu ? rendu.cache(p) : false)
    const surSolide = r.surArete.has(o.nom) || ('milieu' in o.def && s && s.sommets[o.def.milieu[0]] && s.sommets[o.def.milieu[1]])
    const couleur = surSolide ? COULEURS_ESPACE.section : o.couleur
    prims.push({ k: 'pt', p: ecran(p), couleur, r: 7, cache, role: `point-${o.nom}`, nom: o.nom })
    prims.push(centreS && surSolide ? etiquette(ecran, p, centreS, o.nom, couleur, `nom-${o.nom}`) : { k: 'txt', p: [ecran(p)[0] - 22, ecran(p)[1] - 16], texte: o.nom, couleur, taille: 30, italique: true, ancre: 'middle', role: `nom-${o.nom}`, de: ecran(p) })
  }
  // Vues de face, de dessus, de côté : deux sommets l'un derrière l'autre ont la même place — un seul nom « E, H » (ou
  // aucun nom dans les petites vues des « quatre », comme la maquette).
  let finales = prims
  if (options.etiquettes === false) finales = prims.filter((p) => !(p.k === 'txt' && ((p.italique && !p.role.startsWith('nom-axe')) || p.long)))
  else if (mode === 'face' || mode === 'dessus' || mode === 'cote') {
    const vus: Extract<Primitive, { k: 'txt' }>[] = []
    finales = []
    for (const p of prims) {
      if (p.k !== 'txt' || !p.italique || p.role.startsWith('nom-axe') || p.long) {
        finales.push(p)
        continue
      }
      const meme = vus.find((q) => Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1]) < 14)
      if (meme) {
        if (!meme.texte.split(', ').includes(p.texte)) meme.texte = `${meme.texte}, ${p.texte}`
        continue
      }
      const copie = { ...p }
      vus.push(copie)
      finales.push(copie)
    }
  }
  return { prims: options.etiquettes === false ? finales : placerEtiquettes(finales, cadre), ecran, section, etapes, noms, nature, surfaces: preps, echelleZ: sz, ...(sc ? { natureDetail, messageSection, conique } : {}), ...(lot3.infos.length ? { infos: lot3.infos } : {}) }
}

// ---------- lot 3 (11/12/2026) : ombre au soleil, trois plans, deux droites, patron ----------

interface Lot3 {
  ombre: OmbreCalculee | null
  soleil: SoleilEspace | null
  systeme: { lectures: LectureEquation[]; resolution: ResolutionSysteme | null } | null
  bSys: number
  deux: { lectures: LectureDroite[]; position: PositionDeuxDroites | null; perpendiculaire: boolean } | null
  patron: PatronEspace | null
  tPatron: number
  cadre: V[]
  infos: InfoScene[]
}
const COULEUR_OMBRE = { fond: '#3b4a56', contour: '#2f9e44', rayon: '#e8a317', aide: '#d6336c', piquet: '#7a3c11', sol: '#eef2e6' }
const COULEURS_DEUX = ['#1d52a8', '#d9822b']
const COULEUR_PERPENDICULAIRE = '#b23a3a'

/** Données du lot 3 d'une page (rien sans les champs facultatifs : `cadre` et `infos` vides). */
function preparerLot3(e: Espace, r: Resolu, s: Solide3D | null, sc: SolideCourbe | null, maintenant: number): Lot3 {
  const cadre: V[] = []
  const infos: InfoScene[] = []
  const sorte = solideValide(e.solide) ? e.solide.sorte : null
  const patron = patronValide(e.patron) && sorte && SORTES_PATRON.includes(sorte) && (s || sc) ? e.patron : null
  const tPatron = patron ? Math.max(0, Math.min(100, valeursCourbe(patron, maintenant)?.t ?? 0)) / 100 : 0
  if (patron) cadre.push(...pointsCadrePatron(s, sorte!, sc))
  // Ombre au soleil (pas avec le patron : le solide est déplié).
  const soleil = soleilValide(e.soleil) && !patron ? e.soleil : null
  let ombre: OmbreCalculee | null = null
  if (soleil && (s || sc || soleil.piquet)) {
    const nomPiquet = nomLibre([...r.points.keys()], ['P', 'Q', 'R', 'T'])
    const nommes = sc ? pointsNommesCourbe(sc) : {}
    const calc = (a: number, t: number) => calculerOmbre(a, t, s, sorte, sc, nommes, soleil.piquet, nomPiquet)
    const v = valeursCourbe(soleil, maintenant) ?? {}
    const [alpha, theta] = [v['α'] ?? 40, v['θ'] ?? 240]
    ombre = calc(alpha, theta)
    const cadreDe = (o: OmbreCalculee) => [...o.contour, ...o.sommets.map((x) => x.ombre), ...(o.piquet ? [o.piquet.sommet, o.piquet.pied, o.piquet.ombre] : [])]
    cadre.push(...cadreDe(ombre))
    // Animation : la figure se cadre sur toute la course du curseur animé (rien ne saute).
    const an = soleil.animation?.nom
    if (an && soleil.params[an]) {
      const p = soleil.params[an]
      for (let i = 0; i <= 8; i++) {
        const w = p.min + ((p.max - p.min) * i) / 8
        cadre.push(...cadreDe(an === 'α' ? calc(w, theta) : calc(alpha, w)))
      }
    }
    const lignes = [`ombre au soleil : hauteur α = ${texteCourt(alpha, 1)}°, direction θ = ${texteCourt(theta, 1)}°`]
    if (ombre.piquet) lignes.push(`ombre de [${ombre.piquet.nomPied}${ombre.piquet.nom}] : ${texteCourt(soleil.piquet!.h)} / tan ${texteCourt(alpha, 1)}° ≈ ${texteCourt(longueurOmbre(soleil.piquet!.h, alpha))}`)
    infos.push({ role: 'info-ombre', couleur: COULEUR_OMBRE.contour, lignes })
  }
  // Trois plans.
  const systeme = systemeValide(e.systeme) && !e.systeme.cache ? lireSysteme(e.systeme) : null
  const bSys = systeme && systeme.lectures.some((l) => l?.ok) ? boiteSysteme(systeme.resolution) : 0
  if (systeme?.resolution) infos.push({ role: 'info-systeme', couleur: COULEURS_ESPACE.intersection, lignes: [`trois plans : ${systeme.resolution.titre}`, systeme.resolution.detail] })
  // Deux droites.
  const deux = deuxDroitesValide(e.deuxDroites) && !e.deuxDroites.cache ? { ...lireDeuxDroites(e.deuxDroites, r), perpendiculaire: e.deuxDroites.perpendiculaire !== false } : null
  if (deux) {
    for (const l of deux.lectures) if (l?.ok) cadre.push(...l.droite.points.map((x) => x.p))
    if (deux.position?.sorte === 'gauches' && deux.perpendiculaire) cadre.push(deux.position.H, deux.position.K)
    if (deux.position) {
      const m = motsDeuxDroites(deux.position)
      infos.push({ role: 'info-deux-droites', couleur: COULEUR_PERPENDICULAIRE, lignes: [`d₁ et d₂ : ${m.mot}`, ...(deux.position.sorte === 'gauches' && !deux.perpendiculaire ? [] : [m.detail])] })
    }
  }
  return { ombre, soleil, systeme, bSys, deux, patron, tPatron, cadre, infos }
}

/** Sol clair sous l'ombre (rectangle autour de la base, des ombres et du piquet). */
function dessinerSol(o: OmbreCalculee, ecran: (p: V) => P2): Primitive[] {
  const pts = [...o.contour, ...o.sommets.flatMap((x) => [x.pied, x.ombre]), ...(o.piquet ? [o.piquet.pied, o.piquet.ombre] : [])]
  if (!pts.length) return []
  const [x0, x1] = [Math.min(...pts.map((p) => p.x)) - 1, Math.max(...pts.map((p) => p.x)) + 1]
  const [y0, y1] = [Math.min(...pts.map((p) => p.y)) - 1, Math.max(...pts.map((p) => p.y)) + 1]
  const coins = [v3([x0, y0, 0]), v3([x1, y0, 0]), v3([x1, y1, 0]), v3([x0, y1, 0])]
  return [{ k: 'poly', pts: coins.map(ecran), fill: COULEUR_OMBRE.sol, opacite: 1, stroke: '#cfd8c4', ep: 1, role: 'sol-ombre' }]
}

/** Ombre portée au sol : contour (enveloppe de la base et des ombres des sommets), ombre du piquet. */
function dessinerOmbre(l: Lot3, ecran: (p: V) => P2): Primitive[] {
  const o = l.ombre!
  const res: Primitive[] = []
  if (o.contour.length >= 3) res.push({ k: 'poly', pts: o.contour.map(ecran), fill: COULEUR_OMBRE.fond, opacite: 0.32, stroke: COULEUR_OMBRE.contour, ep: 3, role: 'ombre' })
  if (o.piquet) res.push({ k: 'seg', a: ecran(o.piquet.pied), b: ecran(o.piquet.ombre), stroke: '#55616b', ep: 8, role: 'ombre-piquet' })
  return res
}

/** Piquet et construction du corrigé de gen41 : pied X₀, rayon d ∥ rayons par le sommet, trace au sol d′ ∥ ombres par le pied,
 * X′ = d ∩ d′ (pyramide : pied O, centre de la base, et ses diagonales). */
function dessinerConstructionOmbre(l: Lot3, ecran: (p: V) => P2, s: Solide3D | null, sc: SolideCourbe | null, obs: V): Primitive[] {
  const o = l.ombre!
  const res: Primitive[] = []
  const tous = [...o.sommets, ...(o.piquet ? [o.piquet] : [])]
  const centreO = tous.length ? multiplierScalaire3D(tous.reduce((a, x) => additionner3D(a, x.ombre), { x: 0, y: 0, z: 0 }), 1 / tous.length) : v3([0, 0, 0])
  if (o.piquet) {
    const pq = o.piquet
    res.push({ k: 'seg', a: ecran(pq.pied), b: ecran(pq.sommet), stroke: COULEUR_OMBRE.piquet, ep: 5, role: 'piquet' })
    res.push({ k: 'pt', p: ecran(pq.sommet), couleur: COULEUR_OMBRE.piquet, r: 5, role: 'point-piquet', nom: pq.nom })
    res.push(etiquette(ecran, pq.sommet, additionner3D(pq.pied, v3([0, 0, -1])), pq.nom, COULEUR_OMBRE.piquet, `nom-piquet`))
  }
  if (!l.soleil?.construction) return res
  for (const [a, b] of o.diagonales) res.push({ k: 'seg', a: ecran(a), b: ecran(b), stroke: COULEUR_OMBRE.aide, ep: 1.8, tirets: '5 6', role: 'diagonale' })
  const montres = new Set<string>()
  for (const x of tous) {
    const lg = norme(soustraire3D(x.ombre, x.sommet))
    const depart = additionner3D(x.sommet, multiplierScalaire3D(o.d, -Math.min(1.2, lg * 0.25)))
    res.push({ k: 'seg', a: ecran(depart), b: ecran(x.ombre), stroke: COULEUR_OMBRE.rayon, ep: 2.5, fleche: true, role: 'rayon' })
    res.push({ k: 'seg', a: ecran(x.pied), b: ecran(x.ombre), stroke: COULEUR_OMBRE.aide, ep: 2, tirets: '7 6', role: 'trace-sol' })
  }
  for (const x of tous) {
    res.push({ k: 'pt', p: ecran(x.pied), couleur: COULEUR_OMBRE.aide, r: 4.5, role: 'pied', nom: x.nomPied })
    if (!montres.has(x.nomPied) && (x === o.piquet || !(s?.sommets[x.nomPied] || (sc && pointsNommesCourbe(sc)[x.nomPied])))) {
      montres.add(x.nomPied)
      res.push(etiquette(ecran, x.pied, centreO, x.nomPied, COULEUR_OMBRE.aide, `nom-pied-${x.nomPied}`))
    }
    res.push({ k: 'pt', p: ecran(x.ombre), couleur: COULEUR_OMBRE.contour, r: 5.5, role: 'ombre-sommet', nom: `${x.nom}′` })
    res.push(etiquette(ecran, x.ombre, x.pied, `${x.nom}′`, COULEUR_OMBRE.contour, `nom-ombre-${x.nom}`))
  }
  void obs
  return res
}

/** Trois plans : boîte, plans translucides (chacun sa couleur), intersection surlignée (point, droite, plan). */
function dessinerSysteme(l: Lot3, ecran: (p: V) => P2, obs: V): Primitive[] {
  const b = l.bSys
  const res: Primitive[] = []
  const bt = boite(-b, b)
  for (const a of aretesSolide(bt)) res.push({ k: 'seg', a: ecran(bt.sommets[a.a]), b: ecran(bt.sommets[a.b]), stroke: '#b8c4cc', ep: 1.2, role: 'boite-systeme' })
  const plans = l.systeme!.lectures
    .map((x, i) => (x?.ok ? { i, pl: { n: { x: x.eq[0], y: x.eq[1], z: x.eq[2] }, k: x.eq[3] } as Plan } : null))
    .filter((x): x is { i: number; pl: Plan } => !!x)
    .map((x) => ({ ...x, sec: sectionSolide(bt, x.pl) }))
    .filter((x) => x.sec.sorte === 'polygone')
  const prof = (pts: V[]) => produitScalaire3D(multiplierScalaire3D(pts.reduce((a, c) => additionner3D(a, c), { x: 0, y: 0, z: 0 }), 1 / pts.length), obs)
  for (const { i, sec } of plans.sort((a, c) => prof(a.sec.points) - prof(c.sec.points))) {
    const pts = sec.points.map(ecran)
    res.push({ k: 'poly', pts, fill: COULEURS_PLANS[i], opacite: 0.22, stroke: COULEURS_PLANS[i], ep: 2, role: `plan-systeme-${i + 1}` })
    const droit = pts.reduce((a, c) => (c[0] > a[0] ? c : a))
    res.push({ k: 'txt', p: [droit[0] - 34 - i * 6, droit[1] + 34 + i * 10], texte: `π${i + 1}`, couleur: COULEURS_PLANS[i], taille: 32, italique: true, ancre: 'middle', role: `nom-plan-systeme-${i + 1}` })
  }
  const nat = l.systeme!.resolution?.nature
  if (nat?.sorte === 'point') {
    res.push({ k: 'pt', p: ecran(nat.point), couleur: COULEURS_ESPACE.intersection, r: 7, anneau: true, role: 'intersection-systeme' })
    res.push({ k: 'txt', p: [ecran(nat.point)[0] + 22, ecran(nat.point)[1] - 16], texte: 'I', couleur: COULEURS_ESPACE.intersection, taille: 30, italique: true, ancre: 'middle', role: 'nom-intersection-systeme', de: ecran(nat.point) })
  } else if (nat?.sorte === 'droite') {
    const seg = droiteDansBoite({ p: nat.p, d: nat.d }, -b, b)
    if (seg) {
      const [a, c] = [ecran(seg[0]), ecran(seg[1])]
      res.push({ k: 'seg', a, b: c, stroke: COULEURS_ESPACE.intersection, ep: 7, role: 'intersection-systeme' })
      res.push({ k: 'txt', p: a, texte: 'droite commune', couleur: COULEURS_ESPACE.intersection, taille: 22, ancre: 'middle', role: 'nom-intersection-systeme', long: [a, c], sans: true })
    }
  } else if (nat?.sorte === 'plan' && plans.length) res.push({ k: 'poly', pts: plans[0].sec.points.map(ecran), fill: COULEURS_ESPACE.intersection, opacite: 0.08, stroke: COULEURS_ESPACE.intersection, ep: 6, role: 'intersection-systeme' })
  return res
}

/** Deux droites : coupées à une boîte qui contient leurs points, points tapés, vecteurs ; intersection, perpendiculaire commune
 * (angles droits marqués, pieds H et K, distance). */
function dessinerDeuxDroites(l: Lot3, ecran: (p: V) => P2, coupe: (a: V, b: V, stroke: string, ep: number, role: string, fleche?: boolean) => void, L: number): Primitive[] {
  const dd = l.deux!
  const res: Primitive[] = []
  const pts = dd.lectures.flatMap((x) => (x?.ok ? x.droite.points.map((y) => y.p) : []))
  if (dd.position?.sorte === 'gauches') pts.push(dd.position.H, dd.position.K)
  const lo = Math.min(-1, ...pts.flatMap((p) => [p.x, p.y, p.z])) - 1
  const hi = Math.max(L + 0.5, ...pts.flatMap((p) => [p.x, p.y, p.z])) + 1
  dd.lectures.forEach((x, i) => {
    if (!x?.ok) return
    const d = x.droite
    const couleur = COULEURS_DEUX[i]
    const seg = droiteDansBoite({ p: d.p, d: d.u }, lo, hi)
    if (seg) {
      coupe(seg[0], seg[1], couleur, 3.5, `deux-droite-${i + 1}`)
      const [ex, ey] = ecran(seg[1])
      const [sx, sy] = ecran(seg[0])
      const lg = Math.hypot(ex - sx, ey - sy) || 1
      res.push({ k: 'txt', p: [ex + ((ex - sx) / lg) * 26 + ((ey - sy) / lg) * 16, ey + ((ey - sy) / lg) * 26 - ((ex - sx) / lg) * 16 + 10], texte: `d_${i + 1}`, couleur, taille: 30, italique: true, ancre: 'middle', role: `nom-deux-droite-${i + 1}` })
    }
    if (d.points.length === 1) coupe(d.p, additionner3D(d.p, d.u), couleur, 4, `deux-vecteur-${i + 1}`, true)
    for (const pt of d.points) {
      if (pt.connu) continue
      res.push({ k: 'pt', p: ecran(pt.p), couleur, r: 6, role: `deux-point-${i + 1}`, ...(pt.nom ? { nom: pt.nom } : {}) })
      if (pt.nom) res.push({ k: 'txt', p: [ecran(pt.p)[0] - 22, ecran(pt.p)[1] - 16], texte: pt.nom, couleur, taille: 30, italique: true, ancre: 'middle', role: `nom-deux-point-${pt.nom}`, de: ecran(pt.p) })
    }
  })
  const pos = dd.position
  if (pos?.sorte === 'secantes') {
    res.push({ k: 'pt', p: ecran(pos.point), couleur: COULEURS_ESPACE.intersection, r: 7, anneau: true, role: 'intersection-deux' })
    res.push({ k: 'txt', p: [ecran(pos.point)[0] + 22, ecran(pos.point)[1] - 16], texte: 'I', couleur: COULEURS_ESPACE.intersection, taille: 30, italique: true, ancre: 'middle', role: 'nom-intersection-deux', de: ecran(pos.point) })
  } else if (pos?.sorte === 'gauches' && dd.perpendiculaire) {
    const { H, K } = pos
    const u1 = dd.lectures[0]!.ok ? (dd.lectures[0] as { ok: true; droite: DroiteLue }).droite.u : v3([1, 0, 0])
    const u2 = dd.lectures[1]!.ok ? (dd.lectures[1] as { ok: true; droite: DroiteLue }).droite.u : v3([1, 0, 0])
    res.push({ k: 'seg', a: ecran(H), b: ecran(K), stroke: COULEUR_PERPENDICULAIRE, ep: 4, role: 'perpendiculaire-commune' })
    const hk = norme(soustraire3D(K, H))
    const eps = Math.min(0.4, hk * 0.25)
    const w = multiplierScalaire3D(soustraire3D(K, H), 1 / (hk || 1))
    for (const [P, u, sens] of [[H, u1, 1], [K, u2, -1]] as [V, V, number][]) {
      const uu = multiplierScalaire3D(u, eps / (norme(u) || 1))
      const ww = multiplierScalaire3D(w, eps * sens)
      const a = additionner3D(P, uu)
      const c = additionner3D(a, ww)
      const d = additionner3D(P, ww)
      res.push({ k: 'seg', a: ecran(a), b: ecran(c), stroke: COULEUR_PERPENDICULAIRE, ep: 2, role: 'angle-droit' }, { k: 'seg', a: ecran(c), b: ecran(d), stroke: COULEUR_PERPENDICULAIRE, ep: 2, role: 'angle-droit' })
    }
    for (const [P, nom] of [[H, 'H'], [K, 'K']] as [V, string][]) {
      res.push({ k: 'pt', p: ecran(P), couleur: COULEUR_PERPENDICULAIRE, r: 6, role: `pied-${nom}`, nom })
      res.push({ k: 'txt', p: [ecran(P)[0] - 22, ecran(P)[1] - 16], texte: nom, couleur: COULEUR_PERPENDICULAIRE, taille: 30, italique: true, ancre: 'middle', role: `nom-pied-${nom}`, de: ecran(P) })
    }
    // La distance HK est écrite dans la boîte d'information (et le panneau) : la figure reste lisible.
  }
  return res
}

/** Patron (dépliage à t ∈ [0 ; 1]) : polyèdre (faces ombrées, un nom par place de sommet) ou cylindre / cône. */
function dessinerPatron(t: number, sorte: SorteSolide, s: Solide3D | null, sc: SolideCourbe | null, ecran: (p: V) => P2, obs: V): Primitive[] {
  if (s) {
    const faces = deplierPolyedre(s, sorte, t)
    const { prims, etiquettes } = dessinerPatronPolyedre(faces, ecran, obs)
    const c = multiplierScalaire3D(etiquettes.reduce((a, x) => additionner3D(a, x.p), { x: 0, y: 0, z: 0 }), 1 / Math.max(1, etiquettes.length))
    return [...prims, ...etiquettes.map((x) => etiquette(ecran, x.p, c, x.nom, '#182430', `patron-sommet-${x.nom}`))]
  }
  if (sc && (sc.genre === 'cylindre' || sc.genre === 'cone')) return dessinerPatronCourbe(deplierCourbe(sc, t), ecran, obs)
  return []
}

/** Notes de l'export (PowerPoint, texte du PDF) pour les outils du lot 3 : ombre, trois plans, deux droites, patron. */
export function notesLot3(e: Espace, maintenant = Date.now()): string[] {
  const r = resoudre(e)
  const s = r.solide
  const sc = r.courbe ?? null
  const l3 = preparerLot3(e, r, s, sc, maintenant)
  const l: string[] = []
  if (l3.ombre && l3.soleil) {
    const v = valeursCourbe(l3.soleil, maintenant) ?? {}
    l.push(`Ombre au soleil : hauteur du soleil α = ${texteCourt(v['α'] ?? 0, 1)}°, direction θ = ${texteCourt(v['θ'] ?? 0, 1)}°${l3.soleil.construction ? ' (construction : pied, rayon parallèle aux rayons, trace au sol parallèle aux ombres)' : ''}`)
    const o = l3.ombre
    if (s && o.contour.length >= 3) {
      const nomDe = (p: V) => Object.entries(s.sommets).find(([, q]) => Math.abs(q.z) < 1e-9 && Math.hypot(q.x - p.x, q.y - p.y) < 1e-6)?.[0] ?? o.sommets.find((x) => Math.hypot(x.ombre.x - p.x, x.ombre.y - p.y) < 1e-6)?.nom.concat('′') ?? '?'
      l.push(`Ombre du solide : polygone ${o.contour.map(nomDe).join('')}`)
    }
    if (o.piquet && l3.soleil.piquet) l.push(`Piquet [${o.piquet.nomPied}${o.piquet.nom}] de hauteur ${texteCourt(l3.soleil.piquet.h)} : ombre de longueur ${texteCourt(l3.soleil.piquet.h)} / tan ${texteCourt(v['α'] ?? 0, 1)}° ≈ ${texteCourt(longueurOmbre(l3.soleil.piquet.h, v['α'] ?? 45))}`)
  }
  if (l3.systeme && systemeValide(e.systeme)) {
    const eqs = e.systeme.saisies.map((t, i) => `π${i + 1} : ${t.trim() || '…'}`).join(' ; ')
    l.push(`Trois plans : ${eqs}${l3.systeme.resolution ? ` → ${l3.systeme.resolution.titre} : ${l3.systeme.resolution.detail}` : ''}`)
  }
  if (l3.deux && deuxDroitesValide(e.deuxDroites)) {
    const def = e.deuxDroites.d.map((d, i) => `d${i + 1} ${d.mode === 'points' ? `par ${d.a || '…'} et ${d.b || '…'}` : `par ${d.a || '…'}, vecteur ${d.b || '…'}`}`).join(', ')
    const m = l3.deux.position ? motsDeuxDroites(l3.deux.position) : null
    l.push(`Deux droites : ${def}${m ? ` : ${m.mot}${l3.deux.position!.sorte !== 'confondues' && (l3.deux.position!.sorte !== 'gauches' || l3.deux.perpendiculaire) ? ` (${m.detail}${l3.deux.position!.sorte === 'gauches' ? ', perpendiculaire commune [HK]' : ''})` : ''}` : ''}`)
  }
  if (l3.patron && solideValide(e.solide)) l.push(`Patron : ${NOMS_SOLIDES[e.solide.sorte].toLowerCase()} déplié à ${texteCourt(l3.tPatron * 100, 0)} %`)
  return l
}

// ---------- placement des étiquettes (points, droite d'intersection) ----------

type Boite = [number, number, number, number]
type Txt = Extract<Primitive, { k: 'txt' }>
/** Largeur estimée d'un texte (px) : lettres de math italiques ou texte courant. */
export function largeurTexte(t: string, taille: number, sans = false): number {
  let w = 0
  for (const ch of t) w += ' ,′’\''.includes(ch) ? 0.32 : /[A-Z]/.test(ch) ? 0.72 : /\d/.test(ch) ? 0.45 : sans ? 0.57 : 0.56
  return w * taille
}
/** Boîte (x0, y0, x1, y1) d'un texte droit dont la ligne de base passe par `p`. */
export function boiteTexte(t: Pick<Txt, 'p' | 'texte' | 'taille' | 'ancre' | 'sans' | 'italique'>, p: P2 = t.p): Boite {
  const w = !t.italique && !t.sans ? t.texte.length * 0.62 * t.taille : largeurTexte(t.texte, t.taille, t.sans)
  const x0 = t.ancre === 'middle' ? p[0] - w / 2 : t.ancre === 'end' ? p[0] - w : p[0]
  return [x0, p[1] - (t.italique || t.sans ? 0.8 : 0.98) * t.taille, x0 + w, p[1] + (t.italique || t.sans ? 0.2 : 0.28) * t.taille]
}
const seCoupent = (a: Boite, b: Boite) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
const gonfler = (b: Boite, m: number): Boite => [b[0] - m, b[1] - m, b[2] + m, b[3] + m]
/** Le segment [a, b] traverse-t-il la boîte (Liang–Barsky) ? */
export function segmentCoupeBoite(a: P2, b: P2, [x0, y0, x1, y1]: Boite): boolean {
  let t0 = 0
  let t1 = 1
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const bords: [number, number][] = [
    [-dx, a[0] - x0],
    [dx, x1 - a[0]],
    [-dy, a[1] - y0],
    [dy, y1 - a[1]],
  ]
  for (const [p, q] of bords) {
    if (Math.abs(p) < 1e-12) {
      if (q < 0) return false
      continue
    }
    const t = q / p
    if (p < 0) t0 = Math.max(t0, t)
    else t1 = Math.min(t1, t)
    if (t0 > t1) return false
  }
  return true
}

/**
 * Étiquettes des points (sommets, points posés, sommets de la section) et des droites d'intersection de deux plans : pour
 * chacune, plusieurs places essayées autour du point (ou le long de la droite surlignée), la plus libre gardée — ni sur un
 * segment (arête, droite, vecteur, axe), ni sur un point, ni sur une autre étiquette, ni hors du cadre. La place de départ
 * est gardée quand elle est libre (rien ne bouge sans raison).
 */
export function placerEtiquettes(prims: Primitive[], cadre: Cadre): Primitive[] {
  const segs: { a: P2; b: P2; m: number; poids: number }[] = []
  const boites: Boite[] = []
  for (const p of prims) {
    if (p.k === 'seg') segs.push({ a: p.a, b: p.b, m: p.ep / 2 + 3, poids: p.role === 'sol' || p.role.startsWith('filet-') ? 1 : p.role === 'lecture' || p.role === 'appui' ? 25 : 100 })
    else if (p.k === 'poly' && p.ep) p.pts.forEach((q, i) => segs.push({ a: q, b: p.pts[(i + 1) % p.pts.length], m: 2, poids: 15 }))
    // Bords des solides courbes (11/12/2026 ; rôles « arete-… » seulement : les courbes de coupe des surfaces ne comptent pas, comme avant).
    else if (p.k === 'ligne' && p.role.startsWith('arete-')) for (let i = 0; i + 1 < p.pts.length; i++) segs.push({ a: p.pts[i], b: p.pts[i + 1], m: p.ep / 2 + 3, poids: 100 })
    else if (p.k === 'pt') boites.push(gonfler([p.p[0], p.p[1], p.p[0], p.p[1]], p.r + (p.anneau ? 8 : 0) + 2))
    else if (p.k === 'txt' && !p.de && !p.long) boites.push(boiteTexte(p))
  }
  const cout = (morceaux: Boite[], propre = -1, poidsTexte = 100) => {
    // Chaque obstacle compte une fois par étiquette (même touché par plusieurs morceaux d'un texte tourné).
    let c = 0
    for (let i = 0; i < segs.length; i++) if (i !== propre && morceaux.some((bt) => segmentCoupeBoite(segs[i].a, segs[i].b, gonfler(bt, segs[i].m)))) c += segs[i].poids
    for (const o of boites) if (morceaux.some((bt) => seCoupent(bt, gonfler(o, 3)))) c += poidsTexte
    if (morceaux.some((bt) => bt[0] < cadre.x - 10 || bt[2] > cadre.x + cadre.w + 10 || bt[1] < cadre.y - 10 || bt[3] > cadre.y + cadre.h + 10)) c += 60
    return c
  }
  const sortie = prims.slice()
  const indices = (f: (t: Txt) => unknown) => [...prims.keys()].filter((i) => prims[i].k === 'txt' && f(prims[i] as Txt))
  // Points d'abord (petites étiquettes), droites d'intersection ensuite (elles évitent les noms déjà posés).
  for (const i of [...indices((t) => t.de), ...indices((t) => t.long)]) {
    const t = prims[i] as Txt
    if (t.de) {
      const pt = t.de
      const b0 = boiteTexte(t)
      const w = b0[2] - b0[0]
      const h = b0[3] - b0[1]
      const [cx0, cy0] = [(b0[0] + b0[2]) / 2, (b0[1] + b0[3]) / 2]
      const pref = Math.atan2(cy0 - pt[1], cx0 - pt[0])
      const essais: { p: P2; pen: number }[] = [{ p: t.p, pen: 0 }]
      for (const k of [1, 1.5])
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8
          const cx = pt[0] + Math.cos(a) * (w / 2 + 13) * k
          const cy = pt[1] + Math.sin(a) * (h / 2 + 10) * k
          const ecart = Math.abs(((a - pref + 3 * Math.PI) % (2 * Math.PI)) - Math.PI)
          essais.push({ p: [t.p[0] + cx - cx0, t.p[1] + cy - cy0], pen: 1 + ecart * 4 + (k > 1 ? 6 : 0) })
        }
      let mieux = essais[0]
      let cm = Infinity
      for (const es of essais) {
        const c = cout([boiteTexte(t, es.p)]) + es.pen
        if (c < cm) [cm, mieux] = [c, es]
      }
      sortie[i] = { ...t, p: mieux.p }
      boites.push(boiteTexte(t, mieux.p))
      continue
    }
    const [a, b] = t.long!
    const lg = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (lg < 1) {
      sortie[i] = { ...t, texte: '' }
      continue
    }
    // Sens de lecture : de gauche à droite.
    let ux = (b[0] - a[0]) / lg
    let uy = (b[1] - a[1]) / lg
    if (ux < 0 || (Math.abs(ux) < 1e-9 && uy > 0)) [ux, uy] = [-ux, -uy]
    const propre = segs.findIndex((s) => s.a === a && s.b === b)
    let mieux: { c: P2; bs: Boite[]; taille: number } | null = null
    let cm = Infinity
    // Figure chargée (axes, graduations, autre droite tout près) : un peu plus loin de la droite, toujours parallèle, puis
    // un peu plus petit — jamais sur un autre texte quand une place existe.
    for (const [z, taille] of [t.taille, Math.round(t.taille * 0.8)].entries()) {
      const w = largeurTexte(t.texte, taille, t.sans)
      const h = taille * 1.2
      // Le texte tourné est découpé en petites cellules (deux rangées) ; chaque cellule est couverte par sa boîte droite :
      // leur réunion couvre tout le rectangle tourné, sans trou.
      const m = Math.max(1, Math.ceil(w / (h / 2)))
      const cx = w / m
      const [hx, hy] = [(cx * Math.abs(ux) + (h / 2) * Math.abs(uy)) / 2, (cx * Math.abs(uy) + (h / 2) * Math.abs(ux)) / 2]
      const carres = (c: P2): Boite[] =>
        Array.from({ length: 2 * m }, (_, j) => {
          const s = -w / 2 + cx * ((j % m) + 0.5)
          const q = j < m ? -h / 4 : h / 4
          const [x, y] = [c[0] + ux * s - uy * q, c[1] + uy * s + ux * q]
          return [x - hx, y - hy, x + hx, y + hy] as Boite
        })
      for (const [r, ecart] of [0, 0.8, 1.6].entries())
        for (const [k, tt] of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82, 0.1, 0.9].entries())
          for (const cote of [-1, 1]) {
            const d = 7 / 2 + 6 + h / 2 + ecart * h
            const c: P2 = [a[0] + (b[0] - a[0]) * tt + uy * d * cote, a[1] + (b[1] - a[1]) * tt - ux * d * cote]
            const bs = carres(c)
            const cc = cout(bs, propre, 1000) + k * 2 + (cote > 0 ? 0 : 1) + r * 40 + z * 150
            if (cc < cm) [cm, mieux] = [cc, { c, bs, taille }]
          }
    }
    const { c, bs, taille } = mieux!
    const angle = (Math.atan2(uy, ux) * 180) / Math.PI
    // Ligne de base un peu sous le centre, perpendiculairement au texte.
    const bas = taille * 0.33
    sortie[i] = { ...t, taille, p: [c[0] - uy * bas, c[1] + ux * bas], angle: Math.abs(angle) < 0.5 ? undefined : angle }
    boites.push(...bs)
  }
  return sortie
}

function etiquette(ecran: (p: V) => P2, p: V, centre: V, nom: string, couleur: string, role: string): Primitive {
  const [x, y] = ecran(p)
  const [cx, cy] = ecran(centre)
  let dx = x - cx
  let dy = y - cy
  const l = Math.hypot(dx, dy)
  if (l < 1e-6) [dx, dy] = [0, -1]
  else [dx, dy] = [dx / l, dy / l]
  return { k: 'txt', p: [x + dx * 26, y + dy * 26 + 10], texte: nom, couleur, taille: 30, italique: true, ancre: 'middle', role, de: [x, y] }
}

/** Cadre de la vue simple : sous la petite barre, au-dessus de la barre des vues, un peu à droite (le panneau « 3D » est à
 * gauche chez le professeur). Les poignées et l'export utilisent le MÊME cadre. */
export const CADRE_VUE: Cadre = { x: 240, y: 64, w: 1040, h: 540 }

/** Les quatre vues (planche 4, « les quatre ») : cavalière, face, dessus, côté droit, dans quatre cadres. */
export const CADRES_QUATRE: { mode: Exclude<ModeVue, 'quatre' | 'libre'>; titre: string; sous?: string }[] = [
  { mode: 'cavaliere', titre: 'CAVALIÈRE' },
  { mode: 'face', titre: 'FACE', sous: 'on regarde le long de l’axe des x' },
  { mode: 'dessus', titre: 'DESSUS' },
  { mode: 'cote', titre: 'CÔTÉ DROIT' },
]

/** Glisser au doigt / à la souris : nouveaux angles de la vue libre (φ borné à ±89°). */
export function tourner(theta: number, phi: number, dx: number, dy: number): [number, number] {
  return [((((theta - dx * 0.4) % 360) + 540) % 360) - 180, Math.max(-89, Math.min(89, phi + dy * 0.4))]
}

/** Angles de départ de la vue libre quand on fait tourner depuis une vue figée. */
export function anglesDepuis(v: VueEspace): [number, number] {
  if (v.mode === 'libre') return [v.theta, v.phi]
  if (v.mode === 'face' || v.mode === 'dessus' || v.mode === 'cote') {
    const [t, f] = ANGLES_VUES[v.mode]
    return [t, Math.min(f, 89)]
  }
  return ANGLES_CAVALIERE
}

/** t (0 → 1) du point de [a, b] (écran) le plus proche de q. */
export function tSurSegment(a: P2, b: P2, q: P2): number {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const l2 = dx * dx + dy * dy
  if (l2 < 1e-9) return 0
  return Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2))
}

