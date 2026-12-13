import { ADRESSE_SITE } from '../../lib/adresseSite'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SiteHeader } from '../SiteHeader'
import { useDocumentMeta } from '../../lib/useDocumentMeta'
import { CAPTURES, domainesDe, galerieDe, lienGalerie, trouverFiche } from '../../content/guide'
import type { CarteGalerie, Galerie, PublicGuide } from '../../content/guide/types'
import { IconeGuide } from './IconesGuide'
import { VignetteGuide } from './CaptureGuide'
import { nb, TexteGuide, texteBrutGuide } from './TexteGuide'
import './guide.css'
import './galerie.css'

/**
 * Galerie du guide (`/guide/<public>/galerie/<id>`, 12/12/2026, chantier « vitrine ») : TOUTES les variantes d'une
 * possibilité, une vraie capture chacune (les 23 gabarits, les fonds de page, les réglages de lecture…), pour qu'un
 * professeur ou un élève VOIE ce que le site propose. Données : `src/content/guide/galeries/<public>-<id>.ts`. Même
 * allure que le domaine « en images » (`DomaineDeplie` de `routes/GuidePage.tsx`) ; l'image est montrée ENTIÈRE dans un
 * cadre de format fixe (on compare d'un coup d'œil), sauf `cadre` de carte.
 */

const BASE_URL = ADRESSE_SITE

/** Texte du lien vers une galerie : « Voir les 23 gabarits › ». */
export const texteLienGalerie = (g: Galerie) => `Voir les ${g.cartes.length} ${g.quoi} ›`

/** Lien vers une galerie (catalogue, domaine en images) ; rien si la galerie n'existe pas. */
export function LienGalerie({ pub, id, className = 'gg-lien' }: { pub: PublicGuide; id?: string; className?: string }) {
  const g = id ? galerieDe(pub, id) : undefined
  if (!g) return null
  return (
    <Link className={className} to={lienGalerie(g)}>
      {nb(texteLienGalerie(g))}
    </Link>
  )
}

function ImageCarte({ c, rapport }: { c: CarteGalerie; rapport: number }) {
  const cap = CAPTURES[c.capture]
  if (!cap) return null
  if (c.cadre) return <VignetteGuide capture={c.capture} cadre={c.cadre} rapport={rapport} />
  return (
    <figure className="gc-vig gg-vig">
      <div className="gd-cadre gg-cadre" style={{ aspectRatio: `1 / ${rapport}` }}>
        <img src={`/guide/${cap.fichier}`} width={cap.largeur} height={cap.hauteur} alt="" loading="lazy" decoding="async" />
      </div>
    </figure>
  )
}

