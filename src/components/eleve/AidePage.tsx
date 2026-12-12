import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { aideDeLaPage } from '../../lib/aidesPages'
import { estConnecteActif, useCompte } from '../../lib/compteContexte'
import { decoder } from './BarreEleve'
import { IconeEleve } from './IconesEleve'
import './guideEleve.css'

/** « Je bloque » est affiché dans la page d'un générateur (le lien de l'aide mène alors à sa fiche). */
function jeBloqueVisible(): boolean {
  for (const el of document.querySelectorAll<HTMLElement>('.je-bloque-bouton')) if (el.getClientRects().length > 0) return true
  return false
}

/**
 * Bouton « ? » (maquettes du 27/11/2026 côté élève, maquette 04 du 12/12/2026 côté professeur) : deux phrases — à
 * quoi sert la page, quoi faire —, puis « En savoir plus › » (élève) ou « En savoir plus dans le guide › »
 * (professeur) vers la fiche du guide qui correspond, et « Revoir la visite guidée » quand la page en a une (accueil,
 * tableau de bord). Texte choisi d'après l'adresse (`aidesPages.ts::aideDeLaPage`) : celui du professeur sur ses pages
 * — et sur les pages communes quand il est connecté —, celui de l'élève ailleurs. Bulle non modale sous le bouton :
 * Échap ou un clic à côté la referment, le focus revient au bouton. Dans l'en-tête du site (`SiteHeader`) et dans la
 * barre d'un générateur (`BarreGenerateur`, variante `generateur`).
 */
export function AidePage({ variante = 'entete' }: { variante?: 'entete' | 'generateur' }) {
  const { pathname, hash } = useLocation()
  const compte = useCompte()
  const [ouvert, setOuvert] = useState(false)
  const [jeBloque, setJeBloque] = useState(false)
  const aide = aideDeLaPage(pathname, decoder(hash.slice(1)), { professeur: estConnecteActif(compte), jeBloque })
  const id = useId()
  const bouton = useRef<HTMLButtonElement>(null)
  const bulle = useRef<HTMLDivElement>(null)

  // Changer de page referme la bulle.
  useEffect(() => setOuvert(false), [pathname, hash])

  useEffect(() => {
    if (!ouvert) return
    bulle.current?.focus()
    const touche = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      setOuvert(false)
      bouton.current?.focus()
    }
    const clic = (e: PointerEvent) => {
      const cible = e.target as Node
      if (!bulle.current?.contains(cible) && !bouton.current?.contains(cible)) setOuvert(false)
    }
    document.addEventListener('keydown', touche)
    document.addEventListener('pointerdown', clic)
    return () => {
      document.removeEventListener('keydown', touche)
      document.removeEventListener('pointerdown', clic)
    }
  }, [ouvert])

  if (!aide) return null
  const professeur = aide.cote === 'professeur'
  const fermer = () => {
    setOuvert(false)
    bouton.current?.focus()
  }
  return (
    <div className={`ge-aide${variante === 'generateur' ? ' ge-aide-generateur' : ''}`}>
      <button
        ref={bouton}
        type="button"
        className="ge-aide-bouton"
        aria-expanded={ouvert}
        aria-controls={id}
        aria-label={`Aide : ${aide.titre}`}
        title="À quoi sert cette page ?"
        data-visite="aide"
        onClick={() => {
          if (!ouvert && variante === 'generateur') setJeBloque(jeBloqueVisible())
          setOuvert((o) => !o)
        }}
      >
        <IconeEleve nom="aide" taille={22} />
      </button>
      {ouvert && (
        <div ref={bulle} id={id} className={`ge-aide-bulle${professeur ? ' ge-aide-prof' : ''}`} role="dialog" aria-label={`Aide : ${aide.titre}`} tabIndex={-1}>
          <p className="ge-aide-titre">{aide.titre}</p>
          <p>{aide.phrases[0]}</p>
          <p>{aide.phrases[1]}</p>
          {aide.guide && (
            <p className="ge-aide-guide">
              <Link to={aide.guide} className="ge-aide-lien" onClick={() => setOuvert(false)}>
                {professeur ? 'En savoir plus dans le guide' : 'En savoir plus'}
                <span aria-hidden="true">›</span>
              </Link>
            </p>
          )}
          <div className="ge-aide-actions">
            {aide.visite && (
              <button
                type="button"
                className="ge-lien-bouton"
                onClick={() => {
                  setOuvert(false)
                  window.dispatchEvent(new Event(aide.visite!))
                }}
              >
                Revoir la visite guidée
              </button>
            )}
            <button type="button" className="ge-bouton-discret" onClick={fermer}>
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
