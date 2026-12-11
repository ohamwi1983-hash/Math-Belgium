/**
 * Cadres DÉPLAÇABLES du traceur 2D (demande du professeur, 11/12/2026) : les boîtes encadrées qui affichent une information
 * calculée (aire, paramètres, tangente, résolution, verdicts, statistiques…) se font glisser. Leur position est une DONNÉE DE LA
 * PAGE, rangée dans un élément `cadres` de la page (même principe que les noms des axes) :
 * - un déplacement est une étape d'« Annuler » (`noterModif` / `ajouter` du magasin), l'écran de la classe le reçoit comme tout
 *   élément, la conservation et l'export le lisent ;
 * - coordonnées de la page 1 280 × 720 (coin haut gauche de la boîte), jamais des pixels de l'écran ;
 * - absent (toutes les séances d'avant) = place automatique, à l'identique.
 * Clé d'une boîte : `<calque>:<clé de la boîte>` (`tr` = étiquettes du traceur enrichi et des lots 1 à 3, `eq` = équations / coniques,
 * `li` = lieux / suites / tableau de valeurs) ; la clé de la boîte est sa clé React (élément + rôle), stable d'un rendu à l'autre.
 */
import type { ElementAnnotation } from './annotations'

export interface CadresPage {
  genre: 'cadres'
  id: string
  /** Coin haut gauche choisi à la main, par clé de boîte (coordonnées de la page 1 280 × 720). */
  positions: Record<string, [number, number]>
}

export type CalqueCadres = 'tr' | 'eq' | 'li'

/** Bornes de la page pour une boîte : 4 px des bords, 20 px au-dessus du bas (mêmes bornes que la place automatique). */
export const BORDS_CADRE = { gauche: 4, haut: 4, droite: 1276, bas: 700 } as const
/** Glisser au-delà de ce seuil (px RÉELS de l'écran) : avant, un simple toucher ne fait rien. */
export const SEUIL_GLISSER = 5
/** Deux touchers à moins de 400 ms et 24 px réels l'un de l'autre : « double toucher » (place automatique). */
export const DOUBLE_TOUCHER = { ms: 400, px: 24 } as const
/** Pas des flèches du clavier (Maj : 1). */
export const PAS_CLAVIER = 10

const LIMITE_CLES = 200
const LONGUEUR_CLE = 80

export const cleCadre = (calque: CalqueCadres, cle: string) => `${calque}:${cle}`

const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/** Coin d'une boîte de largeur `l` et de hauteur `h` gardé entier dans la page. */
export function bornerCadre([x, y]: [number, number], l: number, h: number): [number, number] {
  return [borne(x, BORDS_CADRE.gauche, Math.max(BORDS_CADRE.gauche, BORDS_CADRE.droite - l)), borne(y, BORDS_CADRE.haut, Math.max(BORDS_CADRE.haut, BORDS_CADRE.bas - h))]
}

const estPosition = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 100000)

/** Le dernier élément `cadres` lisible de la page (lecture tolérante : abîmé = absent). */
export function cadresDe(elements: readonly ElementAnnotation[] | undefined | null): CadresPage | null {
  if (!Array.isArray(elements)) return null
  for (let i = elements.length - 1; i >= 0; i--) {
    const e = elements[i] as unknown as Partial<CadresPage> | null
    if (!e || e.genre !== 'cadres' || typeof e.id !== 'string') continue
    return { genre: 'cadres', id: e.id, positions: positionsLues(e.positions) }
  }
  return null
}

function positionsLues(brut: unknown): Record<string, [number, number]> {
  const res: Record<string, [number, number]> = {}
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return res
  let n = 0
  for (const [k, v] of Object.entries(brut as Record<string, unknown>)) {
    if (n >= LIMITE_CLES) break
    if (typeof k !== 'string' || !k || k.length > LONGUEUR_CLE || !estPosition(v)) continue
    res[k] = [v[0], v[1]]
    n++
  }
  return res
}

/** Positions choisies à la main sur la page ({} = toutes à leur place automatique). */
export function positionsCadres(elements: readonly ElementAnnotation[] | undefined | null): Record<string, [number, number]> {
  return cadresDe(elements)?.positions ?? {}
}

/** Place d'une boîte : celle choisie à la main si la page en garde une, sinon la place automatique ; toujours entière dans la page
 * (une boîte qui s'allonge — « a = 2… » — garde son coin choisi mais reste dans l'écran). */
export function placeCadre(positions: Record<string, [number, number]>, cle: string, auto: [number, number], l: number, h: number): [number, number] {
  return bornerCadre(positions[cle] ?? auto, l, h)
}

/** Au-delà de ce nombre de positions gardées, celles des boîtes absentes de la page sont oubliées à l'écriture suivante. */
export const SEUIL_NETTOYAGE = 100

/**
 * Nouvel élément `cadres` après un déplacement (`coin`) ou un retour à la place automatique (`coin` = null) de la boîte `cle`.
 * Boîte disparue (outil retiré, courbe cachée) : sa position est GARDÉE — l'outil remis par « Annuler » ou la courbe réaffichée la
 * retrouvent. `presentes` (clés des boîtes montrées sur la page) ne sert qu'au-delà de `SEUIL_NETTOYAGE` positions : les absentes
 * sont alors oubliées (jamais à la lecture : une séance se relit à l'identique).
 */
export function avecPosition(existant: CadresPage | null, id: string, cle: string, coin: [number, number] | null, presentes?: ReadonlySet<string>): CadresPage {
  const positions: Record<string, [number, number]> = {}
  const nettoyer = !!presentes && Object.keys(existant?.positions ?? {}).length >= SEUIL_NETTOYAGE
  for (const [k, v] of Object.entries(existant?.positions ?? {})) if (k !== cle && (!nettoyer || presentes!.has(k))) positions[k] = v
  if (coin) positions[cle] = [Math.round(coin[0]), Math.round(coin[1])]
  return { genre: 'cadres', id: existant?.id ?? id, positions }
}

/** Nom accessible d'une boîte : « Cadre : <texte lisible> — déplaçable ». */
export function nomCadre(tex: string): string {
  const t = tex
    .replace(/\\(?:displaystyle|left|right|quad|qquad|small|,|;|!|:)/g, ' ')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\int_\{([^}]*)\}\^\{([^}]*)\}/g, 'intégrale de $1 à $2 de ')
    .replace(/\\(?:d?frac)\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
    .replace(/\\approx/g, '≈')
    .replace(/\\sim/g, '∼')
    .replace(/\\(?:le|leqslant)\b/g, '≤')
    .replace(/\\(?:ge|geqslant)\b/g, '≥')
    .replace(/\\in\b/g, '∈')
    .replace(/\\pi\b/g, 'π')
    .replace(/\\infty/g, '∞')
    .replace(/\\cdot|\\times/g, '×')
    .replace(/\{,\}/g, ',')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return `Cadre : ${t.length > 120 ? `${t.slice(0, 117)}…` : t} — déplaçable`
}
