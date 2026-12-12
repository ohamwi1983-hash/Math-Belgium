import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GUIDE_PROFESSEUR } from '../../lib/liensGuide'
import { LIGNES_MAX, NOUVEAUTES, lireNouveautesMasquees, masquerNouveautes, nouveautesAAfficher, type IconeNouveaute } from '../../lib/nouveautes'
import './nouveautes.css'

function Icone({ nom }: { nom: IconeNouveaute }) {
  if (nom === 'traceur') return <span className="nv-icone nv-i-traceur">f(x)</span>
  if (nom === 'aire') return <span className="nv-icone nv-i-aire">∫</span>
  if (nom === 'guide') return <span className="nv-icone nv-i-guide">?</span>
  return (
    <span className="nv-icone nv-i-eleve">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" focusable="false">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
      </svg>
    </span>
  )
}

/**
 * Carte « Nouveautés » du tableau de bord (12/12/2026, maquette 07) : « Nouveau · Depuis votre dernière visite », au
 * plus trois nouveautés (titre, une phrase, lien vers sa fiche du guide), bouton vers le guide, « Masquer ». Contenu
 * versionné dans `lib/nouveautes.ts` ; masquée = identifiant gardé dans le navigateur, une nouvelle version revient
 * d'elle-même. Après « Masquer », une courte note (focus dessus) dit où les retrouver.
 */
export function CarteNouveautes() {
  const id = useId()
  const version = NOUVEAUTES
  const [masquee, setMasquee] = useState(() => lireNouveautesMasquees())
  const [vientDeMasquer, setVientDeMasquer] = useState(false)
  const note = useRef<HTMLParagraphElement>(null)

  if (!nouveautesAAfficher(version, masquee)) {
    return vientDeMasquer ? (
      <p
        className="nv-masque-note"
        ref={(el) => {
          note.current = el
          el?.focus()
        }}
        tabIndex={-1}
        role="status"
      >
        Nouveautés masquées. Vous les retrouvez dans le <Link to={GUIDE_PROFESSEUR}>guide</Link>.
      </p>
    ) : null
  }

  return (
    <section className="ep-carte nv" aria-labelledby={`${id}-titre`}>
      <div className="nv-tete">
        <span className="nv-pastille">Nouveau</span>
        <h2 id={`${id}-titre`} className="nv-titre">
          Depuis votre dernière visite
        </h2>
        <button
          type="button"
          className="nv-masquer"
          onClick={() => {
            masquerNouveautes(version)
            setMasquee(version.id)
            setVientDeMasquer(true)
          }}
        >
          Masquer<span className="ep-sr"> les nouveautés</span>
        </button>
      </div>
      <ul className="nv-liste">
        {version.lignes.slice(0, LIGNES_MAX).map((l) => (
          <li key={l.titre} className="nv-ligne">
            <Icone nom={l.icone} />
            <div className="nv-texte">
              <p className="nv-ligne-titre">{l.titre}</p>
              <p className="nv-ligne-phrase">{l.texte}</p>
              <Link className="nv-lien" to={l.lien.to}>
                {l.lien.libelle}
                <span aria-hidden="true">›</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <p className="nv-actions">
        <Link className="ep-bouton principal" to={version.bouton.to}>
          {version.bouton.libelle} <span aria-hidden="true">›</span>
        </Link>
      </p>
    </section>
  )
}
