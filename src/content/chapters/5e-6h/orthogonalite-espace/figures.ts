import type { IllustrationSpec } from '../../../types'

/**
 * Petit moteur de figures 3D du chapitre « Orthogonalité dans l'espace » (5e 6h) : on décrit la scène en coordonnées
 * de l'espace (x vers la droite, y vers le fond, z vers le haut), le moteur la projette (perspective cavalière à 30°,
 * fuyantes réduites de moitié, comme en 4e ; ou vue tournée orthogonale) et la cadre AUTOMATIQUEMENT dans un
 * `planeSketch` (pixels calculés, étiquettes comprises dans le cadre : jamais rognées). Aucun composant nouveau :
 * `PlaneSketch` dessine le résultat. Les arêtes cachées d'un polyèdre convexe sont trouvées par le calcul (une arête est
 * cachée quand ses deux faces tournent le dos à l'observateur), jamais à l'œil.
 */

export type V3 = [number, number, number]
type Ton = 'ink' | 'faint' | 'accent' | 'good' | 'bad' | 'attn'
type TonPoint = 'ink' | 'accent' | 'good'
type TonEtiquette = 'ink' | 'accent' | 'good' | 'bad' | 'plan'

export interface Vue {
  /** Projection : coordonnées « écran » (u vers la droite, v vers le haut), en unités de l'espace. */
  p: (X: V3) => [number, number]
  /** Direction du regard (vers le fond de l'écran) : une face de normale sortante n est visible si n · f < 0. */
  f: V3
}

const K = 0.5
// Angle de fuite 30° (et non 45° comme en 4e) : à 45°, la diagonale AG d'un cube passe EXACTEMENT par les sommets D et F
// sur le dessin — trompeur dans un chapitre où l'on parle justement des diagonales (13/12/2026).
const CF = Math.cos(Math.PI / 6)
const SF = Math.sin(Math.PI / 6)

/** Perspective cavalière du chapitre : angle de fuite 30°, coefficient 1⁄2. */
export const CAVALIERE: Vue = {
  p: ([x, y, z]) => [x + K * CF * y, z + K * SF * y],
  f: [-K * CF, 1, -K * SF],
}

/** Vue orthogonale tournée (lacet `yaw` autour de la verticale, tangage `pitch` vers le bas), en degrés. */
export function vueTournee(yaw: number, pitch: number): Vue {
  const t = (yaw * Math.PI) / 180
  const ph = (pitch * Math.PI) / 180
  const r: V3 = [Math.cos(t), Math.sin(t), 0]
  const up: V3 = [-Math.sin(t) * Math.sin(ph), Math.cos(t) * Math.sin(ph), Math.cos(ph)]
  const f: V3 = [-Math.sin(t) * Math.cos(ph), Math.cos(t) * Math.cos(ph), -Math.sin(ph)]
  return { p: (X) => [dot(X, r), dot(X, up)], f }
}

// ---------- vecteurs ----------
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const norme = (a: V3) => Math.sqrt(dot(a, a))
export const unitaire = (a: V3): V3 => mul(1 / norme(a), a)
export const milieu = (a: V3, b: V3): V3 => mul(0.5, add(a, b))
/** Point de [a ; b] au rapport t (0 → a, 1 → b). */
export const entre = (a: V3, b: V3, t: number): V3 => add(a, mul(t, sub(b, a)))

