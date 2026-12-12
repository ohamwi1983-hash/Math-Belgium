import { useRef } from 'react'
import type { AnchorHTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import type { ChapterContent, ChapterSection } from '../../content/types'
import { Link } from 'react-router-dom'
import type { EtatParcours } from '../../lib/parcoursChapitre'
import { pointAReprendre, titreCourt } from '../../lib/parcoursChapitre'
import { chapitresDuSite, useOrdreDuSite, type OrdreChapitres } from '../../lib/ordreChapitres'
import { RichText } from '../Math'
import { Icone } from './Icones'
import '../eleve/guideEleve.css'

/** Vue du parcours, lue dans le fragment de l'URL : rien → carte, `#<sectionId>` → étape,
 * `#reviser`, `#entrainer` → onglets Réviser / S'entraîner, `#projeter` → lanceur du mode
 * projection (professeur connecté). */
export type Vue = 'carte' | 'etape' | 'reviser' | 'entrainer' | 'projeter'

/** Navigation interne : `cible` = fragment sans « # » (null → carte). */
export type Aller = (cible: string | null) => void

/** Lien vers une vue du parcours : un vrai lien (`href`, clic milieu, lecteur d'écran), intercepté
 * pour passer par React Router (historique du navigateur : « retour » = vue précédente). */
export function LienVue({
  cible,
  aller,
  className,
  children,
  ...reste
}: { cible: string | null; aller: Aller; className?: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>) {
  return (
    <a
      {...reste}
      className={className}
      href={cible ? `#${cible}` : '#'}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        aller(cible)
      }}
    >
      {children}
    </a>
  )
}

/** Onglets sous-titrés (maquette « chapitre » du 27/11/2026) : « Le cours · point par point », « Réviser ·
 * teste-toi », « Exercices · corrigés ». Identifiants inchangés (`apprendre` / `reviser` / `entrainer`). */
const ONGLETS: { id: 'apprendre' | 'reviser' | 'entrainer'; label: string; sous: string; cible: string | null }[] = [
  { id: 'apprendre', label: 'Le cours', sous: 'point par point', cible: null },
  { id: 'reviser', label: 'Réviser', sous: 'teste-toi', cible: 'reviser' },
  { id: 'entrainer', label: 'Exercices', sous: 'corrigés', cible: 'entrainer' },
]

