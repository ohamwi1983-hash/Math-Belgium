import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SiteHeader } from '../components/SiteHeader'
import { useDocumentMeta } from '../lib/useDocumentMeta'
import {
  ancrePossibilite,
  CARTES_TRACEUR_2D,
  DOMAINES_DEPLIES,
  DOMAINES_ELEVE,
  DOMAINES_PROFESSEUR,
  domainesDe,
  fichesDe,
  lienFiche,
  nombrePossibilites,
  ONGLETS_TRACEUR,
  trouverFiche,
} from '../content/guide'
import type { Domaine, Fiche, NomIconeGuide, Possibilite, PublicGuide, TonGuide } from '../content/guide/types'
import { IconeGuide } from '../components/guide/IconesGuide'
import { CaptureFicheVue, VignetteGuide } from '../components/guide/CaptureGuide'
import { RechercheGuide } from '../components/guide/RechercheGuide'
import { nb, TexteGuide, texteBrutGuide } from '../components/guide/TexteGuide'
import '../components/guide/guide.css'

/**
 * Guide du site (12/12/2026, maquettes « catalogue » v2) : `/guide` (accueil, bascule élève / professeur mémorisée dans
 * le navigateur), `/guide/eleve` et `/guide/professeur` (catalogues de TOUTES les possibilités), `/guide/professeur/
 * domaine/<domaine>` (domaine déplié, une capture par possibilité), `/guide/<public>/<slug>` (fiches pas à pas).
 * Pages PUBLIQUES et pré-rendues (`scripts/routes.mjs`) ; contenu en données (`src/content/guide/**`) ; chargées à la
 * demande (`lazy`, `App.tsx`). Règles : `.claude/rules/guide.md`.
 */

const CLE_PUBLIC = 'guide:public'
const BASE_URL = 'https://math-belgium.vercel.app'

function lirePublic(): PublicGuide | null {
  try {
    const v = window.localStorage.getItem(CLE_PUBLIC)
    return v === 'eleve' || v === 'professeur' ? v : null
  } catch {
    return null
  }
}
function retenirPublic(p: PublicGuide) {
  try {
    window.localStorage.setItem(CLE_PUBLIC, p)
  } catch {
    /* navigation privée : le choix n'est simplement pas gardé */
  }
}

/** Icône et teinte d'une fiche : celles du domaine qui la propose. */
function habitFiche(f: Fiche): { icone: NomIconeGuide; ton: TonGuide } {
  const d = domainesDe(f.public).find((x) => x.fiches.includes(f.slug) || x.possibilites.some((p) => p.fiche === f.slug))
  return d ? { icone: d.icone, ton: d.ton } : { icone: 'fiche', ton: 'plan' }
}

function fil(elements: { libelle: string; lien?: string }[]) {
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

function jsonFil(elements: { libelle: string; lien?: string }[], ici: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: elements.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.libelle, item: `${BASE_URL}${e.lien ?? ici}` })),
  }
}

/** Défilement vers l'ancre `#…` (cartes du catalogue, domaines) une fois la page affichée. */
function useAncre() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const t = window.setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      el.scrollIntoView({ block: 'start' })
      if (el.classList.contains('gc-carte')) {
        el.classList.add('gc-carte-visee')
        window.setTimeout(() => el.classList.remove('gc-carte-visee'), 2400)
      }
    }, 60)
    return () => window.clearTimeout(t)
  }, [hash, pathname])
}

