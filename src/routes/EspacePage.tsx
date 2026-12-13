import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import '../components/carnet/carnet.css'
import { BandeauEspace } from '../components/compte/BandeauEspace'
import { CartePremiersPas as CartePremiersPasCarte } from '../components/compte/CartePremiersPas'
import { CarteNouveautes } from '../components/compte/CarteNouveautes'
import { CarteRentree } from '../components/compte/CarteRentree'
import { VisiteEspace } from '../components/compte/VisiteEspace'
import { IconeTrait } from '../components/compte/IconesEspace'
import { MenuEspace, PORTES } from '../components/compte/MenuEspace'
import { EnTeteCompte, PageCompte, PageReservee } from '../components/compte/PageReservee'
import '../components/compte/profil.css'
import '../components/compte/espace-pages.css'
import { texteReperes } from '../components/carnet/outilsCarnet'
import { couleurClasse } from '../components/carnet/contexteCarnet'
import { dateIso, numeroHeureTexte } from '../lib/carnet'
import { dateJourLong, motifCourt } from '../lib/agendaEvenements'
import { resumeDevoir } from '../lib/carnetDevoirs'
import { estConnecteActif, useCompte } from '../lib/compteContexte'
import { messageErreur } from '../lib/compteValidation'
import { aVenir, chapitreDeLInterro, chargerDonneesEspace, coursDuJour, lienProjection, type AVenir, type CoursDuJour, type DonneesEspace } from '../lib/espaceProfesseur'
import { nomEvaluation } from '../lib/evaluationAnnoncee'
import { sansCouper } from '../components/carnet/sansCouper'
import { compteursClasses, texteDevoirs, texteEvaluations, textePeriode } from '../lib/compteurEvaluations'
import { dateLongue, heureFr, reperesEnSuite, tuileDate } from '../lib/habillageEspace'
import { useOrdreChapitres } from '../lib/ordreChapitres'
import { MatiereANoter, ouvrirProposition, usePropositionsGardees } from '../components/carnet/MatiereProjetee'

/**
 * `/espace` — tableau de bord de l'espace professeur (maquettes « dashboard » et « téléphone » validées le
 * 27/11/2026) : page d'arrivée après la connexion. Réservée (`PageReservee`), jamais pré-rendue ni
 * indexée. « Aujourd'hui » (cours du jour tirés de l'horaire et des séances du carnet : Projeter le
 * chapitre en cours, ou Noter la séance), « À venir » (évaluations, devoirs, événements, remises du
 * bulletin des trois semaines), puis les quatre portes. Aucune donnée inventée : tout vient du carnet.
 * Habillage du 02/12/2026 (direction A « Même maison ») : « Premiers pas » en une ligne, « Aujourd'hui » dans
 * une carte sombre (comme « Reprendre » côté élève) avec les heures en grands chiffres Fraunces, « À venir »
 * avec les dates en tuiles, les quatre portes en cartes à lignes chevron.
 */
export function EspacePage() {
  return (
    <PageCompte titre="Tableau de bord" large sansTete>
      <TeteDeRepli />
      <PageReservee>
        <TableauDeBord />
      </PageReservee>
    </PageCompte>
  )
}

function TeteDeRepli() {
  const compte = useCompte()
  return estConnecteActif(compte) ? null : <EnTeteCompte titre="Tableau de bord" />
}

/** Carte « Premiers pas » (décidée le 27/11/2026, maquette « premiers ») : six étapes cochées d'après les
 * données réelles, en tête du tableau de bord tant qu'il en reste une et qu'elle n'est pas masquée
 * (`components/compte/CartePremiersPas.tsx`, `lib/premiersPas.ts`). */
function CartePremiersPas({ donnees }: { donnees: DonneesEspace | null }) {
  const compte = useCompte()
  if (!compte.profil) return null
  return <CartePremiersPasCarte donnees={donnees} ecoles={compte.ecoles.length} uid={compte.profil.id} />
}

