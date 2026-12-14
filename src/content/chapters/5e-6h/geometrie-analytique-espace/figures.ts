import type { V3 } from '../geometrie-vectorielle/figures'
import { R3 } from '../geometrie-vectorielle/figures'

/**
 * Figures 3D du chapitre « Géométrie analytique de l'espace » (5e 6h). Le moteur est celui de « Orthogonalité dans
 * l'espace » (perspective cavalière à 30°, fuyantes réduites de moitié, cadrage automatique dans un `planeSketch`,
 * arêtes cachées calculées), avec le repère de « Géométrie vectorielle » (axe Ox vers l'observateur, Oy vers la droite,
 * Oz vers le haut ; `R3(x, y, z)` passe des coordonnées du repère à celles de la scène). Ce fichier n'ajoute que le
 * découpage d'un plan d'équation ax + by + cz = d par une boîte du repère (traces, trois plans, plan dans un cube).
 */
export * from '../geometrie-vectorielle/figures'

/**
 * Polygone (en coordonnées de la SCÈNE) du plan ax + by + cz = d découpé par la boîte [lo ; hi] du repère, sommets
 * dans l'ordre du contour. Vide si le plan ne coupe pas la boîte.
 */
export function planDansBoite(n: V3, d: number, lo: V3, hi: V3): V3[] {
  const coins: V3[] = []
  for (let i = 0; i < 8; i++) coins.push([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]])
  const aretes: [number, number][] = [
    [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7],
  ]
  const f = (X: V3) => n[0] * X[0] + n[1] * X[1] + n[2] * X[2] - d
  const pts: V3[] = []
  for (const [i, j] of aretes) {
    const X = coins[i]
    const Y = coins[j]
    const fx = f(X)
    const fy = f(Y)
    if (Math.abs(fx - fy) < 1e-12) {
      if (Math.abs(fx) < 1e-12) pts.push(X, Y)
      continue
    }
    if ((fx <= 0 && fy >= 0) || (fx >= 0 && fy <= 0)) {
      const t = fx / (fx - fy)
      pts.push([X[0] + t * (Y[0] - X[0]), X[1] + t * (Y[1] - X[1]), X[2] + t * (Y[2] - X[2])])
    }
  }
  const uniques: V3[] = []
  for (const p of pts) if (!uniques.some((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) + Math.abs(q[2] - p[2]) < 1e-7)) uniques.push(p)
  if (uniques.length < 3) return []
  // tri autour du centre, dans le plan (base u, v orthogonale à n)
  const c: V3 = [0, 1, 2].map((k) => uniques.reduce((s, p) => s + p[k], 0) / uniques.length) as V3
  const a: V3 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]
  const u: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]
  const v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]
  const ang = (p: V3) => {
    const w: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]
    return Math.atan2(w[0] * v[0] + w[1] * v[1] + w[2] * v[2], w[0] * u[0] + w[1] * u[1] + w[2] * u[2])
  }
  return uniques.sort((p, q) => ang(p) - ang(q)).map((p) => R3(p[0], p[1], p[2]))
}

/** Point du repère → scène, avec des coordonnées données en tableau. */
export const R3v = (p: V3): V3 => R3(p[0], p[1], p[2])
