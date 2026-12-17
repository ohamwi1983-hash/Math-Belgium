/**
 * « Mon ordre des points » (décision du professeur du 12/12/2026, `supabase/migrations/0023_ordre_points.sql`) — LA règle,
 * sur le modèle de « Mon ordre des chapitres » (`ordreChapitres.ts`, 0011 / 0022).
 *
 * Le professeur range les points (sections) d'un chapitre et peut en MASQUER (points qu'il ne voit pas en classe) :
 * - **numéros : ceux du professeur** (décision du 12/12/2026, « comme pour les chapitres ») — les points VISIBLES sont
 *   renumérotés 1, 2, 3… dans son ordre (`numerotationPoints`, `numeroAffichePoint`, `siteVersProf`) ; un point masqué
 *   n'a AUCUN numéro (`null` : son titre à la place). Mêmes numéros pour le professeur et ses élèves. Sans réglage :
 *   numéros du site (identité). Les renvois du cours (`[[#section]]`, `renvoisPoints.ts`) suivent ; ceux des
 *   générateurs (« (cours, point 4) ») sont traduits à l'affichage (`traductionRenvoisCours.ts`) ;
 * - **qui voit l'ordre** : le professeur connecté (points masqués visibles, signalés « Masqué pour vos élèves ») et l'élève
 *   qui a le code de sa classe (points masqués retirés) ; le visiteur sans compte ni code : rien ne change ;
 * - une section absente du réglage (ajoutée au site plus tard) vient à la fin, à sa place du site ; un id inconnu (section
 *   retirée) est ignoré ; jamais tous les points masqués (le masquage est alors ignoré) ;
 * - jamais d'effet sur les données stockées (ids, `parcours:*`, annotations, « pas encore compris », plans) : tout reste en ids.
 *
 * Papier (impression, export du chapitre) : le DOM de la page suit la vue (`ChapterPage`) — professeur connecté : son
 * ordre et ses numéros, points masqués non imprimés ; élève avec le code : l'ordre de sa classe ; visiteur et pré-rendu :
 * l'ordre du site.
 */
import { useSyncExternalStore } from 'react'
import type { ChapterContent, ChapterSection } from '../content/types'
import { CLE_CODE_CLASSE, CLE_ORDRE_POINTS_CLASSE, EVENEMENT_ORDRE_CLASSE, lireOrdrePointsClasseGarde } from './pageClasse'
import { cleChapitrePoints, type OrdrePoints, type ReglagePoints } from './ordrePointsLecture'
import { renvoisNumerotes } from './renvoisPoints'
import { findChapter } from '../content/chaptersIndex'
import { aDesAnciensPoints, placerHeritiersIntroduction, traduireIdsPoints } from './correspondancePoints'

export { cleChapitrePoints, lireOrdrePoints, lireReglagePoints, type OrdrePoints, type ReglagePoints } from './ordrePointsLecture'

type ChapitreSections = Pick<ChapterContent, 'levelSlug' | 'slug' | 'sections'>

/** Réglage du chapitre (ou `null` : ordre du site, tous les points). */
export function reglagePointsDe(ordre: OrdrePoints | null | undefined, chapitre: { levelSlug: string; slug: string }): ReglagePoints | null {
  const r = ordre?.[cleChapitrePoints(chapitre)] ?? null
  return r ? reglageTraduit(r, chapitre) : null
}

const cacheTraduits = new WeakMap<ReglagePoints, ReglagePoints>()

/**
 * Réglage enregistré AVANT le redécoupage d'un chapitre (`correspondancePoints.ts`) : chaque ancien point est remplacé, à
 * sa place, par ses héritiers (dans l'ordre du site) ; un ancien point masqué masque tous ses héritiers. Même objet rendu
 * pour le même réglage (les numérotations sont mises en cache par réglage). Rien n'est réécrit dans le compte.
 */
