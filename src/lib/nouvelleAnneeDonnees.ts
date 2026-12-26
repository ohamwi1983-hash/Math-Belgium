/**
 * « Passer à la nouvelle année scolaire » (0024) — accès aux données (client injecté, comme `carnetDonnees.ts`) :
 * annotations de projection par classe (pour proposer l'ancienne classe qui en a le plus), reprise des annotations d'une
 * ancienne classe vers une nouvelle, et le passage lui-même (archiver, couper les codes, vider l'horaire, créer).
 *
 * Reprise des annotations : PAR LE SITE, avec les droits et le RLS du professeur (0020) — lecture des lignes de
 * `projection_annotations` de l'ancienne classe, INSERTION pour la nouvelle (une ligne déjà présente : 23505, passée,
 * jamais écrasée). Les cours projetés PUBLIÉS ne sont pas copiés. Dans ce navigateur, les chapitres que le compte n'a
 * pas (0020 absente, ou jamais envoyés) sont copiés aussi (IndexedDB, clé `…@<id>`) ; ceux du compte seront relus par la
 * projection au premier lancement (`synchroCompte.ts::reconcilier` : navigateur vide → version du compte).
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { archiverClasse, ajouterClasse, ErreurCarnet, retirerCasesClasse, viderHoraireSemaine } from './carnetDonnees'
import type { Classe } from './carnet'
import { messageErreur } from './compteValidation'
import { clesAnnotationsLocales, copierAnnotationsLocales } from './projection/annotations'
import { compterAnnotations } from './nouvelleAnnee'
import { estChapitrePreparation } from './projection/preparation'

type ErreurBrute = { code?: string; message?: string } | null | undefined
const absente0020 = (e: ErreurBrute) => !!e && (['PGRST205', 'PGRST202', '42P01'].includes(String(e.code ?? '')) || /schema cache|does not exist/i.test(String(e.message ?? '')))

/** Chapitres annotés par classe (compte + ce navigateur). Une panne ou 0020 absente : ce navigateur seulement. */
export async function annotationsParClasse(c: SupabaseClient, uid: string): Promise<Map<string, number>> {
  let lignes: { classe_cle: string; chapitre: string }[] = []
  try {
    const r = await c.from('projection_annotations').select('classe_cle, chapitre').eq('prof_id', uid)
    if (!r.error) lignes = (r.data ?? []) as { classe_cle: string; chapitre: string }[]
  } catch {
    // panne : ce navigateur seulement
  }
  const locales = await clesAnnotationsLocales().catch(() => [] as string[])
  return compterAnnotations(lignes, locales)
}

/** Chapitres annotés d'UNE classe (page d'une classe archivée) : compte + ce navigateur, triés. */
export async function chapitresAnnotes(c: SupabaseClient, uid: string, classeId: string): Promise<string[]> {
  const chapitres = new Set<string>()
  try {
    const r = await c.from('projection_annotations').select('chapitre').eq('prof_id', uid).eq('classe_cle', classeId)
    if (!r.error) for (const l of (r.data ?? []) as { chapitre: string }[]) if (!estChapitrePreparation(l.chapitre)) chapitres.add(l.chapitre)
  } catch {
    // panne : ce navigateur seulement
  }
  for (const k of await clesAnnotationsLocales().catch(() => [] as string[])) {
    const r = /^(.+)@([0-9a-f-]{36})$/i.exec(k)
    if (r && r[2] === classeId) chapitres.add(r[1])
  }
  return [...chapitres].sort()
}

/** Reprend les annotations de projection de `ancienne` pour `nouvelle` : compte puis ce navigateur. Nombre de chapitres
 * repris (sans double compte). */
