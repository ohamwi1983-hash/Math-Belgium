/**
 * Écritures du mode correction (administrateur, 0018) : tout passe par `enregistrerVersion` du socle
 * (`lib/correctionsCoursDonnees.ts`), avec l'empreinte et l'origine calculées sur le texte du CODE
 * (`findChapter`, jamais sur le texte corrigé affiché).
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { findChapter } from '../../content/chaptersIndex'
import type { ChapterContent } from '../../content/types'
import { useCompte } from '../../lib/compteContexte'
import {
  cibleAjout,
  cibleMasque,
  cibleModifiable,
  empreinteAncre,
  empreinteTexte,
  lireCibleAjout,
  lireTexte,
  metaBloc,
  prochainRangAjout,
} from '../../lib/correctionsCours'
import { ciblesEcrites, correctionsConnues, enregistrerVersion, ErreurCorrections, type NouvelleVersion } from '../../lib/correctionsCoursDonnees'

export interface Ecriture {
  client: SupabaseClient | null
  auteur: string | null
}

/** Client et identifiant de l'administrateur connecté (le mode correction n'existe que pour lui). */
export function useEcriture(): Ecriture {
  const compte = useCompte()
  return { client: compte.client, auteur: compte.utilisateur?.id ?? null }
}

export function chapitreDuCode(niveau: string, slug: string): ChapterContent {
  const c = findChapter(niveau, slug)
  if (!c) throw new ErreurCorrections('Chapitre introuvable dans le code du site.')
  return c
}

async function ecrire(e: Ecriture, v: NouvelleVersion): Promise<void> {
  if (!e.client || !e.auteur) throw new ErreurCorrections('Session expirée : reconnectez-vous, puis réessayez.')
  await enregistrerVersion(e.client, v, e.auteur)
}

/** Texte du code à une cible (`null` si la cible n'existe plus dans le code). */
export function texteDuCode(niveau: string, slug: string, cible: string): string | null {
  return lireTexte(chapitreDuCode(niveau, slug), cible)
}

/**
 * Nouvelle version d'un texte du code. Valeur égale au texte du code → version `valeur: null` (retour à
 * l'origine). Refuse une cible hors de la liste blanche (titres, figures…).
 */
export async function enregistrerTexte(e: Ecriture, niveau: string, slug: string, cible: string, valeur: string | null): Promise<void> {
  const origine = chapitreDuCode(niveau, slug)
  if (!cibleModifiable(origine, cible)) throw new ErreurCorrections('Ce texte ne se corrige pas ici (il a changé dans le code du site).')
  const code = lireTexte(origine, cible) ?? ''
  await ecrire(e, {
    niveau,
    chapitre: slug,
    cible,
    nature: 'texte',
    empreinte: empreinteTexte(code),
    origine: code,
    valeur: valeur === null || valeur === code ? null : valeur,
  })
}

/** Liste de blocs et indice d'ancrage d'un bloc affiché (pour « Ajouter après » / « Masquer »). */
export function placeDuBloc(bloc: object): { blocs: string; indice: number; ajout: boolean; masque: boolean; cible: string } | null {
  const meta = metaBloc(bloc)
  if (!meta) return null
  if (meta.ajout) {
    const a = lireCibleAjout(meta.chemin)
    return a ? { blocs: a.blocs, indice: a.apres, ajout: true, masque: false, cible: meta.chemin } : null
  }
  const m = /^(.*\/blocks)\/(\d+)$/.exec(meta.chemin)
  if (!m || !/^(intro|s:[^/]+)\/blocks$/.test(m[1])) return null
  return { blocs: m[1], indice: Number(m[2]), ajout: false, masque: !!meta.masque, cible: meta.chemin }
}

