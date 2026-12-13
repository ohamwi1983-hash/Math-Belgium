import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import type { SupabaseClient } from '@supabase/supabase-js'
import { findChapter } from '../../content/chaptersIndex'
import { dateLongue, libelleNiveau, texteBrut, type Classe, type Seance } from '../../lib/carnet'
import type { Evenement } from '../../lib/agendaEvenements'
import { aUnDevoir, resumeDevoir } from '../../lib/carnetDevoirs'
import type { Ecole } from '../../lib/compteValidation'
import { nomEvaluation } from '../../lib/nomEvaluation'
import { anneeDeLaClasse, anneesPrecedentes } from '../../lib/nouvelleAnnee'
import { chapitresAnnotes } from '../../lib/nouvelleAnneeDonnees'
import { MenuActions } from './MenuActions'
import { ProgressionClasse } from './ProgressionClasse'
import { resumeSeance, trierRecentes } from './outilsCarnet'
import './page-classe.css'
import './nouvelle-annee.css'

const titreChapitre = (cle: string): string => {
  const [niveau, slug] = cle.split('/')
  const ch = niveau && slug ? findChapter(niveau, slug) : undefined
  return ch ? texteBrut(ch.title) : cle
}

/**
 * « Années précédentes » (0024) : section REPLIÉE en bas de la vue d'ensemble de « Mes classes » (`/carnet`), classes
 * archivées groupées par année scolaire (la plus récente d'abord), chacune vers sa page en lecture seule. Dessous, le
 * lien permanent « Passer à la nouvelle année scolaire… ».
 */
