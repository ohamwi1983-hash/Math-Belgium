import { useSyncExternalStore } from 'react'
import { CLE_DERNIERE_PAGE, lireCodeGarde } from './pageClasse'

/**
 * Interrupteur « Pas à pas ⁄ Énoncé complet » des générateurs (décision du professeur du 17/12/2026, maquette 3) — module
 * LÉGER (dans le paquet de la page d'un générateur : ni adaptateur, ni registre).
 *
 * - « Pas à pas » : les écrans d'aujourd'hui, inchangés (défaut du site).
 * - « Énoncé complet » : l'énoncé entier, la résolution détaillée « comme au tableau » (`EnonceComplet.tsx`).
 *
 * Mode montré d'office : le CHOIX de l'appareil (clé `generateur:mode`, gardé d'un exercice et d'un générateur à l'autre),
 * sinon le mode publié par le professeur avec la page de classe (`mode_exercices` de `lire_page_classe`, migration 0026,
 * gardé dans `classe:derniere` avec le code de la classe), sinon « Pas à pas ». L'élève peut toujours changer ; son choix
 * passe alors avant celui de la classe. Rien ne quitte l'appareil.
 */
export type ModeExercices = 'pas-a-pas' | 'enonce-complet'

export const CLE_MODE_EXERCICES = 'generateur:mode'
const EVENEMENT = 'generateur:mode-modifie'

export function estModeExercices(v: unknown): v is ModeExercices {
  return v === 'pas-a-pas' || v === 'enonce-complet'
}

/* Générateurs qui ont un adaptateur papier (registre `lib/evaluationAdapterRegistry.ts`) : liste posée AU BUILD par
 * `vite.config.ts` (`define`, clés lues dans le source du registre) — le registre lui-même (≈ 2 Mo) n'est chargé qu'au
 * passage en « Énoncé complet ». Absente (outil de test hors Vite) : aucun générateur. */
declare const __GENERATEURS_ENONCE_COMPLET__: string[] | undefined
const AVEC_ENONCE_COMPLET: ReadonlySet<string> = new Set(typeof __GENERATEURS_ENONCE_COMPLET__ !== 'undefined' ? __GENERATEURS_ENONCE_COMPLET__ : [])

/** Le générateur a un « Énoncé complet » (adaptateur papier). Sinon l'interrupteur n'apparaît pas. */
export function aEnonceComplet(generatorId: string): boolean {
  return AVEC_ENONCE_COMPLET.has(generatorId)
}

/** Choix explicite de l'appareil, ou `null`. */
export function modeChoisi(): ModeExercices | null {
  try {
    const v = localStorage.getItem(CLE_MODE_EXERCICES)
    return estModeExercices(v) ? v : null
  } catch {
    return null
  }
}

/** Mode publié par le professeur pour la classe dont le code est gardé sur l'appareil (`null` : aucun). Lu dans la
 * dernière version gardée de la page de classe (relue par `/classe` et la carte « Ma classe » de l'accueil). */
let dernierBrut: string | null = null
let dernierMode: ModeExercices | null = null

export function modeDeLaClasse(): ModeExercices | null {
  try {
    const code = lireCodeGarde()
    if (!code) return null
    const texte = localStorage.getItem(CLE_DERNIERE_PAGE)
    // La page gardée peut peser une centaine de Ko (séances de l'année) : relue seulement si elle a changé.
    if (texte !== dernierBrut) {
      dernierBrut = texte
      const brut = JSON.parse(texte ?? 'null') as { code?: unknown; page?: { mode_exercices?: unknown } } | null
      const m = brut && brut.code === code ? brut.page?.mode_exercices : null
      dernierMode = estModeExercices(m) ? m : null
    }
    return dernierMode
  } catch {
    return null
  }
}

export interface EtatMode {
  mode: ModeExercices
  /** D'où vient le mode montré : choix de l'appareil, réglage de la classe, ou défaut du site. */
  source: 'choix' | 'classe' | 'site'
}

let cache: EtatMode | null = null
let cleCache = ''

/** Sans stockage (navigation privée) : le choix tient le temps de la page. */
let memoire: ModeExercices | null = null

export function modeCourant(): EtatMode {
  const choisi = modeChoisi() ?? memoire
  const classe = choisi ? null : modeDeLaClasse()
  const etat: EtatMode = choisi ? { mode: choisi, source: 'choix' } : classe ? { mode: classe, source: 'classe' } : { mode: 'pas-a-pas', source: 'site' }
  const cle = `${etat.mode}|${etat.source}`
  if (!cache || cle !== cleCache) {
    cache = etat
    cleCache = cle
  }
  return cache
}

/** L'élève (ou le professeur) choisit : gardé sur l'appareil, il passe avant le réglage de la classe. */
export function choisirMode(mode: ModeExercices): void {
  try {
    localStorage.setItem(CLE_MODE_EXERCICES, mode)
  } catch {
    /* navigation privée : le choix vaut pour cette page seulement */
  }
  memoire = mode
  window.dispatchEvent(new Event(EVENEMENT))
}

function abonner(rappel: () => void): () => void {
  const surStockage = (e: StorageEvent) => {
    if (e.key === null || e.key === CLE_MODE_EXERCICES || e.key === CLE_DERNIERE_PAGE) rappel()
  }
  window.addEventListener(EVENEMENT, rappel)
  window.addEventListener('storage', surStockage)
  return () => {
    window.removeEventListener(EVENEMENT, rappel)
    window.removeEventListener('storage', surStockage)
  }
}

const SERVEUR: EtatMode = { mode: 'pas-a-pas', source: 'site' }

/** Mode montré (se met à jour quand l'élève choisit, ici ou dans un autre onglet). */
export function useModeExercices(): EtatMode {
  return useSyncExternalStore(abonner, modeCourant, () => SERVEUR)
}

/** « Revenir au réglage du site » du panneau de lecture n'y touche pas : ce choix n'est pas un réglage de lecture. Oublier
 * le choix (tests, « Quitter cette classe » n'en a pas besoin : le choix de l'élève reste le sien). */
export function oublierModeChoisi(): void {
  memoire = null
  try {
    localStorage.removeItem(CLE_MODE_EXERCICES)
  } catch {
    /* rien */
  }
  window.dispatchEvent(new Event(EVENEMENT))
}