// ---------- description d'une scène ----------
export interface Segment3 {
  de: V3
  a: V3
  ton?: Ton
  pointille?: boolean
  fleche?: boolean
  /** Les morceaux cachés par un plan de la scène (derrière lui pour l'observateur) passent en pointillés. */
  cache?: boolean
}
export interface Plan3 {
  pts: V3[]
  style?: 'plan' | 'planDashed' | 'ground'
}
export interface Point3 {
  p: V3
  nom?: string
  ton?: TonPoint
  /** Décalage de l'étiquette, en pixels (défaut : 9 ; −8). */
  dx?: number
  dy?: number
  /** Point sans pastille (seulement l'étiquette). */
  sansPoint?: boolean
}
export interface Etiquette3 {
  p: V3
  texte: string
  ton?: TonEtiquette
  dx?: number
  dy?: number
}
export interface AngleDroit3 {
  sommet: V3
  /** Deux directions (dans l'espace) des côtés de l'angle droit. */
  u: V3
  v: V3
  /** Côté du petit carré, en unités de l'espace. */
  taille?: number
  ton?: Ton
}
export interface Scene3 {
  vue?: Vue
  /** Largeur du dessin en pixels (la hauteur suit). */
  largeur?: number
  /** Hauteur maximale (la figure est réduite si elle dépasse). */
  hauteurMax?: number
  plans?: Plan3[]
  segments?: Segment3[]
  points?: Point3[]
  etiquettes?: Etiquette3[]
  anglesDroits?: AngleDroit3[]
  caption: string
}

const MARGE = 14
const LARGEUR_CAR = 9.5

/** Encombrement (en pixels relatifs) d'une étiquette posée au point (x, y) avec l'ancre « start ». */
function boiteTexte(x: number, y: number, texte: string): [number, number, number, number] {
  const l = Math.max(1, [...texte].length) * LARGEUR_CAR
  return [x, y - 13, x + l, y + 4]
}

/** Projette et cadre une scène : renvoie un `planeSketch` prêt à poser dans le contenu. */
export function figure3D(scene: Scene3): IllustrationSpec {
  const vue = scene.vue ?? CAVALIERE
  const largeur = scene.largeur ?? 320
  const hauteurMax = scene.hauteurMax ?? 300
  const plans = scene.plans ?? []
  const seg = (scene.segments ?? []).flatMap((s) => (s.cache ? decouperCache(s, plans, vue) : [s]))
  const pts = scene.points ?? []
  const etq = scene.etiquettes ?? []
  const angles = (scene.anglesDroits ?? []).map((a) => {
    const t = a.taille ?? 0.22
    const u = mul(t, unitaire(a.u))
    const v = mul(t, unitaire(a.v))
    return { pts: [add(a.sommet, u), add(add(a.sommet, u), v), add(a.sommet, v)], ton: a.ton ?? ('ink' as Ton) }
  })

  // 1) encombrement géométrique (unités projetées)
  const geo: [number, number][] = []
  plans.forEach((p) => p.pts.forEach((X) => geo.push(vue.p(X))))
  seg.forEach((s) => geo.push(vue.p(s.de), vue.p(s.a)))
  pts.forEach((p) => geo.push(vue.p(p.p)))
  etq.forEach((e) => geo.push(vue.p(e.p)))
  const u0 = Math.min(...geo.map((q) => q[0]))
  const u1 = Math.max(...geo.map((q) => q[0]))
  const v0 = Math.min(...geo.map((q) => q[1]))
  const v1 = Math.max(...geo.map((q) => q[1]))

  // 2) échelle provisoire, puis élargissement pour que toutes les étiquettes tiennent
  const calc = (echelle: number) => {
    const P = (X: V3) => {
      const [u, v] = vue.p(X)
      return { x: (u - u0) * echelle, y: (v1 - v) * echelle }
    }
    let bx0 = 0
    let by0 = 0
    let bx1 = (u1 - u0) * echelle
    let by1 = (v1 - v0) * echelle
    const etendre = (b: [number, number, number, number]) => {
      bx0 = Math.min(bx0, b[0])
      by0 = Math.min(by0, b[1])
      bx1 = Math.max(bx1, b[2])
      by1 = Math.max(by1, b[3])
    }
    pts.forEach((p) => {
      if (!p.nom) return
      const q = P(p.p)
      etendre(boiteTexte(q.x + (p.dx ?? 9), q.y + (p.dy ?? -8), p.nom))
    })
    etq.forEach((e) => {
      const q = P(e.p)
      etendre(boiteTexte(q.x + (e.dx ?? 0), q.y + (e.dy ?? 0), e.texte))
    })
    return { P, bx0, by0, bx1, by1 }
  }
  let echelle = (largeur - 2 * MARGE) / Math.max(u1 - u0, 1e-9)
  for (let i = 0; i < 6; i++) {
    const r = calc(echelle)
    const l = r.bx1 - r.bx0
    const h = r.by1 - r.by0
    const facteur = Math.min((largeur - 2 * MARGE) / l, (hauteurMax - 2 * MARGE) / h)
    if (Math.abs(facteur - 1) < 0.002) break
    echelle *= facteur
  }
  const r = calc(echelle)
  const ox = MARGE - r.bx0 + (largeur - 2 * MARGE - (r.bx1 - r.bx0)) / 2
  const oy = MARGE - r.by0
  const hauteur = Math.round(r.by1 - r.by0 + 2 * MARGE)
  const P = (X: V3) => {
    const q = r.P(X)
    return { x: arrondi(q.x + ox), y: arrondi(q.y + oy) }
  }

  return {
    kind: 'planeSketch',
    width: largeur,
    height: hauteur,
    planes: plans.map((p) => ({ points: p.pts.map(P), style: p.style ?? 'plan' })),
    lines: [
      ...seg.map((s) => ({ points: [P(s.de), P(s.a)], tone: s.ton ?? ('ink' as Ton), dashed: s.pointille, arrow: s.fleche })),
      ...angles.map((a) => ({ points: a.pts.map(P), tone: a.ton })),
    ],
    points: pts
      .filter((p) => !p.sansPoint)
      .map((p) => ({ ...P(p.p), label: p.nom, tone: p.ton ?? 'ink', labelDx: p.dx ?? 9, labelDy: p.dy ?? -8 })),
    freeLabels: [
      ...pts
        .filter((p) => p.sansPoint && p.nom)
        .map((p) => {
          const q = P(p.p)
          return { x: arrondi(q.x + (p.dx ?? 9)), y: arrondi(q.y + (p.dy ?? -8)), text: p.nom as string, tone: (p.ton ?? 'ink') as TonEtiquette }
        }),
      ...etq.map((e) => {
        const q = P(e.p)
        return { x: arrondi(q.x + (e.dx ?? 0)), y: arrondi(q.y + (e.dy ?? 0)), text: e.texte, tone: e.ton ?? 'ink' }
      }),
    ],
    caption: scene.caption,
  }
}

