/**
 * « Mon ordre des chapitres » (décision du 25/11/2026, `supabase/migrations/0011_ordre_chapitres.sql`).
 *
 * Deux règles, une seule source pour tout le site :
 * - ce que voient les ÉLÈVES (documents imprimés et Word, diapositives, export du cours, page de
 *   classe, texte pour l'agenda scolaire, assistant élève) ne porte JAMAIS le numéro de chapitre du
 *   site : le titre seul, ou le numéro du PROFESSEUR s'il a rangé les chapitres de cette année
 *   (`numeroAffiche`, `libelleChapitre`) ;
 * - les outils du professeur (carnet, coffre, page de conception) rangent les chapitres dans SON
 *   ordre (`chapitresDansMonOrdre`) et montrent son numéro, à défaut celui du site comme simple
 *   repère (`numeroRepere`).
 *
 * Un chapitre absent du rangement (ajouté au site plus tard) vient à la fin, dans l'ordre du site ;
 * un slug inconnu du rangement (chapitre retiré) est ignoré.
 *
 * L'ordre du professeur connecté est gardé ici (`ordreCourant`, lu par `CompteProvider`) : les
 * modules de documents, purs et sans React, le lisent sans qu'on l'injecte partout. Visiteur, élève
 * ou migration absente : `null` → ordre du site, titres seuls.
 *
 * Troisième règle (décision du professeur du 11/12/2026, « votre ordre + vos numéros ») : le SITE
 * (accueil, page de chapitre à l'écran, recherche, M'entraîner, Ma progression, plan de révision)
 * suit `ordreDuSite()` = l'ordre du professeur connecté s'il en a un, sinon celui de la classe dont
 * l'élève a gardé le code (publié avec la page de classe, 0022, gardé sur l'appareil :
 * `pageClasse.ts::lireOrdreClasseGarde`), sinon `null` (ordre et numéros du site). Une année rangée
 * s'affiche dans cet ordre, numérotée 1, 2, 3… (`numeroDuSite` ; titres seuls si « Ne pas numéroter ») ;
 * une année non rangée garde l'ordre et les numéros du site. Le visiteur sans compte ni code : rien ne
 * change. Les documents gardent `numeroAffiche` (ordre du professeur connecté seulement).
 */
import { useSyncExternalStore } from 'react'
import { LEVELS } from '../content/chaptersIndex'
import type { ChapterContent } from '../content/types'
import { CLE_CODE_CLASSE, CLE_ORDRE_CLASSE, EVENEMENT_ORDRE_CLASSE, lireOrdreClasseGarde, type OrdrePublie } from './pageClasse'

/** Rangement par année : `{ "4e": ["geometrie-dans-espace", …], … }` ; une année absente = ordre du site. */
export type RangementChapitres = Partial<Record<string, string[]>>

export interface OrdreChapitres {
  niveaux: RangementChapitres
  /** Faux : « Ne pas numéroter mes documents » (titre seul même avec un ordre réglé). */
  numeroter: boolean
}

/** Ce dont les fonctions ont besoin d'un chapitre (un `ChapterContent` convient). */
export interface ChapitreRepere {
  slug: string
  levelSlug: string
  title: string
  chapterNumber: number
}

export const NIVEAUX_MAX = 8
export const CHAPITRES_MAX = 40
const MOTIF_NIVEAU = /^[a-z0-9][a-z0-9-]{0,19}$/
const MOTIF_SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/

/** Lecture TOLÉRANTE de la colonne (même règle que la contrainte SQL `ordre_chapitres_valide`) :
 * tout ce qui ne la respecte pas est ignoré, jamais une erreur. */
