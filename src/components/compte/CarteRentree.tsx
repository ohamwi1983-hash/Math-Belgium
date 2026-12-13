import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Classe, Seance } from '../../lib/carnet'
import { anneeNouvelle, carteRentreeVisible, classesAArchiver, CLE_CARTE_PLUS_TARD } from '../../lib/nouvelleAnnee'
import './nouvelle-annee-carte.css'

function lireMasquee(): string | null {
  try {
    return localStorage.getItem(CLE_CARTE_PLUS_TARD)
  } catch {
    return null
  }
}

/**
 * Carte saisonnière du tableau de bord (0024, 13/12/2026) : du 1er juillet au 30 septembre, s'il reste des classes non
 * archivées créées / utilisées pendant une année précédente — « Nouvelle année scolaire : préparer vos classes » →
 * `/carnet/nouvelle-annee`. « Plus tard » la cache pour CETTE nouvelle année (mémorisé dans le navigateur).
 */
export function CarteRentree({ classes, seances, aujourdhui }: { classes: Classe[]; seances: Seance[]; aujourdhui: string }) {
  const id = useId()
  const [masqueePour, setMasqueePour] = useState(() => lireMasquee())
  if (!carteRentreeVisible({ aujourdhui, classes, seances, masqueePour })) return null
  const annee = anneeNouvelle(aujourdhui)
  const n = classesAArchiver(classes, seances, aujourdhui).length
  return (
    <section className="ep-carte na-carte-rentree" aria-labelledby={`${id}-titre`}>
      <div className="na-carte-tete">
        <span className="na-carte-pastille">Rentrée {annee}</span>
        <h2 id={`${id}-titre`} className="na-carte-titre">
          Nouvelle année scolaire : préparer vos classes
        </h2>
      </div>
      <p className="na-carte-phrase">
        {n} classe{n > 1 ? 's' : ''} de l’an passé {n > 1 ? 'sont' : 'est'} encore dans vos classes. Archivez-les (rien n’est effacé), créez vos classes de {annee} et repartez d’un horaire vide.
      </p>
      <p className="na-carte-actions">
        <Link className="ep-bouton principal" to="/carnet/nouvelle-annee">
          Passer à la nouvelle année scolaire <span aria-hidden="true">›</span>
        </Link>
        <button
          type="button"
          className="ep-bouton discret"
          onClick={() => {
            try {
              localStorage.setItem(CLE_CARTE_PLUS_TARD, annee)
            } catch {
              // sans stockage : cachée pour cette visite seulement
            }
            setMasqueePour(annee)
          }}
        >
          Plus tard
        </button>
      </p>
    </section>
  )
}
