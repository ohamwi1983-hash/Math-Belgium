/**
 * Message passager du mode correction (« Enregistré. Les élèves voient le nouveau texte. [Annuler] », 8 s),
 * affiché par `HoteCorrection`, posé par l'éditeur et les blocs.
 */
import { useSyncExternalStore } from 'react'

export interface Annonce {
  id: number
  texte: string
  /** « Annuler » : remet la version d'avant (une nouvelle version : rien n'est perdu). */
  annuler?: () => Promise<void>
  erreur?: boolean
}

let courante: Annonce | null = null
let n = 0
const abonnes = new Set<() => void>()

export function annoncer(a: Omit<Annonce, 'id'> | null): void {
  courante = a ? { ...a, id: ++n } : null
  for (const f of abonnes) f()
}

export function useAnnonce(): Annonce | null {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f)
      return () => abonnes.delete(f)
    },
    () => courante,
    () => null,
  )
}
