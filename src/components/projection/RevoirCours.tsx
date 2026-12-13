import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import type { ChapterContent } from '../../content/types'
import { findChapter } from '../../content/chaptersIndex'
import { usePageNonIndexee } from '../../lib/useDocumentMeta'
import { chapitreDansMonOrdre, useOrdrePointsDuSite } from '../../lib/ordrePoints'
import { chargerSupabase, supabaseConfigure } from '../../lib/supabase'
import { codeClasseValide, lireCodeGarde } from '../../lib/pageClasse'
import { construireDiapos, INCLUSIONS, INCLUSIONS_DEFAUT, type ChoixProjection, type Diapo as DonneesDiapo, type Inclusion } from '../../lib/projection/diapos'
import { lireCoursProjete, type CoursProjeteLu } from '../../lib/projection/publicationsCours'
import { elementsAnnotes, PageLecture, telechargerProjection } from '../../lib/projection/exportPptx'
import { filtreChoixPublie } from '../../lib/projection/choixPages'
import { SiteHeader } from '../SiteHeader'
import { Paginateur } from './Paginateur'
import { Scene } from './Scene'
import { Pictogramme } from './Pictogrammes'
import './projection.css'
import './revoir-cours.css'

/**
 * `/classe/cours/:id` — « Revoir le cours » (09/12/2026, migration 0020) : les diapos annotées qu'un professeur a
 * PUBLIÉES pour une classe, en LECTURE SEULE, pour les élèves SANS compte. Le code de la classe vient de l'appareil
 * (`classe:code`, gardé par `/classe`) ou de la page de classe qui y mène (« Voir comme un élève » : état de navigation,
 * rien n'est gardé). Lecture par la fonction `lire_cours_projete(code, id)` (SECURITY DEFINER : vérifie le code, limite
 * d'essais, ne renvoie que les publications de cette classe). Navigation diapo par diapo (boutons, flèches, glisser),
 * ateliers manipulables, AUCUN outil d'écriture, rien d'enregistré ; « Télécharger en PDF » fabriqué sur l'appareil
 * de l'élève, et le PDF du professeur s'il a été stocké. Publique, `noindex`, jamais pré-rendue.
 */
