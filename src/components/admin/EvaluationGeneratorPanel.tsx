import { ADRESSE_SITE } from '../../lib/adresseSite'
import { Fragment, lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { CartoucheEcole } from '../../entrainement/export/cartouche'
import { estConnecteActif, useCompte } from '../../lib/compteContexte'
import { chapitresDansMonOrdre, numeroRepere, surtitreChapitre, useOrdreChapitres } from '../../lib/ordreChapitres'
import { ecolesAvecLogo, useLogosEcoles } from '../../lib/logoEcole'
import { enregistrerPlanCoffre, importerPlansLocaux, lirePlanCoffre, listerPlans, mettreAJourPlanCoffre, supprimerPlanCoffre, type PlanCoffre } from '../../lib/compteDonnees'
import { enregistrerFigees, MESSAGE_0019 } from '../../lib/coffreFigees'
import { figerDocumentsGeneres } from '../../lib/questionsFigeesDocuments'
import { cartoucheDepuisCompte, ecoleParDefaut, messageErreur, plansLocauxAImporter, typeDuPlan } from '../../lib/compteValidation'
import { ajusterUnites, messageAjustement as texteAjustement, type UnitePoints } from '../../lib/ajusterPoints'
import { documentsRecents, lirePreparation, lireRattachement, texteModifie, titreParDefaut, typesDuPanneau, type GenreDocument, type RattachementDocument } from '../../lib/documentConception'
import { ajouterVersion, classesDeLAnnee, listerClassesConception, MESSAGE_0021, type ClasseConception } from '../../lib/documentConceptionDonnees'
import { avecTitreHtml, composerNom, lireNumero, nomAvecNumero, numeroTexte, nomFichierDocument, titreFichierDocument, numeroDansNom, numeroDuDocument, prochainNumero, quoiDuDocument, remplacerNumero } from '../../lib/nomDocument'
import { useFormatNomDocuments } from '../../lib/formatNomCompte'
import { LEVELS } from '../../content/chaptersIndex'
import { numeroAffichePoint, ordrePointsCourant, prefixeNumeroPoint, reglagePointsDe } from '../../lib/ordrePoints'

/** « Mon ordre des points » (renumérotation du 12/12/2026) : numéro du point dans l'ordre du professeur connecté (0 :
 * masqué, sans numéro). Seuls les AFFICHAGES du panneau passent par ici ; les plans gardent les ids. */
function numeroPointProf(chapitreSlug: string | undefined, s: { id: string; number: number }): number {
  const c = LEVELS.flatMap((l) => l.chapters).find((x) => x.slug === chapitreSlug)
  return c ? (numeroAffichePoint(c, s.id, reglagePointsDe(ordrePointsCourant(), c)) ?? 0) : s.number
}
import type { ChapterContent } from '../../content/types'
import { declencherTelechargement } from '../../entrainement/export/telechargerBlob'
import { RichText } from '../Math'
import { EVALUATION_ADAPTER_REGISTRY } from '../../lib/evaluationAdapterRegistry'
import { dureeEstimeeVariante, estimationEnCache, type OptionsEstimation } from '../../entrainement/export/niveauDifficulte'
import { RepereNiveauDuree } from './RepereNiveauDuree'
import { ChampPoints } from './ChampPoints'
import { ApercuDocument } from './conception/ApercuDocument'
import '../exemples/declencheurs.css'
import type { CarteExemple } from '../exemples/PanneauExemples'
import { cleGenerateurComposer, cleSectionComposer, composer, processusComposables, processusDeLignes, type ContexteComposition, type FaconComposer } from './conception/composer'
import { ordreImpression, type EntreeImpression, type LigneActive } from './conception/ordreImpression'
import { pointsDemonstration, pointsDemonstrationMoyens, pointsDepuisDuree } from '../../lib/pointsAutomatiques'
import {
  codesDuPlan,
  construirePlan,
  effacerHistorique,
  enregistrerDansHistorique,
  enregistrerPlan,
  genererDocumentsDepuisPlan,
  genererDocxDepuisPlan,
  lireHistorique,
  lirePlanDepuisJson,
  lirePlansEnregistres,
  peutGenererLocalement,
  respecteContrainte,
  supprimerPlanEnregistre,
  varianteAdmetCasParticulier,
  type Adaptateur,
  type ContrainteTirage,
  type DocumentGenere,
  type PlanDocument,
  type PlanEnregistre,
  type TypeDocx,
} from '../../lib/evaluationLocal'
import { construirePlanRemediation, questionsRemediables, titreSansPrefixe } from '../../lib/evaluationRemediation'
import { varianteToujoursParticuliere } from '../../lib/tirageInstance'
import { differentParSerieActif, LETTRE_SERIE, ligneDeLaSerie, repartitionChoix, repartitionExercice, reprisesRepartition, type RepartitionSeries } from '../../lib/repartitionSeries'
import { normaliserSigneMoins } from '../../lib/normaliserSaisie'
import { fractionsRepartition, texteCompetences, texteRepartition } from '../../lib/repartitionProcessus'
import { noteCarteRepartition, ReglageRepartition, useRepartitionProfesseur } from './conception/ReglageRepartition'
import {
  fractionsCompetences,
  noteCarteCompetences,
  REGLAGE_COMPETENCES_DEFAUT,
  ReglageCompetences,
  texteReglageCompetences,
  type ReglageCompetencesDocument,
} from './conception/ReglageCompetences'
import { decoderMatiere } from '../../lib/carnetMatiere'
import { pointsActuelsDe } from '../../lib/correspondancePointsSite'
import { AvertissementEvaluation } from '../carnet/AvertissementEvaluation'
import {
  horaireExamen,
  lireDuree,
  lireHeure,
  lireTotal,
  mettreAEchelle,
  partiesExamen,
  sessionParDefaut,
  titreCourtChapitre,
  type OrganisationExamen,
  type TotalExamen,
} from '../../entrainement/export/examen'
import {
  CHAPITRE_FONCTIONNEL_SLUG,
  HEURES_PAR_NIVEAU,
  heuresSemaineDefaut,
  NIVEAU_NUMERO,
  buildEvaluationUrl,
  catalogueVariantesExercice,
  libelleCasParticulier,
  parametresAuChoix,
  reglagesVariante,
  varianteDeCle,
  calculatriceIndispensable,
  varianteExigeCalculatrice,
  varianteToujoursExacte,
  nomGenerateur,
  construireItemsPayload,
  deriveQuestionsComprehension,
  deriveQuestionsFormules,
  deriveQuestionsOuvertes,
  estChapitreFonctionnel,
  generateursPourSection,
  libelleGenerateurPanneau,
  nettoyerChoixIntrouvables,
  resoudreLevelSlug,
  resoudreNiveauHeures,
  sommeParVariante,
  themesPourSection,
  traduireLignesAnciennes,
  type ChapitreAvecSections,
  type EnTeteEvaluation,
  type IdGenerateurPilote,
  type LigneSelection,
  type NiveauCode,
  type Processus,
  type QuestionOuverte,
  type TypeQuestionEvaluation,
} from '../../lib/evaluationPayload'

/** Clé composite (chapitre, section) — `sectionId` seul n'est pas unique entre 2 chapitres
 * (voir `LigneSelection.chapitreSlug`), toute table `Map` indexée par section DOIT donc en passer
 * par cette clé plutôt que `sectionId` seul. */
function cleSection(chapitreSlug: string, sectionId: string): string {
  return `${chapitreSlug}::${sectionId}`
}

const NIVEAUX: NiveauCode[] = ['4e', '5e', '6e']

const LABEL_PROCESSUS: Record<Processus, string> = { 1: 'Connaître', 2: 'Appliquer', 3: 'Transférer' }

const LABEL_TYPE: Record<TypeQuestionEvaluation, string> = {
  formule: 'Formule',
  demonstration: 'Formule + démonstration',
  comprehension: 'Questions ouvertes — compréhension',
  vraiFaux: 'Vrai / Faux (avec justification)',
  exercice: 'Exercice généré',
}

const POINTS_DEFAUT: Record<TypeQuestionEvaluation, number> = { formule: 1, demonstration: 3, comprehension: 2, vraiFaux: 1, exercice: 4 }
const MAX_VRAI_FAUX = 35
const MAX_EXERCICE = 10

/** Les questions ouvertes (démonstration/compréhension) embarquent leur énoncé ET leur corrigé en
 * TEXTE COMPLET dans l'URL générée (`buildEvaluationUrl` — contrairement à un exercice généré,
 * qui ne transmet qu'un identifiant + un nombre, plateforme-maths n'a aucune connaissance du
 * contenu de ce dépôt). Sélectionner des questions ouvertes sur un chapitre bien fourni peut donc
 * produire une URL de plusieurs dizaines de milliers de caractères — observé en pratique : 57 000
 * caractères pour les 22 questions ouvertes de "Fonctions exponentielles" toutes sélectionnées, et
 * même une sélection « raisonnable » d'une seule question par section dépasse déjà 14 Ko dans la
 * majorité des tirages (mesuré : médiane ~18 000, 81 % des tirages > 14 000 sur 100 essais) tant les
 * questions individuelles de ce chapitre sont longues. Ce n'est donc pas un cas limite rare : au-delà
 * de 2-3 sections avec question ouverte sur un chapitre dense, le dépassement devient la norme plutôt
 * que l'exception. 14 Ko est la limite documentée de Vercel (https://vercel.com/docs/errors/url_too_long),
 * qui héberge toujours plateforme-maths, DESTINATION de ce lien (ce site-ci est passé chez Cloudflare le 13/12/2026 :
 * sans effet ici, l'adresse générée vise l'autre dépôt), jamais atteinte par les URL des autres types de lignes (exercice/vraiFaux), bien plus compactes.
 * Seuil choisi avec une marge confortable sous cette limite (et sous celle, plus basse, de certains
 * navigateurs/proxys) — mieux vaut un message clair invitant à répartir sur plusieurs feuilles que ce
 * lien cassé silencieusement chez l'hébergeur. */
const LONGUEUR_URL_MAX = 12_000

/** Une ligne `exercice`/`vraiFaux` PAR générateur/thème réellement câblé pour la section (voir
 * `generateursPourSection`/`themesPourSection`) — une section sans générateur/thème câblé (ex.
 * chapitre 1 de 4e, sections « Utiliser »/« Révision », hors périmètre pour l'instant) n'en reçoit
 * simplement aucune, plutôt qu'une ligne qui échouerait silencieusement à la génération.
 *
 * Prend UN OU PLUSIEURS chapitres (sélection multi-chapitres, voir `chapitresSlugs`) — chaque ligne
 * produite porte son `chapitreSlug` d'origine, jamais déduit implicitement d'un chapitre unique. */
function lignesInitiales(chapitres: ChapterContent[]): LigneSelection[] {
  const lignes: LigneSelection[] = []
  for (const chapitre of chapitres) {
    for (const section of chapitre.sections) {
      lignes.push({ chapitreSlug: chapitre.slug, sectionId: section.id, processus: 1, type: 'formule', nombre: 0, points: POINTS_DEFAUT.formule })
      lignes.push({ chapitreSlug: chapitre.slug, sectionId: section.id, processus: 1, type: 'demonstration', nombre: 0, points: POINTS_DEFAUT.demonstration })
      lignes.push({ chapitreSlug: chapitre.slug, sectionId: section.id, processus: 1, type: 'comprehension', nombre: 0, points: POINTS_DEFAUT.comprehension })
      for (const theme of themesPourSection(chapitre.slug, section.id)) {
        lignes.push({ chapitreSlug: chapitre.slug, sectionId: section.id, processus: 1, type: 'vraiFaux', cle: theme.quizTheme, nombre: 0, points: POINTS_DEFAUT.vraiFaux })
      }
      for (const generateur of generateursPourSection(chapitre.slug, section.id)) {
        lignes.push({
          chapitreSlug: chapitre.slug,
          sectionId: section.id,
          processus: generateur.processus ?? 2,
          type: 'exercice',
          cle: generateur.generatorId,
          nombre: 0,
          parVariante: {},
          points: POINTS_DEFAUT.exercice,
        })
      }
    }
  }
  return lignes
}

function aujourdhui(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Titre affiché dans le formulaire de remédiation : celui de l'évaluation, sans « Évaluation — ». */
function titreRemediation(e: PlanEnregistre): string {
  return titreSansPrefixe(e.plan)
}

/** « 32,5 » (virgule décimale). */
function nombreFrPanneau(x: number): string {
  return String(Math.round(x * 100) / 100).replace('.', ',')
}

/** Compteur +/- partagé par toutes les lignes du tableau (démonstration/compréhension/vrai-faux/
 * exercice) — remplace l'ancien `<input type="number">` brut, plus confortable au doigt. */
function Stepper({
  valeur,
  max,
  min = 0,
  disabled,
  nom,
  onChange,
}: {
  valeur: number
  max: number
  min?: number
  disabled?: boolean
  /** Ce que le compteur compte (noms accessibles « Diminuer — … » / « Augmenter — … »). */
  nom?: string
  onChange: (prochaineValeur: number) => void
}) {
  return (
    <span className="admin-eval-stepper">
      <button
        type="button"
        className="admin-eval-stepper-btn"
        disabled={disabled || valeur <= min}
        onClick={() => onChange(Math.max(min, valeur - 1))}
        aria-label={nom ? `Diminuer — ${nom}` : 'Diminuer'}
      >
        −
      </button>
      <span className="admin-eval-stepper-valeur" aria-live="polite">
        {valeur}
      </span>
      <button
        type="button"
        className="admin-eval-stepper-btn"
        disabled={disabled || valeur >= max}
        onClick={() => onChange(Math.min(max, valeur + 1))}
        aria-label={nom ? `Augmenter — ${nom}` : 'Augmenter'}
      >
        +
      </button>
    </span>
  )
}

/** Confirmation DANS le panneau (« Tout effacer », « Nouveau document ») : focus sur « Garder », Échap = garder. */
function ConfirmationRemise({ titre, texte, oui, onOui, onNon }: { titre: string; texte: string; oui: string; onOui: () => void; onNon: () => void }) {
  const garder = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => garder.current?.focus(), [])
  return (
    <div
      className="conc-confirmer"
      role="alertdialog"
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          onNon()
        }
      }}
    >
      <p id={`${id}-t`} className="conc-confirmer-titre">
        {titre}
      </p>
      <p id={`${id}-d`}>{texte}</p>
      <div className="conc-confirmer-boutons">
        <button type="button" className="conc-bouton conc-bouton-danger" onClick={onOui}>
          {oui}
        </button>
        <button type="button" className="conc-bouton" ref={garder} onClick={onNon}>
          Garder
        </button>
      </div>
    </div>
  )
}

/** `mode==='exercice'` : page `/exercice` (publique, accessible aux élèves) — feuille d'exercices
 * sans numéro, calculatrice, ni séries anti-triche (voir `EnTeteEvaluation.mode`). `'evaluation'`
 * (défaut) = page `/admin` historique.
 *
 * `verrouille` : réservé à `ChapterExercicePage.tsx` (page `/{levelSlug}/{chapterSlug}/exercices`,
 * lien « Générer une feuille d'exercices » en bas de chaque page de chapitre) — pré-sélectionne
 * niveau/heures/chapitre d'après l'URL de la page de chapitre et REMPLACE les 3 sélecteurs
 * Niveau/Nombre d'heures/Chapitre par un simple rappel en lecture seule (un élève arrivant depuis
 * un chapitre précis n'a pas à en choisir un autre).
 *
 * `onResume` (facultatif, pages « Mon espace » du professeur connecté) : reçoit l'école choisie, le
 * niveau et le nombre de questions imprimées, pour les pastilles du bandeau — lecture seule, le
 * panneau ne change pas. */
/** « Voir des exemples » (20/12/2026) : chargé à la demande (rien n'est tiré avant l'ouverture). */
const PanneauExemples = lazy(() => import('../exemples/PanneauExemples'))

