/**
 * Annotations du mode projection : types, clés STABLES des pages, et conservation dans le navigateur
 * du professeur (IndexedDB, repli `localStorage`), PAR CLASSE depuis le 09/12/2026 (clé `<niveau>/<slug>` pour
 * « Sans classe », comme avant, `…@<id classe>` sinon) ; l'envoi au compte du professeur (0020) est fait à côté
 * (`synchroCompte.ts`), le navigateur restant la source immédiate.
 *
 * Clés de page (indépendantes de l'ordre des diapos, donc des étapes et inclusions choisies) :
 * - diapo : `d:<cle de la diapo>` — la clé d'une diapo (`diapos.ts`) est `<id de l'étape>:titre`,
 *   `:essentiel`, `:<rang du bloc dans l'étape>`, `:carte<n>`, suivie de `~<n° de page>` pour un
 *   exemple découpé : elle ne dépend que du contenu du chapitre ;
 * - page de l'écran blanc : `b:<id de la page>` ; les pages sont rattachées à la clé de la diapo d'où
 *   on les a ouvertes (`EtatBlanc.blanches`).
 * Une sélection différente au lancement ne perd rien : les annotations d'une diapo absente restent
 * gardées et réapparaissent quand elle revient.
 */
import { cleDiapoActuelleDe } from '../correspondancePointsSite'
import { chapitreDeCle, chapitrePreparation, estChapitrePreparation, estClassePreparation } from './preparation'
import type { ModeAngle } from './calculatrice'
import { ecransAGarder, pagesAnnoteesExercice, validerEcrans, validerExercices } from './exerciceTableau'
import type { EcranGenerateur, PageExercice } from './exerciceTableau'
import type { Gabarit } from './gabarits'
import type { Morceau } from './morceaux'
import type { Aire, Liaison, Parametre, PointRepere, Tangente } from './traceurEnrichi'
import type { Commentaire, SorteCourbe } from './equations'
import type { Lieu } from './lieux'
import type { Suite, TableValeurs } from './suites'
import type { Espace } from './espace'
import type { Derivee, Resolution, Secante } from './analyse'
import type { Loi, Nuage } from './statistique'
import type { CercleSinus, NomsAxes, ParMorceaux, Reciproque, Transformee } from './fonctionsOutils'
import type { CadresPage } from './cadres'
import type { VueEspace } from './vueEspace'
import { validerVueEspace } from './vueEspace'
import type { VueRevolution } from './vueRevolution'
import { validerVueRevolution } from './vueRevolution'
import type { Forme, TexteTape } from './posees'
import type { StyleTrait } from './stylesTrait'

/** Trait d'annotation (stylo, surligneur ou gomme), en coordonnées de la diapo (1 280 × 720). */
export interface Trait {
  genre?: 'trait'
  id: string
  couleur: string
  gomme: boolean
  /** Surligneur : trait large et transparent (calque « multiply » sous le stylo). */
  fluo?: boolean
  /** Épaisseur en px logiques (défaut : 5 au stylo, 22 au surligneur, 44 à la gomme). */
  epaisseur?: number
  points: [number, number][]
  /** Droite tracée à l'équerre : prolongée jusqu'aux bords de l'écran à l'affichage (page « repère » zoomée). */
  droite?: boolean
}

/** Arc tracé au compas : centre, rayon, angles de départ et d'arrivée (radians, non ramenés à 2π). */
export interface Arc {
  genre: 'arc'
  id: string
  couleur: string
  epaisseur: number
  cx: number
  cy: number
  r: number
  /** Rayon vertical (en px de la page) si différent de `r` : arc tracé sur un repère aux axes d'échelles différentes
   * (cercle à l'écran, ellipse dans la page). */
  ry?: number
  a0: number
  a1: number
}

/** Résultat de la calculatrice épinglé sur la diapo (étiquette KaTeX déplaçable). */
export interface Epingle {
  genre: 'epingle'
  id: string
  x: number
  y: number
  latex: string
}

