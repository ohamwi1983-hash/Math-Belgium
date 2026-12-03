/**
 * Volumes de révolution du traceur (03/12/2026) : module LÉGER (types, vue, animation), lu par la conservation
 * (`annotations.ts`) sans charger les calculs (`volumes.ts`).
 * - La ROTATION est une donnée de l'aire (`Aire.rotation`, champ FACULTATIF : une ancienne aire se relit à l'identique) :
 *   axe des x, droite y = k ou axe des y ; poser / retirer / changer d'axe s'annule (Ctrl+Z), passe à l'autre écran, se garde.
 * - La VUE du solide est un réglage de la page (`PageBlanche.revolution`, comme la vue de la page « Espace (3D) ») : quelle
 *   aire on regarde, ouverte ou non (retour au repère 2D), orientation θ / φ, zoom, angle balayé, animation, tranche.
 *   Partagée avec l'autre écran ; l'animation est une donnée (`debut`) : chaque fenêtre calcule le même angle au même instant.
 */

export type AxeRotation = 'x' | 'k' | 'y'

/** Rotation d'une aire : autour de l'axe des x, de la droite y = k, ou de l'axe des y. */
export interface Rotation {
  axe: AxeRotation
  /** Droite y = k : la valeur de k (absente ailleurs). */
  k?: number
  /** « Écrire l'intégrale » (au tableau, dans la boîte du volume). */
  integrale?: boolean
}

export interface VueRevolution {
  /** Id de l'aire dont on regarde le solide. */
  aire: string
  /** Vue 3D affichée à la place du repère 2D (faux : retour au repère, la vue est gardée). */
  ouverte: boolean
  /** Orientation (degrés) : θ autour de l'axe vertical, φ hauteur du regard ; zoom. */
  theta: number
  phi: number
  zoom: number
  /** Angle balayé (degrés, 0 à 360) à l'arrêt, ou au départ de l'animation. */
  angle: number
  /** Animation en cours depuis cet instant (ms) : l'angle avance de 360° en `DUREE_TOUR`, puis s'arrête au solide complet. */
  debut?: number
  /** Tranche montrée à cette abscisse (absente : pas de tranche). */
  tranche?: number
}

/** Durée d'un tour complet de l'animation (ms). */
export const DUREE_TOUR = 6000
export const VUE_REVOLUTION_DEPART = { theta: -32, phi: 18, zoom: 1 }
export const ZOOM_REVOLUTION = { min: 0.4, max: 4 }

/** Angle balayé à l'instant donné (0 à 360). */
export function angleRevolution(v: Pick<VueRevolution, 'angle' | 'debut'>, maintenant = Date.now()): number {
  const a = Math.max(0, Math.min(360, v.angle))
  if (typeof v.debut !== 'number') return a
  return Math.max(0, Math.min(360, a + ((maintenant - v.debut) / DUREE_TOUR) * 360))
}

/** L'animation tourne-t-elle encore (angle pas encore à 360°) ? */
export const enRotation = (v: Pick<VueRevolution, 'angle' | 'debut'> | undefined, maintenant = Date.now()) => !!v && typeof v.debut === 'number' && angleRevolution(v, maintenant) < 360

/** Lecture tolérante de la vue gardée (conservation) ; animation arrêtée au rechargement (angle atteint gardé). */
export function validerVueRevolution(v: unknown, maintenant = Date.now()): VueRevolution | undefined {
  if (!v || typeof v !== 'object') return undefined
  const o = v as Partial<VueRevolution>
  const fini = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
  if (typeof o.aire !== 'string' || !o.aire) return undefined
  const angle = angleRevolution({ angle: fini(o.angle) ? o.angle : 360, debut: fini(o.debut) ? o.debut : undefined }, maintenant)
  return {
    aire: o.aire,
    ouverte: !!o.ouverte,
    theta: fini(o.theta) ? o.theta : VUE_REVOLUTION_DEPART.theta,
    phi: fini(o.phi) ? Math.max(-89, Math.min(89, o.phi)) : VUE_REVOLUTION_DEPART.phi,
    zoom: fini(o.zoom) ? Math.max(ZOOM_REVOLUTION.min, Math.min(ZOOM_REVOLUTION.max, o.zoom)) : 1,
    angle,
    ...(fini(o.tranche) ? { tranche: o.tranche } : {}),
  }
}

/** Rotation lue d'une aire (champ facultatif, lecture tolérante). */
export function rotationDe(a: { rotation?: unknown }): Rotation | null {
  const r = a.rotation as Partial<Rotation> | undefined
  if (!r || typeof r !== 'object') return null
  if (r.axe === 'x' || r.axe === 'y') return { axe: r.axe, ...(r.integrale ? { integrale: true } : {}) }
  if (r.axe === 'k' && typeof r.k === 'number' && Number.isFinite(r.k)) return { axe: 'k', k: r.k, ...(r.integrale ? { integrale: true } : {}) }
  return null
}

/** Aire dont le solide est montré À LA PLACE du repère 2D (vue ouverte, aire présente avec sa rotation), sinon null : une
 * rotation retirée (Ctrl+Z compris) ou une aire effacée ramènent d'elles-mêmes le repère 2D. */
export function aireRevolution<A extends { genre?: string; id: string; rotation?: unknown }>(page: { fond?: string; revolution?: VueRevolution } | null | undefined, elements: readonly { genre?: string; id: string }[]): A | null {
  const v = page?.revolution
  if (!v?.ouverte || page?.fond !== 'repere') return null
  const a = elements.find((e) => e.genre === 'aire' && e.id === v.aire) as A | undefined
  return a && rotationDe(a) ? a : null
}