function Bascule({ actif, choisir }: { actif: PublicGuide; choisir?: (p: PublicGuide) => void }) {
  const items: { p: PublicGuide; long: string; court: string; icone: NomIconeGuide }[] = [
    { p: 'eleve', long: 'Je suis élève', court: 'Élève', icone: 'eleve' },
    { p: 'professeur', long: 'Je suis professeur', court: 'Professeur', icone: 'prof' },
  ]
  return (
    <div className="gd-choix" role="group" aria-label="Pour qui ?">
      {items.map((it) =>
        choisir ? (
          <button key={it.p} type="button" aria-pressed={actif === it.p} onClick={() => choisir(it.p)}>
            <IconeGuide nom={it.icone} taille={20} />
            <span className="gd-long">{it.long}</span>
            <span className="gd-court">{it.court}</span>
          </button>
        ) : (
          <Link key={it.p} to={`/guide/${it.p}`} aria-current={actif === it.p ? 'page' : undefined} onClick={() => retenirPublic(it.p)}>
            <IconeGuide nom={it.icone} taille={20} />
            <span className="gd-long">{it.long}</span>
            <span className="gd-court">{it.court}</span>
          </Link>
        ),
      )}
    </div>
  )
}

function CarteFiche({ f }: { f: Fiche }) {
  const h = habitFiche(f)
  return (
    <Link to={lienFiche(f)} className="gd-carte">
      <span className={`gd-ico t-${h.ton}`}>
        <IconeGuide nom={h.icone} />
      </span>
      <span className="gd-carte-titre">{nb(f.titre)}</span>
      <span className="gd-carte-texte">{nb(f.resume)}</span>
      <span className="gd-carte-meta">
        {f.etapes.length} étapes · {f.minutes} min <span className="gd-lieu">{nb(f.lieu)}</span>
      </span>
    </Link>
  )
}

