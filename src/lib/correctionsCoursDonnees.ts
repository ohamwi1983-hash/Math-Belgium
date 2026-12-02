import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { ChapterContent } from '../content/types'
import { fauxClientDeTest, pointAccesPublic } from './supabase'
import {
  appliquerCorrections,
  type CorrectionPublique,
  type NatureCorrection,
  type ResultatCorrections,
  type VersionCorrection,
} from './correctionsCours'

/**
 * Corrections du cours (migration 0018) — lecture publique, mémoire de l'appareil et écriture par l'administrateur.
 *
 * - Lecture : `corrections_chapitre(niveau, chapitre)` par un `fetch` REST direct (clé PUBLIQUE, sans charger
 *   supabase-js sur une page de cours) ; en test (développement), par le faux client. Jamais pendant le pré-rendu
 *   (`window.__prerendu`) : Google et la page hors connexion gardent le texte du code jusqu'à l'intégration.
 * - Mémoire : dernière liste reçue par chapitre dans `localStorage` (`corrections:<niveau>/<chapitre>`), appliquée
 *   dès le premier rendu (hors connexion = dernière version vue), puis remplacée par la réponse du serveur.
 * - Migration absente, serveur en veille, réseau coupé : le texte du code (ou la dernière version vue), sans message.
 */

const CLE = (niveau: string, chapitre: string) => `corrections:${niveau}/${chapitre}`
const DELAI_MS = 6000

function estPrerendu(): boolean {
  return typeof window !== 'undefined' && !!(window as { __prerendu?: boolean }).__prerendu
}

/** Lecture tolérante d'une liste de corrections (serveur ou mémoire). */
export function lireListeCorrections(brut: unknown): CorrectionPublique[] {
  if (!Array.isArray(brut)) return []
  const r: CorrectionPublique[] = []
  for (const x of brut) {
    if (typeof x !== 'object' || x === null) continue
    const o = x as Record<string, unknown>
    const nature = o.nature
    if (
      typeof o.id === 'string' &&
      typeof o.cible === 'string' &&
      (nature === 'texte' || nature === 'ajout' || nature === 'masquer') &&
      typeof o.empreinte === 'string' &&
      typeof o.valeur === 'string' &&
      typeof o.cree_le === 'string'
    )
      r.push({ id: o.id, cible: o.cible, nature, empreinte: o.empreinte, valeur: o.valeur, cree_le: o.cree_le })
  }
  return r
}

function lireMemoire(niveau: string, chapitre: string): CorrectionPublique[] | null {
  try {
    const brut = localStorage.getItem(CLE(niveau, chapitre))
    return brut ? lireListeCorrections(JSON.parse(brut)) : null
  } catch {
    return null
  }
}

function ecrireMemoire(niveau: string, chapitre: string, liste: CorrectionPublique[]): void {
  try {
    if (liste.length === 0) localStorage.removeItem(CLE(niveau, chapitre))
    else localStorage.setItem(CLE(niveau, chapitre), JSON.stringify(liste))
  } catch {
    /* stockage plein ou bloqué : sans conséquence */
  }
}