const arrondi = (n: number) => Math.round(n * 10) / 10

/** Le point (u, v) est-il dans le polygone projeté ? (règle du nombre de croisements) */
function dansPolygone(q: [number, number], poly: [number, number][]) {
  let dedans = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > q[1] !== yj > q[1] && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi) + xi) dedans = !dedans
  }
  return dedans
}

/** Un point X est caché par un plan (polygone plan) s'il est derrière lui pour l'observateur. */
function estCache(X: V3, plans: Plan3[], vue: Vue) {
  return plans.some((pl) => {
    if (pl.style === 'planDashed') return false
    const V = pl.pts[0]
    const n = cross(sub(pl.pts[1], V), sub(pl.pts[2], V))
    const nf = dot(n, vue.f)
    if (Math.abs(nf) < 1e-12) return false
    const s = dot(n, sub(X, V)) / nf // X − s·f est dans le plan
    if (s <= 1e-6) return false
    return dansPolygone(vue.p(X), pl.pts.map(vue.p))
  })
}

/** Découpe un segment en morceaux visibles (traits pleins) et cachés par les plans (pointillés). */
function decouperCache(s: Segment3, plans: Plan3[], vue: Vue): Segment3[] {
  const N = 240
  const morceaux: Segment3[] = []
  let debut = 0
  let etat = estCache(entre(s.de, s.a, 0.5 / N), plans, vue)
  for (let i = 1; i <= N; i++) {
    const e = i === N ? !etat : estCache(entre(s.de, s.a, (i + 0.5) / N), plans, vue)
    if (e !== etat) {
      const t = i / N
      morceaux.push({ ...s, de: entre(s.de, s.a, debut), a: entre(s.de, s.a, t), pointille: s.pointille || etat, fleche: false, cache: false })
      debut = t
      etat = e
    }
  }
  if (s.fleche && morceaux.length) morceaux[morceaux.length - 1].fleche = true
  return morceaux
}