function Page({ children, eleve = false }: { children: ReactNode; eleve?: boolean }) {
  return (
    <div className="page-guide">
      <SiteHeader />
      <main className={`gd${eleve ? ' gd-eleve' : ''}`}>{children}</main>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------- accueil */

function Accueil() {
  const [pub, setPub] = useState<PublicGuide>(() => (typeof window === 'undefined' ? 'eleve' : (lirePublic() ?? 'eleve')))
  const choisir = (p: PublicGuide) => {
    setPub(p)
    retenirPublic(p)
  }
  useDocumentMeta({
    title: 'Guide — Chapitres de maths',
    description: 'Le guide du site : tout ce que l’élève et le professeur peuvent faire, et une fiche pas à pas par tâche, avec des captures.',
    path: '/guide',
    type: 'website',
  })
  const eleve = pub === 'eleve'
  return (
    <Page eleve={eleve}>
      <p className="gd-surtitre">Aide</p>
      <h1 className="gd-titre">Guide</h1>
      <p className="gd-intro">{eleve ? 'Tout ce que tu peux faire sur le site, et une fiche pour chaque chose : quelques étapes courtes et une image qui montre où toucher.' : 'Tout ce que le site vous permet, et une fiche par tâche : trois à six étapes courtes et une capture qui montre où cliquer.'}</p>
      <div className="gd-barre">
        <Bascule actif={pub} choisir={choisir} />
        <RechercheGuide prefere={pub} exemple={eleve ? 'Chercher : code, interro, Je bloque…' : 'Chercher dans le guide : traceur, séries, code…'} />
      </div>
      <div className="gd-section-tete">
        <h2>{eleve ? 'Pour toi, élève' : 'Pour vous, professeur'}</h2>
        <p className="gd-rappel">
          <span className="gd-q" aria-hidden="true">
            ?
          </span>
          {eleve ? 'En haut de chaque page, « ? » te dit à quoi elle sert.' : 'En haut de chaque page, « ? » dit à quoi elle sert.'}
        </p>
      </div>
      <div className="gd-grille">
        {fichesDe(pub).map((f) => (
          <CarteFiche key={f.slug} f={f} />
        ))}
        <Link to={`/guide/${pub}`} className="gd-carte gd-carte-tout">
          <span className="gd-ico t-plan">
            <IconeGuide nom="fiche" />
          </span>
          <span className="gd-carte-titre">{eleve ? 'Tout ce que tu peux faire' : 'Tout ce que le site vous permet'}</span>
          <span className="gd-carte-texte">
            {nombrePossibilites(pub)} {eleve ? 'choses' : 'possibilités'}, rangées en {domainesDe(pub).length} {eleve ? 'parties' : 'domaines'}.
          </span>
          <span className="gd-carte-meta">Le catalogue ›</span>
        </Link>
      </div>
    </Page>
  )
}

/* -------------------------------------------------------------------------------------------- catalogue */

function CartePossibilite({ d, c, rang, eleve, prefixe }: { d: Domaine; c: Possibilite; rang: number; eleve: boolean; prefixe?: string }) {
  const ou = `${prefixe && !/^(Fenêtre|Barre|Clavier|Liste)/.test(c.ou) ? prefixe : ''}${c.ou}`
  return (
    <article className="gc-carte" id={ancrePossibilite(d, rang)}>
      <h3 className="gc-carte-t">
        <span>{nb(c.titre)}</span>
        {c.nouveau && <span className="gc-nv">nouveau</span>}
        {c.aussiEleves && <span className="gc-pub">aussi élèves</span>}
      </h3>
      <p className="gc-carte-p">{nb(c.texte)}</p>
      <div className="gc-pied">
        <span className="gc-lieu">
          {eleve ? 'Où : ' : <span className="gd-sr">Où : </span>}
          {nb(ou)}
        </span>
        {c.fiche && (
          <Link className="gc-comment" to={`/guide/${eleve ? 'eleve' : 'professeur'}/${c.fiche}`} aria-label={`Comment faire : ${c.titre}`}>
            Comment faire ›
          </Link>
        )}
      </div>
    </article>
  )
}

function Catalogue({ pub }: { pub: PublicGuide }) {
  useAncre()
  useEffect(() => retenirPublic(pub), [pub])
  const eleve = pub === 'eleve'
  const domaines = domainesDe(pub)
  const total = nombrePossibilites(pub)
  const nbFiches = fichesDe(pub).length
  const filE = [{ libelle: 'Guide', lien: '/guide' }, { libelle: eleve ? 'Élève' : 'Professeur' }]
  const jsonLd = useMemo(() => jsonFil([{ libelle: 'Guide', lien: '/guide' }, { libelle: pub === 'eleve' ? 'Élève' : 'Professeur' }], `/guide/${pub}`), [pub])
  useDocumentMeta({
    title: eleve ? 'Tout ce que tu peux faire — Guide élève' : 'Tout ce que le site vous permet — Guide professeur',
    description: eleve
      ? `${total} choses que tu peux faire sur le site, sans compte : le cours point par point, les exercices corrigés, préparer ton interro, ta classe avec un code, lire plus facilement.`
      : `${total} possibilités en ${domaines.length} domaines : projection, traceurs 2D et 3D, feuilles d’exercices, évaluations et examens, impression, Mes classes, page de classe, documents, réglages.`,
    path: `/guide/${pub}`,
    type: 'website',
    jsonLd,
  })
  return (
    <Page eleve={eleve}>
      {fil(filE)}
      <h1 className="gd-titre">{eleve ? 'Tout ce que tu peux faire' : 'Tout ce que le site vous permet'}</h1>
      <p className="gd-intro">
        {eleve
          ? `${total} choses, rangées en ${domaines.length} parties. Touche une partie pour y aller.`
          : `${total} possibilités, rangées en ${domaines.length} domaines. Chaque carte dit ce que ça permet et où le trouver ; « Comment faire › » ouvre la fiche pas à pas.`}
      </p>
      <div className="gd-barre">
        <Bascule actif={pub} />
        <RechercheGuide prefere={pub} exemple={eleve ? 'Chercher : code, interro, Je bloque…' : 'Chercher une possibilité : traceur, séries, code de classe…'} />
      </div>
      {!eleve && (
        <div className="gc-legende">
          <span>
            <span className="gc-nv">nouveau</span> ajouté ces derniers jours
          </span>
          <span>
            <span className="gc-pub">aussi élèves</span> public, sans connexion
          </span>
          <span>Le reste demande d’être connecté.</span>
        </div>
      )}
      <nav className="gc-sommaire" aria-label={eleve ? 'Parties' : 'Domaines'}>
        {domaines.map((d) => (
          <a key={d.id} className="gc-tuile" href={`#${d.id}`}>
            <span className={`gd-ico t-${d.ton}`}>
              <IconeGuide nom={d.icone} />
            </span>
            <b>{nb(d.titre)}</b>
            <span className="n">
              {d.possibilites.length} {eleve ? 'choses' : 'possibilités'}
            </span>
          </a>
        ))}
        {!eleve && (
          <>
            <Link className="gc-tuile autre" to="/guide/eleve">
              <span className="gd-ico t-good">
                <IconeGuide nom="eleve" />
              </span>
              <b>Ce que voient vos élèves</b>
              <span className="n">{nombrePossibilites('eleve')} possibilités · autre guide</span>
            </Link>
            <a className="gc-tuile autre" href="#fiches">
              <span className="gd-ico t-plan">
                <IconeGuide nom="fiche" />
              </span>
              <b>Toutes les fiches pas à pas</b>
              <span className="n">{nbFiches} fiches</span>
            </a>
          </>
        )}
      </nav>
      {domaines.map((d) => (
        <section key={d.id} className="gc-domaine" id={d.id} aria-labelledby={`${d.id}-titre`}>
          <div className={`gc-tete${d.vignette && !eleve ? '' : ' sans-image'}`}>
            <div>
              <div className="gc-titre">
                <span className={`gd-ico t-${d.ton}`}>
                  <IconeGuide nom={d.icone} />
                </span>
                <h2 id={`${d.id}-titre`}>{nb(d.titre)}</h2>
                <span className="gc-compte">
                  {d.possibilites.length}
                  {eleve ? '' : ' possibilités'}
                </span>
              </div>
              {d.phrase && <p className="gc-phrase">{nb(d.phrase)}</p>}
              {d.ou && (
                <p className="gc-ou">
                  <b>Où</b>
                  <span>{nb(d.ou)}</span>
                </p>
              )}
              {!eleve && d.fiches.length > 0 && (
                <div className="gc-fiches">
                  <span>Pas à pas :</span>
                  {d.fiches.map((s) => {
                    const f = trouverFiche(pub, s)
                    return f ? (
                      <Link key={s} className="gc-fiche" to={lienFiche(f)}>
                        {nb(f.titre)} ›
                      </Link>
                    ) : null
                  })}
                </div>
              )}
              {d.deplie && (
                <Link className="gc-detail" to={`/guide/professeur/domaine/${d.deplie}`}>
                  Voir {d.titre.charAt(0).toLowerCase() + d.titre.slice(1)} en détail, avec une image par possibilité ›
                </Link>
              )}
            </div>
            {d.vignette && !eleve && <VignetteGuide capture={d.vignette.capture} rapport={0.625} legende={d.vignette.legende} className="gc-vig-tete" />}
            {d.vignette && eleve && <VignetteGuide capture={d.vignette.capture} cadre={[0, 8, 100]} rapport={0.5} className="gc-vig-eleve" />}
          </div>
          <div className="gc-grille">
            {d.possibilites.map((c, i) => (
              <CartePossibilite key={i} d={d} c={c} rang={i} eleve={eleve} prefixe={['traceur-2d', 'traceur-3d'].includes(d.id) ? 'Onglet ' : undefined} />
            ))}
          </div>
        </section>
      ))}
      {!eleve && (
        <>
          <section className="gc-domaine" id="fiches" aria-labelledby="fiches-titre">
            <div className="gc-titre">
              <span className="gd-ico t-plan">
                <IconeGuide nom="fiche" />
              </span>
              <h2 id="fiches-titre">Toutes les fiches pas à pas</h2>
              <span className="gc-compte">{nbFiches} fiches</span>
            </div>
            <div className="gd-grille gd-grille-fiches">
              {fichesDe('professeur').map((f) => (
                <CarteFiche key={f.slug} f={f} />
              ))}
            </div>
          </section>
          <section className="gc-eleves" aria-labelledby="eleves-titre">
            <span className="gd-ico">
              <IconeGuide nom="eleve" />
            </span>
            <div>
              <h2 id="eleves-titre">Ce que voient vos élèves</h2>
              <p>Vos élèves ont leur propre guide, au tutoiement et en français facile : {nombrePossibilites('eleve')} possibilités, sans compte et sans jamais donner leur nom.</p>
              <div className="puces">
                {DOMAINES_ELEVE.map((d) => (
                  <span key={d.id}>
                    {nb(d.titre)} · {d.possibilites.length}
                  </span>
                ))}
              </div>
            </div>
            <Link className="gd-bouton plein" to="/guide/eleve">
              Ouvrir le guide élève ›
            </Link>
          </section>
        </>
      )}
      {eleve && (
        <>
          <section className="gc-domaine" aria-labelledby="fiches-eleve-titre">
            <div className="gc-titre">
              <span className="gd-ico t-plan">
                <IconeGuide nom="fiche" />
              </span>
              <h2 id="fiches-eleve-titre">Pas à pas</h2>
              <span className="gc-compte">{nbFiches}</span>
            </div>
            <div className="gd-grille gd-grille-fiches">
              {fichesDe('eleve').map((f) => (
                <CarteFiche key={f.slug} f={f} />
              ))}
            </div>
          </section>
          <p className="gd-encart">
            <span className="gd-q" aria-hidden="true">
              ?
            </span>
            <span>
              Perdu sur une page ? Touche <b>«&nbsp;?&nbsp;»</b> en haut : deux phrases te disent à quoi elle sert.
            </span>
          </p>
        </>
      )}
    </Page>
  )
}

/* ------------------------------------------------------------------------------------- domaine déplié */

function DomaineDeplie({ id }: { id: string }) {
  const d = DOMAINES_PROFESSEUR.find((x) => x.id === id)
  const [filtre, setFiltre] = useState<string | null>(null)
  const filE = [{ libelle: 'Guide', lien: '/guide' }, { libelle: 'Professeur', lien: '/guide/professeur' }, { libelle: d?.titre ?? 'Domaine' }]
  const jsonLd = useMemo(() => jsonFil(filE, `/guide/professeur/domaine/${id}`), [id])
  useDocumentMeta({
    title: `${d?.titre ?? 'Domaine'} en détail — Guide professeur`,
    description: d ? `${d.titre} : ${d.possibilites.length} possibilités, chacune avec une vraie capture du site. ${d.phrase ?? ''}` : 'Domaine du guide.',
    path: `/guide/professeur/domaine/${id}`,
    type: 'article',
    jsonLd,
  })
  if (!d || id !== 'traceur-2d') return <Introuvable />
  const compte = new Map<string, number>()
  for (const c of CARTES_TRACEUR_2D) compte.set(c.onglet, (compte.get(c.onglet) ?? 0) + 1)
  const cartes = CARTES_TRACEUR_2D.filter((c) => filtre === null || c.onglet === filtre)
  return (
    <Page>
      {fil(filE)}
      <div className="gc-titre">
        <span className={`gd-ico t-${d.ton}`}>
          <IconeGuide nom={d.icone} />
        </span>
        <h1 className="gd-titre gd-titre-domaine">{nb(d.titre)}</h1>
        <span className="gc-compte">{d.possibilites.length} possibilités</span>
      </div>
      <p className="gd-intro">Le traceur dessine vos fonctions sur une page blanche de la projection, en direct devant la classe. Une carte par possibilité ; chaque image est une vraie capture du site.</p>
      <ol className="gt-ouvrir" aria-label="Ouvrir le traceur">
        <li className="gt-pas">
          <span className="gd-num">1</span>
          <span>
            <TexteGuide texte="Pendant la projection, ouvrez l’**écran blanc** : touche [[B]]." />
          </span>
        </li>
        <li className="gt-pas">
          <span className="gd-num">2</span>
          <span>
            <TexteGuide texte="Menu du **fond** de la page : choisissez **« Repère (traceur) »**." />
          </span>
        </li>
        <li className="gt-pas">
          <span className="gd-num">3</span>
          <span>
            <TexteGuide texte="Touchez **f(x)** : la fenêtre « Traceur de fonctions » s’ouvre, avec ses neuf onglets." />
          </span>
        </li>
      </ol>
      <p className="gt-note">
        <span className="gd-q" aria-hidden="true">
          i
        </span>
        <span>
          <TexteGuide texte="Tout ce que vous tracez suit vos annotations : **annuler** (Ctrl+Z) et **rétablir** (Ctrl+Y), **deux écrans**, **PowerPoint et PDF**, gardé **pour chaque classe**." />
        </span>
      </p>
      <div className="gt-onglets" role="group" aria-label="Filtrer par onglet">
        <button type="button" aria-pressed={filtre === null} onClick={() => setFiltre(null)}>
          Tout <i>{CARTES_TRACEUR_2D.length}</i>
        </button>
        {ONGLETS_TRACEUR.map((o) => (
          <button key={o} type="button" aria-pressed={filtre === o} onClick={() => setFiltre(filtre === o ? null : o)}>
            {o} <i>{compte.get(o) ?? 0}</i>
          </button>
        ))}
      </div>
      <div className="gt-grille">
        {cartes.map((c) => {
          const p = d.possibilites[c.rang]
          return (
            <article key={c.rang} className="gt-carte" id={ancrePossibilite(d, c.rang)}>
              <VignetteGuide capture={c.capture} cadre={c.cadre} rapport={0.5625} />
              <div className="gt-corps">
                <div className="gt-haut">
                  <span className="gt-num">{c.rang + 1}</span>
                  <span className="gt-onglet">{c.onglet === 'Fenêtre' ? 'Fenêtre du traceur' : `Onglet ${c.onglet}`}</span>
                  {p.nouveau && <span className="gc-nv">nouveau</span>}
                </div>
                <h2 className="gt-t">{nb(p.titre)}</h2>
                <p className="gt-p">{nb(c.texte)}</p>
                <div className="gt-pied">
                  <span className="gt-reel">Capture réelle</span>
                  <Link className="gc-comment" to={`/guide/professeur/${p.fiche ?? 'traceur'}`} aria-label={`Comment faire : ${p.titre}`}>
                    Comment faire ›
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      <VoirAussi
        liens={[
          { lien: '/guide/professeur#traceur-3d', libelle: `Le traceur 3D · ${DOMAINES_PROFESSEUR.find((x) => x.id === 'traceur-3d')?.possibilites.length ?? 0} possibilités`, icone: 'cube', ton: 'sky' },
          { lien: '/guide/professeur#projeter', libelle: `Préparer et projeter un cours · ${DOMAINES_PROFESSEUR.find((x) => x.id === 'projeter')?.possibilites.length ?? 0}`, icone: 'ecran', ton: 'accent' },
          { lien: '/guide/professeur/traceur', libelle: 'Fiche « Utiliser le traceur »', icone: 'fiche', ton: 'plan' },
        ]}
      />
    </Page>
  )
}

/* ----------------------------------------------------------------------------------------------- fiche */

function VoirAussi({ liens }: { liens: Fiche['voirAussi'] }) {
  return (
    <section className="gd-voir" aria-labelledby="voir-aussi">
      <h2 id="voir-aussi">Voir aussi</h2>
      <div className="gd-voir-liste">
        {liens.map((l) => (
          <Link key={l.lien} className="gd-voir-lien" to={l.lien}>
            <span className={`gd-ico t-${l.ton}`}>
              <IconeGuide nom={l.icone} />
            </span>
            {nb(l.libelle)}
            <span className="fl" aria-hidden="true">
              ›
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function FichePage({ f }: { f: Fiche }) {
  const eleve = f.public === 'eleve'
  const filE = [{ libelle: 'Guide', lien: '/guide' }, { libelle: eleve ? 'Élève' : 'Professeur', lien: `/guide/${f.public}` }, { libelle: f.titre }]
  const jsonLd = useMemo(
    () => [
      jsonFil(filE, lienFiche(f)),
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: f.titre,
        description: texteBrutGuide(f.resume),
        inLanguage: 'fr-BE',
        totalTime: `PT${f.minutes}M`,
        step: f.etapes.map((e, i) => ({ '@type': 'HowToStep', position: i + 1, text: texteBrutGuide(e) })),
      },
    ],
    [f],
  )
  useDocumentMeta({
    title: `${f.titre} — Guide ${eleve ? 'élève' : 'professeur'}`,
    description: `${texteBrutGuide(f.resume)} ${texteBrutGuide(f.intro)}`.slice(0, 300),
    path: lienFiche(f),
    type: 'article',
    jsonLd,
  })
  const capturesDe = (n: number) => f.captures.some((c) => (c.pastilles ?? []).some((p) => p.n === n))
  return (
    <Page eleve={eleve}>
      {fil(filE)}
      <h1 className="gd-fiche-titre">{nb(f.titre)}</h1>
      <p className="gd-fiche-meta">
        <span className="gd-lieu">{nb(f.lieu)}</span>
        {f.etapes.length} étapes · {f.minutes} min
      </p>
      <p className="gd-intro">
        <TexteGuide texte={f.intro} />
        {f.captures.some((c) => c.pastilles?.length) ? (eleve ? ' Les numéros renvoient aux images.' : ' Les numéros renvoient aux captures.') : ''}
      </p>
      <div className="gd-corps">
        <div>
          <ol className="gd-etapes">
            {f.etapes.map((e, i) => (
              <li key={i}>
                <span className={`gd-num${capturesDe(i + 1) ? '' : ' sans'}`} aria-hidden="true">
                  {i + 1}
                </span>
                <span className="gd-etape-texte">
                  <TexteGuide texte={e} />
                </span>
              </li>
            ))}
          </ol>
          {f.astuce && (
            <p className="gd-encart">
              <span className="gd-q" aria-hidden="true">
                ?
              </span>
              <span>
                <TexteGuide texte={f.astuce} />
              </span>
            </p>
          )}
        </div>
        <div className="gd-captures">
          {f.captures.map((c, i) => (
            <CaptureFicheVue key={c.capture + i} c={c} prioritaire={i === 0} />
          ))}
        </div>
      </div>
      <VoirAussi liens={f.voirAussi} />
      <p className="gd-retour">
        <Link to={`/guide/${f.public}`}>{eleve ? '‹ Tout ce que tu peux faire' : '‹ Tout ce que le site vous permet'}</Link>
      </p>
    </Page>
  )
}

function Introuvable() {
  useDocumentMeta({ title: 'Page du guide introuvable — Chapitres de maths', description: 'Cette page du guide n’existe pas.', path: '/guide', type: 'website' })
  return (
    <Page>
      {fil([{ libelle: 'Guide', lien: '/guide' }, { libelle: 'Introuvable' }])}
      <h1 className="gd-titre">Page introuvable</h1>
      <p className="gd-intro">Cette page du guide n’existe pas (ou plus).</p>
      <p className="gd-retour">
        <Link to="/guide/professeur">Guide du professeur</Link> · <Link to="/guide/eleve">Guide de l’élève</Link>
      </p>
    </Page>
  )
}

/** Aiguillage des adresses `/guide/...`. */
export function GuidePage() {
  const { pathname } = useLocation()
  const morceaux = pathname.replace(/\/+$/, '').split('/').filter(Boolean)
  if (morceaux.length === 1) return <Accueil />
  const pub = morceaux[1]
  if (pub !== 'eleve' && pub !== 'professeur') return <Introuvable />
  if (morceaux.length === 2) return <Catalogue key={pub} pub={pub} />
  if (morceaux.length === 4 && pub === 'professeur' && morceaux[2] === 'domaine' && (DOMAINES_DEPLIES as readonly string[]).includes(morceaux[3])) return <DomaineDeplie id={morceaux[3]} />
  if (morceaux.length === 3) {
    const f = trouverFiche(pub, morceaux[2])
    if (f) return <FichePage key={f.slug} f={f} />
  }
  return <Introuvable />
}
