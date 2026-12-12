import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { chercherGuide } from '../../content/guide'
import type { PublicGuide } from '../../content/guide/types'
import { IconeGuide } from './IconesGuide'
import { nb } from './TexteGuide'

/**
 * Recherche dans le guide (titres, phrases, mots-clés), sans serveur : l'index est construit à la première frappe à
 * partir des données (`content/guide`). Champ jamais filtré pendant la frappe.
 */
export function RechercheGuide({ prefere, exemple }: { prefere?: PublicGuide; exemple: string }) {
  const id = useId()
  const [q, setQ] = useState('')
  const resultats = useMemo(() => chercherGuide(q, prefere), [q, prefere])
  const actif = q.trim().length >= 2
  return (
    <div className="gd-recherche-bloc" role="search">
      <label className="gd-recherche" htmlFor={`${id}-q`}>
        <IconeGuide nom="loupe" taille={20} />
        <span className="gd-sr">Chercher dans le guide</span>
        <input id={`${id}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={exemple} autoComplete="off" aria-controls={`${id}-res`} />
      </label>
      <div id={`${id}-res`} aria-live="polite" className="gd-resultats-zone">
        {actif && (
          <div className="gd-resultats">
            <p className="gd-resultats-nb">{resultats.length === 0 ? 'Rien trouvé : essayez un autre mot.' : `${resultats.length} résultat${resultats.length > 1 ? 's' : ''}${resultats.length === 12 ? ' (les 12 premiers)' : ''}`}</p>
            {resultats.length > 0 && (
              <ul>
                {resultats.map((r) => (
                  <li key={r.lien + r.titre}>
                    <Link to={r.lien} className="gd-resultat">
                      <span className={`gd-resultat-sorte ${r.sorte}`}>{r.sorte === 'fiche' ? 'Fiche' : 'Possibilité'}</span>
                      <span className="gd-resultat-corps">
                        <b>{nb(r.titre)}</b>
                        <span>{nb(r.texte)}</span>
                        <small>
                          {r.public === 'eleve' ? 'Élève' : 'Professeur'}
                          {r.domaine ? ` · ${nb(r.domaine)}` : ''} · {nb(r.ou)}
                        </small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
