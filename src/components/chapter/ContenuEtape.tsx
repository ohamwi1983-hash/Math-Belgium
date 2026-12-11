import { Fragment, Suspense, useEffect, useId, useRef, useState } from 'react'
import { PastillesCompetences } from '../PastillesCompetences'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Block, ChapterSection } from '../../content/types'
import { RichText } from '../Math'
import { Illustration } from '../illustrations/Illustration'
import { BlockList, BlockRenderer } from './BlockRenderer'
import { Icone } from './Icones'
import type { NomIcone } from './Icones'
import { estGenerateurMigre, generatorLink } from '../../lib/generatorLink'
import { avecDepuis, idExercice, type Depuis } from '../../lib/retourGenerateur'
import { useEssais } from '../../lib/useEssais'
import { LIBELLE_ETAT_GENERATEUR, etatGenerateur } from '../../lib/guideEleve'
import { useReglagesLecture } from '../../lib/reglagesLecture'
import { arreter, lire, useLecture, voixDisponible } from '../../lib/voixLecture'
import { phrasesDe } from '../../lib/phrasesPage'
import { PorteeMots, SansMotsDuCours } from '../motsDuCoursContexte'
import { useDesignation } from './designationPassage'
import { AjoutIci, CadreBloc, TexteCorrigeable, useCorrectionActive } from '../correction/accroche'
import { metaBloc } from '../../lib/correctionsCours'
import { EncadreImpression, useImpressionPanneau } from './impressionContexte'

type BlocDe<K extends Block['kind']> = Extract<Block, { kind: K }>
export type BlocAtelier = BlocDe<'atelier'>
export type BlocVideo = BlocDe<'video'>
export type BlocEntrainement = BlocDe<'entrainement'>

/** Panneau plein écran (téléphone) / grand panneau (ordinateur) : atelier ou vidéo. */
export type Panneau = { type: 'atelier'; bloc: BlocAtelier } | { type: 'video'; bloc: BlocVideo }

/** Kinds qui ne restent PAS dans le fil de lecture à l'écran. Tous sont déjà `no-export` (jamais
 * imprimés ni exportés) — sauf les exemples, rendus aussi à leur place pour l'impression. */
const HORS_FIL = new Set<Block['kind']>(['exemple', 'exempleLibre', 'application', 'historique', 'video', 'atelier', 'entrainement'])

/** Chemin (coordonnées du code) de la liste de blocs affichée, en mode correction : `s:<id>/blocks` ou `intro/blocks`. */
function listeDeBlocs(blocks: Block[]): string | null {
  for (const b of blocks) {
    const c = metaBloc(b)?.chemin
    const m = c ? /^((?:intro|s:[^/]+)\/blocks)\//.exec(c) : null
    if (m) return m[1]
  }
  return null
}

