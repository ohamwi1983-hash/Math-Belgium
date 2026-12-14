import { ADRESSE_SITE } from '../lib/adresseSite'
import { chapitreDuSite, ordrePointsDuSite } from '../lib/ordrePoints'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SiteHeader } from '../components/SiteHeader'
import { LEVELS, type LevelEntry } from '../content/chaptersIndex'
import type { ChapterContent } from '../content/types'
import { useDocumentMeta } from '../lib/useDocumentMeta'
import { lireDernieresEtapes, lireParcours, pointAReprendre, titreCourt, type DerniereEtape, type EtatParcours } from '../lib/parcoursChapitre'
import { ATTRIBUT_ANNEE, anneeDeDepart, ecrireAnneeChoisie } from '../lib/anneeAccueil'
import { CarteMaClasse, LigneCodeClasse, PortesAccueil } from '../components/eleve/AccueilEleve'
import { VisiteAccueil } from '../components/eleve/VisiteAccueil'
import { GUIDE_ELEVE } from '../lib/liensGuide'
import { lireCodeGarde } from '../lib/pageClasse'
import { lienPreparerInterro } from '../lib/lienInterro'
import { chapitresDuSite, numeroDuSite, ordreDuSite, ordreRegle, useOrdreDuSite, type OrdreDuSite } from '../lib/ordreChapitres'

/** Teinte par niveau — réutilise les jetons déjà dédiés au codage couleur des diagrammes
 * (`--accent`/`--sky`/`--good`/`--plan`, voir `index.css`), jamais une couleur inventée pour l'occasion.
 * Par slug (et non par rang) : ajouter une année ne change pas la couleur des autres. */
const LEVEL_TONE: Record<string, string> = { '4e': 'accent', '5e-4h': 'sky', '5e-6h': 'good', '6e-4h': 'rose', '6e-6h': 'plan' }

const BASE_URL = ADRESSE_SITE

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`

/**
 * Ce que l'accueil montre selon l'année, en CSS seulement (règles générées depuis `LEVELS`, donc
 * présentes dans la page pré-rendue) : sans année (`<html>` sans `data-annee-accueil`), les cartes
 * « Tu es en… » ; avec une année, ses onglets, son titre et SES chapitres. Toutes les années restent
 * dans le DOM (liens de tous les chapitres dans le HTML pré-rendu, pour les moteurs de recherche).
 */
const REGLES_ANNEES = [
  `html:not([${ATTRIBUT_ANNEE}]) .accueil-avec-annee{display:none}`,
  `html[${ATTRIBUT_ANNEE}] .annees-choix{display:none}`,
  ...LEVELS.map((l) => `html:not([${ATTRIBUT_ANNEE}="${l.slug}"]) [data-annee-bloc="${l.slug}"]{display:none}`),
  // Avant le chargement du JS (attribut posé par `index.html`) : l'onglet de l'année déjà marqué.
  ...LEVELS.map((l) => `html[${ATTRIBUT_ANNEE}="${l.slug}"] .onglet-annee[data-niveau="${l.slug}"]{background:var(--ink);color:var(--surface)}`),
  // Ordre de la classe gardé sur l'appareil (`data-ordre-attente`, posé par `index.html`, retiré au premier rendu de
  // React) : la liste pré-rendue de cette année, dans l'ordre du site, n'est pas montrée le temps que React la range.
  ...LEVELS.map((l) => `html[data-ordre-attente="${l.slug}"] [data-annee-bloc="${l.slug}"] .accueil-chapitres[data-ordre="site"]{visibility:hidden}`),
].join('\n')

interface EtatChapitre {
  chapter: ChapterContent
  etat: EtatParcours
  total: number
  lues: number
  termine: boolean
  commence: boolean
  courant: boolean
}

interface Reprise {
  chapter: ChapterContent
  numero: number
  titre: string
  href: string
  lues: number
  total: number
  /** Chapitre terminé : « Reprendre » propose le chapitre suivant (`suivant`), sinon dit que c'est fini. */
  termine?: boolean
  suivant?: ChapterContent
}

/** Progression de chaque chapitre (lue dans le navigateur) et étape à reprendre de chaque année. « Reprendre » mène au
 * PREMIER point pas encore compris du dernier chapitre ouvert (12/12/2026) ; chapitre terminé → le chapitre suivant
 * dans l'ordre qui s'applique (professeur ou classe de l'élève, sinon le site). */
function lireProgression(): { chapitres: Record<string, EtatChapitre[]>; reprises: Record<string, Reprise | null> } {
  const dernieres = lireDernieresEtapes()
  const ordre = ordreDuSite().ordre
  const points = ordrePointsDuSite()
  const chapitres: Record<string, EtatChapitre[]> = {}
  const reprises: Record<string, Reprise | null> = {}
  for (const level of LEVELS) {
    const d: DerniereEtape | undefined = dernieres[level.slug]
    reprises[level.slug] = null
    chapitres[level.slug] = level.chapters.map((chapitreSite) => {
      // « Mon ordre des points » (0023) : point à reprendre dans l'ordre du professeur ; pour l'élève qui a le code, la
      // progression ne compte pas les points masqués.
      const chapter = chapitreDuSite(chapitreSite, points)
      const brut = lireParcours(chapitreSite)
      const etat = chapter === chapitreSite ? brut : { ...brut, lues: brut.lues.filter((id) => chapter.sections.some((x) => x.id === id)) }
      const total = chapter.sections.length
      const lues = etat.lues.length
      const courant = !!d && d.chapitre === chapter.slug && chapter.sections.some((s) => s.id === d.section)
      if (courant) {
        const section = pointAReprendre(chapter, etat)
        const base = { chapter, lues, total }
        if (section) {
          reprises[level.slug] = { ...base, numero: section.number, titre: titreCourt(section), href: `/${level.slug}/${chapter.slug}#${encodeURIComponent(section.id)}` }
        } else {
          const liste = chapitresDuSite(level.slug, ordre)
          const suivant = liste[liste.findIndex((c) => c.slug === chapter.slug) + 1]
          reprises[level.slug] = suivant
            ? { ...base, numero: 0, titre: suivant.title, href: `/${level.slug}/${suivant.slug}`, termine: true, suivant }
            : { ...base, numero: 0, titre: chapter.title, href: `/${level.slug}/${chapter.slug}`, termine: true }
        }
      }
      return { chapter, etat, total, lues, termine: total > 0 && lues === total, commence: lues > 0 || etat.derniere !== null, courant }
    })
  }
  return { chapitres, reprises }
}