/** Paragraphe ajouté après le bloc `apres` (−1 = au début) d'une liste de blocs de premier niveau. */
export async function ajouterParagraphe(e: Ecriture, niveau: string, slug: string, blocs: string, apres: number, valeur: string): Promise<string> {
  const origine = chapitreDuCode(niveau, slug)
  const empreinte = empreinteAncre(origine, blocs, apres)
  if (empreinte === null) throw new ErreurCorrections('Ce bloc n’existe plus dans le code du site.')
  // Rangs déjà pris : versions connues + toutes les versions en base (un ajout supprimé garde son rang).
  let ecrites: { cible: string }[] = []
  if (e.client) {
    try {
      ecrites = await ciblesEcrites(e.client, niveau, slug)
    } catch (err) {
      if (err instanceof ErreurCorrections && err.tableAbsente) throw err
      /* lecture impossible : les versions connues suffisent */
    }
  }
  const rang = prochainRangAjout([...correctionsConnues(niveau, slug), ...ecrites], blocs, apres)
  const cible = cibleAjout(blocs, apres, rang)
  await ecrire(e, { niveau, chapitre: slug, cible, nature: 'ajout', empreinte, origine: null, valeur })
  return cible
}

/** Nouvelle version d'un paragraphe ajouté (`null` = le supprimer). */
export async function modifierAjout(e: Ecriture, niveau: string, slug: string, cible: string, valeur: string | null): Promise<void> {
  const a = lireCibleAjout(cible)
  if (!a) throw new ErreurCorrections('Paragraphe ajouté introuvable.')
  const empreinte = empreinteAncre(chapitreDuCode(niveau, slug), a.blocs, a.apres)
  if (empreinte === null) throw new ErreurCorrections('Le bloc où ce paragraphe était ajouté n’existe plus dans le code du site.')
  await ecrire(e, { niveau, chapitre: slug, cible, nature: 'ajout', empreinte, origine: null, valeur })
}

/** Masquer (`true`) ou réafficher (`false` : retour à l'origine, `valeur: null`) un bloc de premier niveau. */
export async function masquerBloc(e: Ecriture, niveau: string, slug: string, blocs: string, indice: number, masquer: boolean): Promise<void> {
  const empreinte = empreinteAncre(chapitreDuCode(niveau, slug), blocs, indice)
  if (empreinte === null) throw new ErreurCorrections('Ce bloc n’existe plus dans le code du site.')
  await ecrire(e, { niveau, chapitre: slug, cible: cibleMasque(blocs, indice), nature: 'masquer', empreinte, origine: null, valeur: masquer ? 'oui' : null })
}

/** Message à afficher pour une erreur d'écriture (0018 absente comprise). */
export function messageErreur(err: unknown): string {
  if (err instanceof ErreurCorrections) return err.message
  return err instanceof Error && err.message ? `Enregistrement impossible : ${err.message}` : 'Enregistrement impossible.'
}

// ---------------------------------------------------------------------------------------------------------------
// Brouillons (sur l'appareil, tant que rien n'est enregistré)
// ---------------------------------------------------------------------------------------------------------------

const cleBrouillon = (niveau: string, slug: string, cible: string) => `correction:brouillon:${niveau}/${slug}|${cible}`

export function lireBrouillon(niveau: string, slug: string, cible: string): string | null {
  try {
    return localStorage.getItem(cleBrouillon(niveau, slug, cible))
  } catch {
    return null
  }
}

export function ecrireBrouillon(niveau: string, slug: string, cible: string, texte: string | null): void {
  try {
    if (texte === null) localStorage.removeItem(cleBrouillon(niveau, slug, cible))
    else localStorage.setItem(cleBrouillon(niveau, slug, cible), texte)
  } catch {
    /* stockage plein ou bloqué : sans conséquence */
  }
}

/** « 01/12 » d'une date ISO (heure de l'appareil). */
export function dateCourte(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** « 01/12/2026 · 14 h 32 ». */
export function dateLongue(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${dateCourte(iso)}/${d.getFullYear()} · ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`
}
