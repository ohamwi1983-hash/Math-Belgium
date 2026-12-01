import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { resoudreReference } from '../../lib/lienChapitre'
import { INCLUSIONS_DEFAUT, urlProjection } from '../../lib/projection/diapos'
import { LIBELLE_REPONSE, regrouperSignalements, type LigneCoince, type QuestionRecue, type ReponseCoince } from '../../lib/pasCompris'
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
export function CeQuiCoince({
  classeId,
  recevoir,
  signalements,
  onSupprimerQuestion,
}: {
  classeId: string
  recevoir: boolean
  signalements: SignalementPasCompris[]
  /** 0016 : supprime une question reçue (`true` si c'est fait). Absent : pas de bouton « Supprimer ». */
  onSupprimerQuestion?: (id: number | string) => Promise<boolean>
}) {
  const id = useId()
  const titre = useRef<HTMLHeadingElement>(null)
  const lignes = regrouperSignalements(signalements, classeId)
  if (!recevoir && lignes.length === 0) return null
  const premier = lignes[0] ? resoudreReference(`${lignes[0].chapitre}#${lignes[0].section}`) : null
  return (
    <section id="ce-qui-coince" className="carnet-bloc cqc" aria-labelledby={`${id}-t`}>
      <h3 id={`${id}-t`} ref={titre} tabIndex={-1} className="cqc-titre">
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
                  {l.questions.length > 0 && <QuestionsRecues questions={l.questions} section={c?.section} point={c?.numero} onSupprimer={onSupprimerQuestion} titreCarte={titre} />}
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

/** « Passages montrés : 3 élèves sur l'exemple résolu 2, 2 sur le paragraphe « … », 1 sur la méthode… » (0015 ; rien sans
 * passage). 0017 : TOUS les passages désignés, chacun avec son nombre d'élèves (lots distincts : un élève qui en a
 * désigné trois compte une fois sur chacun), du plus cité au moins cité ; au-delà de 4, « et n autres passages »
 * dépliable. */
function PassagesMontres({ ligne, section }: { ligne: LigneCoince; section?: ChapterSection }) {
  const [tout, setTout] = useState(false)
  const listeId = useId()
  if (ligne.passages.length === 0) return null
  const visibles = tout ? ligne.passages : ligne.passages.slice(0, PASSAGES_VISIBLES)
  const caches = ligne.passages.length - PASSAGES_VISIBLES
  return (
    <p className="cqc-passages" id={listeId}>
      Passages montrés&nbsp;:{' '}
      {visibles.map((p, i) => {
        const nom = section ? passageDe(section, p)?.nom : undefined
        return (
          <span key={`${p.i}-${p.k}`} className="cqc-passage" data-passage={`${p.i}:${p.k}`}>
            {i > 0 && ', '}
            <b>{i === 0 ? `${p.n} élève${p.n > 1 ? 's' : ''}` : p.n}</b> sur {nom ? <RichText text={nom} /> : 'un passage modifié depuis'}
          </span>
        )
      })}
      {caches > 0 && !tout ? (
        <>
          {' '}
          <button type="button" className="cqc-autres-passages" aria-expanded={false} aria-controls={listeId} onClick={() => setTout(true)}>
            et {caches} autre{caches > 1 ? 's' : ''} passage{caches > 1 ? 's' : ''}
          </button>
        </>
      ) : (
        '.'
      )}
      {caches > 0 && tout && (
        <>
          {' '}
          <button type="button" className="cqc-autres-passages" aria-expanded={true} aria-controls={listeId} onClick={() => setTout(false)}>
            Moins de passages
          </button>
        </>
      )}
    </p>
  )
}

const PASSAGES_VISIBLES = 4

const JOURS_COURTS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']
/** « lun. 30/11 » (jour posé par la base, date de Bruxelles). */
function jourCourt(jour: string): string {
  const d = new Date(`${jour}T12:00:00`)
  return Number.isNaN(d.getTime()) ? jour : `${JOURS_COURTS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`
}

const QUESTIONS_VISIBLES = 5

/**
 * 0016 (décision du professeur du 01/12/2026) : questions envoyées SANS NOM par les élèves, sous le point — jour,
 * passage éventuel (libellé recalculé à partir du cours), texte BRUT (jamais interprété comme HTML ni RichText : React
 * l'échappe), 200 caractères au plus. « Supprimer » avec confirmation DANS la carte (focus sur Annuler, Échap annule).
 */
function QuestionsRecues({
  questions,
  section,
  point,
  onSupprimer,
  titreCarte,
}: {
  questions: QuestionRecue[]
  section?: ChapterSection
  point?: number
  onSupprimer?: (id: number | string) => Promise<boolean>
  titreCarte: React.RefObject<HTMLHeadingElement | null>
}) {
  const id = useId()
  const [tout, setTout] = useState(false)
  const [confirmer, setConfirmer] = useState<number | string | null>(null)
  const [occupe, setOccupe] = useState(false)
  const titre = useRef<HTMLParagraphElement>(null)
  const boutons = useRef(new Map<string, HTMLButtonElement>())
  const visibles = tout ? questions : questions.slice(0, QUESTIONS_VISIBLES)
  const reste = questions.length - visibles.length

  function annuler(qid: number | string) {
    setConfirmer(null)
    requestAnimationFrame(() => boutons.current.get(String(qid))?.focus())
  }
  async function supprimer(qid: number | string) {
    if (!onSupprimer || occupe) return
    setOccupe(true)
    const fait = await onSupprimer(qid).catch(() => false)
    setOccupe(false)
    setConfirmer(null)
    requestAnimationFrame(() => {
      if (!fait) boutons.current.get(String(qid))?.focus()
      else if (questions.length > 1) titre.current?.focus()
      else titreCarte.current?.focus()
    })
  }

  return (
    <div className="cqc-questions" role="group" aria-labelledby={`${id}-t`}>
      <p id={`${id}-t`} ref={titre} tabIndex={-1} className="cqc-questions-titre">
        {questions.length === 1 ? '1 question reçue' : `${questions.length} questions reçues`}
        {point ? ` sur le point ${point}` : ''}
      </p>
      <p className="cqc-questions-note">Envoyées sans nom par vos élèves. Supprimez celles qui ne conviennent pas.</p>
      <ul className="cqc-questions-liste">
        {visibles.map((q) => {
          const nom = q.passage && section ? passageDe(section, q.passage)?.nom : undefined
          return (
            <li key={String(q.id)} className="cqc-question" data-question={String(q.id)}>
              <p className="cqc-q-meta">
                {jourCourt(q.jour)}
                {q.passage && (
                  <>
                    {' '}
                    · passage&nbsp;: {nom ? <RichText text={nom} /> : 'un passage modifié depuis'}
                  </>
                )}
              </p>
              <p className="cqc-q-texte">{q.texte}</p>
              {onSupprimer &&
                (confirmer === q.id ? (
                  <div
                    className="cqc-q-confirmer"
                    role="group"
                    aria-label="Confirmer la suppression de cette question"
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault()
                        e.stopPropagation()
                        annuler(q.id)
                      }
                    }}
                  >
                    <p className="cqc-q-confirmer-texte">Supprimer cette question&nbsp;? Elle disparaît pour de bon&nbsp;; le signalement reste compté.</p>
                    <div className="cqc-q-boutons">
                      <button type="button" className="cqc-q-bouton" autoFocus disabled={occupe} onClick={() => annuler(q.id)}>
                        Annuler
                      </button>
                      <button type="button" className="cqc-q-bouton danger" disabled={occupe} onClick={() => void supprimer(q.id)}>
                        {occupe ? 'Suppression…' : 'Supprimer'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="cqc-q-bouton"
                    ref={(b) => {
                      if (b) boutons.current.set(String(q.id), b)
                      else boutons.current.delete(String(q.id))
                    }}
                    disabled={occupe}
                    onClick={() => setConfirmer(q.id)}
                  >
                    Supprimer
                  </button>
                ))}
            </li>
          )
        })}
      </ul>
      {reste > 0 && (
        <button type="button" className="cqc-q-bouton" onClick={() => setTout(true)}>
          Afficher {reste === 1 ? 'l’autre question' : `les ${reste} autres questions`}
        </button>
      )}
    </div>
  )
}