export function lireRangement(brut: unknown): RangementChapitres {
  const res: RangementChapitres = {}
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return res
  let n = 0
  for (const [niveau, liste] of Object.entries(brut as Record<string, unknown>)) {
    if (n >= NIVEAUX_MAX) break
    if (!MOTIF_NIVEAU.test(niveau) || !Array.isArray(liste) || liste.length === 0 || liste.length > CHAPITRES_MAX) continue
    const slugs = liste.filter((s): s is string => typeof s === 'string' && MOTIF_SLUG.test(s))
    if (slugs.length !== liste.length || new Set(slugs).size !== slugs.length) continue
    res[niveau] = slugs
    n++
  }
  return res
}

/** Vrai si le professeur a rangé les chapitres de cette année. */
export function ordreRegle(levelSlug: string, ordre: OrdreChapitres | null | undefined): boolean {
  return !!ordre && (ordre.niveaux[levelSlug]?.length ?? 0) > 0
}

/** Chapitres d'une année dans l'ordre du professeur (ordre du site sans rangement) ; absents du
 * rangement → à la fin, dans l'ordre du site. */
export function chapitresDansMonOrdre<C extends ChapitreRepere>(levelSlug: string, ordre: OrdreChapitres | null | undefined, chapitres?: C[]): C[] {
  const site = (chapitres ?? (LEVELS.find((l) => l.slug === levelSlug)?.chapters as unknown as C[] | undefined) ?? []).slice()
  const liste = ordre?.niveaux[levelSlug]
  if (!liste || liste.length === 0) return site
  const rang = new Map(liste.map((s, i) => [s, i]))
  return site
    .map((c, i) => ({ c, i }))
    .sort((a, b) => (rang.get(a.c.slug) ?? CHAPITRES_MAX + a.i) - (rang.get(b.c.slug) ?? CHAPITRES_MAX + b.i))
    .map((x) => x.c)
}

/** Rang (1, 2…) du chapitre dans l'ordre du professeur, `null` sans rangement de cette année. */
function rangProfesseur(chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined): number | null {
  if (!ordreRegle(chapitre.levelSlug, ordre)) return null
  const i = chapitresDansMonOrdre(chapitre.levelSlug, ordre).findIndex((c) => c.slug === chapitre.slug)
  return i < 0 ? null : i + 1
}

/** Numéro imprimé sur ce que voient les élèves : celui du professeur (ordre réglé pour cette année,
 * documents numérotés), sinon `null` (titre seul). JAMAIS le numéro du site. */
export function numeroAffiche(chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined = ordreCourant()): number | null {
  if (!ordre || !ordre.numeroter) return null
  return rangProfesseur(chapitre, ordre)
}

/** Numéro montré au PROFESSEUR dans ses outils : le sien s'il a rangé l'année, sinon celui du site
 * (simple repère, comme sur le site public). Jamais imprimé côté élève. */
export function numeroRepere(chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined = ordreCourant()): number {
  return rangProfesseur(chapitre, ordre) ?? chapitre.chapterNumber
}

/** « Chapitre 3 — Titre » (numéro du professeur) ou « Titre » — pour tout ce que voient les élèves.
 * `titre` remplace le titre du chapitre (titre en texte brut, titre court…). */
export function libelleChapitre(chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined = ordreCourant(), options: { titre?: string } = {}): string {
  const titre = options.titre ?? chapitre.title
  const n = numeroAffiche(chapitre, ordre)
  return n === null ? titre : `Chapitre ${n} — ${titre}`
}

/** Surtitre d'un document d'un seul chapitre : « 4e · Chapitre 3 — Titre » ou « 4e · Titre ». */
export function surtitreChapitre(niveauLabel: string, chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined = ordreCourant(), options: { titre?: string } = {}): string {
  return `${niveauLabel} · ${libelleChapitre(chapitre, ordre, options)}`
}

/** Préfixe d'un titre de section d'un document multi-chapitres : « 3. Titre » ou « Titre ». */
export function prefixeChapitre(chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined = ordreCourant()): string {
  const n = numeroAffiche(chapitre, ordre)
  return n === null ? chapitre.title : `${n}. ${chapitre.title}`
}

