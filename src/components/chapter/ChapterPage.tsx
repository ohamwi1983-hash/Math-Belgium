import { pointActuel } from '../../lib/correspondancePoints'
import { Suspense, lazy, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { ChapterContent, ChapterSection } from '../../content/types'
import { RecapFinal } from './RecapFinal'
import { Formulaire } from './Formulaire'
import { ExerciseGeneratorSection } from './ExerciseGeneratorSection'
import { ExportSection } from './ExportSection'
import { OutilsChapitre } from './OutilsChapitre'
import { ColonneDroite, ContenuEtape, CarteAToi, Essentiel } from './ContenuEtape'
import type { BlocEntrainement, Panneau } from './ContenuEtape'
import { DesignationPassage, useDesignation } from './designationPassage'
import { BarreProgression, BlocReprendre, LienVue, ListeEtapes, OngletsChapitre, pointsNumerotes, texteRangPoint } from './CarteChapitre'
import type { Aller, Vue } from './CarteChapitre'
import { ReviserVue } from './ReviserVue'
import { CeChapitreUtilise, EtapeUtilise } from './Prerequis'
import { PanneauModal } from './PanneauModal'
import { Icone } from './Icones'
import { dureeEtape, insecables, lireEtatsCartes, minusculeInitiale, pointAReprendre, titreCourt, useParcours } from '../../lib/parcoursChapitre'
import { EVENEMENT_SUIVI, lireEssais } from '../../lib/suiviEssais'
import { useEssais } from '../../lib/useEssais'
import { etatGenerateur } from '../../lib/guideEleve'
import type { EtatParcours } from '../../lib/parcoursChapitre'
import { suiviChapitre } from '../../lib/suiviChapitres'
import { FinEtape } from './FinEtape'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { numeroAffiche, numeroDuSite, useOrdreChapitres, useOrdreDuSite } from '../../lib/ordreChapitres'
import { chapitreDuSite, masquesSignales, prefixeNumero, useOrdrePointsDuSite } from '../../lib/ordrePoints'
import { BoutonLecture } from '../lecture/BoutonLecture'
import { EcouterEtape } from '../lecture/BoutonEcouter'
import { FournisseurMotsDuCours, SansMotsDuCours } from '../motsDuCoursContexte'
import { HoteMotsDuCours } from './MotsDuCours'
import { useRamenerExercice } from '../../lib/retourGenerateur'
import { clePoint, ecouterPasCompris, lirePasCompris, oublierPasCompris, sectionsPasComprises } from '../../lib/pasCompris'
import { useEstAdmin, useModeCorrection } from '../../lib/modeCorrection'
import { CorrectionActive, HoteCorrection, RangeeEntree, TexteCorrigeable, TroisPhrasesCorrection, useRaccourciCorrection } from '../correction/accroche'

/** « Avant de commencer : qu'est-ce qu'un vecteur ? » → « Qu'est-ce qu'un vecteur ? » (le bouton
 * porte déjà « Avant de commencer »). */
/** Lanceur du mode « Projeter en classe » (vue `#projeter`, professeur connecté) : chargé à la demande,
 * jamais rendu sans ce fragment (donc absent de la page pré-rendue). */
const LanceurProjection = lazy(() => import('../projection/LanceurProjection'))
/** « Je n'ai pas compris ce point » : panneau chargé à la première ouverture (jamais au pré-rendu). */
const PanneauPasCompris = lazy(() => import('./PanneauPasCompris'))

function titreIntro(t: string): string {
  const reste = t.replace(/^Avant de commencer\s*[:—–-]\s*/i, '')
  return insecables(reste.charAt(0).toUpperCase() + reste.slice(1))
}

function decoder(fragment: string): string {
  try {
    return decodeURIComponent(fragment)
  } catch {
    return fragment
  }
}

/**
 * Gabarit unique partagé par tous les chapitres. Un chapitre est entièrement défini par ses
 * données (`ChapterContent`) — voir CLAUDE.md, section "Gabarit ChapterPage".
 *
 * Parcours « une étape par écran » (téléphone d'abord) sur UNE seule route `/{niveau}/{chapitre}` :
 * la vue est choisie par le fragment de l'URL — aucun → carte du chapitre (onglet Apprendre),
 * `#<sectionId>` → l'étape (les liens `…#sectionId` existants ouvrent donc la bonne étape),
 * `#reviser` / `#entrainer` → onglets Réviser / S'entraîner. Chaque changement de vue passe par
 * l'historique (React Router) : « retour » ramène à la vue précédente.
 *
 * TOUT le chapitre reste dans le DOM (depuis le 12/12/2026, dans l'ordre de la vue « Mon ordre des points » : professeur
 * connecté ou élève avec le code ; visiteur et pré-rendu : l'ordre du site), avec le balisage d'avant (en-tête, intro,
 * sections, « Ce qu'il faut retenir », formulaire) : la vue courante ne fait que MASQUER à l'écran
 * ce qui n'en fait pas partie (`.parcours[data-vue]`, règles `@media screen` de `index.css`). D'où :
 * - pré-rendu (SEO) : `dist/{route}/index.html` contient le texte de toutes les sections, sans
 *   page spéciale pour les robots ni contenu différent de celui des visiteurs ;
 * - impression (Ctrl+P, menu « Imprimer ») et export HTML : inchangés — ils voient le même DOM,
 *   toutes les règles du parcours étant limitées à l'écran et à un ancêtre (`.chapter-layout`)
 *   situé hors de `.page`, le seul nœud cloné par l'export ;
 * - tout ce qui n'existe qu'à l'écran (carte, onglets, tiroirs, cartes « Manipuler »/« À toi »,
 *   barre du bas, essentiel, Réviser) porte `no-export`.
 */
export function ChapterPage({ chapter, impression = false }: { chapter: ChapterContent; /** Source cachée du panneau « Imprimer le chapitre » (professeur) : jamais de mode correction. */ impression?: boolean }) {
  const location = useLocation()
  const navigate = useNavigate()
  // Redécoupage d'un chapitre (`lib/correspondancePoints.ts`) : une ancienne adresse `#ancienPoint` (lien gardé, QR,
  // Smartschool, carnet) ouvre son héritier principal ; l'adresse est remplacée juste après (effet plus bas).
  const fragmentBrut = decoder(location.hash.slice(1))
  const fragment = (fragmentBrut && pointActuel(chapter, fragmentBrut)) || fragmentBrut
  // Mode correction (administrateur seul, 0018) : rien de plus pour les autres (pas de code chargé, même DOM).
  const admin = useEstAdmin()
  const modeCorrectionDemande = useModeCorrection() && !impression
  // « Mon ordre des points » (0023, renumérotation du 12/12/2026) : la page suit l'ordre ET les numéros du professeur
  // connecté — points masqués gardés, signalés, sans numéro, jamais imprimés (`no-export`) — ou de la classe de l'élève qui
  // a le code — points masqués retirés (une adresse `#idMasque` retombe sur la carte) ; renvois du texte (`[[#…]]`)
  // recalculés. Le DOM (impression, export) suit la vue ; visiteur et pré-rendu : le chapitre tel quel, ordre du site.
  // Mode correction (administrateur) : le texte du code, sans réglage (les cibles et empreintes restent celles du site).
  const sitePoints = useOrdrePointsDuSite()
  const sansReglage = admin && modeCorrectionDemande
  const chapitreVue = useMemo(() => (sansReglage ? chapter : chapitreDuSite(chapter, sitePoints)), [chapter, sitePoints, sansReglage])
  const masques = useMemo(() => (sansReglage ? new Set<string>() : masquesSignales(chapter, sitePoints)), [chapter, sitePoints, sansReglage])
  const sections = chapitreVue.sections
  const indexEtape = sections.findIndex((s) => s.id === fragment)
  const etape = indexEtape >= 0 ? sections[indexEtape] : null
  const vue: Vue = etape ? 'etape' : fragment === 'reviser' ? 'reviser' : fragment === 'entrainer' ? 'entrainer' : fragment === 'projeter' ? 'projeter' : 'carte'
  const large = useMediaQuery('(min-width: 1200px)')
  const { ordre } = useOrdreChapitres()
  const numeroImprime = numeroAffiche(chapter, ordre)
  // À l'écran (11/12/2026) : numéro du professeur connecté, ou de la classe de l'élève, sinon celui du site ;
  // `null` = « Ne pas numéroter » (niveau seul).
  const numeroEcran = numeroDuSite(chapter, useOrdreDuSite().ordre)
  const colonneDroite = large && vue === 'etape'
  const { etat: etatParcours, ouvrir, marquer: marquerParcours } = useParcours(chapter)
  // Progression comptée sur les points montrés (l'élève avec le code ne compte pas un point masqué).
  const etat = useMemo(() => (sections === chapter.sections ? etatParcours : { ...etatParcours, lues: etatParcours.lues.filter((id) => sections.some((x) => x.id === id)) }), [etatParcours, sections, chapter.sections])
  const modeCorrection = modeCorrectionDemande
  useRaccourciCorrection(admin && !impression)
  const correction = useMemo(() => (modeCorrection ? { niveau: chapter.levelSlug, slug: chapter.slug } : null), [modeCorrection, chapter.levelSlug, chapter.slug])
  // « Je n'ai pas compris ce point » (29/11/2026) : points gardés « pas encore compris » sur l'appareil.
  const [pasCompris, setPasCompris] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    const relire = () => setPasCompris(sectionsPasComprises(lirePasCompris(), chapter.levelSlug, chapter.slug))
    relire()
    return ecouterPasCompris(relire)
  }, [chapter.levelSlug, chapter.slug])
  // Marquer « compris » (barre, fin du point, panneau) retire aussi le point des « pas encore compris ».
  const marquer = useCallback(
    (id: string, lue: boolean) => {
      marquerParcours(id, lue)
      if (lue) oublierPasCompris(clePoint(chapter.levelSlug, chapter.slug, id))
    },
    [marquerParcours, chapter.levelSlug, chapter.slug],
  )
  const [panneauPasCompris, setPanneauPasCompris] = useState(false)
  const [panneauPasComprisCharge, setPanneauPasComprisCharge] = useState(false)
  // « Réessayer les aides » : le panneau s'ouvre sur la liste des passages gardés du point (s'il y en a).
  const [departListe, setDepartListe] = useState(false)
  // « Touche le passage dans la page » : repères posés dans le point affiché (voir `designationPassage.ts`).
  const [designation, setDesignation] = useState(false)
  const ouvrirPasCompris = useCallback(() => {
    setPanneauPasComprisCharge(true)
    setPanneauPasCompris(true)
  }, [])
  const [introOuverte, setIntroOuverte] = useState(false)
  const [panneau, setPanneau] = useState<Panneau | null>(null)
  const durees = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, dureeEtape(s.blocks)])), [sections])
  // Étapes « à revoir » (même règle que Ma progression : essais des générateurs et cartes « À revoir »),
  // relues quand un essai est noté (autre onglet compris). Rien au pré-rendu (aucun essai).
  const [versionSuivi, setVersionSuivi] = useState(0)
  useEffect(() => {
    const relire = () => setVersionSuivi((v) => v + 1)
    window.addEventListener(EVENEMENT_SUIVI, relire)
    window.addEventListener('storage', relire)
    return () => {
      window.removeEventListener(EVENEMENT_SUIVI, relire)
      window.removeEventListener('storage', relire)
    }
  }, [])
  const aRevoir = useMemo(
    () => new Set(suiviChapitre(chapter, lireEssais(), etat, lireEtatsCartes(chapter), titreCourt).etapes.flatMap((e) => (e.section && e.ton === 'retravailler' ? [e.section.id] : []))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapter, etat, versionSuivi, fragment],
  )

  const aller: Aller = useCallback(
    (cible) => {
      if ((cible ?? '') === fragment) return
      navigate({ pathname: location.pathname, search: location.search, hash: cible ? `#${cible}` : '' })
    },
    [navigate, location.pathname, location.search, fragment],
  )

  // Changement de vue : haut de page ; après une navigation dans le parcours, focus sur le titre
  // de l'étape (lecteurs d'écran, clavier). Pas au premier affichage.
  const dejaAffiche = useRef(false)
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (dejaAffiche.current && etape) {
      document.getElementById(etape.id)?.querySelector<HTMLElement>('.section-title')?.focus({ preventScroll: true })
    }
    dejaAffiche.current = true
  }, [fragment]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (etape) ouvrir(etape.id)
  }, [etape, ouvrir])

  // Ancienne adresse d'un point redécoupé : remplacée par celle du point actuel (sans entrée d'historique en plus).
  useEffect(() => {
    if (fragment !== fragmentBrut) navigate({ pathname: location.pathname, search: location.search, hash: `#${fragment}` }, { replace: true })
  }, [fragment, fragmentBrut, location.pathname, location.search, navigate])

  // Retour depuis un générateur par son « ‹ » (liste des exercices ou point du cours, état `{ exercice }`) : la carte
  // de ce générateur est ramenée à l'écran et entourée brièvement — après le `scrollTo(0, 0)` ci-dessus.
  useRamenerExercice()

  // Changement de point : le panneau se ferme.
  useEffect(() => {
    setPanneauPasCompris(false)
    setDesignation(false)
  }, [fragment])
  // « Réessayer les aides » (Ma progression) : `?aides=1#section` ouvre le panneau — sur la liste des passages gardés du
  // point s'il y en a —, puis l'adresse est nettoyée.
  useEffect(() => {
    if (!etape || new URLSearchParams(location.search).get('aides') !== '1') return
    setDepartListe(true)
    ouvrirPasCompris()
    const p = new URLSearchParams(location.search)
    p.delete('aides')
    const reste = p.toString()
    navigate({ pathname: location.pathname, search: reste ? `?${reste}` : '', hash: location.hash }, { replace: true })
  }, [etape, location.search, location.pathname, location.hash, navigate, ouvrirPasCompris])

  return (
    // « Mots du cours » (français simple) : soulignés dans le texte du cours si le chapitre a un lexique.
    <FournisseurMotsDuCours lexique={chapitreVue.lexique}>
    <DesignationPassage.Provider value={designation}>
    <CorrectionActive.Provider value={correction}>
    <div className={`chapter-layout parcours chapter-${chapter.slug}`} data-vue={vue} {...(correction ? { 'data-correction': '' } : {})}>
      {correction && (
        <Suspense fallback={null}>
          <HoteCorrection chapter={chapter} />
        </Suspense>
      )}
      {etape && <EnteteEtape chapter={chapitreVue} index={indexEtape} aller={aller} />}

      {etape && (
        <aside className="parcours-cote no-export" aria-label="Le chapitre">
          <LienVue cible={null} aller={aller} className="cote-titre">
            <span className="eyebrow">{numeroEcran === null ? chapter.level : `${chapter.level} · chapitre ${numeroEcran}`}</span>
            <span className="cote-nom">{chapter.title}</span>
          </LienVue>
          <OngletsChapitre vue={vue} aller={aller} prefixe="cote" />
          <BarreProgression lues={etat.lues.length} total={sections.length} />
          <ListeEtapes chapter={chapitreVue} etat={etat} courante={etape.id} durees={durees} aller={aller} variante="cote" aRevoir={aRevoir} pasCompris={pasCompris} masques={masques} />
          <OutilsChapitre chapter={chapter} />
        </aside>
      )}

      <div className="page chapter-main">
        <header className="chapter-head">
          <p className="eyebrow">
            {/* À l'écran : numéro du site, ou celui du professeur connecté / de la classe de l'élève (« Mon ordre des
                chapitres », 11/12/2026) ; imprimé / exporté, le niveau seul ou le numéro du professeur connecté qui a
                rangé ses chapitres (`lib/ordreChapitres.ts`). */}
            <span className="ecran-seul">{numeroEcran === null ? chapter.level : `${chapter.level} — Chapitre ${numeroEcran}`}</span>
            <span className="impression-seule">{numeroImprime === null ? chapter.level : `${chapter.level} — Chapitre ${numeroImprime}`}</span>
          </p>
          <h1 className="chapter-title">{chapter.title}</h1>
          <p className="chapter-lede">
            <SansMotsDuCours>
              <TexteCorrigeable text={chapitreVue.lede} cible="lede" />
            </SansMotsDuCours>
          </p>
        </header>

        {vue === 'projeter' && (
          <Suspense fallback={null}>
            <LanceurProjection chapter={chapter} aller={aller} />
          </Suspense>
        )}

        <BlocReprendre chapter={chapitreVue} etat={etat} aller={aller} durees={durees} />
        <OngletsChapitre vue={vue} aller={aller} prefixe="page" className="onglets-page" />
        <SansMotsDuCours>
          <CeChapitreUtilise chapter={chapitreVue} />
        </SansMotsDuCours>

        {chapitreVue.intro && (
          <section className={`chapter-section intro-section${introOuverte ? ' intro-ouverte' : ''}`}>
            <button type="button" className="intro-bascule no-export" aria-expanded={introOuverte} onClick={() => setIntroOuverte((o) => !o)}>
              <span>
                <span className="intro-avant">Avant de commencer</span>
                <span className="intro-nom">{titreIntro(chapitreVue.intro.title)}</span>
              </span>
              <span className="tiroir-signe" aria-hidden="true">
                {introOuverte ? '−' : '+'}
              </span>
            </button>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              {chapitreVue.intro.title}
            </h2>
            <ContenuEtape blocks={chapitreVue.intro.blocks} actif={vue === 'carte' && introOuverte} colonneDroite={false} ouvrirPanneau={setPanneau} />
          </section>
        )}

        <div id="panneau-apprendre" className="parcours-carte no-export" role="tabpanel" aria-labelledby="page-onglet-apprendre">
          <ListeEtapes chapter={chapitreVue} etat={etat} courante={etat.derniere !== null || etat.lues.length > 0 ? (pointAReprendre(chapitreVue, etat)?.id ?? null) : null} durees={durees} aller={aller} variante="carte" aRevoir={aRevoir} pasCompris={pasCompris} masques={masques} />
          <p className="ge-legende">
            <span aria-hidden="true">✓</span> = point marqué « J’ai compris ». Les points « à revoir » d’après tes exercices ou tes cartes « Teste-toi » sont marqués en orange.
            {pasCompris.size > 0 && (
              <>
                {' '}
                <span className="ge-pill ge-pill-pas-compris">pas encore compris</span> = ce que tu as dit à la fin du point.
              </>
            )}
          </p>
          <div className="carte-outils">
            <OutilsChapitre chapter={chapter} />
          </div>
        </div>

        {sections.map((s, i) => {
          // DOM dans l'ordre montré (« Mon ordre des points ») : papier du professeur dans son ordre, sans ses points masqués.
          return (
          <EtapeSection
            key={s.id}
            section={s}
            actif={etape === s}
            precedente={i > 0 ? sections[i - 1] : undefined}
            suivante={i >= 0 ? sections[i + 1] : undefined}
            masque={masques.has(s.id)}
            duree={durees[s.id]}
            lue={etat.lues.includes(s.id)}
            marquer={marquer}
            aller={aller}
            colonneDroite={colonneDroite}
            ouvrirPanneau={setPanneau}
            onPasEncore={ouvrirPasCompris}
            admin={admin}
          />
          )
        })}

        <ReviserVue chapter={chapitreVue} aller={aller} etat={etat} />
        <RecapFinal recap={chapitreVue.recap} />
        <SansMotsDuCours>
          <Formulaire formulaire={chapitreVue.formulaire} chapter={chapter} />
        </SansMotsDuCours>
        <ExportSection chapter={chapter} />
        <EntrainerVue chapter={chapitreVue} documents={chapter} aller={aller} etat={etat} />
      </div>

      {colonneDroite && etape && (
        <aside className="parcours-droite no-export" aria-label="Manipuler et s'entraîner">
          <ColonneDroite blocks={etape.blocks} ouvrirPanneau={setPanneau} />
        </aside>
      )}

      <PanneauModal panneau={panneau} fermer={() => setPanneau(null)} />
      {etape && panneauPasComprisCharge && (
        <Suspense fallback={null}>
          <PanneauPasCompris
            key={etape.id}
            ouvert={panneauPasCompris}
            fermer={() => {
              setPanneauPasCompris(false)
              setDesignation(false)
              setDepartListe(false)
            }}
            departListe={departListe}
            designer={setDesignation}
            chapter={chapitreVue}
            section={etape}
            onCompris={() => marquer(etape.id, true)}
          />
        </Suspense>
      )}
      <HoteMotsDuCours chapter={chapitreVue} aller={aller} />
    </div>
    </CorrectionActive.Provider>
    </DesignationPassage.Provider>
    </FournisseurMotsDuCours>
  )
}