export function reglageTraduit(r: ReglagePoints, chapitre: { levelSlug: string; slug: string }): ReglagePoints {
  const deja = cacheTraduits.get(r)
  if (deja) return deja
  const c = findChapter(chapitre.levelSlug, chapitre.slug)
  let res = r
  if (c && aDesAnciensPoints(c) && r.ordre.some((id) => !c.sections.some((s) => s.id === id))) {
    // Une introduction redécoupée en points n'était pas dans l'ordre enregistré : ses héritiers prennent leur place du site.
    const ordre = placerHeritiersIntroduction(c, traduireIdsPoints(c, r.ordre, true))
    const masques = traduireIdsPoints(c, r.masques, true).filter((m) => ordre.includes(m))
    res = { ordre, masques: masques.length >= ordre.length ? [] : masques }
  }
  cacheTraduits.set(r, res)
  return res
}

/** Masques effectifs : ids masqués qui existent dans le chapitre, et jamais TOUS les points (sinon aucun). */
export function masquesEffectifs(sections: readonly Pick<ChapterSection, 'id'>[], reglage: ReglagePoints | null | undefined): Set<string> {
  if (!reglage || reglage.masques.length === 0) return new Set()
  const ids = new Set(sections.map((s) => s.id))
  const m = new Set(reglage.masques.filter((id) => ids.has(id)))
  return m.size >= sections.length ? new Set() : m
}

/**
 * Sections du chapitre dans l'ordre du professeur. Sans réglage : `chapitre.sections` TEL QUEL (même tableau : rien ne
 * change pour le visiteur). `avecMasques` faux (élève) : les points masqués sont retirés ; vrai (professeur) : gardés.
 */
export function sectionsDansMonOrdre<S extends Pick<ChapterSection, 'id'>>(chapitre: { sections: S[] }, reglage: ReglagePoints | null | undefined, options: { avecMasques: boolean }): S[] {
  if (!reglage) return chapitre.sections
  const rang = new Map(reglage.ordre.map((id, i) => [id, i]))
  const n = reglage.ordre.length
  const triees = chapitre.sections
    .map((s, i) => ({ s, i }))
    .sort((a, b) => (rang.get(a.s.id) ?? n + a.i) - (rang.get(b.s.id) ?? n + b.i))
    .map((x) => x.s)
  if (options.avecMasques) return triees
  const masques = masquesEffectifs(chapitre.sections, reglage)
  return masques.size ? triees.filter((s) => !masques.has(s.id)) : triees
}

/** Section d'une vue RENUMÉROTÉE (`chapitreDuSite`) : `number` = numéro AFFICHÉ (0 = masqué, sans numéro — professeur
 * seulement : l'élève ne reçoit pas les points masqués), `numeroSite` = numéro du site (absent sans réglage). */
export type SectionNumerotee<S> = S & { numeroSite?: number }

/** « point 3 » — ou, pour un point masqué (sans numéro), « point « Titre court » » (même formulation que les renvois). */
export function pointDe(section: Pick<ChapterSection, 'number' | 'title' | 'titreCourt'>, majuscule = false): string {
  const t = section.number > 0 ? `point ${section.number}` : `point « ${section.titreCourt ?? section.title.replace(/\$([^$]+)\$/g, '$1')} »`
  return majuscule ? `P${t.slice(1)}` : t
}

/** « 3. » devant un titre (numéro affiché `n`), rien pour un point masqué (0). */
export function prefixeNumeroPoint(n: number | null | undefined): string {
  return n && n > 0 ? `${n}. ` : ''
}

/** « point 3 », ou « point « titre » » pour un point masqué (numéro 0 / null). */
export function motPoint(n: number | null | undefined, titre: string, majuscule = false): string {
  const t = n && n > 0 ? `point ${n}` : `point « ${titre.replace(/\$([^$]+)\$/g, '$1')} »`
  return majuscule ? `P${t.slice(1)}` : t
}

/** Ce qui tient lieu de numéro dans une liste « points 2, 3 et … » : le numéro, ou « « titre » » (point masqué, 0). */
export function nomNumero(n: number | null | undefined, titre: string): string {
  return n && n > 0 ? String(n) : `« ${titre.replace(/\$([^$]+)\$/g, '$1')} »`
}

/** « 3. » devant un titre, rien pour un point masqué. */
export function prefixeNumero(section: Pick<ChapterSection, 'number'>): string {
  return section.number > 0 ? `${section.number}. ` : ''
}

/** Numéro affiché d'une section d'une vue : `null` si le point est masqué (sans numéro). */
export function numeroVue(section: Pick<ChapterSection, 'number'>): number | null {
  return section.number > 0 ? section.number : null
}