export function GaleriePage({ pub, id }: { pub: PublicGuide; id: string }) {
  const eleve = pub === 'eleve'
  const g = galerieDe(pub, id)
  const d = g ? domainesDe(pub).find((x) => x.id === g.domaine) : undefined
  const [filtre, setFiltre] = useState<string | null>(null)
  const chemin = g ? lienGalerie(g) : `/guide/${pub}`
  const filE = useMemo(
    () => [
      { libelle: 'Guide', lien: '/guide' },
      { libelle: eleve ? 'Élève' : 'Professeur', lien: `/guide/${pub}` },
      ...(d ? [{ libelle: d.titre, lien: `/guide/${pub}#${d.id}` }] : []),
      { libelle: g?.titre ?? 'Galerie' },
    ],
    [eleve, pub, d, g],
  )
  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: filE.map((e, i) => ({ '@type': 'ListItem', position: i + 1, name: e.libelle, item: `${BASE_URL}${e.lien ?? chemin}` })),
    }),
    [filE, chemin],
  )
  useDocumentMeta({
    title: `${g?.titre ?? 'Galerie'} — Guide ${eleve ? 'élève' : 'professeur'}`,
    description: g ? `${g.titre} : ${g.cartes.length} ${g.quoi}, chacun avec une vraie capture du site. ${texteBrutGuide(g.intro)}`.slice(0, 300) : 'Galerie du guide.',
    path: chemin,
    type: 'article',
    jsonLd,
  })
  if (!g) return null
  const compte = new Map<string, number>()
  for (const c of g.cartes) if (c.filtre) compte.set(c.filtre, (compte.get(c.filtre) ?? 0) + 1)
  const cartes = g.cartes.filter((c) => filtre === null || c.filtre === filtre)
  const rapport = g.rapport ?? 0.625
  const fiche = g.fiche ? trouverFiche(pub, g.fiche) : undefined
  return (
    <div className="page-guide">
      <SiteHeader />
      <main className={`gd${eleve ? ' gd-eleve' : ''}`}>
        <nav className="gc-fil" aria-label="Fil d’Ariane">
          {filE.map((e, i) => (
            <span key={i}>
              {i > 0 && <span aria-hidden="true"> › </span>}
              {e.lien ? <Link to={e.lien}>{nb(e.libelle)}</Link> : <span aria-current="page">{nb(e.libelle)}</span>}
            </span>
          ))}
        </nav>
        <div className="gc-titre">
          {d && (
            <span className={`gd-ico t-${d.ton}`}>
              <IconeGuide nom={d.icone} />
            </span>
          )}
          <h1 className="gd-titre gd-titre-domaine">{nb(g.titre)}</h1>
          <span className="gc-compte">
            {g.cartes.length} {g.quoi}
          </span>
        </div>
        <p className="gd-intro">
          <TexteGuide texte={g.intro} />
        </p>
        {g.ouvrir && g.ouvrir.length > 0 && (
          <ol className="gt-ouvrir" aria-label={eleve ? 'Pour y aller' : 'Pour l’ouvrir'}>
            {g.ouvrir.map((e, i) => (
              <li key={i} className="gt-pas">
                <span className="gd-num">{i + 1}</span>
                <span>
                  <TexteGuide texte={e} />
                </span>
              </li>
            ))}
          </ol>
        )}
        {g.note && (
          <p className="gt-note">
            <span className="gd-q" aria-hidden="true">
              i
            </span>
            <span>
              <TexteGuide texte={g.note} />
            </span>
          </p>
        )}
        {g.filtres && g.filtres.length > 0 && (
          <div className="gt-onglets" role="group" aria-label={eleve ? 'Trier' : 'Filtrer'}>
            <button type="button" aria-pressed={filtre === null} onClick={() => setFiltre(null)}>
              Tout <i>{g.cartes.length}</i>
            </button>
            {g.filtres.map((f) => (
              <button key={f} type="button" aria-pressed={filtre === f} onClick={() => setFiltre(filtre === f ? null : f)}>
                {f} <i>{compte.get(f) ?? 0}</i>
              </button>
            ))}
          </div>
        )}
        <ul className={`gg-grille${g.telephone ? ' gg-telephone' : ''}`} aria-label={`${g.cartes.length} ${g.quoi}`}>
          {cartes.map((c) => (
            <li key={c.capture + c.nom} className="gg-carte">
              <ImageCarte c={c} rapport={c.rapport ?? rapport} />
              <div className="gg-corps">
                {c.filtre && <span className="gt-onglet">{nb(c.filtre)}</span>}
                <h2 className="gg-nom">{nb(c.nom)}</h2>
                <p className="gg-texte">
                  <TexteGuide texte={c.texte} />
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="gg-pied">
          <span className="gt-reel">{eleve ? 'Chaque image est une vraie image du site.' : 'Chaque image est une capture réelle du site.'}</span>
          {fiche && (
            <Link className="gc-comment" to={`/guide/${pub}/${fiche.slug}`}>
              Comment faire : {nb(fiche.titre)} ›
            </Link>
          )}
        </p>
        {g.voirAussi && g.voirAussi.length > 0 && (
          <section className="gd-voir" aria-labelledby="voir-aussi">
            <h2 id="voir-aussi">Voir aussi</h2>
            <div className="gd-voir-liste">
              {g.voirAussi.map((l) => (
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
        )}
        <p className="gd-retour">
          <Link to={`/guide/${pub}${d ? `#${d.id}` : ''}`}>{eleve ? '‹ Tout ce que tu peux faire' : '‹ Tout ce que le site vous permet'}</Link>
        </p>
      </main>
    </div>
  )
}
