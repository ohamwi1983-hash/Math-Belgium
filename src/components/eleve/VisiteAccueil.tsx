import { useEffect, useState } from 'react'
import { ATTRIBUT_ANNEE } from '../../lib/anneeAccueil'
import { EVENEMENT_VISITE_ACCUEIL } from '../../lib/guideEleve'
import { Visite, type EtapeVisite } from './Visite'

/** Clé `localStorage` : la visite a été faite ou passée (rien d'autre n'est gardé, rien n'est envoyé). */
export const CLE_VISITE = 'accueil:visite'
/** Événement local : « Revoir la visite guidée » (bulle « ? » de l'accueil). */
export const EVENEMENT_RELANCER_VISITE = EVENEMENT_VISITE_ACCUEIL

const ETAPES: EtapeVisite[] = [
  { cible: 'annees', titre: 'Ton année', texte: 'Choisis ici ton année : ton cours, tes exercices et ton interro suivent ce choix. Il reste sur cet appareil.' },
  { cible: 'portes', titre: 'Trois portes', texte: '« Mon cours » pour lire point par point, « M’entraîner » pour les exercices corrigés, « Préparer mon interro » pour un plan jour par jour.' },
  { cible: 'aide', titre: 'Besoin d’aide ?', texte: 'Touche « ? » sur chaque page : deux phrases te disent à quoi elle sert. « Aa » règle la taille et les couleurs du texte.' },
]

/**
 * Visite FACULTATIVE de l'accueil (trois bulles, maquettes du 27/11/2026) : à la première venue, une fois
 * l'année choisie ; « Passer » à tout moment (Échap aussi), mémorisée sur l'appareil. Bulles non modales,
 * sans voile : la page reste utilisable. Rien au pré-rendu. Mécanique commune : `Visite`.
 */
export function VisiteAccueil() {
  const [anneeChoisie, setAnneeChoisie] = useState(false)
  useEffect(() => {
    const lire = () => setAnneeChoisie(document.documentElement.hasAttribute(ATTRIBUT_ANNEE))
    lire()
    const obs = new MutationObserver(lire)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: [ATTRIBUT_ANNEE] })
    return () => obs.disconnect()
  }, [])
  return <Visite etapes={ETAPES} cle={CLE_VISITE} evenement={EVENEMENT_RELANCER_VISITE} pret={anneeChoisie} />
}
