/**
 * « Mon ordre des points » (décision du professeur du 12/12/2026, `supabase/migrations/0023_ordre_points.sql`) — forme
 * des données et lecture TOLÉRANTE, SANS AUCUNE dépendance : lue par `pageClasse.ts` (page élève, léger) comme par
 * `ordrePoints.ts` (la règle).
 *
 * `carnet_reglages.ordre_points` (et la clé `points` de la page de classe) : par chapitre `"niveau/slug"` →
 * `{ "ordre": [ids de sections, tous, dans l'ordre du professeur], "masques": [ids parmi `ordre`] }`. Même règle que la
 * fonction SQL `ordre_points_valide` : au plus 120 chapitres, clé « niveau/slug », `ordre` de 1 à 40 ids distincts
 * (`^[A-Za-z0-9_-]{1,80}$`, les `section.id` du site), `masques` de 0 à 39 ids distincts tous dans `ordre` (au moins un
 * point reste visible). Tout ce qui ne la respecte pas est IGNORÉ (jamais une erreur) : chapitre par chapitre.
 */

export interface ReglagePoints {
  /** Ids des sections dans l'ordre du professeur (une section absente — ajoutée au site plus tard — vient à la fin). */
  ordre: string[]
  /** Ids des sections masquées pour les élèves (jamais toutes). */
  masques: string[]
}

/** Par chapitre `"niveau/slug"`. */
export type OrdrePoints = Record<string, ReglagePoints>

export const CHAPITRES_POINTS_MAX = 120
export const POINTS_MAX = 40
const MOTIF_CLE = /^[a-z0-9][a-z0-9-]{0,19}\/[a-z0-9][a-z0-9-]{0,79}$/
const MOTIF_ID = /^[A-Za-z0-9_-]{1,80}$/

export function cleChapitrePoints(c: { levelSlug: string; slug: string }): string {
  return `${c.levelSlug}/${c.slug}`
}

function listeIds(v: unknown, min: number, max: number): string[] | null {
  if (!Array.isArray(v) || v.length < min || v.length > max) return null
  const ids = v.filter((x): x is string => typeof x === 'string' && MOTIF_ID.test(x))
  if (ids.length !== v.length || new Set(ids).size !== ids.length) return null
  return ids
}

/** Un réglage de chapitre lisible, ou `null`. */
export function lireReglagePoints(v: unknown): ReglagePoints | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  if (Object.keys(o).some((k) => k !== 'ordre' && k !== 'masques')) return null
  const ordre = listeIds(o.ordre, 1, POINTS_MAX)
  if (!ordre) return null
  const masques = o.masques === undefined ? [] : listeIds(o.masques, 0, POINTS_MAX - 1)
  if (!masques || masques.length >= ordre.length || masques.some((m) => !ordre.includes(m))) return null
  return { ordre, masques }
}

/** Lecture TOLÉRANTE de tout le réglage (colonne ou clé publiée) : un chapitre illisible est ignoré, le reste gardé. */
export function lireOrdrePoints(brut: unknown): OrdrePoints {
  const res: OrdrePoints = {}
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return res
  let n = 0
  for (const [cle, v] of Object.entries(brut as Record<string, unknown>)) {
    if (n >= CHAPITRES_POINTS_MAX) break
    if (!MOTIF_CLE.test(cle)) continue
    const r = lireReglagePoints(v)
    if (!r) continue
    res[cle] = r
    n++
  }
  return res
}
