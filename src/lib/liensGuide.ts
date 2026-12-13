/**
 * Adresses du guide (chantier « Guide et aides », 12/12/2026) — CONTRAT entre les chantiers : les pages du guide
 * (`/guide`, catalogues, fiches) sont créées par le chantier du guide ; les aides « ? », la visite du professeur et
 * la carte « Nouveautés » y renvoient par ces adresses, jamais écrites à la main ailleurs. Logique PURE.
 */

export const GUIDE = '/guide'
export const GUIDE_ELEVE = '/guide/eleve'
export const GUIDE_PROFESSEUR = '/guide/professeur'

/** Fiches professeur `/guide/professeur/<slug>`. */
export const FICHES_PROFESSEUR = [
  'tableau-de-bord',
  'preparer-projeter',
  'deux-ecrans',
  'instruments',
  'gabarits',
  'traceur',
  'aire-integrale-volume',
  'suites-lieux',
  'statistique',
  'traceur-3d',
  'feuille-exercices',
  'remediation',
  'evaluation-series',
  'examen',
  'imprimer-chapitre',
  'noter-seance',
  'annoncer',
  'horaire',
  'nouvelle-annee',
  'page-classe',
  'partager',
  'ordre-chapitres',
  'en-tete-copies',
] as const
export type FicheProfesseur = (typeof FICHES_PROFESSEUR)[number]

/** Fiches élève `/guide/eleve/<slug>`. */
export const FICHES_ELEVE = ['suivre-chapitre', 'teste-toi', 'faire-exercice', 'je-bloque', 'preparer-interro', 'ma-progression', 'rejoindre-classe', 'lire-facilement', 'ecouter'] as const
export type FicheEleve = (typeof FICHES_ELEVE)[number]

export const ficheProfesseur = (slug: FicheProfesseur): string => `${GUIDE_PROFESSEUR}/${slug}`
export const ficheEleve = (slug: FicheEleve): string => `${GUIDE_ELEVE}/${slug}`
/** Domaine déplié du catalogue professeur (au moins `traceur-2d`). */
export const domaineProfesseur = (domaine: string): string => `${GUIDE_PROFESSEUR}/domaine/${domaine}`

/** Paramètre qui relance la visite guidée du tableau de bord (`/espace?visite=espace`), utilisé par le guide. */
export const PARAM_VISITE = 'visite'
export const VISITE_ESPACE = 'espace'
export const LIEN_VISITE_ESPACE = `/espace?${PARAM_VISITE}=${VISITE_ESPACE}`

/** Adresse du guide admise comme cible d'un lien « En savoir plus » (catalogue ou fiche du contrat). */
export function estAdresseGuide(lien: string): boolean {
  if (lien === GUIDE || lien === GUIDE_ELEVE || lien === GUIDE_PROFESSEUR) return true
  const p = /^\/guide\/professeur\/([a-z0-9-]+)$/.exec(lien)
  if (p) return (FICHES_PROFESSEUR as readonly string[]).includes(p[1])
  const e = /^\/guide\/eleve\/([a-z0-9-]+)$/.exec(lien)
  if (e) return (FICHES_ELEVE as readonly string[]).includes(e[1])
  return /^\/guide\/professeur\/domaine\/[a-z0-9-]+$/.test(lien)
}
