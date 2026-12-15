/**
 * Outils des diapos (planche 5 de « projection 2 », validée le 29/11/2026 sans le cache ni la loupe) : TEXTE TAPÉ
 * (formule rendue en KaTeX, ou phrase avec la mini-syntaxe du site) et FORMES (trait droit, flèche, rectangle,
 * ellipse). PUR : aucune dépendance au DOM. Comme les autres annotations, ce sont des ÉLÉMENTS de la page (des
 * données, jamais des pixels), stockés en px de la PAGE (`vue.ts` : la page « repère » zoomée les fait suivre).
 */
import type { StyleTrait } from './stylesTrait'

export type SorteForme = 'ligne' | 'fleche' | 'rectangle' | 'ellipse'
export const SORTES_FORMES: SorteForme[] = ['ligne', 'fleche', 'rectangle', 'ellipse']
export const NOMS_FORMES: Record<SorteForme, string> = { ligne: 'Trait droit', fleche: 'Flèche', rectangle: 'Rectangle', ellipse: 'Ellipse' }
export const estSorteForme = (s: unknown): s is SorteForme => SORTES_FORMES.includes(s as SorteForme)

/** Forme posée : de (x0 ; y0) à (x1 ; y1) — extrémités d'un trait / d'une flèche (pointe en x1 ; y1), coins opposés du
 * rectangle ou du cadre de l'ellipse. Couleur et épaisseur du stylo. */
export interface Forme {
  genre: 'forme'
  id: string
  forme: SorteForme
  x0: number
  y0: number
  x1: number
  y1: number
  couleur: string
  epaisseur: number
  /** Style du trait (15/12/2026, `stylesTrait.ts`) : absent = trait continu (la forme d'avant). La pointe d'une flèche reste pleine. */
  trait?: StyleTrait
  /** Rectangle, ellipse : couleur de remplissage (absente = aucun remplissage, la forme d'avant) et son intensité 0–1 (absente =
   * 30 %), sous le bord. */
  remplissage?: string
  opacite?: number
}

/** Texte tapé : coin haut gauche (x ; y), saisie telle quelle (jamais filtrée), rendue en formule (`formule`) ou en
 * phrase (mini-syntaxe du site : `$…$` formule, `**…**` gras). `taille` : corps en px logiques. */
export interface TexteTape {
  genre: 'texte'
  id: string
  x: number
  y: number
  saisie: string
  formule: boolean
  couleur: string
  taille: number
  /** Police du texte simple (correctif P5, 30/11/2026) : absente (textes d'avant) ou « site » = police du site ;
   * « manuscrite » = Caveat (chargée à la demande). Les formules restent toujours en KaTeX. */
  police?: PoliceTexte
}

/** « Police : site / manuscrite » de l'éditeur. */
export type PoliceTexte = 'site' | 'manuscrite'
export const FAMILLE_MANUSCRITE = 'Caveat'
export const estManuscrit = (t: Pick<TexteTape, 'police'>) => t.police === 'manuscrite'
/** Police de la zone de texte du PowerPoint (une police absente du poste retombe sur une police système). */
export const policePptx = (t: Pick<TexteTape, 'police'>) => (estManuscrit(t) ? FAMILLE_MANUSCRITE : 'Calibri')

type P = [number, number]

// ---------- texte tapé ----------

/** Couleurs du texte (maquette : bleu, rouge, noir — ceux du stylo). */
export const COULEURS_TEXTE = [
  { valeur: '#1d52a8', nom: 'Bleu' },
  { valeur: '#b23a3a', nom: 'Rouge' },
  { valeur: '#182430', nom: 'Noir' },
]
/** Tailles proposées par « A+ » (px logiques de la diapo 1 280 × 720) ; les poignées retaillent ensuite librement. */
export const TAILLES_TEXTE = [28, 40, 56]
export const TAILLE_MIN = 16
export const TAILLE_MAX = 160
export const NOMS_TAILLES = ['petite', 'moyenne', 'grande']

/** « A+ » : taille proposée suivante (après la plus grande, on revient à la plus petite). */
export function tailleSuivante(t: number): number {
  const i = TAILLES_TEXTE.findIndex((x) => x > t + 0.5)
  return i < 0 ? TAILLES_TEXTE[0] : TAILLES_TEXTE[i]
}
export const nomTaille = (t: number): string => {
  let i = 0
  for (let k = 0; k < TAILLES_TEXTE.length; k++) if (Math.abs(TAILLES_TEXTE[k] - t) < Math.abs(TAILLES_TEXTE[i] - t)) i = k
  return NOMS_TAILLES[i]
}
export const borneTaille = (t: number) => Math.round(Math.max(TAILLE_MIN, Math.min(TAILLE_MAX, t)) * 10) / 10

