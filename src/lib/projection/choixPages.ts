/**
 * « Choisir les pages à partager » de la projection annotée (13/12/2026) — logique PURE.
 *
 * Demande du professeur : « qu'on puisse décider de choisir les diapos et feuilles ajoutées lorsqu'on partage la
 * projection ». Le MÊME choix vaut pour la publication sur la page de la classe (copie figée + PDF allégé) et pour les
 * PowerPoint / PDF annotés téléchargés. Par défaut TOUT est coché (rien ne change si le professeur ne touche à rien).
 *
 * - Une PAGE = ce que l'export produit (`elementsAnnotes`) : chaque diapo (`d:<clé de la diapo>`), chaque feuille ajoutée
 *   écrite (page de l'écran blanc, `b:<id>`), chaque écran de générateur annoté (`x:<id>…`), dans le même ordre.
 * - Le choix est un ensemble de clés RETIRÉES (une page ajoutée après coup n'y est pas : elle arrive cochée).
 * - Publication (0020, AUCUNE migration) : `projection_publications.choix` (objet jsonb ≤ 8 000 octets) gagne la clé
 *   facultative `pages` = `{ sauf: [...] }` ou `{ seulement: [...] }` (la liste la plus courte, clés stables) ; les annotations
 *   des pages retirées sont AUSSI retirées des `donnees` publiées (`donneesPartagees`), et un point dont aucune page n'est
 *   gardée sort de `etapes`. Une publication d'avant (sans `pages`) s'affiche comme avant : tout.
 * - Les annotations gardées (navigateur, compte) ne sont jamais modifiées : le choix ne vaut que pour le partage.
 */
import type { Diapo as DonneesDiapo } from './diapos'
import { cleDiapo, clePageBlanche, pageBlancheUtile } from './annotations'
import type { DonneesAnnotations, ElementAnnotation, PageBlanche } from './annotations'
import { pagesAnnoteesExercice } from './exerciceTableau'
import type { EcranGenerateur, PageExercice } from './exerciceTableau'

/** Une page du fichier : une diapo de la projection, ou une page de l'écran blanc insérée juste après sa diapo. */
export type Element =
  | { genre: 'diapo'; d: DonneesDiapo; page: string; rang: number }
  | { genre: 'blanche'; d: DonneesDiapo; p: PageBlanche; page: string; numero: number }
  /** Écran du générateur projeté où l'on a écrit, juste après la diapo « S'entraîner » : l'écran figé quand on écrivait
   * (`ecran`, 10/12/2026), sinon fond blanc + titre ; les traits par-dessus. */
  | { genre: 'exercice'; d: DonneesDiapo; p: PageExercice; essai: number; etape: number; page: string; ecran?: EcranGenerateur }

/** Pages dans l'ordre de l'export : chaque diapo, puis ses pages blanches ÉCRITES et ses écrans de générateur annotés. */
export function elementsAnnotes(finales: DonneesDiapo[], ann: DonneesAnnotations | null): Element[] {
  const pages = new Map(ann?.pages ?? [])
  const exercices = ann?.exercices ?? {}
  const elements: Element[] = []
  finales.forEach((d, rang) => {
    elements.push({ genre: 'diapo', d, page: cleDiapo(d.cle), rang })
    let numero = 0
    for (const p of ann?.blanches[d.cle] ?? []) if (pageBlancheUtile(p, pages)) elements.push({ genre: 'blanche', d, p, page: clePageBlanche(p.id), numero: ++numero })
    for (const p of exercices[d.cle] ?? [])
      for (const x of pagesAnnoteesExercice(p, pages)) {
        const ecran = ann?.ecrans?.[x.cle]
        elements.push({ genre: 'exercice', d, p, essai: x.essai, etape: x.etape, page: x.cle, ...(ecran ? { ecran } : {}) })
      }
  })
  return elements
}

// ---------- choix (ensemble de clés retirées) ----------

/** Clés retirées du partage (vide = tout est partagé, le comportement d'avant). */
export type PagesRetirees = ReadonlySet<string>

export const AUCUNE_RETIREE: PagesRetirees = new Set<string>()

/** Garde-t-on cette page ? (une clé inconnue du choix — page ajoutée après coup — est gardée). */
export const pageGardee = (retirees: PagesRetirees) => (cle: string) => !retirees.has(cle)