function TableauDeBord() {
  const compte = useCompte()
  const client = compte.client
  const id = useId()
  // L'ordre du professeur (« Mon ordre des chapitres ») : re-rendu quand il arrive.
  useOrdreChapitres()
  const [donnees, setDonnees] = useState<DonneesEspace | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [maintenant, setMaintenant] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setMaintenant(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])

  const charger = useCallback(async () => {
    if (!client) return
    try {
      setDonnees(await chargerDonneesEspace(client))
      setErreur(null)
    } catch (ex) {
      setErreur(messageErreur(ex))
    }
  }, [client])
  useEffect(() => {
    void charger()
  }, [charger])

  const aujourdhui = dateIso(maintenant)
  const minutes = maintenant.getHours() * 60 + maintenant.getMinutes()
  const jour = useMemo(() => (donnees ? coursDuJour(donnees, aujourdhui, minutes) : null), [donnees, aujourdhui, minutes])
  const prochains = useMemo(() => (donnees ? aVenir(donnees, aujourdhui, { jours: 21, max: 6, ecoles: compte.ecoles }) : []), [donnees, aujourdhui, compte.ecoles])

  const profil = compte.profil
  if (!profil) return null
  const reperes = texteReperes(aujourdhui)
  const surtitre = `${dateLongue(aujourdhui)}${reperes ? ` · ${reperesEnSuite(reperes)}` : ''}`
  const classes = donnees?.classes ?? []

  return (
    <div className="espace-tdb">
      <MenuEspace>
        <BandeauEspace titreId={`${id}-titre`} surtitre={surtitre} titre={`Bonjour ${profil.nom_affiche}`} icone={null} />

        {erreur && (
          <div className="compte-encadre compte-erreur" role="alert">
            <p>{erreur}</p>
            <button type="button" className="compte-bouton-secondaire" onClick={() => void charger()}>
              Réessayer
            </button>
          </div>
        )}

        {/* Nouveautés (12/12/2026, maquette 07) : versionnées dans `lib/nouveautes.ts`, masquables. */}
        <CarteNouveautes />
        {/* Nouvelle année scolaire (0024) : du 1er juillet au 30 septembre, s'il reste des classes de l'an passé. */}
        {donnees && <CarteRentree classes={donnees.classes} seances={donnees.seances} aujourdhui={aujourdhui} />}
        <CartePremiersPas donnees={donnees} />
        <MatiereANoter client={client} classes={classes} onEnregistre={() => void charger()} />

        <div className="ep-tdb-haut">
          <section className="ep-carte ep-nuit ep-aujourdhui" aria-labelledby={`${id}-auj`} data-visite="aujourdhui">
            <div className="ep-carte-tete">
              <h2 id={`${id}-auj`}>Aujourd'hui</h2>
              <Link className="ep-bouton clair" to="/carnet/semaine">
                Ma semaine <IconeTrait nom="chevron" taille={16} />
              </Link>
            </div>
            <Aujourdhui donnees={donnees} jour={jour} erreur={erreur !== null} aujourdhui={aujourdhui} minutes={minutes} />
          </section>

          <section className="ep-carte ep-avenir" aria-labelledby={`${id}-avenir`} data-visite="avenir">
            <div className="ep-carte-tete">
              <h2 id={`${id}-avenir`}>À venir</h2>
              <Link className="ep-lien" to="/carnet/agenda">
                Agenda complet
              </Link>
            </div>
            {donnees === null ? (
              <p className="ep-vide">{erreur ? '—' : 'Chargement…'}</p>
            ) : prochains.length === 0 ? (
              <p className="ep-vide">Rien d'annoncé pour les trois prochaines semaines.</p>
            ) : (
              <ul className="ep-avenir-liste">
                {prochains.map((a) => (
                  <LigneAVenir key={a.cle} a={a} classes={classes} />
                ))}
              </ul>
            )}
            {classes.length > 0 && (
              <p className="ep-avenir-actions">
                <Link className="ep-bouton" to="/carnet/annoncer">
                  <IconeTrait nom="evaluation" />
                  Annoncer une évaluation
                </Link>
                <Link className="ep-bouton" to="/carnet/annoncer?quoi=devoir">
                  <IconeTrait nom="devoir" />
                  Donner un devoir
                </Link>
              </p>
            )}
          </section>
        </div>

        {donnees && !donnees.carnetAbsent && classes.length > 0 && <CarteCompteurPeriode donnees={donnees} aujourdhui={aujourdhui} />}

        <section aria-label="Les quatre portes de l'espace professeur" className="ep-portes-cartes">
          {PORTES.filter((p) => p.cle !== 'tableau').map((p) => (
            <article key={p.cle} className={`ep-carte ep-porte-carte ep-porte-${p.cle}`} aria-labelledby={`${id}-${p.cle}`}>
              <span className="ep-porte-icone ep-tuile" aria-hidden="true">
                {p.icone('bandeau')}
              </span>
              <div className="ep-porte-carte-texte">
                <h2 id={`${id}-${p.cle}`}>
                  <Link to={p.to}>{p.libelle}</Link>
                </h2>
                <p className="ep-porte-phrase">{p.phrase}</p>
                <p className="ep-porte-court">{p.court}</p>
                <ul className="ep-porte-liens">
                  {p.liens.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to}>
                        <span>{l.libelle}</span>
                        <IconeTrait nom="chevron" taille={16} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <IconeTrait nom="chevron" taille={18} className="ep-porte-chevron" />
            </article>
          ))}
        </section>
      </MenuEspace>
      {/* Visite guidée (12/12/2026, maquette 06) : première arrivée, « ? », ou `?visite=espace`. */}
      <VisiteEspace pret={donnees !== null || erreur !== null} />
    </div>
  )
}