const cacheNumeros = new WeakMap<object, WeakMap<ReglagePoints, Map<string, number | null>>>()

/**
 * LA numérotation des points : numéro AFFICHÉ de chaque section (id → numéro, `null` = masqué). Sans réglage : numéros
 * du site. Avec un réglage : les points VISIBLES numérotés 1, 2, 3… dans l'ordre du professeur (mêmes règles que
 * `sectionsDansMonOrdre` : absents à la fin, id inconnu ignoré, jamais tous masqués).
 */
export function numerotationPoints(chapitre: { sections: readonly Pick<ChapterSection, 'id' | 'number'>[] }, reglage: ReglagePoints | null | undefined): Map<string, number | null> {
  if (!reglage) return new Map(chapitre.sections.map((s) => [s.id, s.number]))
  let parReglage = cacheNumeros.get(chapitre.sections)
  const deja = parReglage?.get(reglage)
  if (deja) return deja
  const masques = masquesEffectifs(chapitre.sections, reglage)
  const res = new Map<string, number | null>()
  let n = 0
  for (const s of sectionsDansMonOrdre({ sections: [...chapitre.sections] }, reglage, { avecMasques: true })) res.set(s.id, masques.has(s.id) ? null : ++n)
  if (!parReglage) cacheNumeros.set(chapitre.sections, (parReglage = new WeakMap()))
  parReglage.set(reglage, res)
  return res
}

/** Numéro affiché d'un point (`null` : masqué, ou id inconnu). Sans réglage : `section.number`. */
export function numeroAffichePoint(chapitre: { sections: readonly Pick<ChapterSection, 'id' | 'number'>[] }, sectionId: string, reglage: ReglagePoints | null | undefined): number | null {
  return numerotationPoints(chapitre, reglage).get(sectionId) ?? null
}

/** Table « numéro du site → numéro affiché » (`null` = masqué) : traduction des renvois « (cours, point 4) ». */
export function siteVersProf(chapitre: { sections: readonly Pick<ChapterSection, 'id' | 'number'>[] }, reglage: ReglagePoints | null | undefined): Map<number, number | null> {
  const num = numerotationPoints(chapitre, reglage)
  return new Map(chapitre.sections.map((s) => [s.number, num.get(s.id) ?? null]))
}

/** Table des renvois « (cours, point 4) » d'un chapitre (`traductionRenvoisCours.ts`) : numéro du site → affiché, titres. */
export function tableRenvoisDe(chapitre: Pick<ChapterContent, 'levelSlug' | 'slug' | 'sections'>, ordre: OrdrePoints | null | undefined): { numeros: Map<number, number | null>; titres: Map<number, string> } {
  return {
    numeros: siteVersProf(chapitre, reglagePointsDe(ordre, chapitre)),
    titres: new Map(chapitre.sections.map((s) => [s.number, (s.titreCourt ?? s.title).replace(/\$([^$]+)\$/g, '$1')])),
  }
}

/** Vrai si la numérotation est celle du site (aucun numéro ni titre à changer). */
export function estNumerotationDuSite(chapitre: { sections: readonly Pick<ChapterSection, 'id' | 'number'>[] }, reglage: ReglagePoints | null | undefined): boolean {
  if (!reglage) return true
  const num = numerotationPoints(chapitre, reglage)
  return chapitre.sections.every((s) => num.get(s.id) === s.number)
}

const cacheVues = new WeakMap<object, WeakMap<ReglagePoints, Map<string, unknown>>>()

/** Le chapitre vu dans l'ordre (même objet sans réglage) : sections rangées (masquées retirées pour l'élève), numéros
 * AFFICHÉS dans `number` (0 = masqué, sans numéro), renvois du texte (`[[#…]]`) résolus avec ces numéros. */
