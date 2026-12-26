import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ChapterContent } from '../../content/types'
import type { Role } from '../../lib/projection/diapos'
import { enregistrerAnnotationsCle, type DonneesAnnotations } from '../../lib/projection/annotations'
import { empreinte } from '../../lib/projection/synchroAnnotations'
import type { SynchroCompte } from '../../lib/projection/synchroCompte'
import { chapitrePreparation, dateCourte, fusionner, jumeauxVides, preparationNonVide, separer, texteResumePreparation, type Couche, type Couches, type Jumeaux } from '../../lib/projection/preparation'
import { donneesAnnotations, type MagasinAnnotations } from './magasinAnnotations'
import { ciblePreparation, luRecemment } from './AnnotationsClasse'
import type { Projection } from './useProjection'
import { Pictogramme } from './Pictogrammes'
import './preparation.css'

/**
 * « Ma préparation » (26/12/2026, maquettes validées) — côté React de la projection :
 * - `useCouchePreparation` : la couche « préparation » en classe (lecture du compte au lancement, enregistrement quand
 *   elle change, « Afficher ma préparation », « J'écris dans », conflit, jumeaux) ;
 * - `ChoixCouche` (« J'écris dans : 4Ge · aujourd'hui / Ma préparation » + interrupteur), `LegendeCouches` (en haut à
 *   droite, vue du professeur seulement), `BandeauPreparation` (mode préparation).
 * Logique pure : `lib/projection/preparation.ts`.
 */

const vide = () => () => undefined
const zero = () => 0

// ---------- « Afficher ma préparation pendant le cours » (mémorisé par chapitre, ce navigateur) ----------

const cleAfficher = (c: Pick<ChapterContent, 'levelSlug' | 'slug'>) => `projection-preparation-afficher:${c.levelSlug}/${c.slug}`

export function lireAfficherPreparation(c: Pick<ChapterContent, 'levelSlug' | 'slug'>): boolean {
  try {
    return localStorage.getItem(cleAfficher(c)) !== '0'
  } catch {
    return true
  }
}
export function memoriserAfficherPreparation(c: Pick<ChapterContent, 'levelSlug' | 'slug'>, afficher: boolean) {
  try {
    localStorage.setItem(cleAfficher(c), afficher ? '1' : '0')
  } catch {
    // rien
  }
}

/** Ce que la page de projection a lu au lancement (classe : préparation + jumeaux ; mode préparation : rien). */
export interface DepartPreparation {
  base: DonneesAnnotations | null
  jumeaux: Jumeaux
}

