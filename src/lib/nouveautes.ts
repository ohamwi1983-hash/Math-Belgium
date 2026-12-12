import { GUIDE_ELEVE, GUIDE_PROFESSEUR, ficheProfesseur } from './liensGuide'

/**
 * Carte « Nouveautés » du tableau de bord (12/12/2026, maquette 07) : liste VERSIONNÉE dans le code. Une seule
 * version affichée (`NOUVEAUTES`), tant que le professeur ne l'a pas masquée — mémorisé dans le navigateur par
 * son identifiant (`espace:nouveautes-masquees`), donc une nouvelle version réapparaît d'elle-même. Au plus TROIS
 * lignes, chacune avec un lien vers une fiche du guide (`liensGuide.ts`). Logique PURE (sauf les deux accès au
 * stockage, protégés).
 *
 * Ajouter une version : remplacer `NOUVEAUTES` par un objet d'`id` nouveau (date du jour suffit), au plus trois
 * lignes au vouvoiement, une icône parmi `IconeNouveaute`.
 */

export type IconeNouveaute = 'traceur' | 'aire' | 'eleve' | 'guide'

export interface LigneNouveaute {
  icone: IconeNouveaute
  titre: string
  texte: string
  lien: { to: string; libelle: string }
}

export interface VersionNouveautes {
  /** Identifiant de la version (mémorisé quand le professeur masque la carte). */
  id: string
  /** Date de mise en ligne, `AAAA-MM-JJ`. */
  date: string
  lignes: LigneNouveaute[]
  /** Bouton principal de la carte. */
  bouton: { to: string; libelle: string }
}

export const LIGNES_MAX = 3

export const NOUVEAUTES: VersionNouveautes = {
  id: '2026-12-12',
  date: '2026-12-12',
  lignes: [
    {
      icone: 'traceur',
      titre: 'Le traceur se réduit comme une fenêtre',
      texte: '« — » range son panneau dans la barre du bas ; ses curseurs restent sous la main.',
      lien: { to: ficheProfesseur('traceur'), libelle: 'Utiliser le traceur' },
    },
    {
      icone: 'aire',
      titre: 'Aire exacte et cadres déplaçables',
      texte: 'La valeur exacte, « Montrer le calcul » au besoin ; les cadres de valeurs se glissent.',
      lien: { to: ficheProfesseur('aire-integrale-volume'), libelle: 'Aire, intégrale, volume' },
    },
    {
      icone: 'eleve',
      titre: 'Parcours de vos élèves plus clair',
      texte: '« Continuer » mène au premier point pas compris ; « Préparer mon interro » ouvre le plan de l’interro annoncée.',
      lien: { to: GUIDE_ELEVE, libelle: 'Le guide côté élève' },
    },
  ],
  bouton: { to: GUIDE_PROFESSEUR, libelle: 'Découvrir le nouveau guide' },
}

/** Clé `localStorage` : identifiant de la dernière version masquée. */
export const CLE_NOUVEAUTES = 'espace:nouveautes-masquees'

/** La version est-elle à afficher, d'après l'identifiant masqué (`null` : jamais masquée) ? */
export function nouveautesAAfficher(version: VersionNouveautes, masquee: string | null): boolean {
  return version.lignes.length > 0 && masquee !== version.id
}

export function lireNouveautesMasquees(): string | null {
  try {
    return window.localStorage.getItem(CLE_NOUVEAUTES)
  } catch {
    return null
  }
}

export function masquerNouveautes(version: VersionNouveautes): void {
  try {
    window.localStorage.setItem(CLE_NOUVEAUTES, version.id)
  } catch {
    /* sans stockage : masquée pour cette visite seulement */
  }
}