/** Pages gardées / total (seulement les pages qui existent : une clé retirée disparue ne compte pas). */
export function compterPages(elements: Pick<Element, 'page'>[], retirees: PagesRetirees): { gardees: number; total: number } {
  let gardees = 0
  for (const e of elements) if (!retirees.has(e.page)) gardees++
  return { gardees, total: elements.length }
}

/** « 14 pages sur 14 », « 1 page sur 3 ». */
export function textePages(c: { gardees: number; total: number }): string {
  return `${c.gardees} page${c.gardees > 1 ? 's' : ''} sur ${c.total}`
}

/** Une page est-elle annotée ? Diapo : au moins un élément ; feuille ajoutée et écran du générateur : toujours (l'export ne
 * prend que celles où l'on a écrit). */
export function pageAnnotee(e: Pick<Element, 'genre' | 'page'>, pages: Map<string, ElementAnnotation[]>): boolean {
  return e.genre !== 'diapo' || (pages.get(e.page)?.length ?? 0) > 0
}

/** « Seulement ce que j'ai annoté » : les diapos sans annotation sont retirées (feuilles ajoutées et écrans gardés). */
export function retireesSaufAnnotees(elements: Pick<Element, 'genre' | 'page'>[], pages: Map<string, ElementAnnotation[]>): Set<string> {
  return new Set(elements.filter((e) => !pageAnnotee(e, pages)).map((e) => e.page))
}

/** Cocher / décocher un ensemble de pages (une page, « Tout le point »). */
export function basculerPages(retirees: PagesRetirees, cles: string[], garder: boolean): Set<string> {
  const r = new Set(retirees)
  for (const c of cles) {
    if (garder) r.delete(c)
    else r.add(c)
  }
  return r
}

/** Retirées limitées aux pages qui existent (ce qu'on mémorise / publie). */
export function retireesExistantes(elements: Pick<Element, 'page'>[], retirees: PagesRetirees): Set<string> {
  const r = new Set<string>()
  for (const e of elements) if (retirees.has(e.page)) r.add(e.page)
  return r
}

// ---------- groupes par point (panneau) ----------

export interface PagePartagee {
  cle: string
  genre: Element['genre']
  /** Libellé de la case : « Diapo 3 — titre », « Feuille ajoutée 1 après la diapo 3 », « Écran du générateur … ». */
  libelle: string
  /** Court, sous la vignette : « Diapo 3 », « Feuille 1 », « Écran 2 ». */
  court: string
  annotee: boolean
  /** Rang de l'élément dans la liste d'export. */
  i: number
}

export interface GroupePoint {
  sectionId: string
  titre: string
  pages: PagePartagee[]
}

const sansFormules = (t: string) =>
  t
    .replace(/\$\$?([^$]*)\$\$?/g, '$1')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\*\*/g, '')
    .replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2')
    .replace(/\s+/g, ' ')
    .trim()

/** Titre lisible d'une diapo (case à cocher). */
export function titreDiapo(d: DonneesDiapo): string {
  switch (d.type) {
    case 'titre':
      return sansFormules(d.section.title)
    case 'essentiel':
      return 'L’essentiel'
    case 'figure':
      return d.titre ? sansFormules(d.titre) : 'Figure'
    case 'exemple':
      return d.debut > 0 ? 'Exemple (suite)' : 'Exemple résolu'
    case 'libre':
      return d.demo ? 'Démonstration' : sansFormules(d.label) || 'Exemple résolu'
    case 'teste':
      return 'Teste-toi'
    case 'atelier':
      // « Manipule toi-même — Le rôle de a » → « Atelier — Le rôle de a » (même nom que le guide, `titreAtelier`).
      return `Atelier — ${sansFormules(d.label).replace(/^manipule toi-m[êe]me\s*[—–-]?\s*/i, '') || 'à manipuler'}`
    case 'entrainement':
      return `S’entraîner — ${sansFormules(d.titre)}`
    case 'video':
      return `Vidéo — ${sansFormules(d.titre)}`
  }
}

/**
 * Pages rangées par point du cours (ordre de l'export : une feuille ajoutée ou un écran de générateur suit sa diapo).
 * `titrePoint` : « Point 3 · Titre » (numéro du professeur, calculé par l'appelant).
 */