// ---------- polyèdres ----------
/**
 * Arêtes d'un polyèdre CONVEXE, cachées en pointillés d'après la vue : `faces` = listes d'indices de sommets (l'ordre
 * ne compte pas : la normale sortante est orientée par le centre du solide).
 */
export function aretesPolyedre(sommets: V3[], faces: number[][], vue: Vue = CAVALIERE, ton: Ton = 'ink'): Segment3[] {
  const centre = mul(1 / sommets.length, sommets.reduce((s, X) => add(s, X), [0, 0, 0] as V3))
  const visible = faces.map((f) => {
    const a = sommets[f[0]]
    let n = cross(sub(sommets[f[1]], a), sub(sommets[f[2]], a))
    if (dot(n, sub(a, centre)) < 0) n = mul(-1, n)
    return dot(n, vue.f) < -1e-9
  })
  const aretes = new Map<string, { i: number; j: number; vis: boolean }>()
  faces.forEach((f, k) => {
    f.forEach((i, m) => {
      const j = f[(m + 1) % f.length]
      const cle = i < j ? `${i}-${j}` : `${j}-${i}`
      const e = aretes.get(cle)
      if (e) e.vis = e.vis || visible[k]
      else aretes.set(cle, { i: Math.min(i, j), j: Math.max(i, j), vis: visible[k] })
    })
  })
  return [...aretes.values()].map((e) => ({ de: sommets[e.i], a: sommets[e.j], ton: e.vis ? ton : 'faint', pointille: !e.vis }))
}

/** Sommets A…H d'un pavé droit (base ABCD : A avant-gauche, B avant-droit, C arrière-droit, D arrière-gauche ; E au-dessus de A…). */
export function pave(l: number, w: number, h: number): Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H', V3> {
  return {
    A: [0, 0, 0], B: [l, 0, 0], C: [l, w, 0], D: [0, w, 0],
    E: [0, 0, h], F: [l, 0, h], G: [l, w, h], H: [0, w, h],
  }
}
/** Faces d'un pavé ou d'un prisme à base quadrilatère, sommets dans l'ordre A…H (indices 0…7). */
export const FACES_PAVE = [
  [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
]
export function aretesPave(S: Record<string, V3>, vue: Vue = CAVALIERE): Segment3[] {
  const L = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((c) => S[c])
  return aretesPolyedre(L, FACES_PAVE, vue)
}
/** Les huit sommets nommés d'un pavé (étiquettes placées vers l'extérieur du solide). */
export function sommetsPave(S: Record<string, V3>, noms = 'ABCDEFGH', ton: TonPoint = 'ink'): Point3[] {
  const dec: Record<string, [number, number]> = {
    A: [-17, 14], B: [6, 16], C: [7, 12], D: [-17, -5], E: [-17, -6], F: [8, 14], G: [7, -7], H: [-15, -8],
  }
  return [...noms].map((c) => ({ p: S[c], nom: c, ton, dx: dec[c][0], dy: dec[c][1] }))
}

/** Rotation qui amène le vecteur unitaire `de` sur le vecteur unitaire `vers` (formule de Rodrigues). */
export function rotationVers(de: V3, vers: V3): (X: V3) => V3 {
  const a = unitaire(de)
  const b = unitaire(vers)
  const k = cross(a, b)
  const s = norme(k)
  const c = dot(a, b)
  if (s < 1e-12) return (X) => X
  const kk = mul(1 / s, k)
  return (X) => add(add(mul(c, X), mul(s, cross(kk, X))), mul(dot(kk, X) * (1 - c), kk))
}