export function useCouchePreparation(p: { chapter: ChapterContent; projection: Projection; annotations: MagasinAnnotations; synchro: SynchroCompte | null; role: Role; depart: DepartPreparation | null }) {
  const { chapter, projection, annotations, synchro, role } = p
  const pilote = role !== 'diapos'
  const cible = useMemo(() => ciblePreparation(chapter), [chapter])
  const etatRef = useRef(projection.etat)
  etatRef.current = projection.etat
  const actif = !!projection.etat.couches
  /** Dernière préparation gardée (vues et fond repris tels quels par `separer`). */
  const baseRef = useRef<DonneesAnnotations | null>(p.depart?.base ?? null)
  const empreinteRef = useRef(empreinte(baseRef.current))
  const jumeauxRef = useRef<Jumeaux>(p.depart?.jumeaux ?? jumeauxVides())
  const [modifiee, setModifiee] = useState(false)
  const [nonVide, setNonVide] = useState(() => preparationNonVide(baseRef.current))

  const separerActuel = useCallback((d: DonneesAnnotations) => separer(d, jumeauxRef.current, baseRef.current), [])

  /** Préparation à jour : séparée de ce qui est affiché, ou la dernière gardée si elle est cachée. */
  const prepActuelle = useCallback((): DonneesAnnotations | null => {
    const e = etatRef.current
    if (!e.couches?.afficher) return baseRef.current
    return separerActuel(donneesAnnotations(annotations, e)).prep
  }, [annotations, separerActuel])

  /** Préparation séparée par la conservation : gardée seulement si son CONTENU a changé (sa date avec). */
  const surSauvePrep = useCallback(
    (prep: DonneesAnnotations) => {
      if (!pilote || empreinte(prep) === empreinteRef.current) return
      const d = { ...prep, maj: Date.now() }
      baseRef.current = d
      empreinteRef.current = empreinte(d)
      setModifiee(true)
      setNonVide(preparationNonVide(d))
      void enregistrerAnnotationsCle(cible.cle, d)
      synchro?.signaler(cible, d)
    },
    [pilote, cible, synchro],
  )

  const { poserFusion } = projection
  const poser = useCallback(
    (d: DonneesAnnotations | null, couches?: Couches) => {
      poserFusion({ blanches: d?.blanches ?? {}, vues: d?.vues ?? {}, exercices: d?.exercices }, couches)
      annotations.remplacerTout(d?.pages ?? [], d?.ecrans)
    },
    [poserFusion, annotations],
  )

  /** Données du jour d'une autre classe / du compte : la préparation affichée est remise dessous (jumeaux recalculés). */
  const fusionJour = useCallback(
    (jour: DonneesAnnotations | null): DonneesAnnotations | null => {
      if (!etatRef.current.couches) return jour
      if (!etatRef.current.couches.afficher) {
        jumeauxRef.current = jumeauxVides()
        return jour
      }
      const f = fusionner(prepActuelle(), jour)
      jumeauxRef.current = f.jumeaux
      return f.donnees
    },
    [prepActuelle],
  )

  /** « Afficher ma préparation » (interrupteur) : PARTAGÉ (l'écran de la classe suit). */
  const basculerAffichage = useCallback(() => {
    const e = etatRef.current
    if (!e.couches || !pilote) return
    const d = donneesAnnotations(annotations, e)
    if (e.couches.afficher) {
      const { jour, prep } = separerActuel(d)
      surSauvePrep(prep)
      jumeauxRef.current = jumeauxVides()
      poser(jour, { afficher: false, ecriture: 'jour' })
    } else {
      const f = fusionner(baseRef.current, d)
      jumeauxRef.current = f.jumeaux
      poser(f.donnees, { ...e.couches, afficher: true })
    }
  }, [annotations, pilote, poser, separerActuel, surSauvePrep])

  /** Préparation reçue (compte, « Reprendre l'autre ») : posée dessous, la couche du jour ne bouge pas. */
  const poserPreparation = useCallback(
    (prep: DonneesAnnotations | null) => {
      baseRef.current = prep
      empreinteRef.current = empreinte(prep)
      setNonVide(preparationNonVide(prep))
      const e = etatRef.current
      if (!e.couches?.afficher) return
      const { jour } = separerActuel(donneesAnnotations(annotations, e))
      const f = fusionner(prep, jour)
      jumeauxRef.current = f.jumeaux
      poser(f.donnees)
    },
    [annotations, poser, separerActuel],
  )

  // Lecture du compte au lancement (classe ; le mode préparation passe par la « classe » sentinelle).
  useEffect(() => {
    if (!synchro || !pilote || !etatRef.current.couches || luRecemment(cible.cle)) return
    let vivant = true
    const avant = empreinte(prepActuelle())
    void synchro.reconcilier(cible, baseRef.current).then((r) => {
      if (!vivant || !r.remplace) return
      if (empreinte(prepActuelle()) !== avant) {
        if (r.donnees) void synchro.mettreDeCote(cible.cle, { donnees: r.donnees, source: 'compte', maj: r.donnees.maj })
        return
      }
      poserPreparation(r.donnees)
    })
    return () => {
      vivant = false
    }
  }, [synchro, pilote, cible, prepActuelle, poserPreparation])

  useEffect(() => {
    if (!synchro || !pilote) return
    return synchro.ecouterRemplacement((cle, d) => {
      if (cle === cible.cle && etatRef.current.couches) poserPreparation(d)
    })
  }, [synchro, pilote, cible, poserPreparation])

  useSyncExternalStore(synchro?.abonner ?? vide, synchro?.lireVersion ?? zero)
  const conflit = actif && pilote ? (synchro?.conflit(cible.cle) ?? null) : null
  const garder = useCallback(() => void synchro?.garderCelleCi(cible.cle), [synchro, cible])
  const reprendre = useCallback(async () => {
    if (!synchro) return
    const d = await synchro.reprendreAutre(cible.cle)
    if (!d) return
    await enregistrerAnnotationsCle(cible.cle, d)
    synchro.signaler(cible, d)
    poserPreparation(d)
  }, [synchro, cible, poserPreparation])

  /** « Nouvelle séance » en classe : la couche du jour part, la préparation reste. */
  const nouvelleSeance = useCallback(() => {
    const e = etatRef.current
    const prep = e.couches?.afficher ? prepActuelle() : null
    if (prep) surSauvePrep(prep)
    jumeauxRef.current = jumeauxVides()
    poser(fusionner(prep, null).donnees)
  }, [prepActuelle, poser, surSauvePrep])

  const choisirEcriture = useCallback((c: Couche) => projection.choisirEcriture(c), [projection])

  return {
    actif,
    pilote,
    afficher: !!projection.etat.couches?.afficher,
    ecriture: projection.coucheEcriture(),
    choix: projection.etat.couches?.ecriture ?? 'jour',
    /** La préparation a quelque chose d'écrit (légende, textes de fin). */
    nonVide,
    /** Écrite pendant ce cours (boîte de fin). */
    modifiee,
    separer: separerActuel,
    surSauvePrep,
    fusionJour,
    basculerAffichage,
    choisirEcriture,
    nouvelleSeance,
    conflit,
    garder,
    reprendre,
  }
}

