/**
 * « Les points de l'évaluation du jj/mm » (panneau « Imprimer le chapitre ») : évaluations ANNONCÉES par le professeur
 * (événement « Interrogation » de 0006 + séance d'annonce de 0007 : `evaluation_parties`, `evaluation_evenement`) dont
 * le contenu cite des points de CE chapitre. Lecture seule, avec les fonctions du carnet ; aucune migration. Sans 0006
 * ou 0007 (colonnes / tables absentes) ou en cas de panne : aucune évaluation, le bouton n'apparaît pas.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { chargerAgenda } from '../agendaDonnees'
import { choixDepuisStockage, type SeanceAnnonce } from '../evaluationAnnoncee'

export interface EvaluationDuChapitre {
  id: string
  /** `AAAA-MM-JJ`. */
  date: string
  /** Ids des points (sections) de ce chapitre, dans l'ordre enregistré. */
  points: string[]
}

type LigneSeance = SeanceAnnonce & { evaluation_evenement: string | null }

/** Évaluations à venir (ou du jour) sur ce chapitre avec des points précisés, la plus proche d'abord. */
export async function evaluationsDuChapitre(c: SupabaseClient, niveau: string, slug: string, aujourdhui: string): Promise<EvaluationDuChapitre[]> {
  try {
    const [agenda, res] = await Promise.all([
      chargerAgenda(c),
      c.from('seances').select('niveau, chapitre, evaluation_type, evaluation_parties, evaluation_generateurs, evaluation_evenement').not('evaluation_evenement', 'is', null),
    ])
    if (!agenda.actif || res.error) return []
    const seances = (res.data ?? []) as LigneSeance[]
    const cle = `${niveau}/${slug}`
    const sortie: EvaluationDuChapitre[] = []
    for (const e of agenda.evenements) {
      if (e.type !== 'interrogation' || e.du < aujourdhui) continue
      const s = seances.find((x) => x.evaluation_evenement === e.id)
      if (!s) continue
      const choix = choixDepuisStockage(e, s)
      const points = choix.chapitres.find((ch) => ch.cle === cle)?.points ?? []
      if (points.length > 0) sortie.push({ id: e.id, date: e.du, points })
    }
    return sortie.sort((a, b) => a.date.localeCompare(b.date))
  } catch {
    return []
  }
}
