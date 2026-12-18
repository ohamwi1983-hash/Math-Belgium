import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { observerRenvoisCours, tableIdentite, traduireRenvoisCours } from '../lib/traductionRenvoisCours'
import { numeroAffichePoint, reglagePointsDe, tableRenvoisDe, useOrdrePointsDuSite } from '../lib/ordrePoints'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { findChapter, LEVELS, trouverSectionGenerateur } from '../content/chaptersIndex'
import { ENTRAINEMENT_REGISTRY, LEVEL_LABELS } from '../entrainement/registry'
import { LienVideoGenerateur } from '../entrainement/components/LienVideoGenerateur'
import { BarreGenerateur, type ChoixRetour } from '../entrainement/components/BarreGenerateur'
import { lireDepuis, type EtatRetourExercice } from '../lib/retourGenerateur'
import { CadreActions } from '../entrainement/components/CadreActions'
import { JeBloque } from '../entrainement/components/JeBloque'
import { EcouterAides } from '../entrainement/components/EcouterAides'
import { FinExercice } from '../entrainement/components/FinExercice'
import { CadreGenerateurContext, creerStoreCadre } from '../entrainement/components/cadreGenerateur'
import { noterEssai, ecransDepuisPuces, observerProgression } from '../lib/suiviEssais'
import { SuiviEssaiContext, SuiviVerdictContext, type NoterEssai } from '../lib/suiviContexte'
import '../entrainement/theme.css'
import '../entrainement/cadre.css'
import '../entrainement/confortLecture.css'
import { libelleChapitre, useOrdreChapitres } from '../lib/ordreChapitres'
import { aEnonceComplet, choisirMode, useModeExercices, type ModeExercices } from '../lib/modeExercices'
import { BasculeMode } from '../entrainement/components/BasculeMode'
import { exerciceAffiche, marquerTour, oublierExerciceAffiche, preparerReprise } from '../entrainement/export/exerciceAffiche'
import type { Block } from '../content/types'

/** Boutons qui tirent un nouvel exercice (même liste que `ChoixTypeExercice.tsx::RELANCE`). */
const RELANCE_EXERCICE = /^\s*(nouvel exercice|exercice suivant|un autre exercice|nouveau tirage|nouvelle série|nouvelle question)/i

// Mode « Énoncé complet » (17/12/2026) : chargé seulement quand on le choisit (rien de plus pour le « Pas à pas »).
const EnonceComplet = lazy(() => import('../entrainement/components/EnonceComplet'))

/** Titre de la carte « S'entraîner » du générateur dans son chapitre (titre de l'« Énoncé complet »). */
function titreCarte(chapitre: ReturnType<typeof findChapter>, generatorId: string): string | null {
  if (!chapitre) return null
  const blocs: Block[] = [...(chapitre.intro?.blocks ?? []), ...chapitre.sections.flatMap((s) => s.blocks), ...(chapitre.recap.entrainement ? [chapitre.recap.entrainement] : [])]
  const b = blocs.find((x) => x.kind === 'entrainement' && x.generatorId === generatorId)
  return b && b.kind === 'entrainement' ? b.title : null
}

