import { ADRESSE_SITE } from '../../lib/adresseSite'
import { lazy, Suspense, useEffect, useMemo, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SiteHeader } from '../SiteHeader'
import { useDocumentMeta } from '../../lib/useDocumentMeta'
import { CONTENU, LIEN_CONTENU, lienContenuChapitre } from '../../content/guide'
import type { AnneeResume, AtelierContenu, ChapitreResume, DetailChapitreContenu, ExerciceContenu } from '../../content/guide/contenuTypes'
import { VignetteGuide } from './CaptureGuide'
import { nb } from './TexteGuide'
import './guide.css'
import './contenu.css'

/**
 * « Tout le contenu du site » (12/12/2026, chantier « vitrine » V4, choix du professeur : « Liste par chapitre ») :
 * `/guide/contenu` (chiffres du site, puis chaque chapitre de chaque année avec ses nombres) et
 * `/guide/contenu/<niveau>/<chapitre>` (par point du cours : exercices — titre, code, compétences, « Essayer » — et
 * ateliers ; quiz de fin ; liens vers le chapitre, sa feuille d'exercices, sa projection). Ton neutre (élève et
 * professeur). Données : inventaire LÉGER écrit au build par `scripts/guide/inventaire-contenu.mjs` (jamais les données
 * complètes des chapitres) ; la liste détaillée (`contenuDetail.ts`) n'est chargée que sur la page d'un chapitre.
 * Pages publiques, pré-rendues (`routesGuide()`). Règles : `.claude/rules/guide.md`.
 */

const BASE_URL = ADRESSE_SITE
const COMPETENCES = ['Connaître', 'Appliquer', 'Transférer']

/** « 1 737 » (espace fine insécable des milliers). */
const nombre = (n: number) => n.toLocaleString('fr-BE')
const pluriel = (n: number, un: string, plusieurs: string) => `${nombre(n)} ${n > 1 ? plusieurs : un}`

/** Un mot à trait d'union (« Teste-toi », « toi-même ») n'est jamais coupé en fin de ligne. */
function sansCoupure(texte: string): ReactNode[] {
  return nb(texte)
    .split(/(\S+-\S+(?:\u00a0»)?)/)
    .map((m, i) => (i % 2 ? <span key={i} className="ct-insecable">{m}</span> : m))
}

/** Nombres d'un chapitre : un morceau insécable par nombre, séparés par « · ». */
function Nombres({ c }: { c: ChapitreResume }) {
  return (
    <>
      {nombresChapitre(c).map((t, i) => (
        <span key={i}>
          {i > 0 && ' · '}
          <span className="ct-insecable">{nb(t)}</span>
        </span>
      ))}
    </>
  )
}

interface Element {
  libelle: string
  lien?: string
}

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="page-guide">
      <SiteHeader />
      <main className="gd ct">{children}</main>
    </div>
  )
}

function Fil({ elements }: { elements: Element[] }) {
  return (
    <nav className="gc-fil" aria-label="Fil d’Ariane">
      {elements.map((e, i) => (
        <span key={i}>
          {i > 0 && <span aria-hidden="true"> › </span>}
          {e.lien ? <Link to={e.lien}>{nb(e.libelle)}</Link> : <span aria-current="page">{nb(e.libelle)}</span>}
        </span>
      ))}
    </nav>
  )
}

const jsonFil = (elements: Element[], ici: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: elements.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.libelle, item: `${BASE_URL}${e.lien ?? ici}` })),
})

/** Nombres d'un chapitre, en une ligne (zéros omis). */
function nombresChapitre(c: ChapitreResume): string[] {
  return [
    pluriel(c.points, 'point', 'points'),
    c.exercices ? pluriel(c.exercices, 'exercice', 'exercices') : '',
    c.ateliers ? pluriel(c.ateliers, 'atelier', 'ateliers') : '',
    c.exemples ? pluriel(c.exemples, 'exemple résolu', 'exemples résolus') : '',
    c.cartes ? pluriel(c.cartes, 'carte « Teste-toi »', 'cartes « Teste-toi »') : '',
    c.mots ? pluriel(c.mots, 'mot du cours', 'mots du cours') : '',
  ].filter(Boolean)
}

