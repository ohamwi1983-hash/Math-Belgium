import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { SupabaseClient } from '@supabase/supabase-js'
import { LEVELS } from '../../content/chaptersIndex'
import { dateLongue, libelleNiveau, type Classe, type Seance } from '../../lib/carnet'
import { ecoleParDefaut, type Ecole } from '../../lib/compteValidation'
import type { PagesClasse } from '../../lib/pageClasseDonnees'
import {
  anciennesPourAnnotations,
  anneeDeLaClasse,
  anneeNouvelle,
  annotationsProposees,
  classesAArchiver,
  classesArchivees,
  erreursNouvellesClasses,
  lignesACreer,
  resumeClasseAnnee,
  type LigneNouvelleClasse,
} from '../../lib/nouvelleAnnee'
import { annotationsParClasse, passerNouvelleAnnee, type ResultatNouvelleAnnee } from '../../lib/nouvelleAnneeDonnees'
import { TeteSousPage } from './TeteSousPage'
import './nouvelle-annee.css'

const ETAPES = ['Classes à archiver', 'Nouvelles classes', 'Ordre des chapitres', 'Horaire et périodes', 'Récapitulatif'] as const

/** Message quand 0024 n'est pas collée (aussi lu par les vérifications). */
export function MessageNouvelleAnneeInactive() {
  return (
    <div className="compte-encadre" role="status">
      <p>
        <strong>Pour utiliser cette fonction, collez d’abord 0024_nouvelle_annee.sql dans Supabase.</strong>
      </p>
      <p>
        Dans Supabase : SQL Editor → New query → collez tout le fichier <code>supabase/migrations/0024_nouvelle_annee.sql</code> → Run, puis rechargez cette page. En attendant, vos classes
        restent comme elles sont : rien n’est archivé, rien n’est effacé.
      </p>
    </div>
  )
}

let compteurLignes = 0
const nouvelleLigne = (ecole: string): LigneNouvelleClasse => ({ cle: `l${++compteurLignes}`, nom: '', niveau: null, ecole_id: ecole, annotationsDe: null, annotationsChoisies: false })

/**
 * `/carnet/nouvelle-annee` — « Passer à la nouvelle année scolaire » (0024, 13/12/2026), assistant en cinq étapes :
 * 1. classes à archiver (TOUTES celles de l'année finie cochées d'office ; rien n'est effacé),
 * 2. nouvelles classes (liste VIDE au départ : nom, niveau, école ; pour chacune, les annotations de projection d'une
 *    ancienne classe du MÊME niveau — celle qui en a le plus proposée d'office),
 * 3. ordre des chapitres et des points (déjà par professeur et par année : rien à copier),
 * 4. horaire (remis à zéro d'office, grilles des écoles gardées) et dates de remise des points,
 * 5. récapitulatif → « Passer à la nouvelle année » → ce qui a été fait.
 * Réservée (garde de `/carnet/*`), `noindex`, jamais pré-rendue.
 */
