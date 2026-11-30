import { useId } from 'react'
import { Link } from 'react-router-dom'
import { resoudreReference } from '../../lib/lienChapitre'
import { INCLUSIONS_DEFAUT, urlProjection } from '../../lib/projection/diapos'
import { LIBELLE_REPONSE, regrouperSignalements, type LigneCoince, type ReponseCoince } from '../../lib/pasCompris'
import { passageDe } from '../../lib/passagesPoint'
import { RichText } from '../Math'
import type { ChapterSection } from '../../content/types'
import type { SignalementPasCompris } from '../../lib/pageClasseDonnees'
import './ce-qui-coince.css'

/** Jours montrés par la carte (les signalements sont effacés par la base après 30 jours). */
export const JOURS_CE_QUI_COINCE = 14

const COURT: Record<ReponseCoince, string> = { exemple: 'un passage', mot: 'un mot', avant: 'avant', 'sais-pas': 'ne sait pas dire' }
const ORDRE: ReponseCoince[] = ['exemple', 'mot', 'avant', 'sais-pas']

/**
 * Carte « Ce qui coince · 14 derniers jours » de la vue d'une classe (Mes classes, planche 5) : compte par point des
 * « pas encore compris » signalés SANS NOM par les élèves (option « Recevoir les « pas encore compris » de cette
 * classe » de Page des élèves, 0014), répartition par réponse, « Projeter le point n » (projection existante). Rien
 * n'apparaît si 0014 n'est pas collée, ni si l'option est coupée et qu'aucun signalement ne reste.
 * 0015 (30/11/2026) : détail par PASSAGE montré (« 3 élèves sur l'exemple résolu 2, 1 sur le paragraphe « … » ») —
 * libellé recalculé ici à partir du contenu (rang + type du bloc reçus, jamais de texte) ; sans 0015, rien de plus.
 */
export function CeQuiCoince({ classeId, recevoir, signalements }: { classeId: string; recevoir: boolean; signalements: SignalementPasCompris[] }) {
  const id = useId()
  const lignes = regrouperSignalements(signalements, classeId)
  if (!recevoir && lignes.length === 0) return null
  const premier = lignes[0] ? resoudreReference(`${lignes[0].chapitre}#${lignes[0].section}`) : null
  return (
    <section id="ce-qui-coince" className="carnet-bloc cqc" aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} className="cqc-titre">
        Difficultés signalées · {JOURS_CE_QUI_COINCE} derniers jours
      </h3>
      <p className="cqc-sous">Signalé par vos élèves, sans nom. Un élève compte une fois par point.</p>
      {lignes.length === 0 ? (
        <p className="compte-vide">Rien de signalé ces {JOURS_CE_QUI_COINCE} derniers jours.</p>
      ) : (
        <>
          <ul className="cqc-liste">
            {lignes.slice(0, 8).map((l) => {
              const c = resoudreReference(`${l.chapitre}#${l.section}`)
              const detail = ORDRE.filter((r) => l.parReponse[r] > 0).map((r) => `${l.parReponse[r]} ${COURT[r]}`)
              const sans = l.total - ORDRE.reduce((n, r) => n + l.parReponse[r], 0)
              return (
                <li key={`${l.chapitre}#${l.section}`} className="cqc-ligne">
                  <div className="cqc-point">
                    <p className="cqc-nom">
                      {c ? `${c.chapitre.title} · point ${c.numero}` : `${l.chapitre} · ${l.section}`}
                    </p>
                    {c?.titreEtape && <p className="cqc-titre-point">{c.titreEtape}</p>}
                  </div>
                  <div className="cqc-repartition">
                    <div className="cqc-barre" role="img" aria-label={`Réponses : ${[...ORDRE.filter((r) => l.parReponse[r] > 0).map((r) => `${l.parReponse[r]} ${LIBELLE_REPONSE[r]}`), ...(sans > 0 ? [`${sans} sans réponse`] : [])].join(', ')}`}>
                      {ORDRE.map((r) => (l.parReponse[r] > 0 ? <span key={r} className={`cqc-r-${r}`} style={{ flexGrow: l.parReponse[r] }} /> : null))}
                      {sans > 0 && <span className="cqc-r-aucune" style={{ flexGrow: sans }} />}
                    </div>
                    <p className="cqc-detail" aria-hidden="true">
                      {detail.join(' · ') || 'sans réponse précisée'}
                    </p>
                    <PassagesMontres ligne={l} section={c?.section} />
                  </div>
                  <p className="cqc-compte">
                    <b>{l.total}</b> élève{l.total > 1 ? 's' : ''}
                  </p>
                </li>
              )
            })}
          </ul>
          <p className="cqc-legende" aria-hidden="true">
            {ORDRE.map((r) => (
              <span key={r}>
                <i className={`cqc-r-${r}`} /> {r === 'avant' ? 'il manque quelque chose d’avant' : LIBELLE_REPONSE[r]}
              </span>
            ))}
          </p>
          {premier?.section && premier.numero && (
            <div className="cqc-actions">
              <Link className="carnet-bouton principal" to={urlProjection(premier.chapitre, { etapes: [premier.section.id], inclure: INCLUSIONS_DEFAUT, ecran: 'un' }, 'seul')}>
                Projeter le point {premier.numero}
              </Link>
            </div>
          )}
        </>
      )}
      {!recevoir && <p className="cqc-note">Réception coupée dans Page des élèves : les signalements ci-dessus restent jusqu’à 30 jours.</p>}
    </section>
  )
}

/** « Passages montrés : 3 élèves sur l'exemple résolu 2, 1 sur le paragraphe « … » » (0015 ; rien sans passage). */
function PassagesMontres({ ligne, section }: { ligne: LigneCoince; section?: ChapterSection }) {
  if (ligne.passages.length === 0) return null
  const morceaux = ligne.passages.slice(0, 4).map((p, i) => {
    const nom = section ? passageDe(section, p)?.nom : undefined
    return (
      <span key={`${p.i}-${p.k}`} className="cqc-passage">
        {i > 0 && ', '}
        <b>{i === 0 ? `${p.n} élève${p.n > 1 ? 's' : ''}` : p.n}</b> sur {nom ? <RichText text={nom} /> : 'un passage modifié depuis'}
      </span>
    )
  })
  const reste = ligne.passages.slice(4).reduce((n, p) => n + p.n, 0)
  return (
    <p className="cqc-passages">
      Passages montrés&nbsp;: {morceaux}
      {reste > 0 && `, ${reste} sur d’autres passages`}.
    </p>
  )
}