/* --------------------------------------------------------------------------------------------- index */

function Index() {
  const c = CONTENU.chiffres
  // « ‹ Tous les chapitres de 4e » (`/guide/contenu#4e`) : le routeur ne fait pas défiler jusqu'à l'ancre.
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = window.setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' }), 60)
    return () => window.clearTimeout(t)
  }, [hash])
  const filE: Element[] = [{ libelle: 'Guide', lien: '/guide' }, { libelle: 'Tout le contenu' }]
  const jsonLd = useMemo(() => jsonFil(filE, LIEN_CONTENU), [])
  useDocumentMeta({
    title: 'Tout le contenu du site — Guide',
    description: `${c.chapitres} chapitres de mathématiques (4e, 5e, 6e, FWB), ${nombre(c.points)} points du cours, ${nombre(c.exercices)} exercices interactifs corrigés et ${nombre(c.ateliers)} ateliers à manipuler : la liste complète, chapitre par chapitre.`,
    path: LIEN_CONTENU,
    type: 'website',
    jsonLd,
  })
  const tuiles: [number, string][] = [
    [c.annees, 'années'],
    [c.chapitres, 'chapitres'],
    [c.points, 'points du cours'],
    [c.exercices, 'exercices interactifs corrigés'],
    [c.ateliers, 'ateliers « Manipule toi-même »'],
    [c.exemples, 'exemples résolus pas à pas'],
    [c.demonstrations, 'démonstrations'],
    [c.figures, 'figures'],
    [c.cartes, 'cartes « Teste-toi »'],
    [c.mots, 'mots du cours expliqués'],
  ]
  return (
    <Page>
      <Fil elements={filE} />
      <h1 className="gd-titre">Tout le contenu du site</h1>
      <p className="gd-intro">
        Tout ce que contiennent les chapitres, compté sur le cours lui-même. Chaque chapitre a sa liste : ses exercices et ses ateliers, point par point, avec un bouton «&nbsp;Essayer&nbsp;».
      </p>
      <ul className="ct-chiffres" aria-label="Le site en chiffres">
        {tuiles.map(([n, quoi]) => (
          <li key={quoi}>
            <b>{nombre(n)}</b>
            <span>{sansCoupure(quoi)}</span>
          </li>
        ))}
      </ul>
      <p className="ct-note">
        Les exercices sont comptés une fois, même s’ils servent dans deux points ; {pluriel(c.quiz, 'quiz de fin de chapitre', 'quiz de fin de chapitre')} compris. Les chiffres se mettent à jour d’eux-mêmes quand un chapitre change.
      </p>
      <div className="ct-images">
        <VignetteGuide capture="ct-generateur" rapport={0.625} legende="Un exercice interactif : la réponse est vérifiée tout de suite, et une aide est là au besoin." />
        <VignetteGuide capture="ct-atelier" rapport={0.625} legende="Un atelier « Manipule toi-même », ouvert depuis un point du cours : la figure se manipule directement." />
      </div>
      <nav className="ct-annees" aria-label="Années">
        {CONTENU.annees.map((a) => (
          <a key={a.slug} href={`#${a.slug}`} className="gc-tuile">
            <b>{a.label}</b>
            <span className="n">
              {pluriel(a.chapitres.length, 'chapitre', 'chapitres')} · {pluriel(a.chapitres.reduce((t, x) => t + x.exercices, 0), 'exercice', 'exercices')}
            </span>
          </a>
        ))}
      </nav>
      {CONTENU.annees.map((a) => (
        <Annee key={a.slug} a={a} />
      ))}
    </Page>
  )
}

