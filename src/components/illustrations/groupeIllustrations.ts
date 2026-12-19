import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'
import { flushSync } from 'react-dom'

/** Vrai pour une illustration rendue DANS un `illustrationGroup` (`BlockRenderer`, grille `.diag-multi`). Sert à
 * `CurvePlot` : à l'écran, un graphe d'un groupe trop étroit pour son format large passe au format compact, et le groupe
 * se range en colonnes assez larges (`index.css`, `.diag-multi:has(.cp-groupe-adapte)`), pour que ses étiquettes restent
 * lisibles (≈ 10 px au moins, ordinateur comme téléphone). Hors groupe : rien ne change. */
export const DansGroupeIllustrations = createContext(false)

/** Vrai pour un rendu qui doit garder les figures « de référence » (format écrit dans le contenu, grille d'origine) :
 * chapitre caché du panneau « Imprimer le chapitre » (`ImpressionPage`, dont le document imprimé est un clone). */
export const FiguresDeReference = createContext(false)

/* ------------------------------------------------------------------------------------------------------------------
 * Rendu de référence GLOBAL : pré-rendu (`window.__prerendu`), impression (`beforeprint` ⁄ media `print`), fichier
 * exporté (`avecFiguresDeReference`, clone de la page). L'adaptation à la largeur réelle est un réglage d'ÉCRAN : le
 * papier, le pré-rendu et les fichiers exportés gardent exactement le rendu d'avant.
 * ------------------------------------------------------------------------------------------------------------------ */

let impressionEnCours = false
let exportEnCours = 0
const abonnes = new Set<() => void>()
let ecouteInstallee = false

function emettre(): void {
  abonnes.forEach((f) => f())
}

function changerImpression(valeur: boolean): void {
  if (impressionEnCours === valeur) return
  impressionEnCours = valeur
  // Avant l'impression : figures remises SYNCHRONEMENT (la mise en page d'impression suit le gestionnaire).
  if (valeur) flushSync(emettre)
  else emettre()
}

function installerEcoute(): void {
  if (ecouteInstallee || typeof window === 'undefined') return
  ecouteInstallee = true
  window.addEventListener('beforeprint', () => changerImpression(true))
  window.addEventListener('afterprint', () => changerImpression(window.matchMedia?.('print').matches ?? false))
  const mq = window.matchMedia?.('print')
  if (mq) {
    impressionEnCours = mq.matches
    mq.addEventListener?.('change', () => changerImpression(mq.matches))
  }
}

function abonner(rappel: () => void): () => void {
  installerEcoute()
  abonnes.add(rappel)
  return () => abonnes.delete(rappel)
}

function referenceGlobale(): boolean {
  if (typeof window === 'undefined') return true
  return !!(window as { __prerendu?: boolean }).__prerendu || impressionEnCours || exportEnCours > 0
}

/** Les figures doivent-elles garder leur rendu de référence (pré-rendu, impression, export, panneau d'impression) ? */
export function useFiguresDeReference(): boolean {
  const locale = useContext(FiguresDeReference)
  const globale = useSyncExternalStore(abonner, referenceGlobale, () => true)
  return locale || globale
}

/** Exécute `fn` (clone de la page d'un fichier exporté) avec toutes les figures remises à leur rendu de référence. */
export function avecFiguresDeReference<T>(fn: () => T): T {
  exportEnCours++
  try {
    flushSync(emettre)
    return fn()
  } finally {
    exportEnCours--
    emettre()
  }
}

/** Largeur rendue (px) de l'élément tant que `actif` ; `null` : inconnue (élément caché — étape d'un chapitre non
 * affichée —, ou mesure inactive). Mesurée avant l'affichage (`useLayoutEffect`) puis à chaque redimensionnement. */
export function useLargeurRendue(ref: RefObject<Element | null>, actif: boolean): number | null {
  const [largeur, setLargeur] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!actif || !el) {
      setLargeur(null)
      return
    }
    const lire = () => {
      const l = Math.round(el.getBoundingClientRect().width)
      return l > 0 ? l : null
    }
    setLargeur(lire())
    if (typeof ResizeObserver === 'undefined') return
    // Étape qui devient visible (une page de chapitre garde toutes ses étapes, une seule affichée) : la largeur passe de 0 à
    // sa vraie valeur ; rendu SYNCHRONE dans le rappel (avant l'affichage de l'image) pour ne jamais montrer, le temps d'une
    // image, le graphe large réduit à quelques pixels de texte.
    const ro = new ResizeObserver(() => {
      const l = lire()
      flushSync(() => setLargeur(l))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, actif])
  return actif ? largeur : null
}