/**
 * « Évaluations et devoirs de la période » (02/12/2026, demande du professeur : savoir, pour chaque classe, s'il a
 * fait beaucoup d'évaluations et de devoirs avant la remise des points) : une ligne par classe, dans l'ordre du carnet —
 * pastille de la classe, évaluations faites (+ à venir), devoirs donnés (dont à rendre), période de l'école de la classe
 * et repère de la remise en jours de classe. Toute la ligne mène au compteur détaillé de la page de la classe
 * (`#evaluation`). Logique PURE : `lib/compteurEvaluations.ts`.
 */
function CarteCompteurPeriode({ donnees, aujourdhui }: { donnees: DonneesEspace; aujourdhui: string }) {
  const id = useId()
  const lignes = useMemo(
    () =>
      compteursClasses({
        classes: donnees.classes,
        seances: donnees.seances,
        evenements: donnees.agenda.actif ? donnees.agenda.evenements : [],
        periodes: donnees.agenda.actif ? donnees.agenda.periodes : [],
        aujourdhui,
      }),
    [donnees, aujourdhui],
  )
  const sansPeriode = lignes.some((l) => l.compteur.periode.sansPeriode)
  return (
    <section className="ep-carte ep-compteur" aria-labelledby={`${id}-titre`}>
      <div className="ep-carte-tete">
        <h2 id={`${id}-titre`}>Évaluations et devoirs de la période</h2>
      </div>
      <p className="ep-compteur-phrase">Pour chaque classe, ce que vous avez fait depuis le début de la période en cours, jusqu'à la remise des points.</p>
      <ul className="ep-compteur-liste">
        {lignes.map(({ classe, compteur: c, repere }) => {
          const evals = texteEvaluations(c).replace(/^\d+ /, '')
          const devoirs = texteDevoirs(c).replace(/^\d+ /, '')
          return (
            <li key={classe.id}>
              <Link to={`/carnet/classe/${classe.id}#evaluation`} className={`ep-compteur-ligne carnet-c${couleurClasse(donnees.classes, classe.id)}`}>
                <span className="ep-cl doux ep-compteur-classe">{classe.nom}</span>
                <span className="ep-sr"> : </span>
                <span className="ep-compteur-chiffre eval">
                  <b>{c.faites}</b> {sansCouper(evals)}
                </span>
                <span className="ep-sr"> · </span>
                <span className="ep-compteur-chiffre devoir">
                  <b>{c.devoirs.length}</b> {sansCouper(devoirs)}
                </span>
                <span className="ep-sr"> — </span>
                <span className="ep-compteur-periode">
                  <strong>{c.periode.sansPeriode ? 'Depuis la rentrée' : textePeriode(c.periode)}</strong>
                  {repere && <span>{repere}</span>}
                  {c.periode.sansPeriode && <span>dates de remise à fixer</span>}
                </span>
                <IconeTrait nom="chevron" taille={18} className="ep-compteur-chevron" />
              </Link>
            </li>
          )
        })}
      </ul>
      {sansPeriode && (
        <p className="ep-compteur-note">
          Sans date de remise, le compteur part de la rentrée —{' '}
          <Link className="ep-lien" to="/carnet/reglages">
            fixez vos dates de remise dans les réglages
          </Link>
        </p>
      )}
    </section>
  )
}

/** Une ligne d'« À venir » : tuile de date (grand chiffre Fraunces ; rouge pour une évaluation), titre, classe
 * (pastille douce de sa couleur), détail, rappel J−n. Toute la ligne mène à sa page (fiche, semaine, réglages). */