/**
 * Saisie « formule » → LaTeX : ce qu'un professeur tape au clavier devient la notation du site — virgule décimale
 * (`2,5` → `2{,}5`, sans espace après la virgule), `*` → ×, `<=` / `>=` / `!=` → ≤ / ≥ / ≠, `pi` → π, tirets
 * typographiques (« − », « – », « — ») → signe moins. Le reste est du LaTeX (KaTeX) : `^2`, `\frac{a}{b}`, `\sqrt{x}`…
 */
export function formuleEnLatex(saisie: string): string {
  return saisie
    .replace(/[−–—]/g, '-')
    .replace(/(\d),(?=\d)/g, '$1{,}')
    .replace(/\*/g, '\\times ')
    .replace(/<=|≤/g, '\\leq ')
    .replace(/>=|≥/g, '\\geq ')
    .replace(/!=|≠/g, '\\neq ')
    .replace(/(^|[^\\a-zA-Z])pi(?![a-zA-Z])/g, '$1\\pi ')
    .trim()
}

/** Ce qui est affiché : une formule entière (KaTeX) ou une phrase (mini-syntaxe du site). Une saisie qui contient
 * `$` est toujours lue comme une phrase (la bascule « Formule » n'y change rien). */
export type RenduTexte = { sorte: 'formule'; latex: string } | { sorte: 'phrase'; texte: string }
export function renduTexte(t: Pick<TexteTape, 'saisie' | 'formule'>): RenduTexte {
  if (t.formule && !t.saisie.includes('$')) return { sorte: 'formule', latex: formuleEnLatex(t.saisie) }
  // Phrase : les virgules décimales des formules `$…$` suivent la même règle.
  return { sorte: 'phrase', texte: t.saisie.replace(/\$([^$]+)\$/g, (_m, f: string) => `$${formuleEnLatex(f)}$`) }
}

/**
 * PowerPoint annoté (recommandation acceptée : « texte modifiable dans PowerPoint ») : une phrase SANS formule devient
 * une vraie zone de texte (morceaux, gras compris) ; null = il y a une formule → image nette dans le calque.
 */
export function morceauxNatifs(t: Pick<TexteTape, 'saisie' | 'formule'>): { text: string; gras: boolean }[] | null {
  const r = renduTexte(t)
  if (r.sorte === 'formule' || r.texte.includes('$')) return null
  const morceaux: { text: string; gras: boolean }[] = []
  let reste = r.texte
  const re = /\*\*([^*]+)\*\*/
  for (;;) {
    const m = re.exec(reste)
    if (!m) break
    if (m.index > 0) morceaux.push({ text: reste.slice(0, m.index), gras: false })
    morceaux.push({ text: m[1], gras: true })
    reste = reste.slice(m.index + m[0].length)
  }
  if (reste) morceaux.push({ text: reste, gras: false })
  return morceaux.length ? morceaux : null
}

/** Texte brut (notes du présentateur, texte invisible du PDF). */
export function texteSimple(t: Pick<TexteTape, 'saisie' | 'formule'>): string {
  return t.saisie.replace(/\*\*/g, '').replace(/\$/g, '').trim()
}

/** Largeur approchée d'un texte (PowerPoint : la zone de texte ne doit pas couper la phrase). */
export const largeurEstimee = (texte: string, taille: number) => Math.max(taille, Math.ceil(texte.length * taille * 0.56) + taille * 0.4)

// ---------- place d'un nouveau texte (correctif P5) ----------

export interface Boite {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Plus grande zone LIBRE d'un cadre (px logiques de la scène), hors des `obstacles` (textes et figures de la diapo,
 * annotations déjà posées, boutons qui couvrent la scène) : grille de `cellule` px, une case est prise si un obstacle
 * agrandi de `marge` la touche ; plus grand rectangle de cases libres (histogrammes, ligne par ligne). Les zones d'au
 * moins `minL` × `minH` passent avant les autres (un nouveau texte doit y tenir) ; null si tout est pris.
 */
