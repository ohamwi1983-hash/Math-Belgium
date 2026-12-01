import { useCallback, useState, type ReactNode } from 'react'

/** Blocs repliables de la page d'une classe (décision du professeur du 01/12/2026, proposition A). */
export type CleBloc = 'ou' | 'evaluations' | 'difficultes' | 'heures'
export type VueOu = 'seances' | 'points'

interface EtatBlocs {
  ouverts: Partial<Record<CleBloc, boolean>>
  vue?: VueOu
}

/** Clé du stockage du navigateur : état des blocs et vue « Par séance / Par point », PAR APPAREIL (commodité,
 * jamais envoyée au serveur ; un stockage refusé — navigation privée — laisse les valeurs par défaut). */
export const CLE_BLOCS_CLASSE = 'carnet:page-classe:blocs'

function lire(): EtatBlocs {
  try {
    const brut = window.localStorage.getItem(CLE_BLOCS_CLASSE)
    const j = brut ? (JSON.parse(brut) as unknown) : null
    if (!j || typeof j !== 'object') return { ouverts: {} }
    const o = (j as { ouverts?: unknown }).ouverts
    const ouverts: Partial<Record<CleBloc, boolean>> = {}
    if (o && typeof o === 'object') {
      for (const k of ['ou', 'evaluations', 'difficultes', 'heures'] as CleBloc[]) {
        const v = (o as Record<string, unknown>)[k]
        if (typeof v === 'boolean') ouverts[k] = v
      }
    }
    const v = (j as { vue?: unknown }).vue
    return { ouverts, vue: v === 'seances' || v === 'points' ? v : undefined }
  } catch {
    return { ouverts: {} }
  }
}

function ecrire(e: EtatBlocs): void {
  try {
    window.localStorage.setItem(CLE_BLOCS_CLASSE, JSON.stringify(e))
  } catch {
    /* stockage refusé : l'état vaut pour cette visite */
  }
}

/** Ouverts d'office sans choix mémorisé : sur un écran large, « Où en est la classe » et « Évaluations et
 * devoirs » (maquette ordinateur) ; sur téléphone, tout est replié (le résumé suffit au premier écran). */
function parDefaut(cle: CleBloc): boolean {
  let large = false
  try {
    large = window.matchMedia('(min-width: 1100px)').matches
  } catch {
    large = false
  }
  return large && (cle === 'ou' || cle === 'evaluations')
}

/** État des blocs, gardé par appareil. `ouvrir(cle)` sans mémoriser sert aux ancres (`#ce-qui-coince`…). */
export function useBlocsClasse() {
  const [etat, setEtat] = useState<EtatBlocs>(() => lire())
  const [forces, setForces] = useState<Partial<Record<CleBloc, boolean>>>({})
  const estOuvert = useCallback((cle: CleBloc) => forces[cle] ?? etat.ouverts[cle] ?? parDefaut(cle), [etat, forces])
  const basculer = useCallback(
    (cle: CleBloc) => {
      const suivant = !(forces[cle] ?? etat.ouverts[cle] ?? parDefaut(cle))
      setForces((f) => {
        const g = { ...f }
        delete g[cle]
        return g
      })
      setEtat((e) => {
        const n = { ...e, ouverts: { ...e.ouverts, [cle]: suivant } }
        ecrire(n)
        return n
      })
    },
    [etat, forces],
  )
  const ouvrir = useCallback((cle: CleBloc) => setForces((f) => ({ ...f, [cle]: true })), [])
  const vue: VueOu = etat.vue ?? 'seances'
  const choisirVue = useCallback((v: VueOu) => {
    setEtat((e) => {
      const n = { ...e, vue: v }
      ecrire(n)
      return n
    })
  }, [])
  return { estOuvert, basculer, ouvrir, vue, choisirVue }
}

/**
 * Bloc repliable à résumé visible : titre (h2) qui porte le bouton `aria-expanded`, résumé chiffré à droite (visible
 * ouvert ou fermé, lu avec le titre), contenu monté en permanence (son état — date choisie, comparaison — survit au
 * repli) et masqué par `hidden`. `id` = ancre de la page (`#evaluation`, `#ce-qui-coince`…).
 */
export function BlocClasse({
  id,
  titre,
  resume,
  ouvert,
  onBasculer,
  className = '',
  children,
}: {
  id: string
  titre: string
  resume?: ReactNode
  ouvert: boolean
  onBasculer: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <section id={id} className={`pc-bloc${ouvert ? ' ouvert' : ''} ${className}`} aria-labelledby={`${id}-titre`}>
      <h2 className="pc-bloc-titre" id={`${id}-titre`}>
        <button type="button" className="pc-bloc-tete" aria-expanded={ouvert} aria-controls={`${id}-contenu`} onClick={onBasculer}>
          <span className="pc-bloc-nom">{titre}</span>
          {resume && (
            <span className="pc-bloc-resume">
              <span className="carnet-sr"> — </span>
              {resume}
            </span>
          )}
          <span className="pc-bloc-fleche" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" focusable="false">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
      </h2>
      <div id={`${id}-contenu`} className="pc-bloc-contenu" hidden={!ouvert}>
        {children}
      </div>
    </section>
  )
}