export function AnneesPrecedentes({ classes, seances, archivage }: { classes: Classe[]; seances: Seance[]; archivage: boolean }) {
  const id = useId()
  const groupes = anneesPrecedentes(classes, seances)
  const n = groupes.reduce((t, g) => t + g.classes.length, 0)
  return (
    <>
      {n > 0 && (
        <details className="na-annees" id="annees-precedentes" open={typeof window !== 'undefined' && window.location.hash === '#annees-precedentes' ? true : undefined}>
          <summary>
            Années précédentes <span className="na-detail">({n} classe{n > 1 ? 's' : ''} archivée{n > 1 ? 's' : ''})</span>
          </summary>
          <div className="na-annees-corps">
            <p className="na-aide">En lecture seule : matière vue, évaluations, devoirs et annotations restent consultables. « Remettre dans mes classes » est dans le menu « Plus » de la classe.</p>
            {groupes.map((g) => (
              <section key={g.annee} className="na-annee" aria-labelledby={`${id}-${g.annee}`}>
                <h3 id={`${id}-${g.annee}`}>{g.annee}</h3>
                <ul role="list">
                  {g.classes.map((c) => {
                    const ns = seances.filter((s) => s.classe_id === c.id).length
                    return (
                      <li key={c.id}>
                        <Link to={`/carnet/classe/${c.id}`}>
                          <strong>{c.nom}</strong>
                          <span className="na-detail">{[c.niveau ? libelleNiveau(c.niveau) : null, `${ns} séance${ns > 1 ? 's' : ''}`].filter(Boolean).join(' · ')}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </details>
      )}
      <p className="na-pied-ensemble">
        <span>Nouvelle année scolaire ?</span>
        <Link to="/carnet/nouvelle-annee">Passer à la nouvelle année scolaire…</Link>
        {!archivage && <span className="na-detail">(demande la migration 0024)</span>}
      </p>
    </>
  )
}

/**
 * Page d'une classe ARCHIVÉE (0024) — LECTURE SEULE : bandeau « Classe archivée — 2026-2027 », aucune action d'ajout ni
 * de modification ; « Remettre dans mes classes » dans « Plus » (confirmation dans la page). Matière vue (progression +
 * fil des séances), évaluations et devoirs, chapitres dont les annotations de projection sont gardées.
 */
export function PageClasseArchivee({
  classe,
  classes,
  seances,
  evenements,
  ecoles,
  client,
  uid,
  occupe,
  onRemettre,
}: {
  classe: Classe
  classes: Classe[]
  seances: Seance[]
  evenements: Evenement[]
  ecoles: Ecole[]
  client: SupabaseClient
  uid: string
  occupe: boolean
  onRemettre: () => Promise<boolean>
}) {
  const id = useId()
  const [confirmer, setConfirmer] = useState(false)
  const [annotes, setAnnotes] = useState<string[] | null>(null)
  const siennes = trierRecentes(seances.filter((s) => s.classe_id === classe.id))
  const annee = anneeDeLaClasse(classe, seances)
  const ecole = ecoles.find((e) => e.id === classe.ecole_id)?.nom ?? ''
  const memeNom = classes.some((c) => c.id !== classe.id && !c.archivee_le && c.ecole_id === classe.ecole_id && c.nom.trim().toLowerCase() === classe.nom.trim().toLowerCase())
  const interros = evenements
    .filter((e) => e.type === 'interrogation' && e.classe_id === classe.id)
    .map((e) => ({ date: e.du, nom: nomEvaluation(e.intitule, seances.find((s) => s.evaluation_evenement === e.id)?.evaluation_type), chapitre: e.chapitre }))
  const faites = siennes.filter((s) => s.evaluation_type === 'faite').map((s) => ({ date: s.date_seance, nom: 'Interro faite en classe', chapitre: `${s.niveau}/${s.chapitre}` }))
  const evaluations = [...interros, ...faites].sort((a, b) => (a.date < b.date ? 1 : -1))
  const devoirs = siennes.filter(aUnDevoir)

  useEffect(() => {
    let vivant = true
    void chapitresAnnotes(client, uid, classe.id).then((l) => vivant && setAnnotes(l))
    return () => {
      vivant = false
    }
  }, [client, uid, classe.id])

  return (
    <div className="carnet-vue pc na-archivee">
      <nav className="pc-ariane" aria-label="Fil d’Ariane">
        <ol>
          <li>
            <Link to="/carnet">Mes classes</Link>
          </li>
          <li>
            <Link to="/carnet#annees-precedentes">Années précédentes</Link>
          </li>
          <li aria-current="page">{classe.nom}</li>
        </ol>
      </nav>

      <div className="pc-tete">
        <div className="pc-tete-texte">
          <h1 className="pc-nom">{classe.nom}</h1>
          <p className="pc-meta">
            {[classe.niveau ? libelleNiveau(classe.niveau) : 'niveau non précisé', ecole, `${siennes.length} séance${siennes.length > 1 ? 's' : ''} notée${siennes.length > 1 ? 's' : ''}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        <MenuActions
          classe="pc-plus"
          libelle={`Plus d’actions pour la ${classe.nom} (classe archivée) : remettre dans mes classes`}
          etiquette={
            <>
              <span aria-hidden="true">⋯</span> Plus
            </>
          }
          actions={[{ texte: 'Remettre dans mes classes', onChoisir: () => setConfirmer(true), desactive: occupe }]}
        />
      </div>

      <p className="na-bandeau-archive" role="note">
        <strong>Classe archivée — {annee}</strong>
        <span>Lecture seule : rien ne peut y être ajouté ni modifié. Sa page des élèves est coupée.</span>
      </p>

      {confirmer && (
        <div className="na-confirmer" role="group" aria-labelledby={`${id}-conf`}>
          <p id={`${id}-conf`}>
            <strong>Remettre la {classe.nom} dans vos classes ?</strong> Elle revient dans le quotidien (horaire, Noter la séance, tableau de bord). Sa page des élèves reste coupée : créez un
            nouveau code pour la republier.
          </p>
          {memeNom && <p className="compte-erreur-champ">Une autre classe « {classe.nom} » est déjà dans vos classes (même école) : renommez-la d’abord, sinon le serveur refusera.</p>}
          <div className="na-boutons">
            <button
              type="button"
              className="ep-bouton principal"
              disabled={occupe}
              onClick={() =>
                void onRemettre().then((ok) => {
                  if (ok) setConfirmer(false)
                })
              }
            >
              Remettre dans mes classes
            </button>
            <button type="button" className="ep-bouton" autoFocus onClick={() => setConfirmer(false)} onKeyDown={(e) => e.key === 'Escape' && setConfirmer(false)}>
              Annuler
            </button>
          </div>
        </div>
      )}

      <div className="na-sections">
        <section className="ep-carte na-section" aria-labelledby={`${id}-matiere`}>
          <h2 id={`${id}-matiere`}>Matière vue</h2>
          <ProgressionClasse classe={classe} seances={siennes} autres={[]} />
          <h3>Séances ({siennes.length})</h3>
          {siennes.length === 0 ? (
            <p className="compte-vide">Aucune séance notée.</p>
          ) : (
            <ol className="na-fil">
              {siennes.map((s) => {
                const r = resumeSeance(s)
                return (
                  <li key={s.id}>
                    <span className="na-date">{dateLongue(s.date_seance)}</span>
                    <span className="na-quoi">
                      {r.chapitre}
                      {r.numeros ? ` — ${r.numeros}` : ''}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </section>

        <div className="na-colonne">
          <section className="ep-carte na-section" aria-labelledby={`${id}-evals`}>
            <h2 id={`${id}-evals`}>Évaluations et devoirs</h2>
            <h3>Évaluations ({evaluations.length})</h3>
            {evaluations.length === 0 ? (
              <p className="compte-vide">Aucune évaluation notée.</p>
            ) : (
              <ul className="na-fil" role="list">
                {evaluations.map((e, i) => (
                  <li key={i}>
                    <span className="na-date">{dateLongue(e.date)}</span>
                    <span className="na-quoi">
                      {e.nom}
                      {e.chapitre ? ` — ${titreChapitre(e.chapitre)}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <h3>Devoirs ({devoirs.length})</h3>
            {devoirs.length === 0 ? (
              <p className="compte-vide">Aucun devoir noté.</p>
            ) : (
              <ul className="na-fil" role="list">
                {devoirs.map((s) => (
                  <li key={s.id}>
                    <span className="na-date">
                      Donné le {dateLongue(s.date_seance, false)}
                      {s.devoir_pour ? ` · pour le ${dateLongue(s.devoir_pour, false)}` : ''}
                    </span>
                    <span className="na-quoi">{resumeDevoir(s)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="ep-carte na-section" aria-labelledby={`${id}-annot`}>
            <h2 id={`${id}-annot`}>Annotations de projection</h2>
            {annotes === null ? (
              <p className="compte-vide">Lecture…</p>
            ) : annotes.length === 0 ? (
              <p className="compte-vide">Aucune annotation gardée pour cette classe.</p>
            ) : (
              <>
                <ul className="na-fil" role="list">
                  {annotes.map((c) => (
                    <li key={c}>
                      <span className="na-quoi">{titreChapitre(c)}</span>
                    </li>
                  ))}
                </ul>
                <p className="na-aide">
                  Gardées dans votre compte. Pour les retrouver en projection, reprenez-les pour une nouvelle classe du même niveau (<Link to="/carnet/nouvelle-annee">Passer à la nouvelle année
                  scolaire</Link>).
                </p>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