/** Courbe du traceur (page « repère ») : on garde l'EXPRESSION, jamais les pixels (l'échelle peut changer). */
export interface Courbe {
  genre: 'courbe'
  id: string
  /** f, g, h… */
  nom: string
  /** Saisie lue par le parseur (sans « f(x) = »). */
  saisie: string
  couleur: string
  epaisseur: number
  /** Paramètres (lettres autres que x) réglés par des curseurs, animables (planche P3, `traceurEnrichi.ts`). */
  params?: Record<string, Parametre>
  /** Animation en cours d'un paramètre : valeur calculée dans chaque fenêtre d'après `debut` (deux écrans en même temps). */
  animation?: { nom: string; debut: number } | null
  /** « Laisser une trace » : courbes déjà passées gardées en gris clair (valeurs des paramètres). */
  trace?: boolean
  traces?: Record<string, number>[]
  /** Genre (planche 2 de « projection 2 », `equations.ts`) : absent = fonction y = f(x) comme avant ; « equation » : `saisie` =
   * l'équation entière F(x ; y) = 0 ; « region » : `saisie` = l'inéquation ; « parametree » : `saisie` = x(t), `saisieY` = y(t),
   * t de `tDe` à `tA` (textes tapés : « 0 », « 2π »), t est un paramètre animé (`params.t`). */
  sorte?: SorteCourbe
  saisieY?: string
  tDe?: string
  tA?: string
  /** Paramétrée : le point M(t) et sa trace (vrai d'office) ; équation cartésienne superposée (décochée d'office). */
  pointTrace?: boolean
  cartesienne?: boolean
  /** Conique : commentaires cochés (TOUS décochés d'office) et point M des rayons focaux (glissé sur la courbe). */
  commentaires?: Partial<Record<Commentaire, boolean>>
  pointM?: [number, number]
  /** Fonction : asymptotes AV / AH / AO dessinées en tirets avec leur équation (lot 1 du 11/12/2026, `analyse.ts`) ; absent =
   * décochée (d'office). */
  asymptotes?: boolean
  /** Ajouts du professeur au lot 3 (11/12/2026, `appelsFonctions.ts`) : courbe cachée sans être supprimée (absent = visible) ;
   * fonction construite à partir d'autres : noms des courbes qu'elle appelle (« h(x) = f(x)/g(x) » → ['f', 'g'] ; absent = la saisie se
   * lit comme avant, une lettre suivie de « ( » reste un curseur). */
  masquee?: boolean
  appels?: string[]
  /** Style du trait choisi par le professeur (15/12/2026, `stylesTrait.ts`) : absent = trait continu (rendu d'avant). Une région
   * garde son bord d'avant (plein si compris, tirets si exclu) : le style n'y est pas proposé. */
  trait?: StyleTrait
}

/** Éléments ajoutés le 28/11/2026 (écran blanc : gabarits P2, traceur enrichi P3, morceau collé P4). */
/** Planche 3 de « projection 2 » (29/11/2026) : lieu avec trace, suite, tableau de valeurs relié à la courbe. */
/** Planche 4 de « projection 2 » (30/11/2026) : la scène du traceur 3D (une par page « Espace (3D) »). */
/** Lot 1 du traceur 2D (11/12/2026, `analyse.ts`) : sécante → tangente, courbe de la dérivée, résolution graphique. */
/** Lot 2 du traceur 2D (11/12/2026, `statistique.ts`) : nuage de points et droites d'ajustement, loi normale / binomiale. */
/** Lot 3 du traceur 2D (11/12/2026, `fonctionsOutils.ts`) : transformée, réciproque, fonction par morceaux, cercle et sinusoïde, noms des axes. */
/** Cadres déplaçables du traceur 2D (11/12/2026, `cadres.ts`) : positions choisies à la main des boîtes d'informations calculées
 * (facultatif : absent = places automatiques, séances d'avant identiques). */
export type ElementEcranBlanc = Gabarit | Morceau | PointRepere | Liaison | Tangente | Aire | Lieu | Suite | TableValeurs | Espace | Secante | Derivee | Resolution | Nuage | Loi | Transformee | Reciproque | ParMorceaux | CercleSinus | NomsAxes | CadresPage

