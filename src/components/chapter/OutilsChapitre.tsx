import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ChapterContent } from '../../content/types'
import { useCompte } from '../../lib/compteContexte'
import { BoutonLecture } from '../lecture/BoutonLecture'
import { imprimerChapitre, imprimerChapitreAmenage, imprimerFormulaireAmenage, imprimerFormulaireSeul, prechargerPolicesImpression } from '../../lib/imprimer'

/**
 * Ligne « CE CHAPITRE » du sommaire (ordinateur) et du tiroir « Sections » (téléphone), avec deux
 * outils à droite, au-dessus des onglets — variante C validée par l'utilisateur sur maquette
 * (icône + mot court) :
 * - « Feuilles » : page de conception des feuilles d'exercices et d'évaluation du chapitre
 *   (`/{levelSlug}/{slug}/exercices`) ;
 * - « Imprimer » : petit menu « Chapitre entier » / « Chapitre — version aménagée » / « Formulaire
 *   seul » / « Formulaire — version aménagée » (les deux derniers seulement si le chapitre a un
 *   formulaire).
 * - « Carnet » (professeur connecté SEULEMENT) : nouvelle séance du carnet de matière vue sur ce
 *   chapitre (`/carnet?chapitre=…`). `useCompte()` sans `demarrer` : un visiteur sans session stockée
 *   ne télécharge pas supabase-js et ne voit rien (même principe que `MenuCompte`).
 * - « Projeter » (professeur connecté SEULEMENT, même règle que « Carnet ») : lanceur du mode
 *   « Projeter en classe » (vue `#projeter`, voir `chapter-components.md`, « Mode projection »).
 * - « Plus de réglages d'impression… » (professeur connecté SEULEMENT, dernière ligne du menu « Imprimer ») : panneau
 *   `/{levelSlug}/{slug}/imprimer` (`routes/ImpressionPage.tsx`, voir `export-pipeline.md`).
 * - « Lecture » : panneau « Confort de lecture » (`lecture/BoutonLecture.tsx`, `.claude/rules/cote-eleve.md`).
 * `avantImpression` : ferme le tiroir du téléphone avant d'ouvrir la boîte d'impression.
 */
