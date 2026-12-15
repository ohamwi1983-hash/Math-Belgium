/**
 * Réglages du panneau « Imprimer le chapitre » (professeur connecté seulement, route `/{niveau}/{slug}/imprimer`).
 * Module PUR (aucune dépendance au DOM ni à React) : types, valeurs par défaut, lecture tolérante et mémoire du
 * navigateur (try/catch : rendu correct sans stockage).
 *
 * Règle d'or (décision du professeur) : avec les réglages PAR DÉFAUT, le document est IDENTIQUE à l'impression
 * actuelle du menu « Imprimer » (même contenu, même mise en page, même nombre de pages) :
 * chapitre entier, exemples avec solution, méthodes / pièges / « pour comprendre » / figures imprimés,
 * « Le sais-tu ? » et « À quoi ça sert ? » NON imprimés (décision antérieure : `no-export`), pas de chapitre à
 * compléter, version normale, taille normale, couleur, page de garde / ligne « Nom » / cartouche décochées, et
 * « chaque point sur une nouvelle page » décoché en version normale, coché en version aménagée (comme aujourd'hui).
 */

import { pointsActuelsDe } from '../correspondancePointsSite'

export type QuoiImprimer = 'entier' | 'points' | 'essentiel' | 'formulaire' | 'lexique'
export type Taille = 'petite' | 'normale' | 'grande'

export interface ReglagesImpression {
  /** Version des réglages gardés (lecture tolérante d'une ancienne forme). */
  v: 1
  quoi: QuoiImprimer
  /** « Des points choisis » : ids des sections cochées (ordre du chapitre au rendu). */
  points: string[]
  /** « En plus » des points choisis. */
  plusIntro: boolean
  plusSynthese: boolean
  plusFormulaire: boolean
  plusLexique: boolean
  /** « Dans chaque point ». */
  exemples: 'avec' | 'sans'
  methodes: boolean
  attention: boolean
  intuition: boolean
  historique: boolean
  application: boolean
  figures: boolean
  /** « Chapitre à compléter » (cours lacunaire) : décoché par défaut ; vides choisis automatiquement. */
  lacunaire: boolean
  trouMots: boolean
  trouFormules: boolean
  trouSolutions: boolean
  place: 'normale' | 'grande'
  /** « Mise en page ». */
  amenage: boolean
  taille: Taille
  noirEtBlanc: boolean
  /** « Chaque point sur une nouvelle page » : `null` = la règle de la version (non en normale, oui en aménagée). */
  sautPoints: boolean | null
  pageDeGarde: boolean
  ligneNom: boolean
  cartouche: boolean
}

export const REGLAGES_DEFAUT: ReglagesImpression = {
  v: 1,
  quoi: 'entier',
  points: [],
  plusIntro: false,
  plusSynthese: false,
  plusFormulaire: false,
  plusLexique: false,
  exemples: 'avec',
  methodes: true,
  attention: true,
  intuition: true,
  historique: false,
  application: false,
  figures: true,
  lacunaire: false,
  trouMots: true,
  trouFormules: true,
  trouSolutions: true,
  place: 'normale',
  amenage: false,
  taille: 'normale',
  noirEtBlanc: false,
  sautPoints: null,
  pageDeGarde: false,
  ligneNom: false,
  cartouche: false,
}

/** « Chaque point sur une nouvelle page » effectif : la règle de la version tant que le professeur n'a pas choisi. */
export function sautPointsEffectif(r: ReglagesImpression): boolean {
  return r.sautPoints ?? r.amenage
}

/** Le chapitre à compléter n'a de sens que sur le texte du cours (chapitre entier ou points choisis). */
export function lacunaireApplicable(r: ReglagesImpression): boolean {
  return r.quoi === 'entier' || r.quoi === 'points'
}

/** Au moins un vide demandé (sinon le document est le cours ordinaire). */
export function lacunaireActif(r: ReglagesImpression): boolean {
  return r.lacunaire && lacunaireApplicable(r) && (r.trouMots || r.trouFormules || r.trouSolutions)
}

/** Les options « Dans chaque point » valent pour le texte du cours (pas pour l'essentiel, le formulaire, le lexique). */
export function optionsPointApplicables(r: ReglagesImpression): boolean {
  return r.quoi === 'entier' || r.quoi === 'points'
}

/** Réglages strictement par défaut : le document est celui du menu « Imprimer » (ou « version aménagée »). */
export function estImpressionOrdinaire(r: ReglagesImpression): boolean {
  const d = REGLAGES_DEFAUT
  return (
    r.quoi === 'entier' &&
    r.exemples === d.exemples &&
    r.methodes && r.attention && r.intuition && r.figures &&
    !r.historique && !r.application &&
    !lacunaireActif(r) &&
    r.taille === 'normale' &&
    !r.noirEtBlanc &&
    sautPointsEffectif(r) === r.amenage &&
    !r.pageDeGarde && !r.ligneNom && !r.cartouche
  )
}

