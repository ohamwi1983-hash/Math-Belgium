import { useEffect, useId, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { findChapter } from '../../content/chaptersIndex'
import { ajouterJours } from '../../lib/calendrierFwb'
import { prefixeNumeroPoint } from '../../lib/ordrePoints'
import { chapitresDeLaClasse, dateIso, dateLongue, libelleNiveau, progressionClasse, type Classe, type Seance } from '../../lib/carnet'
import { construireAgenda, lundiDe, periodeRaccourci, periodeTexte } from '../../lib/carnetAgenda'
import { agendaPeriodeHtml } from '../../lib/carnetFiche'
import { generatorLink } from '../../lib/generatorLink'
import type { CaseHoraire, Creneau } from '../../lib/horaire'
import { aVenirPourClasse, dateCourteJour, horaireHebdo, prochaineRemise } from '../../lib/agendaEvenements'
import { devoirsEntre } from '../../lib/carnetDevoirs'
import { elevesDe, lireEleves } from '../../lib/participation'
import { regrouperSignalements } from '../../lib/pasCompris'
import { resoudreReference } from '../../lib/lienChapitre'
import type { SignalementPasCompris } from '../../lib/pageClasseDonnees'
import { EditeurEleves } from '../participation/EditeurEleves'
import { ASurveiller, CarteAujourdhui, derniereEvaluation } from './AujourdhuiClasse'
import { BlocClasse, useBlocsClasse, type CleBloc } from './BlocClasse'
import { CarteSeance } from './CarteSeance'
import { CeQuiCoince, JOURS_CE_QUI_COINCE } from './CeQuiCoince'
import { couleurClasse, useCarnet } from './contexteCarnet'
import { ListeARendre } from './DevoirsARendre'
import { EvaluationMatiere } from './EvaluationMatiere'
import { FormClasse, type SaisieClasse } from './GestionClasses'
import { CompteurClasse, heuresClasse, LigneAVenir, TuileDate } from './HeuresEffectives'
import { CompteurPeriode } from './CompteurPeriode'
import { MenuActions, type ActionMenu } from './MenuActions'
import { ouvrirFiche, jourMois, texteReperes, trierRecentes } from './outilsCarnet'
import { PanneauLateral } from './PanneauLateral'
import { ProgressionClasse } from './ProgressionClasse'
import './page-classe.css'

const SEMAINES_PAR_PAGE = 4
const SEMAINES_COMPLETES = 2

/** Ancres de la page → bloc à ouvrir (`#evaluation` : raccourci d'Aujourd'hui et de la vue d'ensemble ;
 * `#ce-qui-coince` : bouton « Difficultés signalées » de la vue d'ensemble). */
const ANCRES: Record<string, CleBloc> = {
  '#ou-en-est': 'ou',
  '#progression': 'ou',
  '#seances': 'ou',
  '#evaluation': 'evaluations',
  '#evaluations': 'evaluations',
  '#a-rendre': 'evaluations',
  '#compteur-periode': 'evaluations',
  '#ce-qui-coince': 'difficultes',
  '#heures': 'heures',
}

/**
 * Page d'UNE classe (Mes classes, décision du professeur du 01/12/2026 : proposition A « Aujourd'hui d'abord »,
 * vouvoiement) : fil d'Ariane « Mes classes › 4Gb », nom, infos, pastille de la page des élèves, menu « Plus »
 * (Modifier la classe, Page des élèves, Agenda de la classe, Élèves sur cet appareil, Imprimer l'agenda de la
 * période) ; carte « Aujourd'hui » (le cours à noter, la dernière fois, UN bouton principal) ; « À surveiller » ;
 * puis quatre blocs repliables à résumé visible, état gardé par appareil : Où en est la classe (fil des séances ET
 * progression), Évaluations et devoirs, Difficultés signalées, Heures de cours.
 */
export function PageClasse({
  classe,
  seances,
  cases,
  maintenant,
  onNoter,
  onNoterCreneau,
  onModifierClasse,
  onSupprimerClasse,
  pageEleves = 'inactive',
  ceQuiCoince = null,
  dureeHeure = 50,
}: {
  classe: Classe
  seances: Seance[]
  cases: CaseHoraire[]
  maintenant: Date
  onNoter: (classeId: string) => void
  /** « Noter la séance de 12h50 » : panneau pré-rempli sur ce créneau de l'horaire. */
  onNoterCreneau?: (c: Creneau) => void
  onModifierClasse: (id: string, s: SaisieClasse) => Promise<boolean>
  onSupprimerClasse: (c: Classe) => void
  /** État de la page de classe des élèves (0010) : lien « Page des élèves » avec son état. */
  pageEleves?: 'publiee' | 'coupee' | 'aucune' | 'inactive'
  /** « Pas encore compris » signalés sans nom (0014) ; `null` : 0014 pas collée (rien n'apparaît). */
  ceQuiCoince?: { recevoir: boolean; signalements: SignalementPasCompris[]; onSupprimerQuestion?: (id: number | string) => Promise<boolean> } | null
  /** Durée d'une heure (réglage du carnet) pour l'agenda imprimé sans grille. */
  dureeHeure?: number
}) {
  const id = useId()
  const ctx = useCarnet()
  const location = useLocation()
  const navigate = useNavigate()
  const blocs = useBlocsClasse()
  const [edition, setEdition] = useState(false)
  const [eleves, setEleves] = useState(false)
  const [nbEleves, setNbEleves] = useState(() => elevesDe(lireEleves(classe.id)).length)
  const [avis, setAvis] = useState<string | null>(null)
  const aujourdhui = dateIso(maintenant)
  const seancesClasse = useMemo(() => trierRecentes(seances.filter((s) => s.classe_id === classe.id)), [seances, classe.id])
  const ecole = ctx.ecoles.find((e) => e.id === classe.ecole_id)?.nom ?? 'École inconnue'
  const heuresSemaine = cases.filter((c) => c.classe_id === classe.id && c.semaine === null && ctx.grilles.some((g) => g.ecole_id === c.ecole_id)).length
  const n = seancesClasse.length
  const reperes = texteReperes(aujourdhui)

  useEffect(() => {
    setEdition(false)
    setEleves(false)
    setAvis(null)
    setNbEleves(elevesDe(lireEleves(classe.id)).length)
  }, [classe.id])

  // Ancre (`#evaluation`, `#ce-qui-coince`…) : ouvrir le bon bloc et y descendre.
  useEffect(() => {
    const cle = ANCRES[location.hash]
    if (!cle) return
    allerAuBloc(cle)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- à chaque ancre ou classe
  }, [location.hash, classe.id])

  function allerAuBloc(cle: CleBloc) {
    blocs.ouvrir(cle)
    const cible = cle === 'ou' ? 'ou-en-est' : cle === 'evaluations' ? 'evaluation' : cle === 'difficultes' ? 'ce-qui-coince' : 'heures'
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById(cible)
        el?.scrollIntoView({ block: 'start' })
        el?.querySelector<HTMLButtonElement>('.pc-bloc-tete')?.focus({ preventScroll: true })
      }),
    )
  }

  /* ----------------------------------------------------------------- résumés des blocs */
  const chapitres = useMemo(() => chapitresDeLaClasse(classe, seancesClasse), [classe, seancesClasse])
  const progression = useMemo(() => progressionClasse(seancesClasse, chapitres), [seancesClasse, chapitres])
  const derniereAvecMatiere = seancesClasse.find((s) => s.parties.length > 0 || s.generateurs.length > 0) ?? seancesClasse[0]
  const courant = derniereAvecMatiere ? progression.find((p) => p.levelSlug === derniereAvecMatiere.niveau && p.slug === derniereAvecMatiere.chapitre) : (progression.find((p) => p.vues > 0) ?? progression[0])
  const commencees = courant ? courant.sections.filter((s) => s.vues > 0).length : 0
  const resumeOu = courant ? (
    <>
      Ch. {courant.numero} · {commencees} / {courant.sections.length} points
      <span className={`pc-mini-barre carnet-c${couleurClasse(ctx.classes, classe.id)}`} aria-hidden="true">
        <span style={{ width: `${Math.round((100 * commencees) / Math.max(1, courant.sections.length))}%` }} />
      </span>
    </>
  ) : (
    'Rien de noté'
  )

  const devoirs = devoirsEntre(seances, aujourdhui, ajouterJours(aujourdhui, 28), classe.id)
  const aVenir = ctx.agenda.actif ? aVenirPourClasse(classe, ctx.agenda.evenements, aujourdhui).slice(0, 8) : []
  const nbEvaluations = aVenir.filter((e) => e.type === 'interrogation').length
  const remise = ctx.agenda.actif ? prochaineRemise(classe.ecole_id, ctx.agenda.periodes, aujourdhui) : null
  const resumeEvaluations =
    nbEvaluations + devoirs.length === 0
      ? 'Rien d’annoncé'
      : [nbEvaluations > 0 ? `${nbEvaluations} évaluation${nbEvaluations > 1 ? 's' : ''}` : null, devoirs.length > 0 ? `${devoirs.length} devoir${devoirs.length > 1 ? 's' : ''}` : null].filter(Boolean).join(' · ')
  const derniereEval = derniereEvaluation(classe.id, ctx.agenda.actif ? ctx.agenda.evenements : [], seancesClasse, aujourdhui)

  const lignesCoince = ceQuiCoince ? regrouperSignalements(ceQuiCoince.signalements, classe.id) : []
  const avecDifficultes = !!ceQuiCoince && (ceQuiCoince.recevoir || lignesCoince.length > 0)
  const topCoince = lignesCoince[0] ? resoudreReference(`${lignesCoince[0].chapitre}#${lignesCoince[0].section}`) : null
  const resumeDifficultes =
    lignesCoince.length === 0
      ? ceQuiCoince?.recevoir
        ? 'Rien de signalé'
        : 'Réception coupée'
      : lignesCoince.length === 1
        ? `${lignesCoince[0].total} élève${lignesCoince[0].total > 1 ? 's' : ''}${topCoince?.numero ? ` · point ${topCoince.numero}` : ''} · ${JOURS_CE_QUI_COINCE} jours`
        : `${lignesCoince.length} points · ${JOURS_CE_QUI_COINCE} jours`

  const heures = useMemo(() => {
    const a = ctx.ctxAgenda
    if (!ctx.agenda.actif || !a || horaireHebdo(classe.id, a.grilles, a.cases).heures === 0) return null
    return heuresClasse(classe, a, ctx.agenda.periodes, maintenant)
  }, [ctx.ctxAgenda, ctx.agenda.actif, ctx.agenda.periodes, classe, maintenant])
  const resumeHeures = heures
    ? heures.remise && heures.versRemise
      ? `${heures.versRemise.reste} h avant la remise des points P${heures.remise.numero}`
      : `${heures.versFin.reste} h d’ici la fin de l’année`
    : null

  /* ----------------------------------------------------------------- menu « Plus » */
  function imprimerAgenda() {
    const p = periodeRaccourci('dernierConge', aujourdhui)
    const grilleDe = (k: Classe) => ctx.grilles.find((g) => g.ecole_id === k.ecole_id)
    const agenda = construireAgenda({
      seances,
      classes: ctx.classes,
      ecoles: new Map(ctx.ecoles.map((e) => [e.id, e.nom])),
      du: p.du,
      au: p.au,
      classeId: classe.id,
      format: ctx.format,
      avecGrille: (k) => grilleDe(k) !== undefined,
      dureeHeure: (k) => grilleDe(k)?.duree_heure ?? dureeHeure,
      lienGenerateur: generatorLink,
      parClasse: false,
      aujourdhui,
    })
    if (agenda.vide) {
      setAvis(`Aucune séance notée pour la ${classe.nom} ${periodeTexte(p.du, p.au)} : rien à imprimer. Choisissez une autre période dans l’agenda de la classe.`)
      return
    }
    ouvrirFiche(agendaPeriodeHtml(agenda, { remarques: false, liens: true, professeur: ctx.professeur }))
    setAvis(`Agenda de la ${classe.nom} ${periodeTexte(p.du, p.au)} ouvert dans un nouvel onglet : l’impression se lance (choisissez « Enregistrer en PDF » pour un fichier PDF).`)
  }

  const actionsPlus: ActionMenu[] = [
    { texte: 'Modifier la classe', onChoisir: () => setEdition(true) },
    {
      texte: 'Page des élèves',
      pastille: pageEleves === 'publiee' ? 'publiée' : pageEleves === 'coupee' ? 'code coupé' : undefined,
      onChoisir: () => navigate(`/carnet/classe/${classe.id}/eleves`),
    },
    { texte: 'Agenda de la classe', onChoisir: () => navigate(`/carnet/agenda?classe=${classe.id}`) },
    { texte: 'Élèves sur cet appareil', pastille: nbEleves > 0 ? String(nbEleves) : undefined, onChoisir: () => setEleves(true) },
    { texte: 'Imprimer l’agenda de la période', onChoisir: imprimerAgenda, separe: true },
  ]

  return (
    <div className="carnet-vue carnet-vue-classe pc">
      <nav className="pc-ariane" aria-label="Fil d’Ariane">
        <ol>
          <li>
            <Link to="/carnet">Mes classes</Link>
          </li>
          <li aria-current="page">{classe.nom}</li>
        </ol>
        {reperes && <p className="pc-reperes">{reperes}</p>}
      </nav>

      <div className="pc-tete">
        <div className="pc-tete-texte">
          <h1 className="pc-nom">
            <span className={`carnet-point carnet-c${couleurClasse(ctx.classes, classe.id)}`} aria-hidden="true" />
            {classe.nom}
          </h1>
          <p className="pc-meta">
            {[classe.niveau ? libelleNiveau(classe.niveau) : 'niveau non précisé', heuresSemaine > 0 ? `${heuresSemaine} h/semaine` : null, ecole, `${n} séance${n > 1 ? 's' : ''} notée${n > 1 ? 's' : ''}`]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {pageEleves === 'publiee' && <p className="pc-pastille ok">✓ Page des élèves publiée</p>}
          {pageEleves === 'coupee' && <p className="pc-pastille">Page des élèves : code coupé</p>}
        </div>
        <MenuActions
          classe="pc-plus"
          libelle={`Plus d’actions pour la ${classe.nom} : modifier la classe, page des élèves, agenda, élèves sur cet appareil`}
          etiquette={
            <>
              <span aria-hidden="true">⋯</span> Plus
            </>
          }
          actions={actionsPlus}
        />
      </div>

      {avis && (
        <p className="compte-message pc-avis" role="status">
          {avis}
        </p>
      )}

      {edition && (
        <section id={`${id}-edition`} className="carnet-carte carnet-classe-edition" aria-label={`Modifier la classe ${classe.nom}`}>
          <FormClasse
            initiale={classe}
            ecoles={ctx.ecoles}
            occupe={ctx.occupe}
            libelle="Enregistrer"
            onEnvoyer={async (s) => {
              if (await onModifierClasse(classe.id, s)) setEdition(false)
            }}
            onAnnuler={() => setEdition(false)}
          />
          <div className="carnet-zone-danger">
            <button type="button" className="compte-bouton-secondaire compte-danger" disabled={ctx.occupe} onClick={() => onSupprimerClasse(classe)}>
              Supprimer la classe{n > 0 ? ` et ses ${n} séance${n > 1 ? 's' : ''}` : ''}
            </button>
          </div>
        </section>
      )}

      <div className="pc-grille">
        <div className="pc-g-jour">
          <CarteAujourdhui classe={classe} seances={seances} cases={cases} maintenant={maintenant} onNoter={onNoter} onNoterCreneau={onNoterCreneau} />
        </div>
        <div className="pc-g-surv">
          <ASurveiller classe={classe} seances={seancesClasse} maintenant={maintenant} pageEleves={pageEleves} signalements={ceQuiCoince ? ceQuiCoince.signalements : null} onDifficultes={() => allerAuBloc('difficultes')} />
        </div>

        <BlocClasse id="ou-en-est" className="pc-g-ou" titre="Où en est la classe" resume={resumeOu} ouvert={blocs.estOuvert('ou')} onBasculer={() => blocs.basculer('ou')}>
          <OuEnEstLaClasse classe={classe} seances={seancesClasse} toutes={seances} aujourdhui={aujourdhui} vue={blocs.vue} onVue={blocs.choisirVue} signalements={lignesCoince} />
        </BlocClasse>

        <BlocClasse id="evaluation" className="pc-g-eval" titre="Évaluations et devoirs" resume={resumeEvaluations} ouvert={blocs.estOuvert('evaluations')} onBasculer={() => blocs.basculer('evaluations')}>
          <div className="pc-evals">
            <CompteurPeriode classe={classe} seances={seancesClasse} aujourdhui={aujourdhui} />
            {(aVenir.length > 0 || remise || ctx.agenda.actif) && (
              <section className="agenda-a-venir pc-a-venir" aria-labelledby={`${id}-avenir`}>
                <h3 id={`${id}-avenir`} className="agenda-surtitre">
                  À venir pour la {classe.nom}
                </h3>
                {aVenir.length === 0 && !remise ? (
                  <p className="compte-vide">Aucun événement à venir.</p>
                ) : (
                  <ul>
                    {aVenir.map((e) => (
                      <LigneAVenir key={e.id} e={e} classe={classe} aujourdhui={aujourdhui} tuile />
                    ))}
                    {remise && (
                      <li>
                        <Link className="agenda-a-venir-ligne avec-tuile pc-remise" to="/carnet/reglages">
                          <TuileDate iso={remise.remise} />
                          <span className="agenda-a-venir-texte">
                            <span>
                              Remise des points P{remise.numero}
                              <span className="carnet-sr"> · {dateCourteJour(remise.remise)}</span>
                            </span>
                          </span>
                        </Link>
                      </li>
                    )}
                  </ul>
                )}
              </section>
            )}
            {devoirs.length > 0 ? (
              <ListeARendre seances={devoirs} titre={`À rendre en ${classe.nom}`} avecClasse={false} avecDate idTitre={`${id}-a-rendre`} />
            ) : (
              <p className="compte-vide">Aucun devoir à rendre ces quatre prochaines semaines.</p>
            )}
            <div className="pc-actions">
              <Link className="carnet-bouton" to={`/carnet/annoncer?classe=${encodeURIComponent(classe.id)}`}>
                Annoncer une évaluation
              </Link>
              <Link className="carnet-bouton" to={`/carnet/annoncer?classe=${encodeURIComponent(classe.id)}&quoi=devoir`}>
                Donner un devoir
              </Link>
            </div>
            {n > 0 ? (
              <EvaluationMatiere key={classe.id} classe={classe} seances={seancesClasse} derniereEvaluation={derniereEval} />
            ) : (
              <p className="compte-vide">Notez d’abord une séance : l’évaluation sur la matière vue reprend les points vus depuis une date.</p>
            )}
            <div className="pc-actions">
              {ctx.agenda.actif && (
                <button type="button" className="carnet-bouton" onClick={() => ctx.nouvelEvenement({ ecole_id: classe.ecole_id, toutes_classes: false, classes: [classe.id] })}>
                  + Autre événement
                </button>
              )}
              <Link className="pc-lien" to={`/carnet/agenda?classe=${classe.id}`}>
                Agenda de la classe<span aria-hidden="true">&nbsp;›</span>
              </Link>
            </div>
          </div>
        </BlocClasse>

        {avecDifficultes && ceQuiCoince && (
          <BlocClasse id="ce-qui-coince" className="pc-g-diff" titre="Difficultés signalées" resume={resumeDifficultes} ouvert={blocs.estOuvert('difficultes')} onBasculer={() => blocs.basculer('difficultes')}>
            <CeQuiCoince classeId={classe.id} recevoir={ceQuiCoince.recevoir} signalements={ceQuiCoince.signalements} onSupprimerQuestion={ceQuiCoince.onSupprimerQuestion} />
          </BlocClasse>
        )}

        {heures && (
          <BlocClasse id="heures" className="pc-g-heures" titre="Heures de cours" resume={resumeHeures} ouvert={blocs.estOuvert('heures')} onBasculer={() => blocs.basculer('heures')}>
            <CompteurClasse classe={classe} maintenant={maintenant} sansAVenir />
          </BlocClasse>
        )}
      </div>

      {eleves && (
        <PanneauLateral titreId={`${id}-eleves`} onFermer={() => setEleves(false)}>
          <div className="carnet-panneau-tete">
            <div className="carnet-panneau-titres">
              <h2 id={`${id}-eleves`}>Élèves sur cet appareil</h2>
              <p className="carnet-panneau-resume">{classe.nom}</p>
            </div>
            <button type="button" className="carnet-bouton carnet-fermer" aria-label="Fermer" onClick={() => setEleves(false)} data-autofocus>
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="carnet-panneau-corps carnet-eleves-appareil">
            {/* P6 : liste des élèves gardée SUR CET APPAREIL (points de participation de la projection) — jamais sur le serveur. */}
            <p className="compte-vide">
              Pour les points de participation en projection. La liste reste sur cet appareil : jamais envoyée au site, jamais sur la page des élèves, ni dans une vidéo ou un PowerPoint.
            </p>
            <EditeurEleves classeId={classe.id} titre={false} onChange={(l) => setNbEleves(elevesDe(l).length)} />
          </div>
        </PanneauLateral>
      )}
    </div>
  )
}