export function plusGrandeZoneLibre(obstacles: Boite[], cadre: Boite, { cellule = 16, marge = 8, minL = 0, minH = 0 }: { cellule?: number; marge?: number; minL?: number; minH?: number } = {}): Boite | null {
  const nc = Math.max(0, Math.floor(cadre.w / cellule))
  const nl = Math.max(0, Math.floor(cadre.h / cellule))
  if (!nc || !nl) return null
  const pris = Array.from({ length: nl }, () => new Uint8Array(nc))
  for (const o of obstacles) {
    if (!(o.w > 0 && o.h > 0)) continue
    const c0 = Math.max(0, Math.floor((o.x - marge - cadre.x) / cellule))
    const c1 = Math.min(nc - 1, Math.ceil((o.x + o.w + marge - cadre.x) / cellule) - 1)
    const l0 = Math.max(0, Math.floor((o.y - marge - cadre.y) / cellule))
    const l1 = Math.min(nl - 1, Math.ceil((o.y + o.h + marge - cadre.y) / cellule) - 1)
    for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++) pris[l][c] = 1
  }
  const hauteurs = new Array<number>(nc).fill(0)
  let meilleure: Boite | null = null
  let score = -1
  for (let l = 0; l < nl; l++) {
    for (let c = 0; c < nc; c++) hauteurs[c] = pris[l][c] ? 0 : hauteurs[c] + 1
    const pile: number[] = []
    for (let c = 0; c <= nc; c++) {
      const h = c < nc ? hauteurs[c] : 0
      while (pile.length && hauteurs[pile[pile.length - 1]] >= h) {
        const hh = hauteurs[pile.pop()!]
        const debut = pile.length ? pile[pile.length - 1] + 1 : 0
        if (!hh) continue
        const b = { x: cadre.x + debut * cellule, y: cadre.y + (l - hh + 1) * cellule, w: (c - debut) * cellule, h: hh * cellule }
        // Zone trop petite pour le texte : loin derrière, d'autant plus qu'il y tient mal.
        const s = b.w * b.h * (b.w >= minL && b.h >= minH ? 1 : 1e-3 * Math.min(1, b.w / Math.max(minL, 1)) * Math.min(1, b.h / Math.max(minH, 1)))
        // À aire égale : la zone la plus haute, puis la plus à gauche (ordre de lecture).
        if (s > score + 1e-6 || (Math.abs(s - score) <= 1e-6 && meilleure && (b.y < meilleure.y || (b.y === meilleure.y && b.x < meilleure.x)))) {
          score = s
          meilleure = b
        }
      }
      pile.push(c)
    }
  }
  return meilleure
}

/** Coin haut gauche d'un nouveau texte dans sa zone libre : en haut à gauche, à `retrait` px du bord. */
export function ancreDansZone(zone: Boite, retrait = 12): [number, number] {
  return [Math.round(zone.x + retrait), Math.round(zone.y + retrait)]
}

/** Deux boîtes se chevauchent-elles ? */
export const chevauche = (a: Boite, b: Boite) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

// ---------- formes ----------

/**
 * Forme tracée au glisser, de `a` (appui) à `b` (pointeur), en px d'ÉCRAN. `reguliere` (Maj, ou le bouton
 * « Carré, cercle, 45° ») : carré, cercle, trait / flèche à un multiple de 45°.
 */
export function formeDepuisGlisser(sorte: SorteForme, a: P, b: P, reguliere = false): { x0: number; y0: number; x1: number; y1: number } {
  let [bx, by] = b
  if (reguliere) {
    const dx = bx - a[0]
    const dy = by - a[1]
    if (sorte === 'rectangle' || sorte === 'ellipse') {
      const c = Math.max(Math.abs(dx), Math.abs(dy))
      bx = a[0] + (dx < 0 ? -c : c)
      by = a[1] + (dy < 0 ? -c : c)
    } else {
      const l = Math.hypot(dx, dy)
      const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4)
      bx = a[0] + l * Math.cos(ang)
      by = a[1] + l * Math.sin(ang)
    }
  }
  const r = (v: number) => Math.round(v * 10) / 10
  return { x0: r(a[0]), y0: r(a[1]), x1: r(bx), y1: r(by) }
}

export function boiteForme(f: Pick<Forme, 'x0' | 'y0' | 'x1' | 'y1'>): { x: number; y: number; w: number; h: number } {
  return { x: Math.min(f.x0, f.x1), y: Math.min(f.y0, f.y1), w: Math.abs(f.x1 - f.x0), h: Math.abs(f.y1 - f.y0) }
}

/** Forme trop petite pour être gardée (simple appui, glisser de quelques pixels). */
export const formeTropPetite = (f: Pick<Forme, 'forme' | 'x0' | 'y0' | 'x1' | 'y1'>, min = 6) =>
  f.forme === 'ligne' || f.forme === 'fleche' ? Math.hypot(f.x1 - f.x0, f.y1 - f.y0) < min : Math.max(Math.abs(f.x1 - f.x0), Math.abs(f.y1 - f.y0)) < min

function distanceSegment(p: P, a: P, b: P): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const l2 = dx * dx + dy * dy
  const t = l2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2))
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
}