export type CouchePreparation = ReturnType<typeof useCouchePreparation>

// ---------- interface ----------

/**
 * « J'écris dans : 4Ge · aujourd'hui | Ma préparation » + « Afficher ma préparation » (maquette 3). Posé à côté de la
 * pastille du stylo quand sa palette est ouverte ; jamais sur l'écran de la classe.
 */
export function ChoixCouche({ prep, nomJour, pageDuJour, className = '' }: { prep: CouchePreparation; nomJour: string; pageDuJour: boolean; className?: string }) {
  const id = useId()
  if (!prep.actif || !prep.pilote) return null
  const options: [Couche, string][] = [
    ['jour', `${nomJour} · aujourd’hui`],
    ['prep', 'Ma préparation'],
  ]
  const effective = prep.ecriture ?? 'jour'
  const prepImpossible = !prep.afficher || pageDuJour
  const choisir = (c: Couche) => {
    if (c === 'prep' && prepImpossible) return
    prep.choisirEcriture(c)
  }
  return (
    <div className={`projection-couches projection-interactif ${className}`} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <p className="couches-titre" id={`${id}-t`}>
        J’écris dans
      </p>
      <div
        className="couches-segments"
        role="radiogroup"
        aria-labelledby={`${id}-t`}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
          e.preventDefault()
          e.stopPropagation()
          const autre: Couche = effective === 'jour' ? 'prep' : 'jour'
          choisir(autre)
          ;(e.currentTarget.querySelector(`[data-couche="${autre}"]`) as HTMLElement | null)?.focus()
        }}
      >
        {options.map(([c, libelle]) => {
          const coche = effective === c
          const desactive = c === 'prep' && prepImpossible
          return (
            <button
              key={c}
              type="button"
              role="radio"
              data-couche={c}
              aria-checked={coche}
              aria-disabled={desactive || undefined}
              tabIndex={coche ? 0 : -1}
              className={`couches-segment couches-segment--${c}${coche ? ' actif' : ''}`}
              title={desactive ? (pageDuJour ? `Cette page a été ajoutée pour la ${nomJour} : votre préparation n’y écrit pas` : 'Affichez votre préparation pour y écrire') : undefined}
              onClick={() => choisir(c)}
            >
              {libelle}
            </button>
          )
        })}
      </div>
      {pageDuJour && prep.afficher && <p className="couches-note">Page ajoutée pour cette classe : on y écrit pour aujourd’hui.</p>}
      <div className="couches-interrupteur">
        <span id={`${id}-a`}>Afficher ma préparation</span>
        <button type="button" role="switch" aria-checked={prep.afficher} aria-labelledby={`${id}-a`} className={`couches-switch${prep.afficher ? ' actif' : ''}`} onClick={prep.basculerAffichage}>
          <span aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Petite légende en haut à droite (vue du PROFESSEUR seulement, jamais sur l'écran de la classe) : ce qui est affiché et
 * où l'on écrit. */
export function LegendeCouches({ prep, nomJour, className = '' }: { prep: CouchePreparation; nomJour: string; className?: string }) {
  if (!prep.actif || !prep.pilote || (!prep.nonVide && prep.ecriture !== 'prep')) return null
  const ecrit = prep.ecriture ?? 'jour'
  return (
    <div className={`projection-legende-couches ${className}`} role="status" aria-label={`${prep.afficher ? 'Ma préparation affichée' : 'Ma préparation cachée'} ; j’écris dans : ${ecrit === 'prep' ? 'Ma préparation' : `${nomJour}, aujourd’hui`}`}>
      <span className={`legende-couche legende-couche--prep${ecrit === 'prep' ? ' ecrit' : ''}${prep.afficher ? '' : ' cachee'}`}>
        <span className="legende-pastille" aria-hidden="true" />
        Ma préparation{prep.afficher ? '' : ' (cachée)'}
      </span>
      <span className={`legende-couche legende-couche--jour${ecrit === 'jour' ? ' ecrit' : ''}`}>
        <span className="legende-pastille" aria-hidden="true" />
        {nomJour} · aujourd’hui
      </span>
    </div>
  )
}

/** Bandeau du mode préparation (maquette 2) : « ✎ Préparation à l'avance · vaut pour toutes vos classes de 4e : 4Gb, 4Ge ». */
export function BandeauPreparation({ annee, classes, terminer }: { annee: string; classes: string[]; terminer: () => void }) {
  return (
    <div className="projection-bandeau-prep" role="region" aria-label="Préparation à l’avance">
      <p>
        <span aria-hidden="true">✎</span> <strong>Préparation à l’avance</strong>
        <span className="bandeau-prep-sep" aria-hidden="true">
          ·
        </span>
        <span className="bandeau-prep-detail">{classes.length ? `vaut pour toutes vos classes de ${annee} : ${classes.join(', ')}` : `vaut pour toutes vos projections de ce chapitre (${annee})`}</span>
      </p>
      <button type="button" className="bandeau-prep-terminer" onClick={terminer}>
        Terminer la préparation
      </button>
    </div>
  )
}

/** Clé de conservation de la préparation (lanceur). */
export const clePreparation = (c: Pick<ChapterContent, 'levelSlug' | 'slug'>) => chapitrePreparation(c)

// ---------- lanceur : bloc « Ma préparation » (maquette 1) ----------

/**
 * Sous « Classe » : état de la préparation (prête : résumé ; sinon une invitation), « Afficher ma préparation pendant le
 * cours » (mémorisé par chapitre), « ✎ Préparer ou modifier à l'avance », et « Faire de ces annotations ma préparation »
 * quand la classe choisie a des annotations (confirmation DANS la page si une préparation existe déjà).
 */
export function BlocPreparationLanceur({
  prep,
  annee,
  classes,
  nomClasse,
  annotationsClasse,
  afficher,
  setAfficher,
  preparer,
  copier,
  conflit,
  garder,
  reprendre,
}: {
  prep: DonneesAnnotations | null
  /** « 4e », « 5e (4h) »… */
  annee: string
  classes: string[]
  nomClasse: string | null
  /** La classe choisie (ou « Sans classe ») a des annotations : on peut en faire la préparation. */
  annotationsClasse: boolean
  afficher: boolean
  setAfficher: (v: boolean) => void
  preparer: () => void
  copier: () => Promise<void>
  conflit: { source: 'compte' | 'navigateur'; maj: number } | null
  garder: () => void
  reprendre: () => void
}) {
  const id = useId()
  const [confirmer, setConfirmer] = useState(false)
  const [fait, setFait] = useState<string | null>(null)
  const prete = preparationNonVide(prep)
  const pour = classes.length ? `toutes vos classes de ${annee} (${classes.join(', ')})` : `toutes vos projections de ce chapitre`
  const source = nomClasse ? `de la ${nomClasse}` : '« Sans classe »'
  const lancerCopie = async () => {
    setConfirmer(false)
    await copier()
    setFait(`Les annotations ${source} sont maintenant votre préparation (la classe garde les siennes).`)
  }
  return (
    <section className="lanceur-groupe lanceur-prep-groupe" aria-labelledby={`${id}-t`}>
      <div className="lanceur-legende">
        <h2 id={`${id}-t`} className="lanceur-prep-titre">
          Ma préparation
        </h2>
        <span className="lanceur-prep-nouveau">Nouveau</span>
      </div>
      <div className={`lanceur-prep${prete ? ' prete' : ''}`}>
        {prete ? (
          <div className="lanceur-prep-etat">
            <span className="lanceur-prep-coche" aria-hidden="true">
              ✓
            </span>
            <div>
              <p className="lanceur-prep-statut">Préparation prête pour ce chapitre</p>
              <p className="lanceur-prep-resume">{texteResumePreparation(prep)}</p>
            </div>
          </div>
        ) : (
          <div className="lanceur-prep-etat">
            <div>
              <p className="lanceur-prep-statut">Pas encore de préparation pour ce chapitre</p>
              <p className="lanceur-prep-resume">Préparez vos diapos à l’avance (annotations, pages ajoutées, graphiques, exemples résolus) : elle s’affichera pendant le cours, pour {pour}.</p>
            </div>
          </div>
        )}
        {prete && (
          <label className="lanceur-option lanceur-prep-afficher">
            <input type="checkbox" checked={afficher} onChange={(e) => setAfficher(e.target.checked)} />
            <span className="lanceur-case" aria-hidden="true">
              {afficher && <Pictogramme nom="coche" taille={15} />}
            </span>
            <span>
              Afficher ma préparation pendant le cours
              <small>Elle vaut pour {pour}. Ce que vous écrivez en classe reste propre à la classe choisie.</small>
            </span>
          </label>
        )}
        {conflit && (
          <div className="lanceur-conflit" role="alert">
            <p>
              <strong>Une autre version de votre préparation existe</strong> (modifiée {conflit.source === 'compte' ? 'sur un autre appareil' : 'dans ce navigateur, avant la connexion'}, le {dateCourte(conflit.maj)}). La plus
              récente est gardée ; rien n’est perdu tant que vous n’avez pas choisi.
            </p>
            <div className="lanceur-conflit-actions">
              <button type="button" className="lanceur-pptx" onClick={garder}>
                Garder celle-ci
              </button>
              <button type="button" className="lanceur-pptx" onClick={reprendre}>
                Reprendre l’autre
              </button>
            </div>
          </div>
        )}
        <div className="lanceur-prep-actions">
          <button type="button" className="lanceur-prep-bouton" onClick={preparer}>
            <span aria-hidden="true">✎</span> Préparer ou modifier à l’avance
          </button>
          {annotationsClasse && !confirmer && (
            <button type="button" className="lanceur-lien lanceur-prep-copier" onClick={() => (prete ? setConfirmer(true) : void lancerCopie())}>
              Faire des annotations {source} ma préparation
            </button>
          )}
        </div>
        {confirmer && (
          <div className="lanceur-conflit lanceur-prep-confirmer" role="alertdialog" aria-labelledby={`${id}-c`}>
            <p id={`${id}-c`}>
              <strong>Remplacer votre préparation actuelle ?</strong> Elle deviendra une copie des annotations {source} ; la classe garde les siennes.
            </p>
            <div className="lanceur-conflit-actions">
              <button type="button" className="lanceur-pptx" autoFocus onClick={() => void lancerCopie()}>
                Remplacer
              </button>
              <button type="button" className="lanceur-pptx" onClick={() => setConfirmer(false)}>
                Annuler
              </button>
            </div>
          </div>
        )}
        {fait && (
          <p className="lanceur-prep-fait" role="status">
            ✓ {fait}
          </p>
        )}
      </div>
    </section>
  )
}