export function EvaluationGeneratorPanel({
  mode = 'evaluation',
  verrouille,
  onResume,
}: {
  mode?: 'evaluation' | 'exercice'
  verrouille?: { levelSlug: string; chapitreSlug: string }
  onResume?: (r: { ecole: string | null; niveau: string | null; nombre: number; unite: string }) => void
}) {
  const estExercice = mode === 'exercice'
  const niveauHeuresVerrouille = verrouille ? resoudreNiveauHeures(verrouille.levelSlug) : null
  const [numero, setNumero] = useState('1')
  const [date, setDate] = useState(aujourdhui)
  const [niveau, setNiveau] = useState<NiveauCode>(niveauHeuresVerrouille?.niveau ?? '6e')
  const [heures, setHeures] = useState(niveauHeuresVerrouille?.heures ?? '6H')
  /** Sélection multi-chapitres (même niveau/heures — un seul chantier plateforme-maths par envoi,
   * voir `EVALUATION_BASE_URL_PAR_LEVELSLUG`) : coché via `.admin-eval-chapitre-chip`, jamais un
   * `<select>` simple dès que `!verrouille`. En mode `verrouille`, reste figé à `[verrouille.chapitreSlug]`. */
  const [chapitresSlugs, setChapitresSlugs] = useState<string[]>(verrouille ? [verrouille.chapitreSlug] : [CHAPITRE_FONCTIONNEL_SLUG])
  /** Titre du document (en haut du panneau, 09/12/2026) : tant que le professeur ne l'a pas changé (`titreModifie`
   * faux), le titre PROPOSÉ (`titreParDefaut` : « Évaluation 4Gb — Fonction du second degré ») suit la classe et les
   * chapitres ; imprimé en titre des copies. Depuis le 17/12/2026, ce n'est plus le nom de l'enregistrement. */
  const [titre, setTitre] = useState('')
  const [titreModifie, setTitreModifie] = useState(false)
  /** Nom du FICHIER (17/12/2026, `lib/nomDocument.ts`) : nom de l'enregistrement dans Mes documents et des fichiers
   * téléchargés, distinct du titre imprimé. Proposé d'office au format du professeur (« 12 – 4e B – Interro… ») tant
   * qu'il ne l'a pas modifié (`nomModifie`) ; figé pour un document rouvert ou enregistré (comme le titre). */
  const [nomSaisi, setNomSaisi] = useState('')
  const [nomModifie, setNomModifie] = useState(false)
  /** Numéro du document : automatique (`prochainNumero` : plus grand numéro déjà pris + 1) pour un nouveau document,
   * celui du document rouvert sinon (`numeroModifie` vrai, saisie vide = ancien document sans numéro). */
  const [numeroSaisi, setNumeroSaisi] = useState('')
  const [numeroModifie, setNumeroModifie] = useState(false)
  /** Classe du carnet (professeur connecté) et évaluation annoncée à laquelle le document est rattaché (fiche du
   * carnet → « Préparer le document »). `classeNomGarde` : nom lu dans un document rouvert (classe renommée ou
   * supprimée depuis, ou carnet pas encore lu). `nomCarnet` : nom de l'évaluation annoncée (« Interro »…). */
  const [classeId, setClasseId] = useState<string | null>(null)
  const [classeNomGarde, setClasseNomGarde] = useState<string | null>(null)
  const [evenementId, setEvenementId] = useState<string | null>(null)
  const [nomCarnet, setNomCarnet] = useState<string | null>(null)
  /** Document ouvert (coffre ou navigateur) : « Enregistrer » le met à jour (et garde une version, 0021). */
  const [documentCourant, setDocumentCourant] = useState<{ id: string; lieu: 'coffre' | 'navigateur'; titre: string; modifie: string; rattachement: RattachementDocument | null } | null>(null)
  /** « Tout effacer » / « Nouveau document » : confirmation DANS le panneau, puis « Annuler » qui rend l'état d'avant. */
  const [confirmerRemise, setConfirmerRemise] = useState<'selection' | 'nouveau' | null>(null)
  const [annulable, setAnnulable] = useState<{ texte: string; ou: 'panier' | 'document'; restaurer: () => void } | null>(null)
  const [recentsOuverts, setRecentsOuverts] = useState(false)
  const [classes, setClasses] = useState<ClasseConception[] | null>(null)
  const [heuresSemaine, setHeuresSemaine] = useState(heuresSemaineDefaut(niveauHeuresVerrouille?.niveau ?? '6e', niveauHeuresVerrouille?.heures ?? '6H'))
  const [calculatrice, setCalculatrice] = useState<'interdite' | 'autorisee'>('interdite')
  const [nombreSeries, setNombreSeries] = useState(1)
  const nombreSeriesEffectif = estExercice ? 1 : nombreSeries
  const [afficherTitresSection, setAfficherTitresSection] = useState(false)
  const [versionAmenagee, setVersionAmenagee] = useState(false)
  // Durée estimée imprimée sur l'évaluation : seulement si le professeur le décide (décoché par défaut).
  const [afficherDuree, setAfficherDuree] = useState(false)
  // Annexe « Formulaire du chapitre » et économie de papier (deux colonnes) : décochés par défaut ;
  // un plan enregistré sans ces champs se recharge avec « non ».
  const [joindreFormulaire, setJoindreFormulaire] = useState(false)
  const [deuxColonnes, setDeuxColonnes] = useState(false)
  /** Type de document d'évaluation (décision de l'utilisateur, maquette X3) : évaluation ou EXAMEN —
   * bandeau « Examen · session », tableau des points par partie, parties par chapitre ou par
   * processus (`entrainement/export/examen.ts`). Réglages d'examen : saisies LIBRES (texte), lues
   * sans jamais bloquer la frappe ; une saisie illisible est signalée sous son champ, jamais effacée. */
  const [typeDocument, setTypeDocument] = useState<'evaluation' | 'examen'>('evaluation')
  /** « Voir des exemples » ouvert pour CE générateur (une rangée à la fois) ; rien n'est mémorisé. */
  const [exemplesOuverts, setExemplesOuverts] = useState<{ chapitreSlug: string; sectionId: string; generatorId: string } | null>(null)
  const estExamen = !estExercice && typeDocument === 'examen'
  const [organisationExamen, setOrganisationExamen] = useState<OrganisationExamen>('chapitre')
  const [modeTotalExamen, setModeTotalExamen] = useState<'libre' | 'fixe'>('libre')
  /** Totaux saisis par partie (clé = `PartieExamen.cle`), texte tel que tapé. */
  const [totauxSaisis, setTotauxSaisis] = useState<Record<string, string>>({})
  const [heureDepart, setHeureDepart] = useState('')
  const [dureeExamen, setDureeExamen] = useState('')
  /** Vide = session déduite de la date (« Session de juin 2027 »). */
  const [session, setSession] = useState('')
  const [consignesSupplementaires, setConsignesSupplementaires] = useState('')
  /** Dernière génération locale : plan figé (graines) + documents produits. */
  const [planCourant, setPlanCourant] = useState<PlanDocument | null>(null)
  const [documents, setDocuments] = useState<DocumentGenere[]>([])
  const [enregistrees, setEnregistrees] = useState<PlanEnregistre[]>(() => lirePlansEnregistres())
  const [nombreHistorique, setNombreHistorique] = useState(() => lireHistorique().length)
  const [message, setMessage] = useState<string | null>(null)
  /** Plan rechargé dont des questions choisies n'existent plus (`nettoyerChoixIntrouvables`). */
  const [avisPlan, setAvisPlan] = useState<string | null>(null)
  const urlsDocuments = useRef<string[]>([])
  /** Texte HTML des documents générés (17/12/2026, `blobNomme`). */
  const textesDocuments = useRef<Map<DocumentGenere, string>>(new Map())
  const blocDocuments = useRef<HTMLDivElement>(null)
  /** Feuille de remédiation (`evaluationRemediation.ts`) : enregistrement dont le formulaire est
   * ouvert, questions cochées (numéros de la copie de la série A, aucune par défaut), exercices par
   * question, version aménagée. */
  const [remediationId, setRemediationId] = useState<string | null>(null)
  const [remediationCochees, setRemediationCochees] = useState<Set<number>>(() => new Set())
  const [remediationNombre, setRemediationNombre] = useState(2)
  const [remediationAmenagee, setRemediationAmenagee] = useState(false)
  const entreeImport = useRef<HTMLInputElement>(null)
  /** Catalogue : filtre par processus (Tout / 1 / 2 / 3, remplace les anciens onglets), recherche
   * (notion ou générateur), sections dépliées (accordéon, toutes repliées au départ). */
  const [filtreProcessus, setFiltreProcessus] = useState<Processus | 'tout'>('tout')
  const [recherche, setRecherche] = useState('')
  const [sectionsOuvertes, setSectionsOuvertes] = useState<Set<string>>(() => new Set())
  /** Panneau de droite : options du document dépliées ; sur téléphone, panneau ouvert (feuille du bas). */
  const [optionsOuvertes, setOptionsOuvertes] = useState(false)
  const [panneauMobile, setPanneauMobile] = useState(false)
  /** « Façons de composer » (proposition B) : bloc déplié, façon choisie, notions cochées, dernier
   * remplissage (avec la sélection d'avant, pour « Annuler »). */
  const [faconsOuvertes, setFaconsOuvertes] = useState(true)
  const [faconActive, setFaconActive] = useState<FaconComposer | 'mesure' | null>(null)
  const [notionsCochees, setNotionsCochees] = useState<Set<string>>(() => new Set())
  const [composition, setComposition] = useState<{ texte: string; avant: LigneSelection[] } | null>(null)
  /** Réglage de la carte « Préparer l'évaluation / l'examen » ouvert : compétences du document
   * (évaluation, feuille) ou répartition d'examen mémorisée (examen). */
  const [reglageRepartitionOuvert, setReglageRepartitionOuvert] = useState(false)
  /** Évaluation / feuille : compétences cochées et parts du DOCUMENT (jamais mémorisées). */
  const [reglageCompetences, setReglageCompetences] = useState<ReglageCompetencesDocument>(REGLAGE_COMPETENCES_DEFAUT)
  // Évaluation ↔ examen : le réglage ouvert n'est plus le même (compétences / répartition d'examen).
  useEffect(() => setReglageRepartitionOuvert(false), [estExamen])
  const boutonModifierRepartition = useRef<HTMLButtonElement>(null)
  const champRecherche = useRef<HTMLInputElement>(null)
  /** Lignes « Formule » / « Formule + démonstration » dont la liste de choix est dépliée. */
  const [choixOuverts, setChoixOuverts] = useState<Set<string>>(() => new Set())
  const [erreur, setErreur] = useState<string | null>(null)
  const [urlGeneree, setUrlGeneree] = useState<string | null>(null)
  const [genereEnCours, setGenereEnCours] = useState(false)
  /** Nombre de fichiers téléchargés par la dernière génération LOCALE (4e, voir
   * `peutGenererLocalement`) — `null` tant qu'aucune génération locale n'a réussi. Distinct de
   * `urlGeneree` : la génération locale ne produit aucune URL/redirection, juste des téléchargements
   * directs dans l'onglet courant. */
  const [genereLocalementCompte, setGenereLocalementCompte] = useState<number | null>(null)

  /** Comptes professeurs : session, profil, écoles (`lib/compteContexte.tsx`). Connecté : école
   * choisie (par défaut celle du profil) + nom du professeur → cartouche des copies ; coffre du
   * compte au lieu du stockage du navigateur. Sans session (Supabase non configuré, `/admin`
   * historique) : cartouche historique et stockage local, comme avant. */
  const compte = useCompte()
  const connecte = estConnecteActif(compte)
  const [ecoleId, setEcoleId] = useState<string | null>(null)
  // Logo facultatif de chaque école (0012) : lu à part, ajouté au cartouche des documents s'il existe.
  const etatLogos = useLogosEcoles(connecte ? compte.client : null, connecte ? compte.profil.id : null)
  const ecolesCartouche = connecte ? ecolesAvecLogo(compte.ecoles, etatLogos) : []
  const ecoleChoisie = connecte ? (ecolesCartouche.find((e) => e.id === ecoleId) ?? ecoleParDefaut(ecolesCartouche)) : null
  const cartouche: CartoucheEcole | undefined = connecte ? cartoucheDepuisCompte(compte.profil, ecoleChoisie) : undefined
  const [coffre, setCoffre] = useState<PlanCoffre[] | null>(null)
  const [params, setParams] = useSearchParams()
  // « Feuille de remédiation » de la porte « Préparer un cours » (`/evaluation#remediation`) : la liste des
  // enregistrements (où se crée la remédiation, sous chaque évaluation) s’ouvre d’office.
  const detailsEnregistrements = useRef<HTMLDetailsElement>(null)
  const remediationOuverte = useRef(false)
  useEffect(() => {
    if (remediationOuverte.current || window.location.hash !== '#remediation' || !detailsEnregistrements.current) return
    detailsEnregistrements.current.open = true
    remediationOuverte.current = true
  })
  /** Répartition d'EXAMEN Connaître / Appliquer / Transférer de « Préparer l'examen » : celle du
   * profil (0005), sinon 25 / 50 / 25 ; réglable pour la session dans tous les cas. Les évaluations et
   * feuilles n'en ont pas (`reglageCompetences`, parts égales). */
  const repartitionProf = useRepartitionProfesseur(compte)
  const repartition = repartitionProf.valeur

  const levelSlug = resoudreLevelSlug(niveau, heures)
  const niveauEntry = levelSlug ? LEVELS.find((l) => l.slug === levelSlug) : undefined
  // « Mon ordre des chapitres » : chapitres proposés et documents multi-chapitres dans l'ordre du
  // professeur connecté, avec SON numéro (à défaut celui du site, simple repère sur cette page).
  const { ordre: ordreProf } = useOrdreChapitres()
  const chapitresDuNiveau = niveauEntry ? chapitresDansMonOrdre(niveauEntry.slug, ordreProf, niveauEntry.chapters) : []

  /** Chapitres fonctionnels parmi ceux cochés — `.admin-eval-chapitre-chip` désactive déjà toute
   * sélection d'un chapitre non câblé (voir plus bas), donc en pratique `chapitres` est toujours
   * entièrement fonctionnel ; le filtre reste une garantie défensive si `levelSlug` change sous les
   * pieds d'une sélection déjà faite. */
  const chapitres = chapitresDuNiveau.filter((c) => chapitresSlugs.includes(c.slug)).filter((c) => estChapitreFonctionnel(levelSlug, c.slug))

  const [lignes, setLignes] = useState<LigneSelection[]>(() => lignesInitiales(chapitres))

  const apercusDemonstration = useMemo(() => {
    const map = new Map<string, QuestionOuverte[]>()
    for (const chapitre of chapitres) {
      for (const section of chapitre.sections) map.set(cleSection(chapitre.slug, section.id), deriveQuestionsOuvertes(chapitre.slug, section))
    }
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `chapitresSlugs.join('|')` + `levelSlug` identifient la sélection réelle (clés primitives stables), `chapitres` lui-même change de référence à chaque rendu.
  }, [chapitresSlugs.join('|'), levelSlug])

  const apercusFormule = useMemo(() => {
    const map = new Map<string, QuestionOuverte[]>()
    for (const chapitre of chapitres) {
      for (const section of chapitre.sections) map.set(cleSection(chapitre.slug, section.id), deriveQuestionsFormules(chapitre, section.id))
    }
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps -- voir apercusDemonstration ci-dessus.
  }, [chapitresSlugs.join('|'), levelSlug])

  const apercusComprehension = useMemo(() => {
    const map = new Map<string, number>()
    for (const chapitre of chapitres) {
      for (const section of chapitre.sections) map.set(cleSection(chapitre.slug, section.id), deriveQuestionsComprehension(chapitre.slug, section.id).length)
    }
    return map
    // eslint-disable-next-line react-hooks/exhaustive-deps -- voir apercusDemonstration ci-dessus.
  }, [chapitresSlugs.join('|'), levelSlug])

  function reglerNiveauHeures(prochainNiveau: NiveauCode, prochainesHeures: string) {
    setNiveau(prochainNiveau)
    setHeures(prochainesHeures)
    setHeuresSemaine(heuresSemaineDefaut(prochainNiveau, prochainesHeures))
    const prochainLevelSlug = resoudreLevelSlug(prochainNiveau, prochainesHeures)
    const prochainNiveauEntry = prochainLevelSlug ? LEVELS.find((l) => l.slug === prochainLevelSlug) : undefined
    const prochainChapitre = prochainNiveauEntry?.chapters[0]
    setChapitresSlugs(prochainChapitre ? [prochainChapitre.slug] : [])
    setLignes(lignesInitiales(prochainChapitre ? [prochainChapitre] : []))
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  function changerNiveau(prochain: NiveauCode) {
    reglerNiveauHeures(prochain, HEURES_PAR_NIVEAU[prochain][0] ?? '')
  }

  /** Coche/décoche UN chapitre dans la sélection multi-chapitres — `setLignes` AJOUTE (nouvelles
   * lignes à zéro, `lignesInitiales`) ou RETIRE (toutes les lignes de ce chapitre) sans jamais
   * toucher aux lignes des autres chapitres déjà cochés : les comptages déjà saisis ailleurs
   * survivent au basculement d'un chapitre voisin. */
  function basculerChapitre(slug: string) {
    const etaitCoche = chapitresSlugs.includes(slug)
    setChapitresSlugs((prev) => (etaitCoche ? prev.filter((s) => s !== slug) : [...prev, slug]))
    setLignes((prev) => {
      if (etaitCoche) return prev.filter((l) => l.chapitreSlug !== slug)
      const chapitreObj = niveauEntry?.chapters.find((c) => c.slug === slug)
      return chapitreObj ? [...prev, ...lignesInitiales([chapitreObj])] : prev
    })
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  function mettreAJourLigne(chapitreSlug: string, sectionId: string, type: TypeQuestionEvaluation, cle: string | undefined, patch: Partial<LigneSelection>) {
    setLignes((prev) =>
      prev.map((l) => (l.chapitreSlug === chapitreSlug && l.sectionId === sectionId && l.type === type && l.cle === cle ? { ...l, ...patch } : l)),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Met à jour le nombre d'exercices d'UNE famille/variante précise, pour UN générateur précis
   * (ligne `type==='exercice'`, `cle===generatorId`) — `nombre` de la ligne reste toujours la
   * somme de `parVariante` (voir `sommeParVariante`), jamais éditable directement pour ce type. */
  function mettreAJourVariante(chapitreSlug: string, sectionId: string, generatorId: string, varianteId: string, nombre: number) {
    setLignes((prev) =>
      prev.map((l) => {
        if (l.chapitreSlug !== chapitreSlug || l.sectionId !== sectionId || l.type !== 'exercice' || l.cle !== generatorId) return l
        const parVariante = { ...l.parVariante, [varianteId]: nombre }
        return { ...l, parVariante, nombre: sommeParVariante(parVariante) }
      }),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Applique une transformation à LA ligne `type==='exercice'` d'un générateur. */
  function modifierLigneExercice(chapitreSlug: string, sectionId: string, generatorId: string, f: (l: LigneSelection) => LigneSelection) {
    setLignes((prev) => prev.map((l) => (l.chapitreSlug === chapitreSlug && l.sectionId === sectionId && l.type === 'exercice' && l.cle === generatorId ? f(l) : l)))
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Case « inclure un cas particulier » d'UNE variante (clé de `parVariante`, éventuellement dupliquée). */
  function mettreAJourCasParticulier(chapitreSlug: string, sectionId: string, generatorId: string, cle: string, inclure: boolean) {
    modifierLigneExercice(chapitreSlug, sectionId, generatorId, (l) => ({ ...l, casParticulierParVariante: { ...l.casParticulierParVariante, [cle]: inclure } }))
  }

  /** Case d'un paramètre au choix (amplitude, déphasage…) d'UNE variante : décochée = paramètre absent
   * des questions de cette variante (`LigneSelection.parametresExclusParVariante`). */
  function basculerParametre(chapitreSlug: string, sectionId: string, generatorId: string, cle: string, parametreId: string, inclure: boolean) {
    modifierLigneExercice(chapitreSlug, sectionId, generatorId, (l) => {
      const exclus = new Set(reglagesVariante(l, cle).parametresExclus)
      if (inclure) exclus.delete(parametreId)
      else exclus.add(parametreId)
      return { ...l, parametresExclusParVariante: { ...l.parametresExclusParVariante, [cle]: [...exclus] } }
    })
  }

  /** Duplique une variante pour lui donner d'AUTRES réglages (ex. un graphe avec translation
   * horizontale et un autre sans, dans la même famille) : nouvelle clé « id~n », 1 question,
   * mêmes points et mêmes réglages de départ que la variante d'origine. */
  function dupliquerVariante(chapitreSlug: string, sectionId: string, generatorId: string, cle: string) {
    modifierLigneExercice(chapitreSlug, sectionId, generatorId, (l) => {
      const id = varianteDeCle(cle)
      const existants = Object.keys(l.parVariante ?? {}).filter((k) => varianteDeCle(k) === id)
      let n = 2
      while (existants.includes(`${id}~${n}`)) n++
      const nouvelle = `${id}~${n}`
      const reglages = reglagesVariante(l, cle)
      const parVariante = { ...l.parVariante, [nouvelle]: 1 }
      return {
        ...l,
        parVariante,
        nombre: sommeParVariante(parVariante),
        pointsParVariante: { ...l.pointsParVariante, [nouvelle]: l.pointsParVariante?.[cle] ?? l.points },
        // Même état de points que la variante copiée (automatique, verrouillé ou ajusté).
        ...(l.modePoints?.[cle] ? { modePoints: { ...l.modePoints, [nouvelle]: l.modePoints[cle] } } : {}),
        parametresExclusParVariante: { ...l.parametresExclusParVariante, [nouvelle]: reglages.parametresExclus },
        casParticulierParVariante: { ...l.casParticulierParVariante, [nouvelle]: false },
      }
    })
  }

  /** Retire une variante DUPLIQUÉE (et ses réglages). */
  function retirerVarianteDupliquee(chapitreSlug: string, sectionId: string, generatorId: string, cle: string) {
    modifierLigneExercice(chapitreSlug, sectionId, generatorId, (l) => {
      const sans = <T,>(r: Record<string, T> | undefined) => Object.fromEntries(Object.entries(r ?? {}).filter(([k]) => k !== cle)) as Record<string, T>
      const parVariante = sans(l.parVariante)
      return {
        ...l,
        parVariante,
        nombre: sommeParVariante(parVariante),
        pointsParVariante: sans(l.pointsParVariante),
        ...(l.modePoints ? { modePoints: sans(l.modePoints) } : {}),
        parametresExclusParVariante: sans(l.parametresExclusParVariante),
        casParticulierParVariante: sans(l.casParticulierParVariante),
      }
    })
  }

  /** Décisions de l'utilisateur : en évaluation « calculatrice interdite », une variante qui exige
   * toujours la calculatrice (`calculatriceIndispensable` en liste) est exclue ; en « calculatrice
   * autorisée » (24/11/2026), une variante toujours exacte (`varianteToujoursExacte`, « se fait sans
   * calculatrice ») l'est aussi — rangée grisée, ni comptée ni tirée (`construireItemsPayload` la retire
   * aussi, sans palier de repli). Une variante déjà choisie avant de changer le réglage reste visible,
   * grisée, avec la raison ; elle revient si le réglage est remis. */
  function varianteExclue(generatorId: string, cle: string): boolean {
    if (estExercice) return false
    const id = varianteDeCle(cle)
    return calculatrice === 'interdite' ? varianteExigeCalculatrice(generatorId, id) : varianteToujoursExacte(generatorId, id)
  }
  /** Raison d'une exclusion, selon le réglage (« demande une calculatrice » / « se fait sans calculatrice »). */
  const raisonExclusion = calculatrice === 'interdite' ? 'demande une calculatrice' : 'se fait sans calculatrice'
  const reglageSolution = calculatrice === 'interdite' ? 'Autorisée' : 'Interdite'

  /** Questions encore dans la banque d'une ligne « Formule » / « Formule + démonstration » (même
   * filtre que `construireItemsPayload`). */
  function idValideChoix(ligne: LigneSelection): ((id: string) => boolean) | undefined {
    if (ligne.type !== 'formule' && ligne.type !== 'demonstration') return undefined
    const banque = (ligne.type === 'formule' ? apercusFormule : apercusDemonstration).get(cleSection(ligne.chapitreSlug, ligne.sectionId)) ?? []
    return (id) => banque.some((q) => q.id === id)
  }

  /** « Différent pour chaque série » : la ligne telle que la SÉRIE A l'imprime (`ligneDeLaSerie`) — les
   * totaux (questions, points, durée), l'ordre d'impression et « Ajuster au total » comptent UNE
   * série. Case décochée : la ligne elle-même. */
  function vueSerieA(ligne: LigneSelection): LigneSelection {
    if (!ligne.differentParSerie) return ligne
    return ligneDeLaSerie(ligne, nombreSeriesEffectif, 0, (cle) => varianteExclue(ligne.cle ?? '', cle), idValideChoix(ligne))
  }

  function nombreLigne(ligneSaisie: LigneSelection): number {
    const ligne = vueSerieA(ligneSaisie)
    if (ligne.type !== 'exercice') return ligne.nombre
    return Object.entries(ligne.parVariante ?? {}).reduce((total, [cle, n]) => total + (varianteExclue(ligne.cle ?? '', cle) ? 0 : n), 0)
  }

  /** Points totaux d'une ligne — pour `type==='exercice'`, somme par variante (`pointsParVariante`,
   * replié sur `points` tant qu'une variante n'a pas encore son propre barème édité) ; pour les
   * autres types, simple produit `points × nombre` (pas de notion de variante). */
  function pointsLigne(ligneSaisie: LigneSelection): number {
    // Points EFFECTIFS (automatiques, verrouillés ou ajustés) : badge, totaux, parties de l'examen.
    const ligne = materialiser(vueSerieA(ligneSaisie))
    if (ligne.type === 'exercice') {
      return Object.entries(ligne.parVariante ?? {}).filter(([cle]) => !varianteExclue(ligne.cle ?? '', cle)).reduce(
        (total, [varianteId, nombre]) => total + (ligne.pointsParVariante?.[varianteId] ?? ligne.points) * nombre,
        0,
      )
    }
    if (ligne.choix?.length) return ligne.choix.reduce((total, id) => total + (ligne.pointsParChoix?.[id] ?? ligne.points), 0)
    return ligne.points * ligne.nombre
  }

  /** Identifiant de variante pour l'estimation : `null` (tirage libre) si l'adaptateur n'a pas cette
   * variante dans son catalogue (entrée par défaut « Tirage aléatoire ») — comme `tirerInstance`. */
  function varianteEstimation(adaptateur: Adaptateur, cle: string): string | null {
    const id = varianteDeCle(cle)
    // Groupe « à verdict » : l'estimation tire un membre au hasard à chaque tirage (`niveauDifficulte.ts`).
    return adaptateur.catalogueVariantes?.some((v) => v.id === id) || adaptateur.groupesVerdict?.some((g) => g.id === id) ? id : null
  }

  /** Réglages d'estimation d'une rangée de variante (repère « niv. · ≈ min » ET durée de l'en-tête,
   * même cache) : en évaluation, seulement les instances que le moteur peut tirer pour cette rangée
   * (`respecteContrainte` : exercice complet, paramètres décochés absents, calculatrice) ; en feuille
   * d'exercices (« cas particulier facultatif partout », 10/12/2026), les mêmes exercices sans cas
   * particulier, sans contrainte de calculatrice, paramètres `variete` libres tant que leur case est
   * cochée (une variante entièrement particulière : tirages libres, comme le moteur). Le cas particulier
   * coché (une seule question de la variante) n'est pas compté à part. */
  function optionsEstimation(ligne: LigneSelection, cle: string): OptionsEstimation<never> | undefined {
    const profilDe = (EVALUATION_ADAPTER_REGISTRY[ligne.cle ?? ''] as Adaptateur | undefined)?.profilInstance
    const contrainte = contrainteRangee(ligne, cle)
    if (!profilDe || !contrainte) return undefined
    const parametresExclus = contrainte.parametresExclus
    return {
      filtre: (instance) => {
        try {
          return respecteContrainte(profilDe(instance), contrainte, true)
        } catch {
          return false
        }
      },
      cleFiltre: `${estExercice ? 'feuille' : `evaluation|${calculatrice}`}|${parametresExclus ? [...parametresExclus].sort().join(',') : '-'}`,
    }
  }

  /** Contrainte de TIRAGE d'une rangée de variante, celle du moteur (`construirePlan`) : en évaluation,
   * exercice complet, paramètres décochés absents, calculatrice ; en feuille d'exercices, sans cas
   * particulier, paramètres `variete` libres tant que leur case est cochée (variante entièrement
   * particulière : aucune). Partagée par le repère niveau / durée et « Voir des exemples ». `null` :
   * générateur sans profil (tirage libre). */
  function contrainteRangee(ligne: LigneSelection, cle: string): ContrainteTirage | null {
    const adaptateur = EVALUATION_ADAPTER_REGISTRY[ligne.cle ?? ''] as Adaptateur | undefined
    if (!adaptateur?.profilInstance) return null
    const idsParametres = (adaptateur.parametresAuChoix ?? []).map((p) => p.id)
    const parametresExclus = adaptateur.parametresAuChoix ? reglagesVariante(ligne, cle).parametresExclus.filter((id) => idsParametres.includes(id)) : null
    if (estExercice && !(parametresExclus ?? []).length && varianteToujoursParticuliere(ligne.cle ?? '', varianteDeCle(cle))) return null
    const parametresLibres = estExercice ? (adaptateur.parametresAuChoix ?? []).filter((p) => p.variete && !(parametresExclus ?? []).includes(p.id)).map((p) => p.id) : []
    return estExercice ? { cas: 'complet', idsParametres, parametresExclus, parametresLibres } : { cas: 'complet', idsParametres, parametresExclus, calculatrice }
  }

  /** Phrase de l'infobulle du repère : quels réglages de la rangée l'estimation respecte. */
  function texteReglagesEstimation(ligne: LigneSelection, cle: string): string {
    if (!optionsEstimation(ligne, cle)) return estExercice ? 'Feuille d’exercices : tirages libres de la variante, comme la feuille.' : 'Tirages libres de la variante (générateur sans tirage équilibré).'
    if (estExercice) return `Feuille d’exercices : exercices sans cas particulier${reglagesVariante(ligne, cle).parametresExclus.length > 0 ? ', paramètres décochés absents' : ''}, comme la feuille${reglagesVariante(ligne, cle).inclureCasParticulier ? ' ; le cas particulier coché n’est pas compté à part' : ''}.`
    const reglages = reglagesVariante(ligne, cle)
    return `Évaluation : exercices complets${reglages.parametresExclus.length > 0 ? ', paramètres décochés absents' : ''}, calculatrice ${calculatrice === 'interdite' ? 'interdite' : 'autorisée'}${reglages.inclureCasParticulier ? ' ; le cas particulier coché n’est pas compté à part' : ''}.`
  }

  /* --------------------------------------------------------------------------------------------
   * Points pré-remplis (`lib/pointsAutomatiques.ts`, décision de l'utilisateur). Une UNITÉ de points
   * = une variante (clé de `parVariante`), « ligne » (`points`) ou « choix:<id> » (`pointsParChoix`).
   * Sans `modePoints[unité]`, ses points sont AUTOMATIQUES (durée estimée ÷ 2 pour un exercice — même
   * estimation et même cache que le repère « ≈ m min » —, 1 pt par affirmation, longueur d'une
   * démonstration…) ; tant que la durée n'est pas calculée, la valeur enregistrée reste affichée.
   * « verrouille » (saisie à la main, plan rechargé) et « ajuste » (« Ajuster au total ») : la valeur
   * enregistrée, jamais écrasée par la règle automatique.
   * ------------------------------------------------------------------------------------------ */

  function pointsStockes(ligne: LigneSelection, unite: string): number {
    if (unite === 'ligne') return ligne.points
    if (unite.startsWith('choix:')) return ligne.pointsParChoix?.[unite.slice(6)] ?? ligne.points
    return ligne.pointsParVariante?.[unite] ?? ligne.points
  }

  /** Points automatiques d'une unité (`undefined` : pas encore connus — durée pas calculée). `calculer`
   * : faute d'estimation en cache, la calculer (rangée choisie, comme la durée de l'en-tête) ; sinon
   * lire le cache seulement (rangée pas encore choisie : calcul paresseux du repère). */
  function pointsAutomatiques(ligne: LigneSelection, unite: string, calculer: boolean): number | undefined {
    if (ligne.type === 'exercice') {
      const adaptateur = EVALUATION_ADAPTER_REGISTRY[ligne.cle ?? ''] as Adaptateur | undefined
      if (!adaptateur || unite === 'ligne' || unite.startsWith('choix:')) return undefined
      const varianteId = varianteEstimation(adaptateur, unite)
      const options = optionsEstimation(ligne, unite)
      let duree: number | undefined
      if (!adaptateur.criteresDifficulte) duree = adaptateur.dureeMinutes
      else if (calculer) duree = dureeEstimeeVariante(adaptateur, varianteId, options)
      else duree = estimationEnCache(adaptateur, varianteId, options?.filtre ? options.cleFiltre : undefined)?.dureeMinutes
      return duree === undefined ? undefined : pointsDepuisDuree(duree)
    }
    if (ligne.type === 'vraiFaux' || ligne.type === 'formule') return 1
    if (ligne.type === 'comprehension') return POINTS_DEFAUT.comprehension
    const banque = apercusDemonstration.get(cleSection(ligne.chapitreSlug, ligne.sectionId)) ?? []
    if (unite.startsWith('choix:')) {
      const q = banque.find((x) => x.id === unite.slice(6))
      return q ? pointsDemonstration(q.corrige.length) : undefined
    }
    return pointsDemonstrationMoyens(banque.map((q) => q.corrige.length))
  }

  /** Points EFFECTIFS d'une unité : enregistrés si verrouillés / ajustés, sinon automatiques. */
  function pointsUnite(ligne: LigneSelection, unite: string, calculer = true): number {
    if (ligne.modePoints?.[unite]) return pointsStockes(ligne, unite)
    return pointsAutomatiques(ligne, unite, calculer) ?? pointsStockes(ligne, unite)
  }

  /** La ligne avec ses points EFFECTIFS écrits dans `points` / `pointsParVariante` / `pointsParChoix`
   * (payload, plan enregistré, totaux), sans `modePoints` (propre au panneau). */
  function materialiser(ligne: LigneSelection): LigneSelection {
    const { modePoints: _modes, ...reste } = ligne
    void _modes
    if (ligne.type === 'exercice') {
      const cles = Object.keys(ligne.parVariante ?? {})
      if (cles.length === 0) return reste
      return { ...reste, pointsParVariante: { ...ligne.pointsParVariante, ...Object.fromEntries(cles.map((c) => [c, pointsUnite(ligne, c, (ligne.parVariante?.[c] ?? 0) > 0)])) } }
    }
    const res: LigneSelection = { ...reste, points: pointsUnite(ligne, 'ligne', ligne.nombre > 0) }
    if (ligne.choix?.length) res.pointsParChoix = { ...ligne.pointsParChoix, ...Object.fromEntries(ligne.choix.map((id) => [id, pointsUnite(ligne, `choix:${id}`)])) }
    return res
  }

  /** Identité d'une ligne (chapitre, section, type, clé). */
  const memeIdentite = (a: LigneSelection, b: LigneSelection) => a.chapitreSlug === b.chapitreSlug && a.sectionId === b.sectionId && a.type === b.type && (a.cle ?? '') === (b.cle ?? '')

  /** Points saisis à la main : gardés et VERROUILLÉS (jamais écrasés par la règle ni l'ajustement). */
  function saisirPoints(cible: LigneSelection, unite: string, points: number) {
    setLignes((prev) =>
      prev.map((l) => {
        if (!memeIdentite(l, cible)) return l
        const modePoints = { ...l.modePoints, [unite]: 'verrouille' as const }
        if (unite === 'ligne') return { ...l, points, modePoints }
        if (unite.startsWith('choix:')) return { ...l, pointsParChoix: { ...l.pointsParChoix, [unite.slice(6)]: points }, modePoints }
        return { ...l, pointsParVariante: { ...l.pointsParVariante, [unite]: points }, modePoints }
      }),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Cadenas : verrouiller la valeur affichée, ou déverrouiller (la règle automatique reprend). */
  function basculerVerrouPoints(cible: LigneSelection, unite: string, verrouiller: boolean) {
    if (verrouiller) {
      saisirPoints(cible, unite, pointsUnite(cible, unite))
      return
    }
    setLignes((prev) =>
      prev.map((l) => {
        if (!memeIdentite(l, cible) || !l.modePoints) return l
        const modePoints = { ...l.modePoints }
        delete modePoints[unite]
        return { ...l, modePoints }
      }),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Unités de points des questions choisies (variantes exclues non comptées), avec leur nombre de
   * questions et leurs points effectifs — « Ajuster au total ». */
  function unitesDePoints(): { ligne: LigneSelection; unite: string; nombre: number; points: number; verrouille: boolean }[] {
    const res: { ligne: LigneSelection; unite: string; nombre: number; points: number; verrouille: boolean }[] = []
    for (const ligne of lignes) {
      if (nombreLigne(ligne) === 0) continue
      // « Différent pour chaque série » : seules les unités de la série A comptent (les autres séries
      // reprennent ses points).
      const l = vueSerieA(ligne)
      const ajouter = (unite: string, nombre: number) => res.push({ ligne, unite, nombre, points: pointsUnite(l, unite), verrouille: l.modePoints?.[unite] === 'verrouille' })
      if (l.type === 'exercice') {
        for (const [cle, n] of Object.entries(l.parVariante ?? {})) if (n > 0 && !varianteExclue(l.cle ?? '', cle)) ajouter(cle, n)
      } else if (l.choix?.length) {
        for (const id of l.choix) ajouter(`choix:${id}`, 1)
      } else ajouter('ligne', l.nombre)
    }
    return res
  }

  const [totalVoulu, setTotalVoulu] = useState('')
  /** Totaux saisis PAR COMPÉTENCE (texte tel que tapé, 09/12/2026) — « Ajuster » de chaque compétence. */
  const [totauxCompetence, setTotauxCompetence] = useState<Record<Processus, string>>({ 1: '', 2: '', 3: '' })
  /** Dernier message d'ajustement ; `processus` : celui d'une compétence (affiché sous sa rangée). */
  const [messageAjustement, setMessageAjustement] = useState<{ texte: string; erreur: boolean; processus?: Processus } | null>(null)

  /** Unités de points sous la forme lue par `lib/ajusterPoints.ts` (même ordre que `unitesDePoints`). */
  const unitesPures = (unites: ReturnType<typeof unitesDePoints>): UnitePoints[] => unites.map((u) => ({ processus: u.ligne.processus, points: u.points, nombre: u.nombre, verrouille: u.verrouille }))

  /** « Ajuster au total » — général (`processus` absent) ou d'UNE compétence : les questions NON verrouillées de la
   * portée sont mises à l'échelle (demi-points, jamais 0 pt, somme exacte — `lib/ajusterPoints.ts::ajusterUnites`,
   * mêmes règles que `mettreAEchelle` de l'examen) pour que leur total vaille la saisie. Le général garde les
   * proportions entre compétences ; celui d'une compétence ne touche qu'elle (le total général suit). */
  function ajusterAuTotal(processus?: Processus) {
    const lecture = lireTotal(normaliserSigneMoins(processus ? totauxCompetence[processus] : totalVoulu))
    if (lecture.etat !== 'ok') {
      setMessageAjustement({ texte: lecture.etat === 'vide' ? 'Écrivez le total voulu, par exemple 20 ou 12,5.' : lecture.message, erreur: true, processus })
      return
    }
    const unites = unitesDePoints()
    const r = ajusterUnites(unitesPures(unites), lecture.valeur, processus)
    setMessageAjustement({ texte: texteAjustement(r, lecture.valeur, processus), erreur: !r.ok, processus })
    if (!r.ok) return
    setLignes((prev) =>
      prev.map((l) => {
        const siennes = unites.map((u, k) => ({ u, p: r.points[k] })).filter((x): x is { u: (typeof unites)[number]; p: number } => x.p !== null && memeIdentite(x.u.ligne, l))
        if (siennes.length === 0) return l
        let n: LigneSelection = { ...l, modePoints: { ...l.modePoints } }
        for (const { u, p } of siennes) {
          n.modePoints![u.unite] = 'ajuste'
          if (u.unite === 'ligne') n = { ...n, points: p }
          else if (u.unite.startsWith('choix:')) n = { ...n, pointsParChoix: { ...n.pointsParChoix, [u.unite.slice(6)]: p } }
          else n = { ...n, pointsParVariante: { ...n.pointsParVariante, [u.unite]: p } }
        }
        return n
      }),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Durée indicative d'une ligne, en minutes — exercice : durée par exercice de la grille commune,
   * ESTIMÉE par variante avant tout tirage (`dureeEstimeeVariante`, mêmes réglages et même cache que
   * le repère de la rangée) × nombre, variantes exclues non comptées ; chapitre pas encore noté :
   * constante `dureeMinutes` de l'adaptateur ; vrai/faux : 2 min par affirmation ; sinon ≈ 2,5 min
   * par point (même règle que la durée imprimée sur la copie). */
  function dureeLigne(ligneSaisie: LigneSelection, points: number): number {
    const ligne = vueSerieA(ligneSaisie)
    const adaptateur = ligne.type === 'exercice' ? EVALUATION_ADAPTER_REGISTRY[ligne.cle ?? ''] : undefined
    if (adaptateur) {
      const parVariante = Object.entries(ligne.parVariante ?? {}).filter(([cle, n]) => n > 0 && !varianteExclue(ligne.cle ?? '', cle))
      const durees = parVariante.map(([cle, n]) => {
        const d = dureeEstimeeVariante(adaptateur, varianteEstimation(adaptateur, cle), optionsEstimation(ligne, cle))
        return d === undefined ? undefined : d * n
      })
      if (parVariante.length > 0 && durees.every((d): d is number => d !== undefined)) return durees.reduce((t, d) => t + d, 0)
      const d = dureeEstimeeVariante(adaptateur, null)
      if (d !== undefined) return d * nombreLigne(ligne)
    }
    if (ligne.type === 'vraiFaux') return 2 * ligne.nombre
    return points * 2.5
  }

  const totalNombre = lignes.reduce((total, l) => total + nombreLigne(l), 0)
  const totalPoints = lignes.reduce((total, l) => total + pointsLigne(l), 0)
  const pointsParProcessus = ([1, 2, 3] as const).map((p) => lignes.filter((l) => l.processus === p).reduce((t, l) => t + pointsLigne(l), 0))
  /** Lignes choisies dont le générateur exige toujours une calculatrice (avertissement si interdite). */
  const generateursACalculatrice = lignes
    .filter(
      (l) =>
        l.type === 'exercice' &&
        l.nombre > 0 &&
        l.cle &&
        calculatriceIndispensable(
          l.cle as IdGenerateurPilote,
          Object.entries(l.parVariante ?? {}).filter(([v, n]) => n > 0 && !varianteExclue(l.cle ?? '', v)).map(([v]) => varianteDeCle(v)),
        ),
    )
    .map((l) => `« ${nomGenerateur(l.cle as IdGenerateurPilote)} »`)
  const dureesParProcessus = ([1, 2, 3] as const).map((p) =>
    lignes.filter((l) => l.processus === p && nombreLigne(l) > 0).reduce((t, l) => t + dureeLigne(l, pointsLigne(l)), 0),
  )
  const dureeEstimee = Math.max(5, Math.ceil(dureesParProcessus.reduce((t, d) => t + d, 0) / 5) * 5)

  /** Examen : parties de la sélection, avec la MÊME fonction que les documents (`partiesExamen`) —
   * une ligne active = un élément (ses questions et ses points), tous les vrai/faux = UNE question
   * (comme `itemVraiFauxRegroupe`, au rang du premier). Totaux en direct : libre → somme des points ;
   * fixé → total saisi (lisible et possible : au moins 0,5 pt par question), sinon la somme. */
  const chapitresDuPanneau = chapitres.map((c) => ({ slug: c.slug, titre: c.title, titreCourt: titreCourtChapitre(c.slug, c.title) }))
  const partiesPanneau = (() => {
    if (!estExamen) return []
    type El = { processus: Processus; chapitres: string[]; points: number; questions: number }
    const elements: El[] = []
    let vraiFaux: El | null = null
    for (const l of lignes) {
      if (nombreLigne(l) === 0) continue
      if (l.type === 'vraiFaux') {
        if (!vraiFaux) elements.push((vraiFaux = { processus: l.processus, chapitres: [], points: 0, questions: 1 }))
        if (!vraiFaux.chapitres.includes(l.chapitreSlug)) vraiFaux.chapitres.push(l.chapitreSlug)
        vraiFaux.points += pointsLigne(l)
        continue
      }
      // Exercices regroupés a), b), c) : le total fixé se répartit LIGNE par ligne (0,5 pt au moins
      // chacune, `itemsDuDocument`) — chaque instance compte donc ici, regroupée ou non.
      elements.push({ processus: l.processus, chapitres: [l.chapitreSlug], points: pointsLigne(l), questions: nombreLigne(l) })
    }
    return partiesExamen(elements, (e) => e, organisationExamen, chapitresDuPanneau).map((p) => {
      const somme = p.questions.reduce((t, q) => t + q.element.points, 0)
      const nombreQuestions = p.questions.reduce((t, q) => t + q.element.questions, 0)
      const saisie = totauxSaisis[p.cle] ?? ''
      const lecture = lireTotal(saisie)
      let message: string | null = null
      let total = somme
      if (modeTotalExamen === 'fixe') {
        if (lecture.etat === 'illisible') message = `${lecture.message} Points de la partie gardés tels quels.`
        else if (lecture.etat === 'ok') {
          // Même contrôle que le pipeline : chaque question garde au moins 0,5 pt.
          if (mettreAEchelle(Array.from({ length: nombreQuestions }, () => 1), lecture.valeur) === null)
            message = `Trop peu de points : ${nombreQuestions} question${nombreQuestions > 1 ? 's' : ''} demandent au moins ${String(nombreQuestions * 0.5).replace('.', ',')} pts (0,5 pt chacune). Points gardés tels quels.`
          else total = lecture.valeur
        }
      }
      return { cle: p.cle, romain: p.romain, titre: p.titre, somme, total, message, saisie, valeurFixee: modeTotalExamen === 'fixe' && lecture.etat === 'ok' && !message ? lecture.valeur : null }
    })
  })()
  const totalExamen = partiesPanneau.reduce((t, p) => t + p.total, 0)
  /** Total affiché (badge flottant, barre du bas) : celui de l'examen (mis à l'échelle si fixé). */
  const totalAffiche = estExamen ? totalExamen : totalPoints
  const lectureHeure = lireHeure(heureDepart)
  const lectureDuree = lireDuree(dureeExamen)
  const apercuHoraire = horaireExamen(heureDepart, dureeExamen)
  const sessionDefaut = sessionParDefaut(date)
  const genreDocument: GenreDocument = estExercice ? 'exercice' : estExamen ? 'examen' : 'evaluation'
  const classeChoisie = classeId ? (classes?.find((c) => c.id === classeId) ?? null) : null
  const classeNom = classeChoisie?.nom ?? (classeId ? classeNomGarde : null)
  /** Nom proposé d'office ; sans classe : exactement le titre d'avant (documents identiques). */
  const titreAuto = titreParDefaut({ genre: genreDocument, nom: estExamen ? null : nomCarnet, classe: classeNom, chapitres: chapitres.map((c) => c.title), session: session.trim() || sessionDefaut })
  const titreAffiche = titreModifie ? titre : titreAuto
  const titreEffectif = (titreModifie && titre.trim()) || titreAuto

  /** Nom du fichier (17/12/2026) : format du professeur (« Mon profil », 0025), numéro automatique tiré de SES documents
   * (Mes documents, ou ce navigateur sans compte), classe du carnet, titre (retiré de la classe par `composerNom` : « 12 –
   * 4e B – Évaluation — … », jamais « 12 – 4e B – Évaluation 4e B — … ») ; une remédiation garde son titre. */
  const formatNom = useFormatNomDocuments(connecte ? compte.client : null, connecte ? compte.profil.id : null)
  const documentsDuProf = connecte ? (coffre ?? []).map((p) => ({ titre: p.titre, contenu: p.contenu })) : enregistrees.map((e) => ({ titre: e.nom, contenu: e.plan }))
  const numeroAuto = prochainNumero(documentsDuProf)
  const numeroDocument = numeroModifie ? lireNumero(numeroSaisi) : numeroAuto
  const partiesNom = (numero: number | null) => ({
    numero,
    classe: classeNom,
    titre: planCourant?.remediation ? planCourant.entete.titre : titreEffectif,
    date,
    type: planCourant?.remediation ? 'Remédiation' : estExamen ? 'Examen' : estExercice ? "Feuille d'exercices" : 'Évaluation',
    chapitre: chapitres.length === 1 ? titreCourtChapitre(chapitres[0].slug, chapitres[0].title) : chapitres.length > 1 ? `${chapitres.length} chapitres` : '',
  })
  const nomAuto = composerNom(formatNom, partiesNom(numeroDocument))
  const nomAffiche = nomModifie ? nomSaisi : nomAuto
  const nomEffectif = ((nomModifie && nomSaisi.trim()) || nomAuto).slice(0, 200)

  /** Bouton « Aller au réglage » des variantes exclues par la calculatrice (« demande une calculatrice »
   * en interdite, « se fait sans calculatrice » en autorisée) : fait défiler jusqu'au sélecteur
   * « Calculatrice », lui donne le focus et le surligne un instant. Choix : on ne bascule PAS le réglage
   * d'office — il vaut pour toute l'évaluation (« autorisée » ne tire plus que des cas qui exigent la
   * calculatrice, « interdite » plus que des cas exacts, dans TOUS les générateurs) ; le professeur décide
   * en connaissance de cause. */
  const selectCalculatrice = useRef<HTMLSelectElement>(null)
  const [calculatriceSurlignee, setCalculatriceSurlignee] = useState(false)
  function allerAuReglageCalculatrice() {
    const el = selectCalculatrice.current
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.focus({ preventScroll: true })
    setCalculatriceSurlignee(true)
    window.setTimeout(() => setCalculatriceSurlignee(false), 2600)
  }

  /** Nom des fichiers téléchargés (17/12/2026) : le NOM du fichier (en haut du panneau, « 12 – 4e B – Interro… »),
   * suivi de ce qu'est le fichier (« série A – corrigé ») ; caractères interdits remplacés (`nomFichierLisible`). */
  function nomFichier(doc: DocumentGenere): string {
    return nomFichierDocument(nomEffectif, quoiDuDocument(doc, formatNom.separateur), 'html', formatNom.separateur)
  }

  /** Document ouvert, imprimé ou téléchargé : son `<title>` devient le nom du fichier (le navigateur le propose pour le
   * PDF) ; le corps — titre imprimé compris — ne change pas. Texte lu une fois à la génération (`textesDocuments`) : le
   * clic reste synchrone (fenêtre ouverte sans blocage). Les documents gardés (copie figée, aperçu) restent tels quels. */
  function blobNomme(doc: DocumentGenere): Blob {
    const texte = textesDocuments.current.get(doc)
    if (texte === undefined) return doc.blob
    return new Blob([avecTitreHtml(texte, titreFichierDocument(nomEffectif, quoiDuDocument(doc, formatNom.separateur), formatNom.separateur))], { type: doc.blob.type || 'text/html;charset=utf-8' })
  }

  function urlDocument(doc: DocumentGenere): string {
    const url = URL.createObjectURL(blobNomme(doc))
    urlsDocuments.current.push(url)
    return url
  }

  function ouvrirDocument(doc: DocumentGenere, imprimer: boolean) {
    window.open(urlDocument(doc) + (imprimer ? '#imprimer' : ''), '_blank')
  }

  function toutTelecharger(docs: DocumentGenere[]) {
    for (const doc of docs) declencherTelechargement(blobNomme(doc), nomFichier(doc))
  }

  /** Plan avec le cartouche du panneau (connecté : école choisie, nom du profil ; sinon tel quel). */
  function avecCartouche(planBrut: PlanDocument, cartoucheForce?: CartoucheEcole): PlanDocument {
    const cartoucheRendu = cartoucheForce ?? cartouche
    return cartoucheRendu ? { ...planBrut, entete: { ...planBrut.entete, cartouche: cartoucheRendu } } : planBrut
  }

  /** Documents d'un plan rendus : ils deviennent les « Documents générés » (et, pour une nouvelle
   * génération, leurs exercices vont dans l'historique). Partagé par « Générer » et « Garder ce
   * tirage » de l'aperçu. */
  function adopterDocuments(plan: PlanDocument, docs: DocumentGenere[], nouveau: boolean) {
    for (const u of urlsDocuments.current) URL.revokeObjectURL(u)
    urlsDocuments.current = []
    setPlanCourant(plan)
    setDocuments(docs)
    // Texte des documents gardé pour leur donner le nom du fichier à l'ouverture (`blobNomme`).
    const textes = new Map<DocumentGenere, string>()
    textesDocuments.current = textes
    for (const d of docs) void d.blob.text().then((t) => textes.set(d, t), () => undefined)
    setGenereLocalementCompte(docs.length)
    if (nouveau) {
      enregistrerDansHistorique(plan)
      setNombreHistorique(lireHistorique().length)
    }
  }

  async function rendrePlan(planBrut: PlanDocument, nouveau: boolean, cartoucheForce?: CartoucheEcole) {
    // Connecté : le cartouche (école choisie, nom du profil) est celui du panneau, même pour un plan
    // rechargé (mêmes exercices, école du moment). Sans session : plan tel quel.
    const cartoucheRendu = cartoucheForce ?? cartouche
    const plan: PlanDocument = cartoucheRendu ? { ...planBrut, entete: { ...planBrut.entete, cartouche: cartoucheRendu } } : planBrut
    setErreur(null)
    setMessage(null)
    setUrlGeneree(null)
    if (nouveau) setAvisPlan(null)
    setGenereEnCours(true)
    try {
      const docs = await genererDocumentsDepuisPlan(plan)
      adopterDocuments(plan, docs, nouveau)
    } catch (e) {
      console.error(e)
      setErreur('Erreur pendant la génération — réessayez.')
    } finally {
      setGenereEnCours(false)
    }
  }

  async function telechargerWord(lettre: string, type: TypeDocx = 'copie') {
    if (!planCourant) return
    setGenereEnCours(true)
    try {
      const blob = await genererDocxDepuisPlan(planCourant, lettre, type)
      if (blob) declencherTelechargement(blob, nomFichierDocument(nomEffectif, quoiDuDocument({ type: type === 'copie' ? 'enonce' : type, serieLettre: lettre }, formatNom.separateur), 'docx', formatNom.separateur))
    } catch (e) {
      console.error(e)
      setErreur('Erreur pendant la génération du fichier Word.')
    } finally {
      setGenereEnCours(false)
    }
  }

  function ouvrirRemediation(e: PlanEnregistre) {
    if (remediationId === e.id) {
      setRemediationId(null)
      return
    }
    setRemediationId(e.id)
    setRemediationCochees(new Set())
    setRemediationNombre(2)
    setRemediationAmenagee(!!e.plan.entete.versionAmenagee)
  }

  async function creerRemediation(e: PlanEnregistre) {
    if (remediationCochees.size === 0) return
    setGenereEnCours(true)
    let plan: PlanDocument | null = null
    try {
      plan = await construirePlanRemediation(e.plan, [...remediationCochees], remediationNombre, remediationAmenagee)
    } catch (err) {
      console.error(err)
      setErreur('Erreur pendant la création de la feuille de remédiation — réessayez.')
      setGenereEnCours(false)
      return
    }
    await rendrePlan(plan, true)
    // Une feuille de remédiation est un NOUVEAU document (17/12/2026) : « Enregistrer » ne remplace jamais l'évaluation
    // ouverte ; son nom est proposé d'office (numéro neuf, titre « Remédiation — … »).
    setDocumentCourant(null)
    setNomModifie(false)
    setNumeroModifie(false)
    const incompletes = plan.remediation?.incompletes ?? []
    setMessage(
      `Feuille de remédiation créée (${remediationCochees.size} question${remediationCochees.size > 1 ? 's' : ''}) — documents ci-dessus.` +
        (incompletes.length > 0
          ? ` ${incompletes.length > 1 ? 'Questions' : 'Question'} ${incompletes.join(', ')} : moins d'exercices que demandé — le générateur n'a pas d'autre énoncé que ceux déjà donnés (jamais de répétition).`
          : ''),
    )
    requestAnimationFrame(() => blocDocuments.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  /** Recharge un plan enregistré : la sélection du panneau ET les graines (mêmes exercices). `doc` : document du coffre
   * ou du navigateur ainsi ouvert — « Enregistrer » le mettra à jour ; son nom, sa classe et son évaluation du carnet
   * (`rattachement`) reviennent en haut du panneau. Sans `doc` (import JSON) : nouveau document, nom proposé d'office.
   * Titre = titre IMPRIMÉ du plan (jamais le nom de l'enregistrement, 17/12/2026) ; nom et numéro = ceux du document
   * rouvert, figés (un ancien document sans numéro garde son nom, sans numéro). */
  function chargerPlan(plan: PlanDocument, doc?: { id: string; lieu: 'coffre' | 'navigateur'; titre: string; modifie: string }) {
    const rattachement = lireRattachement(plan.rattachement)
    setDocumentCourant(doc ? { ...doc, rattachement } : null)
    setTitre(plan.entete.titre)
    setTitreModifie(true)
    const numero = doc ? numeroDuDocument(doc.titre, plan) : null
    setNomSaisi(doc?.titre ?? '')
    setNomModifie(!!doc)
    setNumeroSaisi(numero ? numeroTexte(numero) : '')
    setNumeroModifie(!!doc)
    setClasseId(connecte ? (rattachement?.classeId ?? null) : null)
    setClasseNomGarde(rattachement?.classeNom ?? null)
    setEvenementId(connecte ? (rattachement?.evenementId ?? null) : null)
    setNomCarnet(null)
    setAnnulable(null)
    setConfirmerRemise(null)
    setRecentsOuverts(false)
    // Connecté : l'école enregistrée dans le plan est resélectionnée si elle est toujours dans le profil.
    let cartoucheCharge: CartoucheEcole | undefined
    if (connecte) {
      const c = plan.entete.cartouche
      const ecole = c ? ecolesCartouche.find((e) => e.nom.trim() === c.ecoleNom && e.adresse.trim() === c.ecoleAdresse) : undefined
      if (ecole) setEcoleId(ecole.id)
      cartoucheCharge = cartoucheDepuisCompte(compte.profil, ecole ?? ecoleChoisie)
    }
    // Feuille de remédiation : ses `lignes` sont celles de l'évaluation d'origine — on rend les
    // documents sans toucher à la sélection du panneau.
    if (plan.remediation) {
      void rendrePlan(plan, false, cartoucheCharge)
      return
    }
    const nh = resoudreNiveauHeures(plan.levelSlug)
    if (verrouille && plan.levelSlug !== verrouille.levelSlug) {
      setErreur('Ce fichier concerne un autre niveau que cette page.')
      return
    }
    if (nh) {
      setNiveau(nh.niveau)
      setHeures(nh.heures)
    }
    if (!verrouille) setChapitresSlugs(plan.chapitresSlugs)
    // Un plan enregistré avant l'ajout d'un type de ligne (ex. « Formule ») n'a pas cette ligne :
    // on repart des lignes initiales des chapitres du plan, en y reprenant chaque ligne enregistrée.
    const chapitresPlan = LEVELS.find((l) => l.slug === plan.levelSlug)?.chapters.filter((c) => plan.chapitresSlugs.includes(c.slug)) ?? []
    const memeLigne = (a: LigneSelection, b: LigneSelection) =>
      a.chapitreSlug === b.chapitreSlug && a.sectionId === b.sectionId && a.type === b.type && (a.cle ?? '') === (b.cle ?? '')
    const base = lignesInitiales(chapitresPlan)
    // Points du plan gardés EXACTEMENT : toutes ses questions sont verrouillées (aucun recalcul par la
    // règle automatique) ; les lignes sans question du plan restent automatiques.
    const verrouillee = (l: LigneSelection): LigneSelection => {
      const unites =
        l.type === 'exercice'
          ? Object.entries(l.parVariante ?? {}).filter(([, n]) => n > 0).map(([c]) => c)
          : l.choix?.length
            ? l.choix.map((id) => `choix:${id}`)
            : l.nombre > 0
              ? ['ligne']
              : []
      return unites.length ? { ...l, modePoints: Object.fromEntries(unites.map((u) => [u, 'verrouille' as const])) } : { ...l, modePoints: undefined }
    }
    // Questions choisies qui n'existent plus (banque « Formule » réécrite à la main) : retirées de la
    // sélection, la ligne repasse au tirage si plus rien n'est choisi. Les documents rechargés, eux,
    // gardent les énoncés enregistrés dans le plan.
    let perdus = 0
    let touchees = 0
    let auHasard = 0
    // Lignes d'un ancien point d'un chapitre redécoupé : relues sous les points actuels (`traduireLignesAnciennes`).
    const lignesPlan = traduireLignesAnciennes(plan.lignes, chapitresPlan).lignes.map((l) => {
      const chapitre = chapitresPlan.find((c) => c.slug === l.chapitreSlug)
      if (!chapitre) return l
      const r = nettoyerChoixIntrouvables(l, chapitre)
      perdus += r.perdus
      if (r.perdus > 0) touchees++
      if (r.perdus > 0 && !r.ligne.choix?.length) auHasard++
      return r.ligne
    })
    setAvisPlan(
      perdus > 0
        ? `${perdus} question${perdus > 1 ? 's' : ''} choisie${perdus > 1 ? 's' : ''} dans ce plan n'existe${perdus > 1 ? 'nt' : ''} plus (questions « Formule » réécrites) : les documents rechargés gardent l'ancien énoncé ; dans la sélection, ${auHasard === 0 ? 'seules les questions encore disponibles restent cochées' : auHasard === touchees ? (auHasard > 1 ? 'les lignes concernées reviennent au tirage au hasard' : 'la ligne concernée revient au tirage au hasard') : `les questions encore disponibles restent cochées et ${auHasard} ligne${auHasard > 1 ? 's reviennent' : ' revient'} au tirage au hasard`}. Vérifiez la liste « Voir et choisir » avant de générer à nouveau.`
        : null,
    )
    setLignes([...base.map((b) => lignesPlan.find((l) => memeLigne(l, b)) ?? b), ...lignesPlan.filter((l) => !base.some((b) => memeLigne(l, b)))].map(verrouillee))
    setDate(plan.entete.date)
    if (plan.entete.numero !== undefined) setNumero(plan.entete.numero)
    setHeuresSemaine(plan.entete.heuresSemaine)
    if (plan.entete.calculatrice) setCalculatrice(plan.entete.calculatrice)
    setNombreSeries(plan.series.length)
    setAfficherTitresSection(plan.entete.afficherTitresSection)
    setVersionAmenagee(!!plan.entete.versionAmenagee)
    setAfficherDuree(!!plan.entete.afficherDuree)
    setJoindreFormulaire(!!plan.entete.joindreFormulaire)
    setDeuxColonnes(!!plan.entete.deuxColonnes)
    // Examen : un plan enregistré sans ces champs se recharge comme une évaluation.
    const ex = plan.entete
    setTypeDocument(ex.typeDocument === 'examen' ? 'examen' : 'evaluation')
    setOrganisationExamen(ex.organisationExamen ?? 'chapitre')
    setModeTotalExamen(ex.totalExamen?.mode === 'fixe' ? 'fixe' : 'libre')
    setTotauxSaisis(ex.totalExamen?.mode === 'fixe' ? Object.fromEntries(Object.entries(ex.totalExamen.parPartie).map(([k, v]) => [k, String(v).replace('.', ',')])) : {})
    setHeureDepart(ex.heureDepart ?? '')
    setDureeExamen(ex.dureeExamen ?? '')
    setSession(ex.session ?? '')
    setConsignesSupplementaires(ex.consignesSupplementaires ?? '')
    void rendrePlan(plan, false, cartoucheCharge)
  }

  // Coffre du compte : chargé dès la connexion.
  const clientCoffre = connecte ? compte.client : null
  // Classes du carnet (liste « Classe » en haut du panneau) : lues une fois connecté ; carnet absent → aucune.
  useEffect(() => {
    if (!clientCoffre) return
    let annule = false
    listerClassesConception(clientCoffre)
      .then((r) => !annule && setClasses(r.actif ? r.classes : []))
      .catch(() => !annule && setClasses([]))
    return () => {
      annule = true
    }
  }, [clientCoffre])
  useEffect(() => {
    if (!clientCoffre) return
    let annule = false
    listerPlans(clientCoffre)
      .then((liste) => !annule && setCoffre(liste))
      .catch((e) => !annule && setErreur(messageErreur(e)))
    return () => {
      annule = true
    }
  }, [clientCoffre])

  // « Charger dans le panneau » depuis /coffre : `?plan=<id>`, lu une fois connecté.
  const planDemande = params.get('plan')
  const planDemandeTraite = useRef<string | null>(null)
  useEffect(() => {
    if (!clientCoffre || !planDemande || planDemandeTraite.current === planDemande) return
    planDemandeTraite.current = planDemande
    lirePlanCoffre(clientCoffre, planDemande)
      .then((p) => {
        if (!p) {
          setErreur('Enregistrement introuvable dans vos documents.')
          return
        }
        chargerPlan(p.contenu, { id: p.id, lieu: 'coffre', titre: p.titre, modifie: p.modifie_le })
        setMessage(`« ${p.titre} » chargé depuis votre coffre.`)
        const suivant = new URLSearchParams(params)
        suivant.delete('plan')
        setParams(suivant, { replace: true })
      })
      .catch((e) => setErreur(messageErreur(e)))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois par plan demandé (garde `planDemandeTraite`).
  }, [clientCoffre, planDemande])

  // « Créer une évaluation sur la matière vue » depuis le carnet (`/carnet`) : `?matiere=…`
  // (`lib/carnetMatiere.ts`) coche les chapitres et met UN exercice (première variante disponible)
  // sur chaque générateur des sections vues ; le professeur ajuste ensuite. Sans ce paramètre :
  // comportement inchangé. Ignoré sur une page verrouillée (`/…/exercices`).
  const matiereDemandee = verrouille ? null : params.get('matiere')
  const matiereTraitee = useRef<string | null>(null)
  const [bandeauCarnet, setBandeauCarnet] = useState<string | null>(null)
  /** Générateurs choisis dans le carnet (annonce d'une évaluation, `…|gen,gen` dans `?matiere=`) : clés
   * `cleGenerateurComposer`. « Préparer l'évaluation » (et « Composer selon la durée » du bandeau) ne
   * pioche que dans eux ; `null` : tout le catalogue (lien sans générateurs, ou limite levée). */
  const [generateursCarnet, setGenerateursCarnet] = useState<Set<string> | null>(null)
  // Classe du carnet (`?cid=`) : avertissement « date limite du bulletin » d'après la date de l'en-tête.
  const [classeCarnetId, setClasseCarnetId] = useState<string | null>(null)
  useEffect(() => {
    if (!matiereDemandee || matiereTraitee.current === matiereDemandee) return
    matiereTraitee.current = matiereDemandee
    const brut = decoderMatiere(matiereDemandee)
    // Ancien lien (texte copié avant un redécoupage) : points relus sous leurs ids actuels.
    const m = brut && { ...brut, chapitres: brut.chapitres.map((x) => ({ ...x, sections: pointsActuelsDe(brut.levelSlug, x.slug, x.sections) })) }
    const nh = m ? resoudreNiveauHeures(m.levelSlug) : null
    const niveauCarnet = m ? LEVELS.find((l) => l.slug === m.levelSlug) : undefined
    const chapitresCarnet = m && niveauCarnet ? chapitresDansMonOrdre(niveauCarnet.slug, ordreProf, niveauCarnet.chapters).filter((c) => m.chapitres.some((x) => x.slug === c.slug) && estChapitreFonctionnel(m.levelSlug, c.slug)) : []
    const suivant = new URLSearchParams(params)
    const depuis = /^\d{4}-\d{2}-\d{2}$/.test(suivant.get('depuis') ?? '') ? (suivant.get('depuis') as string).split('-').reverse().join('/') : ''
    const classe = (suivant.get('classe') ?? '').trim().slice(0, 40)
    const cid = suivant.get('cid') ?? ''
    if (/^[0-9a-f-]{36}$/i.test(cid)) setClasseCarnetId(cid)
    // « Préparer le document » (fiche d'une évaluation annoncée) : évaluation, date, compétences, nom (09/12/2026).
    const preparation = lirePreparation((k) => suivant.get(k))
    ;['matiere', 'depuis', 'classe', 'cid', 'evenement', 'date', 'comp', 'nom'].forEach((k) => suivant.delete(k))
    setParams(suivant, { replace: true })
    if (!m || !nh || chapitresCarnet.length === 0) {
      setErreur('Matière vue illisible : choisissez les chapitres à la main.')
      return
    }
    const lignesCarnet: LigneSelection[] = []
    const processusChoisis: Processus[] = []
    // Générateurs choisis dans le carnet : seulement ceux des sections listées (un id inconnu est ignoré).
    const lignesVierges = lignesInitiales(chapitresCarnet)
    const choisis = new Set(
      lignesVierges
        .filter((l) => l.type === 'exercice' && m.chapitres.some((x) => x.slug === l.chapitreSlug && x.sections.includes(l.sectionId) && (x.generateurs ?? []).includes(l.cle ?? '')))
        .map((l) => cleGenerateurComposer(l.chapitreSlug, l.cle ?? '')),
    )
    // Un chapitre sans générateur choisi garde tous ceux de ses sections (lien d'avant).
    const chapitresLimites = new Set(m.chapitres.filter((x) => lignesVierges.some((l) => l.chapitreSlug === x.slug && choisis.has(cleGenerateurComposer(x.slug, l.cle ?? '')))).map((x) => x.slug))
    if (chapitresLimites.size > 0) {
      for (const l of lignesVierges)
        if (l.type === 'exercice' && !chapitresLimites.has(l.chapitreSlug) && m.chapitres.some((x) => x.slug === l.chapitreSlug && x.sections.includes(l.sectionId))) choisis.add(cleGenerateurComposer(l.chapitreSlug, l.cle ?? ''))
    }
    setGenerateursCarnet(chapitresLimites.size > 0 ? choisis : null)
    for (const l of lignesVierges) {
      const vue =
        l.type === 'exercice' &&
        m.chapitres.find((x) => x.slug === l.chapitreSlug)?.sections.includes(l.sectionId) &&
        (chapitresLimites.size === 0 || choisis.has(cleGenerateurComposer(l.chapitreSlug, l.cle ?? '')))
      const variante = vue ? catalogueVariantesExercice(l.cle as IdGenerateurPilote, 'evaluation', []).find((v) => !varianteExclue(l.cle ?? '', v.id)) : undefined
      if (variante) processusChoisis.push(l.processus)
      lignesCarnet.push(variante ? { ...l, parVariante: { [variante.id]: 1 }, nombre: 1 } : l)
    }
    const generateurs = processusChoisis.length
    setNiveau(nh.niveau)
    setHeures(nh.heures)
    setHeuresSemaine(heuresSemaineDefaut(nh.niveau, nh.heures))
    setChapitresSlugs(chapitresCarnet.map((c) => c.slug))
    setLignes(lignesCarnet)
    setFiltreProcessus('tout')
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
    // Document NOUVEAU, titre et nom proposés d'office ; classe du carnet (et, depuis une fiche, évaluation rattachée).
    setDocumentCourant(null)
    setTitreModifie(false)
    setNomModifie(false)
    setNumeroModifie(false)
    if (/^[0-9a-f-]{36}$/i.test(cid)) {
      setClasseId(cid)
      setClasseNomGarde(classe || null)
    }
    if (preparation.date) setDate(preparation.date)
    setEvenementId(preparation.evenementId)
    setNomCarnet(preparation.nom)
    if (preparation.competences) setReglageCompetences({ cochees: preparation.competences, parts: null })
    const sections = m.chapitres.reduce((t, c) => t + c.sections.length, 0)
    setBandeauCarnet(
      `Matière vue${classe ? ` en ${classe}` : ''}${depuis ? ` depuis le ${depuis}` : ''} : ${sections} point${sections > 1 ? 's' : ''}, ` +
        (chapitresLimites.size > 0
          ? generateurs > 0
            ? `${generateurs} générateur${generateurs > 1 ? 's' : ''} choisi${generateurs > 1 ? 's' : ''} dans Mes classes (un exercice chacun ; les autres générateurs de ces points ne sont pas pris). Ajustez les nombres, ou composez selon la durée avec ces seuls générateurs.`
            : `aucun des ${choisis.size} générateur${choisis.size > 1 ? 's' : ''} choisis dans Mes classes n'est disponible avec ces réglages : choisissez les questions à la main.`
          : generateurs > 0
            ? `${generateurs} générateur${generateurs > 1 ? 's' : ''} pré-sélectionné${generateurs > 1 ? 's' : ''} (un exercice chacun). Ajustez les nombres et ajoutez d'autres questions si besoin.`
            : 'aucun générateur dans ces points : choisissez les questions à la main.'),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois par matière demandée (garde `matiereTraitee`).
  }, [matiereDemandee])

  function choisirEcole(id: string) {
    setEcoleId(id)
    const ecole = ecolesCartouche.find((e) => e.id === id) ?? null
    // Documents déjà générés : re-rendus avec la nouvelle école (mêmes exercices, mêmes graines).
    if (planCourant && connecte) void rendrePlan(planCourant, false, cartoucheDepuisCompte(compte.profil, ecole))
  }

  /** Liste « Enregistrements » : coffre du compte (connecté) ou stockage du navigateur. */
  const listeEnregistrements: PlanEnregistre[] = connecte
    ? (coffre ?? []).map((p) => ({ id: p.id, nom: p.titre, enregistreLe: p.modifie_le, plan: p.contenu }))
    : enregistrees
  const locauxAImporter = connecte && coffre ? plansLocauxAImporter(enregistrees, coffre) : []

  async function importerLocaux() {
    if (!connecte || !coffre) return
    try {
      const r = await importerPlansLocaux(compte.client, enregistrees, coffre)
      setCoffre(await listerPlans(compte.client))
      setMessage(`${r.importes} enregistrement${r.importes > 1 ? 's importés' : ' importé'} dans votre coffre.`)
    } catch (e) {
      setErreur(messageErreur(e))
    }
  }

  async function supprimerEnregistrement(id: string) {
    if (documentCourant?.id === id) setDocumentCourant(null)
    if (!connecte) {
      setEnregistrees(supprimerPlanEnregistre(id))
      return
    }
    try {
      await supprimerPlanCoffre(compte.client, id)
      setCoffre(await listerPlans(compte.client))
    } catch (e) {
      setErreur(messageErreur(e))
    }
  }

  /** Rattachement écrit dans le plan enregistré (professeur connecté) : classe, évaluation annoncée, et le rôle
   * « rattrapage » d'un document rouvert qui en était un. Rien → la clé est absente (plan comme avant). */
  function rattachementCourant(): RattachementDocument | null {
    if (!connecte) return null
    const r: RattachementDocument = {}
    if (classeId) {
      r.classeId = classeId
      if (classeNom) r.classeNom = classeNom
    }
    if (evenementId) r.evenementId = evenementId
    const ancien = documentCourant?.rattachement
    if (ancien?.role === 'rattrapage') {
      r.role = 'rattrapage'
      if (ancien.rattrapageDe) r.rattrapageDe = ancien.rattrapageDe
    }
    return Object.keys(r).length > 0 ? r : null
  }

  /** « Enregistrer » (09/12/2026) : sans fenêtre de saisie — le NOM est celui du haut du panneau (« Nom du fichier »,
   * distinct du titre imprimé depuis le 17/12/2026). Document déjà ouvert (coffre, navigateur) : il est MIS À JOUR et
   * GARDE son numéro ; sinon (ou `commeNouveau`) : nouveau document, numéro automatique (plus grand numéro de SES
   * documents + 1, lu au moment d'enregistrer). Connecté : chaque enregistrement garde une version (0021, 10 au plus) et
   * la copie figée des questions (0019). */
  function enregistrerPlanCourant(commeNouveau = false) {
    if (!planCourant) return
    const { rattachement: _ancien, numeroDocument: _numero, ...sansRattachement } = planCourant
    void _ancien
    void _numero
    const ratt = rattachementCourant()
    const cible = commeNouveau ? null : documentCourant
    const titreFige = titreEffectif
    /** Numéro et nom de ce qu'on enregistre, d'après la liste à jour des documents du professeur. */
    const numeroEtNom = (liste: { titre: string; contenu: { numeroDocument?: unknown } | null }[]) => {
      const numero = cible ? numeroDocument : numeroModifie && !commeNouveau ? lireNumero(numeroSaisi) : prochainNumero(liste)
      const saisi = nomModifie ? nomSaisi.trim() : ''
      const nom = !saisi ? composerNom(formatNom, partiesNom(numero)) : numero !== null && numero !== numeroDocument ? nomAvecNumero(saisi, numeroDocument, numero, formatNom) : saisi
      return { numero, nom: nom.slice(0, 200) }
    }
    const planAvec = (numero: number | null): PlanDocument => ({ ...sansRattachement, ...(ratt ? { rattachement: ratt } : {}), ...(numero ? { numeroDocument: numero } : {}) })
    const apres = (nom: string, numero: number | null) => {
      setNomSaisi(nom)
      setNomModifie(true)
      setNumeroSaisi(numero ? numeroTexte(numero) : '')
      setNumeroModifie(true)
      setTitre(titreFige)
      setTitreModifie(true)
    }
    if (connecte) {
      const client = compte.client
      // « Copie figée des questions » (02/12/2026) : le texte exact des documents du panneau (ceux qu'on
      // imprime, `documents` va toujours avec `planCourant`) est préparé AVANT l'enregistrement du plan,
      // puis gardé à côté (table 0019). Une panne ici n'empêche jamais d'enregistrer le plan.
      const docs = documents
      void (async () => {
        const { numero, nom } = numeroEtNom(cible ? [] : (coffre ?? (await listerPlans(client))))
        const plan = planAvec(numero)
        const figees = docs.length > 0 ? await figerDocumentsGeneres(docs).catch(() => null) : null
        const enregistre = cible?.lieu === 'coffre' ? await mettreAJourPlanCoffre(client, cible.id, nom, plan) : await enregistrerPlanCoffre(client, nom, plan)
        const version = await ajouterVersion(client, enregistre.id, nom, plan, cible?.lieu === 'coffre' ? 'enregistrement' : 'creation').catch(() => undefined)
        let suite: string
        if (!figees) suite = ' Les questions n’ont pas pu être figées : vous pourrez le faire depuis la fiche du document (« Figer les questions »).'
        else if (!figees.ok) suite = ' Documents trop volumineux pour en garder une copie : les réglages et les exercices (mêmes graines) suffisent à les retrouver.'
        else {
          const fige = await enregistrerFigees(client, enregistre.id, figees.figees).catch(() => undefined)
          suite =
            fige === null
              ? ` ${MESSAGE_0019}`
              : fige === undefined
                ? ' Les questions n’ont pas pu être figées : vous pourrez le faire depuis la fiche du document (« Figer les questions »).'
                : ' Questions comprises : vous pouvez les voir et les imprimer depuis Mes documents.'
        }
        if (version === null) suite += ` ${MESSAGE_0021}`
        setCoffre(await listerPlans(client))
        setDocumentCourant({ id: enregistre.id, lieu: 'coffre', titre: enregistre.titre, modifie: enregistre.modifie_le, rattachement: ratt })
        apres(enregistre.titre, numero)
        setMessage(`« ${nom} » ${cible?.lieu === 'coffre' ? 'mis à jour' : 'enregistré'} dans vos documents${version ? ` (version ${version.numero})` : ''}.${suite}`)
      })().catch((e) => setErreur(messageErreur(e)))
      return
    }
    try {
      const { numero, nom } = numeroEtNom(cible ? [] : enregistrees.map((e) => ({ titre: e.nom, contenu: e.plan })))
      const liste = enregistrerPlan(nom, planAvec(numero), cible?.lieu === 'navigateur' ? cible.id : undefined)
      setEnregistrees(liste)
      const entree = liste[0]
      setDocumentCourant({ id: entree.id, lieu: 'navigateur', titre: nom, modifie: entree.enregistreLe, rattachement: null })
      apres(nom, numero)
      setMessage(`« ${nom} » ${cible?.lieu === 'navigateur' ? 'mis à jour' : 'enregistré'} dans ce navigateur.`)
    } catch (e) {
      setErreur((e as Error).message)
    }
  }

  /** Remet la sélection à zéro (« Tout effacer ») — ni la mise en page, ni le cartouche, ni le document ouvert. */
  function effacerSelection(): LigneSelection[] {
    const avant = lignes
    setLignes(lignesInitiales(chapitres))
    setComposition(null)
    setMessageAjustement(null)
    setTotalVoulu('')
    setTotauxCompetence({ 1: '', 2: '', 3: '' })
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
    return avant
  }

  /** Confirmation de « Tout effacer » / « Nouveau document » ; un « Annuler » rend l'état d'avant. */
  function confirmerRemiseAZero(quoi: 'selection' | 'nouveau') {
    const avant = {
      lignes: effacerSelection(),
      titre,
      titreModifie,
      nomSaisi,
      nomModifie,
      numeroSaisi,
      numeroModifie,
      classeId,
      classeNomGarde,
      evenementId,
      nomCarnet,
      documentCourant,
      date,
      planCourant,
      documents,
      genere: genereLocalementCompte,
    }
    if (quoi === 'nouveau') {
      setDocumentCourant(null)
      setTitre('')
      setTitreModifie(false)
      setNomSaisi('')
      setNomModifie(false)
      setNumeroSaisi('')
      setNumeroModifie(false)
      setClasseId(null)
      setClasseNomGarde(null)
      setEvenementId(null)
      setNomCarnet(null)
      setDate(aujourdhui())
      setPlanCourant(null)
      setDocuments([])
      setMessage(null)
      setAvisPlan(null)
    }
    setConfirmerRemise(null)
    setAnnulable({
      ou: quoi === 'nouveau' ? 'document' : 'panier',
      texte: quoi === 'nouveau' ? 'Nouveau document : sélection, titre, nom du fichier, classe et date remis à zéro (mise en page et école gardées).' : 'Sélection effacée : la mise en page, l’école et le nom du document sont gardés.',
      restaurer: () => {
        setLignes(avant.lignes)
        if (quoi === 'nouveau') {
          setTitre(avant.titre)
          setTitreModifie(avant.titreModifie)
          setNomSaisi(avant.nomSaisi)
          setNomModifie(avant.nomModifie)
          setNumeroSaisi(avant.numeroSaisi)
          setNumeroModifie(avant.numeroModifie)
          setClasseId(avant.classeId)
          setClasseNomGarde(avant.classeNomGarde)
          setEvenementId(avant.evenementId)
          setNomCarnet(avant.nomCarnet)
          setDocumentCourant(avant.documentCourant)
          setDate(avant.date)
          setPlanCourant(avant.planCourant)
          setDocuments(avant.documents)
          setGenereLocalementCompte(avant.genere)
        }
        setAnnulable(null)
      },
    })
  }

  /** Ouvre un document récent (coffre ou navigateur) dans le panneau. */
  function ouvrirRecent(r: { id: string; lieu: 'coffre' | 'navigateur'; titre: string; modifie: string; plan: PlanDocument }) {
    setMessage(null)
    setErreur(null)
    chargerPlan(r.plan, { id: r.id, lieu: r.lieu, titre: r.titre, modifie: r.modifie })
    setMessage(`« ${r.titre} » rouvert : « Enregistrer » le mettra à jour.`)
  }

  function exporterPlanJson() {
    if (!planCourant) return
    declencherTelechargement(new Blob([JSON.stringify(planCourant, null, 1)], { type: 'application/json' }), nomFichierDocument(nomEffectif, 'configuration', 'json', formatNom.separateur))
  }

  async function importerPlanJson(fichier: File) {
    const plan = lirePlanDepuisJson(await fichier.text())
    if (!plan) {
      setErreur('Fichier non reconnu : choisissez un fichier « configuration.json » exporté depuis ce panneau.')
      return
    }
    chargerPlan(plan)
  }

  /** En-tête, lignes (points effectifs) et items de la sélection — commun à « Générer » et à
   * « Aperçu » ; `null` si aucune question n'est choisie. */
  function preparerGeneration(): { levelSlug: string; entete: EnTeteEvaluation; lignesPoints: LigneSelection[]; chapitresPayload: ChapitreAvecSections[]; items: ReturnType<typeof construireItemsPayload> } | null {
    if (chapitres.length === 0 || !levelSlug) return null
    // Nom du haut du panneau (proposé d'office : sans classe, exactement le titre d'avant).
    const titreFinal = titreEffectif
    const niveauLabel = niveauEntry?.label ?? niveau
    // Points EFFECTIFS écrits dans les lignes (automatiques, verrouillés ou ajustés) ; feuille
    // d'exercices : sans points, lignes telles quelles (sans l'état propre au panneau).
    const lignesBrutes = estExercice ? lignes.map(({ modePoints: _m, ...l }) => (void _m, l)) : lignes.map(materialiser)
    // Document multi-chapitres : chapitres dans l'ordre du professeur (`chapitres`, « Mon ordre des
    // chapitres »), quel que soit l'ordre où ils ont été cochés ; tri stable à l'intérieur d'un chapitre.
    const rangChapitre = (slug: string) => {
      const i = chapitres.findIndex((c) => c.slug === slug)
      return i < 0 ? chapitres.length : i
    }
    const lignesPoints = lignesBrutes.map((l, i) => ({ l, i })).sort((a, b) => rangChapitre(a.l.chapitreSlug) - rangChapitre(b.l.chapitreSlug) || a.i - b.i).map((x) => x.l)
    const entete: EnTeteEvaluation = {
      numero: estExercice ? undefined : numero,
      date,
      titre: titreFinal,
      niveauLabel,
      niveauNumero: NIVEAU_NUMERO[niveau],
      heuresSemaine,
      calculatrice: estExercice ? undefined : calculatrice,
      nombreSeries: nombreSeriesEffectif,
      afficherTitresSection,
      mode,
      versionAmenagee,
      afficherDuree: estExercice ? false : afficherDuree,
      joindreFormulaire,
      deuxColonnes,
      // Stocké SANS numéro (le rendu le recalcule : `evaluationLocal.ts::surtitreDuPlan`).
      surtitre: chapitres.length === 1 ? surtitreChapitre(niveauLabel, chapitres[0], null) : niveauLabel,
      // Comptes : école choisie + nom du profil (absent sans session : cartouche historique).
      ...(cartouche ? { cartouche } : {}),
      titreChapitre: chapitres.length === 1 ? chapitres[0].title : undefined,
      urlChapitre: chapitres.length === 1 ? `${ADRESSE_SITE}/${levelSlug}/${chapitres[0].slug}` : undefined,
      // Examen seulement (une évaluation garde exactement son en-tête d'avant) : textes tels que
      // saisis, lus à l'impression ; totaux fixés = ceux qui sont lisibles et possibles.
      ...(estExamen
        ? {
            typeDocument: 'examen' as const,
            numero: undefined,
            organisationExamen,
            totalExamen: (modeTotalExamen === 'fixe'
              ? { mode: 'fixe', parPartie: Object.fromEntries(partiesPanneau.filter((p) => p.valeurFixee !== null).map((p) => [p.cle, p.valeurFixee!])) }
              : { mode: 'libre' }) satisfies TotalExamen,
            heureDepart: heureDepart.trim() || undefined,
            dureeExamen: dureeExamen.trim() || undefined,
            session: session.trim() || undefined,
            consignesSupplementaires: consignesSupplementaires.trim() ? consignesSupplementaires : undefined,
          }
        : // Évaluation : consignes supplémentaires seulement si saisies (sinon en-tête identique à avant).
          !estExercice && consignesSupplementaires.trim()
          ? { consignesSupplementaires }
          : {}),
    }
    const chapitresPayload: ChapitreAvecSections[] = chapitres.map((c) => ({ chapitreSlug: c.slug, chapterNumber: c.chapterNumber, title: c.title, sections: c.sections, formulaire: c.formulaire }))
    const items = construireItemsPayload(entete, lignesPoints, chapitresPayload)
    if (items.length === 0) return null
    return { levelSlug, entete, lignesPoints, chapitresPayload, items }
  }

  async function genererEvaluation() {
    if (chapitres.length === 0 || !levelSlug) return
    const prep = preparerGeneration()
    if (!prep) {
      setErreur('Cochez au moins une question (nombre > 0) avant de générer.')
      setUrlGeneree(null)
      setGenereLocalementCompte(null)
      return
    }
    const { entete, lignesPoints, chapitresPayload, items } = prep
    setPanneauMobile(false)

    // Génération 100 % locale (voir `evaluationLocal.ts` pour la portée exacte) : plan figé
    // (graines) puis documents. Une banque vrai/faux manquante fait échouer le plan → repli URL.
    if (peutGenererLocalement(levelSlug, items)) {
      setGenereLocalementCompte(null)
      let plan: PlanDocument | null = null
      try {
        plan = await construirePlan(levelSlug, entete, items, lignesPoints, chapitres.map((c) => c.slug))
      } catch (e) {
        console.warn('Génération locale impossible, repli sur plateforme-maths :', e)
      }
      if (plan) {
        await rendrePlan(plan, true)
        requestAnimationFrame(() => blocDocuments.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        return
      }
    }

    const url = buildEvaluationUrl(levelSlug, entete, lignesPoints, chapitresPayload)
    if (!url) {
      setErreur('Cochez au moins une question (nombre > 0) avant de générer.')
      setUrlGeneree(null)
      setGenereLocalementCompte(null)
      return
    }
    if (url.length > LONGUEUR_URL_MAX) {
      setErreur(
        'Trop de contenu sélectionné pour un seul lien (surtout les questions ouvertes, qui transmettent leur texte complet) — réduisez le nombre de questions ouvertes, ou générez-les en plusieurs feuilles séparées.',
      )
      setUrlGeneree(null)
      setGenereLocalementCompte(null)
      return
    }
    setErreur(null)
    setGenereLocalementCompte(null)
    setUrlGeneree(url)
    window.open(url, '_blank', 'noopener')
  }

  /** « Consignes supplémentaires » (une par ligne, textes tels que saisis — tirets typographiques
   * gardés, `$…$` en KaTeX) : examen ET évaluation, jamais en feuille d'exercices. */
  const champConsignesSupplementaires = (exemple: string) => (
    <div className="admin-eval-tf">
      <label htmlFor="eval-consignes">Consignes supplémentaires (une par ligne)</label>
      <textarea
        id="eval-consignes"
        rows={3}
        value={consignesSupplementaires}
        placeholder={`${exemple}\nFormules en $…$ : $\\sqrt{2}$`}
        onChange={(e) => setConsignesSupplementaires(e.target.value)}
      />
    </div>
  )

  /* --------------------------------------------------------------------------------------------
   * Page de conception (proposition A validée le 21/11/2026) : catalogue à gauche (façons de
   * composer, recherche, filtre par processus, sections en accordéon), « Ma feuille » / « Mon
   * évaluation » / « Mon examen » à droite, collant (sticky) ; sur téléphone, barre fixée en bas qui
   * ouvre ce panneau. Toutes les fonctions d'avant restent (variantes, paramètres, cas particulier,
   * copies, Choisir, points et verrous, Ajuster au total, examen, options, coffre, historique…).
   * ------------------------------------------------------------------------------------------ */

  const nomPanier = estExercice ? 'Ma feuille' : estExamen ? 'Mon examen' : 'Mon évaluation'

  /** Questions disponibles d'une ligne qui n'est pas un exercice (0 = ligne vide, masquée). */
  function disponiblesLigne(l: LigneSelection): number {
    const cle = cleSection(l.chapitreSlug, l.sectionId)
    if (l.type === 'formule') return apercusFormule.get(cle)?.length ?? 0
    if (l.type === 'demonstration') return apercusDemonstration.get(cle)?.length ?? 0
    if (l.type === 'comprehension') return apercusComprehension.get(cle) ?? 0
    if (l.type === 'vraiFaux') return MAX_VRAI_FAUX
    return MAX_EXERCICE
  }
  const ligneUtilisable = (l: LigneSelection) => l.type === 'exercice' || disponiblesLigne(l) > 0

  /** Nom d'une ligne dans le catalogue et dans la liste du panneau. */
  function nomLigne(l: LigneSelection, section: ChapterContent['sections'][number] | undefined): string {
    if (l.type === 'exercice') return section ? libelleGenerateurPanneau(section, l.cle ?? '') : (l.cle ?? '')
    if (l.type === 'vraiFaux') {
      const theme = themesPourSection(l.chapitreSlug, l.sectionId).find((t) => t.quizTheme === l.cle)
      return `${LABEL_TYPE.vraiFaux}${theme?.label ? ` — ${theme.label}` : ''}`
    }
    return LABEL_TYPE[l.type]
  }
  const sectionDe = (l: LigneSelection) => chapitres.find((c) => c.slug === l.chapitreSlug)?.sections.find((s) => s.id === l.sectionId)

  /** Recherche sans accents ni majuscules (« chasles » trouve « Relation de Chasles »). */
  const normaliser = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const termes = normaliser(recherche).split(/\s+/).filter(Boolean)
  const correspond = (texte: string) => termes.every((t) => normaliser(texte).includes(t))
  function texteLigne(l: LigneSelection): string {
    const section = sectionDe(l)
    const variantes = l.type === 'exercice' ? catalogueVariantesExercice(l.cle as IdGenerateurPilote, estExercice ? 'exercice' : 'evaluation', []).map((v) => v.label).join(' ') : ''
    return `${nomLigne(l, section)} ${variantes} ${l.cle ?? ''}`
  }

  /* Liste dans l'ordre d'impression (numérotation des documents, regroupements compris). */
  const cacheInstances = useRef(new Map<string, unknown>())
  const actives: LigneActive[] = lignes.flatMap((ligne, index) => {
    if (nombreLigne(ligne) === 0) return []
    // « Différent pour chaque série » : la liste montre la série A.
    const l = vueSerieA(ligne)
    const m = materialiser(l)
    if (l.type === 'exercice') {
      const variantes = Object.entries(l.parVariante ?? {})
        .filter(([cle, n]) => n > 0 && !varianteExclue(l.cle ?? '', cle))
        .map(([cle, nombre]) => ({ cle, nombre, points: m.pointsParVariante?.[cle] ?? m.points }))
      return [{ ligne, index, variantes, nombre: nombreLigne(ligne), points: m.points }]
    }
    if (l.choix?.length) return l.choix.map((id) => ({ ligne, index, nombre: 1, points: m.pointsParChoix?.[id] ?? m.points }))
    return [{ ligne, index, nombre: l.nombre, points: m.points }]
  })
  const signatureActives = JSON.stringify([actives.map((a) => [a.index, a.ligne.processus, a.variantes, a.nombre, a.points]), estExamen ? organisationExamen : '', chapitresSlugs])
  const entrees: EntreeImpression[] = useMemo(
    () => ordreImpression(actives, cacheInstances.current, estExamen ? { organisation: organisationExamen, chapitres: chapitresDuPanneau } : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `signatureActives` résume la sélection active (clés primitives stables).
    [signatureActives],
  )
  const nombreImprime = entrees.length > 0 ? entrees[entrees.length - 1].dernier : 0
  const lettre = (i: number) => String.fromCharCode(96 + Math.min(26, Math.max(1, i)))

  function titreEntree(e: EntreeImpression): { titre: string; detail: string | null } {
    const l = lignes[e.retraits[0].index]
    const section = sectionDe(l)
    const detail = e.lettres > 1 ? `a)–${lettre(e.lettres)})` : e.lettres === 1 ? 'a)' : e.repetitions > 1 ? `×${e.repetitions}` : null
    if (e.nature === 'vraiFaux') return { titre: 'Vrai ou faux', detail }
    if (e.nature === 'ouverte') return { titre: `${LABEL_TYPE[l.type].replace('Questions ouvertes — ', 'Question de ')}${section && numeroPointProf(l.chapitreSlug, section) > 0 ? ` (point ${numeroPointProf(l.chapitreSlug, section)})` : ''}`, detail }
    const nom = (section ? libelleGenerateurPanneau(section, l.cle ?? '') : (l.cle ?? '')).replace(/\s*\((?:\d+)?gen\d+\)$/, '')
    const catalogue = catalogueVariantesExercice(l.cle as IdGenerateurPilote, estExercice ? 'exercice' : 'evaluation', (e.retraits[0].cles ?? []).map(varianteDeCle))
    const variantes = [...new Set((e.retraits[0].cles ?? []).map((c) => catalogue.find((v) => v.id === varianteDeCle(c))?.label).filter((x): x is string => !!x && x !== 'Tirage aléatoire'))]
    const texteVariantes = variantes.join(', ')
    return { titre: variantes.length === 0 ? nom : texteVariantes.length <= 48 ? `${nom} — ${texteVariantes}` : `${nom} — ${variantes.length} variantes`, detail }
  }

  /** × d'une entrée : ses exercices (variantes) ou ses questions sont remis à zéro. */
  function retirerEntree(e: EntreeImpression) {
    setLignes((prev) =>
      prev.map((l, i) => {
        const r = e.retraits.find((x) => x.index === i)
        if (!r) return l
        if (l.type === 'exercice') {
          // « Différent pour chaque série » : la question de la liste (série A) représente toutes les
          // variantes réparties — elles sont toutes retirées.
          const cles = differentParSerieActif(l, nombreSeriesEffectif) ? Object.keys(l.parVariante ?? {}) : (r.cles ?? Object.keys(l.parVariante ?? {}))
          const parVariante = { ...l.parVariante, ...Object.fromEntries(cles.map((c) => [c, 0])) }
          return { ...l, parVariante, nombre: sommeParVariante(parVariante) }
        }
        return { ...l, nombre: 0, choix: undefined }
      }),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  /** Plage de niveaux des exercices choisis (estimations déjà en cache : celles de la durée). */
  const plageNiveaux = (() => {
    let min = Infinity
    let max = -Infinity
    for (const l of lignes) {
      if (l.type !== 'exercice' || nombreLigne(l) === 0) continue
      const adaptateur = EVALUATION_ADAPTER_REGISTRY[l.cle ?? ''] as Adaptateur | undefined
      if (!adaptateur) continue
      for (const [cle, n] of Object.entries(vueSerieA(l).parVariante ?? {})) {
        if (n <= 0 || varianteExclue(l.cle ?? '', cle)) continue
        const options = optionsEstimation(l, cle)
        const e = estimationEnCache(adaptateur, varianteEstimation(adaptateur, cle), options?.filtre ? options.cleFiltre : undefined)
        if (e?.niveauMin !== undefined && e.niveauMax !== undefined) {
          min = Math.min(min, e.niveauMin)
          max = Math.max(max, e.niveauMax)
        }
      }
    }
    return min === Infinity ? null : { min, max }
  })()
  const textePlage = plageNiveaux ? (plageNiveaux.min === plageNiveaux.max ? `${plageNiveaux.min}` : `${plageNiveaux.min}–${plageNiveaux.max}`) : null
  const questionsParProcessus = ([1, 2, 3] as const).map((p) => entrees.filter((e) => e.processus === p).reduce((t, e) => t + e.dernier - e.premier + 1, 0))
  /** Durée de référence de la jauge : la période (50 min) pour une évaluation, la durée saisie pour
   * un examen (si elle est lisible). */
  const dureeReference = estExamen ? (lectureDuree.etat === 'ok' ? lectureDuree.valeur : null) : estExercice ? null : 50

  /* Façons de composer : elles REMPLISSENT la sélection (rien n'est tiré ici). */
  const dureeCibleComposer = estExamen ? (lectureDuree.etat === 'ok' ? lectureDuree.valeur : Math.min(150, 50 * Math.max(1, chapitres.length))) : 50
  function contexteComposer(facon?: FaconComposer): ContexteComposition {
    return {
      // Générateurs choisis dans le carnet : « Préparer l'évaluation » ne pioche que dans eux.
      ...(facon === 'evaluation' && generateursCarnet ? { generateursPermis: generateursCarnet } : {}),
      lignes: lignesInitiales(chapitres),
      mode: estExercice ? 'exercice' : 'evaluation',
      calculatriceInterdite: calculatrice === 'interdite',
      disponibles: disponiblesLigne,
      dureeVariante: (l, varianteId) => {
        const adaptateur = EVALUATION_ADAPTER_REGISTRY[l.cle ?? ''] as Adaptateur | undefined
        return adaptateur ? dureeEstimeeVariante(adaptateur, varianteEstimation(adaptateur, varianteId), optionsEstimation(l, varianteId)) : undefined
      },
      dureeCible: dureeCibleComposer,
      // Examen : répartition d'examen du professeur ; évaluation / feuille : compétences cochées, parts
      // égales (ou ajustées pour ce document), jamais une compétence non cochée.
      repartition: estExamen ? fractionsRepartition(repartition) : fractionsCompetences(reglageCompetences),
      cession: estExamen ? 'examen' : 'cochees',
      sections: notionsCochees,
    }
  }
  function appliquerFacon(facon: FaconComposer) {
    const avant = lignes
    const res = composer(facon, contexteComposer(facon))
    const limite = facon === 'evaluation' && generateursCarnet !== null
    if (res.questions === 0) {
      setComposition({
        texte: limite
          ? `Rien à proposer avec les ${generateursCarnet.size} générateur${generateursCarnet.size > 1 ? 's' : ''} choisis dans le carnet pour ${estExamen ? 'votre répartition d’examen' : texteCompetences(reglageCompetences.cochees)} (compétences, calculatrice) : cochez d’autres compétences, ou « Tout le catalogue » dans le bandeau.`
          : facon === 'evaluation' && !estExamen
            ? `Rien à proposer pour ${texteCompetences(reglageCompetences.cochees)} avec ces réglages (chapitres, calculatrice).`
            : 'Rien à proposer avec ces réglages (notions cochées, calculatrice).',
        avant,
      })
      return
    }
    setLignes(res.lignes)
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
    setSectionsOuvertes(new Set())
    // Compté comme à l'impression : les affirmations vrai/faux forment UNE question.
    const nombre = res.lignes.reduce((t, l) => t + (l.type === 'exercice' ? sommeParVariante(l.parVariante ?? {}) : l.type === 'vraiFaux' ? 0 : l.nombre), 0) + (res.lignes.some((l) => l.type === 'vraiFaux' && l.nombre > 0) ? 1 : 0)
    setComposition({
      texte: `${nombre} question${nombre > 1 ? 's' : ''} proposée${nombre > 1 ? 's' : ''} sur ${res.notions} notion${res.notions > 1 ? 's' : ''} : la sélection est à droite, modifiable comme vous voulez.${
        res.cedees.length > 0
          ? ` ${texteCompetences(res.cedees)} : aucun exercice ${limite ? 'parmi les générateurs choisis dans le carnet' : 'dans ces chapitres'} — ${res.cedees.length > 1 ? 'leur' : 'son'} temps va à ${texteCompetences(reglageCompetences.cochees.filter((p) => !res.cedees.includes(p)))}.`
          : ''
      }${limite ? ` Seulement les ${generateursCarnet.size} générateur${generateursCarnet.size > 1 ? 's' : ''} choisis dans le carnet.` : ''}${
        limite && res.duree && res.duree.remplie < 0.85 * res.duree.cible
          ? ` Ces générateurs ne remplissent que ≈\u00a0${Math.round(res.duree.remplie)}\u00a0min sur les ${res.duree.cible}\u00a0min visées : ajoutez des questions à la main, ou « Tout le catalogue » dans le bandeau.`
          : ''
      }`,
      avant,
    })
  }

  /* Aperçu : le vrai document, sans rien enregistrer dans l'historique. */
  const [apercu, setApercu] = useState<{ plan: PlanDocument | null; docs: DocumentGenere[]; enCours: boolean; erreur: string | null } | null>(null)
  async function lancerApercu() {
    const prep = preparerGeneration()
    if (!prep) {
      setErreur('Cochez au moins une question (nombre > 0) avant l’aperçu.')
      return
    }
    if (!peutGenererLocalement(prep.levelSlug, prep.items)) {
      setErreur('Aperçu indisponible pour cette sélection (génération par lien vers plateforme-maths) : utilisez « Générer ».')
      return
    }
    setErreur(null)
    setPanneauMobile(false)
    setApercu({ plan: null, docs: [], enCours: true, erreur: null })
    try {
      const plan = avecCartouche(await construirePlan(prep.levelSlug, prep.entete, prep.items, prep.lignesPoints, chapitres.map((c) => c.slug)))
      const docs = await genererDocumentsDepuisPlan(plan)
      setApercu({ plan, docs, enCours: false, erreur: null })
    } catch (e) {
      console.error(e)
      setApercu({ plan: null, docs: [], enCours: false, erreur: 'Aperçu impossible — réessayez.' })
    }
  }
  const fermerApercu = useCallback(() => setApercu(null), [])
  function garderApercu() {
    if (!apercu?.plan) return
    setErreur(null)
    setMessage(null)
    setUrlGeneree(null)
    adopterDocuments(apercu.plan, apercu.docs, true)
    setApercu(null)
    requestAnimationFrame(() => blocDocuments.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  /** Résumé des options du document (une ligne, « Modifier » ouvre le détail). */
  const resumeOptions: string[] = [
    ...(estExercice ? ['corrigé en fin de feuille'] : [`copie, corrigé, grille`]),
    ...(versionAmenagee ? ['version aménagée'] : []),
    ...(deuxColonnes ? ['deux colonnes'] : []),
    ...(joindreFormulaire ? ['formulaire en annexe'] : []),
    ...(afficherTitresSection ? ['titres des points du cours'] : []),
    ...(!estExercice && afficherDuree ? ['durée affichée'] : []),
  ]
  const lignesConsignes = consignesSupplementaires.split('\n').filter((t) => t.trim()).length
  const libelleGenerer = genereEnCours
    ? 'Génération en cours…'
    : estExercice
      ? 'Générer la feuille d’exercices'
      : nombreSeries > 1
        ? `Générer les ${nombreSeries} séries`
        : estExamen
          ? "Générer l'examen"
          : "Générer l'évaluation"

  const pastille = (p: Processus, petite = false) => (
    <span className={`conc-pc conc-pc-${p}${petite ? ' conc-pc-petite' : ''}`} title={LABEL_PROCESSUS[p]} aria-hidden="true">
      {p}
    </span>
  )

  /** Case « Différent pour chaque série » (décision du professeur, 02/12/2026) : cochée → les
   * variantes (ou questions choisies) de la ligne sont RÉPARTIES entre les séries ; d'un choix, le
   * compteur devient « par série » (au départ : autant que possible sans reprise). Décochée : la ligne
   * revient au comportement d'avant (choix : toutes les questions cochées dans chaque série). */
  function basculerDifferent(cible: LigneSelection, coche: boolean) {
    setLignes((prev) =>
      prev.map((l) => {
        if (!memeIdentite(l, cible)) return l
        const { differentParSerie: _ancien, ...reste } = l
        void _ancien
        const choix = (l.type === 'formule' || l.type === 'demonstration') && l.choix?.length ? l.choix : null
        if (coche) return { ...reste, differentParSerie: true, ...(choix ? { nombre: Math.max(1, Math.floor(choix.length / Math.max(2, nombreSeriesEffectif))) } : {}) }
        return { ...reste, ...(choix ? { nombre: choix.length } : {}) }
      }),
    )
    setUrlGeneree(null)
    setGenereLocalementCompte(null)
  }

  const listeFr = (mots: string[]) => (mots.length <= 1 ? (mots[0] ?? '') : `${mots.slice(0, -1).join(', ')} et ${mots[mots.length - 1]}`)

  /** Phrase des reprises d'une répartition (« la série C reprend la variante de A »). */
  function texteReprises(r: RepartitionSeries, nomDe: (cle: string) => string, genre: 'variante' | 'question'): string {
    return reprisesRepartition(r)
      .map(({ serie, elements }) => {
        const depuis = [...new Set(elements.map((e) => e.depuis))]
        const toute = elements.length === r.series[serie].length && depuis.length === 1 && r.series[depuis[0]].length === elements.length
        if (toute) return `la série ${LETTRE_SERIE(serie)} reprend ${elements.length > 1 ? `les ${genre}s` : `la ${genre}`} de ${LETTRE_SERIE(depuis[0])}`
        return `la série ${LETTRE_SERIE(serie)} reprend ${listeFr(elements.map((e) => `« ${nomDe(e.element)} » (série ${LETTRE_SERIE(e.depuis)})`))}`
      })
      .join(', ')
  }

  /** Case et répartition affichée sous une ligne (« Série A : … · Série B : … »), seulement à partir
   * de 2 séries. */
  function caseDifferent(ligne: LigneSelection, contenu: ReactNode) {
    if (estExercice || nombreSeriesEffectif < 2) return null
    return (
      <div className="conc-different">
        <label className="admin-eval-checkbox-field">
          <input type="checkbox" checked={!!ligne.differentParSerie} onChange={(e) => basculerDifferent(ligne, e.target.checked)} />
          Différent pour chaque série
        </label>
        {ligne.differentParSerie && contenu}
      </div>
    )
  }

  /** Répartition des variantes d'un générateur entre les séries, avec ses avertissements discrets. */
  function resumeDifferentExercice(ligne: LigneSelection, nomDe: (cle: string) => string, adaptateur: Adaptateur | undefined) {
    const exclue = (cle: string) => varianteExclue(ligne.cle ?? '', cle)
    const r = repartitionExercice(ligne, nombreSeriesEffectif, exclue)
    if (!r) {
      return <p className="conc-repartition-note">Une seule variante cochée : toutes les séries la reprennent, avec d’autres nombres. Cochez d’autres variantes pour les répartir entre les séries.</p>
    }
    const notes: string[] = []
    const reprises = texteReprises(r, nomDe, 'variante')
    if (reprises) notes.push(`${r.elements.length} variantes pour ${nombreSeriesEffectif} séries${r.parSerie > 1 ? ` (${r.parSerie} par série)` : ''} : ${reprises}.`)
    const reference = r.series[0]
    const ecarts: string[] = []
    r.series.forEach((cles, s) => {
      if (s === 0) return
      cles.forEach((cle, j) => {
        const ref = reference[j]
        const n = ligne.parVariante?.[cle] ?? 0
        const nRef = ligne.parVariante?.[ref] ?? 0
        const p = pointsUnite(ligne, cle, false)
        const pRef = pointsUnite(ligne, ref, false)
        if ((n !== nRef || p !== pRef) && !ecarts.some((e) => e.startsWith(`« ${nomDe(cle)} »`)))
          ecarts.push(`« ${nomDe(cle)} » : ${nRef} × ${nombreFrPanneau(pRef)} pt${pRef > 1 ? 's' : ''} (au lieu de ${n} × ${nombreFrPanneau(p)})`)
      })
    })
    if (ecarts.length > 0) notes.push(`Même nombre d’exercices et mêmes points dans chaque série, ceux de la série A — ${ecarts.join(' ; ')}.`)
    if (adaptateur) {
      const durees = r.series.map((cles) =>
        cles.reduce<number | undefined>((t, cle, j) => {
          const d = dureeEstimeeVariante(adaptateur, varianteEstimation(adaptateur, cle), optionsEstimation(ligne, cle))
          return t === undefined || d === undefined ? undefined : t + d * (ligne.parVariante?.[reference[j]] ?? 0)
        }, 0),
      )
      if (durees.every((d): d is number => d !== undefined) && Math.max(...durees) - Math.min(...durees) >= 2)
        notes.push(`Durées estimées différentes : ${durees.map((d, s) => `${LETTRE_SERIE(s)} ≈ ${Math.max(1, Math.round(d))} min`).join(' · ')}.`)
    }
    return (
      <>
        <ul className="conc-repartition" aria-label="Répartition entre les séries">
          {r.series.map((cles, s) => (
            <li key={s}>
              <b>Série {LETTRE_SERIE(s)}</b> : {cles.map(nomDe).join(', ')}
            </li>
          ))}
        </ul>
        {notes.map((n) => (
          <p className="conc-repartition-note" key={n}>
            {n}
          </p>
        ))}
      </>
    )
  }

  /** Répartition des questions « Connaître » (choix ou tirage au hasard) entre les séries. */
  function resumeDifferentQuestions(ligne: LigneSelection, banqueChoix: QuestionOuverte[] | null, disponibles: number) {
    const r = banqueChoix ? repartitionChoix(ligne, nombreSeriesEffectif, (id) => banqueChoix.some((q) => q.id === id)) : null
    const n = Math.max(1, ligne.nombre)
    if (!r) {
      const texte =
        disponibles >= nombreSeriesEffectif * n
          ? `Tirage au hasard, différent pour chaque série : aucune question commune (${n} par série, ${disponibles} disponibles).`
          : disponibles <= n
            ? `Seulement ${disponibles} question${disponibles > 1 ? 's' : ''} disponible${disponibles > 1 ? 's' : ''} : toutes les séries reçoivent les mêmes.`
            : `${disponibles} questions disponibles pour ${nombreSeriesEffectif} séries × ${n} : le moins de reprises possible, certaines questions reviendront dans deux séries.`
      return <p className="conc-repartition-note">{texte}</p>
    }
    const question = (id: string) => banqueChoix?.find((q) => q.id === id)
    const nomDe = (id: string) => (question(id)?.titre ?? id).replace(/\$/g, '')
    const notes: string[] = []
    const reprises = texteReprises(r, nomDe, 'question')
    if (reprises)
      notes.push(
        `${r.elements.length} question${r.elements.length > 1 ? 's' : ''} cochée${r.elements.length > 1 ? 's' : ''} pour ${nombreSeriesEffectif} séries × ${r.parSerie} : cochez-en ${nombreSeriesEffectif * r.parSerie} pour que chaque série ait les siennes ; ici, ${reprises}.`,
      )
    const ecarts: string[] = []
    r.series.forEach((ids, s) => {
      if (s === 0) return
      ids.forEach((id, j) => {
        const p = pointsUnite(ligne, `choix:${id}`, false)
        const pRef = pointsUnite(ligne, `choix:${r.series[0][j]}`, false)
        if (p !== pRef && !ecarts.some((e) => e.startsWith(`« ${nomDe(id)} »`))) ecarts.push(`« ${nomDe(id)} » : ${nombreFrPanneau(pRef)} pt${pRef > 1 ? 's' : ''} (au lieu de ${nombreFrPanneau(p)})`)
      })
    })
    if (ecarts.length > 0) notes.push(`Mêmes points dans chaque série, ceux de la série A — ${ecarts.join(' ; ')}.`)
    return (
      <>
        <ul className="conc-repartition" aria-label="Répartition entre les séries">
          {r.series.map((ids, s) => (
            <li key={s}>
              <b>Série {LETTRE_SERIE(s)}</b> :{' '}
              {ids.map((id, k) => (
                <Fragment key={id}>
                  {k > 0 && ' · '}
                  <RichText text={question(id)?.titre ?? id} />
                </Fragment>
              ))}
            </li>
          ))}
        </ul>
        {notes.map((t) => (
          <p className="conc-repartition-note" key={t}>
            {t}
          </p>
        ))}
      </>
    )
  }

  /** Infobulle de la case « Inclure un cas particulier » : pourquoi elle existe (dit une fois, discrètement). */
  const AIDE_CAS_PARTICULIER = 'Par défaut, les cas trop simples (paramètre nul ou égal à 1, données directes, réponse lisible sans calcul) ne sont pas tirés — ni ici, ni dans le générateur en ligne. Cochez pour en mettre un en dernière question de cette variante.'

  /** Rangée d'un générateur : variantes en puces (repère niveau/durée dans chaque puce), puis une
   * rangée par variante choisie (nombre, points, réglages, copies). */
  function renduGenerateur(ligne: LigneSelection, chapitreCourant: ChapterContent, section: ChapterContent['sections'][number]) {
    const catalogue = catalogueVariantesExercice(
      ligne.cle as IdGenerateurPilote,
      estExercice ? 'exercice' : 'evaluation',
      Object.entries(ligne.parVariante ?? {}).filter(([, n]) => n > 0).map(([c]) => varianteDeCle(c)),
    )
    const nom = libelleGenerateurPanneau(section, ligne.cle ?? '')
    // Tirage équilibré : seulement des exercices complets, sauf si le professeur coche « inclure un
    // cas particulier » (évaluation ET feuille d'exercices depuis le 10/12/2026, générateur doté d'un
    // profil) ; mêmes cases « Paramètres à inclure » dans les deux modes.
    const libelleCas = libelleCasParticulier(ligne.cle as IdGenerateurPilote)
    const parametres = parametresAuChoix(ligne.cle as IdGenerateurPilote)
    const adaptateurLigne = EVALUATION_ADAPTER_REGISTRY[ligne.cle ?? ''] as Adaptateur | undefined
    const toutesExclues = catalogue.length > 0 && catalogue.every((v) => varianteExclue(ligne.cle ?? '', v.id))
    const exclues = catalogue.filter((v) => varianteExclue(ligne.cle ?? '', v.id))
    // Variantes choisies et leurs copies (« id~n ») : une rangée chacune, avec SES réglages.
    const choisies = catalogue.flatMap((variante) => {
      const copies = Object.keys(ligne.parVariante ?? {})
        .filter((k) => k !== variante.id && varianteDeCle(k) === variante.id)
        .sort((x, y) => Number(x.split('~')[1]) - Number(y.split('~')[1]))
      return [variante.id, ...copies]
        .map((cle) => ({ cle, variante, copie: cle !== variante.id }))
        .filter(({ cle, copie }) => !varianteExclue(ligne.cle ?? '', cle) && ((ligne.parVariante?.[cle] ?? 0) > 0 || copie))
    })
    const nombreGenerateur = nombreLigne(ligne)
    return (
      <div className="conc-gen" key={`ex-${ligne.cle}`}>
        <div className="conc-gen-tete">
          {pastille(ligne.processus)}
          <span className="conc-gen-nom">{nom}</span>
          {adaptateurLigne && catalogue.length > 0 && (
            <button
              type="button"
              className="admin-eval-choix-bouton conc-exemples-bouton"
              aria-haspopup="dialog"
              aria-expanded={!!exemplesOuverts && exemplesOuverts.generatorId === ligne.cle && exemplesOuverts.sectionId === section.id && exemplesOuverts.chapitreSlug === chapitreCourant.slug}
              aria-label={`Voir des exemples — ${nom}`}
              onClick={() => setExemplesOuverts({ chapitreSlug: chapitreCourant.slug, sectionId: section.id, generatorId: ligne.cle ?? '' })}
            >
              Voir des exemples
            </button>
          )}
        </div>
        {toutesExclues && (
          <div className="admin-eval-calculatrice-note" role="note">
            <span>
              <b>{nom}</b> : toutes ses variantes {calculatrice === 'interdite' ? 'demandent une calculatrice' : 'se font sans calculatrice'}. Pour l’utiliser, passez la calculatrice à
              « {reglageSolution} » (en haut) — ce réglage vaut pour toute l’évaluation.
            </span>
            <button type="button" className="admin-eval-lien-bouton" onClick={allerAuReglageCalculatrice}>
              Aller au réglage « Calculatrice »
            </button>
          </div>
        )}
        <div className="conc-variantes" role="group" aria-label={`Variantes — ${nom}`}>
          {catalogue.map((variante) => {
            const exclue = varianteExclue(ligne.cle ?? '', variante.id)
            const n = exclue ? 0 : (ligne.parVariante?.[variante.id] ?? 0)
            return (
              <button
                key={variante.id}
                type="button"
                className="conc-var"
                aria-pressed={n > 0}
                disabled={exclue}
                title={exclue ? `${raisonExclusion.charAt(0).toUpperCase()}${raisonExclusion.slice(1)}` : n > 0 ? 'Retirer cette variante' : 'Ajouter un exercice de cette variante'}
                onClick={() => mettreAJourVariante(chapitreCourant.slug, section.id, ligne.cle ?? '', variante.id, n > 0 ? 0 : 1)}
              >
                <span className="conc-var-nom">
                  {variante.label}
                  {n > 0 && <span className="conc-var-n"> ×{n}</span>}
                </span>
                {exclue ? (
                  <span className="admin-eval-variante-exclue">{toutesExclues ? raisonExclusion : calculatrice === 'interdite' ? 'calculatrice' : 'sans calculatrice'}</span>
                ) : (
                  adaptateurLigne && (
                    <RepereNiveauDuree
                      adaptateur={adaptateurLigne}
                      varianteId={varianteEstimation(adaptateurLigne, variante.id) ?? ''}
                      options={optionsEstimation(ligne, variante.id)}
                      reglages={texteReglagesEstimation(ligne, variante.id)}
                    />
                  )
                )}
              </button>
            )
          })}
        </div>
        {exclues.length > 0 && !toutesExclues && (
          <div className="admin-eval-calculatrice-note admin-eval-calculatrice-note-variante" role="note">
            <span>
              <b>{calculatrice === 'interdite' ? 'Demande une calculatrice' : 'Se fait sans calculatrice'}</b> ({exclues.map((v) => `« ${v.label} »`).join(', ')}) : passez la calculatrice
              à « {reglageSolution} » (en haut) pour l’utiliser.
            </span>
            <button type="button" className="admin-eval-lien-bouton" onClick={allerAuReglageCalculatrice}>
              Aller au réglage
            </button>
          </div>
        )}
        {choisies.map(({ cle, variante, copie }) => {
          const nombreVariante = ligne.parVariante?.[cle] ?? 0
          const reglages = reglagesVariante(ligne, cle)
          // Case « cas particulier » seulement si CETTE variante peut en recevoir un (mis en cache).
          const libelleCasVariante = libelleCas && varianteAdmetCasParticulier(ligne.cle ?? '', variante.id) ? libelleCas : null
          const aDesReglages = parametres.length > 0 || !!libelleCasVariante
          const nomVariante = `${variante.label}${copie ? ` (${cle.split('~')[1]})` : ''}`
          return (
            <div className="conc-choisie" key={cle}>
              <div className="conc-choisie-ligne">
                <span className="conc-choisie-nom">
                  {nomVariante}
                  {copie && adaptateurLigne && (
                    <>
                      {' '}
                      <RepereNiveauDuree
                        adaptateur={adaptateurLigne}
                        varianteId={varianteEstimation(adaptateurLigne, cle) ?? ''}
                        options={optionsEstimation(ligne, cle)}
                        reglages={texteReglagesEstimation(ligne, cle)}
                      />
                    </>
                  )}
                </span>
                <span className="conc-reglage-nombre">
                  <Stepper valeur={nombreVariante} max={MAX_EXERCICE} nom={`exercices « ${nomVariante} »`} onChange={(v) => mettreAJourVariante(chapitreCourant.slug, section.id, ligne.cle ?? '', cle, v)} />
                  {!estExercice && (
                    <span className="conc-points">
                      <ChampPoints
                        valeur={() => pointsUnite(ligne, cle, nombreVariante > 0)}
                        verrouille={ligne.modePoints?.[cle] === 'verrouille'}
                        ajuste={ligne.modePoints?.[cle] === 'ajuste'}
                        libelle={`Points / question pour la variante « ${variante.label} »`}
                        onSaisie={(p) => saisirPoints(ligne, cle, p)}
                        onVerrou={(v) => basculerVerrouPoints(ligne, cle, v)}
                      />
                      <span className="conc-points-unite">pts</span>
                    </span>
                  )}
                </span>
              </div>
              {aDesReglages && (
                <div className="admin-eval-cas-contenu conc-reglages">
                  {parametres.length > 0 && <span className="admin-eval-parametres-titre">Paramètres à inclure :</span>}
                  {parametres.map((p) => (
                    <label className="admin-eval-checkbox-field admin-eval-parametre" key={p.id}>
                      <input
                        type="checkbox"
                        checked={!reglages.parametresExclus.includes(p.id)}
                        onChange={(e) => basculerParametre(chapitreCourant.slug, section.id, ligne.cle ?? '', cle, p.id, e.target.checked)}
                      />
                      {p.label}
                    </label>
                  ))}
                  {libelleCasVariante && (
                    <label className="admin-eval-checkbox-field" title={AIDE_CAS_PARTICULIER}>
                      <input type="checkbox" checked={reglages.inclureCasParticulier} onChange={(e) => mettreAJourCasParticulier(chapitreCourant.slug, section.id, ligne.cle ?? '', cle, e.target.checked)} />
                      {libelleCasVariante}
                    </label>
                  )}
                  <button
                    type="button"
                    className="admin-eval-lien-bouton"
                    onClick={() => dupliquerVariante(chapitreCourant.slug, section.id, ligne.cle ?? '', cle)}
                    title="Ajoute la même variante avec d'autres réglages (par exemple avec et sans un paramètre)"
                  >
                    + Même variante, autres réglages
                  </button>
                  {copie && (
                    <button type="button" className="admin-eval-lien-bouton" onClick={() => retirerVarianteDupliquee(chapitreCourant.slug, section.id, ligne.cle ?? '', cle)}>
                      Retirer cette copie
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
        {nombreGenerateur > 0 &&
          caseDifferent(
            ligne,
            resumeDifferentExercice(
              ligne,
              (cle) => {
                const v = catalogue.find((x) => x.id === varianteDeCle(cle))
                return `${v?.label ?? cle}${cle.includes('~') ? ` (${cle.split('~')[1]})` : ''}`
              },
              adaptateurLigne,
            ),
          )}
        {nombreGenerateur > 0 && (
          <p className="conc-soustotal">
            Sous-total{repartitionExercice(ligne, nombreSeriesEffectif, (c) => varianteExclue(ligne.cle ?? '', c)) ? ' par série' : ''} : {nombreGenerateur} exercice{nombreGenerateur > 1 ? 's' : ''} · ≈ {Math.max(1, Math.round(dureeLigne(ligne, pointsLigne(ligne))))} min
            {!estExercice && ` · ${nombreFrPanneau(pointsLigne(ligne))} pt${pointsLigne(ligne) > 1 ? 's' : ''}`}
          </p>
        )}
      </div>
    )
  }

  /** « Voir des exemples » d'un générateur (décision du professeur, 20/12/2026, maquette A) : une carte par
   * variante, dans l'ordre et avec les variantes des pastilles (mêmes groupes « à verdict » en évaluation),
   * le même repère niveau / durée, un énoncé tiré avec la contrainte de la rangée ; « + Ajouter » = le clic
   * sur la pastille. Variante exclue (calculatrice) : grisée avec la raison de la pastille, sans « Ajouter ». */
  function panneauExemples(o: { chapitreSlug: string; sectionId: string; generatorId: string }) {
    const ligne = lignes.find((l) => l.type === 'exercice' && l.chapitreSlug === o.chapitreSlug && l.sectionId === o.sectionId && l.cle === o.generatorId)
    const chapitreCourant = chapitres.find((c) => c.slug === o.chapitreSlug)
    const section = chapitreCourant?.sections.find((s) => s.id === o.sectionId)
    const adaptateurLigne = EVALUATION_ADAPTER_REGISTRY[o.generatorId] as Adaptateur | undefined
    if (!ligne || !section || !adaptateurLigne) return null
    const catalogue = catalogueVariantesExercice(
      o.generatorId as IdGenerateurPilote,
      estExercice ? 'exercice' : 'evaluation',
      Object.entries(ligne.parVariante ?? {}).filter(([, n]) => n > 0).map(([c]) => varianteDeCle(c)),
    )
    const nom = libelleGenerateurPanneau(section, o.generatorId)
    const toutesExclues = catalogue.length > 0 && catalogue.every((v) => varianteExclue(o.generatorId, v.id))
    const quoi = estExercice ? 'à la feuille' : estExamen ? 'à l’examen' : 'à l’évaluation'
    const ou = estExercice ? 'Dans la feuille' : estExamen ? 'Dans l’examen' : 'Dans l’évaluation'
    const cartes: CarteExemple[] = catalogue.map((variante) => {
      const exclue = varianteExclue(o.generatorId, variante.id)
      const n = exclue ? 0 : (ligne.parVariante?.[variante.id] ?? 0)
      const contrainte = contrainteRangee(ligne, variante.id)
      const raison = toutesExclues ? raisonExclusion : calculatrice === 'interdite' ? 'demande une calculatrice' : 'se fait sans calculatrice'
      return {
        cle: variante.id || '-',
        generatorId: o.generatorId,
        varianteId: varianteEstimation(adaptateurLigne, variante.id) ?? '',
        nom: variante.label,
        repere: exclue ? undefined : (
          <RepereNiveauDuree
            adaptateur={adaptateurLigne}
            varianteId={varianteEstimation(adaptateurLigne, variante.id) ?? ''}
            options={optionsEstimation(ligne, variante.id)}
            reglages={texteReglagesEstimation(ligne, variante.id)}
          />
        ),
        ...(exclue
          ? { exclue: `${raison.charAt(0).toUpperCase()}${raison.slice(1)} : passez la calculatrice à «\u00a0${reglageSolution}\u00a0» (en haut) pour l’utiliser. L’exemple est tiré sans tenir compte de ce réglage.` }
          : {}),
        groupe: !!adaptateurLigne.groupesVerdict?.some((g) => g.id === variante.id),
        nombre: n,
        onAjouter: exclue ? undefined : () => mettreAJourVariante(o.chapitreSlug, o.sectionId, o.generatorId, variante.id, 1),
        // Une variante exclue garde sa contrainte de tirage, sans la calculatrice (sinon : rien à montrer).
        contrainte: contrainte && exclue ? { ...contrainte, calculatrice: undefined } : contrainte,
      }
    })
    return (
      <Suspense fallback={null}>
        <PanneauExemples
          cartes={cartes}
          onFermer={() => setExemplesOuverts(null)}
          textes={{
            titre: `Exemples — ${nom}`,
            sousTitre: `Un exemple tiré au hasard pour chaque variante, tel qu’il sera imprimé. Les nombres changent à chaque tirage ; rien n’est ajouté tant que vous ne cliquez pas «\u00a0Ajouter\u00a0».`,
            ajouter: `Ajouter ${quoi}`,
            dans: ou,
            groupe: 'Exemple d’une des variantes du groupe ; le verdict change d’une question à l’autre.',
            preparation: 'Préparation de l’exemple…',
            impossible: 'Aucun exemple n’a pu être tiré pour cette variante.',
          }}
        />
      </Suspense>
    )
  }

  /** Rangée d'une question du processus 1 (formule, démonstration, compréhension, vrai/faux). */
  function renduAutre(ligne: LigneSelection, chapitreCourant: ChapterContent, section: ChapterContent['sections'][number]) {
    const banqueChoix =
      ligne.type === 'formule' || ligne.type === 'demonstration'
        ? ((ligne.type === 'formule' ? apercusFormule : apercusDemonstration).get(cleSection(chapitreCourant.slug, section.id)) ?? [])
        : null
    const disponibles = disponiblesLigne(ligne)
    const choix = (ligne.choix ?? []).filter((id) => banqueChoix?.some((q) => q.id === id))
    const cleChoix = `${chapitreCourant.slug}|${section.id}|${ligne.type}`
    const choixOuvert = choixOuverts.has(cleChoix)
    // « Différent pour chaque série » sur un choix : le compteur dit les questions PAR SÉRIE.
    const differentChoix = differentParSerieActif(ligne, nombreSeriesEffectif) && choix.length > 0
    const basculerChoix = (id: string, coche: boolean) => {
      const suivant = coche ? [...choix, id] : choix.filter((c) => c !== id)
      // Ordre du cours (pas l'ordre des clics) : la feuille suit l'ordre des sections.
      const ordonne = (banqueChoix ?? []).map((q) => q.id ?? '').filter((qid) => suivant.includes(qid))
      const parSerie = ordonne.length === 0 ? 0 : choix.length === 0 ? 1 : Math.max(1, Math.min(ligne.nombre, ordonne.length))
      mettreAJourLigne(chapitreCourant.slug, section.id, ligne.type, ligne.cle, { choix: ordonne, nombre: differentParSerieActif(ligne, nombreSeriesEffectif) ? parSerie : ordonne.length })
    }
    const nom = nomLigne(ligne, section)
    const idChoix = `choix-${cleChoix.replace(/[^a-z0-9]/gi, '-')}`
    return (
      <div className="conc-autre" key={`${ligne.type}-${ligne.cle ?? ''}`}>
        <div className="conc-autre-ligne">
          {pastille(ligne.processus)}
          <span className="conc-autre-nom">
            <span className="conc-gen-nom">{nom}</span>
            <span className="conc-niv">{ligne.type === 'vraiFaux' ? 'banque du chapitre' : `${disponibles} disponible${disponibles > 1 ? 's' : ''}`}</span>
            {banqueChoix && banqueChoix.length > 0 && (
              <button
                type="button"
                className="admin-eval-choix-bouton"
                aria-expanded={choixOuvert}
                aria-controls={idChoix}
                onClick={() =>
                  setChoixOuverts((prev) => {
                    const n = new Set(prev)
                    if (n.has(cleChoix)) n.delete(cleChoix)
                    else n.add(cleChoix)
                    return n
                  })
                }
              >
                {choix.length > 0 ? `${choix.length} choisie${choix.length > 1 ? 's' : ''}` : 'Voir et choisir'}
              </button>
            )}
          </span>
          <span className="conc-reglage-nombre">
            <Stepper
              valeur={choix.length > 0 && !differentChoix ? choix.length : ligne.nombre}
              max={differentChoix ? choix.length : disponibles}
              min={differentChoix ? 1 : undefined}
              disabled={choix.length > 0 && !differentChoix}
              nom={differentParSerieActif(ligne, nombreSeriesEffectif) ? `${nom} — questions par série` : nom}
              onChange={(v) => mettreAJourLigne(chapitreCourant.slug, section.id, ligne.type, ligne.cle, { nombre: v })}
            />
            {!estExercice &&
              (choix.length > 0 ? (
                <span className="conc-points admin-eval-points-somme" title="Points fixés question par question dans la liste « Choisir »">
                  {nombreFrPanneau(pointsLigne(ligne))} pt{pointsLigne(ligne) > 1 ? 's' : ''}
                </span>
              ) : (
                <span className="conc-points">
                  <ChampPoints
                    valeur={() => pointsUnite(ligne, 'ligne', ligne.nombre > 0)}
                    verrouille={ligne.modePoints?.ligne === 'verrouille'}
                    ajuste={ligne.modePoints?.ligne === 'ajuste'}
                    libelle={`Points / question — ${LABEL_TYPE[ligne.type]}`}
                    onSaisie={(p) => saisirPoints(ligne, 'ligne', p)}
                    onVerrou={(v) => basculerVerrouPoints(ligne, 'ligne', v)}
                  />
                  <span className="conc-points-unite">pts</span>
                </span>
              ))}
          </span>
        </div>
        {ligne.type !== 'vraiFaux' && (ligne.nombre > 0 || choix.length > 0) && caseDifferent(ligne, resumeDifferentQuestions(ligne, banqueChoix, disponibles))}
        {banqueChoix && banqueChoix.length > 0 && choixOuvert && (
          <fieldset className="admin-eval-choix" id={idChoix}>
            <legend>
              {ligne.type === 'demonstration' ? 'Démonstrations à donner' : 'Formules à donner'} —{' '}
              {differentParSerieActif(ligne, nombreSeriesEffectif) ? 'réparties entre les séries (« Différent pour chaque série »)' : 'les mêmes dans toutes les séries'}. Aucune cochée : tirage au
              hasard.
            </legend>
            {banqueChoix.map((q) => (
              <label className="admin-eval-choix-item" key={q.id}>
                <input type="checkbox" checked={choix.includes(q.id ?? '')} onChange={(e) => basculerChoix(q.id ?? '', e.target.checked)} />
                <span className="admin-eval-choix-texte">
                  {ligne.type === 'demonstration' && (
                    <span className="admin-eval-choix-titre">
                      <RichText text={q.titre ?? ''} />
                    </span>
                  )}
                  <span className="admin-eval-choix-enonce">
                    <RichText text={q.apercu ?? ''} />
                  </span>
                  {ligne.type === 'demonstration' && (
                    <span className="admin-eval-choix-longueur">
                      Corrigé : {q.corrige.length} étape{q.corrige.length > 1 ? 's' : ''}
                    </span>
                  )}
                </span>
                {!estExercice && choix.includes(q.id ?? '') && (
                  <span className="admin-eval-choix-points">
                    <ChampPoints
                      valeur={() => pointsUnite(ligne, `choix:${q.id ?? ''}`)}
                      verrouille={ligne.modePoints?.[`choix:${q.id ?? ''}`] === 'verrouille'}
                      ajuste={ligne.modePoints?.[`choix:${q.id ?? ''}`] === 'ajuste'}
                      libelle={`Points — ${q.titre ?? 'question'}`}
                      onSaisie={(p) => saisirPoints(ligne, `choix:${q.id ?? ''}`, p)}
                      onVerrou={(v) => basculerVerrouPoints(ligne, `choix:${q.id ?? ''}`, v)}
                    />
                    pt
                  </span>
                )}
              </label>
            ))}
          </fieldset>
        )}
      </div>
    )
  }

  /** Une section du catalogue : en-tête d'accordéon (pastilles des processus qu'elle contient,
   * « n choisis · x pts »), puis ses rangées visibles ; les lignes vides sont masquées. */
  function renduSection(chapitreCourant: ChapterContent, section: ChapterContent['sections'][number]) {
    const lignesSection = lignes.filter((l) => l.chapitreSlug === chapitreCourant.slug && l.sectionId === section.id)
    const utilisables = lignesSection.filter(ligneUtilisable)
    if (utilisables.length === 0) return null
    const titreSection = `${prefixeNumeroPoint(numeroPointProf(chapitreCourant.slug, section))}${section.title}`
    const titreCorrespond = correspond(titreSection)
    const filtrees = utilisables.filter((l) => (filtreProcessus === 'tout' || l.processus === filtreProcessus) && (titreCorrespond || correspond(texteLigne(l))))
    if (filtrees.length === 0) return null
    const masquees = lignesSection.filter((l) => !ligneUtilisable(l) && (filtreProcessus === 'tout' || l.processus === filtreProcessus))
    const cle = cleSection(chapitreCourant.slug, section.id)
    const ouverte = termes.length > 0 || sectionsOuvertes.has(cle)
    const nombre = lignesSection.reduce((t, l) => t + nombreLigne(l), 0)
    const points = lignesSection.reduce((t, l) => t + (nombreLigne(l) > 0 ? pointsLigne(l) : 0), 0)
    const processus = processusDeLignes(lignesSection, ligneUtilisable)
    const idCorps = `section-${cle.replace(/[^a-z0-9]/gi, '-')}`
    return (
      <article className="conc-section" key={cle} data-ouverte={ouverte || undefined}>
        <h4 className="conc-section-h">
          <button
            type="button"
            className="conc-section-tete"
            aria-expanded={ouverte}
            aria-controls={idCorps}
            onClick={() =>
              setSectionsOuvertes((prev) => {
                const n = new Set(prev)
                if (n.has(cle)) n.delete(cle)
                else n.add(cle)
                return n
              })
            }
          >
            <span className="conc-section-titre">{titreSection}</span>
            <span className="conc-section-meta">
              <span className="conc-pastilles">
                {processus.map((p) => (
                  <Fragment key={p}>{pastille(p, true)}</Fragment>
                ))}
                <span className="sr-only">Processus : {processus.map((p) => LABEL_PROCESSUS[p]).join(', ')}.</span>
              </span>
              <span className={`conc-section-compte${nombre > 0 ? ' conc-ok' : ''}`}>
                {nombre > 0 ? `${nombre} choisi${nombre > 1 ? 's' : ''}${estExercice ? '' : ` · ${nombreFrPanneau(points)} pts`}` : '—'}
              </span>
              <span className="conc-chevron" aria-hidden="true">
                ▸
              </span>
            </span>
          </button>
        </h4>
        {ouverte && (
          <div className="conc-section-corps" id={idCorps}>
            {filtrees.map((l) => (l.type === 'exercice' ? renduGenerateur(l, chapitreCourant, section) : renduAutre(l, chapitreCourant, section)))}
            {masquees.length > 0 && (
              <p className="conc-masque">
                Masqué : {masquees.map((l) => `« ${LABEL_TYPE[l.type]} »`).join(', ')} (aucune question pour ce point).
              </p>
            )}
          </div>
        )}
      </article>
    )
  }

  /** Options du document (tout ce que la barre d'outils contenait) : mise en page, consignes,
   * réglages de l'examen. */
  const blocOptions = (
    <div className="conc-options" id="conc-options">
      <fieldset className="conc-groupe">
        <legend>Mise en page</legend>
        <label className="admin-eval-checkbox-field" htmlFor="eval-titres-section">
          <input id="eval-titres-section" type="checkbox" checked={afficherTitresSection} onChange={(e) => setAfficherTitresSection(e.target.checked)} />
          Afficher les titres des points du cours
        </label>
        <label className="admin-eval-checkbox-field" htmlFor="eval-amenagee" title="Même énoncé, police très lisible, grand interligne, une question par page — même barème.">
          <input id="eval-amenagee" type="checkbox" checked={versionAmenagee} onChange={(e) => setVersionAmenagee(e.target.checked)} />
          Version aménagée en plus
        </label>
        <label
          className="admin-eval-checkbox-field"
          htmlFor="eval-joindre-formulaire"
          title="Ajoute une page « Annexe — Formulaire » (le formulaire de fin de chapitre) à la fin de la copie, de la version aménagée et de la feuille d'exercices — jamais au corrigé ni à la grille."
        >
          <input id="eval-joindre-formulaire" type="checkbox" checked={joindreFormulaire} onChange={(e) => setJoindreFormulaire(e.target.checked)} />
          Joindre le formulaire du chapitre en annexe
        </label>
        <label
          className="admin-eval-checkbox-field"
          htmlFor="eval-deux-colonnes"
          title="Marges réduites et énoncés en deux colonnes (copie et feuille d'exercices). Le corrigé, la grille, la page « Je vérifie » et la version aménagée gardent leur mise en page."
        >
          <input id="eval-deux-colonnes" type="checkbox" checked={deuxColonnes} onChange={(e) => setDeuxColonnes(e.target.checked)} />
          Économie de papier (deux colonnes)
        </label>
        {!estExercice && (
          <label className="admin-eval-checkbox-field" htmlFor="eval-afficher-duree" title={`Imprime « ≈ ${dureeEstimee} minutes » dans l'en-tête de l'évaluation.`}>
            <input id="eval-afficher-duree" type="checkbox" checked={afficherDuree} onChange={(e) => setAfficherDuree(e.target.checked)} />
            Afficher la durée estimée sur {estExamen ? "l'examen (sans durée saisie)" : "l'évaluation"}
          </label>
        )}
      </fieldset>

      {estExamen && (
        <fieldset className="admin-eval-examen">
          <legend>Réglages de l'examen</legend>
          <div className="admin-eval-tf">
            <span className="admin-eval-tf-label" id="eval-organisation-label">
              Parties
            </span>
            <div className="admin-eval-segments" role="radiogroup" aria-labelledby="eval-organisation-label">
              {(['chapitre', 'processus'] as const).map((o) => (
                <button key={o} type="button" role="radio" aria-checked={organisationExamen === o} className="admin-eval-segment" onClick={() => setOrganisationExamen(o)}>
                  {o === 'chapitre' ? 'Par chapitre' : 'Par processus'}
                </button>
              ))}
            </div>
          </div>
          <div className="admin-eval-examen-ligne">
            <div className="admin-eval-tf admin-eval-examen-session">
              <label htmlFor="eval-session">Session</label>
              <input id="eval-session" type="text" value={session} placeholder={sessionDefaut} onChange={(e) => setSession(e.target.value)} />
            </div>
            <div className="admin-eval-tf admin-eval-examen-court">
              <label htmlFor="eval-heure">Heure de départ</label>
              <input id="eval-heure" type="text" value={heureDepart} placeholder="08h50" autoComplete="off" onChange={(e) => setHeureDepart(normaliserSigneMoins(e.target.value))} aria-describedby="eval-heure-aide" />
              <span id="eval-heure-aide" className={`admin-eval-aide${lectureHeure.etat === 'illisible' ? ' admin-eval-aide-erreur' : ''}`} role={lectureHeure.etat === 'illisible' ? 'alert' : undefined}>
                {lectureHeure.etat === 'illisible' ? lectureHeure.message : 'Facultative'}
              </span>
            </div>
            <div className="admin-eval-tf admin-eval-examen-court">
              <label htmlFor="eval-duree">Durée</label>
              <input id="eval-duree" type="text" value={dureeExamen} placeholder="1h30" autoComplete="off" onChange={(e) => setDureeExamen(normaliserSigneMoins(e.target.value))} aria-describedby="eval-duree-aide" />
              <span id="eval-duree-aide" className={`admin-eval-aide${lectureDuree.etat === 'illisible' ? ' admin-eval-aide-erreur' : ''}`} role={lectureDuree.etat === 'illisible' ? 'alert' : undefined}>
                {lectureDuree.etat === 'illisible' ? lectureDuree.message : apercuHoraire.horaire ? `Imprimé : ${apercuHoraire.horaire}` : apercuHoraire.duree ? `Imprimé : Durée : ${apercuHoraire.duree}` : '60, 1h, 1h30…'}
              </span>
            </div>
          </div>

          <div className="admin-eval-tf">
            <span className="admin-eval-tf-label" id="eval-total-label">
              Total des points
            </span>
            <div className="admin-eval-segments" role="radiogroup" aria-labelledby="eval-total-label">
              {(['libre', 'fixe'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={modeTotalExamen === m} className="admin-eval-segment" onClick={() => setModeTotalExamen(m)}>
                  {m === 'libre' ? 'Total libre' : 'Total fixé par partie'}
                </button>
              ))}
            </div>
          </div>
          {modeTotalExamen === 'fixe' &&
            (partiesPanneau.length === 0 ? (
              <p className="admin-eval-variante-label">Les parties apparaissent dès qu'une question est choisie.</p>
            ) : (
              <>
                <ul className="admin-eval-parties">
                  {partiesPanneau.map((p) => (
                    <li key={p.cle}>
                      <span className="admin-eval-partie-nom">
                        Partie {p.romain} · {p.titre}
                      </span>
                      <span className="admin-eval-partie-total">
                        <input
                          type="text"
                          aria-label={`Total voulu pour la partie ${p.romain}`}
                          value={p.saisie}
                          placeholder={nombreFrPanneau(p.somme)}
                          autoComplete="off"
                          onChange={(e) => {
                            const v = normaliserSigneMoins(e.target.value)
                            setTotauxSaisis((prev) => ({ ...prev, [p.cle]: v }))
                          }}
                        />{' '}
                        pts <span className="admin-eval-variante-label">(questions : {nombreFrPanneau(p.somme)} pts)</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="admin-eval-variante-label">
                  Points des questions de chaque partie mis à l'échelle (demi-points, jamais 0 pt, somme exacte) ; barème, grille et corrigé suivent. Champ vide : points tels quels.
                </p>
              </>
            ))}
          {champConsignesSupplementaires('Commence chaque partie sur une nouvelle feuille.')}
        </fieldset>
      )}
      {/* Évaluation : même champ (le texte saisi est gardé en passant d'Examen à Évaluation). */}
      {!estExercice && !estExamen && (
        <fieldset className="admin-eval-examen">
          <legend>Consignes de l'évaluation</legend>
          {champConsignesSupplementaires('Écris au stylo bleu ou noir.')}
        </fieldset>
      )}
    </div>
  )

  const unite = estExercice ? 'exercice' : 'question'
  const nomEcoleChoisie = ecoleChoisie?.nom ?? null
  const libelleNiveau = niveauEntry?.label ?? null
  useEffect(() => {
    onResume?.({ ecole: nomEcoleChoisie, niveau: libelleNiveau, nombre: nombreImprime, unite })
  }, [onResume, nomEcoleChoisie, libelleNiveau, nombreImprime, unite])
  const pct = (x: number, total: number) => (total > 0 ? Math.round((x / total) * 100) : 0)

  /** « Reprendre » / récents (09/12/2026) : les 5 derniers documents du même type (coffre, ou ce navigateur sans
   * compte) ; page d'un chapitre : seulement ceux de ce chapitre. */
  const recentsPanneau = documentsRecents(
    (connecte
      ? (coffre ?? []).map((p) => ({ id: p.id, lieu: 'coffre' as const, type: p.type as string, titre: p.titre, modifie: p.modifie_le, plan: p.contenu }))
      : enregistrees.map((e) => ({ id: e.id, lieu: 'navigateur' as const, type: typeDuPlan(e.plan) as string, titre: e.nom, modifie: e.enregistreLe, plan: e.plan }))
    ).filter((r) => !verrouille || (r.plan.levelSlug === verrouille.levelSlug && (r.plan.chapitresSlugs ?? []).includes(verrouille.chapitreSlug))),
    typesDuPanneau(mode),
  ).map((r) => ({ ...r, genre: (r.type === 'examen' ? 'examen' : r.type === 'exercice' ? 'exercice' : 'evaluation') as GenreDocument, classe: lireRattachement(r.plan.rattachement)?.classeNom ?? null }))
  /** Proposé à l'ouverture, tant que rien n'est commencé (ni sélection, ni document, ni lien du carnet). */
  const reprendre = !documentCourant && totalNombre === 0 && !planCourant && !bandeauCarnet ? (recentsPanneau[0] ?? null) : null
  /** Classes de l'année choisie (la classe d'un document rouvert reste proposée même d'une autre année). */
  const optionsClasses = (() => {
    const liste = classesDeLAnnee(classes ?? [], levelSlug)
    if (classeId && !liste.some((c) => c.id === classeId)) {
      const autre = classes?.find((c) => c.id === classeId)
      return [...liste, autre ?? { id: classeId, nom: classeNomGarde ?? 'Classe retirée du carnet', niveau: null }]
    }
    return liste
  })()

  return (
    <div className={`admin-eval conc${panneauMobile ? ' conc-panier-ouvert' : ''}`}>
      {/* ---------- Document : reprendre / récents, nom, classe, date (09/12/2026) ---------- */}
      <section className="conc-document" aria-labelledby="conc-document-titre">
        <h2 id="conc-document-titre" className="sr-only">
          Document
        </h2>
        <div className="conc-document-barre">
          {documentCourant ? (
            <p className="conc-document-etat" role="status">
              <span className="conc-document-etiquette">Document ouvert</span> <b>{documentCourant.titre}</b>
              <span className="conc-document-meta">
                {' '}
                · {documentCourant.lieu === 'coffre' ? 'dans Mes documents' : 'dans ce navigateur'}, {texteModifie(documentCourant.modifie, genreDocument)}
              </span>
            </p>
          ) : reprendre ? (
            <p className="conc-document-etat">
              <span className="conc-document-etiquette">Reprendre</span> <b>{reprendre.titre}</b> <span className="conc-document-meta">({texteModifie(reprendre.modifie, reprendre.genre)})</span>{' '}
              <button type="button" className="conc-bouton conc-bouton-principal conc-document-reprendre" onClick={() => ouvrirRecent(reprendre)}>
                Reprendre
              </button>
            </p>
          ) : (
            <p className="conc-document-etat">
              <span className="conc-document-etiquette">Nouveau document</span>
              <span className="conc-document-meta"> · {connecte ? 'enregistré dans Mes documents à la première sauvegarde' : 'enregistré dans ce navigateur à la première sauvegarde'}</span>
            </p>
          )}
          <span className="conc-document-actions">
            {recentsPanneau.length > 0 && (
              <button type="button" className="conc-bouton" aria-expanded={recentsOuverts} aria-controls="conc-recents" onClick={() => setRecentsOuverts((v) => !v)}>
                Récents ({recentsPanneau.length}) <span aria-hidden="true">{recentsOuverts ? '▴' : '▾'}</span>
              </button>
            )}
            {(documentCourant || totalNombre > 0 || planCourant) && (
              <button type="button" className="conc-bouton" aria-expanded={confirmerRemise === 'nouveau'} onClick={() => setConfirmerRemise('nouveau')}>
                Nouveau document
              </button>
            )}
          </span>
        </div>
        {recentsOuverts && recentsPanneau.length > 0 && (
          <ul id="conc-recents" className="conc-recents" aria-label={`Derniers documents (${connecte ? 'Mes documents' : 'ce navigateur'})`}>
            {recentsPanneau.map((r) => (
              <li key={r.id}>
                <button type="button" className="conc-recent" aria-current={documentCourant?.id === r.id || undefined} onClick={() => ouvrirRecent(r)}>
                  <span className="conc-recent-titre">{r.titre}</span>
                  <span className="conc-recent-meta">
                    {r.genre === 'examen' ? 'Examen' : r.genre === 'exercice' ? 'Feuille d’exercices' : 'Évaluation'}
                    {r.classe ? ` · ${r.classe}` : ''} · {texteModifie(r.modifie, r.genre)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {confirmerRemise === 'nouveau' && (
          <ConfirmationRemise
            titre="Commencer un nouveau document ?"
            texte={`Les ${nombreImprime} ${unite}${nombreImprime > 1 ? 's' : ''} choisi${estExercice ? '' : 'e'}${nombreImprime > 1 ? 's' : ''}, le titre, le nom du fichier, la classe et la date repartent à zéro${documentCourant ? ` (« ${documentCourant.titre} » reste dans ${documentCourant.lieu === 'coffre' ? 'Mes documents' : 'ce navigateur'})` : ''}. La mise en page et l’école sont gardées.`}
            oui="Nouveau document"
            onOui={() => confirmerRemiseAZero('nouveau')}
            onNon={() => setConfirmerRemise(null)}
          />
        )}
        {annulable?.ou === 'document' && (
          <p className="conc-composition conc-annulable" role="status">
            <span>{annulable.texte}</span>
            <button type="button" className="admin-eval-lien-bouton" onClick={annulable.restaurer}>
              Annuler
            </button>
          </p>
        )}
        <div className="conc-document-champs">
          <div className="admin-eval-tf conc-champ-titre">
            <label htmlFor="eval-titre">Titre (imprimé)</label>
            <input
              id="eval-titre"
              type="text"
              autoComplete="off"
              value={titreAffiche}
              aria-describedby="eval-titre-aide"
              onChange={(e) => {
                setTitre(e.target.value)
                setTitreModifie(true)
              }}
              onBlur={() => {
                if (!titre.trim()) setTitreModifie(false)
              }}
            />
            <span id="eval-titre-aide" className="conc-document-aide">
              {titreModifie && titre.trim() !== titreAuto ? (
                <>
                  Proposé : « {titreAuto} »{' '}
                  <button
                    type="button"
                    className="admin-eval-lien-bouton"
                    onClick={() => {
                      setTitre('')
                      setTitreModifie(false)
                    }}
                  >
                    Reprendre ce nom
                  </button>
                </>
              ) : (
                <>Imprimé en titre{estExercice ? ' de la feuille' : ' des copies'}. Le nom du fichier se règle à part, ci-dessous.</>
              )}
            </span>
          </div>
          {connecte && classes !== null && (classes.length > 0 || classeId) && (
            <div className="admin-eval-tf conc-champ-classe">
              <label htmlFor="eval-classe">Classe</label>
              <select
                id="eval-classe"
                value={classeId ?? ''}
                onChange={(e) => {
                  const id = e.target.value || null
                  setClasseId(id)
                  setClasseNomGarde(id ? (classes.find((c) => c.id === id)?.nom ?? null) : null)
                }}
              >
                <option value="">Aucune</option>
                {optionsClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nom}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="admin-eval-tf conc-champ-date">
            <label htmlFor="eval-date">Date</label>
            <input id="eval-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
        {/* Nom du fichier (17/12/2026) : distinct du titre imprimé ; numéro automatique modifiable. */}
        <div className="conc-document-champs conc-document-nom">
          <div className="admin-eval-tf conc-champ-numero">
            <label htmlFor="eval-numero-document">N° du document</label>
            <input
              id="eval-numero-document"
              type="text"
              autoComplete="off"
              value={numeroModifie ? numeroSaisi : numeroTexte(numeroAuto)}
              aria-describedby="eval-nom-fichier-aide"
              onChange={(e) => {
                const saisie = e.target.value
                const nouveau = lireNumero(saisie)
                // Nom modifié à la main : son numéro suit (le morceau qui valait l'ancien numéro).
                if (nomModifie && nouveau !== null && numeroDocument !== null) {
                  const remplace = remplacerNumero(nomSaisi, numeroDocument, nouveau)
                  if (remplace !== null) setNomSaisi(remplace)
                }
                setNumeroSaisi(saisie)
                setNumeroModifie(true)
              }}
            />
          </div>
          <div className="admin-eval-tf conc-champ-nom-fichier">
            <label htmlFor="eval-nom-fichier">Nom du fichier</label>
            <input
              id="eval-nom-fichier"
              type="text"
              autoComplete="off"
              value={nomAffiche}
              aria-describedby="eval-nom-fichier-aide"
              onChange={(e) => {
                const saisie = e.target.value
                setNomSaisi(saisie)
                setNomModifie(true)
                // Numéro changé dans le nom : le champ « N° » suit.
                const n = numeroDansNom(saisie)
                if (formatNom.elements.includes('numero') && n !== null && n !== numeroDocument) {
                  setNumeroSaisi(numeroTexte(n))
                  setNumeroModifie(true)
                }
              }}
              onBlur={() => {
                if (!nomSaisi.trim()) setNomModifie(false)
              }}
            />
          </div>
          <span id="eval-nom-fichier-aide" className="conc-document-aide conc-nom-fichier-aide">
            {nomModifie && nomSaisi.trim() !== nomAuto ? (
              <>
                Proposé : « {nomAuto} »{' '}
                <button
                  type="button"
                  className="admin-eval-lien-bouton"
                  onClick={() => {
                    setNomSaisi('')
                    setNomModifie(false)
                  }}
                >
                  Reprendre ce nom
                </button>
              </>
            ) : (
              <>
                Nom {connecte ? 'dans Mes documents' : 'dans la liste des enregistrements'} et des fichiers téléchargés (le titre imprimé ne change pas).
                {connecte && (
                  <>
                    {' '}
                    <Link to="/profil#nom-documents">Régler le format</Link>
                  </>
                )}
              </>
            )}
          </span>
        </div>
        {evenementId && (
          <p className="conc-document-lien">
            Pour l’évaluation annoncée dans Mes classes{nomCarnet ? ` (« ${nomCarnet} »${classeNom ? `, ${classeNom}` : ''})` : classeNom ? ` (${classeNom})` : ''} : une fois enregistré, ce document apparaît dans sa fiche.{' '}
            <button type="button" className="admin-eval-lien-bouton" onClick={() => setEvenementId(null)}>
              Ne pas le rattacher
            </button>
          </p>
        )}
      </section>

      {bandeauCarnet && (
        <div className="admin-eval-carnet">
          <p role="status">{bandeauCarnet}</p>
          {generateursCarnet && !estExercice && (
            <div className="admin-eval-carnet-actions">
              <button
                type="button"
                className="conc-bouton"
                onClick={() => {
                  setFaconsOuvertes(true)
                  setFaconActive('evaluation')
                  if (!estExamen) setReglageRepartitionOuvert(true)
                  appliquerFacon('evaluation')
                }}
              >
                Composer selon la durée
              </button>
              <button type="button" className="compte-bouton-lien" onClick={() => setGenerateursCarnet(null)}>
                Tout le catalogue
              </button>
              <span className="admin-eval-carnet-aide">« Préparer l’évaluation » (compétences, ≈{'\u00a0'}{dureeCibleComposer}{'\u00a0'}min) ne pioche que dans les {generateursCarnet.size} générateur{generateursCarnet.size > 1 ? 's' : ''} choisis.</span>
            </div>
          )}
        </div>
      )}
      {classeCarnetId && connecte && compte.client && !estExercice && <AvertissementEvaluation client={compte.client} classeId={classeCarnetId} date={date} />}

      {/* ---------- En-tête compact : chapitres, puis le document ---------- */}
      <section className="conc-entete" aria-label="Document">
        {verrouille ? (
          <p className="admin-eval-chapitre-verrouille">
            {niveauEntry?.label ?? niveau} — Chapitre{' '}
            {(() => {
              const c = niveauEntry?.chapters.find((c) => c.slug === verrouille.chapitreSlug)
              return c ? `${numeroRepere(c, ordreProf)}. ${c.title}` : verrouille.chapitreSlug
            })()}
          </p>
        ) : (
          <div className="conc-entete-chapitres">
            <div className="admin-eval-tf">
              <label htmlFor="eval-niveau">Niveau</label>
              <select id="eval-niveau" value={niveau} onChange={(e) => changerNiveau(e.target.value as NiveauCode)}>
                {NIVEAUX.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-eval-tf">
              <label htmlFor="eval-heures">Heures</label>
              <select id="eval-heures" value={heures} onChange={(e) => reglerNiveauHeures(niveau, e.target.value)} disabled={HEURES_PAR_NIVEAU[niveau].length === 0}>
                {HEURES_PAR_NIVEAU[niveau].length === 0 ? (
                  <option value="">— (non applicable)</option>
                ) : (
                  HEURES_PAR_NIVEAU[niveau].map((h) => (
                    <option key={h} value={h} disabled={resoudreLevelSlug(niveau, h) === null}>
                      {h}
                      {resoudreLevelSlug(niveau, h) === null ? ' (bientôt)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="admin-eval-tf admin-eval-tf-chapitre">
              <span className="admin-eval-tf-label" id="eval-chapitres-label">
                Chapitres (plusieurs possibles)
              </span>
              {!niveauEntry ? (
                <p className="admin-eval-indisponible">Aucun chapitre disponible pour l'instant.</p>
              ) : (
                <div className="admin-eval-chapitres-chips" role="group" aria-labelledby="eval-chapitres-label">
                  {chapitresDuNiveau.map((c) => {
                    const fonctionnel = estChapitreFonctionnel(levelSlug, c.slug)
                    return (
                      <button key={c.slug} type="button" className="admin-eval-chapitre-chip" aria-pressed={chapitresSlugs.includes(c.slug)} disabled={!fonctionnel} onClick={() => basculerChapitre(c.slug)}>
                        {numeroRepere(c, ordreProf)}. {c.title}
                        {fonctionnel ? '' : ' (bientôt)'}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="conc-entete-champs">
          {!estExercice && (
            <div className="admin-eval-tf">
              <span className="admin-eval-tf-label" id="eval-type-document-label">
                Document
              </span>
              <div className="admin-eval-segments" role="radiogroup" aria-labelledby="eval-type-document-label">
                {(['evaluation', 'examen'] as const).map((t) => (
                  <button key={t} type="button" role="radio" aria-checked={typeDocument === t} className="admin-eval-segment" onClick={() => setTypeDocument(t)}>
                    {t === 'evaluation' ? 'Évaluation' : 'Examen'}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!estExercice && !estExamen && (
            <div className="admin-eval-tf conc-champ-court">
              <label htmlFor="eval-numero">N°</label>
              <input id="eval-numero" type="text" value={numero} onChange={(e) => setNumero(e.target.value)} />
            </div>
          )}
          {!estExercice && (
            <>
              <div className="admin-eval-tf conc-champ-court">
                <label htmlFor="eval-heures-semaine">Vol./sem.</label>
                <input id="eval-heures-semaine" type="text" value={heuresSemaine} onChange={(e) => setHeuresSemaine(e.target.value)} />
              </div>
              <div className="admin-eval-tf">
                <span className="admin-eval-tf-label" id="eval-series-label">
                  Séries
                </span>
                <span role="group" aria-labelledby="eval-series-label" className="conc-series">
                  <Stepper valeur={nombreSeries} min={1} max={26} nom="séries" onChange={setNombreSeries} />
                </span>
              </div>
              <div className={`admin-eval-tf${calculatriceSurlignee ? ' admin-eval-surligne' : ''}`}>
                <label htmlFor="eval-calculatrice">Calculatrice</label>
                <select id="eval-calculatrice" ref={selectCalculatrice} value={calculatrice} onChange={(e) => setCalculatrice(e.target.value as 'interdite' | 'autorisee')}>
                  <option value="interdite">Interdite</option>
                  <option value="autorisee">Autorisée</option>
                </select>
              </div>
            </>
          )}
          {connecte && (
            <div className="admin-eval-tf admin-eval-tf-ecole">
              {compte.ecoles.length > 1 ? (
                <>
                  <label htmlFor="eval-ecole">École</label>
                  <select id="eval-ecole" value={ecoleChoisie?.id ?? ''} onChange={(e) => choisirEcole(e.target.value)}>
                    {compte.ecoles.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nom}
                        {e.par_defaut ? ' (par défaut)' : ''}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <span className="admin-eval-tf-label">École</span>
                  {ecoleChoisie ? (
                    <span className="admin-eval-ecole-unique">{ecoleChoisie.nom}</span>
                  ) : (
                    <Link className="admin-eval-ecole-unique" to="/profil">
                      Ajouter mon école
                    </Link>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        {!estExercice && calculatrice === 'interdite' && generateursACalculatrice.length > 0 && (
          <p className="admin-eval-avertissement" role="note">
            Calculatrice interdite, mais ces exercices demandent une calculatrice par nature (valeurs décimales) : {generateursACalculatrice.join(' ; ')}.
          </p>
        )}
      </section>
      {!verrouille && (
        <p className="admin-eval-intro">
          Sont fonctionnels : tous les chapitres de 4e, de 5e (4h), de 5e (6h), de 6e (4h) et de 6e (6h). Pour ces cinq niveaux, la génération se fait désormais directement ici (aucune redirection), vrai/faux
          compris — sauf « Fonctions réciproques et cyclométriques » dont la banque vrai/faux reste sur plateforme-maths.
        </p>
      )}

      {chapitres.length === 0 && (
        <p className="admin-eval-indisponible">
          {verrouille
            ? "Ce chapitre n'a pas encore de feuille d'exercices disponible — revenez bientôt."
            : chapitresSlugs.length === 0
              ? 'Cochez au moins un chapitre ci-dessus.'
              : "Aucun des chapitres cochés n'est encore câblé côté plateforme-maths — revenez sur le chapitre pilote ci-dessus."}
        </p>
      )}

      {chapitres.length > 0 && (
        <>
          <div className="conc-grille">
            {/* ---------- Catalogue ---------- */}
            <section className="conc-catalogue" aria-label="Catalogue">
              <div className="conc-facons">
                <button type="button" className="conc-facons-tete" aria-expanded={faconsOuvertes} aria-controls="conc-facons-corps" onClick={() => setFaconsOuvertes((v) => !v)}>
                  <span>
                    <span className="conc-facons-titre">Façons de composer</span>
                    <span className="conc-facons-sous">Pas le temps de tout choisir ? L’outil remplit {estExercice ? 'la feuille' : estExamen ? "l'examen" : "l'évaluation"}, vous ajustez ensuite.</span>
                  </span>
                  <span className="conc-chevron" aria-hidden="true">
                    ▸
                  </span>
                </button>
                {faconsOuvertes && (
                  <div className="conc-facons-corps" id="conc-facons-corps">
                    <div className="conc-recettes">
                      {(
                        [
                          ['equilibree', estExercice ? 'Feuille équilibrée' : estExamen ? 'Examen équilibré' : 'Évaluation équilibrée', '≈ 6 exercices tirés sur tout le chapitre, des trois processus.'],
                          ['notions', 'Sur quelques notions', 'Vous cochez les notions, l’outil propose les exercices.'],
                          [
                            'evaluation',
                            estExamen ? 'Préparer l’examen' : 'Préparer l’évaluation',
                            estExamen
                              ? `Votre répartition d’examen : ${texteRepartition(false, repartition)} de ${dureeCibleComposer}\u00a0min.`
                              : `Vous choisissez les compétences ; le temps est partagé entre elles (≈\u00a0${dureeCibleComposer}\u00a0min).`,
                          ],
                          ['mesure', 'Sur mesure', 'Le catalogue complet, exercice par exercice.'],
                        ] as const
                      ).map(([id, titreFacon, texte]) => {
                        const carte = (
                          <button
                            key={id}
                            type="button"
                            className="conc-recette"
                            aria-pressed={faconActive === id}
                            onClick={() => {
                              setFaconActive(id)
                              if (id === 'mesure') {
                                setComposition(null)
                                champRecherche.current?.focus()
                              } else if (id !== 'notions') appliquerFacon(id)
                            }}
                          >
                            <span className="conc-recette-titre">{titreFacon}</span>
                            <span className="conc-recette-texte">{texte}</span>
                          </button>
                        )
                        if (id !== 'evaluation') return carte
                        const note = estExamen ? noteCarteRepartition(repartitionProf) : noteCarteCompetences(reglageCompetences)
                        return (
                          <div key={id} className="conc-recette-groupe">
                            {carte}
                            <button
                              type="button"
                              ref={boutonModifierRepartition}
                              className="conc-recette-modifier"
                              aria-expanded={reglageRepartitionOuvert}
                              aria-controls={estExamen ? 'conc-rep' : 'conc-comp'}
                              aria-label={estExamen ? `Modifier votre répartition d’examen (${texteRepartition(false, repartition)})` : `Choisir les compétences (${texteReglageCompetences(reglageCompetences)})`}
                              onClick={() => setReglageRepartitionOuvert((v) => !v)}
                            >
                              <span>
                                <span aria-hidden="true">⚙</span> {estExamen ? 'Modifier' : 'Compétences'}
                              </span>
                              {note ? <span className="conc-recette-note">{note}</span> : null}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                    {reglageRepartitionOuvert && !estExamen && (
                      <ReglageCompetences
                        reglage={reglageCompetences}
                        onChange={setReglageCompetences}
                        feuille={estExercice}
                        dureeCible={dureeCibleComposer}
                        presentes={processusComposables(contexteComposer('evaluation'))}
                        ou={generateursCarnet ? 'parmi les générateurs choisis dans le carnet' : undefined}
                        onPreparer={() => {
                          setFaconActive('evaluation')
                          appliquerFacon('evaluation')
                        }}
                        onFermer={() => {
                          setReglageRepartitionOuvert(false)
                          boutonModifierRepartition.current?.focus()
                        }}
                      />
                    )}
                    {reglageRepartitionOuvert && estExamen && (
                      <ReglageRepartition
                        rp={repartitionProf}
                        connecte={connecte}
                        dureeCible={dureeCibleComposer}
                        onPreparer={() => {
                          setFaconActive('evaluation')
                          appliquerFacon('evaluation')
                        }}
                        onFermer={() => {
                          setReglageRepartitionOuvert(false)
                          boutonModifierRepartition.current?.focus()
                        }}
                      />
                    )}
                    {faconActive === 'notions' && (
                      <div className="conc-notions">
                        <p className="conc-notions-titre">
                          Choisissez les notions <span>({notionsCochees.size} cochée{notionsCochees.size > 1 ? 's' : ''})</span>
                        </p>
                        <div className="conc-notions-grille" role="group" aria-label="Notions">
                          {chapitres.flatMap((c) =>
                            c.sections.map((s) => {
                              const lignesS = lignes.filter((l) => l.chapitreSlug === c.slug && l.sectionId === s.id)
                              const ps = processusDeLignes(lignesS, ligneUtilisable)
                              if (ps.length === 0) return null
                              const cle = cleSectionComposer(c.slug, s.id)
                              const cochee = notionsCochees.has(cle)
                              return (
                                <button
                                  key={cle}
                                  type="button"
                                  className="conc-notion"
                                  aria-pressed={cochee}
                                  onClick={() =>
                                    setNotionsCochees((prev) => {
                                      const n = new Set(prev)
                                      if (n.has(cle)) n.delete(cle)
                                      else n.add(cle)
                                      return n
                                    })
                                  }
                                >
                                  <span className="conc-notion-titre">
                                    {chapitres.length > 1 ? `${numeroRepere(c, ordreProf)}.` : ''}
                                    {prefixeNumeroPoint(numeroPointProf(c.slug, s))}{s.title}
                                  </span>
                                  <span className="conc-pastilles">{ps.map((p) => <Fragment key={p}>{pastille(p, true)}</Fragment>)}</span>
                                </button>
                              )
                            }),
                          )}
                        </div>
                        <button type="button" className="conc-bouton conc-bouton-principal" disabled={notionsCochees.size === 0} onClick={() => appliquerFacon('notions')}>
                          Proposer des exercices sur {notionsCochees.size > 1 ? `ces ${notionsCochees.size} notions` : 'cette notion'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                {composition && (
                  <p className="conc-composition" role="status">
                    <span>{composition.texte}</span>
                    <button
                      type="button"
                      className="admin-eval-lien-bouton"
                      onClick={() => {
                        setLignes(composition.avant)
                        setComposition(null)
                      }}
                    >
                      Annuler
                    </button>
                  </p>
                )}
              </div>

              <div className="conc-filtres">
                <label className="sr-only" htmlFor="conc-recherche">
                  Chercher une notion ou un générateur
                </label>
                <input
                  id="conc-recherche"
                  ref={champRecherche}
                  type="search"
                  className="conc-recherche"
                  placeholder="Notion ou générateur (ex. Chasles)"
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                />
                <div className="conc-processus" role="group" aria-label="Processus">
                  {(['tout', 1, 2, 3] as const).map((p) => (
                    <button key={p} type="button" className="conc-puce" aria-pressed={filtreProcessus === p} onClick={() => setFiltreProcessus(p)}>
                      {p === 'tout' ? (
                        'Tout'
                      ) : (
                        <>
                          {pastille(p, true)}
                          {LABEL_PROCESSUS[p]}
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {chapitres.map((chapitreCourant) => {
                const sectionsRendues = chapitreCourant.sections.map((s) => renduSection(chapitreCourant, s))
                const vides = chapitreCourant.sections.filter((s) => !lignes.some((l) => l.chapitreSlug === chapitreCourant.slug && l.sectionId === s.id && ligneUtilisable(l)))
                const aucune = sectionsRendues.every((x) => x === null)
                return (
                  <div className="conc-chapitre" key={chapitreCourant.slug}>
                    {chapitres.length > 1 && (
                      <h3 className="conc-chapitre-titre">
                        {numeroRepere(chapitreCourant, ordreProf)}. {chapitreCourant.title}
                      </h3>
                    )}
                    {sectionsRendues}
                    {aucune && <p className="conc-masque">{termes.length > 0 ? 'Aucune notion ni aucun générateur ne correspond à la recherche.' : 'Rien pour ce processus dans ce chapitre pour l’instant.'}</p>}
                    {vides.length > 0 && termes.length === 0 && (
                      <p className="conc-masque">Sans question pour l’instant : {vides.map((s) => `${prefixeNumeroPoint(numeroPointProf(chapitreCourant.slug, s))}${s.title}`).join(' · ')}.</p>
                    )}
                  </div>
                )
              })}
              <p className="conc-masque">Les pastilles disent ce qu’on trouve dans chaque point : 1 Connaître, 2 Appliquer, 3 Transférer.</p>
            </section>

            {/* ---------- Ma feuille / Mon évaluation / Mon examen ---------- */}
            <aside className="conc-panier" id="conc-panier" aria-label={nomPanier}>
              <div className="conc-panier-tete">
                <h2>{nomPanier}</h2>
                <button
                  type="button"
                  className="conc-bouton conc-tout-effacer"
                  disabled={totalNombre === 0}
                  aria-expanded={confirmerRemise === 'selection'}
                  title={totalNombre === 0 ? 'Rien à effacer' : 'Retirer toutes les questions choisies'}
                  onClick={() => setConfirmerRemise('selection')}
                >
                  Tout effacer
                </button>
                <button type="button" className="conc-bouton conc-bouton-discret conc-panier-fermer" onClick={() => setPanneauMobile(false)}>
                  Fermer
                </button>
              </div>
              {confirmerRemise === 'selection' && (
                <ConfirmationRemise
                  titre={`Retirer les ${nombreImprime} ${unite}${nombreImprime > 1 ? 's' : ''} choisi${estExercice ? '' : 'e'}${nombreImprime > 1 ? 's' : ''} ?`}
                  texte="Pour recommencer la conception à zéro. La mise en page, les consignes, l’école et le nom du document ne changent pas ; « Annuler » rend la sélection juste après."
                  oui="Tout effacer"
                  onOui={() => confirmerRemiseAZero('selection')}
                  onNon={() => setConfirmerRemise(null)}
                />
              )}
              {annulable?.ou === 'panier' && (
                <p className="conc-composition conc-annulable" role="status">
                  <span>{annulable.texte}</span>
                  <button type="button" className="admin-eval-lien-bouton" onClick={annulable.restaurer}>
                    Annuler
                  </button>
                </p>
              )}
              <div className="conc-chiffres">
                <div>
                  <b>{nombreImprime}</b>
                  <span>
                    {unite}
                    {nombreImprime > 1 ? 's' : ''}
                  </span>
                </div>
                <div>
                  <b>{totalNombre > 0 ? `≈ ${dureeEstimee}` : '—'}</b>
                  <span>minutes</span>
                </div>
                {textePlage && (
                  <div>
                    <b>{textePlage}</b>
                    <span>niveaux</span>
                  </div>
                )}
                {!estExercice && (
                  <div>
                    <b>{nombreFrPanneau(totalAffiche)}</b>
                    <span>points</span>
                  </div>
                )}
              </div>

              {estExercice ? (
                nombreImprime > 0 && (
                  <div className="conc-jauge-bloc">
                    <div className="conc-barre" aria-hidden="true">
                      {([1, 2, 3] as const).map((p) => questionsParProcessus[p - 1] > 0 && <span key={p} className={`conc-barre-p${p}`} style={{ flex: questionsParProcessus[p - 1] }} />)}
                    </div>
                    <p className="conc-legende">
                      {([1, 2, 3] as const).map((p) => (
                        <span key={p} className={`conc-legende-p${p}`}>
                          ● {LABEL_PROCESSUS[p]} {questionsParProcessus[p - 1]}
                        </span>
                      ))}
                    </p>
                  </div>
                )
              ) : (
                <>
                  {totalNombre > 0 && (
                    <div className="conc-jauge-bloc">
                      <p className="conc-jauge-titre">
                        <span>Durée estimée</span>
                        <b>
                          ≈ {dureeEstimee}
                          {dureeReference ? ` / ${dureeReference}` : ''} min
                        </b>
                      </p>
                      {dureeReference && (
                        <div className="conc-jauge" aria-hidden="true">
                          <span className={dureeEstimee > dureeReference ? 'conc-jauge-trop' : ''} style={{ width: `${Math.min(100, pct(dureeEstimee, dureeReference))}%` }} />
                        </div>
                      )}
                      {dureeReference && (
                        <p className="conc-legende">{estExamen ? 'Durée de l’examen saisie dans les options.' : 'Une période de 50 minutes.'}</p>
                      )}
                    </div>
                  )}
                  {totalNombre > 0 && (
                    <div className="conc-jauge-bloc">
                      <p className="conc-jauge-titre">
                        <span>{estExamen && modeTotalExamen === 'fixe' && totalExamen !== totalPoints ? 'Points des questions (avant mise à l’échelle)' : 'Points par processus'}</span>
                        <b>{nombreFrPanneau(totalPoints)} pts</b>
                      </p>
                      <div className="conc-barre" aria-hidden="true">
                        {([1, 2, 3] as const).map((p) => pointsParProcessus[p - 1] > 0 && <span key={p} className={`conc-barre-p${p}`} style={{ flex: pointsParProcessus[p - 1] }} />)}
                      </div>
                      <p className="conc-legende">
                        {([1, 2, 3] as const).map((p) => (
                          <span key={p} className={`conc-legende-p${p}`}>
                            ● {LABEL_PROCESSUS[p]} : {nombreFrPanneau(pointsParProcessus[p - 1])} pt{pointsParProcessus[p - 1] > 1 ? 's' : ''} ({pct(pointsParProcessus[p - 1], totalPoints)} %)
                            {dureesParProcessus[p - 1] > 0 && ` · ≈ ${Math.max(1, Math.round(dureesParProcessus[p - 1]))} min`}
                          </span>
                        ))}
                      </p>
                    </div>
                  )}
                  <div className="admin-eval-ajuster conc-ajuster">
                    {!(estExamen && modeTotalExamen === 'fixe') && (
                      <span className="admin-eval-ajuster-ligne">
                        <label htmlFor="eval-total-voulu">Total voulu</label>
                        <input
                          id="eval-total-voulu"
                          type="text"
                          autoComplete="off"
                          className="admin-eval-points-input"
                          value={totalVoulu}
                          placeholder="20"
                          disabled={estExamen && modeTotalExamen === 'fixe'}
                          aria-describedby="eval-ajuster-aide"
                          onChange={(e) => {
                            setTotalVoulu(normaliserSigneMoins(e.target.value))
                            setMessageAjustement(null)
                          }}
                        />
                        <button type="button" className="conc-bouton" onClick={() => ajusterAuTotal()} disabled={estExamen && modeTotalExamen === 'fixe'}>
                          Ajuster au total{lireTotal(normaliserSigneMoins(totalVoulu)).etat === 'ok' ? ` (${totalVoulu} pts)` : ''}
                        </button>
                      </span>
                    )}
                    <span id="eval-ajuster-aide" className={`admin-eval-aide${messageAjustement?.erreur ? ' admin-eval-aide-erreur' : ''}`} role={messageAjustement?.erreur ? 'alert' : 'status'}>
                      {estExamen && modeTotalExamen === 'fixe'
                        ? 'Total fixé par partie : les points sont déjà mis à l’échelle partie par partie à l’impression.'
                        : ((!messageAjustement?.processus ? messageAjustement?.texte : null) ?? 'Questions non verrouillées mises à l’échelle (demi-points) ; cadenas fermé = points gardés.')}
                    </span>
                    {!(estExamen && modeTotalExamen === 'fixe') && totalNombre > 0 && (
                      <fieldset className="conc-ajuster-competences">
                        <legend>Total par compétence</legend>
                        {([1, 2, 3] as const).map((p) => (
                          <div className="conc-ajuster-comp" key={p}>
                            <span className="conc-ajuster-comp-nom">
                              {pastille(p, true)}
                              {LABEL_PROCESSUS[p]} <b>{nombreFrPanneau(pointsParProcessus[p - 1])} pts</b>
                            </span>
                            <span className="admin-eval-ajuster-ligne">
                              <label className="sr-only" htmlFor={`eval-total-p${p}`}>
                                Total voulu — {LABEL_PROCESSUS[p]}
                              </label>
                              <input
                                id={`eval-total-p${p}`}
                                type="text"
                                autoComplete="off"
                                className="admin-eval-points-input"
                                value={totauxCompetence[p]}
                                placeholder={nombreFrPanneau(pointsParProcessus[p - 1])}
                                aria-describedby={`eval-total-p${p}-aide`}
                                onChange={(e) => {
                                  const v = normaliserSigneMoins(e.target.value)
                                  setTotauxCompetence((t) => ({ ...t, [p]: v }))
                                  if (messageAjustement?.processus === p) setMessageAjustement(null)
                                }}
                              />
                              <button type="button" className="conc-bouton" aria-label={`Ajuster le total ${LABEL_PROCESSUS[p]}`} onClick={() => ajusterAuTotal(p)}>
                                Ajuster
                              </button>
                            </span>
                            <span
                              id={`eval-total-p${p}-aide`}
                              className={`admin-eval-aide${messageAjustement?.processus === p && messageAjustement.erreur ? ' admin-eval-aide-erreur' : ''}`}
                              role={messageAjustement?.processus === p && messageAjustement.erreur ? 'alert' : 'status'}
                            >
                              {messageAjustement?.processus === p ? messageAjustement.texte : ''}
                            </span>
                          </div>
                        ))}
                        <p className="admin-eval-aide conc-ajuster-regle">
                          Chaque total ne règle que les questions de sa compétence : les autres ne bougent pas, le total général suit. « Ajuster au total » (au-dessus) met à l’échelle toutes
                          les compétences en gardant leurs proportions : le dernier réglage l’emporte.
                        </p>
                      </fieldset>
                    )}
                  </div>
                  {estExamen && partiesPanneau.length > 0 && (
                    <div className="conc-jauge-bloc">
                      <p className="conc-jauge-titre">
                        <span>Parties ({organisationExamen === 'chapitre' ? 'par chapitre' : 'par processus'})</span>
                        <b>{nombreFrPanneau(totalExamen)} pts</b>
                      </p>
                      <ul className="conc-parties">
                        {partiesPanneau.map((p) => (
                          <li key={p.cle}>
                            <span className="conc-partie-nom">
                              Partie {p.romain} · {p.titre}
                            </span>
                            <b>
                              {nombreFrPanneau(p.total)} pts{p.valeurFixee !== null && p.total !== p.somme ? <span className="conc-partie-somme"> (questions : {nombreFrPanneau(p.somme)})</span> : null}
                            </b>
                            <span className="conc-jauge" aria-hidden="true">
                              <span style={{ width: `${pct(p.total, totalExamen)}%` }} />
                            </span>
                            {p.message && (
                              <span className="admin-eval-aide admin-eval-aide-erreur" role="alert">
                                {p.message}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {entrees.length === 0 ? (
                <p className="conc-vide">Rien pour l’instant : choisissez une façon de composer, ou des exercices dans le catalogue.</p>
              ) : (
                <ol className="conc-liste" aria-label="Questions, dans l’ordre d’impression">
                  {entrees.map((e) => {
                    const { titre: t, detail } = titreEntree(e)
                    const numero = estExercice ? `Ex. ${e.premier}${e.dernier > e.premier ? `–${e.dernier}` : ''}` : `Q${e.premier}${e.dernier > e.premier ? `–${e.dernier}` : ''}`
                    return (
                      <Fragment key={e.cle}>
                        {e.partie && (
                          <li className="conc-liste-partie" aria-hidden="true">
                            Partie {e.partie.romain} · {e.partie.titre}
                          </li>
                        )}
                        <li className="conc-liste-item">
                          {pastille(e.processus)}
                          <span className="conc-liste-texte">
                            <b>{numero}</b> · {t}
                            {detail && <span className="conc-niv">{detail}</span>}
                          </span>
                          {!estExercice && <span className="conc-liste-points">{nombreFrPanneau(e.points)}</span>}
                          <button type="button" className="conc-retirer" aria-label={`Retirer ${estExercice ? "l'exercice" : 'la question'} ${e.premier} (${t})`} title="Retirer" onClick={() => retirerEntree(e)}>
                            ×
                          </button>
                        </li>
                      </Fragment>
                    )
                  })}
                </ol>
              )}

              <div className="conc-options-resume">
                <p>
                  <b>{estExercice ? 'Options' : 'Documents'} :</b> {resumeOptions.join(' · ')}
                  {!estExercice && lignesConsignes > 0 && (
                    <>
                      <br />
                      <b>Consignes en plus :</b> {lignesConsignes} ligne{lignesConsignes > 1 ? 's' : ''}
                    </>
                  )}
                  {estExamen && (
                    <>
                      <br />
                      <b>Examen :</b> parties {organisationExamen === 'chapitre' ? 'par chapitre' : 'par processus'} · total {modeTotalExamen === 'fixe' ? 'fixé par partie' : 'libre'}
                      {apercuHoraire.horaire ? ` · ${apercuHoraire.horaire}` : apercuHoraire.duree ? ` · ${apercuHoraire.duree}` : ''}
                    </>
                  )}
                </p>
                <button type="button" className="conc-lien" aria-expanded={optionsOuvertes} aria-controls="conc-options" onClick={() => setOptionsOuvertes((v) => !v)}>
                  {optionsOuvertes ? 'Fermer les options' : 'Modifier'}
                </button>
              </div>
              {optionsOuvertes && blocOptions}

              {!estExercice && nombreSeries > 1 && (
                <p className="conc-note">
                  {nombreSeries} versions anti-triche (A à {String.fromCharCode(64 + nombreSeries)}) — mêmes questions, exercices, vrai/faux et questions ouvertes indépendamment randomisés par série
                  quand c'est possible.
                </p>
              )}
              <div className="conc-actions">
                <button type="button" className="conc-bouton conc-bouton-principal conc-generer" onClick={genererEvaluation} disabled={genereEnCours}>
                  {libelleGenerer}
                </button>
                <span className="conc-actions-secondaires">
                  <button type="button" className="conc-bouton" onClick={() => void lancerApercu()} disabled={genereEnCours || totalNombre === 0}>
                    Aperçu
                  </button>
                  <button
                    type="button"
                    className="conc-bouton"
                    data-action="enregistrer"
                    onClick={() => enregistrerPlanCourant()}
                    disabled={!planCourant}
                    title={
                      planCourant
                        ? connecte
                          ? 'Enregistre le dernier tirage (mêmes exercices au rechargement) et une copie figée des documents, à voir et imprimer depuis Mes documents'
                          : 'Enregistre le dernier tirage (mêmes exercices au rechargement)'
                        : 'Générez la feuille (ou gardez un aperçu) d’abord : on enregistre un tirage précis.'
                    }
                  >
                    {connecte ? (
                      documentCourant?.lieu === 'coffre' ? (
                        <>
                          Enregistrer les modifications <span className="conc-bouton-precision">(nouvelle version)</span>
                        </>
                      ) : (
                        <>
                          Enregistrer dans mes documents <span className="conc-bouton-precision">(questions comprises)</span>
                        </>
                      )
                    ) : documentCourant?.lieu === 'navigateur' ? (
                      'Enregistrer les modifications'
                    ) : (
                      'Enregistrer dans ce navigateur'
                    )}
                  </button>
                  {documentCourant && planCourant && (
                    <button type="button" className="conc-bouton conc-bouton-discret" data-action="enregistrer-nouveau" onClick={() => enregistrerPlanCourant(true)}>
                      Enregistrer comme nouveau document
                    </button>
                  )}
                </span>
                {erreur && <p className="admin-gate-error">{erreur}</p>}
                {urlGeneree && (
                  <p className="admin-eval-lien">
                    Ouvert dans un nouvel onglet.{' '}
                    <a href={urlGeneree} target="_blank" rel="noopener noreferrer">
                      Rouvrir le lien
                    </a>
                    .
                  </p>
                )}
                {message && <p className="admin-eval-lien">{message}</p>}
                {avisPlan && (
                  <p className="admin-eval-lien" role="status">
                    {avisPlan}
                  </p>
                )}
              </div>
            </aside>
          </div>

          {/* Téléphone : barre fixée en bas, qui ouvre le panneau. */}
          <div className="conc-barre-mobile">
            <button type="button" className="conc-barre-ouvrir" aria-expanded={panneauMobile} aria-controls="conc-panier" onClick={() => setPanneauMobile((v) => !v)}>
              <span className="conc-barre-titre">
                {nomPanier} · {nombreImprime} {unite}
                {nombreImprime > 1 ? 's' : ''} <span aria-hidden="true">{panneauMobile ? '▾' : '▴'}</span>
              </span>
              <span className="conc-barre-detail">
                {totalNombre > 0 ? `≈ ${dureeEstimee} min` : 'rien de choisi'}
                {textePlage ? ` · niveaux ${textePlage.replace('–', ' à ')}` : ''}
                {!estExercice && totalNombre > 0 ? ` · ${nombreFrPanneau(totalAffiche)} pts` : ''}
              </span>
            </button>
            <button type="button" className="conc-bouton conc-bouton-principal" onClick={genererEvaluation} disabled={genereEnCours}>
              {genereEnCours ? '…' : 'Générer'}
            </button>
          </div>
          {panneauMobile && <div className="conc-voile" onClick={() => setPanneauMobile(false)} aria-hidden="true" />}

          {planCourant && documents.length > 0 && genereLocalementCompte !== null && (
            <div className="admin-eval-documents" ref={blocDocuments}>
              <h3>{planCourant.remediation ? planCourant.entete.titre : 'Documents générés'}</h3>
              <ul>
                {documents.map((doc) => (
                  <li key={doc.suffixe}>
                    <span className="admin-eval-documents-nom">{doc.libelle}</span>
                    <span className="admin-eval-documents-actions">
                      <button type="button" onClick={() => ouvrirDocument(doc, false)}>
                        Ouvrir
                      </button>
                      <button type="button" onClick={() => declencherTelechargement(blobNomme(doc), nomFichier(doc))}>
                        Télécharger
                      </button>
                      <button type="button" onClick={() => ouvrirDocument(doc, true)}>
                        Imprimer / PDF
                      </button>
                      {(doc.type === 'enonce' || doc.type === 'corrige' || doc.type === 'grille') && doc.serieLettre && (
                        <button
                          type="button"
                          onClick={() => void telechargerWord(doc.serieLettre!, doc.type === 'enonce' ? 'copie' : doc.type === 'corrige' ? 'corrige' : 'grille')}
                          disabled={genereEnCours}
                        >
                          Word
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="admin-eval-documents-pied">
                <button type="button" onClick={() => toutTelecharger(documents)}>
                  Tout télécharger
                </button>
                <button type="button" onClick={() => enregistrerPlanCourant()}>
                  {documentCourant ? 'Enregistrer les modifications' : connecte ? 'Enregistrer dans mes documents (questions comprises)' : 'Enregistrer dans ce navigateur'}
                </button>
                <button type="button" onClick={exporterPlanJson}>
                  Exporter la configuration (JSON)
                </button>
              </p>
              {codesDuPlan(planCourant).length > 0 && (
                <p className="admin-eval-codes">
                  Codes des exercices :{' '}
                  {codesDuPlan(planCourant)
                    .map((c) => `${planCourant.series.length > 1 ? `${c.serie} ` : ''}${c.generatorId} ${c.code}`)
                    .join(' · ')}
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* Enregistrements, import et historique (avec la feuille de remédiation). */}
      <details className="admin-eval-enregistrees" id="remediation" ref={detailsEnregistrements}>
        <summary>
          Enregistrements, import et historique ({listeEnregistrements.length} enregistrement{listeEnregistrements.length > 1 ? 's' : ''}
          {connecte ? ' dans vos documents' : ''})
        </summary>
        {connecte && locauxAImporter.length > 0 && (
          <p className="admin-eval-documents-pied">
            <button type="button" onClick={() => void importerLocaux()}>
              Importer dans mes documents les {locauxAImporter.length} enregistrement{locauxAImporter.length > 1 ? 's' : ''} de ce navigateur
            </button>
          </p>
        )}
        {listeEnregistrements.length > 0 ? (
          <ul>
            {listeEnregistrements.map((e) => (
              <li key={e.id} className={remediationId === e.id ? 'admin-eval-enregistree-ouverte' : undefined}>
                <span>
                  {e.nom}{' '}
                  <span className="admin-eval-variante-label">
                    — {new Date(e.enregistreLe).toLocaleDateString('fr-BE')}
                    {e.plan.remediation ? ' · remédiation' : e.plan.series.length > 1 ? ` · séries ${e.plan.series.map((s) => s.lettre).join(', ')}` : ''}
                  </span>
                </span>
                <span className="admin-eval-documents-actions">
                  <button type="button" onClick={() => chargerPlan(e.plan, { id: e.id, lieu: connecte ? 'coffre' : 'navigateur', titre: e.nom, modifie: e.enregistreLe })}>
                    Recharger (mêmes exercices)
                  </button>
                  {!e.plan.remediation && (
                    <button type="button" className={remediationId === e.id ? 'admin-eval-bouton-actif' : undefined} aria-expanded={remediationId === e.id} onClick={() => ouvrirRemediation(e)}>
                      Feuille de remédiation
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!connecte || window.confirm(`Supprimer « ${e.nom} » de votre coffre ?`)) void supprimerEnregistrement(e.id)
                    }}
                  >
                    Supprimer
                  </button>
                </span>
                {remediationId === e.id && (
                  <div className="admin-eval-remediation">
                    <h4>Feuille de remédiation — {titreRemediation(e)}</h4>
                    <p className="admin-eval-variante-label">
                      Cochez les questions à retravailler (numéros de la copie de la série A) : chaque exercice revient avec d'autres nombres, même type et mêmes réglages ; le corrigé est en fin
                      de feuille et un QR code renvoie au générateur avec les aides.
                    </p>
                    <fieldset className="admin-eval-choix">
                      <legend>Questions de l'évaluation</legend>
                      {questionsRemediables(e.plan).map((q) => (
                        <label className="admin-eval-choix-item" key={q.numero}>
                          <input
                            type="checkbox"
                            checked={remediationCochees.has(q.numero)}
                            onChange={(ev) => {
                              const suivant = new Set(remediationCochees)
                              if (ev.target.checked) suivant.add(q.numero)
                              else suivant.delete(q.numero)
                              setRemediationCochees(suivant)
                            }}
                          />
                          <span className="admin-eval-choix-texte">
                            <span className="admin-eval-choix-titre">
                              Question {q.numero} — <RichText text={q.titre} /> ({q.nomProcessus})
                            </span>
                            <span className="admin-eval-choix-enonce">
                              <RichText text={q.detail} />
                            </span>
                            {q.memeQuestion && <span className="admin-eval-choix-longueur">Même question reprise une fois (pas d'autre tirage possible)</span>}
                          </span>
                        </label>
                      ))}
                    </fieldset>
                    <div className="admin-eval-remediation-options">
                      <span className="admin-eval-remediation-nombre">
                        Exercices par question
                        <Stepper valeur={remediationNombre} min={1} max={6} nom="exercices par question" onChange={setRemediationNombre} />
                      </span>
                      <label>
                        <input type="checkbox" checked={remediationAmenagee} onChange={(ev) => setRemediationAmenagee(ev.target.checked)} /> Version aménagée en plus
                      </label>
                    </div>
                    <button type="button" className="admin-gate-submit" disabled={genereEnCours || remediationCochees.size === 0} onClick={() => void creerRemediation(e)}>
                      {genereEnCours ? 'Création en cours…' : 'Créer la feuille'}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-eval-variante-label">{connecte ? (coffre === null ? 'Chargement de vos documents…' : 'Aucun enregistrement dans vos documents.') : 'Aucun enregistrement dans ce navigateur.'}</p>
        )}
        <p className="admin-eval-documents-pied">
          <button type="button" onClick={() => entreeImport.current?.click()}>
            Importer une configuration (JSON)
          </button>
          <input
            ref={entreeImport}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void importerPlanJson(f)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={() => {
              effacerHistorique()
              setNombreHistorique(0)
            }}
          >
            Effacer l'historique ({nombreHistorique} exercice{nombreHistorique > 1 ? 's' : ''} déjà tiré{nombreHistorique > 1 ? 's' : ''})
          </button>
        </p>
        <p className="admin-eval-variante-label">
          L'historique évite de redonner un exercice déjà imprimé depuis ce navigateur : un tirage identique est automatiquement retiré.
          {connecte && (
            <>
              {' '}
              Renommer, dupliquer, partager : <Link to="/coffre">Mes documents</Link>.
            </>
          )}
        </p>
      </details>

      {exemplesOuverts && panneauExemples(exemplesOuverts)}

      {apercu && (
        <ApercuDocument
          titre={titreEffectif}
          documents={apercu.docs}
          enCours={apercu.enCours}
          erreur={apercu.erreur}
          onFermer={fermerApercu}
          onAutreTirage={() => void lancerApercu()}
          onGarder={garderApercu}
        />
      )}
    </div>
  )
}
