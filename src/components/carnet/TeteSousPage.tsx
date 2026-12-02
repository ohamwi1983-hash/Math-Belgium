import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Un maillon du fil : lien (page parente) ou texte (page actuelle, le dernier). */
export interface MaillonFil {
  libelle: ReactNode
  to?: string
}

/**
 * En-tête propre à une sous-page de « Mes classes » (habillage du 02/12/2026, étape 2 : remplace le bandeau
 * « Votre journal de classe » répété) : fil « Mes classes · Ma semaine » (surtitre cuivre, le premier maillon est un
 * lien), titre Fraunces (`h1`), phrase, chips à droite, rangée d'actions dessous. Styles : `habillage-carnet.css`.
 */
export function TeteSousPage({
  fil,
  titre,
  titreId,
  phrase,
  chips,
  actions,
  classe,
}: {
  fil: MaillonFil[]
  titre: ReactNode
  titreId: string
  phrase?: ReactNode
  /** Chips d'état (`<li>`), lues comme une liste « En bref ». */
  chips?: ReactNode
  actions?: ReactNode
  classe?: string
}) {
  return (
    <header className={classe ? `ep-tete-sous ${classe}` : 'ep-tete-sous'}>
      <nav className="ep-fil" aria-label="Fil d’Ariane">
        <ol>
          {fil.map((m, i) => (
            <li key={i} aria-current={i === fil.length - 1 ? 'page' : undefined}>
              {m.to ? <Link to={m.to}>{m.libelle}</Link> : m.libelle}
            </li>
          ))}
        </ol>
      </nav>
      <div className="ep-tete-sous-ligne">
        <div className="ep-tete-sous-texte">
          <h1 id={titreId}>{titre}</h1>
          {phrase && <p className="ep-phrase">{phrase}</p>}
        </div>
        {chips}
      </div>
      {actions && <div className="ep-tete-sous-actions">{actions}</div>}
    </header>
  )
}