/** En-tête collant d'une étape (téléphone, tablette) : bouton carte, « titre · étape n / N ». */
function EnteteEtape({ chapter, index, aller }: { chapter: ChapterContent; index: number; aller: Aller }) {
  const total = chapter.sections.length
  const section = chapter.sections[index]
  const numerotes = pointsNumerotes(chapter.sections)
  return (
    <div className="etape-entete no-export">
      <LienVue cible={null} aller={aller} className="etape-carte" aria-label="Carte du chapitre">
        <Icone nom="menu" />
      </LienVue>
      <div className="etape-entete-texte">
        <p>
          {chapter.title} · {texteRangPoint(section, numerotes)}
        </p>
        <div className="barre" aria-hidden="true">
          <span style={{ width: `${(100 * (index + 1)) / total}%` }} />
        </div>
      </div>
      <BoutonLecture variante="etape" />
    </div>
  )
}

function EtapeSection({
  section,
  actif,
  precedente,
  suivante,
  duree,
  lue,
  marquer,
  aller,
  colonneDroite,
  ouvrirPanneau,
  onPasEncore,
  admin,
  masque = false,
}: {
  section: ChapterSection
  /** « Mon ordre des points » : point masqué pour les élèves (professeur connecté seulement : signalé). */
  masque?: boolean
  actif: boolean
  precedente?: ChapterSection
  suivante?: ChapterSection
  duree: number
  lue: boolean
  marquer: (id: string, lue: boolean) => void
  aller: Aller
  colonneDroite: boolean
  ouvrirPanneau: (p: Panneau) => void
  onPasEncore: () => void
  admin: boolean
}) {
  const designation = useDesignation() && actif
  const correction = useContext(CorrectionActive)
  return (
    <section className={`chapter-section${actif ? ' etape-active' : ''}${masque ? ' no-export' : ''}`} id={section.id}>
      <div className="section-head">
        {section.number > 0 ? (
          <span className="section-num">{section.number}</span>
        ) : (
          <span className="section-num section-num-masque" title="Point masqué pour vos élèves : sans numéro">
            <span aria-hidden="true">–</span>
            <span className="sr-only">Point masqué, sans numéro :</span>
          </span>
        )}
        <h2 className="section-title" tabIndex={-1}>
          {section.title}
        </h2>
      </div>
      <p className="etape-meta no-export">
        <span className="etape-meta-num">{section.number > 0 ? `Point ${section.number}` : 'Point masqué, sans numéro'} · </span>≈ {duree} min
        {precedente && <> · tu as vu : {minusculeInitiale(titreCourt(precedente))}</>}
      </p>
      {masque && (
        <p className="etape-masquee no-export" role="note">
          Masqué pour vos élèves : ceux qui ont le code de la classe ne voient pas ce point (Réglages › Mon ordre des chapitres › Ordre des points).
        </p>
      )}
      {actif &&
        (admin ? (
          <RangeeEntree>
            <EcouterEtape numero={section.number || 'masqué'} />
          </RangeeEntree>
        ) : (
          <EcouterEtape numero={section.number || 'masqué'} />
        ))}
      <div className="section-body">
        {section.kicker && <p className="section-kicker">{section.kicker}</p>}
        {section.essentiel && section.essentiel.length > 0 && <Essentiel phrases={section.essentiel} repere={designation ? -1 : undefined} section={section} />}
        {correction && actif && (
          <Suspense fallback={null}>
            <TroisPhrasesCorrection section={section} />
          </Suspense>
        )}
        <SansMotsDuCours>
          <EtapeUtilise section={section} />
        </SansMotsDuCours>
        <ContenuEtape blocks={section.blocks} actif={actif} colonneDroite={colonneDroite && actif} ouvrirPanneau={ouvrirPanneau} />
      </div>
      {actif && <FinEtape section={section} suivante={suivante} aller={aller} lue={lue} onCompris={() => marquer(section.id, true)} onPasEncore={onPasEncore} />}
      {actif && <NavEtape section={section} precedente={precedente} suivante={suivante} lue={lue} marquer={marquer} aller={aller} />}
    </section>
  )
}

