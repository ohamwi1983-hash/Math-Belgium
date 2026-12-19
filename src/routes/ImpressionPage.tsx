import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { chapitreDansMonOrdre, useEtatOrdrePoints } from '../lib/ordrePoints'
import { Link, Navigate, useParams } from 'react-router-dom'
import '../components/impression/impression.css'
import { PageReservee } from '../components/compte/PageReservee'
import { SiteHeader } from '../components/SiteHeader'
import { AidePage } from '../components/eleve/AidePage'
import { FiguresDeReference } from '../components/illustrations/groupeIllustrations'
import { ChapterPage } from '../components/chapter/ChapterPage'
import { ImpressionPanneau } from '../components/chapter/impressionContexte'
import { RichText } from '../components/Math'
import { CartoucheImpression, EssentielDocument, LexiqueDocument, LigneNom, PageDeGarde } from '../components/impression/MorceauxImpression'
import { LEVELS, findChapter } from '../content/chaptersIndex'
import type { ChapterContent } from '../content/types'
import { cartoucheEffectif } from '../entrainement/export/cartouche'
import { useCompte } from '../lib/compteContexte'
import { cartoucheDepuisCompte, ecoleParDefaut } from '../lib/compteValidation'
import { useChapitreCorrige } from '../lib/correctionsCoursDonnees'
import { ecolesAvecLogo, useLogosEcoles } from '../lib/logoEcole'
import { useOrdreChapitres } from '../lib/ordreChapitres'
import { usePageNonIndexee } from '../lib/useDocumentMeta'
import { imprimerPage } from '../lib/imprimer'
import { downloadBlob } from '../lib/export/downloadBlob'
import { colonnesEnGrille, HAUTEUR_UTILE, preparerCadre, remplirApercu, remplirMesure, type Pagination } from '../lib/impression/apercu'
import { construireDocument, mesurerDocument, type DocumentImprime, type Mesures, type Morceaux, type VersionDocument } from '../lib/impression/document'
import { evaluationsDuChapitre, type EvaluationDuChapitre } from '../lib/impression/evaluationsChapitre'
import {
  estImpressionOrdinaire,
  feuillesRectoVerso,
  garderReglages,
  lacunaireActif,
  lacunaireApplicable,
  optionsPointApplicables,
  reglagesGardes,
  REGLAGES_DEFAUT,
  sautPointsEffectif,
  textePagesEstimees,
  textePoints,
  type QuoiImprimer,
  type ReglagesImpression,
} from '../lib/impression/reglages'

/**
 * Panneau « Imprimer le chapitre » (maquette A validée par le professeur) — `/{niveau}/{slug}/imprimer`, RÉSERVÉ au
 * professeur connecté (`PageReservee` : sans session → `/connexion?retour=…`), `noindex`, jamais pré-rendu.
 * Vouvoiement (espace professeur). Le chapitre est rendu CACHÉ ici (`ChapterPage`, même DOM que la page du chapitre) ;
 * le document imprimé en est un clone transformé (`lib/impression/document.ts`), posé dans `.imp-sortie` : la page
 * s'imprime telle quelle (bouton ou Ctrl+P). Réglages par défaut = l'impression « Imprimer » d'aujourd'hui.
 */
export function ImpressionPage() {
  const { levelSlug, chapterSlug } = useParams<{ levelSlug: string; chapterSlug: string }>()
  const chapter = levelSlug && chapterSlug ? findChapter(levelSlug, chapterSlug) : undefined
  usePageNonIndexee(chapter ? `Imprimer — ${chapter.title}` : 'Imprimer le chapitre')
  if (!chapter) return <Navigate to="/" replace />
  return (
    <PageReservee>
      <PanneauImpression key={`${chapter.levelSlug}/${chapter.slug}`} chapter={chapter} />
    </PageReservee>
  )
}

const aujourdhuiIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const dateCourte = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`

/** Clé de ce dont dépendent les mesures (taille naturelle des vides, pages de chaque point). */
const cleMesure = (r: ReglagesImpression) => JSON.stringify([r.exemples, r.methodes, r.attention, r.intuition, r.historique, r.application, r.figures, r.amenage, r.taille, r.noirEtBlanc, sautPointsEffectif(r)])

function PanneauImpression({ chapter: brut }: { chapter: ChapterContent }) {
  const { chapitre: corrige } = useChapitreCorrige(brut, { admin: false })
  // « Mon ordre des points » (renumérotation du 12/12/2026) : le papier du professeur suit SON ordre et ses numéros, ses
  // points masqués ne sont pas imprimés, les renvois du cours sont recalculés (sans réglage : le chapitre tel quel).
  const ordrePoints = useEtatOrdrePoints().ordre
  const chapter = useMemo(() => chapitreDansMonOrdre(corrige, ordrePoints, { avecMasques: false }), [corrige, ordrePoints])
  const compte = useCompte()
  const etatLogos = useLogosEcoles(compte.client, compte.utilisateur?.id ?? null)
  const { ordre } = useOrdreChapitres()
  const ecole = ecoleParDefaut(ecolesAvecLogo(compte.ecoles, etatLogos))
  const cartouche = useMemo(() => cartoucheEffectif(cartoucheDepuisCompte(compte.profil ?? { nom_affiche: '' }, ecole)), [compte.profil, ecole])
  const ids = useMemo(() => chapter.sections.map((s) => s.id), [chapter])
  const [r, setR] = useState<ReglagesImpression>(() => reglagesGardes(chapter.levelSlug, chapter.slug, ids))
  const changer = useCallback((p: Partial<ReglagesImpression>) => setR((avant) => ({ ...avant, ...p })), [])
  useEffect(() => garderReglages(chapter.levelSlug, chapter.slug, r), [chapter.levelSlug, chapter.slug, r])

  // Évaluations annoncées sur ce chapitre avec des points précisés (bouton « Les points de l'évaluation du jj/mm »).
  const [evaluations, setEvaluations] = useState<EvaluationDuChapitre[]>([])
  useEffect(() => {
    if (!compte.client || compte.etat !== 'connecte') return
    let actif = true
    void evaluationsDuChapitre(compte.client, chapter.levelSlug, chapter.slug, aujourdhuiIso()).then((e) => actif && setEvaluations(e))
    return () => {
      actif = false
    }
  }, [compte.client, compte.etat, chapter.levelSlug, chapter.slug])

  // --- Morceaux cachés et document ---------------------------------------------------------------------------------
  const sourceRef = useRef<HTMLDivElement>(null)
  const extrasRef = useRef<HTMLDivElement>(null)
  const sortieRef = useRef<HTMLDivElement>(null)
  const cadreApercu = useRef<HTMLIFrameElement>(null)
  const cadreMesure = useRef<HTMLIFrameElement>(null)
  const docs = useRef<{ apercu: Promise<Document> | null; mesure: Promise<Document> | null }>({ apercu: null, mesure: null })
  const grille = useMemo(() => colonnesEnGrille(), [])
  const mesures = useRef<{ cle: string; vides: Mesures } | null>(null)
  const [estimations, setEstimations] = useState<Record<string, number>>({})
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [calcul, setCalcul] = useState(true)
  const tour = useRef(0)
  const enCours = useRef<Promise<void> | null>(null)
  const classesPosees = useRef<string[]>([])

  const morceaux = useCallback((): Morceaux | null => {
    const src = sourceRef.current
    const ex = extrasRef.current
    const page = src?.querySelector('.chapter-layout .page.chapter-main')
    if (!src || !ex || !page) return null
    return {
      entete: src.querySelector(':scope > .site-header'),
      page,
      cartouche: ex.querySelector('.imp-cartouche'),
      ligneNom: ex.querySelector('.imp-ligne-nom'),
      garde: ex.querySelector('.imp-garde'),
      essentiel: ex.querySelector('.imp-extra-essentiel > div'),
      lexique: ex.querySelector('.imp-lexique'),
    }
  }, [])

  /** Pose le document dans la page (ce qui s'imprime) et les classes de `body` (taille, version aménagée). */
  const placer = useCallback((d: DocumentImprime) => {
    sortieRef.current?.replaceChildren(d.racine)
    document.body.classList.remove(...classesPosees.current)
    document.body.classList.add(...d.classesCorps)
    classesPosees.current = d.classesCorps
  }, [])
  useEffect(
    () => () => {
      document.body.classList.remove(...classesPosees.current)
    },
    [],
  )

  const construire = useCallback(
    (version: VersionDocument): DocumentImprime | null => {
      const m = morceaux()
      if (!m) return null
      return construireDocument(m, chapter, r, mesures.current?.vides ?? {}, version)
    },
    [morceaux, chapter, r],
  )

  const actualiser = useCallback(async () => {
    const id = ++tour.current
    setCalcul(true)
    const m = morceaux()
    if (!m || !cadreApercu.current || !cadreMesure.current) return
    docs.current.mesure ??= preparerCadre(cadreMesure.current, false)
    docs.current.apercu ??= preparerCadre(cadreApercu.current, grille)
    const [dMesure, dApercu] = await Promise.all([docs.current.mesure, docs.current.apercu])
    if (id !== tour.current) return
    const cle = cleMesure(r)
    if (mesures.current?.cle !== cle) {
      const mesure = construireDocument(m, chapter, r, {}, 'mesure')
      const boite = await remplirMesure(dMesure, mesure.racine, mesure.classesCorps)
      if (id !== tour.current) return
      const { vides, pages } = mesurerDocument(boite, HAUTEUR_UTILE)
      mesures.current = { cle, vides }
      setEstimations(pages)
    }
    const final = construireDocument(m, chapter, r, mesures.current?.vides ?? {}, 'eleve')
    placer(final)
    const p = await remplirApercu(dApercu, final.racine, final.classesCorps, grille)
    if (id !== tour.current) return
    setPagination(p)
    setCalcul(false)
  }, [morceaux, chapter, r, placer, grille])

  useEffect(() => {
    const t = window.setTimeout(() => {
      enCours.current = actualiser()
    }, 180)
    return () => window.clearTimeout(t)
  }, [actualiser, cartouche, ordre])

  /** Imprimer : le document à jour est déjà dans la page ; la version professeur y est posée le temps de l'impression. */
  const imprimer = useCallback(
    async (version: 'eleve' | 'prof') => {
      if (enCours.current) await enCours.current
      if (version === 'prof') {
        const prof = construire('prof')
        if (!prof) return
        placer(prof)
        await imprimerPage()
        const eleve = construire('eleve')
        if (eleve) placer(eleve)
      } else await imprimerPage()
    },
    [construire, placer],
  )

  const [statutFichier, setStatutFichier] = useState('')
  const telecharger = useCallback(
    async (version: 'eleve' | 'prof') => {
      if (enCours.current) await enCours.current
      const d = construire(version)
      if (!d) return
      setStatutFichier('Préparation du fichier…')
      try {
        const { buildHtmlBlobDepuis } = await import('../lib/export/buildHtml')
        const blob = await buildHtmlBlobDepuis(d.page, chapter.title, d.classesCorps)
        downloadBlob(blob, nomFichier(chapter, r, version))
        setStatutFichier('Fichier téléchargé ✓')
      } catch (e) {
        console.error('Téléchargement impossible :', e)
        setStatutFichier('Le téléchargement a échoué : réessayez.')
      }
    },
    [construire, chapter, r],
  )

  // Outils de vérification (développement seulement) : poser une version dans la page sans boîte d'impression.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const w = window as Window & { __mbImpression?: unknown }
    w.__mbImpression = {
      poser: async (version: VersionDocument) => {
        if (enCours.current) await enCours.current
        const d = construire(version)
        if (d) placer(d)
      },
      pret: async () => {
        if (enCours.current) await enCours.current
      },
    }
    return () => {
      delete w.__mbImpression
    }
  }, [construire, placer])

  const niveau = LEVELS.find((l) => l.slug === chapter.levelSlug)
  const lacunaire = lacunaireActif(r)
  const pages = pagination?.pages ?? 0
  const resume = resumeContenu(chapter, r)
  const ligneMeta = [r.amenage ? 'Version aménagée' : 'Version normale', r.noirEtBlanc ? 'noir et blanc' : 'couleur', pages ? `≈ ${feuillesRectoVerso(pages)} feuille${feuillesRectoVerso(pages) > 1 ? 's' : ''} en recto verso` : ''].filter(Boolean).join(' · ')

  return (
    <>
      <div className="imp-panneau no-export">
        <header className="imp-barre">
          <Link className="imp-retour" to={`/${chapter.levelSlug}/${chapter.slug}`}>
            <span aria-hidden="true">‹</span> Retour au chapitre
          </Link>
          <span className="imp-fil">
            {niveau?.label ?? chapter.level} · {chapter.title}
          </span>
          {/* Aide « ? » (12/12/2026) : ce panneau n'a pas l'en-tête du site. */}
          <span className="imp-aide">
            <AidePage />
          </span>
        </header>
        <main className="imp-contenu">
          <div className="imp-titre">
            <h1>Imprimer le chapitre</h1>
            <p>Choisissez ce que vous voulez imprimer. L’aperçu montre les pages telles qu’elles sortiront de l’imprimante.</p>
          </div>
          <div className="imp-grille">
            <div className="imp-reglages">
              <CarteQuoi chapter={chapter} r={r} changer={changer} />
              {r.quoi === 'points' && <CartePoints chapter={chapter} r={r} changer={changer} estimations={estimations} evaluations={evaluations} />}
              {optionsPointApplicables(r) && <CarteDansPoint chapter={chapter} r={r} changer={changer} />}
              <CarteLacunaire r={r} changer={changer} />
              <CarteMiseEnPage r={r} changer={changer} cartoucheVide={!ecole} />
              {JSON.stringify({ ...r, points: [] }) !== JSON.stringify({ ...REGLAGES_DEFAUT, points: [] }) ? (
                <p className="imp-defaut">
                  <button type="button" className="imp-lien" onClick={() => setR({ ...REGLAGES_DEFAUT, points: r.points })}>
                    Revenir aux réglages par défaut
                  </button>{' '}
                  (le chapitre tel que l’imprime le bouton « Imprimer »).
                </p>
              ) : null}
            </div>
            <aside className="imp-apercu" aria-labelledby="imp-apercu-titre">
              <div className="imp-apercu-tete">
                <h2 id="imp-apercu-titre">Aperçu</h2>
                <span className="imp-apercu-pages" aria-live="polite">
                  {calcul && !pagination ? 'calcul…' : `≈ ${pages} page${pages > 1 ? 's' : ''}`}
                </span>
              </div>
              <Miniatures cadre={cadreApercu} pagination={pagination} calcul={calcul} />
              <p className="imp-apercu-resume">{resume}</p>
              <p className="imp-apercu-meta">
                {lacunaire ? 'À compléter · ' : ''}
                {ligneMeta}
                {lacunaire ? ' (autant pour la version professeur)' : ''}
              </p>
              <div className="imp-actions">
                <button type="button" className="imp-bouton imp-bouton-plein" onClick={() => void imprimer('eleve')} disabled={!pagination}>
                  <IconeImprimante /> {lacunaire ? 'Imprimer la version élève' : 'Imprimer'}
                </button>
                {lacunaire && (
                  <button type="button" className="imp-bouton" onClick={() => void imprimer('prof')} disabled={!pagination}>
                    <IconeImprimante /> Imprimer la version professeur
                  </button>
                )}
                <button type="button" className="imp-bouton" onClick={() => void telecharger('eleve')} disabled={!pagination}>
                  {lacunaire ? 'Télécharger le fichier élève (A4)' : 'Télécharger le fichier (A4)'}
                </button>
                {lacunaire && (
                  <button type="button" className="imp-bouton" onClick={() => void telecharger('prof')} disabled={!pagination}>
                    Télécharger le fichier professeur (A4)
                  </button>
                )}
              </div>
              <p className="imp-statut" role="status">
                {statutFichier}
              </p>
              <p className="imp-note">Pour un PDF, choisissez « Enregistrer en PDF » dans la fenêtre d’impression.</p>
              <p className="imp-note">Le nombre de pages est estimé (≈) : la vraie impression peut en compter une de plus ou de moins.</p>
              {lacunaire && <p className="imp-note">Version professeur : le même document, vides remplis en violet (en noir et blanc : en gras souligné).</p>}
            </aside>
          </div>
        </main>
        <div className="imp-barre-bas">
          <div className="imp-barre-bas-texte">
            <strong>{calcul && !pagination ? 'calcul…' : `≈ ${pages} page${pages > 1 ? 's' : ''}`}</strong>
            <span>{resume}</span>
          </div>
          <button type="button" className="imp-bouton" onClick={() => void telecharger('eleve')} disabled={!pagination}>
            Fichier
          </button>
          <button type="button" className="imp-bouton imp-bouton-plein" onClick={() => void imprimer('eleve')} disabled={!pagination}>
            Imprimer
          </button>
        </div>
        <iframe ref={cadreMesure} className="imp-cadre-cache" title="Mesure du document imprimé" tabIndex={-1} aria-hidden="true" />
      </div>

      {/* Source cachée : le chapitre tel que sa page le rend (même DOM), avec l'en-tête du site imprimé aujourd'hui. */}
      <div className="imp-source" ref={sourceRef} aria-hidden="true" inert>
        <SiteHeader breadcrumb={[{ label: niveau?.label ?? chapter.level, to: '/' }, { label: chapter.title }]} />
        <ImpressionPanneau.Provider value>
          {/* Figures de référence (format écrit dans le contenu) : le document imprimé en est un clone. */}
          <FiguresDeReference.Provider value>
            <ChapterPage chapter={chapter} impression />
          </FiguresDeReference.Provider>
        </ImpressionPanneau.Provider>
      </div>
      <div className="imp-source" ref={extrasRef} aria-hidden="true" inert>
        <CartoucheImpression cartouche={cartouche} chapter={chapter} ordre={ordre} />
        <LigneNom />
        <PageDeGarde chapter={chapter} reglages={r} ordre={ordre} />
        <div className="imp-extra-essentiel">
          <EssentielDocument chapter={chapter} />
        </div>
        <LexiqueDocument chapter={chapter} />
      </div>
      {/* Ce qui s'imprime (rempli par le panneau ; jamais affiché à l'écran). */}
      <div className="imp-sortie" ref={sortieRef} />
    </>
  )
}

function nomFichier(chapter: ChapterContent, r: ReglagesImpression, version: 'eleve' | 'prof'): string {
  const base = `${chapter.levelSlug}-${chapter.slug}`
  if (lacunaireActif(r)) return `${base}-a-completer${version === 'prof' ? '-professeur' : ''}.html`
  if (estImpressionOrdinaire(r)) return `${base}${r.amenage ? '-amenage' : ''}.html`
  const genre: Record<QuoiImprimer, string> = { entier: 'impression', points: 'points', essentiel: 'essentiel', formulaire: 'formulaire', lexique: 'mots-du-cours' }
  return `${base}-${genre[r.quoi]}.html`
}

function resumeContenu(chapter: ChapterContent, r: ReglagesImpression): string {
  switch (r.quoi) {
    case 'entier':
      return 'Le chapitre entier'
    case 'points': {
      const numeros = chapter.sections.filter((s) => r.points.includes(s.id)).map((s) => s.number)
      const plus = [r.plusIntro && chapter.intro ? 'introduction' : '', r.plusSynthese ? 'synthèse' : '', r.plusFormulaire && chapter.formulaire ? 'formulaire' : '', r.plusLexique && chapter.lexique?.length ? 'mots du cours' : ''].filter(Boolean)
      return `${textePoints(numeros)}${plus.length ? ` + ${plus.join(', ')}` : ''}`
    }
    case 'essentiel':
      return 'L’essentiel du chapitre'
    case 'formulaire':
      return 'Le formulaire'
    case 'lexique':
      return 'Les mots du cours'
  }
}

// --- Aperçu ------------------------------------------------------------------------------------------------------

function Miniatures({ cadre, pagination, calcul }: { cadre: RefObject<HTMLIFrameElement | null>; pagination: Pagination | null; calcul: boolean }) {
  const boite = useRef<HTMLDivElement>(null)
  const [largeur, setLargeur] = useState(0)
  useLayoutEffect(() => {
    const el = boite.current
    if (!el) return
    const mesurer = () => setLargeur(el.clientWidth)
    mesurer()
    const ro = new ResizeObserver(mesurer)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const l = pagination?.largeur ?? 2400
  const h = pagination?.hauteur ?? 1100
  const echelle = largeur > 0 ? largeur / l : 0.12
  return (
    <div className={`imp-miniatures${calcul ? ' en-calcul' : ''}`} ref={boite}>
      <div className="imp-miniatures-plan" style={{ height: Math.max(80, Math.round(h * echelle)) }}>
        <iframe ref={cadre} className="imp-cadre-apercu" title="Aperçu des pages imprimées" tabIndex={-1} style={{ width: l, height: h, transform: `scale(${echelle})` }} />
      </div>
    </div>
  )
}

function IconeImprimante() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 9V3h10v6" />
      <rect x="3" y="9" width="18" height="8" rx="2" />
      <path d="M7 14h10v7H7z" />
    </svg>
  )
}

// --- Réglages ----------------------------------------------------------------------------------------------------

type Changer = (p: Partial<ReglagesImpression>) => void

function Carte({ titre, sousTitre, droite, children, id }: { titre: string; sousTitre?: string; droite?: ReactNode; children?: ReactNode; id?: string }) {
  const auto = useId()
  const idTitre = id ?? auto
  return (
    <section className="imp-carte" aria-labelledby={idTitre}>
      <div className="imp-carte-tete">
        <div>
          <h2 id={idTitre}>{titre}</h2>
          {sousTitre && <p className="imp-carte-sous">{sousTitre}</p>}
        </div>
        {droite}
      </div>
      {children}
    </section>
  )
}

function CarteQuoi({ chapter, r, changer }: { chapter: ChapterContent; r: ReglagesImpression; changer: Changer }) {
  const choix: { v: QuoiImprimer; titre: string; desc: string; off?: boolean }[] = [
    { v: 'entier', titre: 'Le chapitre entier', desc: `${chapter.sections.length} points${chapter.recap ? ', synthèse' : ''}${chapter.formulaire ? ' et formulaire' : ''}` },
    { v: 'points', titre: 'Des points choisis', desc: 'Vous cochez les points à imprimer' },
    { v: 'essentiel', titre: 'L’essentiel', desc: 'Définitions, propriétés, méthodes : la fiche à réviser' },
    { v: 'formulaire', titre: 'Le formulaire', desc: chapter.formulaire ? 'Toutes les formules du chapitre' : 'Ce chapitre n’a pas de formulaire', off: !chapter.formulaire },
    { v: 'lexique', titre: 'Les mots du cours', desc: chapter.lexique?.length ? 'Le lexique, avec un exemple par mot' : 'Ce chapitre n’a pas encore de mots du cours', off: !chapter.lexique?.length },
  ]
  return (
    <Carte titre="Quoi imprimer ?">
      <div className="imp-quoi" role="radiogroup" aria-label="Quoi imprimer ?">
        {choix.map((c) => (
          <label key={c.v} className={`imp-quoi-choix${r.quoi === c.v ? ' coche' : ''}${c.off ? ' off' : ''}`}>
            <input
              type="radio"
              name="imp-quoi"
              value={c.v}
              checked={r.quoi === c.v}
              disabled={c.off}
              onChange={() => changer(c.v === 'points' && r.points.length === 0 ? { quoi: c.v, points: chapter.sections.map((s) => s.id) } : { quoi: c.v })}
            />
            <span className="imp-quoi-titre">{c.titre}</span>
            <span className="imp-quoi-desc">{c.desc}</span>
          </label>
        ))}
      </div>
    </Carte>
  )
}

function CartePoints({
  chapter,
  r,
  changer,
  estimations,
  evaluations,
}: {
  chapter: ChapterContent
  r: ReglagesImpression
  changer: Changer
  estimations: Record<string, number>
  evaluations: EvaluationDuChapitre[]
}) {
  const coches = new Set(r.points)
  const basculer = (id: string) => {
    const s = new Set(r.points)
    if (s.has(id)) s.delete(id)
    else s.add(id)
    changer({ points: chapter.sections.map((x) => x.id).filter((x) => s.has(x)) })
  }
  const plus: { cle: 'plusIntro' | 'plusSynthese' | 'plusFormulaire' | 'plusLexique'; titre: string; est: string; ok: boolean }[] = [
    { cle: 'plusIntro', titre: 'Introduction', est: '@intro', ok: !!chapter.intro },
    { cle: 'plusSynthese', titre: 'Synthèse', est: '@synthese', ok: true },
    { cle: 'plusFormulaire', titre: 'Formulaire', est: '@formulaire', ok: !!chapter.formulaire },
    { cle: 'plusLexique', titre: 'Mots du cours', est: '@lexique', ok: !!chapter.lexique?.length },
  ]
  return (
    <Carte titre="Les points" droite={<span className="imp-compte">{`${coches.size} sur ${chapter.sections.length} cochés`}</span>}>
      <div className="imp-puces">
        <button type="button" className="imp-puce" onClick={() => changer({ points: chapter.sections.map((s) => s.id) })}>
          Tout cocher
        </button>
        <button type="button" className="imp-puce" onClick={() => changer({ points: [] })}>
          Tout décocher
        </button>
        {evaluations.slice(0, 2).map((e) => (
          <button
            type="button"
            key={e.id}
            className="imp-puce"
            onClick={() => changer({ points: chapter.sections.map((s) => s.id).filter((id) => e.points.includes(id)) })}
            title={`Cocher les points annoncés pour l’évaluation du ${dateCourte(e.date)}`}
          >
            Les points de l’évaluation du {dateCourte(e.date)}
          </button>
        ))}
      </div>
      <ul className="imp-points">
        {chapter.sections.map((s) => (
          <li key={s.id}>
            <label className={`imp-point${coches.has(s.id) ? ' coche' : ''}`}>
              <input type="checkbox" checked={coches.has(s.id)} onChange={() => basculer(s.id)} />
              <span className="imp-point-num">{s.number}</span>
              <span className="imp-point-titre">
                <RichText text={s.title} />
              </span>
              <span className="imp-point-pages">{textePagesEstimees(estimations[s.id])}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="imp-sous-titre">En plus</p>
      <ul className="imp-points">
        {plus
          .filter((p) => p.ok)
          .map((p) => (
            <li key={p.cle}>
              <label className={`imp-point${r[p.cle] ? ' coche' : ''}`}>
                <input type="checkbox" checked={r[p.cle]} onChange={() => changer({ [p.cle]: !r[p.cle] })} />
                <span className="imp-point-num">+</span>
                <span className="imp-point-titre">{p.titre}</span>
                <span className="imp-point-pages">{textePagesEstimees(estimations[p.est])}</span>
              </label>
            </li>
          ))}
      </ul>
    </Carte>
  )
}

function Bascule({ titre, desc, actif, changer, desactive, badge }: { titre: string; desc?: string; actif: boolean; changer: (v: boolean) => void; desactive?: boolean; badge?: string }) {
  const id = useId()
  return (
    <div className={`imp-ligne${desactive ? ' off' : ''}`}>
      <div className="imp-ligne-texte">
        <span className="imp-ligne-titre" id={`${id}-t`}>
          {titre}
          {badge && <span className="imp-badge">{badge}</span>}
        </span>
        {desc && (
          <span className="imp-ligne-desc" id={`${id}-d`}>
            {desc}
          </span>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={actif}
        aria-labelledby={`${id}-t`}
        aria-describedby={desc ? `${id}-d` : undefined}
        className="imp-switch"
        disabled={desactive}
        onClick={() => changer(!actif)}
      >
        <span aria-hidden="true" />
      </button>
    </div>
  )
}

function Segments<T extends string>({ titre, desc, valeur, options, changer }: { titre: string; desc?: string; valeur: T; options: { v: T; label: string }[]; changer: (v: T) => void }) {
  const id = useId()
  return (
    <div className="imp-ligne">
      <div className="imp-ligne-texte">
        <span className="imp-ligne-titre" id={`${id}-t`}>
          {titre}
        </span>
        {desc && <span className="imp-ligne-desc">{desc}</span>}
      </div>
      <div className="imp-segments" role="radiogroup" aria-labelledby={`${id}-t`}>
        {options.map((o) => (
          <button type="button" role="radio" aria-checked={valeur === o.v} key={o.v} className={valeur === o.v ? 'coche' : ''} onClick={() => changer(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function compter(chapter: ChapterContent, kind: string): number {
  return chapter.sections.reduce((n, s) => n + s.blocks.filter((b) => b.kind === kind).length, 0) + (chapter.intro?.blocks.filter((b) => b.kind === kind).length ?? 0)
}

function CarteDansPoint({ chapter, r, changer }: { chapter: ChapterContent; r: ReglagesImpression; changer: Changer }) {
  const nH = compter(chapter, 'historique')
  const nA = compter(chapter, 'application')
  const combien = (n: number) => (n === 0 ? 'aucun dans ce chapitre' : `${n} dans ce chapitre`)
  return (
    <Carte titre="Dans chaque point" sousTitre="Les définitions et les propriétés sont toujours imprimées.">
      <Segments
        titre="Exemples résolus"
        desc={r.exemples === 'sans' ? 'Sans les exemples ; les démonstrations restent.' : undefined}
        valeur={r.exemples}
        options={[
          { v: 'avec', label: 'Avec solution' },
          { v: 'sans', label: 'Sans' },
        ]}
        changer={(v) => changer({ exemples: v })}
      />
      <Bascule titre="Méthodes" desc="Les encadrés « Méthode »" actif={r.methodes} changer={(v) => changer({ methodes: v })} />
      <Bascule titre="Attention et pièges" desc="Les encadrés « Attention » et « Piège classique »" actif={r.attention} changer={(v) => changer({ attention: v })} />
      <Bascule titre="Pour comprendre" desc="Les explications « intuition »" actif={r.intuition} changer={(v) => changer({ intuition: v })} />
      <Bascule titre="« Le sais-tu ? »" desc={`Les encadrés d’histoire des maths (${combien(nH)})`} actif={r.historique} changer={(v) => changer({ historique: v })} desactive={nH === 0} />
      <Bascule titre="« À quoi ça sert ? »" desc={`Les applications dans la vraie vie (${combien(nA)})`} actif={r.application} changer={(v) => changer({ application: v })} desactive={nA === 0} />
      <Bascule titre="Figures et graphiques" actif={r.figures} changer={(v) => changer({ figures: v })} />
    </Carte>
  )
}

function CarteLacunaire({ r, changer }: { r: ReglagesImpression; changer: Changer }) {
  const applicable = lacunaireApplicable(r)
  return (
    <section className="imp-carte" aria-labelledby="imp-lacunaire-titre">
      <div className="imp-ligne imp-ligne-tete">
        <div className="imp-ligne-texte">
          <h2 id="imp-lacunaire-titre">Chapitre à compléter</h2>
          <span className="imp-ligne-desc" id="imp-lacunaire-desc">
            {applicable
              ? 'Des vides que l’élève remplit pendant le cours (cours lacunaire). Ils sont choisis automatiquement à partir du chapitre.'
              : 'Seulement pour le chapitre entier ou des points choisis.'}
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={r.lacunaire && applicable}
          aria-labelledby="imp-lacunaire-titre"
          aria-describedby="imp-lacunaire-desc"
          className="imp-switch"
          disabled={!applicable}
          onClick={() => changer({ lacunaire: !r.lacunaire })}
        >
          <span aria-hidden="true" />
        </button>
      </div>
      {r.lacunaire && applicable && (
        <>
          <Bascule titre="Mots importants" desc="Les mots en gras du cours deviennent un trait à remplir" actif={r.trouMots} changer={(v) => changer({ trouMots: v })} />
          <Bascule titre="Formules des encadrés" desc="Définitions et rappels : une case pour écrire la formule" actif={r.trouFormules} changer={(v) => changer({ trouFormules: v })} />
          <Bascule titre="Solutions des exemples" desc="L’énoncé et les titres d’étapes restent, les étapes laissent des lignes vides" actif={r.trouSolutions} changer={(v) => changer({ trouSolutions: v })} />
          <Segments
            titre="Place pour écrire"
            valeur={r.place}
            options={[
              { v: 'normale', label: 'Normale' },
              { v: 'grande', label: 'Grande' },
            ]}
            changer={(v) => changer({ place: v })}
          />
          <p className="imp-note imp-note-carte">La version professeur (le même document, vides remplis) s’imprime avec les boutons de l’aperçu. Le texte n’est pas justifié : les lignes à trous restent régulières.</p>
        </>
      )}
    </section>
  )
}

function CarteMiseEnPage({ r, changer, cartoucheVide }: { r: ReglagesImpression; changer: Changer; cartoucheVide: boolean }) {
  return (
    <Carte titre="Mise en page">
      <Segments
        titre="Version"
        desc={r.amenage ? 'Grande police lisible, texte non justifié, un point par page.' : undefined}
        valeur={r.amenage ? 'amenagee' : 'normale'}
        options={[
          { v: 'normale', label: 'Normale' },
          { v: 'amenagee', label: 'Aménagée' },
        ]}
        changer={(v) => changer({ amenage: v === 'amenagee', sautPoints: null })}
      />
      <Segments
        titre="Taille du texte"
        valeur={r.taille}
        options={[
          { v: 'petite', label: 'Petite' },
          { v: 'normale', label: 'Normale' },
          { v: 'grande', label: 'Grande' },
        ]}
        changer={(v) => changer({ taille: v })}
      />
      <Segments
        titre="Couleurs"
        desc={r.noirEtBlanc ? 'Encadrés en traits noirs : rien ne se perd sur une imprimante noir et blanc.' : undefined}
        valeur={r.noirEtBlanc ? 'nb' : 'couleur'}
        options={[
          { v: 'couleur', label: 'Couleur' },
          { v: 'nb', label: 'Noir et blanc' },
        ]}
        changer={(v) => changer({ noirEtBlanc: v === 'nb' })}
      />
      <Bascule titre="Chaque point sur une nouvelle page" desc="Sinon, les points se suivent (moins de papier)." actif={sautPointsEffectif(r)} changer={(v) => changer({ sautPoints: v })} />
      <Bascule titre="Page de garde avec sommaire" actif={r.pageDeGarde} changer={(v) => changer({ pageDeGarde: v })} />
      <Bascule titre="Ligne « Nom, classe, date »" desc="En haut de la première page" actif={r.ligneNom} changer={(v) => changer({ ligneNom: v })} />
      <Bascule
        titre="Cartouche de l’école"
        badge="Professeur"
        desc={cartoucheVide ? 'Aucune école dans votre profil : seul votre nom sera imprimé.' : 'Votre école et votre nom, repris de votre profil'}
        actif={r.cartouche}
        changer={(v) => changer({ cartouche: v })}
      />
    </Carte>
  )
}
