/** Vue d'une page « Espace (3D) » (planche 4 de « projection 2 ») : module LÉGER, lu par la conservation (`annotations.ts`)
 * sans charger la géométrie du traceur 3D (`espace.ts`). */
export type ModeVue = 'libre' | 'cavaliere' | 'face' | 'dessus' | 'cote' | 'quatre'
/** Vue d'une page « Espace » : angles de la vue libre (degrés), zoom. */
export interface VueEspace {
  mode: ModeVue
  theta: number
  phi: number
  zoom: number
}
/** Vue de départ : perspective cavalière, comme au cours et sur papier (décision du professeur). */
export const VUE_DEPART: VueEspace = { mode: 'cavaliere', theta: 30, phi: 20, zoom: 1 }
export const vueEspaceDe = (v: VueEspace | undefined | null): VueEspace => v ?? VUE_DEPART
export const ZOOM_MIN = 0.3
export const ZOOM_MAX = 5

/** Lecture tolérante de la vue gardée (conservation). */
export function validerVueEspace(v: unknown): VueEspace | undefined {
  if (!v || typeof v !== 'object') return undefined
  const o = v as Partial<VueEspace>
  const modes: ModeVue[] = ['libre', 'cavaliere', 'face', 'dessus', 'cote', 'quatre']
  const fini = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
  if (!modes.includes(o.mode as ModeVue)) return undefined
  return { mode: o.mode as ModeVue, theta: fini(o.theta) ? o.theta : VUE_DEPART.theta, phi: fini(o.phi) ? Math.max(-89, Math.min(90, o.phi)) : VUE_DEPART.phi, zoom: fini(o.zoom) ? Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, o.zoom)) : 1 }
}