function Barre({ valeur, total, ton }: { valeur: number; total: number; ton?: 'courant' }) {
  return (
    <span className={`accueil-barre${ton ? ` ${ton}` : ''}`} aria-hidden="true">
      <span style={{ width: `${total ? (100 * valeur) / total : 0}%` }} />
    </span>
  )
}

const Coche = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5 9-10" />
  </svg>
)

function ListeChapitres({ level, etats, site }: { level: LevelEntry; etats: EtatChapitre[]; site: OrdreDuSite }) {
  // « Mon ordre des chapitres » (11/12/2026) : ordre et numéros du professeur connecté, ou de la classe de l'élève
  // (code gardé) pour l'année rangée ; sinon ceux du site. `data-ordre` sert au filet anti-saut d'`index.html`.
  const ranges = chapitresDuSite(level.slug, site.ordre, etats.map((e) => e.chapter))
  const tries = ranges.map((c) => etats.find((e) => e.chapter.slug === c.slug)!)
  return (
    <ul className="accueil-chapitres" data-ordre={ordreRegle(level.slug, site.ordre) ? 'perso' : 'site'}>
      {tries.map(({ chapter, total, lues, termine, commence, courant }) => {
        const numero = numeroDuSite(chapter, site.ordre)
        return (
          <li key={chapter.slug}>
            <Link className={`accueil-chapitre${courant ? ' courant' : ''}${termine ? ' termine' : ''}`} to={`/${level.slug}/${chapter.slug}`}>
              <span className={`chapitre-pastille${numero === null && !termine ? ' sans-numero' : ''}`} aria-hidden="true">
                {termine ? <Coche /> : numero ?? ''}
              </span>
              <span className="chapitre-corps">
                <span className="chapitre-tete">
                  {numero !== null && <span className="chapitre-num">Chapitre {numero}</span>}
                  {(termine || commence) && <span className={`chapitre-pill${termine ? ' termine' : ''}`}>{termine ? 'terminé' : 'en cours'}</span>}
                </span>
                <span className="chapitre-titre">{chapter.title}</span>
                <span className="chapitre-etat">
                  {commence && <Barre valeur={lues} total={total} ton={courant && !termine ? 'courant' : undefined} />}
                  <span className="chapitre-compte">
                    {termine ? (
                      <>
                        <span className="compte-telephone">chapitre terminé</span>
                        <span className="compte-ordi">
                          {total} / {total} points
                        </span>
                      </>
                    ) : commence ? (
                      `${lues} / ${total} points`
                    ) : (
                      pluriel(total, 'point')
                    )}
                  </span>
                </span>
              </span>
              <span className="accueil-chevron" aria-hidden="true">
                ›
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** Note sous le titre de la liste : rien dans l'ordre du site ; sinon d'où vient l'ordre. */
function NoteOrdre({ niveau, site }: { niveau: string; site: OrdreDuSite }) {
  if (!ordreRegle(niveau, site.ordre)) return null
  const sansNumero = !site.ordre!.numeroter
  const texte =
    site.source === 'professeur'
      ? `Dans votre ordre des chapitres${sansNumero ? ', sans numéros' : ', avec vos numéros'} (réglage « Mon ordre des chapitres » de votre compte).`
      : `Dans l'ordre de ton professeur${sansNumero ? '' : ', avec ses numéros'}.`
  return <p className="accueil-ordre-note">{texte}</p>
}

/**
 * Page d'accueil « Mon année d'abord » (maquettes A, décision de l'utilisateur du 22/11/2026) :
 * l'élève choisit son année une fois (mémorisée dans son navigateur), puis voit « Reprendre »
 * (dernière étape ouverte de cette année), « Préparer mon interro » et SES chapitres avec leur
 * progression — celle des pages de chapitre (`lib/parcoursChapitre.ts`), jamais envoyée.
 * Depuis le 27/11/2026 (chantier E, maquette « accueil ») : carte « Ma classe » (code de classe gardé),
 * trois portes Mon cours (avec « Reprendre ») / M'entraîner / Préparer mon interro, ligne « Entre le code
 * donné par ton professeur », visite facultative — voir `.claude/rules/cote-eleve.md`, « Côté élève plus clair ».
 */
export function HomePage() {
  useDocumentMeta({
    title: 'Chapitres de maths — FWB',
    description:
      'Chapitres de cours de mathématiques narratifs pour la 4e, 5e et 6e (FWB), avec liens directs vers des exercices interactifs auto-corrigés.',
    path: '/',
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Chapitres de maths — FWB',
      description:
        'Chapitres de cours de mathématiques narratifs pour la 4e, 5e et 6e (FWB), avec liens directs vers des exercices interactifs auto-corrigés.',
      url: BASE_URL,
      inLanguage: 'fr-BE',
    },
  })

  const [annee, setAnnee] = useState<string | null>(anneeDeDepart)
  const { chapitres, reprises } = useMemo(lireProgression, [])
  // Code de classe gardé sur l'appareil (page `/classe`) : carte « Ma classe » ; sinon la ligne « Entre le code ».
  const [codeClasse] = useState(lireCodeGarde)
  // « Préparer mon interro » de chaque année : plan prérempli si le professeur a annoncé une interro (version gardée de la
  // page de classe), relu quand la carte « Ma classe » a relu la page.
  const lireLiensInterro = () => Object.fromEntries(LEVELS.map((l) => [l.slug, lienPreparerInterro(l.slug)]))
  const [liensInterro, setLiensInterro] = useState<Record<string, string>>(lireLiensInterro)
  // Ordre qui s'applique au site (professeur connecté, sinon classe de l'élève, sinon celui du site).
  const site = useOrdreDuSite()
  const { hash } = useLocation()

  // `/#chapitres` (« Cours » de la barre du bas sans chapitre en cours) : la liste des chapitres de l'année.
  useEffect(() => {
    if (hash !== '#chapitres') return
    const cible = document.getElementById(`chapitres-${annee ?? ''}`)
    cible?.scrollIntoView({ block: 'start' })
  }, [hash, annee])
  const onglets = useRef<(HTMLButtonElement | null)[]>([])
  const ongletAFocaliser = useRef<number>(-1)

  // L'année décide en CSS de ce qui est montré (voir `REGLES_ANNEES`) ; l'onglet choisi au clavier
  // (ou depuis une carte « Tu es en… ») reçoit le focus une fois visible.
  useLayoutEffect(() => {
    const racine = document.documentElement
    if (annee) racine.setAttribute(ATTRIBUT_ANNEE, annee)
    else racine.removeAttribute(ATTRIBUT_ANNEE)
    if (ongletAFocaliser.current >= 0) {
      onglets.current[ongletAFocaliser.current]?.focus()
      ongletAFocaliser.current = -1
    }
  }, [annee])

  function choisir(slug: string, focus?: boolean) {
    if (focus) ongletAFocaliser.current = LEVELS.findIndex((l) => l.slug === slug)
    setAnnee(slug)
    ecrireAnneeChoisie(slug)
  }

  function clavierOnglets(e: React.KeyboardEvent, i: number) {
    const n = LEVELS.length
    const cible = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1
    if (cible < 0) return
    e.preventDefault()
    choisir(LEVELS[cible].slug, true)
  }

  return (
    <>
      <SiteHeader />
      <style>{REGLES_ANNEES}</style>
      <main className="accueil">
        <div className="accueil-tete">
          <div>
            <p className="accueil-sur">Mathématiques · FWB</p>
            <h1 className="accueil-titre">
              Mes maths
              {LEVELS.map((l) => (
                <span key={l.slug} data-annee-bloc={l.slug}>
                  {' '}
                  de {l.label}
                </span>
              ))}
            </h1>
          </div>
          <div className="annees-onglets accueil-avec-annee" role="tablist" aria-label="Mon année" data-visite="annees">
            {LEVELS.map((l, i) => (
              <button
                key={l.slug}
                ref={(el) => {
                  onglets.current[i] = el
                }}
                type="button"
                role="tab"
                id={`onglet-annee-${l.slug}`}
                className="onglet-annee"
                data-niveau={l.slug}
                aria-selected={annee === l.slug}
                aria-controls={`annee-${l.slug}`}
                tabIndex={annee === l.slug || (!annee && i === 0) ? 0 : -1}
                onClick={() => choisir(l.slug)}
                onKeyDown={(e) => clavierOnglets(e, i)}
              >
                {l.label}
                <span className="onglet-compte"> · {pluriel(l.chapters.length, 'chapitre')}</span>
              </button>
            ))}
          </div>
        </div>

        {codeClasse && <CarteMaClasse code={codeClasse} onMiseAJour={() => setLiensInterro(lireLiensInterro())} />}

        <section className="annees-choix" aria-labelledby="titre-choix-annee">
          <h2 id="titre-choix-annee">Tu es en…</h2>
          <p className="choix-aide">Choisis ton année : tu verras tes chapitres et où tu en es. Tu pourras en changer quand tu veux.</p>
          <div className="choix-cartes" style={{ '--n-annees': LEVELS.length } as React.CSSProperties}>
            {LEVELS.map((l) => (
              <button
                key={l.slug}
                type="button"
                className="choix-carte"
                style={{ '--annee-c': `var(--${LEVEL_TONE[l.slug] ?? 'accent'})` } as React.CSSProperties}
                onClick={() => choisir(l.slug, true)}
              >
                <span className="choix-nom">{l.label}</span>
                <span className="choix-compte">{pluriel(l.chapters.length, 'chapitre')}</span>
              </button>
            ))}
          </div>
        </section>

        {LEVELS.map((l) => {
          const reprise = reprises[l.slug]
          return (
            <div key={l.slug} className="accueil-annee" id={`annee-${l.slug}`} role="tabpanel" aria-labelledby={`onglet-annee-${l.slug}`} data-annee-bloc={l.slug}>
              {/* Trois portes (maquette « accueil » du 27/11/2026) : Mon cours (avec « Reprendre »), M'entraîner, Préparer mon interro. */}
              <PortesAccueil
                niveau={l.slug}
                reprise={
                  reprise
                    ? { chapitre: reprise.chapter.title, slug: reprise.chapter.slug, numero: reprise.numero, href: reprise.href, ...(reprise.termine ? { suivant: reprise.suivant?.title ?? null } : {}) }
                    : null
                }
                lienInterro={liensInterro[l.slug]}
              />
              {!codeClasse && <LigneCodeClasse />}
              <h2 className="accueil-liste-titre" id={`chapitres-${l.slug}`}>
                {l.chapters.length === 1 ? `Le chapitre de ${l.label}` : `Les ${pluriel(l.chapters.length, 'chapitre')} de ${l.label}`}
              </h2>
              <NoteOrdre niveau={l.slug} site={site} />
              {l.chapters.length === 0 ? <p className="empty-note">Aucun chapitre publié pour l'instant.</p> : <ListeChapitres level={l} etats={chapitres[l.slug]} site={site} />}
            </div>
          )
        })}

        <p className="accueil-appareil accueil-avec-annee">Ta progression reste sur cet appareil : rien n'est envoyé.</p>
        {/* Lien discret vers le guide (12/12/2026) : tout ce que le site permet, côté élève. */}
        <p className="accueil-guide">
          <Link to={GUIDE_ELEVE}>Guide : tout ce que tu peux faire sur le site</Link>
        </p>
      </main>
      <VisiteAccueil />
    </>
  )
}