export function NouvelleAnnee({
  client,
  uid,
  classes,
  seances,
  ecoles,
  pages,
  archivage,
  aujourdhui,
  horaireActif,
  onFait,
}: {
  client: SupabaseClient
  uid: string
  /** TOUTES les classes (archivées comprises). */
  classes: Classe[]
  seances: Seance[]
  ecoles: Ecole[]
  pages: PagesClasse
  /** 0024 appliquée. */
  archivage: boolean
  aujourdhui: string
  /** 0003 appliquée (il y a un horaire de la semaine à vider). */
  horaireActif: boolean
  onFait: () => Promise<void>
}) {
  const id = useId()
  const annee = anneeNouvelle(aujourdhui)
  const actives = useMemo(() => classes.filter((c) => !c.archivee_le), [classes])
  const proposees = useMemo(() => new Set(classesAArchiver(classes, seances, aujourdhui).map((c) => c.id)), [classes, seances, aujourdhui])
  const [etape, setEtape] = useState(0)
  const [aArchiver, setAArchiver] = useState<Set<string>>(() => new Set(proposees))
  const [lignes, setLignes] = useState<LigneNouvelleClasse[]>([])
  const [annotations, setAnnotations] = useState<Map<string, number>>(new Map())
  const [montrerErreurs, setMontrerErreurs] = useState(false)
  const [encours, setEncours] = useState(false)
  const [resultat, setResultat] = useState<ResultatNouvelleAnnee | null>(null)
  const titreEtape = useRef<HTMLHeadingElement>(null)
  const premierChamp = useRef<string | null>(null)
  const ecoleDefaut = ecoleParDefaut(ecoles)?.id ?? ecoles[0]?.id ?? ''

  useEffect(() => {
    let vivant = true
    void annotationsParClasse(client, uid).then((m) => vivant && setAnnotations(m))
    return () => {
      vivant = false
    }
  }, [client, uid])

  // Focus sur le titre de l'étape à chaque changement (pas au premier affichage).
  const premier = useRef(true)
  useEffect(() => {
    if (premier.current) {
      premier.current = false
      return
    }
    titreEtape.current?.focus()
  }, [etape, resultat])

  // Nouvelle ligne : focus sur son nom.
  useEffect(() => {
    if (!premierChamp.current) return
    document.getElementById(`${id}-nom-${premierChamp.current}`)?.focus()
    premierChamp.current = null
  }, [lignes, id])

  if (!archivage) {
    return (
      <div className="na">
        <TeteSousPage fil={[{ libelle: 'Mes classes', to: '/carnet' }, { libelle: 'Nouvelle année scolaire' }]} titre="Passer à la nouvelle année scolaire" titreId={`${id}-titre`} />
        <MessageNouvelleAnneeInactive />
      </div>
    )
  }

  // Anciennes classes = celles qu'on archive maintenant + celles déjà archivées.
  const anciennes = [...actives.filter((c) => aArchiver.has(c.id)), ...classesArchivees(classes)]
  const restantes = actives.filter((c) => !aArchiver.has(c.id))
  const erreurs = erreursNouvellesClasses(lignes, restantes)
  const aCreer = lignesACreer(lignes)
  const sourceDe = (l: LigneNouvelleClasse): string | null => {
    if (l.annotationsChoisies) return l.annotationsDe && anciennes.some((c) => c.id === l.annotationsDe) ? l.annotationsDe : null
    return annotationsProposees(l.niveau, anciennes, annotations)
  }
  const nomClasse = (k: string | null) => (k ? (classes.find((c) => c.id === k)?.nom ?? '') : '')
  const ecoleNom = (k: string) => ecoles.find((e) => e.id === k)?.nom ?? ''
  const codeActif = (k: string) => pages.actif && pages.pages.some((p) => p.classe_id === k && p.code !== null)
  const nbAnnot = (k: string) => annotations.get(k) ?? 0

  function changerLigne(cle: string, m: Partial<LigneNouvelleClasse>) {
    setLignes((avant) => avant.map((l) => (l.cle === cle ? { ...l, ...m } : l)))
  }

  function suivant() {
    if (etape === 1 && erreurs.size > 0) {
      setMontrerErreurs(true)
      const premiere = lignes.find((l) => erreurs.has(l.cle))
      if (premiere) document.getElementById(`${id}-nom-${premiere.cle}`)?.focus()
      return
    }
    setEtape((e) => Math.min(ETAPES.length - 1, e + 1))
  }

  async function passer() {
    setEncours(true)
    const r = await passerNouvelleAnnee(client, uid, {
      anneeNouvelle: annee,
      archiver: actives.filter((c) => aArchiver.has(c.id)).map((c) => ({ classe: c, annee: anneeDeLaClasse(c, seances), codeActif: codeActif(c.id) })),
      creer: aCreer.map((l) => ({ nom: l.nom.trim(), niveau: l.niveau, ecole_id: l.ecole_id, annotationsDe: sourceDe(l) })),
    })
    await onFait()
    setResultat(r)
    setEncours(false)
  }

  const tete = (
    <TeteSousPage
      fil={[{ libelle: 'Mes classes', to: '/carnet' }, { libelle: 'Nouvelle année scolaire' }]}
      titre="Passer à la nouvelle année scolaire"
      titreId={`${id}-titre`}
      phrase={`Archivez les classes de l’an passé, créez vos classes de ${annee} et repartez d’un horaire vide. Rien n’est effacé.`}
    />
  )

  /* ------------------------------------------------------------------- résultat */
  if (resultat) {
    return (
      <div className="na">
        {tete}
        <section className="ep-carte na-carte" aria-labelledby={`${id}-etape`}>
          <h2 id={`${id}-etape`} ref={titreEtape} tabIndex={-1} className="na-titre-etape">
            {resultat.erreur ? 'Passage interrompu' : `Bienvenue en ${annee}`}
          </h2>
          {resultat.erreur && (
            <p className="compte-erreur-champ" role="alert">
              {resultat.erreur} Ce qui est listé ci-dessous a bien été fait ; recommencez l’assistant pour le reste.
            </p>
          )}
          <ul className="na-bilan" role="list">
            <li>
              <strong>{resultat.archivees.length}</strong> classe{resultat.archivees.length > 1 ? 's' : ''} archivée{resultat.archivees.length > 1 ? 's' : ''}
              {resultat.archivees.length > 0 && <> : {resultat.archivees.map((c) => c.nom).join(', ')}</>}
              {resultat.codesCoupes > 0 && (
                <>
                  {' '}
                  — {resultat.codesCoupes} page{resultat.codesCoupes > 1 ? 's' : ''} des élèves coupée{resultat.codesCoupes > 1 ? 's' : ''} (les anciens élèves voient « Ce code ne marche plus »)
                </>
              )}
              .{' '}
              <Link to="/carnet#annees-precedentes">Années précédentes</Link>
            </li>
            {resultat.horaireVide && (
              <li>
                Horaire de la semaine remis à zéro (grilles de vos écoles gardées). <Link to="/carnet/horaire">Refaire mon horaire</Link>
              </li>
            )}
            <li>
              <strong>{resultat.creees.length}</strong> nouvelle{resultat.creees.length > 1 ? 's' : ''} classe{resultat.creees.length > 1 ? 's' : ''}
              {resultat.creees.length === 0 && <> — ajoutez-les quand vous voulez : <Link to="/carnet/classes">Ajouter une classe</Link></>}
            </li>
          </ul>
          {resultat.creees.length > 0 && (
            <ul className="na-nouvelles" role="list">
              {resultat.creees.map((x) => (
                <li key={x.classe.id}>
                  <Link className="ep-bouton na-lien-classe" to={`/carnet/classe/${x.classe.id}`}>
                    {x.classe.nom}
                  </Link>
                  <span className="na-detail">
                    {[x.classe.niveau ? libelleNiveau(x.classe.niveau) : null, x.annotationsDe ? `annotations de la ${nomClasse(x.annotationsDe)} reprises (${x.annotations} chapitre${x.annotations > 1 ? 's' : ''})` : 'sans annotations reprises']
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="na-rappel">
            <strong>À faire maintenant :</strong> <Link to="/carnet/reglages">fixez les dates de remise des points de {annee}</Link>, puis remplissez <Link to="/carnet/horaire">votre horaire</Link>. Une
            nouvelle classe reçoit son propre code quand vous publiez sa page des élèves.
          </p>
        </section>
      </div>
    )
  }

  /* ------------------------------------------------------------------- étapes */
  const etapes = (
    <ol className="na-etapes" aria-label="Étapes">
      {ETAPES.map((t, i) => (
        <li key={t} className={i === etape ? 'actuelle' : i < etape ? 'faite' : undefined} aria-current={i === etape ? 'step' : undefined}>
          <span className="na-etape-num" aria-hidden="true">
            {i < etape ? '✓' : i + 1}
          </span>
          <span className="na-etape-texte">{t}</span>
          {i < etape && <span className="carnet-sr"> (fait)</span>}
        </li>
      ))}
    </ol>
  )

  let contenu: ReactNode
  if (etape === 0) {
    contenu = (
      <>
        <p className="na-phrase">
          Les classes de l’année finie sont cochées d’office. <strong>Rien n’est effacé : vous pourrez toujours les consulter dans « Années précédentes ».</strong> Leur page des élèves
          est coupée et leurs heures quittent l’horaire.
        </p>
        {actives.length === 0 ? (
          <p className="compte-vide">Aucune classe à archiver : vous n’avez pas encore de classe active.</p>
        ) : (
          <ul className="na-liste" role="list">
            {actives.map((c) => {
              const r = resumeClasseAnnee(c.id, seances)
              const anneeC = anneeDeLaClasse(c, seances)
              return (
                <li key={c.id}>
                  <label className="na-case">
                    <input
                      type="checkbox"
                      checked={aArchiver.has(c.id)}
                      onChange={(e) =>
                        setAArchiver((avant) => {
                          const s = new Set(avant)
                          if (e.target.checked) s.add(c.id)
                          else s.delete(c.id)
                          return s
                        })
                      }
                    />
                    <span className="na-case-texte">
                      <strong>{c.nom}</strong>
                      <span className="na-detail">
                        {[c.niveau ? libelleNiveau(c.niveau) : null, ecoles.length > 1 ? ecoleNom(c.ecole_id) : null, `${r.seances} séance${r.seances > 1 ? 's' : ''}`, r.dernier ? `dernier cours le ${dateLongue(r.dernier, false)}` : 'aucun cours noté', proposees.has(c.id) ? `année ${anneeC}` : `année en cours (${anneeC})`]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}
        <p className="na-aide">
          {aArchiver.size} classe{aArchiver.size > 1 ? 's' : ''} à archiver sur {actives.length}. Une classe archivée par erreur se remet d’un geste (« Remettre dans mes classes »).
        </p>
      </>
    )
  } else if (etape === 1) {
    contenu = (
      <>
        <p className="na-phrase">
          Ajoutez vos classes de {annee} : nom, niveau{ecoles.length > 1 ? ' et école' : ''}. Vous pouvez reprendre un nom de l’an passé (« 4Gb ») : l’ancienne classe reste à part, dans
          « Années précédentes ». Pour chaque classe, retrouvez vos <strong>explications de l’an passé pour ce niveau</strong> en reprenant les annotations de projection d’une ancienne classe.
        </p>
        {lignes.length === 0 && <p className="compte-vide">Aucune nouvelle classe pour l’instant. Vous pouvez aussi passer cette étape et les ajouter plus tard.</p>}
        <ol className="na-lignes">
          {lignes.map((l, i) => {
            const err = montrerErreurs ? erreurs.get(l.cle) : undefined
            const choix = anciennesPourAnnotations(l.niveau, anciennes, annotations)
            const source = sourceDe(l)
            return (
              <li key={l.cle} className="na-ligne">
                <fieldset className="na-ligne-champs">
                  <legend className="carnet-sr">Nouvelle classe {i + 1}</legend>
                  <div className="compte-champ na-champ-nom">
                    <label htmlFor={`${id}-nom-${l.cle}`}>Nom de la classe</label>
                    <input
                      id={`${id}-nom-${l.cle}`}
                      type="text"
                      autoComplete="off"
                      value={l.nom}
                      aria-invalid={err ? true : undefined}
                      aria-describedby={err ? `${id}-err-${l.cle}` : undefined}
                      onChange={(e) => changerLigne(l.cle, { nom: e.target.value })}
                    />
                  </div>
                  <div className="compte-champ">
                    <label htmlFor={`${id}-niv-${l.cle}`}>Niveau</label>
                    <select id={`${id}-niv-${l.cle}`} value={l.niveau ?? ''} onChange={(e) => changerLigne(l.cle, { niveau: e.target.value || null })}>
                      <option value="">— aucun —</option>
                      {LEVELS.map((n) => (
                        <option key={n.slug} value={n.slug}>
                          {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {ecoles.length > 1 && (
                    <div className="compte-champ">
                      <label htmlFor={`${id}-eco-${l.cle}`}>École</label>
                      <select id={`${id}-eco-${l.cle}`} value={l.ecole_id} onChange={(e) => changerLigne(l.cle, { ecole_id: e.target.value })}>
                        {ecoles.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.nom}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="compte-champ na-champ-annot">
                    <label htmlFor={`${id}-ann-${l.cle}`}>Reprendre les annotations de projection de</label>
                    <select id={`${id}-ann-${l.cle}`} value={source ?? ''} onChange={(e) => changerLigne(l.cle, { annotationsDe: e.target.value || null, annotationsChoisies: true })} disabled={anciennes.length === 0}>
                      <option value="">Aucune</option>
                      {choix.memeNiveau.length > 0 && (
                        <optgroup label={`Même niveau (${libelleNiveau(l.niveau)})`}>
                          {choix.memeNiveau.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nom}
                              {c.annee_scolaire ? ` (${c.annee_scolaire})` : ''} — {nbAnnot(c.id) > 0 ? `${nbAnnot(c.id)} chapitre${nbAnnot(c.id) > 1 ? 's' : ''} annoté${nbAnnot(c.id) > 1 ? 's' : ''}` : 'aucune annotation'}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {choix.autres.length > 0 && (
                        <optgroup label={choix.memeNiveau.length > 0 ? 'Autres niveaux' : 'Anciennes classes'}>
                          {choix.autres.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nom}
                              {c.niveau ? ` · ${libelleNiveau(c.niveau)}` : ''} — {nbAnnot(c.id) > 0 ? `${nbAnnot(c.id)} chapitre${nbAnnot(c.id) > 1 ? 's' : ''} annoté${nbAnnot(c.id) > 1 ? 's' : ''}` : 'aucune annotation'}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    <p className="na-aide">
                      {source
                        ? `Vous retrouverez en projection les traits, textes et pages blanches de la ${nomClasse(source)} (${nbAnnot(source)} chapitre${nbAnnot(source) > 1 ? 's' : ''}). Les cours publiés aux élèves ne sont pas repris.`
                        : l.niveau && choix.memeNiveau.length === 0
                          ? 'Aucune ancienne classe de ce niveau.'
                          : 'La projection de cette classe partira de diapos vierges.'}
                    </p>
                  </div>
                  <button type="button" className="ep-bouton discret na-retirer" onClick={() => setLignes((avant) => avant.filter((x) => x.cle !== l.cle))}>
                    Retirer<span className="carnet-sr"> la nouvelle classe {l.nom.trim() || i + 1}</span>
                  </button>
                </fieldset>
                {err && (
                  <p id={`${id}-err-${l.cle}`} className="compte-erreur-champ" role="alert">
                    {err}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
        <p>
          <button
            type="button"
            className="ep-bouton na-ajouter"
            onClick={() => {
              const l = nouvelleLigne(ecoleDefaut)
              premierChamp.current = l.cle
              setLignes((avant) => [...avant, l])
            }}
          >
            <span aria-hidden="true">+</span> Ajouter une nouvelle classe
          </button>
        </p>
      </>
    )
  } else if (etape === 2) {
    contenu = (
      <>
        <p className="na-phrase">
          <strong>Rien à copier.</strong> Votre ordre des chapitres et des points est rangé <strong>par année (niveau)</strong> dans votre compte, pas par classe : vos nouvelles classes le suivent
          d’office — documents, page des élèves, projection, Noter la séance.
        </p>
        <p className="na-aide">
          Vous voulez donner les chapitres dans un autre ordre cette année ? <Link to="/profil#ordre-chapitres">Mon ordre des chapitres et des points</Link>.
        </p>
        <p className="na-aide">Page des élèves : chaque nouvelle classe reçoit son propre code quand vous la publiez (« Page des élèves » de la classe) ; les codes de l’an passé sont coupés.</p>
      </>
    )
  } else if (etape === 3) {
    contenu = (
      <>
        <p className="na-phrase">
          <strong>Votre horaire de la semaine repart vide : vous le referez avec vos nouvelles classes</strong> (<Link to="/carnet/horaire">Mon horaire</Link>). Les réglages de l’horaire de
          chaque école — début des cours, durée des heures, pauses, heure zéro — sont gardés.
        </p>
        {!horaireActif && <p className="na-aide">Votre horaire n’est pas encore activé : rien à vider.</p>}
        <p className="na-rappel">
          <strong>Dates de remise des points :</strong> elles sont propres à chaque année. <Link to="/carnet/reglages">Fixez les dates de remise de la nouvelle année</Link> (Réglages de
          l’agenda) dès que votre école les connaît : le compteur d’évaluations et les avertissements en dépendent.
        </p>
      </>
    )
  } else {
    const archives = actives.filter((c) => aArchiver.has(c.id))
    contenu = (
      <>
        <dl className="na-recap">
          <div>
            <dt>Classes archivées</dt>
            <dd>{archives.length === 0 ? 'Aucune' : archives.map((c) => c.nom).join(', ')}</dd>
          </div>
          <div>
            <dt>Restent dans vos classes</dt>
            <dd>{restantes.length === 0 ? 'Aucune' : restantes.map((c) => c.nom).join(', ')}</dd>
          </div>
          <div>
            <dt>Nouvelles classes</dt>
            <dd>
              {aCreer.length === 0 ? (
                'Aucune (vous pourrez les ajouter plus tard)'
              ) : (
                <ul role="list">
                  {aCreer.map((l) => (
                    <li key={l.cle}>
                      <strong>{l.nom.trim()}</strong>
                      {l.niveau ? ` · ${libelleNiveau(l.niveau)}` : ''}
                      {ecoles.length > 1 ? ` · ${ecoleNom(l.ecole_id)}` : ''}
                      {sourceDe(l) ? ` · annotations de la ${nomClasse(sourceDe(l))}` : ' · sans annotations reprises'}
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
          <div>
            <dt>Horaire de la semaine</dt>
            <dd>Remis à zéro (grilles des écoles gardées)</dd>
          </div>
        </dl>
        <p className="na-aide">Rien n’est effacé : séances, évaluations, devoirs et annotations des classes archivées restent consultables.</p>
      </>
    )
  }

  return (
    <div className="na">
      {tete}
      {etapes}
      <section className="ep-carte na-carte" aria-labelledby={`${id}-etape`}>
        <p className="na-surtitre">
          Étape {etape + 1} sur {ETAPES.length}
        </p>
        <h2 id={`${id}-etape`} ref={titreEtape} tabIndex={-1} className="na-titre-etape">
          {ETAPES[etape]}
        </h2>
        {contenu}
        <div className="na-pied">
          {etape > 0 && (
            <button type="button" className="ep-bouton" onClick={() => setEtape((e) => e - 1)} disabled={encours}>
              <span aria-hidden="true">‹</span> Précédent
            </button>
          )}
          {etape < ETAPES.length - 1 ? (
            <button type="button" className="ep-bouton principal" onClick={suivant}>
              Suivant <span aria-hidden="true">›</span>
            </button>
          ) : (
            <button type="button" className="ep-bouton principal" onClick={() => void passer()} disabled={encours}>
              {encours ? 'Passage en cours…' : 'Passer à la nouvelle année'}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