/** Planche 5 de « projection 2 » (30/11/2026) : texte tapé et formes, posés sur une diapo ou une page blanche. */
export type ElementPose = Forme | TexteTape

export type ElementAnnotation = Trait | Arc | Epingle | Courbe | ElementEcranBlanc | ElementPose

/** Fonds d'une page blanche. « pointe » (papier pointé) et « repereVierge » (axes gradués sans traceur) : planche
 * « Nouveaux gabarits » du 29/11/2026 ; avec « quadrille », ce sont les trois fonds À CARREAUX (`PageBlanche.carreau`). */
export type FondBlanc = 'uni' | 'quadrille' | 'repere' | 'pointe' | 'repereVierge' | 'espace'

/** Fonds à carreaux : la taille des carreaux se règle page par page. */
export const FONDS_CARREAUX: FondBlanc[] = ['quadrille', 'pointe', 'repereVierge']
/** Taille des carreaux (px logiques de la page) : petits, moyens (défaut, l'unité du compas et de l'équerre), grands. */
export const TAILLES_CARREAUX = [
  { nom: 'petits', px: 28 },
  { nom: 'moyens', px: 40 },
  { nom: 'grands', px: 56 },
] as const
export const carreauDe = (p: Pick<PageBlanche, 'carreau'> | null | undefined): number => (TAILLES_CARREAUX.some((t) => t.px === p?.carreau) ? p!.carreau! : 40)

/** Vue d'une page « repère » (zoom, déplacement ; voir `vue.ts`) : unités pour 40 px d'écran par axe, point du
 * repère au centre de l'écran. */
export interface VueRepere {
  ex: number
  ey: number
  cx: number
  cy: number
}

/** Page de l'écran blanc : son fond, l'échelle du repère, le mode des angles et les points à marquer. */
export interface PageBlanche {
  id: string
  fond: FondBlanc
  /** Unités par carreau (repère). */
  ex: number
  ey: number
  angle: ModeAngle
  marques: { zeros: boolean; extremums: boolean; intersections: boolean }
  /** Vue du repère (zoom, déplacement), gardée par page ; absente = vue de départ. Les annotations sont stockées en
   * coordonnées de la page à sa vue de départ (`ex`, `ey`, origine au centre) et suivent le graphique. */
  vue?: VueRepere
  /** Taille des carreaux des fonds à carreaux (px logiques ; absente = 40). Vaut pour la page seulement. */
  carreau?: number
  /** Régions (inéquations) : système « l'une ou l'autre (ou) » au lieu de « les deux (et) », exclu caché (montré d'office). */
  regions?: { ou?: boolean; sansExclu?: boolean }
  /** Page « Espace (3D) » : vue (cavalière d'office, libre qui tourne, face, dessus, côté, les quatre) et zoom. */
  espace?: VueEspace
  /** Volume de révolution (03/12/2026) : vue 3D du solide d'une aire de la page (`vueRevolution.ts`). */
  revolution?: VueRevolution
}


export const cleDiapo = (cle: string) => `d:${cle}`
export const clePageBlanche = (id: string) => `b:${id}`

export function nouvellePageBlanche(modele?: Partial<PageBlanche>): PageBlanche {
  return {
    id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    fond: modele?.fond ?? 'uni',
    ex: modele?.ex ?? 1,
    ey: modele?.ey ?? 1,
    angle: modele?.angle ?? 'rad',
    marques: { zeros: false, extremums: false, intersections: false, ...modele?.marques },
    ...(modele?.carreau ? { carreau: modele.carreau } : {}),
  }
}


/** Ce qui est conservé pour un chapitre. */
export interface DonneesAnnotations {
  v: 1
  /** Éléments par clé de page (seulement les pages non vides). */
  pages: [string, ElementAnnotation[]][]
  /** Pages de l'écran blanc, par clé de diapo, dans l'ordre. */
  blanches: Record<string, PageBlanche[]>
  /** Dernière page blanche vue, par clé de diapo. */
  vues: Record<string, string>
  /** Fond proposé pour une nouvelle page. */
  fond: FondBlanc
  /** Exercices du générateur projetés, par clé de diapo, dans l'ordre (facultatif ; une séance de la version papier P1
   * du 28/11/2026 est lue sans erreur, voir `pageExerciceDepuis`). */
  exercices?: Record<string, PageExercice[]>
  /** Écran du générateur figé sous les traits, par clé de page `x:…` (10/12/2026, facultatif : une séance ou une
   * publication d'avant se relit et s'affiche comme avant — fond blanc + titre). Seulement les pages écrites. */
  ecrans?: Record<string, EcranGenerateur>
  maj: number
}

