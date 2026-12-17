/**
 * Panneau de conception, coffre et fiche du carnet — accès aux données du « document en cours » (client injecté, comme
 * `compteDonnees.ts`) : classes du carnet (liste « Classe » en haut du panneau), versions d'un document (table
 * `plans_versions`, migration 0021), documents rattachés à une évaluation annoncée (filtre jsonb sur
 * `plans.contenu->rattachement`, AUCUNE migration).
 *
 * 0021 pas appliquée (table inconnue) : `{ actif: false }`, jamais d'exception — « Enregistrer » met quand même le
 * document à jour, sans version, et le site le dit (`MESSAGE_0021`). Carnet (0002) absent : aucune classe proposée.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { ErreurCompte, mettreAJourPlanCoffre, type PlanCoffre } from './compteDonnees'
import type { PlanDocument } from './evaluationLocal'
import { lireRattachement, type RattachementDocument } from './documentConception'

/** Colonne `classes.archivee_le` (0024) inconnue : migration pas appliquée (même règle que `carnetDonnees.ts`, recopiée
 * ici pour ne pas tirer le carnet dans le panneau). */
function colonne0024Absente(e: unknown): boolean {
  const err = (e ?? {}) as { code?: string; message?: string }
  return /archivee_le/i.test(err.message ?? '') && (err.code === '42703' || err.code === 'PGRST204' || /does not exist|schema cache|could not find/i.test(err.message ?? ''))
}

export const MESSAGE_0021 =
  'Pour garder les versions de vos documents, appliquez la migration 0021 : dans Supabase, SQL Editor → New query → collez tout le fichier supabase/migrations/0021_versions_documents.sql → Run. En attendant, le document est bien enregistré (sans historique).'

type Lecture<T> = { actif: false } | ({ actif: true } & T)

/** Erreur « table absente » (migration pas encore collée). */
export function tableAbsente(e: unknown): boolean {
  const err = (e ?? {}) as { code?: string; message?: string }
  return err.code === 'PGRST205' || err.code === '42P01' || err.code === 'PGRST202' || /schema cache|does not exist/i.test(err.message ?? '')
}

/* ------------------------------------------------------------------------------------------- classes */

export interface ClasseConception {
  id: string
  nom: string
  niveau: string | null
}

/** Classes du carnet du QUOTIDIEN (le panneau met d'abord celles de l'année choisie) : les classes archivées (0024) ne
 * sont pas proposées ; sans 0024 (colonne inconnue), relues sans la colonne. */
export async function listerClassesConception(c: SupabaseClient): Promise<Lecture<{ classes: ClasseConception[] }>> {
  let res: { data: unknown; error: unknown } = await c.from('classes').select('id, nom, niveau, archivee_le').order('nom', { ascending: true })
  if (res.error && colonne0024Absente(res.error)) res = await c.from('classes').select('id, nom, niveau').order('nom', { ascending: true })
  if (res.error) {
    if (tableAbsente(res.error)) return { actif: false }
    throw new ErreurCompte(res.error)
  }
  return { actif: true, classes: ((res.data ?? []) as (ClasseConception & { archivee_le?: string | null })[]).filter((x) => !x.archivee_le).map((x) => ({ id: x.id, nom: x.nom, niveau: x.niveau ?? null })) }
}

/** Toutes les classes du carnet, archivées comprises (filtre « Classe » de Mes documents, 17/12/2026) : une classe de
 * l'an passé (0024) est marquée par `archivee` et son année scolaire. Sans 0024 : aucune n'est archivée ; carnet (0002)
 * absent : aucune classe (les noms gardés dans les documents suffisent au filtre). */
export interface ClasseCoffre {
  id: string
  nom: string
  archivee: boolean
  annee: string | null
}

export async function listerClassesCoffre(c: SupabaseClient): Promise<ClasseCoffre[]> {
  let res: { data: unknown; error: unknown } = await c.from('classes').select('id, nom, archivee_le, annee_scolaire').order('nom', { ascending: true })
  if (res.error && colonne0024Absente(res.error)) res = await c.from('classes').select('id, nom').order('nom', { ascending: true })
  if (res.error) {
    if (tableAbsente(res.error)) return []
    throw new ErreurCompte(res.error)
  }
  return ((res.data ?? []) as { id: string; nom: string; archivee_le?: string | null; annee_scolaire?: string | null }[]).map((x) => ({ id: x.id, nom: x.nom, archivee: !!x.archivee_le, annee: x.annee_scolaire ?? null }))
}