export function chapitreDansMonOrdre<C extends ChapitreSections>(chapitre: C, ordre: OrdrePoints | null | undefined, options: { avecMasques: boolean }): C {
  const reglage = reglagePointsDe(ordre, chapitre)
  if (!reglage) return chapitre
  let parReglage = cacheVues.get(chapitre)
  const cle = String(options.avecMasques)
  const deja = parReglage?.get(reglage)?.get(cle)
  if (deja) return deja as C
  const sections = sectionsDansMonOrdre(chapitre, reglage, options)
  let vue: C
  if (estNumerotationDuSite(chapitre, reglage)) vue = sections === chapitre.sections ? chapitre : { ...chapitre, sections }
  else {
    const num = numerotationPoints(chapitre, reglage)
    const renvoyes = renvoisNumerotes(chapitre, (id) => num.get(id) ?? null)
    const parId = new Map(renvoyes.sections.map((s) => [s.id, s]))
    vue = { ...renvoyes, sections: sections.map((s) => ({ ...parId.get(s.id)!, number: num.get(s.id) ?? 0, numeroSite: s.number })) }
  }
  if (!parReglage) cacheVues.set(chapitre, (parReglage = new WeakMap()))
  const m = parReglage.get(reglage) ?? new Map<string, unknown>()
  m.set(cle, vue)
  parReglage.set(reglage, m)
  return vue
}

/** Réglage à enregistrer pour un chapitre : `null` si c'est l'ordre du site sans masque ; sinon l'ordre COMPLET (ids du
 * chapitre seulement, sans doublon, absents ajoutés à la fin) et les masques connus (jamais tous). */
export function reglageNormalise(chapitre: Pick<ChapterContent, 'sections'>, ordre: string[], masques: Iterable<string>): ReglagePoints | null {
  const ids = chapitre.sections.map((s) => s.id)
  const connus = new Set(ids)
  const liste = [...new Set(ordre)].filter((id) => connus.has(id))
  for (const id of ids) if (!liste.includes(id)) liste.push(id)
  let m = [...new Set(masques)].filter((id) => connus.has(id))
  if (m.length >= liste.length) m = []
  m.sort((a, b) => liste.indexOf(a) - liste.indexOf(b))
  const memeOrdre = liste.every((id, i) => id === ids[i])
  return memeOrdre && m.length === 0 ? null : { ordre: liste, masques: m }
}

/** Vrai si l'ordre (ids) est celui du site. */
export function estOrdreDuSitePoints(chapitre: Pick<ChapterContent, 'sections'>, ordre: string[]): boolean {
  return chapitre.sections.length === ordre.length && chapitre.sections.every((s, i) => s.id === ordre[i])
}

/** « points : votre ordre, 2 masqués » (carte du profil) ; `null` sans réglage. */
export function resumeReglagePoints(chapitre: Pick<ChapterContent, 'sections'>, reglage: ReglagePoints | null | undefined): string | null {
  if (!reglage) return null
  const n = masquesEffectifs(chapitre.sections, reglage).size
  const ordre = !estOrdreDuSitePoints(chapitre, sectionsDansMonOrdre(chapitre, reglage, { avecMasques: true }).map((s) => s.id))
  const morceaux = [ordre ? 'votre ordre' : 'ordre du site', ...(n ? [`${n} masqué${n > 1 ? 's' : ''}`] : [])]
  return `points : ${morceaux.join(', ')}`
}

/** Ce que le carnet publie avec la page d'une classe de ce niveau : les réglages des chapitres DE CETTE ANNÉE seulement. */
export function pointsPublies(niveau: string | null | undefined, ordre: OrdrePoints | null | undefined = ordrePointsCourant()): OrdrePoints | undefined {
  if (!niveau || !ordre) return undefined
  const res: OrdrePoints = {}
  for (const [cle, r] of Object.entries(ordre)) if (cle.startsWith(`${niveau}/`)) res[cle] = r
  return Object.keys(res).length ? res : undefined
}

/* ------------------------------------------------------------- ordre du professeur connecté */

/** `sans-compte` : visiteur, élève ; `chargement` ; `absente` : 0023 pas appliquée (ordre du site) ; `active` (ordre `null`
 * = aucun réglage). */
export type EtatOrdrePoints = { etat: 'sans-compte' | 'chargement' | 'absente'; ordre: null } | { etat: 'active'; ordre: OrdrePoints | null }

let courant: EtatOrdrePoints = { etat: 'sans-compte', ordre: null }
const abonnes = new Set<() => void>()

export function etatOrdrePoints(): EtatOrdrePoints {
  return courant
}