function LigneAVenir({ a, classes }: { a: AVenir; classes: DonneesEspace['classes'] }) {
  const t = tuileDate(a.date)
  const classe = a.classeId ? classes.find((c) => c.id === a.classeId) : undefined
  return (
    <li>
      <Link to={a.lien} className={`ep-avenir-ligne ${a.sorte}`}>
        <span className={`ep-date${a.sorte === 'evaluation' ? ' rouge' : ''}`} aria-hidden="true">
          {t.jour}
          <b>{t.numero}</b>
          {t.mois}
        </span>
        <span className="ep-avenir-texte">
          <span className="ep-sr">{a.dateTexte} : </span>
          {a.titre ? (
            <>
              <span className="ep-avenir-titre">
                <strong>{a.titre}</strong>
                {classe && (
                  <>
                    {' · '}
                    <span className={`ep-cl doux carnet-c${couleurClasse(classes, classe.id)}`}>{classe.nom}</span>
                  </>
                )}
              </span>
              {a.detail && <span className="ep-avenir-detail">{a.detail}</span>}
            </>
          ) : (
            <span className="ep-avenir-titre">{a.texte}</span>
          )}
          {a.rappel && <span className="ep-rappel">{a.rappel}</span>}
        </span>
      </Link>
    </li>
  )
}

function Aujourdhui({ donnees, jour, erreur, aujourdhui, minutes }: { donnees: DonneesEspace | null; jour: ReturnType<typeof coursDuJour> | null; erreur: boolean; aujourdhui: string; minutes: number }) {
  if (!donnees || !jour) return <p className="ep-vide">{erreur ? '—' : 'Chargement…'}</p>
  if (donnees.carnetAbsent || donnees.classes.length === 0) {
    return (
      <div className="ep-vide-bloc">
        <p className="ep-vide">Pas encore de classe : ajoutez vos classes et votre horaire de la semaine, vos cours du jour s'afficheront ici.</p>
        <Link className="ep-bouton principal" to="/carnet">
          Mes classes <IconeTrait nom="chevron" taille={16} />
        </Link>
      </div>
    )
  }
  if (jour.sansHoraire) {
    return (
      <div className="ep-vide-bloc">
        <p className="ep-vide">Votre horaire de la semaine n'est pas encore rempli : remplissez-le pour retrouver ici vos cours du jour.</p>
        <p className="ep-actions">
          <Link className="ep-bouton principal" to="/carnet/horaire">
            Mon horaire <IconeTrait nom="chevron" taille={16} />
          </Link>
          <Link className="ep-bouton clair" to="/carnet">
            Mes classes <IconeTrait nom="chevron" taille={16} />
          </Link>
        </p>
      </div>
    )
  }
  const etat = jour.etat
  if (jour.cours.length === 0) {
    const texte =
      etat?.type === 'weekend'
        ? 'Week-end : pas de cours aujourd’hui.'
        : etat?.type === 'conge'
          ? `Congé : ${etat.libelle ?? ''} — pas de cours.`
          : etat?.type === 'ete'
            ? 'Vacances d’été : pas de cours.'
            : 'Aucun cours aujourd’hui dans votre horaire.'
    return <p className="ep-vide">{texte}</p>
  }
  // UNE action pleine dans la carte : « Noter la séance » du cours en cours s'il est à noter, sinon du premier à noter.
  const enCours = (c: CoursDuJour) => !!c.creneau && c.creneau.debut <= minutes && minutes < c.creneau.fin
  const aNoter = jour.cours.filter((c) => c.aNoter && !c.supprime && c.classe)
  const plein = (aNoter.find(enCours) ?? aNoter[0])?.cle ?? null
  return (
    <>
      <ul className="ep-cours-liste">
        {jour.cours.map((c) => (
          <LigneCours key={c.cle} c={c} aujourdhui={aujourdhui} maintenant={enCours(c)} fini={!!c.creneau && c.creneau.fin <= minutes} plein={c.cle === plein} classes={donnees.classes} />
        ))}
      </ul>
      <p className="ep-carte-pied">
        <Link className="ep-lien" to="/carnet/aujourdhui">
          Voir la journée en détail <IconeTrait nom="chevron" taille={16} />
        </Link>
      </p>
    </>
  )
}