export function RevoirCoursPage() {
  usePageNonIndexee('Revoir le cours')
  // Numéros des points dans l'ordre de la classe (« Mon ordre des points » : ceux du professeur).
  const { ordre: ordrePoints } = useOrdrePointsDuSite()
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const etatNav = (location.state ?? null) as { code?: unknown; apercu?: unknown } | null
  const [code] = useState(() => {
    const c = typeof etatNav?.code === 'string' && codeClasseValide(etatNav.code) ? etatNav.code : lireCodeGarde()
    return c
  })
  const apercu = etatNav?.apercu === true
  const [etat, setEtat] = useState<
    { vue: 'chargement' } | { vue: 'erreur'; texte: string; reessayer?: boolean } | { vue: 'pret'; cours: CoursProjeteLu; chapter: ChapterContent }
  >({ vue: 'chargement' })

  const charger = useCallback(async () => {
    if (!supabaseConfigure()) return setEtat({ vue: 'erreur', texte: 'Le site n’est pas relié à son serveur pour l’instant.' })
    if (!code) return setEtat({ vue: 'erreur', texte: 'Ouvre d’abord la page de ta classe avec le code donné par ton professeur.' })
    if (!id) return setEtat({ vue: 'erreur', texte: 'Ce cours n’existe pas.' })
    setEtat({ vue: 'chargement' })
    const client = await chargerSupabase()
    const r = client ? await lireCoursProjete(client, code, id) : ({ statut: 'injoignable' } as const)
    if (r.statut === 'ok') {
      const chapter = findChapter(r.cours.niveau, r.cours.slug)
      if (!chapter) return setEtat({ vue: 'erreur', texte: 'Ce chapitre n’est plus sur le site.' })
      return setEtat({ vue: 'pret', cours: r.cours, chapter })
    }
    setEtat({
      vue: 'erreur',
      reessayer: r.statut === 'injoignable' || r.statut === 'trop_essais',
      texte:
        r.statut === 'absent'
          ? 'Ce cours n’est plus publié : ton professeur l’a peut-être retiré.'
          : r.statut === 'inconnu'
            ? 'Le code de ta classe ne marche plus : demande le nouveau code à ton professeur.'
            : r.statut === 'trop_essais'
              ? `Trop d’essais de code depuis ce réseau : réessaie dans ${Math.max(1, Math.ceil(r.reessayerDans / 60))} minute(s).`
              : r.statut === 'absente'
                ? 'Les cours projetés ne sont pas encore activés sur le site.'
                : 'Pas de connexion au serveur pour l’instant.',
    })
  }, [code, id])

  useEffect(() => {
    void charger()
  }, [charger])

  return (
    <>
      <SiteHeader />
      <main className="rc-page">
        <p className="rc-retour">
          <Link to="/classe">‹ Page de ma classe</Link>
        </p>
        {etat.vue === 'chargement' && (
          <p className="rc-etat" role="status" aria-live="polite">
            Ouverture du cours…
          </p>
        )}
        {etat.vue === 'erreur' && (
          <div className="rc-encadre" role="alert">
            <p>{etat.texte}</p>
            {etat.reessayer && (
              <button type="button" className="rc-bouton" onClick={() => void charger()}>
                Réessayer
              </button>
            )}
          </div>
        )}
        {etat.vue === 'pret' && <Lecture cours={etat.cours} chapter={chapitreDansMonOrdre(etat.chapter, ordrePoints, { avecMasques: true })} apercu={apercu} />}
      </main>
    </>
  )
}

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
function dateLongue(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  const j = d.getUTCDate()
  return `${JOURS[d.getUTCDay()]} ${j === 1 ? '1er' : j} ${MOIS[d.getUTCMonth()]}`
}

function choixDe(cours: CoursProjeteLu, chapter: ChapterContent): Pick<ChoixProjection, 'etapes' | 'inclure'> {
  const ids = chapter.sections.map((s) => s.id)
  const etapes = (cours.choix?.etapes ?? []).filter((e) => ids.includes(e))
  const inclure = (cours.choix?.inclure ?? []).filter((i): i is Inclusion => INCLUSIONS.some((x) => x.id === i))
  return { etapes: etapes.length ? etapes : ids, inclure: inclure.length ? inclure : INCLUSIONS_DEFAUT }
}