const bool = (x: unknown, defaut: boolean) => (typeof x === 'boolean' ? x : defaut)
const parmi = <T extends string>(x: unknown, valeurs: readonly T[], defaut: T): T => (typeof x === 'string' && (valeurs as readonly string[]).includes(x) ? (x as T) : defaut)

/** Lecture tolérante (stockage du navigateur) : toute valeur inconnue reprend son défaut. */
export function lireReglages(brut: unknown, idsSections: string[]): ReglagesImpression {
  const o = brut && typeof brut === 'object' ? (brut as Record<string, unknown>) : {}
  const d = REGLAGES_DEFAUT
  const ids = new Set(idsSections)
  const points = Array.isArray(o.points) ? o.points.filter((p): p is string => typeof p === 'string' && ids.has(p)) : []
  return {
    v: 1,
    quoi: parmi(o.quoi, ['entier', 'points', 'essentiel', 'formulaire', 'lexique'] as const, d.quoi),
    points: [...new Set(points)],
    plusIntro: bool(o.plusIntro, d.plusIntro),
    plusSynthese: bool(o.plusSynthese, d.plusSynthese),
    plusFormulaire: bool(o.plusFormulaire, d.plusFormulaire),
    plusLexique: bool(o.plusLexique, d.plusLexique),
    exemples: parmi(o.exemples, ['avec', 'sans'] as const, d.exemples),
    methodes: bool(o.methodes, d.methodes),
    attention: bool(o.attention, d.attention),
    intuition: bool(o.intuition, d.intuition),
    historique: bool(o.historique, d.historique),
    application: bool(o.application, d.application),
    figures: bool(o.figures, d.figures),
    lacunaire: bool(o.lacunaire, d.lacunaire),
    trouMots: bool(o.trouMots, d.trouMots),
    trouFormules: bool(o.trouFormules, d.trouFormules),
    trouSolutions: bool(o.trouSolutions, d.trouSolutions),
    place: parmi(o.place, ['normale', 'grande'] as const, d.place),
    amenage: bool(o.amenage, d.amenage),
    taille: parmi(o.taille, ['petite', 'normale', 'grande'] as const, d.taille),
    noirEtBlanc: bool(o.noirEtBlanc, d.noirEtBlanc),
    sautPoints: typeof o.sautPoints === 'boolean' ? o.sautPoints : null,
    pageDeGarde: bool(o.pageDeGarde, d.pageDeGarde),
    ligneNom: bool(o.ligneNom, d.ligneNom),
    cartouche: bool(o.cartouche, d.cartouche),
  }
}

const cle = (niveau: string, slug: string) => `impression:${niveau}/${slug}`

/** Derniers réglages de ce chapitre sur cet appareil (défauts si rien, stockage bloqué ou valeur abîmée). */
export function reglagesGardes(niveau: string, slug: string, idsSections: string[]): ReglagesImpression {
  try {
    const brut = localStorage.getItem(cle(niveau, slug))
    if (brut) {
      const o = JSON.parse(brut) as { points?: unknown } | null
      // Points cochés d'un chapitre redécoupé depuis : relus sous leurs ids actuels.
      if (o && Array.isArray(o.points)) o.points = pointsActuelsDe(niveau, slug, o.points.filter((p): p is string => typeof p === 'string'))
      return lireReglages(o, idsSections)
    }
  } catch {
    // Stockage indisponible (navigation privée, données bloquées) : défauts.
  }
  return { ...REGLAGES_DEFAUT }
}

export function garderReglages(niveau: string, slug: string, r: ReglagesImpression): void {
  try {
    localStorage.setItem(cle(niveau, slug), JSON.stringify(r))
  } catch {
    // Rien à faire : le panneau marche sans mémoire.
  }
}

/** « Points 12, 13 et 14 » / « Point 3 » (jamais « étape »). */
export function textePoints(numeros: number[]): string {
  if (numeros.length === 0) return 'Aucun point'
  if (numeros.length === 1) return `Point ${numeros[0]}`
  return `Points ${numeros.slice(0, -1).join(', ')} et ${numeros[numeros.length - 1]}`
}

/** Pages estimées d'un morceau (hauteur rapportée à la hauteur utile d'une page A4) : « ≈ 2 p. », « < 1 p. ». */
export function textePagesEstimees(pages: number | undefined): string {
  if (pages === undefined) return ''
  if (pages < 0.75) return '< 1 p.'
  return `${Math.max(1, Math.round(pages))} p.`
}

/** Feuilles en recto verso. */
export const feuillesRectoVerso = (pages: number) => Math.ceil(pages / 2)
