/**
 * Correspondance des anciens points (`correspondancePoints.ts`) pour une donnée gardée qui ne porte que des SLUGS
 * (« niveau/chapitre » + id de point) : le chapitre est retrouvé dans `chaptersIndex.ts`. Chapitre inconnu ou id sans
 * correspondance : la valeur est rendue telle quelle (rien n'est perdu ; l'appelant décide de l'ignorer).
 */
import { findChapter } from '../content/chaptersIndex'
import { blocActuel, pointActuel, traduireCleDiapo, traduireIdsPoints, traduireIdsPrincipaux, type PlaceBloc } from './correspondancePoints'

const chapitre = (niveau: string, slug: string) => findChapter(niveau, slug)

/** Id actuel d'un point (lui-même si rien ne correspond). */
export function pointActuelDe(niveau: string, slug: string, id: string): string {
  const c = chapitre(niveau, slug)
  return (c && pointActuel(c, id)) ?? id
}

/** Liste d'ids : chaque ancien point remplacé par TOUS ses héritiers (un point vu, compris) ; inconnus gardés. */
export function pointsActuelsDe(niveau: string, slug: string, ids: readonly string[]): string[] {
  const c = chapitre(niveau, slug)
  return c ? traduireIdsPoints(c, ids, true) : [...ids]
}

/** Liste d'ids : chaque ancien point remplacé par son héritier PRINCIPAL (ordre, choix d'un point) ; inconnus gardés. */
export function pointsPrincipauxDe(niveau: string, slug: string, ids: readonly string[]): string[] {
  const c = chapitre(niveau, slug)
  return c ? traduireIdsPrincipaux(c, ids, true) : [...ids]
}

/** Place actuelle d'un bloc (point, rang) ; `null` si le chapitre ou le bloc est inconnu. */
export function blocActuelDe(niveau: string, slug: string, id: string, rang: number): PlaceBloc | null {
  const c = chapitre(niveau, slug)
  return c ? blocActuel(c, id, rang) : null
}

/** Clé de diapo de projection traduite. */
export function cleDiapoActuelleDe(niveau: string, slug: string, cle: string): string {
  const c = chapitre(niveau, slug)
  return c ? traduireCleDiapo(c, cle) : cle
}