function Lecture({ cours, chapter, apercu }: { cours: CoursProjeteLu; chapter: ChapterContent; apercu: boolean }) {
  const choix = useMemo(() => choixDe(cours, chapter), [cours, chapter])
  const brutes = useMemo(() => construireDiapos(chapter, choix), [chapter, choix])
  const [diapos, setDiapos] = useState<DonneesDiapo[] | null>(null)
  const surFini = useCallback((d: DonneesDiapo[]) => setDiapos(d), [])
  const pages = useMemo(() => new Map(cours.donnees?.pages ?? []), [cours.donnees])
  // « Choisir les pages à partager » (13/12/2026) : seulement les pages que le professeur a cochées (publication d'avant
  // sans `choix.pages` : tout, comme avant).
  const garder = useMemo(() => filtreChoixPublie(cours.choix?.pages ?? null), [cours.choix])
  const elements = useMemo(() => (diapos ? elementsAnnotes(diapos, cours.donnees).filter((x) => garder(x.page)) : []), [diapos, cours.donnees, garder])
  const [i, setI] = useState(0)
  const [pdf, setPdf] = useState<{ encours: boolean; texte: string }>({ encours: false, texte: '' })
  const n = elements.length
  const aller = useCallback((k: number) => setI((x) => Math.max(0, Math.min(n - 1, x + k))), [n])

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement | null
      if (cible?.closest('input, textarea, select, .diapo-atelier')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') aller(1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') aller(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [aller])

  const telecharger = async () => {
    setPdf({ encours: true, texte: 'Préparation du PDF sur ton appareil…' })
    try {
      await telechargerProjection(chapter, choix, { format: 'pdf', annotations: cours.donnees, diapos: diapos ?? undefined, garder, progression: (f, t) => setPdf({ encours: true, texte: `PDF : page ${f} sur ${t}…` }) })
      setPdf({ encours: false, texte: 'PDF téléchargé.' })
    } catch {
      setPdf({ encours: false, texte: 'Le PDF n’a pas pu être préparé. Réessaie dans un instant.' })
    }
  }

  const e = elements[i]
  const glisse = useRef({ x: 0, y: 0, actif: false }).current
  return (
    <div className="rc-lecture">
      {apercu && (
        <p className="rc-encadre rc-apercu" role="note">
          <strong>Aperçu professeur :</strong> exactement ce que voient vos élèves. Rien n’est gardé sur cet appareil.
        </p>
      )}
      <header className="rc-tete">
        <p className="rc-sur">Cours projeté · {dateLongue(cours.jour)}</p>
        <h1 className="rc-titre">{cours.titre || chapter.title}</h1>
        <p className="rc-aide">Les diapos du cours avec ce que ton professeur a écrit au tableau. Lecture seule : rien n’est enregistré.</p>
      </header>
      {!diapos ? (
        <div className="projection projection--chargement theme-clair rc-preparation">
          <p className="projection-preparation" role="status">
            Préparation des diapos…
          </p>
          <Paginateur diapos={brutes} chapter={chapter} onFini={surFini} />
        </div>
      ) : (
        <>
          <div
            className="rc-scene theme-clair"
            onPointerDown={(ev) => {
              if (ev.pointerType === 'mouse' || (ev.target as HTMLElement).closest('.diapo-atelier')) return
              glisse.x = ev.clientX
              glisse.y = ev.clientY
              glisse.actif = true
            }}
            onPointerUp={(ev) => {
              if (!glisse.actif) return
              glisse.actif = false
              const dx = ev.clientX - glisse.x
              if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(ev.clientY - glisse.y) * 1.5) aller(dx < 0 ? 1 : -1)
            }}
          >
            <Scene className="rc-scene-cadre">{() => (e ? <PageLecture key={`${e.page}-${i}`} e={e} pages={pages} chapter={chapter} diapos={diapos} /> : null)}</Scene>
          </div>
          <nav className="rc-nav" aria-label="Diapos du cours">
            <button type="button" className="rc-bouton" onClick={() => aller(-1)} disabled={i === 0} aria-label="Diapo précédente">
              <Pictogramme nom="precedent" /> <span className="rc-libelle">Précédente</span>
            </button>
            <span className="rc-compteur" aria-live="polite">
              {i + 1} / {n}
              {e && e.genre !== 'diapo' ? ' · page du tableau' : ''}
            </span>
            <button type="button" className="rc-bouton rc-bouton-plein" onClick={() => aller(1)} disabled={i >= n - 1} aria-label="Diapo suivante">
              <span className="rc-libelle">Suivante</span> <Pictogramme nom="suivant" />
            </button>
          </nav>
          <div className="rc-pdf">
            <button type="button" className="rc-bouton" onClick={() => void telecharger()} disabled={pdf.encours}>
              <Pictogramme nom="telecharger" /> Télécharger en PDF
            </button>
            {cours.pdfUrl && (
              <a className="rc-bouton" href={cours.pdfUrl} target="_blank" rel="noopener noreferrer">
                <Pictogramme nom="telecharger" /> PDF du professeur
              </a>
            )}
            <p className="rc-etat" role="status" aria-live="polite">
              {pdf.texte}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