/** Ordre des points du professeur connecté (`null` : aucun). */
export function ordrePointsCourant(): OrdrePoints | null {
  return courant.ordre
}

export function definirEtatOrdrePoints(e: EtatOrdrePoints): void {
  courant = e
  recalculerSite()
  for (const f of abonnes) f()
}

function abonner(f: () => void): () => void {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

export function useEtatOrdrePoints(): EtatOrdrePoints {
  return useSyncExternalStore(abonner, etatOrdrePoints, etatOrdrePoints)
}

/* ----------------------------------------------------------- ordre qui s'applique au site */

export type SourceOrdrePoints = 'professeur' | 'classe' | null

export interface OrdrePointsDuSite {
  ordre: OrdrePoints | null
  source: SourceOrdrePoints
}

/** LA règle (pure) : professeur connecté avec un réglage → le sien ; sinon celui de la classe de l'élève ; sinon le site. */
export function ordrePointsQuiSApplique(prof: EtatOrdrePoints, classe: OrdrePoints | null): OrdrePointsDuSite {
  if (prof.etat === 'active' && prof.ordre && Object.keys(prof.ordre).length) return { ordre: prof.ordre, source: 'professeur' }
  if (classe && Object.keys(classe).length) return { ordre: classe, source: 'classe' }
  return { ordre: null, source: null }
}

/** Le chapitre tel que le SITE le montre : professeur → son ordre, points masqués gardés (signalés) ; élève avec le code →
 * l'ordre de la classe, points masqués retirés ; sinon le chapitre tel quel. */
export function chapitreDuSite<C extends ChapitreSections>(chapitre: C, site: OrdrePointsDuSite): C {
  return chapitreDansMonOrdre(chapitre, site.ordre, { avecMasques: site.source !== 'classe' })
}

/** Points masqués à SIGNALER (professeur seulement : l'élève ne les voit pas). */
export function masquesSignales(chapitre: ChapitreSections, site: OrdrePointsDuSite): Set<string> {
  return site.source === 'professeur' ? masquesEffectifs(chapitre.sections, reglagePointsDe(site.ordre, chapitre)) : new Set()
}

let ordreClasse: OrdrePoints | null | undefined
let site: OrdrePointsDuSite = { ordre: null, source: null }
let ecoute = false

function lireClasse(): OrdrePoints | null {
  if (ordreClasse === undefined) ordreClasse = typeof window === 'undefined' ? null : lireOrdrePointsClasseGarde()
  return ordreClasse
}

function recalculerSite(): void {
  const n = ordrePointsQuiSApplique(courant, lireClasse())
  if (n.source !== site.source || JSON.stringify(n.ordre) !== JSON.stringify(site.ordre)) site = n
}

function ecouterClasse(): void {
  if (ecoute || typeof window === 'undefined') return
  ecoute = true
  const relire = () => {
    ordreClasse = lireOrdrePointsClasseGarde()
    const avant = site
    recalculerSite()
    if (site !== avant) for (const f of abonnes) f()
  }
  window.addEventListener(EVENEMENT_ORDRE_CLASSE, relire)
  window.addEventListener('storage', (e) => {
    if (e.key === null || e.key === CLE_ORDRE_POINTS_CLASSE || e.key === CLE_CODE_CLASSE) relire()
  })
}

/** Ordre des points qui s'applique au site en ce moment (et sa source). */
export function ordrePointsDuSite(): OrdrePointsDuSite {
  ecouterClasse()
  if (ordreClasse === undefined) recalculerSite()
  return site
}

function abonnerSite(f: () => void): () => void {
  ecouterClasse()
  return abonner(f)
}

const SANS: OrdrePointsDuSite = { ordre: null, source: null }

/** Ordre des points du site (professeur connecté, sinon classe de l'élève, sinon rien), re-rendu quand il change. Au
 * pré-rendu (`window.__prerendu`) : rien (le DOM pour Google reste celui du site). */
export function useOrdrePointsDuSite(): OrdrePointsDuSite {
  return useSyncExternalStore(abonnerSite, ordrePointsDuSite, () => SANS)
}

/** Pour les tests : oublie la lecture mémorisée de la classe. */
export function relireOrdrePointsClasse(): void {
  ordreClasse = undefined
  recalculerSite()
}