export function groupesParPoint(elements: Element[], pages: Map<string, ElementAnnotation[]>, titrePoint: (d: DonneesDiapo) => string): GroupePoint[] {
  const groupes: GroupePoint[] = []
  const rangs = new Map<DonneesDiapo, number>()
  for (const e of elements) if (e.genre === 'diapo') rangs.set(e.d, e.rang + 1)
  elements.forEach((e, i) => {
    const sectionId = e.d.section.id
    let g = groupes[groupes.length - 1]
    if (!g || g.sectionId !== sectionId) {
      g = { sectionId, titre: titrePoint(e.d), pages: [] }
      groupes.push(g)
    }
    const numDiapo = rangs.get(e.d) ?? 0
    if (e.genre === 'diapo') g.pages.push({ cle: e.page, genre: 'diapo', libelle: `Diapo ${numDiapo} — ${titreDiapo(e.d)}`, court: `Diapo ${numDiapo}`, annotee: pageAnnotee(e, pages), i })
    else if (e.genre === 'blanche') g.pages.push({ cle: e.page, genre: 'blanche', libelle: `Feuille ajoutée ${e.numero} après la diapo ${numDiapo}`, court: `Feuille ${e.numero}`, annotee: true, i })
    else {
      const ecran = [e.essai > 0 ? `exercice ${e.essai + 1}` : '', e.etape > 0 ? `étape ${e.etape}` : ''].filter(Boolean).join(', ')
      g.pages.push({
        cle: e.page,
        genre: 'exercice',
        libelle: `Écran du générateur ${e.p.gen} n° ${e.p.n}${ecran ? ` (${ecran})` : ''} après la diapo ${numDiapo}`,
        court: `Écran ${e.etape}`,
        annotee: true,
        i,
      })
    }
  })
  return groupes
}

// ---------- publication (clé `pages` de `projection_publications.choix`) ----------

/** Clé `pages` de `choix` : la liste la plus courte. */
export type ChoixPagesPublie = { sauf: string[] } | { seulement: string[] }