/** Corrections en vigueur d'un chapitre (serveur), ou `null` si la lecture a échoué (on garde alors la mémoire). */
export async function lireCorrectionsPubliques(niveau: string, chapitre: string): Promise<CorrectionPublique[] | null> {
  if (estPrerendu()) return null
  const faux = fauxClientDeTest()
  if (faux) {
    const { data, error } = await faux.rpc('corrections_chapitre', { p_niveau: niveau, p_chapitre: chapitre })
    return error ? null : lireListeCorrections(data)
  }
  const acces = pointAccesPublic()
  if (!acces || typeof fetch === 'undefined') return null
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const minuterie = ctrl ? setTimeout(() => ctrl.abort(), DELAI_MS) : null
  try {
    const rep = await fetch(`${acces.url}/rest/v1/rpc/corrections_chapitre`, {
      method: 'POST',
      headers: { apikey: acces.cle, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ p_niveau: niveau, p_chapitre: chapitre }),
      cache: 'no-store',
      signal: ctrl?.signal,
    })
    // 404 = fonction absente (0018 pas encore collée) : aucune correction, rien à signaler.
    if (rep.status === 404) return []
    if (!rep.ok) return null
    return lireListeCorrections(await rep.json())
  } catch {
    return null
  } finally {
    if (minuterie) clearTimeout(minuterie)
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Magasin partagé : une liste par chapitre, relue à la demande (après un enregistrement de l'administrateur)
// ---------------------------------------------------------------------------------------------------------------

const listes = new Map<string, CorrectionPublique[]>()
const demandes = new Map<string, Promise<void>>()
const abonnes = new Set<() => void>()
let version = 0

function signaler(): void {
  version++
  for (const f of abonnes) f()
}

function abonner(f: () => void): () => void {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

function listeConnue(niveau: string, chapitre: string): CorrectionPublique[] {
  const cle = CLE(niveau, chapitre)
  let l = listes.get(cle)
  if (!l) {
    l = lireMemoire(niveau, chapitre) ?? []
    listes.set(cle, l)
  }
  return l
}

/** Relit les corrections du chapitre sur le serveur (une seule demande à la fois par chapitre). */
export function rafraichirCorrections(niveau: string, chapitre: string): Promise<void> {
  const cle = CLE(niveau, chapitre)
  const enCours = demandes.get(cle)
  if (enCours) return enCours
  const p = lireCorrectionsPubliques(niveau, chapitre)
    .then((l) => {
      if (l === null) return
      const avant = listes.get(cle)
      if (avant && JSON.stringify(avant) === JSON.stringify(l)) return
      listes.set(cle, l)
      ecrireMemoire(niveau, chapitre, l)
      signaler()
    })
    .finally(() => demandes.delete(cle))
  demandes.set(cle, p)
  return p
}

/** Liste en vigueur connue (mémoire puis serveur) — pour l'éditeur (rangs d'ajout, état d'un texte). */
export function correctionsConnues(niveau: string, chapitre: string): CorrectionPublique[] {
  return listeConnue(niveau, chapitre)
}

/**
 * Le chapitre avec ses corrections. Sans correction (cas courant) : l'objet d'origine, inchangé. `admin` : mode
 * correction (blocs masqués gardés et marqués, chemins des blocs pour l'éditeur).
 */
export function useChapitreCorrige(chapter: ChapterContent, options: { admin?: boolean } = {}): ResultatCorrections {
  const admin = options.admin === true
  const v = useSyncExternalStore(abonner, () => version, () => 0)
  const [demande, setDemande] = useState(0)
  useEffect(() => {
    void rafraichirCorrections(chapter.levelSlug, chapter.slug)
    const enLigne = () => setDemande((n) => n + 1)
    window.addEventListener('online', enLigne)
    return () => window.removeEventListener('online', enLigne)
  }, [chapter.levelSlug, chapter.slug])
  useEffect(() => {
    if (demande > 0) void rafraichirCorrections(chapter.levelSlug, chapter.slug)
  }, [demande, chapter.levelSlug, chapter.slug])
  return useMemo(
    () => appliquerCorrections(chapter, listeConnue(chapter.levelSlug, chapter.slug), { admin }),
    // `v` : nouvelle liste reçue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapter, admin, v],
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Administrateur (client connecté ; RLS : est_admin)
// ---------------------------------------------------------------------------------------------------------------

export class ErreurCorrections extends Error {
  readonly tableAbsente: boolean
  constructor(message: string, tableAbsente = false) {
    super(message)
    this.tableAbsente = tableAbsente
  }
}

function erreur(e: { code?: string; message?: string } | null): ErreurCorrections {
  const code = e?.code ?? ''
  const msg = e?.message ?? ''
  if (['PGRST205', 'PGRST202', '42P01', '42883'].includes(code) || /schema cache|does not exist/i.test(msg))
    return new ErreurCorrections(
      'Mode correction pas encore activé : collez le fichier 0018_corrections_cours.sql dans Supabase (SQL Editor → coller tout le fichier → Run).',
      true,
    )
  if (code === '42501') return new ErreurCorrections('Seul l’administrateur peut corriger le cours.')
  if (code === '23514') return new ErreurCorrections('Texte refusé par le serveur (trop long ?).')
  if (/fetch|network|failed/i.test(msg)) return new ErreurCorrections('Serveur injoignable : vérifiez la connexion, puis réessayez.')
  return new ErreurCorrections(msg ? `Enregistrement impossible : ${msg}` : 'Enregistrement impossible.')
}

export interface NouvelleVersion {
  niveau: string
  chapitre: string
  cible: string
  nature: NatureCorrection
  empreinte: string
  origine: string | null
  /** NULL : revenir au texte d'origine (ou supprimer l'ajout). */
  valeur: string | null
}

/** Enregistre une nouvelle version (rien n'est jamais écrasé), puis relit les corrections du chapitre. */
export async function enregistrerVersion(c: SupabaseClient, v: NouvelleVersion, auteur: string): Promise<VersionCorrection> {
  const { data, error } = await c
    .from('corrections_cours')
    .insert({ ...v, auteur })
    .select('id, niveau, chapitre, cible, nature, empreinte, origine, valeur, etat, auteur, cree_le')
    .single()
  if (error) throw erreur(error)
  await rafraichirCorrections(v.niveau, v.chapitre)
  return data as VersionCorrection
}

const COLONNES = 'id, niveau, chapitre, cible, nature, empreinte, origine, valeur, etat, auteur, cree_le'

/** Historique d'un texte (plus récent d'abord). */
export async function historiqueCible(c: SupabaseClient, niveau: string, chapitre: string, cible: string): Promise<VersionCorrection[]> {
  const { data, error } = await c
    .from('corrections_cours')
    .select(COLONNES)
    .eq('niveau', niveau)
    .eq('chapitre', chapitre)
    .eq('cible', cible)
    .order('cree_le', { ascending: false })
  if (error) throw erreur(error)
  return (data ?? []) as VersionCorrection[]
}

/** Toutes les versions (onglet « Corrections du cours » de l'administration), plus récentes d'abord. */
export async function listerToutesVersions(c: SupabaseClient): Promise<VersionCorrection[]> {
  const { data, error } = await c.from('corrections_cours').select(COLONNES).order('cree_le', { ascending: false }).limit(5000)
  if (error) throw erreur(error)
  return (data ?? []) as VersionCorrection[]
}

/** Passe des versions à « intégrée » (après « Intègre mes corrections ») ou les remet « active ». */
export async function changerEtat(c: SupabaseClient, ids: string[], etat: 'active' | 'integree'): Promise<void> {
  if (ids.length === 0) return
  const { error } = await c.from('corrections_cours').update({ etat }).in('id', ids)
  if (error) throw erreur(error)
}

/** Versions en vigueur (la plus récente par texte), d'après un historique complet. */
export function versionsEnVigueur(toutes: VersionCorrection[]): VersionCorrection[] {
  const parCle = new Map<string, VersionCorrection>()
  for (const v of toutes) {
    const cle = `${v.niveau}/${v.chapitre}|${v.cible}`
    const avant = parCle.get(cle)
    if (!avant || v.cree_le > avant.cree_le) parCle.set(cle, v)
  }
  return [...parCle.values()]
}

// ---------------------------------------------------------------------------------------------------------------
// Éditeur du mode correction sur la page de chapitre (chantier MC-B)
// ---------------------------------------------------------------------------------------------------------------

/**
 * Corrections en vigueur connues d'un chapitre, relues à chaque nouvelle liste reçue — SANS lancer de lecture
 * (l'éditeur du mode correction : pastilles « corrigé le … », compteur « Mes corrections »).
 */
export function useCorrectionsChapitre(niveau: string, chapitre: string): CorrectionPublique[] {
  useSyncExternalStore(abonner, () => version, () => 0)
  return listeConnue(niveau, chapitre)
}

/**
 * Cibles déjà écrites d'un chapitre (TOUTES les versions, supprimées comprises : administrateur seul). Sert au rang
 * d'un nouveau paragraphe ajouté : un ajout supprimé (`valeur` NULL) n'est plus dans la liste publique, et son rang
 * ne doit pas resservir (le nouveau paragraphe hériterait de son historique).
 */
export async function ciblesEcrites(c: SupabaseClient, niveau: string, chapitre: string): Promise<{ cible: string }[]> {
  const { data, error } = await c.from('corrections_cours').select('cible').eq('niveau', niveau).eq('chapitre', chapitre)
  if (error) throw erreur(error)
  return (data ?? []) as { cible: string }[]
}