/**
 * « Où en est la classe » : progression par point du chapitre en cours ET fil des séances, dans le même bloc —
 * bascule « Par séance / Par point » sur téléphone, l'un au-dessus de l'autre sur un écran plus large (CSS) ;
 * « Comparer avec » une classe du même niveau et la progression détaillée en bas du bloc.
 */
function OuEnEstLaClasse({
  classe,
  seances,
  toutes,
  aujourdhui,
  vue,
  onVue,
  signalements,
}: {
  classe: Classe
  seances: Seance[]
  toutes: Seance[]
  aujourdhui: string
  vue: 'seances' | 'points'
  onVue: (v: 'seances' | 'points') => void
  signalements: ReturnType<typeof regrouperSignalements>
}) {
  const id = useId()
  const ctx = useCarnet()
  const [semaines, setSemaines] = useState(SEMAINES_PAR_PAGE)
  const [comparer, setComparer] = useState('')
  const paralleles = ctx.classes.filter((c) => c.id !== classe.id && classe.niveau && c.niveau === classe.niveau)
  const autre = paralleles.find((c) => c.id === comparer) ?? null
  const autresProgressions = useMemo(
    () => paralleles.map((a) => ({ classe: a, seances: toutes.filter((s) => s.classe_id === a.id) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dépend de la liste des classes et des séances
    [ctx.classes, toutes, classe.id],
  )

  useEffect(() => {
    setSemaines(SEMAINES_PAR_PAGE)
    setComparer('')
  }, [classe.id])

  const groupes = useMemo(() => {
    const m = new Map<string, Seance[]>()
    for (const s of seances) {
      const l = lundiDe(s.date_seance)
      m.set(l, [...(m.get(l) ?? []), s])
    }
    return [...m.entries()]
  }, [seances])

  const cetteSemaine = lundiDe(aujourdhui)
  const titreGroupe = (lundi: string) => {
    if (lundi === cetteSemaine) return 'Cette semaine'
    if (lundi === ajouterJours(cetteSemaine, -7)) return 'Semaine dernière'
    const d = dateLongue(lundi, false)
    return `Semaine du ${lundi.slice(0, 4) === aujourdhui.slice(0, 4) ? d.replace(/ \d{4}$/, '') : d}`
  }

  return (
    <div className="pc-ou" data-vue={vue}>
      <div className="pc-bascule" role="group" aria-label="Afficher la progression">
        <button type="button" aria-pressed={vue === 'seances'} onClick={() => onVue('seances')}>
          Par séance
        </button>
        <button type="button" aria-pressed={vue === 'points'} onClick={() => onVue('points')}>
          Par point
        </button>
      </div>

      <section className="pc-ou-points" aria-labelledby={`${id}-points`}>
        <h3 id={`${id}-points`} className="carnet-sr">
          Progression par point
        </h3>
        <ProgressionPoints classe={classe} seances={seances} autre={autre} toutes={toutes} signalements={signalements} />
      </section>

      <section className="pc-ou-seances" aria-labelledby={`${id}-fil`}>
        <h3 id={`${id}-fil`} className="carnet-sr">
          Fil des séances
        </h3>
        {seances.length === 0 ? (
          <p className="compte-vide">Aucune séance notée pour la {classe.nom}.</p>
        ) : (
          <>
            {groupes.slice(0, semaines).map(([lundi, liste], i) => (
              <section key={lundi} className="carnet-semaine-fil" aria-labelledby={`${id}-g-${lundi}`}>
                <h4 id={`${id}-g-${lundi}`} className="carnet-groupe">
                  {i === 0 ? <span className="pc-ou-seances-mot">Séances · </span> : null}
                  {titreGroupe(lundi)}
                </h4>
                <ul className="carnet-fil">
                  {liste.map((s) => (
                    <li key={s.id}>
                      <CarteSeance seance={s} compacte={i >= SEMAINES_COMPLETES} titreId={`${id}-s-${s.id}`} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {groupes.length > semaines && (
              <button type="button" className="carnet-bouton" onClick={() => setSemaines(semaines + SEMAINES_PAR_PAGE)}>
                Voir les semaines précédentes
              </button>
            )}
          </>
        )}
      </section>

      <div className="pc-ou-bas">
        {paralleles.length > 0 && (
          <label className="carnet-comparer">
            <span>Comparer avec</span>
            <select value={comparer} onChange={(e) => setComparer(e.target.value)}>
              <option value="">—</option>
              {paralleles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </label>
        )}
        <details className="carnet-details-discret">
          <summary>Progression détaillée (sous-parties, autres classes)</summary>
          <ProgressionClasse classe={classe} seances={seances} autres={autresProgressions} />
        </details>
      </div>
    </div>
  )
}

/** Progression du chapitre en cours : points vus (date), en cours, à venir ; comparaison avec la classe choisie ;
 * élèves qui bloquent sur un point (0014) ; autres chapitres. */
function ProgressionPoints({
  classe,
  seances,
  autre,
  toutes,
  signalements,
}: {
  classe: Classe
  seances: Seance[]
  autre: Classe | null
  toutes: Seance[]
  signalements: ReturnType<typeof regrouperSignalements>
}) {
  const ctx = useCarnet()
  const [toutesSections, setToutesSections] = useState(false)
  const chapitres = useMemo(() => chapitresDeLaClasse(classe, seances), [classe, seances])
  const progression = useMemo(() => progressionClasse(seances, chapitres), [seances, chapitres])
  const seancesAutre = useMemo(() => (autre ? toutes.filter((s) => s.classe_id === autre.id) : []), [autre, toutes])
  const progressionAutre = useMemo(() => (autre ? progressionClasse(seancesAutre, chapitres) : []), [autre, seancesAutre, chapitres])
  const derniere = seances.find((s) => s.parties.length > 0 || s.generateurs.length > 0) ?? seances[0]
  const courant = derniere ? progression.find((p) => p.levelSlug === derniere.niveau && p.slug === derniere.chapitre) : (progression.find((p) => p.vues > 0) ?? progression[0])

  useEffect(() => {
    setToutesSections(false)
  }, [classe.id])

  if (!courant) {
    return <p className="compte-vide">Aucune séance pour l'instant, et pas de niveau choisi pour cette classe : indiquez son niveau (« Modifier la classe », menu « Plus ») pour voir tous ses chapitres.</p>
  }

  const commencees = courant.sections.filter((s) => s.vues > 0).length
  const autreCourant = progressionAutre.find((p) => p.slug === courant.slug && p.levelSlug === courant.levelSlug)
  const premiereRestante = courant.sections.findIndex((s) => s.vues < s.total)
  const limite = premiereRestante < 0 ? courant.sections.length : premiereRestante + 3
  const visibles = toutesSections ? courant.sections : courant.sections.slice(0, limite)
  const cachees = courant.sections.length - visibles.length
  const autresChapitres = progression.filter((p) => p !== courant)
  const bloquent = (sectionId: string) => signalements.find((l) => l.chapitre === `${courant.levelSlug}/${courant.slug}` && l.section === sectionId)?.total ?? 0

  return (
    <div className="carnet-progression-resume">
      <div>
        <p className="carnet-progression-chapitre">
          <Link to={`/${courant.levelSlug}/${courant.slug}`}>
            Ch. {courant.numero} — {courant.titre}
          </Link>
          <span className="carnet-avancement-compte">
            {commencees} / {courant.sections.length} points
          </span>
        </p>
        <span className={`carnet-barre-classe carnet-c${couleurClasse(ctx.classes, classe.id)}`} aria-hidden="true">
          <span style={{ width: `${Math.round((100 * commencees) / Math.max(1, courant.sections.length))}%` }} />
        </span>
        {autre && autreCourant && (
          <p className="carnet-comparaison">
            {autre.nom} : {autreCourant.sections.filter((s) => s.vues > 0).length} / {autreCourant.sections.length} points commencés
          </p>
        )}
      </div>
      <ol className="carnet-sections-prog">
        {visibles.map((s) => {
          const etat = s.vues === s.total ? 'vue' : s.vues > 0 ? 'commencee' : 'a-venir'
          const dates = s.unites.map((u) => u.premiereFois).filter((d): d is string => d !== null).sort()
          const ailleurs = autreCourant?.sections.find((x) => x.id === s.id)
          const datesAilleurs = ailleurs ? ailleurs.unites.map((u) => u.premiereFois).filter((d): d is string => d !== null).sort() : []
          const nb = bloquent(s.id)
          return (
            <li key={s.id} className={etat}>
              <span className="carnet-marque" aria-hidden="true">
                {etat === 'vue' ? '✓' : etat === 'commencee' ? '▸' : '○'}
              </span>
              <span className="carnet-sections-titre">
                {prefixeNumeroPoint(s.numero)}{s.titre}
                {s.masque && <span className="carnet-masque">masqué pour vos élèves</span>}
                {etat === 'commencee' && <span className="carnet-commence"> (commencé{s.total > 1 ? ` · ${s.vues}/${s.total}` : ''})</span>}
                <span className="carnet-sr">{etat === 'vue' ? ' : vu' : etat === 'commencee' ? '' : ' : à venir'}</span>
                {nb > 0 && (
                  <span className="pc-bloquent">
                    {nb} élève{nb > 1 ? 's' : ''} {nb > 1 ? 'bloquent' : 'bloque'}
                  </span>
                )}
                {autre && (
                  <span className="carnet-ailleurs">
                    {autre.nom} : {datesAilleurs.length === 0 ? 'pas encore' : datesAilleurs.length === (ailleurs?.total ?? 0) ? `vu le ${jourMois(datesAilleurs[datesAilleurs.length - 1])}` : `commencé le ${jourMois(datesAilleurs[0])}`}
                  </span>
                )}
              </span>
              {dates.length > 0 && <span className="carnet-date-prog">{jourMois(etat === 'vue' ? dates[dates.length - 1] : dates[0])}</span>}
            </li>
          )
        })}
      </ol>
      {(cachees > 0 || toutesSections) && courant.sections.length > limite && (
        <button type="button" className="compte-bouton-lien pc-lien" aria-expanded={toutesSections} onClick={() => setToutesSections(!toutesSections)}>
          {toutesSections ? 'Afficher moins' : `+ ${cachees} point${cachees > 1 ? 's' : ''}`}
        </button>
      )}
      {autresChapitres.length > 0 && (
        <ul className="carnet-autres-chapitres" aria-label="Autres chapitres">
          {autresChapitres.map((p) => {
            const commence = p.sections.filter((s) => s.vues > 0).length
            const fini = p.vues === p.total && p.total > 0
            return (
              <li key={p.levelSlug + p.slug} className={fini ? 'vue' : commence > 0 ? 'commencee' : 'a-venir'}>
                <span aria-hidden="true">{fini ? '✓' : commence > 0 ? '▸' : '○'}</span> Ch. {p.numero} — {findChapter(p.levelSlug, p.slug) ? p.titre : p.slug}
                {fini && p.derniereSeance ? ` (terminé le ${jourMois(p.derniereSeance)})` : commence > 0 ? ` (${commence} / ${p.sections.length} points)` : ''}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