/** Pointe d'une flèche : deux points de part et d'autre de (x1 ; y1), longueur selon l'épaisseur. */
export function pointeFleche(f: Pick<Forme, 'x0' | 'y0' | 'x1' | 'y1'>, epaisseur: number): [P, P] {
  const ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0)
  const l = Math.min(Math.max(16, epaisseur * 4.5), Math.max(8, Math.hypot(f.x1 - f.x0, f.y1 - f.y0) * 0.6))
  const ouv = (28 * Math.PI) / 180
  return [
    [f.x1 - l * Math.cos(ang - ouv), f.y1 - l * Math.sin(ang - ouv)],
    [f.x1 - l * Math.cos(ang + ouv), f.y1 - l * Math.sin(ang + ouv)],
  ]
}

/** Contour d'une forme en segments (ellipse : 72 côtés) — pour la gomme et la sélection au toucher. */
export function contourForme(f: Pick<Forme, 'forme' | 'x0' | 'y0' | 'x1' | 'y1' | 'epaisseur'>): [P, P][] {
  const { x, y, w, h } = boiteForme(f)
  if (f.forme === 'ligne') return [[[f.x0, f.y0], [f.x1, f.y1]]]
  if (f.forme === 'fleche') {
    const [g, d] = pointeFleche(f, f.epaisseur)
    const bout: P = [f.x1, f.y1]
    return [[[f.x0, f.y0], bout], [g, bout], [d, bout]]
  }
  if (f.forme === 'rectangle') {
    const c: P[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    return c.map((p, i) => [p, c[(i + 1) % 4]])
  }
  const n = 72
  const pts: P[] = Array.from({ length: n }, (_, i) => [x + w / 2 + (w / 2) * Math.cos((2 * Math.PI * i) / n), y + h / 2 + (h / 2) * Math.sin((2 * Math.PI * i) / n)])
  return pts.map((p, i) => [p, pts[(i + 1) % n]])
}

/** Distance du point au TRAIT de la forme (pas à l'intérieur : la diapo reste cliquable dans un rectangle vide). */
export function distanceForme(f: Pick<Forme, 'forme' | 'x0' | 'y0' | 'x1' | 'y1' | 'epaisseur'>, p: P): number {
  let d = Infinity
  for (const [a, b] of contourForme(f)) d = Math.min(d, distanceSegment(p, a, b))
  return Math.max(0, d - f.epaisseur / 2)
}

/** Poignées : extrémités d'un trait / d'une flèche (`a`, `b`), quatre coins d'un rectangle / d'une ellipse. */
export type Poignee = 'a' | 'b' | 'no' | 'ne' | 'so' | 'se'
export function poigneesForme(f: Pick<Forme, 'forme' | 'x0' | 'y0' | 'x1' | 'y1'>): { p: Poignee; x: number; y: number }[] {
  if (f.forme === 'ligne' || f.forme === 'fleche') return [{ p: 'a', x: f.x0, y: f.y0 }, { p: 'b', x: f.x1, y: f.y1 }]
  const { x, y, w, h } = boiteForme(f)
  return [
    { p: 'no', x, y },
    { p: 'ne', x: x + w, y },
    { p: 'so', x, y: y + h },
    { p: 'se', x: x + w, y: y + h },
  ]
}

export function deplacerForme<F extends Pick<Forme, 'x0' | 'y0' | 'x1' | 'y1'>>(f: F, dx: number, dy: number): F {
  const r = (v: number) => Math.round(v * 10) / 10
  return { ...f, x0: r(f.x0 + dx), y0: r(f.y0 + dy), x1: r(f.x1 + dx), y1: r(f.y1 + dy) }
}

/** Retailler en tirant une poignée vers `p` (le coin / l'extrémité opposé ne bouge pas) ; `reguliere` : carré, cercle, 45°. */
export function retaillerForme<F extends Pick<Forme, 'forme' | 'x0' | 'y0' | 'x1' | 'y1'>>(f: F, poignee: Poignee, p: P, reguliere = false): F {
  if (poignee === 'a' || poignee === 'b') {
    const fixe: P = poignee === 'a' ? [f.x1, f.y1] : [f.x0, f.y0]
    const g = formeDepuisGlisser(f.forme, fixe, p, reguliere)
    return poignee === 'a' ? { ...f, x0: g.x1, y0: g.y1, x1: g.x0, y1: g.y0 } : { ...f, x0: g.x0, y0: g.y0, x1: g.x1, y1: g.y1 }
  }
  const { x, y, w, h } = boiteForme(f)
  const fixe: P = [poignee === 'no' || poignee === 'so' ? x + w : x, poignee === 'no' || poignee === 'ne' ? y + h : y]
  const g = formeDepuisGlisser(f.forme, fixe, p, reguliere)
  return { ...f, ...g }
}