export async function reprendreAnnotations(c: SupabaseClient, uid: string, ancienne: string, nouvelle: string): Promise<number> {
  const repris = new Set<string>()
  try {
    const liste = await c.from('projection_annotations').select('chapitre').eq('prof_id', uid).eq('classe_cle', ancienne)
    if (liste.error && !absente0020(liste.error)) throw new ErreurCarnet(liste.error)
    for (const { chapitre } of (liste.data ?? []) as { chapitre: string }[]) {
      // « Ma préparation » (classe NULL) n'appartient à aucune classe : jamais reprise comme un chapitre de classe.
      if (estChapitrePreparation(chapitre)) continue
      // Une ligne à la fois (jusqu'à 2 Mo chacune).
      const l = await c.from('projection_annotations').select('chapitre, format, donnees, taille').eq('prof_id', uid).eq('classe_cle', ancienne).eq('chapitre', chapitre).maybeSingle()
      if (l.error || !l.data) continue
      const d = l.data as { chapitre: string; format: string; donnees: string; taille: number }
      const ins = await c.from('projection_annotations').insert({ chapitre: d.chapitre, classe_id: nouvelle, format: d.format, donnees: d.donnees, taille: d.taille })
      // 23505 : la nouvelle classe a déjà ce chapitre — gardé tel quel (jamais écrasé), compté comme présent.
      if (!ins.error || String((ins.error as ErreurBrute)?.code) === '23505') repris.add(chapitre)
    }
  } catch (ex) {
    if (!(ex instanceof ErreurCarnet)) throw ex
  }
  const locales = await copierAnnotationsLocales(ancienne, nouvelle, repris).catch(() => 0)
  return repris.size + locales
}

/* ----------------------------------------------------------------------- le passage */

export interface PlanNouvelleAnnee {
  /** Classes à archiver, avec leur année scolaire. */
  archiver: { classe: Classe; annee: string; codeActif: boolean }[]
  /** Nouvelles classes ; `annotationsDe` : ancienne classe dont on reprend les annotations. */
  creer: { nom: string; niveau: string | null; ecole_id: string; annotationsDe: string | null }[]
  /** Année des nouvelles classes (« 2027-2028 »). */
  anneeNouvelle: string
}

export interface ResultatNouvelleAnnee {
  archivees: Classe[]
  codesCoupes: number
  horaireVide: boolean
  casesRetirees: number
  creees: { classe: Classe; annotations: number; annotationsDe: string | null }[]
  /** Arrêt en cours de route : ce qui précède est fait. */
  erreur: string | null
}

/**
 * Passe à la nouvelle année : (1) archive les classes choisies (code de la page des élèves coupé, cases de l'horaire
 * retirées — la base le fait aussi), (2) vide l'horaire de la SEMAINE (les grilles des écoles restent), (3) crée les
 * nouvelles classes et reprend leurs annotations. S'arrête à la première erreur et dit ce qui a été fait.
 */
export async function passerNouvelleAnnee(c: SupabaseClient, uid: string, plan: PlanNouvelleAnnee): Promise<ResultatNouvelleAnnee> {
  const res: ResultatNouvelleAnnee = { archivees: [], codesCoupes: 0, horaireVide: false, casesRetirees: 0, creees: [], erreur: null }
  try {
    for (const a of plan.archiver) {
      if (a.codeActif) {
        const r = await c.rpc('couper_code_classe', { p_classe: a.classe.id })
        if (!r.error) res.codesCoupes++
      }
      await archiverClasse(c, a.classe.id, a.annee)
      await retirerCasesClasse(c, a.classe.id)
      res.archivees.push(a.classe)
    }
    res.casesRetirees = await viderHoraireSemaine(c, uid)
    res.horaireVide = true
    for (const n of plan.creer) {
      const classe = await ajouterClasse(c, { nom: n.nom, niveau: n.niveau, ecole_id: n.ecole_id, annee_scolaire: plan.anneeNouvelle })
      const annotations = n.annotationsDe ? await reprendreAnnotations(c, uid, n.annotationsDe, classe.id) : 0
      res.creees.push({ classe, annotations, annotationsDe: n.annotationsDe })
    }
  } catch (ex) {
    res.erreur = messageErreur(ex)
  }
  return res
}
