import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { EVENEMENT_VISITE_ESPACE } from '../../lib/aidesProfesseur'
import { PARAM_VISITE, VISITE_ESPACE } from '../../lib/liensGuide'
import { Visite, type EtapeVisite } from '../eleve/Visite'

/** Clé `localStorage` : la visite du tableau de bord a été faite ou passée (rien n'est envoyé). */
export const CLE_VISITE_ESPACE = 'espace:visite'

const ETAPES: EtapeVisite[] = [
  {
    cible: 'menu',
    titre: 'Votre menu, sur toutes les pages',
    texte: 'Mes classes, Préparer un cours, Mes documents, Réglages : tout l’espace professeur tient dans ces quatre portes. « Tableau de bord » (« Accueil » sur téléphone) vous ramène ici.',
  },
  {
    cible: 'aujourdhui',
    titre: 'Aujourd’hui',
    texte: 'Vos heures de cours du jour, tirées de votre horaire. « Projeter » ouvre le cours de l’heure, « Noter la séance » garde la matière vue dans le journal de la classe.',
  },
  {
    cible: 'avenir',
    titre: 'À venir',
    texte: 'Les évaluations, devoirs et événements des trois prochaines semaines. « Annoncer une évaluation » et « Donner un devoir » en ajoutent un.',
  },
  {
    cible: 'premiers-pas',
    titre: 'Premiers pas',
    texte: 'Six réglages à faire une fois : classes, horaire, écoles, ordre des chapitres… Chaque étape ouvre le bon écran ; masquez la carte quand vous voulez.',
  },
  {
    cible: 'aide',
    titre: 'Besoin d’aide ?',
    texte: 'Le bouton « ? » explique chaque page en deux phrases et mène à la fiche du guide qui correspond. Il relance aussi cette visite.',
  },
]

/**
 * Visite guidée du tableau de bord (12/12/2026, maquette 06) : cinq bulles — menu, Aujourd'hui, À venir, Premiers
 * pas, bouton « ? » —, même style que la visite de l'élève (`Visite` : sans voile, Échap pour quitter, focus sur la
 * bulle puis rendu). À la PREMIÈRE arrivée sur `/espace` une fois les données chargées (mémorisé sur l'appareil,
 * `espace:visite`), relancée par « Revoir la visite guidée » de la bulle « ? » et par l'adresse `/espace?visite=espace`
 * (lien du guide ; le paramètre est retiré de l'adresse une fois lu). Une cible absente (carte « Premiers pas »
 * masquée) est sautée.
 */
export function VisiteEspace({ pret }: { pret: boolean }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [relancer, setRelancer] = useState(() => new URLSearchParams(location.search).get(PARAM_VISITE) === VISITE_ESPACE)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get(PARAM_VISITE) !== VISITE_ESPACE) return
    setRelancer(true)
    params.delete(PARAM_VISITE)
    const reste = params.toString()
    navigate({ pathname: location.pathname, search: reste ? `?${reste}` : '', hash: location.hash }, { replace: true })
  }, [location.search, location.pathname, location.hash, navigate])

  return <Visite etapes={ETAPES} cle={CLE_VISITE_ESPACE} evenement={EVENEMENT_VISITE_ESPACE} pret={pret} relancer={relancer} fin="Terminer" onFin={() => setRelancer(false)} />
}