export function OutilsChapitre({ chapter, avantImpression }: { chapter: ChapterContent; avantImpression?: () => void }) {
  const [menuOuvert, setMenuOuvert] = useState(false)
  const conteneurRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  // Menu « Imprimer » ouvert vers le HAUT quand, vers le bas, il passerait sous la barre du bas du téléphone
  // (`.ge-barre`, fixe) ou sous le bord de l'écran — sinon ses dernières lignes sont inaccessibles.
  const [versHaut, setVersHaut] = useState(false)
  const aUnFormulaire = !!chapter.formulaire
  const compte = useCompte()
  const professeur = compte.etat === 'connecte' && compte.profil?.actif === true

  // Polices d'impression (Andika, Atkinson) chargées en tâche de fond : un Ctrl+P direct les trouve prêtes.
  useEffect(() => {
    prechargerPolicesImpression()
  }, [])

  useEffect(() => {
    if (!menuOuvert) return
    const fermerSiDehors = (e: MouseEvent) => {
      if (conteneurRef.current && !conteneurRef.current.contains(e.target as Node)) setMenuOuvert(false)
    }
    const fermerSurEchap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOuvert(false)
    }
    document.addEventListener('mousedown', fermerSiDehors)
    document.addEventListener('keydown', fermerSurEchap)
    return () => {
      document.removeEventListener('mousedown', fermerSiDehors)
      document.removeEventListener('keydown', fermerSurEchap)
    }
  }, [menuOuvert])

  useLayoutEffect(() => {
    if (!menuOuvert) {
      setVersHaut(false)
      return
    }
    const menu = menuRef.current
    const conteneur = conteneurRef.current
    if (!menu || !conteneur) return
    const barre = document.querySelector('.ge-barre')
    const hautBarre = barre && getComputedStyle(barre).display !== 'none' ? barre.getBoundingClientRect().top : window.innerHeight
    const limiteBas = Math.min(window.innerHeight, hautBarre) - 8
    const haut = menu.offsetHeight
    const outils = conteneur.getBoundingClientRect()
    if (outils.bottom + 6 + haut <= limiteBas) return
    if (outils.top - 6 - haut >= 8) {
      setVersHaut(true)
      return
    }
    // Pas la place au-dessus non plus : on fait défiler juste assez pour voir tout le menu.
    window.scrollBy({ top: outils.bottom + 6 + haut - limiteBas })
  }, [menuOuvert])

  function lancer(impression: () => void) {
    setMenuOuvert(false)
    avantImpression?.()
    // Laisse le tiroir se refermer (et le menu disparaître) avant la boîte d'impression.
    window.setTimeout(impression, 60)
  }

  return (
    <div className={`lecture-entete${professeur ? ' avec-carnet' : ''}`}>
      <p className="lecture-sheet-title">Ce chapitre</p>
      <div className="lecture-outils" ref={conteneurRef}>
        {/* Confort de lecture (panneau « Aa ») : « Lecture », à côté de « Feuilles » et « Imprimer ». */}
        <BoutonLecture variante="outil" />
        <Link className="lecture-outil" to={`/${chapter.levelSlug}/${chapter.slug}/exercices`} title="Feuilles d'exercices et évaluations du chapitre">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
            <path d="M16 3v4h4" />
            <path d="M9.5 11h7M9.5 14.5h7M9.5 18h4" />
            <path d="M6 7H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2" />
          </svg>
          <span>Feuilles</span>
        </Link>
        {professeur && (
          <Link className="lecture-outil" to={`/carnet?chapitre=${chapter.levelSlug}/${chapter.slug}`} title="Noter la séance (Mes classes)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z" />
              <path d="M6 3v18M4 7h4M4 12h4M4 17h4" />
              <path d="M11 9h5M11 13h5" />
            </svg>
            <span>Matière vue</span>
          </Link>
        )}
        {professeur && (
          <Link className="lecture-outil" to={{ pathname: `/${chapter.levelSlug}/${chapter.slug}`, hash: 'projeter' }} title="Projeter en classe (diapos, deux écrans, PowerPoint)" aria-label="Projeter en classe">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="12" rx="1.5" />
              <path d="M9 20h6M12 16v4" />
            </svg>
            <span>Projeter</span>
          </Link>
        )}
        <button
          type="button"
          className={`lecture-outil${menuOuvert ? ' actif' : ''}`}
          title="Imprimer"
          aria-haspopup="menu"
          aria-expanded={menuOuvert}
          onClick={() => setMenuOuvert((o) => !o)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 9V3h10v6" />
            <rect x="3" y="9" width="18" height="8" rx="2" />
            <path d="M7 14h10v7H7z" />
            <circle cx="17.5" cy="12" r="0.6" fill="currentColor" />
          </svg>
          <span>Imprimer</span>
        </button>
        {menuOuvert && (
          <div ref={menuRef} className={`lecture-menu-impression${versHaut ? ' vers-haut' : ''}`} role="menu">
            <button type="button" role="menuitem" onClick={() => lancer(imprimerChapitre)}>
              Chapitre entier
            </button>
            <button type="button" role="menuitem" onClick={() => lancer(imprimerChapitreAmenage)}>
              Chapitre — version aménagée
            </button>
            {aUnFormulaire && (
              <>
                <button type="button" role="menuitem" onClick={() => lancer(imprimerFormulaireSeul)}>
                  Formulaire seul
                </button>
                <button type="button" role="menuitem" onClick={() => lancer(imprimerFormulaireAmenage)}>
                  Formulaire — version aménagée
                </button>
              </>
            )}
            {/* Panneau de réglage de l'impression : professeur connecté SEULEMENT (rien pour un visiteur). */}
            {professeur && (
              <Link role="menuitem" className="lecture-menu-plus" to={`/${chapter.levelSlug}/${chapter.slug}/imprimer`} onClick={() => setMenuOuvert(false)}>
                Plus de réglages d’impression…
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