/** « Manipule toi-même — Somme de deux vecteurs » → « Somme de deux vecteurs ». */
export function titreAtelier(b: BlocAtelier): string {
  const t = b.label.replace(/^Manipule toi-même\s*[:—–-]\s*/, '')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/**
 * Contenu d'une étape (une section, ou l'intro « Avant de commencer ») tel que l'affiche le parcours.
 *
 * Les blocs du cours restent dans l'ordre écrit. Les exemples sont rendus à leur place (classe
 * `en-tiroir` : visibles à l'impression, dans l'export et le pré-rendu, masqués à l'écran) ; à
 * l'écran, chaque partie de l'étape (le texte jusqu'au prochain sous-titre `subheading`) se termine
 * par ses cartes « Manipuler » puis ses tiroirs repliés (exemples résolus pas à pas, « Dans la vraie
 * vie », « Le sais-tu ? ») ; l'étape se termine par ses vidéos et ses cartes « À toi ». Sur grand
 * écran (`colonneDroite`), ateliers, vidéos et « À toi » vont dans la colonne de droite.
 *
 * Tout ce qui est propre à l'écran porte `no-export` (retiré de l'export, masqué à l'impression) :
 * le chapitre imprimé reste exactement celui d'avant.
 */
export function ContenuEtape({
  blocks,
  actif,
  colonneDroite,
  ouvrirPanneau,
}: {
  blocks: Block[]
  /** Étape affichée : les tiroirs d'exemples (doublons à l'écran) ne sont construits que pour elle. */
  actif: boolean
  colonneDroite: boolean
  ouvrirPanneau: (p: Panneau) => void
}) {
  // Parties : un nouveau segment à chaque sous-titre.
  const segments: Block[][] = [[]]
  for (const b of blocks) {
    if (b.kind === 'subheading' && segments[segments.length - 1].length > 0) segments.push([])
    segments[segments.length - 1].push(b)
  }
  const videos = blocks.filter((b): b is BlocVideo => b.kind === 'video')
  const entrainements = blocks.filter((b): b is BlocEntrainement => b.kind === 'entrainement')
  // « Touche le passage dans la page » (« Je n'ai pas compris ce point ») : repères posés seulement pendant la désignation,
  // pour l'étape affichée (rang du bloc dans la section). Sinon `undefined` : DOM inchangé.
  const designation = useDesignation() && actif
  const rangBloc = (b: Block) => (designation ? blocks.indexOf(b) : undefined)
  // Mode correction (administrateur, 0018) : chaque bloc de premier niveau dans son cadre (barre, masquer, ajouter).
  const correction = useCorrectionActive()
  const listeBlocs = correction && blocks.length ? listeDeBlocs(blocks) : null
  // Panneau « Imprimer le chapitre » (professeur) seulement : « Le sais-tu ? » / « À quoi ça sert ? » imprimables à leur place.
  const impression = useImpressionPanneau()

  return (
    <>
      {listeBlocs && (
        <Suspense fallback={null}>
          <AjoutIci blocs={listeBlocs} apres={-1} />
        </Suspense>
      )}
      {segments.map((seg, i) => {
        const ateliers = colonneDroite ? [] : seg.filter((b): b is BlocAtelier => b.kind === 'atelier')
        const tiroirs = seg.filter((b) => b.kind === 'exemple' || b.kind === 'exempleLibre' || b.kind === 'application' || b.kind === 'historique')
        // Ordre des tiroirs : exemples, puis vraie vie, puis « Le sais-tu ? ».
        const rang = (b: Block) => (b.kind === 'application' ? 1 : b.kind === 'historique' ? 2 : 0)
        tiroirs.sort((a, b) => rang(a) - rang(b))
        const tiroirsVisibles = actif ? tiroirs : tiroirs.filter((b) => b.kind === 'application' || b.kind === 'historique')
        return (
          <Fragment key={i}>
            {seg.map((b, j) => {
              const rendu = HORS_FIL.has(b.kind) ? (
                b.kind === 'exemple' || b.kind === 'exempleLibre' ? (
                  <BlockRenderer block={b} enTiroir />
                ) : impression && (b.kind === 'historique' || b.kind === 'application') ? (
                  <EncadreImpression block={b} />
                ) : null
              ) : (
                <BlockRenderer block={b} />
              )
              return (
                <Fragment key={j}>
                  {designation && !HORS_FIL.has(b.kind) && b.kind !== 'subheading' ? <span hidden data-pc-repere={rangBloc(b)} /> : null}
                  {correction ? (
                    <Suspense fallback={rendu}>
                      <CadreBloc bloc={b} horsFil={rendu === null}>
                        {rendu}
                      </CadreBloc>
                    </Suspense>
                  ) : (
                    rendu
                  )}
                </Fragment>
              )
            })}
            {(ateliers.length > 0 || tiroirsVisibles.length > 0) && (
              <div className="etape-annexes no-export">
                {ateliers.map((b, j) => (
                  <CarteManipuler key={j} bloc={b} ouvrir={() => ouvrirPanneau({ type: 'atelier', bloc: b })} repere={rangBloc(b)} />
                ))}
                {tiroirsVisibles.length > 0 && (
                  <div className="tiroirs">
                    {tiroirsVisibles.map((b, j) => (
                      <TiroirBloc key={j} bloc={b} repere={rangBloc(b)} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </Fragment>
        )
      })}
      {!colonneDroite && (videos.length > 0 || entrainements.length > 0) && (
        <div className="etape-annexes no-export">
          {videos.length > 0 && (
            <div className="tiroirs">
              {videos.map((b, j) => (
                <TiroirVideo key={j} bloc={b} repere={rangBloc(b)} />
              ))}
            </div>
          )}
          {entrainements.map((b, j) => (
            <CarteAToi key={j} bloc={b} depuis="point" />
          ))}
        </div>
      )}
    </>
  )
}

/** Colonne de droite (ordinateur large) : ateliers, vidéos et « À toi » de l'étape affichée. */
export function ColonneDroite({ blocks, ouvrirPanneau }: { blocks: Block[]; ouvrirPanneau: (p: Panneau) => void }) {
  const designation = useDesignation()
  const rangBloc = (b: Block) => (designation ? blocks.indexOf(b) : undefined)
  const ateliers = blocks.filter((b): b is BlocAtelier => b.kind === 'atelier')
  const videos = blocks.filter((b): b is BlocVideo => b.kind === 'video')
  const entrainements = blocks.filter((b): b is BlocEntrainement => b.kind === 'entrainement')
  if (!ateliers.length && !videos.length && !entrainements.length) return null
  return (
    <>
      {ateliers.map((b, i) => (
        <CarteManipuler key={`a${i}`} bloc={b} ouvrir={() => ouvrirPanneau({ type: 'atelier', bloc: b })} repere={rangBloc(b)} />
      ))}
      {videos.map((b, i) => (
        <CarteVideo key={`v${i}`} bloc={b} ouvrir={() => ouvrirPanneau({ type: 'video', bloc: b })} repere={rangBloc(b)} />
      ))}
      {entrainements.map((b, i) => (
        <CarteAToi key={`e${i}`} bloc={b} compacte depuis="point" />
      ))}
    </>
  )
}

/** « L'essentiel » d'une étape (champ `essentiel` de la section), encadré orange. */
export function Essentiel({
  phrases,
  repere,
  section,
}: {
  phrases: string[]
  /** Désignation d'un passage : −1. */
  repere?: number
  /** Section affichée (mode correction : chaque phrase se corrige). */
  section?: ChapterSection
}) {
  return (
    <section className="essentiel no-export" aria-label="L'essentiel" data-pc-bloc={repere}>
      <p className="etiquette">
        <Icone nom="cible" taille={16} />
        L’essentiel
      </p>
      <PorteeMots valeur={phrases}>
        {phrases.map((p, i) => (
          <p key={i}>
            <TexteCorrigeable text={p} objet={section} champ={`essentiel/${i}`} />
          </p>
        ))}
      </PorteeMots>
    </section>
  )
}

// ---------- tiroirs ----------

function Tiroir({
  icone,
  titre,
  ton,
  paresseux,
  repere,
  children,
}: {
  icone: NomIcone
  titre: ReactNode
  ton: 'exemple' | 'vraie-vie' | 'histoire' | 'video'
  /** Contenu construit seulement à l'ouverture (lecteur vidéo). */
  paresseux?: boolean
  /** Désignation d'un passage : rang du bloc. */
  repere?: number
  children: ReactNode
}) {
  const [ouvert, setOuvert] = useState(false)
  const id = useId()
  return (
    <div className={`tiroir tiroir-${ton}${ouvert ? ' ouvert' : ''}`} data-pc-bloc={repere}>
      <button type="button" className="tiroir-bouton" aria-expanded={ouvert} aria-controls={id} onClick={() => setOuvert((o) => !o)}>
        <span className="tiroir-icone">
          <Icone nom={icone} />
        </span>
        <span className="tiroir-titre">{titre}</span>
        <span className="tiroir-signe" aria-hidden="true">
          {ouvert ? '−' : '+'}
        </span>
      </button>
      <div id={id} className="tiroir-corps" hidden={!ouvert}>
        {(!paresseux || ouvert) && children}
      </div>
    </div>
  )
}

function TiroirBloc({ bloc, repere }: { bloc: Block; repere?: number }) {
  // Exemple relu pas à pas, « Dans la vraie vie », « Le sais-tu ? » : un bloc pour les mots du cours.
  return (
    <PorteeMots valeur={bloc}>
      <TiroirBlocContenu bloc={bloc} repere={repere} />
    </PorteeMots>
  )
}

function TiroirBlocContenu({ bloc, repere }: { bloc: Block; repere?: number }) {
  switch (bloc.kind) {
    case 'exemple': {
      const n = bloc.steps.length
      return (
        <Tiroir repere={repere} icone="livre" ton="exemple" titre={<>Exemple résolu{bloc.badge ? ` : ${bloc.badge}` : ''}{n > 1 ? <span className="tiroir-sous"> · {n} étapes</span> : null}</>}>
          <ExemplePasAPas bloc={bloc} />
        </Tiroir>
      )
    }
    case 'exempleLibre': {
      const titre = bloc.label ?? 'Exemple résolu'
      return (
        <Tiroir repere={repere} icone="livre" ton="exemple" titre={titre}>
          <ExempleLibrePasAPas bloc={bloc} />
        </Tiroir>
      )
    }
    case 'application':
      return (
        <Tiroir repere={repere} icone="avion" ton="vraie-vie" titre={<>Dans la vraie vie : {bloc.titre}</>}>
          {bloc.image && <img className="tiroir-vignette" src={bloc.image.src} alt={bloc.image.alt} loading="lazy" />}
          <p>
            <TexteCorrigeable text={bloc.text} objet={bloc} champ="text" />
          </p>
          {bloc.domaines.length > 0 && <p className="tiroir-domaines">{bloc.domaines.join(' · ')}</p>}
          {bloc.illustrations?.map((spec, i) => (
            <Illustration key={i} spec={spec} />
          ))}
        </Tiroir>
      )
    case 'historique':
      return (
        <Tiroir repere={repere} icone="parchemin" ton="histoire" titre={<>Le sais-tu ? {bloc.titre}</>}>
          {bloc.image && <img className="tiroir-vignette" src={bloc.image.src} alt={bloc.image.alt} title={bloc.image.caption} loading="lazy" />}
          <p>
            <TexteCorrigeable text={bloc.text} objet={bloc} champ="text" />
          </p>
        </Tiroir>
      )
    default:
      return null
  }
}

function TiroirVideo({ bloc, repere }: { bloc: BlocVideo; repere?: number }) {
  if (!bloc.youtubeId) {
    return (
      <p className="tiroir-inactif" data-pc-bloc={repere}>
        <span className="tiroir-icone">
          <Icone nom="lecture" />
        </span>
        Vidéo à venir : {bloc.title}
      </p>
    )
  }
  return (
    <Tiroir icone="lecture" ton="video" titre={<>Vidéo : {bloc.title}</>} paresseux repere={repere}>
      <LecteurVideo bloc={bloc} />
    </Tiroir>
  )
}

export function LecteurVideo({ bloc }: { bloc: BlocVideo }) {
  return (
    <div className="video-embed">
      <iframe
        src={`https://www.youtube.com/embed/${bloc.youtubeId}`}
        title={bloc.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
}

/** Exemple résolu révélé pas à pas : l'énoncé, puis une étape à la fois (« Montrer l'étape
 * suivante », « Tout montrer »), enfin le résultat encadré.
 *
 * Exemples guidés (onglet « Aides », activé d'office, planche 07) : l'étape en cours entourée et les
 * précédentes plus discrètes (CSS seul, `lecture.css` § 6 : `pas-fin` = le résultat est l'étape en
 * cours, `pas-tout` = « Tout montrer » touché, plus rien n'est mis en avant), et « Écouter l'étape n »
 * (`lib/voixLecture.ts`), seulement à l'écran et si le navigateur a une synthèse vocale. Option
 * « Correspondances » : la légende des paires annotées (`correspondances`), sous l'énoncé. */
export function ExemplePasAPas({ bloc }: { bloc: BlocDe<'exemple'> }) {
  const aUnResultat = bloc.result.tag.trim() !== '' || bloc.result.text.trim() !== ''
  const total = bloc.steps.length + (aUnResultat ? 1 : 0)
  const [vus, setVus] = useState(Math.min(1, total))
  const [toutDemande, setToutDemande] = useState(false)
  const tout = vus >= total
  const r = useReglagesLecture()
  const liste = useRef<HTMLOListElement>(null)
  const resultat = useRef<HTMLDivElement>(null)
  const finAvecResultat = tout && aUnResultat
  const classe = `pas-a-pas${toutDemande ? ' pas-tout' : finAvecResultat ? ' pas-fin' : ''}`
  const paires = r.correspondances === 'oui' ? bloc.correspondances : undefined
  return (
    <div className={classe}>
      {bloc.formula && (
        <p className="pas-enonce">
          <RichText text={bloc.formula} />
        </p>
      )}
      {paires && paires.length > 0 && <LegendeCorrespondances paires={paires} />}
      <ol className="pas-liste" aria-live="polite" ref={liste}>
        {bloc.steps.slice(0, vus).map((s, i) => (
          <li key={i}>
            <span className="pas-num" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              {s.tag && <span className="pas-tag">{s.tag}</span>}
              <RichText text={s.text} />
            </div>
          </li>
        ))}
      </ol>
      {tout && aUnResultat && (
        <div ref={resultat} className={`exemple-result${bloc.result.isEmpty ? ' is-empty' : ''}`}>
          <span className="tag">{bloc.result.tag}</span>
          <RichText text={bloc.result.text} />
        </div>
      )}
      {tout && bloc.illustration && <Illustration spec={bloc.illustration} />}
      <BoutonsPas
        vus={vus}
        total={total}
        setVus={setVus}
        toutMontrer={() => {
          setToutDemande(true)
          setVus(total)
        }}
        ecouter={
          r.exemples === 'guides' && !toutDemande
            ? {
                numero: Math.min(vus, bloc.steps.length),
                cible: () => (finAvecResultat ? resultat.current : (liste.current?.lastElementChild ?? null)),
                estResultat: finAvecResultat,
              }
            : undefined
        }
      />
    </div>
  )
}

/** Légende des correspondances : « u₆ → 22 (trait plein) · u₁ → 7 (tirets) · (6 − 1) → 5 (double trait) »,
 * avec les mêmes couleurs ET les mêmes traits que dans l'exemple (jamais la couleur seule). */
function LegendeCorrespondances({ paires }: { paires: [string, string][] }) {
  const traits = ['trait plein', 'tirets', 'double trait']
  return (
    <p className="corresp-legende no-export">
      Ce qui se correspond&nbsp;:{' '}
      {paires.slice(0, 3).map(([de, vers], i) => (
        <Fragment key={i}>
          {i > 0 && ' · '}
          <span className="corresp-paire">
            <RichText text={`$\\htmlClass{m${i + 1}}{${de}} \\to \\htmlClass{m${i + 1}}{${vers}}$`} />
          </span>{' '}
          ({traits[i]})
        </Fragment>
      ))}
    </p>
  )
}

/** Exemple en forme libre : chaque bloc (paragraphe, tableau, figure…) est une étape. */
export function ExempleLibrePasAPas({ bloc }: { bloc: BlocDe<'exempleLibre'> }) {
  const total = bloc.blocks.length
  const [vus, setVus] = useState(Math.min(1, total))
  const [toutDemande, setToutDemande] = useState(false)
  const r = useReglagesLecture()
  const blocs = useRef<HTMLDivElement>(null)
  return (
    <div className={`pas-a-pas pas-libre${toutDemande ? ' pas-tout' : ''}`}>
      <div className="pas-blocs" aria-live="polite" ref={blocs}>
        <BlockList blocks={bloc.blocks.slice(0, vus)} />
      </div>
      <BoutonsPas
        vus={vus}
        total={total}
        setVus={setVus}
        toutMontrer={() => {
          setToutDemande(true)
          setVus(total)
        }}
        ecouter={
          r.exemples === 'guides' && !toutDemande && total > 1
            ? { numero: vus, cible: () => blocs.current?.lastElementChild ?? null, estResultat: false }
            : undefined
        }
      />
    </div>
  )
}

/** Le bouton « Écouter » n'existe qu'après le montage, à l'écran (jamais au pré-rendu), et seulement si
 * le navigateur a une synthèse vocale. */
function useVoixPossible(): boolean {
  const [possible, setPossible] = useState(false)
  useEffect(() => {
    setPossible(voixDisponible() && !(window as { __prerendu?: boolean }).__prerendu)
  }, [])
  return possible
}

function BoutonsPas({
  vus,
  total,
  setVus,
  toutMontrer,
  ecouter,
}: {
  vus: number
  total: number
  setVus: (n: number) => void
  toutMontrer: () => void
  ecouter?: { numero: number; cible: () => Element | null; estResultat: boolean }
}) {
  const voix = useVoixPossible()
  const montrerEcouter = voix && !!ecouter
  const source = useId()
  const lecture = useLecture()
  const lit = !!lecture && lecture.source === source
  if (vus >= total && !montrerEcouter) return null
  return (
    <div className="pas-boutons">
      {vus < total && (
        <>
          <button type="button" className="btn-parcours" onClick={() => setVus(vus + 1)}>
            Montrer l’étape suivante
          </button>
          <button type="button" className="btn-parcours btn-discret" onClick={toutMontrer}>
            Tout montrer
          </button>
        </>
      )}
      {montrerEcouter && (
        <button
          type="button"
          className={`pas-ecouter no-export${lit ? ' est-actif' : ''}`}
          aria-pressed={lit}
          onClick={() => {
            if (lit) return arreter()
            const el = ecouter.cible()
            const titre = ecouter.estResultat ? 'Résultat' : `Étape ${ecouter.numero}`
            // Lecture phrase par phrase (moteur `voixLecture.ts`) : la phrase lue est surlignée dans l'exemple.
            if (el) lire(phrasesDe(el, { prefixe: `${titre}.` }), { source, titre: `Exemple · ${titre.toLowerCase()}`, zone: el })
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a10 10 0 0 1 0 14" />
          </svg>
          {ecouter.estResultat ? 'Écouter le résultat' : `Écouter l’étape ${ecouter.numero}`}
        </button>
      )}
    </div>
  )
}

// ---------- cartes ----------

function CarteManipuler({ bloc, ouvrir, repere }: { bloc: BlocAtelier; ouvrir: () => void; repere?: number }) {
  return (
    <div className="carte-manipuler" data-pc-bloc={repere}>
      <p className="etiquette">
        <Icone nom="main" taille={16} />
        Manipuler
      </p>
      <p className="carte-titre">{titreAtelier(bloc)}</p>
      {bloc.caption && (
        <p className="carte-legende">
          {/* Consigne d'atelier : pas de mot du cours souligné (carte, comme les widgets). */}
          <SansMotsDuCours>
            <RichText text={bloc.caption} />
          </SansMotsDuCours>
        </p>
      )}
      <button type="button" className="btn-parcours btn-plein" onClick={ouvrir} aria-haspopup="dialog">
        Ouvrir l’atelier
      </button>
    </div>
  )
}

function CarteVideo({ bloc, ouvrir, repere }: { bloc: BlocVideo; ouvrir: () => void; repere?: number }) {
  return (
    <div className="carte-video" data-pc-bloc={repere}>
      <p className="etiquette">
        <Icone nom="lecture" taille={16} />
        Vidéo
      </p>
      {bloc.youtubeId ? (
        <button type="button" className="carte-video-bouton" onClick={ouvrir} aria-haspopup="dialog">
          {bloc.title}
        </button>
      ) : (
        <p className="carte-video-attente">À venir : {bloc.title}</p>
      )}
    </div>
  )
}

/** Carte « À toi » : renvoie vers le générateur d'exercices de l'étape.
 * `depuis` : origine passée au générateur (`?depuis=`, voir `lib/retourGenerateur.ts`) — son « ‹ » propose alors de
 * revenir ici ; `data-exercice` : la carte ramenée à l'écran au retour ; `ancre` : `id="exercice-<id>"` (liste). */
export function CarteAToi({ bloc, compacte, avecCompetences, depuis, ancre }: { bloc: BlocEntrainement; compacte?: boolean; avecCompetences?: boolean; depuis?: Depuis; ancre?: boolean }) {
  const href = avecDepuis(generatorLink(bloc.chantier, bloc.generatorId), depuis)
  const migre = estGenerateurMigre(bloc.chantier, bloc.generatorId)
  // État « à revoir / nouveau / réussi » (12/12/2026) : même règle et même source que « Ma progression » et
  // « M'entraîner » (`etatGenerateur`, essais gardés sur l'appareil), lecture seule ; rien au pré-rendu.
  const essais = useEssais()
  const etat = essais ? etatGenerateur(essais[bloc.generatorId]) : null
  const libelle = (
    <>
      S’entraîner <span aria-hidden="true">›</span>
    </>
  )
  return (
    <div className="carte-atoi" data-exercice={bloc.generatorId} id={ancre ? idExercice(bloc.generatorId) : undefined}>
      <p className="etiquette">
        <Icone nom="cible" taille={16} />
        À toi
        <span className="carte-atoi-id">{bloc.generatorId}</span>
        {etat && (
          <span className={`ge-etat ge-etat-${etat} carte-atoi-etat`}>
            <span className="sr-only">État : </span>
            {LIBELLE_ETAT_GENERATEUR[etat]}
          </span>
        )}
      </p>
      <p className="carte-titre">{bloc.title}</p>
      {avecCompetences && <PastillesCompetences generatorId={bloc.generatorId} titre={bloc.title} />}
      {!compacte && bloc.description.map((d, i) => <p key={i} className="carte-desc">{d}</p>)}
      {migre ? (
        <Link className="btn-parcours btn-atoi" to={href} aria-label={`S'entraîner : ${bloc.title}`}>
          {libelle}
        </Link>
      ) : (
        <a className="btn-parcours btn-atoi" href={href} target="_blank" rel="noopener noreferrer" aria-label={`S'entraîner : ${bloc.title} (nouvel onglet)`}>
          {libelle} <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  )
}
