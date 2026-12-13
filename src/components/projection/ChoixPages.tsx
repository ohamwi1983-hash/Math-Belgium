import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChapterContent } from '../../content/types'
import type { Diapo as DonneesDiapo } from '../../lib/projection/diapos'
import { cleConservation } from '../../lib/projection/synchroAnnotations'
import {
  compterPages,
  ecrireRetireesMemoire,
  elementsAnnotes,
  lireRetireesMemoire,
  retireesExistantes,
  textePages,
  type PagesRetirees,
} from '../../lib/projection/choixPages'
import { donneesAnnotations, useVersionAnnotations, type MagasinAnnotations } from './magasinAnnotations'
import type { EtatProjection } from './useProjection'
import './choix-pages.css'

/**
 * « Choisir les pages à partager » (13/12/2026) — côté projection : le choix de la séance (`usePagesPartagees`, mémorisé
 * pour la séance en cours dans cet onglet, par chapitre et classe), le bouton « Choisir les pages… · 14 pages sur 14 »
 * (dans la palette « Télécharger », la boîte « Télécharger vos annotations ? » et la boîte de fin « Matière vue ») et le
 * panneau, chargé à la demande (`PanneauChoixPages`, vignettes rendues par `PageLecture`). Vue qui pilote seulement.
 */

const PanneauChoixPages = lazy(() => import('./PanneauChoixPages'))

/** Panneau ouvert : les boîtes de fin (Échap en capture) et les raccourcis de la projection le laissent faire. */
let panneauOuvert = 0
export const panneauChoixPagesOuvert = () => panneauOuvert > 0
export function noterPanneau(ouvert: boolean) {
  panneauOuvert = Math.max(0, panneauOuvert + (ouvert ? 1 : -1))
}

export function usePagesPartagees(chapter: ChapterContent, diapos: DonneesDiapo[], annotations: MagasinAnnotations, etat: EtatProjection) {
  const cle = cleConservation(chapter, etat.classe)
  const [memoire, setMemoire] = useState<{ cle: string; retirees: PagesRetirees }>(() => ({ cle, retirees: lireRetireesMemoire(cle) }))
  // Autre classe : son propre choix (les feuilles ajoutées ne sont pas les mêmes).
  const retirees = memoire.cle === cle ? memoire.retirees : lireRetireesMemoire(cle)
  useEffect(() => {
    if (memoire.cle !== cle) setMemoire({ cle, retirees: lireRetireesMemoire(cle) })
  }, [cle, memoire.cle])
  const [ouvert, setOuvert] = useState(false)
  const retour = useRef<HTMLElement | null>(null)
  const version = useVersionAnnotations(annotations)
  const etatRef = useRef(etat)
  etatRef.current = etat
  const { blanches, exercices } = etat
  // Pages qui existent maintenant (même liste que l'export) : pour « n pages sur m ».
  const elements = useMemo(
    () => elementsAnnotes(diapos, { v: 1, pages: annotations.instantane(), blanches, vues: {}, fond: 'uni', ...(exercices ? { exercices } : {}), maj: 0 }),
    // `version` : une annotation de plus peut ajouter un écran de générateur ou une feuille écrite.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [diapos, annotations, blanches, exercices, version],
  )
  const compte = useMemo(() => compterPages(elements, retirees), [elements, retirees])
  const changer = useCallback(
    (r: PagesRetirees) => {
      const existantes = retireesExistantes(elements, r)
      setMemoire({ cle, retirees: existantes })
      ecrireRetireesMemoire(cle, existantes)
    },
    [elements, cle],
  )
  const oublier = useCallback(() => {
    setMemoire({ cle, retirees: new Set() })
    ecrireRetireesMemoire(cle, new Set())
  }, [cle])
  const ouvrir = useCallback(() => {
    retour.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setOuvert(true)
  }, [])
  const fermer = useCallback(() => {
    setOuvert(false)
    const r = retour.current
    window.requestAnimationFrame(() => {
      if (r && r.isConnected) r.focus({ preventScroll: true })
    })
  }, [])
  /** Données à jour pour le panneau (au moment de l'ouvrir). */
  const donnees = useCallback(() => donneesAnnotations(annotations, etatRef.current), [annotations])
  return { retirees, compte, changer, oublier, ouvert, ouvrir, fermer, donnees, diapos }
}

export type PagesPartagees = ReturnType<typeof usePagesPartagees>

/** « Choisir les pages… · 14 pages sur 14 » : ouvre le panneau. `variante` : style de la boîte qui l'accueille. */
export function BoutonChoixPages({ partage, variante, disabled = false }: { partage: PagesPartagees; variante: 'palette' | 'boite' | 'fin'; disabled?: boolean }) {
  const { gardees, total } = partage.compte
  if (total === 0) return null
  const classe = variante === 'palette' ? 'projection-duree export-bouton choix-pages-bouton' : variante === 'fin' ? 'mv-lien choix-pages-lien' : 'projection-lien choix-pages-lien'
  return (
    <button
      type="button"
      className={`${classe}${gardees < total ? ' choix-pages-partiel' : ''}`}
      disabled={disabled}
      aria-haspopup="dialog"
      title="Choisir les diapos, feuilles ajoutées et écrans du générateur à mettre dans le PowerPoint, le PDF et la publication"
      onClick={(e) => {
        e.stopPropagation()
        partage.ouvrir()
      }}
    >
      Choisir les pages… · {textePages(partage.compte)}
    </button>
  )
}

/** Le panneau (chargé à la demande) quand il est ouvert. `nomClasse` : null = projection « Sans classe » (pas de
 * publication), '' = classe dont le nom n'est pas (encore) connu. */
export function HotePanneauChoixPages({ partage, chapter, nomClasse }: { partage: PagesPartagees; chapter: ChapterContent; nomClasse: string | null }) {
  if (!partage.ouvert) return null
  return (
    <Suspense fallback={null}>
      <PanneauChoixPages partage={partage} chapter={chapter} nomClasse={nomClasse} />
    </Suspense>
  )
}