export const donneesVides = (): DonneesAnnotations => ({ v: 1, pages: [], blanches: {}, vues: {}, fond: 'uni', maj: Date.now() })

/** Une page blanche « à garder » (exportée, comptée) : au moins un élément écrit dessus. Une page restée vierge — écran
 * blanc ouvert pour masquer la diapo, ou page vide au fond repris de la précédente — ne compte pas. */
export function pageBlancheUtile(p: PageBlanche, pages: Map<string, ElementAnnotation[]>): boolean {
  return (pages.get(clePageBlanche(p.id))?.length ?? 0) > 0
}

/** Résumé : nombre de diapos annotées et de pages blanches à exporter. */
export function resumeAnnotations(d: Pick<DonneesAnnotations, 'pages' | 'blanches'> & Pick<Partial<DonneesAnnotations>, 'exercices'>): { diapos: number; blanches: number; exercices?: number } {
  const pages = new Map(d.pages)
  let diapos = 0
  for (const [cle, l] of d.pages) if (cle.startsWith('d:') && l.length > 0) diapos++
  let blanches = 0
  for (const liste of Object.values(d.blanches)) for (const p of liste) if (pageBlancheUtile(p, pages)) blanches++
  // Générateur projeté : les écrans où l'on a écrit (comptés seulement si on passe les exercices).
  if (!d.exercices) return { diapos, blanches }
  let exercices = 0
  for (const liste of Object.values(d.exercices)) for (const p of liste) exercices += pagesAnnoteesExercice(p, pages).length
  return { diapos, blanches, exercices }
}

/** Même résumé, limité aux diapos d'une sélection (clés AVANT découpage : `s:3` couvre aussi `s:3~1`, `s:3~2`). */
export function resumeDansSelection(d: Pick<DonneesAnnotations, 'pages' | 'blanches'>, clesDiapos: string[]): { diapos: number; blanches: number } {
  const cles = new Set(clesDiapos)
  const dedans = (cle: string) => cles.has(cle) || cles.has(cle.split('~')[0])
  const pages: [string, ElementAnnotation[]][] = d.pages.filter(([k]) => !k.startsWith('d:') || dedans(k.slice(2)))
  const blanches = Object.fromEntries(Object.entries(d.blanches).filter(([k]) => dedans(k)))
  return resumeAnnotations({ pages, blanches })
}

export const aDesAnnotations = (d: Pick<DonneesAnnotations, 'pages' | 'blanches'> & Pick<Partial<DonneesAnnotations>, 'exercices'>) => {
  const r = resumeAnnotations(d)
  return r.diapos + r.blanches + (r.exercices ?? 0) > 0
}

// ---------- conservation (IndexedDB, repli localStorage) ----------

const BASE = 'math-belgium-projection'
const MAGASIN = 'annotations'
const cleChapitre = (c: { levelSlug: string; slug: string }) => `${c.levelSlug}/${c.slug}`

let base: Promise<IDBDatabase | null> | null = null
function ouvrirBase(): Promise<IDBDatabase | null> {
  base ??= new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null)
      const r = indexedDB.open(BASE, 1)
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains(MAGASIN)) r.result.createObjectStore(MAGASIN)
      }
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => resolve(null)
      r.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return base
}

function requete<T>(f: (s: IDBObjectStore) => IDBRequest, mode: IDBTransactionMode): Promise<T | undefined> {
  return ouvrirBase().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        if (!db) return reject(new Error('IndexedDB indisponible'))
        try {
          const t = db.transaction(MAGASIN, mode)
          const r = f(t.objectStore(MAGASIN))
          t.oncomplete = () => resolve(r.result as T)
          t.onerror = () => reject(t.error)
          t.onabort = () => reject(t.error)
        } catch (e) {
          reject(e)
        }
      }),
  )
}