/** `choix` publié (0020) : objet jsonb ≤ 8 000 octets. */
export const TAILLE_MAX_CHOIX = 8000
const MAX_CLES = 1500
const CLE_VALIDE = /^[dbx]:[^\s"\\]{1,200}$/

/** Liste à publier : rien si tout est gardé (publication identique à celle d'avant). */
export function encoderChoixPages(elements: Pick<Element, 'page'>[], retirees: PagesRetirees): ChoixPagesPublie | undefined {
  const sauf: string[] = []
  const seulement: string[] = []
  for (const e of elements) (retirees.has(e.page) ? sauf : seulement).push(e.page)
  if (sauf.length === 0) return undefined
  return sauf.length <= seulement.length ? { sauf } : { seulement }
}

/** Lecture TOLÉRANTE de `choix.pages` : absente ou abîmée → null (tout est affiché, comme une publication d'avant). */
export function lireChoixPages(brut: unknown): ChoixPagesPublie | null {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null
  const c = brut as Record<string, unknown>
  const ok = (l: unknown): l is string[] => Array.isArray(l) && l.length <= MAX_CLES && l.every((x) => typeof x === 'string' && CLE_VALIDE.test(x))
  if ('sauf' in c) return ok(c.sauf) ? { sauf: c.sauf } : null
  if ('seulement' in c) return ok(c.seulement) && c.seulement.length > 0 ? { seulement: c.seulement } : null
  return null
}

/** Filtre de lecture (élève) : page gardée selon le choix publié (null = tout). */
export function filtreChoixPublie(c: ChoixPagesPublie | null): (cle: string) => boolean {
  if (!c) return () => true
  if ('sauf' in c) {
    const s = new Set(c.sauf)
    return (cle) => !s.has(cle)
  }
  const s = new Set(c.seulement)
  return (cle) => s.has(cle)
}

/**
 * Données publiées : les annotations des pages retirées n'en font PAS partie (ni traits d'une diapo retirée, ni feuille
 * ajoutée retirée, ni écran de générateur retiré). Ne touche jamais aux données d'origine (copie).
 */
export function donneesPartagees(d: DonneesAnnotations, retirees: PagesRetirees): DonneesAnnotations {
  if (retirees.size === 0) return d
  const pages = d.pages.filter(([cle]) => !retirees.has(cle))
  const garde = new Map(pages)
  const blanches: Record<string, PageBlanche[]> = {}
  for (const [cle, l] of Object.entries(d.blanches)) {
    const k = l.filter((p) => !retirees.has(clePageBlanche(p.id)))
    if (k.length) blanches[cle] = k
  }
  const vues: Record<string, string> = {}
  for (const [cle, id] of Object.entries(d.vues)) if (blanches[cle]?.some((p) => p.id === id)) vues[cle] = id
  const res: DonneesAnnotations = { ...d, pages, blanches, vues }
  if (d.exercices) {
    const exercices: Record<string, PageExercice[]> = {}
    for (const [cle, l] of Object.entries(d.exercices)) {
      const k = l.filter((p) => pagesAnnoteesExercice(p, garde).length > 0)
      if (k.length) exercices[cle] = k
    }
    if (Object.keys(exercices).length) res.exercices = exercices
    else delete res.exercices
  }
  if (d.ecrans) {
    const ecrans: Record<string, EcranGenerateur> = {}
    for (const [cle, e] of Object.entries(d.ecrans)) if (!retirees.has(cle) && garde.has(cle)) ecrans[cle] = e
    if (Object.keys(ecrans).length) res.ecrans = ecrans
    else delete res.ecrans
  }
  return res
}

/**
 * `choix` à publier : points projetés (un point dont AUCUNE page n'est gardée en sort), inclusions, et `pages` s'il y a des
 * pages retirées. Taille sous `TAILLE_MAX_CHOIX` : la liste la plus courte suffit (≈ 40 octets par clé de diapo).
 */
export function choixAPublier(choix: { etapes: string[]; inclure: string[] }, elements: Element[], retirees: PagesRetirees): { etapes: string[]; inclure: string[]; pages?: ChoixPagesPublie } {
  const pages = encoderChoixPages(elements, retirees)
  if (!pages) return { etapes: choix.etapes, inclure: choix.inclure }
  const avecPage = new Set<string>()
  for (const e of elements) if (!retirees.has(e.page)) avecPage.add(e.d.section.id)
  const sections = new Set(elements.map((e) => e.d.section.id))
  // Un point présent dans la projection mais sans aucune page gardée : retiré des étapes (et ses clés de la liste).
  const etapes = choix.etapes.filter((id) => !sections.has(id) || avecPage.has(id))
  const dansEtapes = (cle: string) => {
    const e = elements.find((x) => x.page === cle)
    return !e || etapes.includes(e.d.section.id)
  }
  let reduit: ChoixPagesPublie = 'sauf' in pages ? { sauf: pages.sauf.filter(dansEtapes) } : { seulement: pages.seulement }
  const res = (r: ChoixPagesPublie) => ({ etapes: etapes.length ? etapes : choix.etapes, inclure: choix.inclure, ...('sauf' in r && r.sauf.length === 0 ? {} : { pages: r }) })
  // Séance démesurée (des centaines de pages) : une feuille ajoutée ou un écran retiré n'est de toute façon PAS dans la copie
  // (`donneesPartagees`) — sa clé peut quitter une liste « sauf » sans rien changer pour l'élève.
  if ('sauf' in reduit && tailleChoix(res(reduit)) > TAILLE_MAX_CHOIX) reduit = { sauf: reduit.sauf.filter((c) => c.startsWith('d:')) }
  return res(reduit)
}

/** Taille en octets (UTF-8) du `choix` tel qu'il part en jsonb. */
export function tailleChoix(c: unknown): number {
  return new TextEncoder().encode(JSON.stringify(c)).length
}

// ---------- mémoire de la séance (ce navigateur, cet onglet) ----------

/** `sessionStorage` : le choix de la séance en cours, par chapitre et classe (clé de conservation). */
export const cleMemoireChoix = (cleConservation: string) => `projection-pages-partagees:${cleConservation}`

export function lireRetireesMemoire(cleConservation: string): Set<string> {
  try {
    const brut = sessionStorage.getItem(cleMemoireChoix(cleConservation))
    if (!brut) return new Set()
    const l = JSON.parse(brut) as unknown
    return new Set(Array.isArray(l) ? l.filter((x): x is string => typeof x === 'string' && CLE_VALIDE.test(x)).slice(0, MAX_CLES) : [])
  } catch {
    return new Set()
  }
}

export function ecrireRetireesMemoire(cleConservation: string, retirees: PagesRetirees) {
  try {
    if (retirees.size === 0) sessionStorage.removeItem(cleMemoireChoix(cleConservation))
    else sessionStorage.setItem(cleMemoireChoix(cleConservation), JSON.stringify([...retirees]))
  } catch {
    // navigateur sans stockage : le choix reste en mémoire pour la séance
  }
}