/**
 * Barre « ‹ n−1 · J'ai compris · n+1. titre › » (fixée en bas sur téléphone, sous l'étape sur
 * ordinateur). Un titre de bouton ne doit jamais être coupé au milieu d'un mot (« 5. Soustraire u… ») :
 * quand « n. titre » ne tient pas en entier dans la place du bouton, il n'affiche que « n › »
 * (classe `nav-compacte`) ; le titre complet reste dans `aria-label` et dans l'info-bulle `title`.
 * Mesuré après chaque changement de largeur de la barre (rotation, fenêtre redimensionnée) et une
 * fois les polices chargées : on rétablit le titre, on mesure, on replie si besoin (avant
 * l'affichage, pas de clignotement).
 */
function NavEtape({
  section,
  precedente,
  suivante,
  lue,
  marquer,
  aller,
}: {
  section: ChapterSection
  precedente?: ChapterSection
  suivante?: ChapterSection
  lue: boolean
  marquer: (id: string, lue: boolean) => void
  aller: Aller
}) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const nav = ref.current
    if (!nav) return
    const ajuster = () => {
      for (const lien of nav.querySelectorAll<HTMLElement>('.nav-prec, .nav-suiv')) {
        lien.classList.remove('nav-compacte')
        const titre = lien.querySelector<HTMLElement>('.nav-long')
        if (!titre || !lien.querySelector('.nav-court') || getComputedStyle(titre).display === 'none') continue
        const plage = document.createRange()
        plage.selectNodeContents(titre)
        if (titre.scrollWidth > titre.clientWidth || plage.getBoundingClientRect().width > titre.getBoundingClientRect().width + 0.5) {
          lien.classList.add('nav-compacte')
        }
      }
    }
    ajuster()
    let largeur = nav.clientWidth
    const observateur = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          if (nav.clientWidth === largeur) return
          largeur = nav.clientWidth
          ajuster()
        })
      : null
    observateur?.observe(nav)
    let actif = true
    document.fonts?.ready.then(() => actif && ajuster())
    return () => {
      actif = false
      observateur?.disconnect()
    }
  }, [section.id, precedente, suivante])

  const titrePrec = precedente && `${prefixeNumero(precedente)}${titreCourt(precedente)}`
  const titreSuiv = suivante && `${prefixeNumero(suivante)}${titreCourt(suivante)}`
  return (
    <nav ref={ref} className="etape-nav no-export" aria-label="Points">
      {precedente ? (
        <LienVue cible={precedente.id} aller={aller} className="btn-parcours nav-prec" aria-label={`Point précédent : ${titrePrec}`} title={titrePrec}>
          <span aria-hidden="true">‹</span>
          <span className="nav-court" aria-hidden="true">
            {precedente.number || '–'}
          </span>
          <span className="nav-long" aria-hidden="true">
            {titrePrec}
          </span>
        </LienVue>
      ) : (
        <LienVue cible={null} aller={aller} className="btn-parcours nav-prec">
          <span aria-hidden="true">‹</span> Carte
        </LienVue>
      )}
      <button type="button" className={`btn-parcours btn-compris${lue ? ' fait' : ''}`} aria-pressed={lue} onClick={() => marquer(section.id, !lue)}>
        <Icone nom="coche" taille={17} />
        J’ai compris
      </button>
      {suivante ? (
        <LienVue cible={suivante.id} aller={aller} className="btn-parcours btn-plein nav-suiv" aria-label={`Point suivant : ${titreSuiv}`} title={titreSuiv}>
          <span className="nav-long" aria-hidden="true">
            {titreSuiv}
          </span>
          <span className="nav-court" aria-hidden="true">
            {suivante.number || '–'}
          </span>
          <span aria-hidden="true">›</span>
        </LienVue>
      ) : (
        <LienVue cible="reviser" aller={aller} className="btn-parcours btn-plein nav-suiv" aria-label="Réviser le chapitre" title="Réviser le chapitre">
          <span className="nav-long" aria-hidden="true">
            Réviser le chapitre
          </span>
          <span className="nav-court" aria-hidden="true">
            Réviser
          </span>
          <span aria-hidden="true">›</span>
        </LienVue>
      )}
    </nav>
  )
}