/** Onglets Le cours · Réviser · Exercices (`tablist`, flèches gauche/droite, Début/Fin). */
export function OngletsChapitre({ vue, aller, prefixe, className }: { vue: Vue; aller: Aller; prefixe: string; className?: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const actif = vue === 'reviser' ? 'reviser' : vue === 'entrainer' ? 'entrainer' : 'apprendre'
  function clavier(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = ONGLETS.length
    const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1
    if (j < 0) return
    e.preventDefault()
    refs.current[j]?.focus()
    aller(ONGLETS[j].cible)
  }
  return (
    <div className={`onglets-chapitre no-export${className ? ` ${className}` : ''}`} role="tablist" aria-label="Le chapitre">
      {ONGLETS.map((o, i) => (
        <button
          key={o.id}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="button"
          role="tab"
          id={`${prefixe}-onglet-${o.id}`}
          aria-selected={actif === o.id}
          aria-controls={`panneau-${o.id}`}
          tabIndex={actif === o.id ? 0 : -1}
          className={`onglet onglet-double${actif === o.id ? ' actif' : ''}`}
          onClick={() => aller(o.cible)}
          onKeyDown={(e) => clavier(e, i)}
        >
          <span className="onglet-titre">{o.label}</span>
          <span className="onglet-sous">
            <span className="sr-only"> : </span>
            {o.sous}
          </span>
        </button>
      ))}
    </div>
  )
}

/** Barre « 3 / 18 points ». */
export function BarreProgression({ lues, total }: { lues: number; total: number }) {
  return (
    <div className="parcours-progression">
      <div className="barre" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={lues} aria-label="Points compris">
        <span style={{ width: `${total ? (100 * lues) / total : 0}%` }} />
      </div>
      <span className="parcours-compte">
        {lues} / {total} points
      </span>
    </div>
  )
}

/** « point 3 / 8 » — numéro AFFICHÉ (« Mon ordre des points » : depuis le 12/12/2026 le rang EST le numéro) sur le nombre
 * de points numérotés ; point masqué (professeur) : « point masqué ». */
export function texteRangPoint(section: { number: number } | undefined, total: number): string {
  if (!section) return ''
  return section.number > 0 ? `point ${section.number} / ${total}` : 'point masqué, sans numéro'
}

/** Nombre de points NUMÉROTÉS d'une vue (les points masqués du professeur n'ont pas de numéro). */
export function pointsNumerotes(sections: readonly { number: number }[]): number {
  return sections.filter((s) => s.number > 0).length
}

/** Chapitre qui suit dans l'année, dans l'ordre qui s'applique au site (professeur connecté, classe de l'élève — code
 * gardé, règle 0022 —, sinon l'ordre du site). `null` après le dernier chapitre de l'année. */
export function chapitreSuivant(chapter: ChapterContent, ordre: OrdreChapitres | null | undefined): ChapterContent | null {
  const liste = chapitresDuSite(chapter.levelSlug, ordre)
  const i = liste.findIndex((c) => c.slug === chapter.slug)
  return i >= 0 ? (liste[i + 1] ?? null) : null
}

/**
 * Haut de la carte (maquette « chapitre » du 27/11/2026) : « Tu en es au point n sur N », sa durée, la barre de position
 * et « Continuer : titre › » ; jamais ouvert : « Commencer ». Le nombre de points compris reste dit en petit (et par les ✓
 * de la liste). Depuis le 12/12/2026 (audit du parcours élève, défaut 4) : « Continuer » mène au PREMIER point pas encore
 * compris (`pointAReprendre`), jamais à un point déjà compris ; tous compris → « Chapitre terminé » avec Réviser,
 * S'entraîner et « Chapitre suivant » (ordre de l'année, ou celui du professeur — `chapitreSuivant`).
 */
export function BlocReprendre({ chapter, etat, aller, durees }: { chapter: ChapterContent; etat: EtatParcours; aller: Aller; durees: Record<string, number> }) {
  const { ordre } = useOrdreDuSite()
  const sections = chapter.sections
  if (!sections.length) return null
  const total = sections.length
  const numerotes = pointsNumerotes(sections)
  const cible = pointAReprendre(chapter, etat)
  if (!cible) return <FinChapitre chapter={chapter} aller={aller} suivant={chapitreSuivant(chapter, ordre)} />
  const commence = etat.derniere !== null || etat.lues.length > 0
  const rang = sections.indexOf(cible) + 1
  // « Mon ordre des points » : le numéro affiché EST le rang (points masqués du professeur : sans numéro, nommés).
  const ici = cible.number > 0 ? `point ${cible.number} sur ${numerotes}` : `point « ${titreCourt(cible)} » (masqué pour vos élèves)`
  return (
    <div className="parcours-tete ge-reprendre no-export">
      <div className="ge-reprendre-tete">
        <p className="ge-reprendre-titre">{commence ? `Tu en es au ${ici}` : `${numerotes} points à lire, un par écran`}</p>
        <p className="ge-reprendre-duree">
          ≈ {durees[cible.id] ?? 1} min<span className="sr-only"> pour ce point</span>
        </p>
      </div>
      <div className="barre" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={commence ? rang : 0} aria-label={commence ? `P${ici.slice(1)}` : 'Pas encore commencé'}>
        <span style={{ width: `${commence ? (100 * rang) / total : 0}%` }} />
      </div>
      <LienVue cible={cible.id} aller={aller} className="btn-reprendre">
        {commence ? 'Continuer' : 'Commencer'} : {titreCourt(cible)} ›
      </LienVue>
      {etat.lues.length > 0 && (
        <p className="ge-reprendre-lues">
          {etat.lues.length} / {total} points compris
        </p>
      )}
    </div>
  )
}

/** « Chapitre terminé » : tous les points sont compris. Réviser, S'entraîner, et le chapitre suivant s'il y en a un. */
function FinChapitre({ chapter, aller, suivant }: { chapter: ChapterContent; aller: Aller; suivant: ChapterContent | null }) {
  const total = chapter.sections.length
  return (
    <section className="parcours-tete ge-reprendre ge-fin-chapitre no-export" aria-labelledby="fin-chapitre-titre">
      <div className="ge-reprendre-tete">
        <h2 className="ge-reprendre-titre" id="fin-chapitre-titre">
          Chapitre terminé <span aria-hidden="true">🎉</span>
        </h2>
      </div>
      <div className="barre" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={total} aria-label={`${total} points compris sur ${total}`}>
        <span style={{ width: '100%' }} />
      </div>
      <p className="ge-fin-chapitre-texte">
        Tu as compris les {total} points. Pour bien les retenir, teste-toi et fais quelques exercices.
      </p>
      <div className="ge-fin-chapitre-boutons">
        <LienVue cible="reviser" aller={aller} className="ge-bouton-contour">
          Réviser
        </LienVue>
        <LienVue cible="entrainer" aller={aller} className="ge-bouton-contour">
          S’entraîner
        </LienVue>
      </div>
      {suivant && (
        <Link className="btn-reprendre" to={`/${suivant.levelSlug}/${suivant.slug}`}>
          Chapitre suivant : <RichText text={suivant.title} /> ›
        </Link>
      )}
    </section>
  )
}

/** Groupes de sections consécutives de même `partie`. */
function groupes(sections: ChapterSection[]): { partie?: string; sections: ChapterSection[] }[] {
  const res: { partie?: string; sections: ChapterSection[] }[] = []
  for (const s of sections) {
    const dernier = res[res.length - 1]
    if (dernier && dernier.partie === s.partie) dernier.sections.push(s)
    else res.push({ partie: s.partie, sections: [s] })
  }
  return res
}

/**
 * Liste des étapes, groupées en parties : pastille (lue ✓ / en cours / numéro), titre court, durée.
 * `variante="carte"` : la carte du chapitre (téléphone et ordinateur) ; `"cote"` : colonne de
 * gauche d'une étape sur ordinateur (sans durée).
 */
export function ListeEtapes({
  chapter,
  etat,
  courante,
  durees,
  aller,
  variante,
  aRevoir,
  pasCompris,
  masques,
}: {
  chapter: ChapterContent
  etat: EtatParcours
  /** « Mon ordre des points » (0023) : points masqués pour les élèves, signalés au professeur connecté. */
  masques?: ReadonlySet<string>
  /** Étapes « à revoir » d'après les essais et les cartes (règle de Ma progression, `suiviChapitres.ts`). */
  aRevoir?: ReadonlySet<string>
  /** Points gardés « pas encore compris » par l'élève (« Je n'ai pas compris ce point », `lib/pasCompris.ts`) :
   * pastille rose, distincte d'« à revoir » (qui vient des exercices). */
  pasCompris?: ReadonlySet<string>
  /** Étape en cours : étape affichée, ou dernière ouverte sur la carte. */
  courante: string | null
  durees: Record<string, number>
  aller: Aller
  variante: 'carte' | 'cote'
}) {
  return (
    <nav className={`liste-etapes liste-${variante}`} aria-label="Points du chapitre">
      {groupes(chapter.sections).map((g, i) => (
        <div key={i} className="liste-groupe">
          {g.partie && <p className="liste-partie">{g.partie}</p>}
          <ol>
            {g.sections.map((s) => {
              const lue = etat.lues.includes(s.id)
              const enCours = s.id === courante
              const pasEncore = !!pasCompris?.has(s.id)
              const revoir = !pasEncore && !!aRevoir?.has(s.id)
              const masque = !!masques?.has(s.id)
              return (
                <li key={s.id}>
                  <LienVue
                    cible={s.id}
                    aller={aller}
                    className={`etape-lien${lue ? ' lue' : ''}${enCours ? ' en-cours' : ''}${revoir ? ' a-revoir' : ''}${pasEncore ? ' pas-compris' : ''}${masque ? ' masque' : ''}`}
                    aria-current={enCours ? 'step' : undefined}
                  >
                    <span className="pastille" aria-hidden="true">
                      {lue ? <Icone nom="coche" taille={15} /> : s.number || '–'}
                    </span>
                    <span className="etape-nom">
                      <span className="sr-only">{s.number > 0 ? `Point ${s.number}` : 'Point masqué, sans numéro'} : </span>
                      {titreCourt(s)}
                      {lue && <span className="sr-only"> (compris)</span>}
                      {masque && (
                        <span className="ge-pill ge-pill-masque">
                          <span className="sr-only"> : </span>masqué pour vos élèves
                        </span>
                      )}
                      {pasEncore && (
                        <span className="ge-pill ge-pill-pas-compris">
                          <span className="sr-only"> : </span>pas encore compris
                        </span>
                      )}
                    </span>
                    {pasEncore ? null : revoir ? <span className="ge-pill ge-pill-revoir">à revoir</span> : enCours && variante === 'carte' ? <span className="ge-pill ge-pill-encours">en cours</span> : null}
                    {variante === 'carte' && <span className="etape-duree">{durees[s.id]} min</span>}
                  </LienVue>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </nav>
  )
}