/** Lecture tolérante : une donnée abîmée vaut « rien de gardé », jamais une erreur. */
export function valider(brut: unknown): DonneesAnnotations | null {
  if (!brut || typeof brut !== 'object') return null
  const d = brut as Partial<DonneesAnnotations>
  if (d.v !== 1 || !Array.isArray(d.pages)) return null
  const pages = d.pages.filter((x): x is [string, ElementAnnotation[]] => Array.isArray(x) && typeof x[0] === 'string' && Array.isArray(x[1]))
  const blanches: Record<string, PageBlanche[]> = {}
  for (const [cle, l] of Object.entries(d.blanches ?? {})) {
    if (!Array.isArray(l)) continue
    const ok = l.filter((p) => p && typeof p.id === 'string').map((p) => nouvellePageBlancheDepuis(p))
    if (ok.length) blanches[cle] = ok
  }
  const vues: Record<string, string> = {}
  for (const [cle, id] of Object.entries(d.vues ?? {})) if (typeof id === 'string') vues[cle] = id
  const fond = fondLu(d.fond)
  const exercices = validerExercices(d.exercices)
  // Écrans figés : lus seulement s'ils sont là (une donnée d'avant le 10/12/2026 reste identique), pages écrites seulement.
  const ecrans = d.ecrans === undefined ? {} : ecransAGarder(Object.entries(validerEcrans(d.ecrans)), new Map(pages))
  return { v: 1, pages, blanches, vues, fond, ...(Object.keys(exercices).length ? { exercices } : {}), ...(Object.keys(ecrans).length ? { ecrans } : {}), maj: typeof d.maj === 'number' ? d.maj : 0 }
}

/**
 * Annotations d'un chapitre REDÉCOUPÉ (`correspondancePoints.ts`) relues sous les clés de diapo actuelles : `d:<point>:…`
 * (titre, essentiel, rang du bloc, carte) et les clés de diapo des pages blanches, vues et exercices. Deux clés qui
 * tombent sur la même diapo : éléments mis bout à bout (rien de perdu). Rien n'est réécrit tant que le professeur ne
 * modifie pas la séance. `chapitre` = « niveau/slug » (une clé de conservation `…@classe` est acceptée).
 */
export function traduireAnnotations(d: DonneesAnnotations | null, chapitre: string): DonneesAnnotations | null {
  if (!d) return d
  // Clé de classe (`…@id`) ou de « Ma préparation » (`…--preparation`, 26/12/2026) : le chapitre seul.
  const [niveau, slug] = chapitreDeCle(chapitre).split('/')
  if (!niveau || !slug) return d
  const diapo = (cle: string) => cleDiapoActuelleDe(niveau, slug, cle)
  const page = (cle: string) => (cle.startsWith('d:') ? `d:${diapo(cle.slice(2))}` : cle)
  let change = false
  const pages = new Map<string, ElementAnnotation[]>()
  for (const [cle, l] of d.pages) {
    const k = page(cle)
    if (k !== cle) change = true
    pages.set(k, [...(pages.get(k) ?? []), ...l])
  }
  const reKey = <T,>(o: Record<string, T> | undefined, fusion: (a: T, b: T) => T): Record<string, T> | undefined => {
    if (!o) return o
    const res: Record<string, T> = {}
    for (const [cle, v] of Object.entries(o)) {
      const k = diapo(cle)
      if (k !== cle) change = true
      res[k] = k in res ? fusion(res[k], v) : v
    }
    return res
  }
  const blanches = reKey(d.blanches, (a, b) => [...a, ...b]) ?? {}
  const vues = reKey(d.vues, (a) => a) ?? {}
  const exercices = reKey(d.exercices, (a, b) => [...a, ...b])
  if (!change) return d
  return { ...d, pages: [...pages], blanches, vues, ...(exercices ? { exercices } : {}) }
}