/**
 * Onglet « Exercices · corrigés » (audit du parcours élève, 12/12/2026) : d'abord des exercices corrigés tout de suite à
 * l'écran — « Pour commencer » (les exercices « à revoir », puis ceux du point où l'élève en est, s'il a commencé le
 * chapitre), puis les exercices de chaque point et le quiz vrai / faux du chapitre —, et seulement ensuite la feuille
 * d'exercices ou l'interro blanche à imprimer (`ExerciseGeneratorSection`). État « à revoir / nouveau / réussi » sur
 * chaque carte (`CarteAToi`, lu sur l'appareil, rien au pré-rendu).
 */
function EntrainerVue({ chapter, documents, aller, etat }: { chapter: ChapterContent; /** Feuilles à imprimer : l'ordre du site. */ documents: ChapterContent; aller: Aller; etat: EtatParcours }) {
  const parEtape = chapter.sections
    .map((s) => ({ s, cartes: s.blocks.filter((b): b is BlocEntrainement => b.kind === 'entrainement') }))
    .filter((x) => x.cartes.length > 0)
  const essais = useEssais()
  // « Pour commencer » : à revoir (ordre du chapitre), puis les exercices du premier point pas encore compris qui en a.
  const commence = etat.derniere !== null || etat.lues.length > 0
  const aReprendre = commence ? pointAReprendre(chapter, etat) : null
  // Rang dans l'ordre MONTRÉ (« Mon ordre des points » : les numéros ne suivent plus forcément l'ordre).
  const rangs = new Map(chapter.sections.map((s, i) => [s.id, i]))
  const enCours = aReprendre ? parEtape.find((x) => (rangs.get(x.s.id) ?? 0) >= (rangs.get(aReprendre.id) ?? 0)) : undefined
  const tous = [...parEtape.flatMap((x) => x.cartes), ...(chapter.recap.entrainement ? [chapter.recap.entrainement] : [])]
  const aRevoir = essais ? tous.filter((b, i) => tous.findIndex((x) => x.generatorId === b.generatorId) === i && etatGenerateur(essais[b.generatorId]) === 'revoir') : []
  const duPoint = enCours ? enCours.cartes.filter((b) => !aRevoir.some((x) => x.generatorId === b.generatorId)) : []
  // `id="exercice-<id>"` sur la PREMIÈRE carte d'un générateur seulement (un id est unique ; le même générateur
  // peut servir dans deux points). Retour depuis le générateur : voir `useRamenerExercice` (`ChapterPage`).
  const vus = new Set<string>()
  const premiere = (id: string) => (vus.has(id) ? false : (vus.add(id), true))
  return (
    <div id="panneau-entrainer" className="parcours-entrainer no-export" role="tabpanel" aria-label="S'entraîner">
      {(aRevoir.length > 0 || duPoint.length > 0) && (
        <section className="entrainer-etapes entrainer-commencer" aria-labelledby="entrainer-commencer-titre">
          <h2 id="entrainer-commencer-titre">Pour commencer</h2>
          {aRevoir.length > 0 && (
            <div className="entrainer-groupe">
              <p className="entrainer-etape">{aRevoir.length > 1 ? 'Tes exercices « à revoir » : refais-les d’abord' : 'Ton exercice « à revoir » : refais-le d’abord'}</p>
              {aRevoir.map((b) => (
                <CarteAToi key={b.generatorId} bloc={b} compacte avecCompetences depuis="exercices" ancre={premiere(b.generatorId)} />
              ))}
            </div>
          )}
          {enCours && duPoint.length > 0 && (
            <div className="entrainer-groupe">
              <p className="entrainer-etape">
                Le point où tu en es :{' '}
                <LienVue cible={enCours.s.id} aller={aller}>
                  {prefixeNumero(enCours.s)}{titreCourt(enCours.s)}
                </LienVue>
              </p>
              {duPoint.map((b, i) => (
                <CarteAToi key={i} bloc={b} compacte avecCompetences depuis="exercices" ancre={premiere(b.generatorId)} />
              ))}
            </div>
          )}
        </section>
      )}
      {parEtape.length > 0 && (
        <section className="entrainer-etapes" aria-labelledby="entrainer-titre">
          <h2 id="entrainer-titre">Les exercices de chaque point</h2>
          {parEtape.map(({ s, cartes }) => (
            <div key={s.id} className="entrainer-groupe">
              <p className="entrainer-etape">
                <LienVue cible={s.id} aller={aller}>
                  {prefixeNumero(s)}{titreCourt(s)}
                </LienVue>
              </p>
              {cartes.map((b, i) => (
                <CarteAToi key={i} bloc={b} compacte avecCompetences depuis="exercices" ancre={premiere(b.generatorId)} />
              ))}
            </div>
          ))}
          {chapter.recap.entrainement && (
            <div className="entrainer-groupe">
              <p className="entrainer-etape">Tout le chapitre</p>
              <CarteAToi bloc={chapter.recap.entrainement} compacte avecCompetences depuis="exercices" ancre={premiere(chapter.recap.entrainement.generatorId)} />
            </div>
          )}
        </section>
      )}
      <ExerciseGeneratorSection chapter={documents} />
    </div>
  )
}
