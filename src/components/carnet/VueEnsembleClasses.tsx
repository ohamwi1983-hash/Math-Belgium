import { useId } from 'react'
import { Link } from 'react-router-dom'
import { dateIso, libelleNiveau, type Classe, type Seance } from '../../lib/carnet'
import type { DonneesHoraire } from '../../lib/carnetDonnees'
import type { DonneesAgenda } from '../../lib/agendaDonnees'
import { reperesClasse, resumeClasse } from '../../lib/espaceProfesseur'
import { quandProchainCours } from '../../lib/habillageEspace'
import { IconeTrait, type NomTrait } from '../compte/IconesEspace'
import { couleurClasse } from './contexteCarnet'

/**
 * Vue d'ensemble de « Mes classes » (`/carnet`, maquette « classes » validée le 27/11/2026, habillée le
 * 02/12/2026 selon la direction A) : une carte par classe — pastille de la couleur de la classe, nom, niveau
 * et heures par semaine, chapitre en cours et point, barre des points vus (couleur de la classe), prochain
 * cours, prochaine évaluation (J−n), « n à noter » / « Tout est noté », puis ses actions en LIGNES À CHEVRON
 * (téléphone : deux colonnes de boutons) : Matière vue, Difficultés signalées (n) (0014), Devoirs et
 * évaluations, Page des élèves, Annoncer une évaluation, Donner un devoir. Tout vient du carnet.
 */
