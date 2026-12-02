/**
 * « Copie figée des questions » — accès à la table `plans_questions_figees` (migration 0019 ; client
 * injecté, comme `compteDonnees.ts`). Une ligne par enregistrement du coffre (`plan_id`), lue seulement
 * pour la fiche ouverte (`lireFigeesDuPlan`) ; la liste ne lit que les dates (`listerDatesFigees`).
 *
 * 0019 pas appliquée (table inconnue : PGRST205 / 42P01 / « schema cache ») : `{ actif: false }` partout,
 * jamais d'exception — l'enregistrement du plan marche comme avant et le site le dit (`MESSAGE_0019`).
 * Jamais lue par le partage entre collègues (0009) : les documents figés portent l'école et le nom.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { ErreurCompte } from './compteDonnees'
import { lireQuestionsFigees, type QuestionsFigeesStockees } from './questionsFigees'

const TABLE = 'plans_questions_figees'

export const MESSAGE_0019 =
  'Pour garder aussi les questions, appliquez la migration 0019 : dans Supabase, SQL Editor → New query → collez tout le fichier supabase/migrations/0019_questions_figees.sql → Run. En attendant, les réglages et les exercices (mêmes graines) sont bien enregistrés.'

/** Erreur « table absente » (0019 pas encore collée). */
export function figeesAbsentes(e: unknown): boolean {
  const err = (e ?? {}) as { code?: string; message?: string }
  return err.code === 'PGRST205' || err.code === '42P01' || err.code === 'PGRST202' || /schema cache|does not exist/i.test(err.message ?? '')
}

type Lecture<T> = { actif: false } | ({ actif: true } & T)

/** Dates des copies figées de tous les enregistrements (`plan_id` → `fige_le`), sans les données. */
export async function listerDatesFigees(c: SupabaseClient): Promise<Lecture<{ dates: Record<string, string> }>> {
  const res = await c.from(TABLE).select('plan_id, fige_le')
  if (res.error) {
    if (figeesAbsentes(res.error)) return { actif: false }
    throw new ErreurCompte(res.error)
  }
  const dates: Record<string, string> = {}
  for (const l of (res.data ?? []) as { plan_id: string; fige_le: string }[]) dates[l.plan_id] = l.fige_le
  return { actif: true, dates }
}

/** Copie figée d'UN enregistrement (`figees: null` : pas encore figé, ou ligne illisible). */
export async function lireFigeesDuPlan(c: SupabaseClient, planId: string): Promise<Lecture<{ figees: QuestionsFigeesStockees | null }>> {
  const res = await c.from(TABLE).select('fige_le, format, documents, donnees').eq('plan_id', planId).maybeSingle()
  if (res.error) {
    if (figeesAbsentes(res.error)) return { actif: false }
    throw new ErreurCompte(res.error)
  }
  const l = res.data as { fige_le: string; format: string; documents: unknown; donnees: string } | null
  return { actif: true, figees: l ? lireQuestionsFigees({ v: 1, figeLe: l.fige_le, format: l.format, documents: l.documents, donnees: l.donnees }) : null }
}

/** Écrit (ou remplace) la copie figée d'un enregistrement ; renvoie `fige_le` (heure du serveur), ou
 * `null` si 0019 n'est pas appliquée. */
export async function enregistrerFigees(c: SupabaseClient, planId: string, f: QuestionsFigeesStockees): Promise<string | null> {
  const ligne = { plan_id: planId, format: f.format, documents: f.documents, donnees: f.donnees }
  const res = await c.from(TABLE).upsert(ligne, { onConflict: 'plan_id' }).select('fige_le').single()
  if (res.error) {
    if (figeesAbsentes(res.error)) return null
    throw new ErreurCompte(res.error)
  }
  return (res.data as { fige_le: string } | null)?.fige_le ?? f.figeLe
}

/** Recopie la copie figée de `source` sur `cible` (« Dupliquer ») ; sans effet si `source` n'en a pas,
 * si 0019 est absente ou en cas de panne (la copie du plan, elle, est faite). */
export async function copierFigees(c: SupabaseClient, source: string, cible: string): Promise<boolean> {
  try {
    const r = await lireFigeesDuPlan(c, source)
    if (!r.actif || !r.figees) return false
    return (await enregistrerFigees(c, cible, r.figees)) !== null
  } catch {
    return false
  }
}
