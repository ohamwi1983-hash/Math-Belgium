import type { Etiquette3, Point3, Segment3, V3 } from '../orthogonalite-espace/figures'

/**
 * Figures 3D du chapitre « Géométrie vectorielle du plan et de l'espace » (5e 6h). Le moteur est celui de
 * « Orthogonalité dans l'espace » (`../orthogonalite-espace/figures.ts` : perspective cavalière à 30°, fuyantes
 * réduites de moitié, cadrage automatique dans un `planeSketch`, arêtes cachées calculées) ; ce fichier n'ajoute que
 * le REPÈRE de l'espace, dessiné comme dans le manuel : axe Ox vers l'observateur (oblique, vers le bas à gauche),
 * Oy vers la droite, Oz vers le haut.
 *
 * Coordonnées du repère (x ; y ; z) → coordonnées de la scène du moteur (x vers la droite, y vers le fond, z vers le
 * haut) : (y ; −x ; z).
 */
export * from '../orthogonalite-espace/figures'

/** Point du repère (x ; y ; z) → point de la scène. */
export const R3 = (x: number, y: number, z: number): V3 => [y, -x, z]

/** Les trois axes gradués du repère, de −m à +M sur chaque axe (unités du repère), flèches et noms compris. */
export function axesRepere(o: {
  x: [number, number]
  y: [number, number]
  z: [number, number]
  /** Graduations : un petit trait à chaque entier non nul (défaut : oui). */
  graduations?: boolean
  /** Étiquette « 1 » sur chaque axe (défaut : non). */
  uns?: boolean
}): { segments: Segment3[]; etiquettes: Etiquette3[]; points: Point3[] } {
  const segments: Segment3[] = [
    { de: R3(o.x[0], 0, 0), a: R3(o.x[1], 0, 0), ton: 'ink', fleche: true },
    { de: R3(0, o.y[0], 0), a: R3(0, o.y[1], 0), ton: 'ink', fleche: true },
    { de: R3(0, 0, o.z[0]), a: R3(0, 0, o.z[1]), ton: 'ink', fleche: true },
  ]
  const t = 0.09
  if (o.graduations !== false) {
    for (let k = Math.ceil(o.x[0]); k < o.x[1] - 0.3; k++) if (k !== 0) segments.push({ de: R3(k, -t, 0), a: R3(k, t, 0), ton: 'ink' })
    for (let k = Math.ceil(o.y[0]); k < o.y[1] - 0.3; k++) if (k !== 0) segments.push({ de: R3(0, k, -t), a: R3(0, k, t), ton: 'ink' })
    for (let k = Math.ceil(o.z[0]); k < o.z[1] - 0.3; k++) if (k !== 0) segments.push({ de: R3(0, -t, k), a: R3(0, t, k), ton: 'ink' })
  }
  const etiquettes: Etiquette3[] = [
    { p: R3(o.x[1], 0, 0), texte: 'x', dx: -14, dy: 10 },
    { p: R3(0, o.y[1], 0), texte: 'y', dx: 4, dy: 14 },
    { p: R3(0, 0, o.z[1]), texte: 'z', dx: 8, dy: 6 },
  ]
  if (o.uns) {
    etiquettes.push({ p: R3(1, 0, 0), texte: '1', dx: -14, dy: 2 })
    etiquettes.push({ p: R3(0, 1, 0), texte: '1', dx: -4, dy: 16 })
    etiquettes.push({ p: R3(0, 0, 1), texte: '1', dx: -14, dy: 5 })
  }
  return { segments, etiquettes, points: [{ p: [0, 0, 0], nom: 'O', dx: -16, dy: -4 }] }
}

/**
 * Le parallélépipède construit sur les coordonnées du point P(x ; y ; z) : ses arêtes en pointillés fins (couleur
 * pâle), sauf la ligne brisée O → P′ → P mise en couleur (P′ = projeté de P sur le plan xOy).
 */
export function paveCoordonnees(x: number, y: number, z: number): Segment3[] {
  const S = [R3(0, 0, 0), R3(x, 0, 0), R3(x, y, 0), R3(0, y, 0), R3(0, 0, z), R3(x, 0, z), R3(x, y, z), R3(0, y, z)]
  const ar: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
  return ar
    .filter(([i, j]) => !(i === 0 && (j === 1 || j === 4)) && !(i === 3 && j === 0))
    .map(([i, j]) => ({ de: S[i], a: S[j], ton: 'faint' as const, pointille: true }))
}