/**
 * Titre de section imprimé (copie, corrigé, Word…). Les plans stockent la forme d'origine,
 * « 8. Titre du chapitre — 2. Section » (numéro du SITE) dès qu'ils couvrent plusieurs chapitres :
 * elle est réécrite AU RENDU (numéro du professeur qui imprime, ou titre seul) — le plan enregistré,
 * partagé ou rouvert par QR ne change pas. Tout autre titre est rendu tel quel.
 */
export function titreSectionImprime(titreSection: string, chapitreSlug: string | undefined, ordre: OrdreChapitres | null | undefined = ordreCourant()): string {
  if (!chapitreSlug) return titreSection
  for (const l of LEVELS) {
    const c = l.chapters.find((x) => x.slug === chapitreSlug)
    if (!c) continue
    const prefixeSite = `${c.chapterNumber}. ${c.title} — `
    if (titreSection.startsWith(prefixeSite)) return `${prefixeChapitre(c, ordre)} — ${titreSection.slice(prefixeSite.length)}`
  }
  return titreSection
}

/** Rangement à enregistrer pour une année (slugs de l'année seulement, sans doublon). */
export function rangementNormalise(levelSlug: string, slugs: string[]): string[] {
  const connus = new Set((LEVELS.find((l) => l.slug === levelSlug)?.chapters ?? []).map((c) => c.slug))
  return [...new Set(slugs)].filter((s) => connus.has(s))
}

/** Vrai si le rangement donne exactement l'ordre du site. */
export function estOrdreDuSite(levelSlug: string, slugs: string[]): boolean {
  const site = (LEVELS.find((l) => l.slug === levelSlug)?.chapters ?? []).map((c) => c.slug)
  return site.length === slugs.length && site.every((s, i) => s === slugs[i])
}

/* ------------------------------------------------------------------ ordre du professeur connecté */

/**
 * `sans-compte` : visiteur, élève, Supabase non configuré ; `chargement` : lecture en cours ;
 * `absente` : migration 0011 pas appliquée (ordre du site, titres seuls) ; `active` : lue (ordre
 * `null` = aucun réglage).
 */
export type EtatOrdreChapitres =
  | { etat: 'sans-compte' | 'chargement' | 'absente'; ordre: null }
  | { etat: 'active'; ordre: OrdreChapitres | null }

let courant: EtatOrdreChapitres = { etat: 'sans-compte', ordre: null }
const abonnes = new Set<() => void>()

export function etatOrdreChapitres(): EtatOrdreChapitres {
  return courant
}

/** Ordre du professeur connecté (`null` : aucun, ordre du site). */
export function ordreCourant(): OrdreChapitres | null {
  return courant.ordre
}

export function definirEtatOrdreChapitres(e: EtatOrdreChapitres): void {
  courant = e
  recalculerSite()
  for (const f of abonnes) f()
}

