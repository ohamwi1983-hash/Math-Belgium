/**
 * Annotations de projection gardées dans le COMPTE du professeur (table `projection_annotations`, migration 0020) :
 * une fonction par opération, client Supabase injecté. Une ligne par (professeur, chapitre, classe ou « Sans
 * classe ») ; `version` posée par la base (+1 à chaque écriture) : un envoi filtre sur la version lue, il ne peut
 * jamais écraser une version qu'il n'a pas vue (0 ligne → conflit, réglé par `synchroAnnotations.ts::decider`).
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { traduireAnnotations, valider } from './annotations'
import { decoderTexte, type Encodage, type VersionCompte } from './synchroAnnotations'

type ErreurBrute = { code?: string; message?: string } | null | undefined

/** Table (ou fonction) de 0020 absente : la synchronisation se tait, tout marche comme avant. */
export function migration0020Absente(e: ErreurBrute): boolean {
  if (!e) return false
  const code = String(e.code ?? '')
  return code === 'PGRST205' || code === 'PGRST202' || code === '42P01' || code === '42883' || /schema cache|does not exist/i.test(String(e.message ?? ''))
}

/** Erreur réseau / serveur en veille (on réessaie plus tard) plutôt qu'un refus. */
function estPanne(e: ErreurBrute): boolean {
  if (!e) return false
  const code = String(e.code ?? '')
  return code === '' || code.startsWith('5') || code === 'PGRST301' || /fetch|network|timeout|load failed/i.test(String(e.message ?? ''))
}

export type LectureCompte = { etat: 'absente' } | { etat: 'panne' } | { etat: 'ok'; ligne: VersionCompte | null }

const classeCle = (classeId: string | null) => classeId ?? ''

export async function lireAnnotationsCompte(c: SupabaseClient, uid: string, chapitre: string, classeId: string | null): Promise<LectureCompte> {
  try {
    const { data, error } = await c
      .from('projection_annotations')
      .select('format, donnees, version, maj')
      .eq('prof_id', uid)
      .eq('chapitre', chapitre)
      .eq('classe_cle', classeCle(classeId))
      .maybeSingle()
    if (error) return migration0020Absente(error) ? { etat: 'absente' } : { etat: 'panne' }
    if (!data) return { etat: 'ok', ligne: null }
    const l = data as { format: string; donnees: string; version: number; maj: string }
    const texte = await decoderTexte(l.format, l.donnees)
    let donnees = null
    try {
      donnees = texte === null ? null : traduireAnnotations(valider(JSON.parse(texte)), chapitre)
    } catch {
      donnees = null
    }
    return { etat: 'ok', ligne: { version: Number(l.version) || 1, maj: Date.parse(l.maj) || 0, donnees } }
  } catch {
    return { etat: 'panne' }
  }
}

export type EcritureCompte =
  | { etat: 'ok'; version: number }
  /** La ligne a changé depuis la version lue (ou existe déjà alors qu'on n'en connaissait aucune). */
  | { etat: 'conflit' }
  | { etat: 'absente' }
  | { etat: 'panne' }
  | { etat: 'refus'; message: string }

/**
 * Écrit la version encodée. `base` = version du compte connue de ce navigateur (null : aucune ligne connue → insertion).
 */
export async function ecrireAnnotationsCompte(c: SupabaseClient, uid: string, chapitre: string, classeId: string | null, enc: Encodage, base: number | null): Promise<EcritureCompte> {
  try {
    if (base === null) {
      const { data, error } = await c
        .from('projection_annotations')
        .insert({ chapitre, classe_id: classeId, format: enc.format, donnees: enc.donnees, taille: enc.taille })
        .select('version')
        .single()
      if (error) {
        if (String(error.code) === '23505') return { etat: 'conflit' }
        return traduire(error)
      }
      return { etat: 'ok', version: Number((data as { version: number }).version) || 1 }
    }
    const { data, error } = await c
      .from('projection_annotations')
      .update({ format: enc.format, donnees: enc.donnees, taille: enc.taille })
      .eq('prof_id', uid)
      .eq('chapitre', chapitre)
      .eq('classe_cle', classeCle(classeId))
      .eq('version', base)
      .select('version')
    if (error) return traduire(error)
    const lignes = (data ?? []) as { version: number }[]
    if (lignes.length === 0) return { etat: 'conflit' }
    return { etat: 'ok', version: Number(lignes[0].version) || base + 1 }
  } catch {
    return { etat: 'panne' }
  }
}

function traduire(e: ErreurBrute): EcritureCompte {
  if (migration0020Absente(e)) return { etat: 'absente' }
  if (estPanne(e)) return { etat: 'panne' }
  if (String(e?.code) === '23514') return { etat: 'refus', message: /300/.test(String(e?.message)) ? 'Trop d’annotations gardées dans votre compte (300 chapitres et classes au plus).' : 'Annotations trop volumineuses pour votre compte.' }
  return { etat: 'refus', message: 'Le serveur a refusé l’enregistrement des annotations.' }
}

/**
 * Envoi de dernière chance à la fermeture de la page (`pagehide`) : `fetch(…, { keepalive: true })` — la requête
 * survit à la page, à condition de rester sous 64 Ko. On ne lit pas la réponse : au prochain lancement, le contenu du
 * compte est comparé à celui du navigateur (même empreinte → rien à faire, sinon `decider`).
 */
export function envoyerALaSortie(p: { url: string; cle: string; jeton: string; uid: string; chapitre: string; classeId: string | null; enc: Encodage; base: number | null }): boolean {
  try {
    const entetes = { apikey: p.cle, Authorization: `Bearer ${p.jeton}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }
    if (p.base === null) {
      void fetch(`${p.url}/rest/v1/projection_annotations`, {
        method: 'POST',
        keepalive: true,
        headers: entetes,
        body: JSON.stringify({ chapitre: p.chapitre, classe_id: p.classeId, format: p.enc.format, donnees: p.enc.donnees, taille: p.enc.taille }),
      }).catch(() => undefined)
      return true
    }
    const filtre = new URLSearchParams({ prof_id: `eq.${p.uid}`, chapitre: `eq.${p.chapitre}`, classe_cle: `eq.${classeCle(p.classeId)}`, version: `eq.${p.base}` })
    void fetch(`${p.url}/rest/v1/projection_annotations?${filtre.toString()}`, {
      method: 'PATCH',
      keepalive: true,
      headers: entetes,
      body: JSON.stringify({ format: p.enc.format, donnees: p.enc.donnees, taille: p.enc.taille }),
    }).catch(() => undefined)
    return true
  } catch {
    return false
  }
}