function LigneCours({ c, aujourdhui, maintenant, fini, plein, classes }: { c: CoursDuJour; aujourdhui: string; maintenant: boolean; fini: boolean; plein: boolean; classes: DonneesEspace['classes'] }) {
  // Projection faite pendant ce cours et gardée (« Plus tard », fenêtre fermée) : « Noter la séance » ouvre
  // directement sa proposition préremplie (étapes et exercices montrés), sinon le panneau de Mes classes.
  const gardees = usePropositionsGardees()
  const gardee = c.classe ? gardees.find((p) => p.classeId === c.classe!.id && p.date === aujourdhui && p.creneau.debut === c.debut) : undefined
  const nom = c.classe?.nom ?? 'Classe'
  const couleur = c.classe ? ` carnet-c${couleurClasse(classes, c.classe.id)}` : ''
  const r = c.resume
  const heure = heureFr(c.debut)
  if (c.supprime) {
    return (
      <li className={`ep-cours supprime${couleur}`}>
        <span className="ep-cours-heure">{heure}</span>
        <div className="ep-cours-texte">
          <p className="ep-cours-ligne">
            <span className="ep-cl doux">{nom}</span> <span>Pas cours — {motifCourt(c.supprime.evenement)}</span>
          </p>
        </div>
      </li>
    )
  }
  const etape = r?.etape
  const noterLien = `/carnet/aujourdhui?noter=${encodeURIComponent(c.classe?.id ?? '')}`
  const projeter = r?.chapitre ? lienProjection(r.chapitre, etape?.id) : null
  // Une séance notée et finie n'a plus d'action (« ✓ Notée ») ; un cours à noter propose Noter (+ Projeter) ;
  // un cours à venir propose Projeter (sinon Noter, quand aucun chapitre n'est encore noté).
  const montrerProjeter = !!projeter && !(c.seance && fini)
  const montrerNoter = !!c.classe && !c.seance && (c.aNoter || !projeter)
  const numero = c.creneau ? numeroHeureTexte(c.creneau.heureDebut, c.creneau.heureFin) : ''
  const sous = [etape ? `« ${etape.titre} »` : '', c.aNoter ? 'matière vue à noter' : maintenant ? 'en cours' : '', c.creneau && c.creneau.nbHeures > 1 ? 'heure double' : ''].filter(Boolean)
  const boutonNoter = (
    <>
      <IconeTrait nom="coche" />
      <span className="ep-cours-action-texte">Noter la séance</span>
    </>
  )
  return (
    <li className={`ep-cours${maintenant ? ' maintenant' : ''}${montrerNoter && montrerProjeter ? ' deux-actions' : ''}${couleur}`}>
      <span className="ep-cours-heure">{heure}</span>
      <div className="ep-cours-texte">
        {maintenant && <span className="ep-cours-maintenant">Maintenant{numero ? ` · ${numero}` : ''}</span>}
        <p className="ep-cours-ligne">
          <span className="ep-cl">{nom}</span>{' '}
          {r?.chapitre ? (
            <strong>
              {r.titreCourt}
              {etape ? ` — point ${etape.numero}` : ''}
            </strong>
          ) : (
            <span>chapitre pas encore noté</span>
          )}
        </p>
        {sous.length > 0 && <p className="ep-cours-sous">{sous.join(' · ')}</p>}
        {(c.devoirs.length > 0 || c.interros.length > 0) && (
          <span className="ep-cours-chips">
            {c.devoirs.map((s) => (
              <span key={s.id} className="ep-chip devoir">
                devoir à rendre{resumeDevoir(s, 40) ? ` : ${resumeDevoir(s, 40)}` : ''}
              </span>
            ))}
            {c.interros.map((e) => (
              <Link key={e.id} className="ep-chip evaluation" to={`/carnet/classe/${e.classe_id}?fiche=${e.id}`}>
                {nomEvaluation(e.intitule)} {dateJourLong(e.du)}
                {chapitreDeLInterro(e) ? ` · ${chapitreDeLInterro(e)}` : ''}
                <span className="carnet-sr"> (ouvrir la fiche)</span>
              </Link>
            ))}
          </span>
        )}
      </div>
      {c.seance && (
        <span className="ep-cours-etat">
          <IconeTrait nom="coche" />
          Notée<span className="carnet-sr"> : matière vue notée</span>
        </span>
      )}
      {(montrerNoter || montrerProjeter) && (
        <div className="ep-cours-act">
          {montrerNoter &&
            (gardee ? (
              <button type="button" className={`ep-bouton ep-cours-action ${plein ? 'principal' : 'clair'}`} onClick={() => ouvrirProposition(gardee.id)} aria-label={`Noter la séance (${nom}) : proposition préremplie d'après votre projection`}>
                {boutonNoter}
              </button>
            ) : (
              <Link className={`ep-bouton ep-cours-action ${plein ? 'principal' : 'clair'}`} to={noterLien} aria-label={`Noter la séance (${nom})`}>
                {boutonNoter}
              </Link>
            ))}
          {montrerProjeter && projeter && (
            <Link className="ep-bouton clair ep-cours-action" to={projeter} aria-label={`Projeter ${r?.titreCourt ?? ''}${etape ? `, point ${etape.numero}` : ''} (${nom})`}>
              <IconeTrait nom="projeter" />
              <span className="ep-cours-action-texte">Projeter</span>
            </Link>
          )}
        </div>
      )}
    </li>
  )
}