const FONDS_CONNUS: FondBlanc[] = ['uni', 'quadrille', 'repere', 'pointe', 'repereVierge', 'espace']
const fondLu = (f: unknown): FondBlanc => (FONDS_CONNUS.includes(f as FondBlanc) ? (f as FondBlanc) : 'uni')

function nouvellePageBlancheDepuis(p: Partial<PageBlanche>): PageBlanche {
  const ech = (v: unknown) => (typeof v === 'number' && v > 0 && v <= 100 ? v : 1)
  const fini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
  const v = p.vue
  const espace = validerVueEspace(p.espace)
  const revolution = validerVueRevolution(p.revolution)
  const vue = v && fini(v.ex) && fini(v.ey) && fini(v.cx) && fini(v.cy) && v.ex > 0 && v.ey > 0 ? { ex: v.ex, ey: v.ey, cx: v.cx, cy: v.cy } : undefined
  return {
    ...(vue ? { vue } : {}),
    ...(espace ? { espace } : {}),
    ...(revolution ? { revolution } : {}),
    id: String(p.id),
    fond: fondLu(p.fond),
    ...(TAILLES_CARREAUX.some((t) => t.px === p.carreau) ? { carreau: p.carreau } : {}),
    ...(p.regions && typeof p.regions === 'object' ? { regions: { ou: !!p.regions.ou, sansExclu: !!p.regions.sansExclu } } : {}),
    ex: ech(p.ex),
    ey: ech(p.ey),
    angle: p.angle === 'deg' ? 'deg' : 'rad',
    marques: { zeros: !!p.marques?.zeros, extremums: !!p.marques?.extremums, intersections: !!p.marques?.intersections },
  }
}

/**
 * Clé de conservation (IndexedDB et repli `localStorage` `projection-annotations:<clé>`) : `<niveau>/<slug>` pour
 * « Sans classe » — la clé d'avant le 09/12/2026, relue à l'identique — et `<niveau>/<slug>@<id de la classe>` pour
 * une classe du carnet (`synchroAnnotations.ts::cleConservation`, même règle) ; `<niveau>/<slug>--preparation` pour « Ma
 * préparation » (26/12/2026, `preparation.ts`).
 */
const cleDe = (chapitre: { levelSlug: string; slug: string }, classeId?: string | null) =>
  // « Ma préparation » (26/12/2026, mode préparation) : `<niveau>/<slug>--preparation`, jamais une clé de classe.
  estClassePreparation(classeId) ? chapitrePreparation(chapitre) : classeId ? `${cleChapitre(chapitre)}@${classeId}` : cleChapitre(chapitre)

export async function lireAnnotationsCle(cle: string): Promise<DonneesAnnotations | null> {
  try {
    const d = await requete<unknown>((s) => s.get(cle), 'readonly')
    if (d !== undefined) return traduireAnnotations(valider(d), cle)
  } catch {
    // IndexedDB indisponible (navigation privée de certains navigateurs) : repli localStorage.
  }
  try {
    return traduireAnnotations(valider(JSON.parse(localStorage.getItem(`projection-annotations:${cle}`) ?? 'null')), cle)
  } catch {
    return null
  }
}

export function lireAnnotations(chapitre: { levelSlug: string; slug: string }, classeId?: string | null): Promise<DonneesAnnotations | null> {
  return lireAnnotationsCle(cleDe(chapitre, classeId))
}

export async function enregistrerAnnotationsCle(cle: string, d: DonneesAnnotations): Promise<void> {
  const vide = d.pages.length === 0 && Object.keys(d.blanches).length === 0 && Object.keys(d.exercices ?? {}).length === 0
  const locale = `projection-annotations:${cle}`
  try {
    if (vide) await requete((s) => s.delete(cle), 'readwrite')
    else await requete((s) => s.put(d, cle), 'readwrite')
    try {
      localStorage.removeItem(locale)
    } catch {
      // rien
    }
    return
  } catch {
    // repli ci-dessous
  }
  try {
    if (vide) localStorage.removeItem(locale)
    else localStorage.setItem(locale, JSON.stringify(d))
  } catch {
    // Stockage plein ou refusé : les annotations valent pour cette visite.
  }
}