export function VueEnsembleClasses({
  classes,
  seances,
  horaire,
  agenda,
  maintenant,
  pageEleves,
  ceQuiCoince,
}: {
  classes: Classe[]
  seances: Seance[]
  horaire: DonneesHoraire
  agenda: DonneesAgenda
  maintenant: Date
  pageEleves: (classeId: string) => 'publiee' | 'coupee' | 'aucune' | 'inactive'
  /** « Ce qui coince » (0014) : nombre de signalements des 14 derniers jours, `null` si l'option est coupée et rien n'est signalé (pas de bouton). */
  ceQuiCoince?: (classeId: string) => number | null
}) {
  const id = useId()
  const aujourdhui = dateIso(maintenant)
  const minutes = maintenant.getHours() * 60 + maintenant.getMinutes()
  const donnees = { horaire, agenda, classes, seances }
  return (
    <section className="ep-vue-classes" aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} className="carnet-sr">
        Mes classes : vue d'ensemble
      </h2>
      <div className="ep-classes-grille" id="page-des-eleves">
        {classes.map((c) => {
          const r = resumeClasse(c, seances)
          const reperes = reperesClasse(c.id, donnees, aujourdhui, minutes)
          const pourcent = r.etapesTotal > 0 ? Math.round((100 * r.etapesVues) / r.etapesTotal) : 0
          const etatPage = pageEleves(c.id)
          const heures = horaire.actif ? horaire.cases.filter((k) => k.classe_id === c.id).length : 0
          const aNoter = reperes.aNoterNombre ?? 0
          const difficultes = ceQuiCoince?.(c.id) ?? null
          const actions: { to: string; icone: NomTrait; libelle: string; sr?: string }[] = [
            { to: `/carnet/classe/${c.id}`, icone: 'liste', libelle: 'Matière vue' },
            ...(difficultes != null ? [{ to: `/carnet/classe/${c.id}#ce-qui-coince`, icone: 'question' as const, libelle: `Difficultés signalées${difficultes > 0 ? ` (${difficultes})` : ''}` }] : []),
            { to: `/carnet/classe/${c.id}#evaluation`, icone: 'evaluation', libelle: 'Devoirs et évaluations' },
            { to: `/carnet/classe/${c.id}/eleves`, icone: 'page', libelle: 'Page des élèves', sr: etatPage === 'publiee' ? ' (publiée)' : etatPage === 'coupee' ? ' (code coupé)' : '' },
            { to: `/carnet/annoncer?classe=${encodeURIComponent(c.id)}`, icone: 'plus', libelle: 'Annoncer une évaluation' },
            { to: `/carnet/annoncer?classe=${encodeURIComponent(c.id)}&quoi=devoir`, icone: 'devoir', libelle: 'Donner un devoir' },
          ]
          return (
            <article key={c.id} className={`ep-carte ep-classe carnet-c${couleurClasse(classes, c.id)}`} aria-labelledby={`${id}-${c.id}`}>
              <div className="ep-classe-tete">
                <span className="ep-classe-point" aria-hidden="true" />
                <h3 id={`${id}-${c.id}`}>
                  <Link to={`/carnet/classe/${c.id}`}>{c.nom}</Link>
                </h3>
                {aNoter > 0 && (
                  <span className="ep-chip anoter">
                    {aNoter} à noter<span className="carnet-sr"> — {reperes.aNoter}</span>
                  </span>
                )}
              </div>
              {(c.niveau || heures > 0) && (
                <p className="ep-classe-niveau">
                  {[c.niveau ? libelleNiveau(c.niveau) : '', heures > 0 ? `${heures} h/semaine` : ''].filter(Boolean).join(' · ')}
                </p>
              )}
              {r.chapitre ? (
                <>
                  <p className="ep-classe-en-cours">
                    <span className="ep-classe-etiquette">En cours</span>
                    <span className="carnet-sr"> : </span>
                    <strong className="ep-classe-chapitre">{r.titreCourt}</strong>
                    {r.etape && (
                      <span className="ep-classe-point-texte">
                        {`point ${r.etape.numero}`} « {r.etape.titre} »
                      </span>
                    )}
                  </p>
                  {r.etapesTotal > 0 && (
                    <div className="ep-classe-progres">
                      <span
                        className="ep-progres"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={r.etapesTotal}
                        aria-valuenow={r.etapesVues}
                        aria-label={`Points vus dans ${r.titreCourt}`}
                        aria-valuetext={`${r.etapesVues} point${r.etapesVues > 1 ? 's' : ''} sur ${r.etapesTotal}`}
                      >
                        <span style={{ width: `${pourcent}%` }} />
                      </span>
                      <span className="ep-classe-progres-texte">
                        {r.etapesVues} point{r.etapesVues > 1 ? 's' : ''} sur {r.etapesTotal} vu{r.etapesVues > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <p className="ep-classe-en-cours">Aucune matière vue notée pour l'instant.</p>
              )}
              <ul className="ep-classe-infos">
                {reperes.prochain && (
                  <li>
                    <IconeTrait nom="horloge" />
                    <span>
                      Prochain cours : <strong>{quandProchainCours(reperes.prochain, aujourdhui)}</strong>
                    </span>
                  </li>
                )}
                {reperes.evaluation ? (
                  <li className="ep-classe-alerte">
                    <IconeTrait nom="evaluation" />
                    <span>
                      {reperes.evaluationId ? (
                        <Link className="ep-lien-fiche" to={`/carnet/classe/${c.id}?fiche=${reperes.evaluationId}`}>
                          {reperes.evaluation}
                          <span className="carnet-sr"> (prochaine évaluation : ouvrir la fiche)</span>
                        </Link>
                      ) : (
                        reperes.evaluation
                      )}
                      {reperes.rappel && (
                        <>
                          {' '}
                          <span className="ep-rappel">{reperes.rappel}</span>
                        </>
                      )}
                    </span>
                  </li>
                ) : (
                  agenda.actif && (
                    <li className="ep-classe-faible">
                      <IconeTrait nom="evaluation" />
                      <span>Aucune évaluation annoncée</span>
                    </li>
                  )
                )}
                {reperes.aNoter ? (
                  // Plusieurs séances : la pastille « n à noter » le dit déjà ; une seule : laquelle.
                  aNoter === 1 && (
                    <li>
                      <IconeTrait nom="liste" />
                      <span>{reperes.aNoter.charAt(0).toUpperCase() + reperes.aNoter.slice(1)}</span>
                    </li>
                  )
                ) : (
                  heures > 0 && (
                    <li className="ep-classe-ok">
                      <IconeTrait nom="coche" />
                      <span>Tout est noté</span>
                    </li>
                  )
                )}
              </ul>
              <ul className="ep-classe-actions">
                {actions.map((a) => (
                  <li key={a.to}>
                    <Link className="ep-bouton ep-ligne" to={a.to}>
                      <IconeTrait nom={a.icone} />
                      <span className="ep-ligne-texte">
                        {a.libelle}
                        <span className="carnet-sr">
                          {' '}
                          — {c.nom}
                          {a.sr ?? ''}
                        </span>
                      </span>
                      <IconeTrait nom="chevron" taille={16} className="ep-ligne-chevron" />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}