/** Page générique `/entrainement/:chantier/:generatorId` pour TOUT générateur rapatrié depuis
 * plateforme-maths (voir `ENTRAINEMENT_REGISTRY`) — remplace une page dédiée par générateur :
 * ajouter un générateur migré n'exige qu'une entrée dans le registre, jamais une nouvelle route.
 * Le composant réel est chargé à la demande (`React.lazy`, voir le commentaire de tête d'App.tsx
 * sur pourquoi c'est indispensable dès qu'on dépasse un ou deux générateurs embarqués).
 *
 * Le lien de retour renvoie au chapitre, et plus précisément à LA section qui a amené l'élève ici
 * (un chapitre peut référencer le même générateur depuis plusieurs sections, ou être long) —
 * `trouverSectionGenerateur` retrouve cette section précise via `chaptersIndex.ts`, en lisant les
 * mêmes données que `ChapterPage`, jamais une liste entretenue à part. Le lien pointe vers
 * `#sectionId` : `ChapterPage` ouvre directement cette étape du parcours à l'arrivée.
 *
 * Refonte du 22/11/2026 (maquettes A–E, téléphone d'abord) : une barre d'une ligne (`BarreGenerateur` :
 * retour, chapitre, progression « Étape n / N ») remplace l'en-tête du site, le fil d'Ariane et le lien
 * de retour ; `CadreActions` forme la barre fixe du bas [Aide][Valider] à partir des boutons que chaque
 * générateur rend déjà ; le magasin `cadreGenerateur` relie les deux aux composants partagés
 * (`ProgressionPuces`, « Ce qu'on sait déjà », `EnTeteExercice`). Aucun générateur n'est réécrit. */