export function enregistrerAnnotations(chapitre: { levelSlug: string; slug: string }, d: DonneesAnnotations, classeId?: string | null): Promise<void> {
  return enregistrerAnnotationsCle(cleDe(chapitre, classeId), d)
}

// ---------- version mise de côté (conflit entre deux navigateurs, 0020) ----------

/** L'autre version d'un conflit, gardée dans ce navigateur jusqu'au choix du professeur (jamais perdue en silence). */
export interface VersionMiseDeCote {
  donnees: DonneesAnnotations
  /** D'où elle vient : le compte (un autre appareil) ou ce navigateur. */
  source: 'compte' | 'navigateur'
  /** Dernière modification (ms). */
  maj: number
}

export async function lireMiseDeCote(cle: string): Promise<VersionMiseDeCote | null> {
  let brut: unknown = null
  try {
    brut = await requete<unknown>((s) => s.get(`autre:${cle}`), 'readonly')
  } catch {
    try {
      brut = JSON.parse(localStorage.getItem(`projection-annotations-autre:${cle}`) ?? 'null')
    } catch {
      brut = null
    }
  }
  if (!brut || typeof brut !== 'object') return null
  const b = brut as Partial<VersionMiseDeCote>
  const donnees = traduireAnnotations(valider(b.donnees), cle)
  if (!donnees) return null
  return { donnees, source: b.source === 'navigateur' ? 'navigateur' : 'compte', maj: typeof b.maj === 'number' ? b.maj : 0 }
}

export async function garderMiseDeCote(cle: string, v: VersionMiseDeCote | null): Promise<void> {
  try {
    if (v) await requete((s) => s.put(v, `autre:${cle}`), 'readwrite')
    else await requete((s) => s.delete(`autre:${cle}`), 'readwrite')
    return
  } catch {
    // repli ci-dessous
  }
  try {
    if (v) localStorage.setItem(`projection-annotations-autre:${cle}`, JSON.stringify(v))
    else localStorage.removeItem(`projection-annotations-autre:${cle}`)
  } catch {
    // rien
  }
}

// ---------- nouvelle année scolaire (0024) : reprise des annotations d'une ancienne classe ----------

/** Clés de conservation présentes dans ce navigateur (IndexedDB et repli `localStorage`), versions mises de côté exclues. */
export async function clesAnnotationsLocales(): Promise<string[]> {
  const cles = new Set<string>()
  try {
    const l = await requete<IDBValidKey[]>((s) => s.getAllKeys(), 'readonly')
    for (const k of l ?? []) if (typeof k === 'string' && !k.startsWith('autre:')) cles.add(k)
  } catch {
    // IndexedDB indisponible : repli ci-dessous
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith('projection-annotations:')) cles.add(k.slice('projection-annotations:'.length))
    }
  } catch {
    // rien
  }
  return [...cles]
}

/**
 * Copie, dans CE navigateur, les annotations de l'ancienne classe (`…@<ancienne>`) vers la nouvelle (`…@<nouvelle>`),
 * chapitre par chapitre, SANS jamais écraser ce que la nouvelle classe a déjà ; `sauf` = chapitres déjà repris depuis le
 * compte (la projection les relira du compte au premier lancement). Renvoie le nombre de chapitres copiés.
 */
export async function copierAnnotationsLocales(ancienne: string, nouvelle: string, sauf: ReadonlySet<string> = new Set()): Promise<number> {
  let n = 0
  for (const cle of await clesAnnotationsLocales()) {
    const r = /^(.+)@([0-9a-f-]{36})$/i.exec(cle)
    if (!r || r[2] !== ancienne || sauf.has(r[1]) || estChapitrePreparation(r[1])) continue
    const d = await lireAnnotationsCle(cle)
    if (!d || !aDesAnnotations(d)) continue
    const cible = `${r[1]}@${nouvelle}`
    if (await lireAnnotationsCle(cible)) continue
    await enregistrerAnnotationsCle(cible, { ...d, maj: Date.now() })
    n++
  }
  return n
}
