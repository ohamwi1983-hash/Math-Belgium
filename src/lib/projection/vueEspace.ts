/** Vue d'une page « Espace (3D) » (planche 4 de « projection 2 ») : module LÉGER, lu par la conservation (`annotations.ts`)
 * sans charger la géométrie du traceur 3D (`espace.ts`). */
export type ModeVue = 'libre' | 'cavaliere' | 'face' | 'dessus' | 'cote' | 'quatre'
/** Vue d'une page « Espace » : angles de la vue libre (degrés), zoom. */
export interface VueEspace {
  mode: ModeVue
  theta: number
  phi: number
  zoom: number
  /** Tour automatique (lot 3 des traceurs 3D, 11/12/2026) — FACULTATIF : la vue libre tourne lentement autour de l'axe vertical.
   * Une DONNÉE (début + vitesse), jamais une minuterie : θ(t) = theta + vitesse·(t − debut) / 1000 — les deux écrans montrent le
   * même angle au même instant. Absent = vue fixe (vue d'avant relue à l'identique). */
  tour?: { debut: number; vitesse: number }
}
/** Vue de départ : perspective cavalière, comme au cours et sur papier (décision du professeur). */
export const VUE_DEPART: VueEspace = { mode: 'cavaliere', theta: 30, phi: 20, zoom: 1 }
export const vueEspaceDe = (v: VueEspace | undefined | null): VueEspace => v ?? VUE_DEPART
export const ZOOM_MIN = 0.3
export const ZOOM_MAX = 5

/** Vitesse du tour automatique (degrés par seconde) : un tour en 40 s. */
export const VITESSE_TOUR = 9
/** Vue au temps `maintenant` : en tour automatique (vue libre), θ avance ; sinon la vue telle quelle (même objet). */
export function vueAuTemps(v: VueEspace, maintenant = Date.now()): VueEspace {
  if (!v.tour || v.mode !== 'libre') return v
  const theta = v.theta + (v.tour.vitesse * (maintenant - v.tour.debut)) / 1000
  return { mode: v.mode, theta: ((theta % 360) + 540) % 360 - 180, phi: v.phi, zoom: v.zoom }
}
/** Vue figée à l'angle atteint (un toucher, un glisser, un autre mode arrêtent le tour). */
export function arreterTour(v: VueEspace, maintenant = Date.now()): VueEspace {
  if (!v.tour) return v
  const w = vueAuTemps(v, maintenant)
  return { mode: w.mode, theta: w.theta, phi: w.phi, zoom: w.zoom }
}

/** Lecture tolérante de la vue gardée (conservation). */
export function validerVueEspace(v: unknown): VueEspace | undefined {
  if (!v || typeof v !== 'object') return undefined
  const o = v as Partial<VueEspace>
  const modes: ModeVue[] = ['libre', 'cavaliere', 'face', 'dessus', 'cote', 'quatre']
  const fini = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
  if (!modes.includes(o.mode as ModeVue)) return undefined
  const t = o.tour
  const tour = t && typeof t === 'object' && fini(t.debut) && fini(t.vitesse) && Math.abs(t.vitesse) <= 90 ? { debut: t.debut, vitesse: t.vitesse } : undefined
  return { mode: o.mode as ModeVue, theta: fini(o.theta) ? o.theta : VUE_DEPART.theta, phi: fini(o.phi) ? Math.max(-89, Math.min(90, o.phi)) : VUE_DEPART.phi, zoom: fini(o.zoom) ? Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, o.zoom)) : 1, ...(tour ? { tour } : {}) }
}