function Annee({ a }: { a: AnneeResume }) {
  return (
    <section className="ct-annee" id={a.slug} aria-labelledby={`${a.slug}-titre`}>
      <div className="gc-titre">
        <h2 id={`${a.slug}-titre`}>{a.label}</h2>
        <span className="gc-compte">{pluriel(a.chapitres.length, 'chapitre', 'chapitres')}</span>
      </div>
      <ul className="ct-chapitres">
        {a.chapitres.map((c) => (
          <li key={c.slug} className="ct-chapitre">
            <Link to={lienContenuChapitre(a.slug, c.slug)} className="ct-chapitre-lien">
              <span className="ct-chapitre-titre">{nb(c.titre)}</span>
              <span className="ct-chapitre-nombres">
                <Nombres c={c} />
              </span>
              <span className="ct-chapitre-plus">Exercices et ateliers, point par point ›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------------------------------ chapitre */

/** Liste détaillée, chargée à la demande (le résumé suffit au reste de la page). */
const ListeDetail = lazy(() =>
  import('../../content/guide/contenuDetail').then((m) => ({
    default: function ListeChargee({ cle, niveau, slug }: { cle: string; niveau: string; slug: string }) {
      const d = m.DETAIL_CONTENU[cle]
      return d ? <Liste d={d} niveau={niveau} slug={slug} /> : null
    },
  })),
)

function Chapitre({ a, c }: { a: AnneeResume; c: ChapitreResume }) {
  const ici = lienContenuChapitre(a.slug, c.slug)
  const filE: Element[] = [{ libelle: 'Guide', lien: '/guide' }, { libelle: 'Tout le contenu', lien: LIEN_CONTENU }, { libelle: c.titre }]
  const jsonLd = useMemo(() => jsonFil(filE, ici), [ici])
  useDocumentMeta({
    title: `${c.titre} (${a.label}) : exercices et ateliers — Guide`,
    description: `« ${c.titre} », ${a.label} : ${nombresChapitre(c).join(', ')}. Chaque exercice et chaque atelier, point par point, avec son code et un lien pour l’essayer.`,
    path: ici,
    type: 'article',
    jsonLd,
  })
  const chapitre = `/${a.slug}/${c.slug}`
  return (
    <Page>
      <Fil elements={filE} />
      <p className="gd-surtitre">{a.label}</p>
      <h1 className="gd-titre">{nb(c.titre)}</h1>
      <p className="ct-nombres">
        <Nombres c={c} />
      </p>
      <div className="ct-liens">
        <Link className="gd-bouton plein" to={chapitre}>
          Ouvrir le chapitre
        </Link>
        <Link className="gd-bouton" to={`${chapitre}/exercices`}>
          Feuille d’exercices à imprimer
        </Link>
        <Link className="gd-bouton" to={`${chapitre}#projeter`}>
          Projeter en classe <span className="ct-reserve">(professeur connecté)</span>
        </Link>
      </div>
      <Suspense fallback={<p className="ct-attente">Chargement de la liste…</p>}>
        <ListeDetail cle={`${a.slug}/${c.slug}`} niveau={a.slug} slug={c.slug} />
      </Suspense>
      <p className="gd-retour">
        <Link to={`${LIEN_CONTENU}#${a.slug}`}>‹ Tous les chapitres de {a.label}</Link> · <Link to={LIEN_CONTENU}>Tout le contenu du site</Link>
      </p>
    </Page>
  )
}

function Liste({ d, niveau, slug }: { d: DetailChapitreContenu; niveau: string; slug: string }) {
  const chapitre = `/${niveau}/${slug}`
  return (
    <>
      {d.avant && d.avant.length > 0 && (
        <section className="ct-point" aria-labelledby="ct-avant">
          <div className="ct-point-tete">
            <h2 id="ct-avant">Avant de commencer</h2>
            <Link className="ct-lire" to={chapitre}>
              Lire ›
            </Link>
          </div>
          <ul className="ct-lignes">
            {d.avant.map((x, i) => (
              <LigneAtelier key={i} x={x} lien={chapitre} />
            ))}
          </ul>
        </section>
      )}
      {d.points.map((p) => (
        <section key={p.id} className="ct-point" aria-labelledby={`ct-${p.id}`}>
          <div className="ct-point-tete">
            <h2 id={`ct-${p.id}`}>
              <span className="ct-num">Point {p.n}</span> {nb(p.titre)}
            </h2>
            <Link className="ct-lire" to={`${chapitre}#${p.id}`} aria-label={`Lire le point ${p.n} : ${p.titre}`}>
              Lire le point ›
            </Link>
          </div>
          {p.exercices.length + p.ateliers.length > 0 ? (
            <ul className="ct-lignes">
              {p.exercices.map((x) => (
                <LigneExercice key={x.code} x={x} />
              ))}
              {p.ateliers.map((x, i) => (
                <LigneAtelier key={i} x={x} lien={`${chapitre}#${p.id}`} />
              ))}
            </ul>
          ) : (
            <p className="ct-vide">Pas d’exercice ni d’atelier dans ce point : le cours, ses exemples et ses cartes «&nbsp;Teste-toi&nbsp;».</p>
          )}
        </section>
      ))}
      {d.quiz.length > 0 && (
        <section className="ct-point ct-quiz" aria-labelledby="ct-quiz">
          <div className="ct-point-tete">
            <h2 id="ct-quiz">Quiz de fin de chapitre</h2>
          </div>
          <ul className="ct-lignes">
            {d.quiz.map((x) => (
              <LigneExercice key={x.code} x={x} />
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function LigneExercice({ x }: { x: ExerciceContenu }) {
  const nom = `Essayer l’exercice ${x.code} : ${x.titre}`
  return (
    <li className="ct-ligne" data-code={x.code}>
      <span className="ct-sorte ct-sorte-ex">{x.code}</span>
      <span className="ct-nom">
        {nb(x.titre)}
        {x.competences && x.competences.length > 0 && (
          <span className="pastilles-competences ct-comp" aria-label={`Compétence${x.competences.length > 1 ? 's' : ''} : ${x.competences.join(', ')}`}>
            {x.competences.map((nom) => {
              const n = COMPETENCES.indexOf(nom) + 1
              return (
                <span key={nom} className={`pastille-competence pastille-competence-${n}`} aria-hidden="true">
                  <span className="pastille-competence-num">{n}</span>
                  {nom}
                </span>
              )
            })}
          </span>
        )}
      </span>
      {x.externe ? (
        <a className="ct-essayer" href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`${nom} (nouvel onglet)`}>
          Essayer ↗
        </a>
      ) : (
        <Link className="ct-essayer" to={x.href} aria-label={nom}>
          Essayer
        </Link>
      )}
    </li>
  )
}

function LigneAtelier({ x, lien }: { x: AtelierContenu; lien: string }) {
  return (
    <li className="ct-ligne" data-atelier={x.tag}>
      <span className="ct-sorte ct-sorte-at">Atelier</span>
      <span className="ct-nom">{nb(x.nom)}</span>
      <Link className="ct-essayer" to={lien} aria-label={`Essayer l’atelier : ${x.nom}`}>
        Essayer
      </Link>
    </li>
  )
}

/** `/guide/contenu` et `/guide/contenu/<niveau>/<chapitre>` (`morceaux` = chemin découpé) ; adresse inconnue : `introuvable`. */
export function ContenuPages({ morceaux, introuvable }: { morceaux: string[]; introuvable: ReactNode }) {
  if (morceaux.length === 2) return <Index />
  const a = CONTENU.annees.find((x) => x.slug === morceaux[2])
  const c = a?.chapitres.find((x) => x.slug === morceaux[3])
  if (morceaux.length === 4 && a && c) return <Chapitre key={`${a.slug}/${c.slug}`} a={a} c={c} />
  return <>{introuvable}</>
}