function abonner(f: () => void): () => void {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** État de l'ordre du professeur connecté, re-rendu quand il change. */
export function useOrdreChapitres(): EtatOrdreChapitres {
  return useSyncExternalStore(abonner, etatOrdreChapitres, etatOrdreChapitres)
}

/* ------------------------------------------------- ordre qui s'applique au site (11/12/2026) */

/** D'où vient l'ordre du site : du professeur connecté, de la classe de l'élève (code gardé), ou du site. */
export type SourceOrdreSite = 'professeur' | 'classe' | null

export interface OrdreDuSite {
  ordre: OrdreChapitres | null
  source: SourceOrdreSite
}

/** Ordre publié avec la page de classe → même forme que l'ordre du professeur (une seule année). */
export function ordreDepuisPublie(o: OrdrePublie): OrdreChapitres {
  return { niveaux: { [o.niveau]: o.chapitres }, numeroter: o.numeroter }
}

/** Ce que le carnet publie avec la page d'une classe de ce niveau : l'ordre complet de l'année (chapitres absents du
 * rangement déjà placés à la fin) si le professeur a rangé cette année, sinon `undefined` (ordre du site). */
export function ordrePublie(niveau: string | null | undefined, ordre: OrdreChapitres | null | undefined = ordreCourant()): OrdrePublie | undefined {
  if (!niveau || !ordre || !ordreRegle(niveau, ordre)) return undefined
  const chapitres = chapitresDansMonOrdre(niveau, ordre).map((c) => c.slug)
  return chapitres.length ? { niveau, chapitres, numeroter: ordre.numeroter } : undefined
}

/** LA règle (pure) : professeur connecté avec un ordre → le sien ; sinon l'ordre de la classe de l'élève ; sinon le site. */
export function ordreQuiSApplique(prof: EtatOrdreChapitres, classe: OrdrePublie | null): OrdreDuSite {
  if (prof.etat === 'active' && prof.ordre) return { ordre: prof.ordre, source: 'professeur' }
  if (classe) return { ordre: ordreDepuisPublie(classe), source: 'classe' }
  return { ordre: null, source: null }
}

/** Chapitres d'une année tels que le SITE les montre (ordre du professeur ou de la classe, sinon du site). */
export function chapitresDuSite<C extends ChapitreRepere = ChapterContent>(levelSlug: string, ordre: OrdreChapitres | null | undefined, chapitres?: C[]): C[] {
  return chapitresDansMonOrdre(levelSlug, ordre, chapitres)
}

/** Numéro montré sur le site : année rangée → le rang (1, 2…) ou `null` (« Ne pas numéroter ») ; sinon celui du site. */
export function numeroDuSite(chapitre: ChapitreRepere, ordre: OrdreChapitres | null | undefined): number | null {
  if (!ordreRegle(chapitre.levelSlug, ordre)) return chapitre.chapterNumber
  return ordre!.numeroter ? rangProfesseur(chapitre, ordre) : null
}

/** Rang (0, 1…) du chapitre dans l'ordre du site, pour trier (chapitre inconnu : à la fin). */
export function rangDuSite(levelSlug: string, slug: string, ordre: OrdreChapitres | null | undefined): number {
  const i = chapitresDansMonOrdre(levelSlug, ordre).findIndex((c) => c.slug === slug)
  return i < 0 ? CHAPITRES_MAX : i
}

let ordreClasse: OrdrePublie | null | undefined
let site: OrdreDuSite = { ordre: null, source: null }
let ecouteClasse = false

function lireClasse(): OrdrePublie | null {
  if (ordreClasse === undefined) ordreClasse = typeof window === 'undefined' ? null : lireOrdreClasseGarde()
  return ordreClasse
}

function recalculerSite(): void {
  const n = ordreQuiSApplique(courant, lireClasse())
  if (n.source !== site.source || JSON.stringify(n.ordre) !== JSON.stringify(site.ordre)) site = n
}

function ecouterClasse(): void {
  if (ecouteClasse || typeof window === 'undefined') return
  ecouteClasse = true
  const relire = () => {
    ordreClasse = lireOrdreClasseGarde()
    const avant = site
    recalculerSite()
    if (site !== avant) for (const f of abonnes) f()
  }
  window.addEventListener(EVENEMENT_ORDRE_CLASSE, relire)
  window.addEventListener('storage', (e) => {
    if (e.key === null || e.key === CLE_ORDRE_CLASSE || e.key === CLE_CODE_CLASSE) relire()
  })
}

/** Ordre qui s'applique au site en ce moment (et sa source). */
export function ordreDuSite(): OrdreDuSite {
  ecouterClasse()
  if (ordreClasse === undefined) recalculerSite()
  return site
}

function abonnerSite(f: () => void): () => void {
  ecouterClasse()
  return abonner(f)
}

/** Ordre du site (professeur connecté, sinon classe de l'élève, sinon `null`), re-rendu quand il change. */
export function useOrdreDuSite(): OrdreDuSite {
  return useSyncExternalStore(abonnerSite, ordreDuSite, ordreDuSite)
}