/** Classes proposées pour une année : celles de cette année (ou sans année) ; aucune → toutes. */
export function classesDeLAnnee(classes: ClasseConception[], levelSlug: string | null): ClasseConception[] {
  const siennes = classes.filter((x) => !x.niveau || x.niveau === levelSlug)
  return siennes.length > 0 ? siennes : classes
}

/* ------------------------------------------------------------------------------------------ versions */

export type MotifVersion = 'enregistrement' | 'creation' | 'retour' | 'rattrapage'

export interface VersionPlan {
  id: string
  numero: number
  enregistre_le: string
  motif: MotifVersion
  titre: string
}

const TABLE_VERSIONS = 'plans_versions'

/** Versions d'un document (la plus récente d'abord), sans leur contenu. */
export async function listerVersions(c: SupabaseClient, planId: string): Promise<Lecture<{ versions: VersionPlan[] }>> {
  const res = await c.from(TABLE_VERSIONS).select('id, numero, enregistre_le, motif, titre').eq('plan_id', planId).order('numero', { ascending: false })
  if (res.error) {
    if (tableAbsente(res.error)) return { actif: false }
    throw new ErreurCompte(res.error)
  }
  return { actif: true, versions: (res.data ?? []) as VersionPlan[] }
}

/** Garde une version (numéro et date posés par la base, 10 au plus : la plus ancienne part). `null` sans 0021. */
export async function ajouterVersion(c: SupabaseClient, planId: string, titre: string, contenu: PlanDocument, motif: MotifVersion): Promise<VersionPlan | null> {
  const res = await c.from(TABLE_VERSIONS).insert({ plan_id: planId, titre: titre.trim().slice(0, 200) || 'Document', contenu, motif }).select('id, numero, enregistre_le, motif, titre').single()
  if (res.error) {
    if (tableAbsente(res.error)) return null
    throw new ErreurCompte(res.error)
  }
  return res.data as VersionPlan
}

/** « Revenir à cette version » : le document reprend le contenu et le titre de la version, une nouvelle version
 * « retour » est gardée, et la copie figée des questions (0019, qui correspondait à l'autre version) est retirée — la
 * fiche propose alors « Figer les questions » (mêmes graines, donc mêmes exercices). */
export async function revenirAVersion(c: SupabaseClient, planId: string, versionId: string): Promise<PlanCoffre> {
  const lu = await c.from(TABLE_VERSIONS).select('contenu, titre').eq('id', versionId).maybeSingle()
  if (lu.error) throw new ErreurCompte(lu.error)
  const v = lu.data as { contenu: PlanDocument; titre: string } | null
  if (!v) throw new Error('Version introuvable : elle a peut-être été remplacée par une plus récente (10 au plus).')
  const plan = await mettreAJourPlanCoffre(c, planId, v.titre, v.contenu)
  await ajouterVersion(c, planId, v.titre, v.contenu, 'retour')
  const fig = await c.from('plans_questions_figees').delete().eq('plan_id', planId)
  if (fig.error && !tableAbsente(fig.error)) throw new ErreurCompte(fig.error)
  return plan
}

/* --------------------------------------------------------------- documents rattachés à une évaluation */

export interface DocumentRattache {
  id: string
  type: string
  titre: string
  modifie_le: string
  rattachement: RattachementDocument
}

/** Documents du coffre rattachés à une évaluation annoncée (le principal d'abord, puis les rattrapages, du plus
 * récent au plus ancien). Seules les lignes qui correspondent sont lues (filtre jsonb côté serveur). */
export async function documentsDeLEvenement(c: SupabaseClient, evenementId: string): Promise<DocumentRattache[]> {
  const res = await c.from('plans').select('id, type, titre, modifie_le, contenu').eq('contenu->rattachement->>evenementId', evenementId).order('modifie_le', { ascending: false })
  if (res.error) throw new ErreurCompte(res.error)
  return ((res.data ?? []) as { id: string; type: string; titre: string; modifie_le: string; contenu: { rattachement?: unknown } }[])
    .map((p) => ({ id: p.id, type: p.type, titre: p.titre, modifie_le: p.modifie_le, rattachement: lireRattachement(p.contenu?.rattachement) ?? {} }))
    .filter((p) => p.rattachement.evenementId === evenementId)
    .sort((a, b) => Number(a.rattachement.role === 'rattrapage') - Number(b.rattachement.role === 'rattrapage'))
}
