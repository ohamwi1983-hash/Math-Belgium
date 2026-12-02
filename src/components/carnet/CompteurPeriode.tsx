import { useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Classe, Seance } from '../../lib/carnet'
import { dateCourteJour, jourMoisCourt } from '../../lib/agendaEvenements'
import { resumeDevoir } from '../../lib/carnetDevoirs'
import { bornesPeriode, compterPeriode, indicePeriodeEnCours, periodesDeLAnnee, repereRemise, texteDevoirs, texteEvaluations, type EvaluationComptee } from '../../lib/compteurEvaluations'
import { chapitreDeLInterro } from '../../lib/espaceProfesseur'
import { useCarnet } from './contexteCarnet'
import { TuileDate } from './HeuresEffectives'
import { sansCouper } from './sansCouper'

/**
 * Compteur d'évaluations et de devoirs de la PÉRIODE du bulletin, sur la page d'une classe (02/12/2026, décision du
 * professeur « Tableau de bord + classe ») : en tête du bloc « Évaluations et devoirs ». Deux grands chiffres (faites
 * + à venir, devoirs donnés + à rendre), la période (« P2 · du 17/10 au 11/12 · remise dans 7 jours de classe »), les
 * périodes précédentes / suivantes de l'année (‹ ›), puis la liste : chaque évaluation ouvre sa fiche (`?fiche=`) — une
 * interro « faite » notée dans une séance ouvre la séance —, chaque devoir sa fiche (`?devoir=`). Logique PURE :
 * `lib/compteurEvaluations.ts`. Sans période réglée : « Depuis la rentrée — fixez vos dates de remise dans les réglages ».
 */
