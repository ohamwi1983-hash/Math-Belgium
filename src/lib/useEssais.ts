import { useEffect, useState } from 'react'
import { EVENEMENT_SUIVI, lireEssais } from './suiviEssais'

type Stock = ReturnType<typeof lireEssais>

const auPrerendu = () => typeof window !== 'undefined' && !!(window as { __prerendu?: boolean }).__prerendu

/**
 * Essais des générateurs gardés sur l'appareil (« Ma progression », `suivi:essais:v1`), en LECTURE seule, relus quand un
 * essai est noté (même onglet : `suivi:modifie` ; autre onglet : `storage` ; retour sur la page : `focus`).
 * `null` pendant le pré-rendu : la page pré-rendue ne montre aucun état (« nouveau » partout serait faux pour l'élève).
 */
export function useEssais(): Stock | null {
  const [essais, setEssais] = useState<Stock | null>(() => (auPrerendu() ? null : lireEssais()))
  useEffect(() => {
    if (auPrerendu()) return
    const relire = () => setEssais(lireEssais())
    window.addEventListener(EVENEMENT_SUIVI, relire)
    window.addEventListener('storage', relire)
    window.addEventListener('focus', relire)
    return () => {
      window.removeEventListener(EVENEMENT_SUIVI, relire)
      window.removeEventListener('storage', relire)
      window.removeEventListener('focus', relire)
    }
  }, [])
  return essais
}
