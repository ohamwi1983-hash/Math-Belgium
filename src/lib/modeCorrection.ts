import { useSyncExternalStore } from 'react'
import { estConnecteActif, useCompte } from './compteContexte'

/**
 * Mode correction (administrateur seul, 0018) : ouvert par « Corriger ce texte » (Alt + C) en tête d'un point, fermé
 * par « Terminer les corrections ». État de l'onglet (`sessionStorage`) : il survit à un rechargement, pas à la
 * fermeture de l'onglet. Hors administrateur connecté, `useModeCorrection()` est toujours faux.
 */

const CLE = 'mode-correction'
const abonnes = new Set<() => void>()

function lire(): boolean {
  try {
    return sessionStorage.getItem(CLE) === '1'
  } catch {
    return false
  }
}

let actif = typeof window !== 'undefined' ? lire() : false

export function definirModeCorrection(v: boolean): void {
  actif = v
  try {
    if (v) sessionStorage.setItem(CLE, '1')
    else sessionStorage.removeItem(CLE)
  } catch {
    /* sans conséquence */
  }
  for (const f of abonnes) f()
}

function abonner(f: () => void): () => void {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

/** Vrai si le visiteur est l'administrateur connecté (compte actif). */
export function useEstAdmin(): boolean {
  const compte = useCompte()
  return estConnecteActif(compte) && compte.profil.est_admin === true
}

/** Mode correction ouvert ET administrateur connecté. */
export function useModeCorrection(): boolean {
  const ouvert = useSyncExternalStore(abonner, () => actif, () => false)
  return useEstAdmin() && ouvert
}