export function CompteurPeriode({ classe, seances, aujourdhui }: { classe: Classe; seances: Seance[]; aujourdhui: string }) {
  const id = useId()
  const ctx = useCarnet()
  const periodes = ctx.agenda.actif ? ctx.agenda.periodes : []
  const evenements = useMemo(() => (ctx.agenda.actif ? ctx.agenda.evenements : []), [ctx.agenda])
  const liste = useMemo(() => periodesDeLAnnee(classe.ecole_id, periodes, aujourdhui), [classe.ecole_id, periodes, aujourdhui])
  const enCours = indicePeriodeEnCours(liste, aujourdhui)
  const [choix, setChoix] = useState(enCours)
  useEffect(() => setChoix(enCours), [classe.id, enCours])
  const i = Math.min(Math.max(choix, 0), liste.length - 1)
  const periode = liste[i]
  const c = useMemo(() => compterPeriode({ classeId: classe.id, periode, evenements, seances, aujourdhui }), [classe.id, periode, evenements, seances, aujourdhui])
  const repere = repereRemise(periode, aujourdhui, classe.ecole_id, evenements)
  const nom = periode.numero === null ? 'Depuis la rentrée' : `P${periode.numero}`
  const etat = i === enCours ? 'en cours' : i < enCours ? 'passée' : 'à venir'
  const precedente = i > 0 ? liste[i - 1] : null
  const suivante = i < liste.length - 1 ? liste[i + 1] : null
  const base = `/carnet/classe/${classe.id}`

  return (
    <section className="pc-compteur" id="compteur-periode" aria-labelledby={`${id}-titre`}>
      <div className="pc-compteur-tete">
        <h3 id={`${id}-titre`} className="pc-compteur-titre">
          Compteur de la période
        </h3>
        {liste.length > 1 && (
          <div className="pc-compteur-nav" role="group" aria-label="Choisir la période">
            <button type="button" className="pc-compteur-fleche" disabled={!precedente} aria-label={precedente ? `Période précédente : P${precedente.numero}` : 'Pas de période précédente'} onClick={() => setChoix(i - 1)}>
              <span aria-hidden="true">‹</span>
            </button>
            <span className="pc-compteur-nom" aria-live="polite">
              {nom} <span className="pc-compteur-etat">· {etat}</span>
            </span>
            <button type="button" className="pc-compteur-fleche" disabled={!suivante} aria-label={suivante ? `Période suivante : P${suivante.numero}` : 'Pas de période suivante'} onClick={() => setChoix(i + 1)}>
              <span aria-hidden="true">›</span>
            </button>
          </div>
        )}
      </div>

      <p className="pc-compteur-periode">
        {periode.sansPeriode ? (
          <>
            Depuis la rentrée ({jourMoisCourt(periode.du)}) —{' '}
            <Link className="pc-lien" to="/carnet/reglages">
              fixez vos dates de remise dans les réglages
            </Link>
          </>
        ) : (
          [`P${periode.numero}`, bornesPeriode(periode, aujourdhui), periode.remise ? repere : 'date de remise pas encore fixée'].filter(Boolean).join(' · ')
        )}
      </p>

      <div className="pc-compteur-chiffres">
        <p className="pc-compteur-chiffre eval">
          <b>{c.faites}</b>
          <span>{sansCouper(texteEvaluations(c).replace(/^\d+ /, ''))}</span>
        </p>
        <p className="pc-compteur-chiffre devoir">
          <b>{c.devoirs.length}</b>
          <span>{sansCouper(texteDevoirs(c).replace(/^\d+ /, ''))}</span>
        </p>
      </div>

      <div className="pc-compteur-listes">
        <section aria-labelledby={`${id}-evals`}>
          <h4 id={`${id}-evals`} className="pc-compteur-sous">
            Évaluations
          </h4>
          {c.evaluations.length === 0 ? (
            <p className="compte-vide">Aucune évaluation pendant cette période.</p>
          ) : (
            <ul className="pc-compteur-liste">
              {c.evaluations.map((e) => (
                <LigneEvaluation key={e.cle} e={e} base={base} seances={seances} />
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby={`${id}-devoirs`}>
          <h4 id={`${id}-devoirs`} className="pc-compteur-sous">
            Devoirs donnés
          </h4>
          {c.devoirs.length === 0 ? (
            <p className="compte-vide">Aucun devoir donné pendant cette période.</p>
          ) : (
            <ul className="pc-compteur-liste">
              {c.devoirs.map((d) => {
                const resume = resumeDevoir(d.seance, 70)
                return (
                  <li key={d.seance.id}>
                    <Link className="agenda-a-venir-ligne avec-tuile pc-compteur-ligne" to={`${base}?devoir=${d.seance.id}`}>
                      <TuileDate iso={d.date} />
                      <span className="agenda-a-venir-texte">
                        <span>
                          <strong>Devoir</strong>
                          {d.pour ? ` · pour le ${dateCourteJour(d.pour)}` : ''}
                          {d.aRendre && <> <span className="ep-chip devoir pc-compteur-puce">à rendre</span></>}
                        </span>
                        {resume && <span className="pc-compteur-detail">{resume}</span>}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </section>
  )
}

function LigneEvaluation({ e, base, seances }: { e: EvaluationComptee; base: string; seances: Seance[] }) {
  const ctx = useCarnet()
  const chapitre = e.chapitre ? chapitreDeLInterro({ chapitre: e.chapitre }) : ''
  const contenu = (
    <>
      <TuileDate iso={e.date} rouge />
      <span className="agenda-a-venir-texte">
        <span>
          <strong>{e.nom}</strong>
          {chapitre ? ` · ${chapitre}` : ''}
          {!e.faite ? <> <span className="ep-chip jn pc-compteur-puce">à venir</span></> : e.source === 'faite' ? <> <span className="ep-chip pc-compteur-puce">faite en classe</span></> : null}
        </span>
      </span>
    </>
  )
  if (e.source === 'agenda' && e.evenementId) {
    return (
      <li>
        <Link className="agenda-a-venir-ligne avec-tuile pc-compteur-ligne" to={`${base}?fiche=${e.evenementId}`}>
          {contenu}
        </Link>
      </li>
    )
  }
  const s = seances.find((x) => x.id === e.seanceId)
  return (
    <li>
      <button type="button" className="agenda-a-venir-ligne avec-tuile pc-compteur-ligne" disabled={!s} onClick={() => s && ctx.voir(s)}>
        {contenu}
        <span className="carnet-sr"> (ouvrir la séance)</span>
      </button>
    </li>
  )
}