export function EntrainementPage() {
  const { chantier, generatorId } = useParams<{ chantier: string; generatorId: string }>()
  const location = useLocation()
  const entry = generatorId ? ENTRAINEMENT_REGISTRY[generatorId] : undefined
  const racineRef = useRef<HTMLDivElement>(null)
  // Magasin du cadre (segments publiés par `ProgressionPuces`, retirés quand elle se démonte).
  const [store] = useState(creerStoreCadre)
  // Générateur projeté en classe (`?projection=1`, iframe de la projection) : ce qui n'a rien à faire au tableau est
  // masqué (retour, « Aa », liens hors du générateur), l'écran affiché est signalé à la projection, rien n'est noté
  // dans « Ma progression » (ce n'est pas l'essai d'un élève). Voir `projectionGenerateur.ts`.
  const enProjection = new URLSearchParams(location.search).get('projection') === '1'

  const Component = useMemo(() => (entry ? lazy(entry.importComponent) : null), [entry])

  // Interrupteur « Pas à pas ⁄ Énoncé complet » (décision du 17/12/2026) : seulement pour un générateur qui a un adaptateur
  // papier ; mode = choix de l'appareil, sinon celui de la classe (page de classe, 0026), sinon « Pas à pas ».
  const avecEnonceComplet = !!generatorId && !!entry && aEnonceComplet(generatorId)
  const { mode } = useModeExercices()
  const enonceComplet = avecEnonceComplet && mode === 'enonce-complet'

  // « Mon suivi » (`lib/suiviEssais.ts`) : chaque exercice terminé (tous les écrans clos dans les puces
  // publiées) est noté dans CE navigateur seulement. Les générateurs sans puces notent eux-mêmes via
  // `SuiviEssaiContext`. Aucun effet visible sur le générateur.
  // Fin d'exercice (chantier E) : la carte « Exercice terminé » apparaît quand un essai est noté.
  const [fin, setFin] = useState<string | null>(null)
  const [tour, setTour] = useState(0)
  const fermerFin = useCallback(() => setFin(null), [])
  // Tour affiché (« générateur|tour ») : une reprise ne vaut que pour le tour qui suit le changement de mode.
  marquerTour(`${generatorId ?? ''}|${tour}`)
  const tourRef = useRef(tour)
  tourRef.current = tour
  // Changer de mode : appli remontée (en projection, nouvelle page d'annotations), carte de fin retirée — et LE MÊME
  // exercice (décision du professeur du 18/12/2026) : l'exercice affiché (graine, variante, empreinte) est repris par le
  // mode qui commence (`exerciceAffiche.ts` ; repli contrôlé sur un nouvel exercice quand il ne peut pas l'être).
  const changerMode = useCallback(
    (m: ModeExercices) => {
      const suivant = tourRef.current + 1
      if (generatorId) preparerReprise(`${generatorId}|${suivant}`, exerciceAffiche(generatorId))
      choisirMode(m)
      setFin(null)
      setTour(suivant)
    },
    [generatorId],
  )
  // Un bouton qui relance (« Nouvel exercice »…, même liste que le choix du type d'exercice) ou « Nouvel exercice de ce
  // type » : l'exercice noté est oublié AVANT que l'appli ne tire (phase de capture) — un tirage qui ne passerait pas par
  // une graine ne laisse jamais derrière lui un exercice périmé à reprendre.
  useEffect(() => {
    const racine = racineRef.current
    if (!racine) return
    const surClic = (e: MouseEvent) => {
      const b = e.target instanceof Element ? e.target.closest('button') : null
      if (!b || b.disabled) return
      if (b.classList.contains('ct-appliquer') || RELANCE_EXERCICE.test(b.textContent ?? '')) oublierExerciceAffiche()
    }
    racine.addEventListener('click', surClic, true)
    return () => racine.removeEventListener('click', surClic, true)
  }, [generatorId])
  const observateur = useMemo(
    () =>
      generatorId && entry
        ? observerProgression((ecrans) => {
            if (!enProjection) noterEssai(generatorId, ecrans)
            setFin(ecrans)
          })
        : null,
    [generatorId, entry, enProjection],
  )
  useEffect(() => setFin(null), [generatorId])
  useEffect(() => {
    if (!observateur) return
    observateur.segments(store.lire().segments)
    return store.abonner(() => observateur.segments(store.lire().segments))
  }, [store, observateur])
  // « Aide » touchée pendant l'écran en cours (bouton du générateur ou tiroir du cadre, qui clique le même).
  useEffect(() => {
    const racine = racineRef.current
    if (!racine || !observateur) return
    const surClic = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('.btn-aide, [data-bouton-aide]')) observateur.aide()
    }
    racine.addEventListener('click', surClic, true)
    return () => racine.removeEventListener('click', surClic, true)
  }, [observateur])
  const signalerVerdict = useCallback((revele: boolean) => observateur?.verdict(revele), [observateur])
  const noterSansPuces = useCallback<NoterEssai>(
    (ecrans, variante) => {
      if (generatorId && entry && !enProjection) noterEssai(generatorId, ecransDepuisPuces(ecrans), variante)
    },
    [generatorId, entry, enProjection],
  )
  // Mode projection : module chargé à la demande (rien de plus dans le paquet principal pour un élève).
  useEffect(() => {
    if (!enProjection) return
    let vivant = true
    let arreter: (() => void) | undefined
    void import('../entrainement/components/projectionGenerateur').then((m) => {
      if (vivant) arreter = m.brancherProjection(store, racineRef, () => tourRef.current)
    })
    return () => {
      vivant = false
      arreter?.()
    }
  }, [enProjection, store])

  // Confort de lecture (lot G) : un réglage changé (attributs `data-*` de <html> : taille, police…), une
  // police chargée, ou le panneau « Aa » ouvert sur ordinateur (classe `lecture-panneau-ouvert` : page
  // décalée de 420 px) change la géométrie sans toucher au DOM du générateur — le cadre (énoncé épinglé
  // à gauche, aperçu replié, barre du bas) se recalcule sur `resize` : on le lui envoie.
  useEffect(() => {
    let raf = 0
    const html = document.documentElement
    const etat = () => ['taille', 'police', 'interligne', 'espacement'].map((c) => html.getAttribute(`data-${c}`)).join('|') + html.classList.contains('lecture-panneau-ouvert')
    let avant = etat()
    const signaler = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
    }
    // Seulement quand un réglage ou l'ouverture du panneau change (jamais en boucle sur une autre classe).
    const observateur = new MutationObserver(() => {
      const maintenant = etat()
      if (maintenant === avant) return
      avant = maintenant
      signaler()
    })
    observateur.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-taille', 'data-police', 'data-interligne', 'data-espacement'] })
    document.fonts?.addEventListener?.('loadingdone', signaler)
    return () => {
      observateur.disconnect()
      document.fonts?.removeEventListener?.('loadingdone', signaler)
      cancelAnimationFrame(raf)
    }
  }, [])

  const { ordre } = useOrdreChapitres()
  // « Mon ordre des points » : numéro du point dans l'ordre du professeur / de la classe (`null` : masqué, nommé).
  const { ordre: ordrePoints } = useOrdrePointsDuSite()
  const section = useMemo(() => {
    if (!entry || !generatorId) return undefined
    const chapter = findChapter(entry.chantier, entry.chapitreSlug)
    const trouvee = chapter ? trouverSectionGenerateur(chapter, generatorId) : undefined
    return trouvee && chapter ? { ...trouvee, number: numeroAffichePoint(chapter, trouvee.id, reglagePointsDe(ordrePoints, chapter)) } : undefined
  }, [entry, generatorId, ordrePoints])
  // Renvois « (cours, point 4) » écrits dans le générateur : traduits à l'affichage quand « Mon ordre des points »
  // s'applique (numéros du professeur, point masqué nommé) — `lib/traductionRenvoisCours.ts`. Sans réglage : rien.
  // Sur `document.body` : « Je bloque », corrigé, aides, fin d'exercice et fenêtres portées hors du conteneur compris.
  useLayoutEffect(() => {
    if (!entry || !ordrePoints) return
    const chapitre = findChapter(entry.chantier, entry.chapitreSlug)
    if (!chapitre) return
    const table = tableRenvoisDe(chapitre, ordrePoints)
    const autres = new Map(
      (LEVELS.find((l) => l.slug === entry.chantier)?.chapters ?? [])
        .map((c) => [c.title.replace(/\$([^$]+)\$/g, '$1'), tableRenvoisDe(c, ordrePoints)] as const)
        .filter(([, t]) => !tableIdentite(t)),
    )
    if (tableIdentite(table) && autres.size === 0) return
    const propre = tableIdentite(table) ? null : table
    return observerRenvoisCours(document.body, (s) => traduireRenvoisCours(s, propre, (titre) => autres.get(titre) ?? null))
  }, [entry, ordrePoints])

  if (!entry || entry.chantier !== chantier) return <Navigate to="/" replace />
  const chapitreGen = findChapter(entry.chantier, entry.chapitreSlug)

  const lienChapitre = `/${entry.chantier}/${entry.chapitreSlug}${section ? `#${section.id}` : ''}`
  const libelleRetour = `Retour ${section ? `à « ${section.title} »` : `au chapitre « ${entry.chapitreTitle} »`}`

  // « ‹ » à deux choix (demande du professeur du 01/12/2026, `lib/retourGenerateur.ts`) : l'origine `?depuis=` dit
  // d'où vient l'élève ; chaque choix ramène la carte de CE générateur à l'écran (état `{ exercice }`). Sans origine :
  // lien d'avant, vers le point du cours.
  const depuis = lireDepuis(location.search)
  const etatRetour: EtatRetourExercice = { exercice: generatorId ?? '' }
  const versPoint: ChoixRetour = {
    to: lienChapitre,
    state: etatRetour,
    libelle: section?.number ? `${depuis === 'point' ? 'Retour au' : 'Aller au'} point ${section.number} du cours` : 'Aller au cours du chapitre',
    detail: section ? section.title : entry.chapitreTitle,
  }
  const versListe: ChoixRetour =
    depuis === 'entrainer'
      ? {
          to: `/entrainer?niveau=${encodeURIComponent(entry.chantier)}&chapitre=${encodeURIComponent(entry.chapitreSlug)}`,
          state: etatRetour,
          libelle: 'Retour à la liste des exercices',
          detail: 'M’entraîner',
        }
      : {
          to: `/${entry.chantier}/${entry.chapitreSlug}#entrainer`,
          state: etatRetour,
          libelle: depuis === 'point' ? 'Voir la liste des exercices' : 'Retour à la liste des exercices',
          detail: `Exercices du chapitre « ${entry.chapitreTitle} »`,
        }
  const choixRetour = depuis === null ? undefined : depuis === 'point' ? [versPoint, versListe] : [versListe, versPoint]

  return (
    <CadreGenerateurContext.Provider value={store}>
      <SuiviEssaiContext.Provider value={noterSansPuces}>
      <SuiviVerdictContext.Provider value={signalerVerdict}>
      {/* `data-tour` : appli remontée par la fin d'exercice (« Un autre exercice » sans bouton du générateur) — le choix du
          type d'exercice (`ChoixTypeExercice`) n'est réappliqué qu'à un nouveau tour, jamais au remontage qu'il provoque. */}
      <div className="entrainement" ref={racineRef} data-tour={tour}>
        <BarreGenerateur
          lienChapitre={lienChapitre}
          libelleRetour={libelleRetour}
          choix={choixRetour}
          projection={enProjection}
          contexte={`${LEVEL_LABELS[entry.chantier] ?? entry.chantier} · ${entry.chapitreTitle}`}
          bascule={avecEnonceComplet ? <BasculeMode mode={mode} onMode={changerMode} place="barre" /> : undefined}
        />
        {avecEnonceComplet && (
          <div className="gen-bascule-ligne">
            <BasculeMode mode={mode} onMode={changerMode} place="ligne" />
          </div>
        )}
        {/* Ligne du chapitre IMPRIMÉE : les générateurs écrivent « Chapitre n — Titre » (numéro du site) dans
            `.app-subtitle`, masquée à l'écran et désormais aussi à l'impression (`index.css`) ; à la place,
            le titre seul, ou le numéro du professeur connecté qui a rangé ses chapitres (`lib/ordreChapitres.ts`). */}
        {chapitreGen && (
          <div className="gen-chapitre-imprime">
            <span className="impression-seule">{`${LEVEL_LABELS[entry.chantier] ?? entry.chantier} · ${libelleChapitre(chapitreGen, ordre)}`}</span>
          </div>
        )}
        {generatorId && <LienVideoGenerateur generatorId={generatorId} />}
        {enonceComplet && generatorId ? (
          <Suspense fallback={null}>
            <EnonceComplet
              key={`${generatorId}-${tour}`}
              generatorId={generatorId}
              chantier={entry.chantier}
              titre={titreCarte(chapitreGen, generatorId) ?? entry.chapitreTitle}
              surtitre={`${LEVEL_LABELS[entry.chantier] ?? entry.chantier} — Entraînement`}
              projection={enProjection}
            />
          </Suspense>
        ) : (
          <Suspense fallback={null}>{Component && <Component key={tour} />}</Suspense>
        )}
        {fin && generatorId && !enonceComplet && (
          <FinExercice
            ecrans={fin}
            fermer={fermerFin}
            racineRef={racineRef}
            store={store}
            generatorId={generatorId}
            titre=""
            etape={section?.number ?? null}
            lienCours={lienChapitre}
            lienProgression={`/suivi?niveau=${encodeURIComponent(entry.chantier)}&chapitre=${encodeURIComponent(entry.chapitreSlug)}`}
            relancer={() => setTour((t) => t + 1)}
            sansLiens={enProjection}
          />
        )}
        <CadreActions racineRef={racineRef} />
        {/* Lecture à voix haute : « Écouter l'aide » ajouté aux aides de l'écran (aucun générateur réécrit). */}
        <EcouterAides racineRef={racineRef} />
        {generatorId && <JeBloque racineRef={racineRef} generatorId={generatorId} chantier={entry.chantier} chapitreSlug={entry.chapitreSlug} />}
      </div>
      </SuiviVerdictContext.Provider>
      </SuiviEssaiContext.Provider>
    </CadreGenerateurContext.Provider>
  )
}
