/**
 * Aire ENTRE COURBES du traceur (demande du professeur du 03/12/2026 : « représenter et calculer l'aire entre 2 courbes,
 * voire entre 3 courbes ») — PUR (aucun React) ; deux modes de l'onglet Aire, à côté de « Sous une courbe » (P3) :
 * - ENTRE DEUX COURBES (`Aire.mode = 'entre'`, f = `courbe`, g = `courbe2`) : points d'intersection trouvés seuls (changement
 *   de signe de f − g sur la fenêtre + bissection ; contacts sans changement de signe par l'extremum de f − g ; valeurs exactes
 *   « aimantées »), proposés comme bornes ; aire = somme des ∫ (haut − bas) dx, DÉCOUPÉE aux points où les courbes se croisent
 *   entre a et b (la courbe du dessus est dite en clair sur chaque morceau) ;
 * - ZONE TOUCHÉE (`mode = 'zone'`, `point` gardé, `axe` : l'axe des x compte comme un bord) : région bornée connexe qui contient
 *   le point, délimitée par TOUTES les courbes y = f(x) de la page (et l'axe). Balayage par colonnes : à chaque x, l'intervalle
 *   vertical entre la courbe juste en dessous et la courbe juste au-dessus ; propagation à gauche puis à droite en suivant
 *   l'IDENTITÉ des deux bords (une courbe qui entre dans l'intervalle devient le nouveau bord ; les deux bords qui se croisent
 *   ou se touchent = la zone se referme) ; bord de la fenêtre atteint, rien au-dessus / en dessous, fin du domaine ou saut
 *   d'une courbe → « Cette zone n'est pas fermée dans la fenêtre » (jamais un nombre faux).
 * Valeurs : Simpson sur chaque morceau (où la différence est lisse), forme exacte reconnue (`reconnaitre`), sinon « ≈ » 0,01 ;
 * depuis le 11/12/2026, valeur EXACTE par une primitive de (haut − bas) sur chaque morceau quand il y en a une (`exactiser`,
 * `primitive.ts`, toujours contrôlée), et les lignes de « Montrer le calcul ».
 * Tout se recalcule à partir des courbes du moment (paramètres animés compris) : deux écrans, annuler, conservation.
 */
import { formaterDecimal } from './calculatrice'
import type { Noeud } from './calculatrice'
import { aimanter, depuisPxY, extremums, HAUTEUR_REPERE, racines, versPxX, versPxY, xMax, xMin } from './traceur'
import type { Fonction, Repere } from './traceur'
import type { Courbe, ElementAnnotation, PageBlanche } from './annotations'
import { arbreCourbe, calculerAireCourbe, COULEUR_AIRE, fonctionCourbe, reconnaitre, valeursCourbe } from './traceurEnrichi'
import type { Aire } from './traceurEnrichi'
import { courbeCachee } from './suites'
import { lireCourbeElement } from './equations'
import { repereVue } from './vue'
import { calculMorceau, exactLisible, latexExact, sommeExacte, valeurExacte } from './primitive'
import type { CalculExact, Exact } from './primitive'

// ---------- couleurs, numéros ----------

/** Palette des aires : remplissage translucide (0,38) et trait foncé (bornes, cadre de l'étiquette). Distincte des couleurs
 * des courbes (rouge, bleu, vert, noir, ambre) ; jamais la couleur seule : chaque zone porte son étiquette « A₁ = … ». */
export const COULEURS_AIRES: { fond: string; trait: string; nom: string }[] = [
  { fond: COULEUR_AIRE, trait: '#b65c1f', nom: 'orange' },
  { fond: '#8e6bd1', trait: '#5b3d9e', nom: 'violet' },
  { fond: '#2aa5b8', trait: '#17707f', nom: 'turquoise' },
  { fond: '#d9559b', trait: '#a02a6a', nom: 'rose' },
]
export const traitAire = (couleur?: string) => COULEURS_AIRES.find((c) => c.fond === couleur)?.trait ?? '#b65c1f'

const estAire = (e: ElementAnnotation): e is Aire => e.genre === 'aire'
export const estAireCourbes = (a: Aire) => a.mode === 'entre' || a.mode === 'zone'

/** Couleur d'une nouvelle aire : la première de la palette pas encore prise sur la page (une aire « sous une courbe » est orange). */
export function couleurAireLibre(elements: ElementAnnotation[]): string {
  const prises = elements.filter(estAire).map((a) => a.couleur ?? COULEUR_AIRE)
  const libre = COULEURS_AIRES.find((c) => !prises.includes(c.fond))
  return (libre ?? COULEURS_AIRES[prises.length % COULEURS_AIRES.length]).fond
}

/** Numéro de l'étiquette d'une nouvelle aire (A₁, A₂…) : jamais réutilisé tant que la page garde la plus grande. */
export function rangAireLibre(elements: ElementAnnotation[]): number {
  return 1 + Math.max(0, ...elements.filter(estAire).map((a) => (typeof a.rang === 'number' ? a.rang : 0)))
}

// ---------- nombres ----------

const approx = (v: number) => {
  const w = Math.round(v * 100) / 100
  return formaterDecimal(w === 0 ? 0 : w).latex
}
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b))

/** « = \frac{9}{2} = 4{,}5 », « = \frac{5}{6} \approx 0{,}83 », « = 2\sqrt{2} \approx 2{,}83 », « \approx 1{,}23 ». */
export function latexValeurAire(v: number): string {
  if (!Number.isFinite(v)) return '\\approx ?'
  const a = Math.abs(v)
  const e = 1e-9 * Math.max(1, a)
  const signe = v < 0 ? '-' : ''
  if (Math.abs(a - Math.round(a)) < e) return `= ${Math.round(a) === 0 ? 0 : signe + Math.round(a)}`
  const decimal = (() => {
    for (const q of [10, 100, 1000]) if (Math.abs(a * q - Math.round(a * q)) < e * q) return `${signe}${formaterDecimal(Math.round(a * q) / q).latex}`
    return null
  })()
  for (let q = 2; q <= 60; q++) {
    const p = Math.round(a * q)
    if (p > 0 && pgcd(p, q) === 1 && Math.abs(a - p / q) < e) {
      if (q > 8 && decimal) return `= ${decimal}`
      return `= ${signe}\\frac{${p}}{${q}} ${decimal ? `= ${decimal}` : `\\approx ${signe}${approx(a)}`}`
    }
  }
  if (decimal) return `= ${decimal}`
  const r = reconnaitre(v, 1e-9)
  return r !== null ? `= ${r} \\approx ${approx(v)}` : `\\approx ${approx(v)}`
}

/** Borne écrite dans l'intégrale : forme exacte reconnue, sinon arrondie à 0,01 (sans « ≈ » sous le signe ∫). */
export function latexBorne(v: number): string {
  return reconnaitre(v, 1e-9) ?? approx(v)
}

const EXPOSANTS: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', n: 'ⁿ', x: 'ˣ', '+': '⁺', '-': '⁻' }
const exposant = (e: string) => ([...e].every((c) => c in EXPOSANTS) ? [...e].map((c) => EXPOSANTS[c]).join('') : `^(${e})`)
/** Argument entre accolades (deux niveaux d'accolades dedans au plus). */
const ARG = '\\{((?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*)\\}'

/** LaTeX simple (nombres reconnus) en texte : notes du PowerPoint, texte du PDF, panneau. Depuis le 11/12/2026 (`primitive.ts`),
 * aussi le calcul par une primitive : ∫ de a à b, [F(x)] de a à b, e, ln, sin, cos, exposants (eˣ, e²), ·. */
export function texteDeLatex(t: string): string {
  let s = t
    .replace(/\\(?:textstyle|displaystyle)\s*/g, '')
    .replace(/\\,\\mathrm\{d\}/g, ' \\mathrm{d}')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\mathrm\{e\}/g, 'e')
    .replace(/\\cdot/g, '·')
    .replace(/\\(ln|sin|cos)\b ?/g, '$1 ')
    .replace(new RegExp(`\\\\int_${ARG}\\^${ARG}`, 'g'), (_, a: string, b: string) => `∫ de ${a} à ${b} `)
    .replace(new RegExp(`\\\\right\\]_${ARG}\\^${ARG}`, 'g'), (_, a: string, b: string) => `] de ${a} à ${b}`)
  for (let i = 0; i < 4; i++)
    s = s
      .replace(/\^\{([^{}]*)\}/g, (_, e: string) => exposant(e))
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, r: string) => (/^[\w,]+$/.test(r) ? `√${r}` : `√(${r})`))
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, p: string, q: string) => `${/^[\w\\{},]+$/.test(p) ? p : `(${p})`}/${/^[\w{},]+$/.test(q) ? q : `(${q})`}`)
  return s
    .replace(/\\pi/g, 'π')
    .replace(/\\approx/g, '≈')
    .replace(/\{,\}/g, ',')
    .replace(/\\,|\\mathrm\{d\}|\\left|\\right/g, (m) => (m === '\\mathrm{d}' ? 'd' : ''))
    .replace(/[{}]/g, '')
    .replace(/-/g, '−')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Simpson (n pair) ; NaN si la fonction n'est pas définie partout. */
export function simpson(h: Fonction, u: number, v: number, n = 2000): number {
  if (u === v) return 0
  const pas = (v - u) / n
  let s = 0
  for (let i = 0; i <= n; i++) {
    const y = h(u + i * pas)
    if (!Number.isFinite(y)) return NaN
    s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * y
  }
  return (s * pas) / 3
}

// ---------- intersections ----------

/** Abscisses où f et g se coupent ou se touchent sur [a ; b], croissantes, valeurs exactes « aimantées » (−1, 2, π/4…). */
export function intersectionsCourbes(f: Fonction, g: Fonction, a: number, b: number): number[] {
  if (!(b > a)) return []
  const h: Fonction = (x) => f(x) - g(x)
  const xs = racines(h, a, b)
  // Contact sans changement de signe (tangence) : extremum de f − g de valeur nulle.
  for (const p of extremums(h, a, b)) if (Math.abs(p.y) < 1e-9 * Math.max(1, Math.abs(f(p.x)))) xs.push(p.x)
  xs.sort((p, q) => p - q)
  const res: number[] = []
  const tol = 1e-7 * Math.max(1, b - a)
  for (const x of xs) {
    // Vraie intersection (les deux courbes définies, écart minuscule), pas le saut d'une asymptote.
    const [fx, gx] = [f(x), g(x)]
    if (!Number.isFinite(fx) || !Number.isFinite(gx) || Math.abs(fx - gx) > 1e-6 * Math.max(1, Math.abs(fx))) continue
    const y = Math.abs(x) < 1e-12 ? 0 : x
    if (!res.length || y - res[res.length - 1] > tol) res.push(y)
  }
  return res.slice(0, 24)
}

// ---------- morceaux ----------

/** Morceau [u ; v] où `haut` est au-dessus de `bas` (ids des bords : courbe, ou « axe »). */
export interface Morceau {
  u: number
  v: number
  haut: string
  bas: string
  valeur: number
  latexValeur: string
}

export const BORD_AXE = 'axe'

/** Terme intégré d'un morceau : « (g(x) − f(x)) », « f(x) » au-dessus de l'axe, « (−f(x)) » sous l'axe. */
function terme(m: Morceau, noms: Record<string, string>): string {
  if (m.bas === BORD_AXE) return `${noms[m.haut]}(x)`
  if (m.haut === BORD_AXE) return `\\left(-${noms[m.bas]}(x)\\right)`
  return `\\left(${noms[m.haut]}(x) - ${noms[m.bas]}(x)\\right)`
}

/** « \int_{-1}^{2} \left(g(x) - f(x)\right)\,\mathrm{d}x + … » : l'écriture de l'aire, morceau par morceau. */
export function latexDecomposition(morceaux: Morceau[], noms: Record<string, string>): string {
  return morceaux.map((m) => `\\int_{${latexBorne(m.u)}}^{${latexBorne(m.v)}} ${terme(m, noms)}\\,\\mathrm{d}x`).join(' + ')
}

/** Même écriture en texte : « ∫ de −1 à 2 (g(x) − f(x)) dx + … ». */
export function texteDecomposition(morceaux: Morceau[], noms: Record<string, string>): string {
  return morceaux.map((m) => `∫ de ${texteDeLatex(latexBorne(m.u))} à ${texteDeLatex(latexBorne(m.v))} ${texteDeLatex(terme(m, noms))} dx`).join(' + ')
}

function morceauDe(u: number, v: number, haut: string, bas: string, valeur: number): Morceau {
  return { u, v, haut, bas, valeur, latexValeur: latexValeurAire(valeur) }
}

// ---------- entre deux courbes ----------

export type ResultatAireEntre = { ok: true; morceaux: Morceau[]; total: number; latexTotal: string } | { ok: false; erreur: string }

/**
 * Aire entre f et g de a à b : découpée aux points où les courbes se CROISENT (un simple contact ne coupe rien) ; sur chaque
 * morceau ∫ (haut − bas) dx ≥ 0 ; total = somme. `ids` : noms des bords dans les morceaux (haut / bas).
 */
export function calculerAireEntre(f: Fonction, g: Fonction, a: number, b: number, ids: { f: string; g: string } = { f: 'f', g: 'g' }): ResultatAireEntre {
  const [u, w] = a <= b ? [a, b] : [b, a]
  if (u === w) return { ok: true, morceaux: [], total: 0, latexTotal: '= 0' }
  const h: Fonction = (x) => f(x) - g(x)
  const tol = 1e-9 * Math.max(1, w - u)
  const coupures = intersectionsCourbes(f, g, u, w).filter((x) => x > u + tol && x < w - tol)
  const bornes = [u, ...coupures, w]
  const brut: { u: number; v: number; s: number }[] = []
  for (let i = 0; i + 1 < bornes.length; i++) {
    const s = simpson(h, bornes[i], bornes[i + 1])
    if (Number.isNaN(s)) return { ok: false, erreur: 'Une des courbes n’est pas définie partout entre les bornes : aire non calculée.' }
    brut.push({ u: bornes[i], v: bornes[i + 1], s })
  }
  // Morceaux voisins du même signe (contact sans croisement) : réunis.
  const fusion: { u: number; v: number; s: number }[] = []
  for (const m of brut) {
    const p = fusion[fusion.length - 1]
    if (p && (Math.sign(p.s) === Math.sign(m.s) || Math.abs(m.s) < 1e-12 || Math.abs(p.s) < 1e-12)) {
      p.v = m.v
      p.s += m.s
    } else fusion.push({ ...m })
  }
  const morceaux = fusion.map((m) => morceauDe(m.u, m.v, m.s >= 0 ? ids.f : ids.g, m.s >= 0 ? ids.g : ids.f, Math.abs(m.s)))
  const total = morceaux.reduce((t, m) => t + m.valeur, 0)
  if (!Number.isFinite(total)) return { ok: false, erreur: 'Aire infinie ou trop grande : choisissez d’autres bornes.' }
  return { ok: true, morceaux, total, latexTotal: latexValeurAire(total) }
}

// ---------- zone touchée ----------

/** Bord d'une zone : une courbe y = f(x), ou l'axe des x (f = 0). */
export interface Bord {
  id: string
  f: Fonction
}

/** Mur d'une zone : une droite verticale x = c, tapée comme une équation (« x = 3 ») — demande du professeur du 07/12/2026. */
export interface Mur {
  id: string
  x: number
}

export interface Fenetre {
  xmin: number
  xmax: number
  ymin: number
  ymax: number
}

export function fenetreDe(r: Repere): Fenetre {
  return { xmin: xMin(r), xmax: xMax(r), ymin: depuisPxY(HAUTEUR_REPERE, r), ymax: depuisPxY(0, r) }
}

export type RaisonZone = 'ouverte' | 'courbe' | 'domaine'
export type ResultatZone =
  | { ok: true; morceaux: Morceau[]; total: number; latexTotal: string; de: number; a: number; murs?: string[] }
  | { ok: false; raison: RaisonZone; erreur: string }

export const MESSAGES_ZONE: Record<RaisonZone, string> = {
  ouverte: 'Cette zone n’est pas fermée dans la fenêtre : elle touche le bord du repère (ou s’étend à l’infini). Touchez une zone entourée de courbes, ou dézoomez.',
  courbe: 'Touchez l’intérieur d’une zone, pas une courbe.',
  domaine: 'Cette zone n’est pas fermée dans la fenêtre : une courbe s’y arrête ou y fait un saut. Aire non calculée.',
}

/** Changement de bord pendant le balayage : à partir de x (dans le sens du balayage), le bord `cote` est `id`. */
interface Changement {
  x: number
  cote: 'bas' | 'haut'
  id: number
}

/** Abscisse où d change de signe entre u et v (bissection ; un bout non défini : début du domaine). */
function bissection(d: Fonction, u: number, v: number): number {
  let du = d(u)
  let dv = d(v)
  // Bout non défini (courbe qui apparaît) : on part du premier point défini.
  if (Number.isNaN(du) || Number.isNaN(dv)) {
    let [p, q] = Number.isNaN(du) ? [u, v] : [v, u]
    for (let k = 0; k < 60; k++) {
      const m = (p + q) / 2
      if (Number.isNaN(d(m))) p = m
      else q = m
    }
    if (Number.isNaN(du)) {
      u = q
      du = d(u)
    } else {
      v = q
      dv = d(v)
    }
    if (!(du * dv < 0)) return q
  }
  if (du === 0) return u
  if (dv === 0) return v
  for (let k = 0; k < 100; k++) {
    const m = (u + v) / 2
    const dm = d(m)
    if (dm === 0 || Number.isNaN(dm)) return m
    if (dm * du < 0) v = m
    else {
      u = m
      du = dm
    }
  }
  const x = (u + v) / 2
  const dx = Math.abs(d(x))
  return aimanter(x, (c) => Math.abs(d(c)) <= dx + 1e-12)
}

/** Minimum de d sur [u ; v] (section dorée), « aimanté » à une jolie valeur. */
function minimum(d: Fonction, u: number, v: number): [number, number] {
  const g = (Math.sqrt(5) - 1) / 2
  let [p, q] = u < v ? [u, v] : [v, u]
  for (let k = 0; k < 120; k++) {
    const c = q - g * (q - p)
    const e = p + g * (q - p)
    if (d(c) < d(e)) q = e
    else p = c
  }
  let x = (p + q) / 2
  const dx = d(x)
  x = aimanter(x, (c) => d(c) <= dx + 1e-12)
  return [x, d(x)]
}

type DemiBalayage = { ok: true; fin: number; changements: Changement[]; mur?: string } | { ok: false; raison: RaisonZone }

function demiBalayage(bords: Bord[], x0: number, bas0: number, haut0: number, dir: 1 | -1, fen: Fenetre, murs: Mur[] = []): DemiBalayage {
  const pas = (fen.xmax - fen.xmin) / 2560
  const tolEcart = 1e-7 * Math.max(1e-9, fen.ymax - fen.ymin)
  const changements: Changement[] = []
  let bas = bas0
  let haut = haut0
  let x = x0
  let vals = bords.map((b) => b.f(x))
  let ecartAvant = Infinity
  let ecart = vals[haut] - vals[bas]
  for (let n = 0; n < 6000; n++) {
    const x1 = x + dir * pas
    // Une droite verticale x = c rencontrée dans ce pas : la zone s'y referme (le mur relie toujours les deux bords).
    const mur = murs
      .filter((m) => (dir > 0 ? m.x > x && m.x <= x1 : m.x < x && m.x >= x1))
      .sort((p, q) => dir * (p.x - q.x))[0]
    const xPas = mur ? mur.x : x1
    if (dir > 0 ? xPas > fen.xmax : xPas < fen.xmin) return { ok: false, raison: 'ouverte' }
    if (mur) {
      const e = bords[haut].f(mur.x) - bords[bas].f(mur.x)
      if (!Number.isFinite(e)) return { ok: false, raison: 'domaine' }
      // Les deux bords se croisent avant le mur dans ce même pas : la zone se referme au croisement.
      if (e <= 0) {
        const xc = bissection((t) => bords[haut].f(t) - bords[bas].f(t), x, mur.x)
        return { ok: true, fin: xc, changements }
      }
      return { ok: true, fin: mur.x, changements, mur: mur.id }
    }
    const v1 = bords.map((b) => b.f(x1))
    const vb = v1[bas]
    const vh = v1[haut]
    const lo = vals[bas]
    const hi = vals[haut]
    const d = (i: number, j: number): Fonction => (t) => bords[i].f(t) - bords[j].f(t)
    // Un bord s'arrête (fin de son domaine) : fermé seulement si les deux bords s'y rejoignent.
    if (!Number.isFinite(vb) || !Number.isFinite(vh)) {
      const i = !Number.isFinite(vb) ? bas : haut
      let [p, q] = [x, x1]
      for (let k = 0; k < 60; k++) {
        const m = (p + q) / 2
        if (Number.isFinite(bords[i].f(m))) p = m
        else q = m
      }
      const e = bords[haut].f(p) - bords[bas].f(p)
      return Number.isFinite(e) && Math.abs(e) < 1e-6 * Math.max(1e-9, fen.ymax - fen.ymin) ? { ok: true, fin: p, changements } : { ok: false, raison: 'domaine' }
    }
    // Courbes qui entrent dans l'intervalle : par le bas (elles étaient sous le bord du bas) ou par le haut.
    let nb = bas
    let nh = haut
    let nlo = vb
    let nhi = vh
    for (let k = 0; k < bords.length; k++) {
      if (k === bas || k === haut) continue
      const w = v1[k]
      if (!Number.isFinite(w) || !(w > vb && w < vh)) continue
      const w0 = vals[k]
      const parDessous = Number.isFinite(w0) ? w0 <= lo || (w0 < hi && w0 - lo < hi - w0) : w - vb < vh - w
      if (parDessous) {
        if (w > nlo) {
          nlo = w
          nb = k
        }
      } else if (w < nhi) {
        nhi = w
        nh = k
      }
    }
    // Les deux bords se croisent : la zone se referme au point d'intersection (une vraie, pas le saut d'une courbe).
    if (vb >= vh || nlo >= nhi) {
      const [i, j] = vb >= vh ? [haut, bas] : [nh, nb]
      const xc = bissection(d(i, j), x, x1)
      const e = bords[i].f(xc) - bords[j].f(xc)
      if (!Number.isFinite(e) || Math.abs(e) > 1e-6 * Math.max(1, Math.abs(bords[i].f(xc)))) return { ok: false, raison: 'domaine' }
      return { ok: true, fin: xc, changements }
    }
    if (nlo < fen.ymin || nhi > fen.ymax) return { ok: false, raison: 'ouverte' }
    if (nb !== bas) changements.push({ x: bissection(d(nb, bas), x, x1), cote: 'bas', id: nb })
    if (nh !== haut) changements.push({ x: bissection(d(haut, nh), x, x1), cote: 'haut', id: nh })
    const nouvelEcart = nhi - nlo
    // Les deux bords se touchent sans se croiser (x² sur l'axe en 0) : l'écart passe par un minimum nul.
    if (nb === bas && nh === haut && ecart < ecartAvant && nouvelEcart > ecart) {
      const [xm, em] = minimum(d(haut, bas), x - dir * pas, x1)
      if (em < tolEcart && (xm - x0) * dir > 0) return { ok: true, fin: xm, changements }
    }
    ecartAvant = nb === bas && nh === haut ? ecart : Infinity
    ecart = nouvelEcart
    bas = nb
    haut = nh
    vals = v1
    x = x1
  }
  return { ok: false, raison: 'ouverte' }
}

/**
 * Région bornée connexe contenant le point (x0 ; y0), délimitée par les bords (courbes y = f(x) et, si demandé, l'axe des x) :
 * morceaux [u ; v] avec leur bord du haut et du bas (ids des bords), et l'aire de chacun. Zone qui touche le bord de la fenêtre,
 * qui n'a rien au-dessus ou en dessous, ou qui s'arrête sur la fin du domaine d'une courbe : refusée (raison dite).
 */
export function regionTouchee(bords: Bord[], [x0, y0]: [number, number], fen: Fenetre, murs: Mur[] = []): ResultatZone {
  const refus = (raison: RaisonZone): ResultatZone => ({ ok: false, raison, erreur: MESSAGES_ZONE[raison] })
  if (!(x0 > fen.xmin && x0 < fen.xmax && y0 > fen.ymin && y0 < fen.ymax)) return refus('ouverte')
  const vals = bords.map((b) => b.f(x0))
  const tol = 1e-12 * Math.max(1, Math.abs(y0))
  let bas = -1
  let haut = -1
  for (let k = 0; k < bords.length; k++) {
    const v = vals[k]
    if (!Number.isFinite(v)) continue
    if (Math.abs(v - y0) <= tol) return refus('courbe')
    if (v < y0 && (bas < 0 || v > vals[bas])) bas = k
    if (v > y0 && (haut < 0 || v < vals[haut])) haut = k
  }
  if (bas < 0 || haut < 0 || vals[bas] < fen.ymin || vals[haut] > fen.ymax) return refus('ouverte')
  if (murs.some((m) => Math.abs(m.x - x0) <= 1e-9 * Math.max(1, fen.xmax - fen.xmin))) return refus('courbe')
  const g = demiBalayage(bords, x0, bas, haut, -1, fen, murs)
  if (!g.ok) return refus(g.raison)
  const d = demiBalayage(bords, x0, bas, haut, 1, fen, murs)
  if (!d.ok) return refus(d.raison)
  // Bords par morceaux, de gauche à droite.
  const segments = (cote: 'bas' | 'haut', depart: number) => {
    const gauche = g.changements.filter((c) => c.cote === cote)
    const ids = [depart, ...gauche.map((c) => c.id)]
    const s: { de: number; id: number }[] = [{ de: g.fin, id: ids[ids.length - 1] }]
    for (let k = gauche.length - 1; k >= 0; k--) s.push({ de: gauche[k].x, id: ids[k] })
    for (const c of d.changements.filter((c) => c.cote === cote)) s.push({ de: c.x, id: c.id })
    return s
  }
  const sb = segments('bas', bas)
  const sh = segments('haut', haut)
  const coupures = [...new Set([...sb, ...sh].map((s) => s.de).filter((x) => x > g.fin && x < d.fin))].sort((p, q) => p - q)
  const bornes = [g.fin, ...coupures, d.fin]
  const idA = (s: { de: number; id: number }[], x: number) => {
    let id = s[0].id
    for (const t of s) if (t.de <= x) id = t.id
    return id
  }
  const morceaux: Morceau[] = []
  for (let i = 0; i + 1 < bornes.length; i++) {
    const [u, v] = [bornes[i], bornes[i + 1]]
    if (v - u < 1e-12 * Math.max(1, Math.abs(u))) continue
    const m = (u + v) / 2
    const [ib, ih] = [idA(sb, m), idA(sh, m)]
    const p = morceaux[morceaux.length - 1]
    if (p && p.bas === bords[ib].id && p.haut === bords[ih].id) {
      p.v = v
      continue
    }
    morceaux.push({ u, v, haut: bords[ih].id, bas: bords[ib].id, valeur: 0, latexValeur: '' })
  }
  const parId = new Map(bords.map((b) => [b.id, b.f]))
  for (const m of morceaux) {
    const fh = parId.get(m.haut)!
    const fb = parId.get(m.bas)!
    const s = simpson((t) => fh(t) - fb(t), m.u, m.v)
    if (Number.isNaN(s)) return refus('domaine')
    m.valeur = Math.abs(s)
    m.latexValeur = latexValeurAire(m.valeur)
  }
  const total = morceaux.reduce((t, m) => t + m.valeur, 0)
  const mursTouches = [g.mur, d.mur].filter((m): m is string => !!m)
  return { ok: true, morceaux, total, latexTotal: latexValeurAire(total), de: g.fin, a: d.fin, murs: mursTouches }
}

/** Point dans un polygone (règle pair-impair). */
export function dansPolygone([x, y]: [number, number], poly: [number, number][]): boolean {
  let dedans = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans
  }
  return dedans
}

// ---------- une aire de la page, résolue ----------

export type AireResolue =
  | {
      ok: true
      rang: number
      couleur: string
      trait: string
      morceaux: Morceau[]
      total: number
      latexTotal: string
      latexDecomposition: string
      /** Noms des bords (« f », « g »… ; l'axe : « 0 »), pour écrire les morceaux. */
      noms: Record<string, string>
      /** Contour (coordonnées du repère) : haut de gauche à droite, puis bas de droite à gauche. */
      contour: [number, number][]
      /** Centre de la zone (repère) : l'étiquette s'y pose. */
      centre: [number, number]
      u: number
      v: number
      /** Texte des notes : « A₁ (entre f et g) : ∫ de −1 à 2 (g(x) − f(x)) dx = 9/2 = 4,5 ». */
      texte: string
      /** Lignes du calcul par une primitive (11/12/2026, `primitive.ts`) : une par morceau, puis la somme ; absentes = pas de
       * valeur exacte sûre pour tous les morceaux (valeurs d'avant). */
      calcul?: string[]
    }
  | { ok: false; rang: number; couleur: string; trait: string; erreur: string }

const memoire = new Map<string, AireResolue>()

/** Valeur d'un morceau ou du total, exacte : rationnelle → comme avant (« = \frac{9}{2} = 4{,}5 ») ; sinon « = \mathrm{e} - 2 \approx 0{,}72 ». */
function latexValeurAireExacte(v: Exact): string {
  const num = valeurExacte(v)
  const tex = latexExact(v)
  return /\\(pi|sqrt|mathrm|ln)/.test(tex) ? `= ${tex} \\approx ${approx(num)}` : latexValeurAire(num)
}

/**
 * Valeurs EXACTES des morceaux (11/12/2026, `primitive.ts`) : primitive de (haut − bas) sur chaque morceau, contrôlée contre le
 * calcul numérique ; bornes = intersections reconnues exactes. Tous les morceaux exacts → total exact et lignes de calcul ;
 * sinon (bord qui est une équation, borne non reconnue, pas de primitive simple…) null : les valeurs d'avant restent.
 */
function exactiser(
  morceaux: Morceau[],
  arbres: Map<string, Noeud | null>,
  fonctions: Map<string, Fonction>,
  page: PageBlanche,
  noms: Record<string, string>,
  rang: number,
): { morceaux: Morceau[]; latexTotal: string; lignes: string[] } | null {
  if (!morceaux.length) return null
  const calculs: CalculExact[] = []
  for (const m of morceaux) {
    const bord = (id: string) => (id === BORD_AXE ? { arbre: null, f: (() => 0) as Fonction } : { arbre: arbres.get(id) ?? null, f: fonctions.get(id) })
    const [h, b] = [bord(m.haut), bord(m.bas)]
    if ((m.haut !== BORD_AXE && !h.arbre) || (m.bas !== BORD_AXE && !b.arbre) || !h.f || !b.f) return null
    const [fh, fb] = [h.f, b.f]
    const c = calculMorceau(h.arbre, b.arbre, page.angle, (x) => fh(x) - fb(x), m.u, m.v, terme(m, noms))
    if (!c) return null
    calculs.push(c)
  }
  const total = sommeExacte(calculs.map((c) => c.valeur))
  if (!exactLisible(total)) return null
  const lignes = calculs.flatMap((c) => c.lignes)
  if (calculs.length > 1) lignes.push(`A_{${rang}} = ${calculs.map((c) => latexExact(c.valeur)).join(' + ')} = ${latexExact(total)}`)
  return { morceaux: morceaux.map((m, i) => ({ ...m, latexValeur: latexValeurAireExacte(calculs[i].valeur) })), latexTotal: latexValeurAireExacte(total), lignes }
}

/** Fonctions des courbes y = f(x) de la page qui peuvent border une aire (les courbes cachées d'un tableau de valeurs, non). */
export function courbesBords(elements: ElementAnnotation[]): Courbe[] {
  return elements.filter((e): e is Courbe => e.genre === 'courbe' && (!e.sorte || e.sorte === 'fonction') && !courbeCachee(elements, e.id))
}

/** Équations de la page (« x = 3 », « y = 0 », « y = 2x + 1 ») qui peuvent fermer une zone touchée. */
export function equationsBords(elements: ElementAnnotation[]): Courbe[] {
  return elements.filter((e): e is Courbe => e.genre === 'courbe' && e.sorte === 'equation' && !courbeCachee(elements, e.id))
}

/**
 * Ce qu'une équation F(x ; y) = 0 apporte à une zone touchée (demande du professeur du 07/12/2026 : f(x) = x, la droite x = 3
 * et y = 0 ne fermaient pas la zone) :
 * - F ne dépend pas de y (« x = 3 », « x² = 4 ») : des MURS verticaux x = c, aux racines de F(x ; 0) dans la fenêtre ;
 * - F affine en y avec un coefficient non nul (« y = 0 », « 2y = x + 1 ») : un BORD y = −F(x ; 0) ⁄ (F(x ; 1) − F(x ; 0)) ;
 * - sinon (cercle, ellipse…) : rien (la zone touchée reste bordée par des fonctions de x).
 */
export function bordsEquation(c: Courbe, page: PageBlanche, fen: Fenetre, maintenant = Date.now()): { f?: Fonction; murs: number[] } {
  const lu = lireCourbeElement(c, page.angle, valeursCourbe(c, maintenant))
  if (lu.ok && lu.sorte === 'fonction') return { f: lu.f, murs: [] }
  if (!lu.ok || lu.sorte !== 'equation') return { murs: [] }
  const F = lu.F
  const largeur = fen.xmax - fen.xmin
  const hauteur = fen.ymax - fen.ymin
  const xs = Array.from({ length: 9 }, (_, i) => fen.xmin + ((i + 0.5) * largeur) / 9)
  const ys = [fen.ymin + 0.17 * hauteur, fen.ymin + 0.53 * hauteur, fen.ymin + 0.91 * hauteur]
  const proche = (p: number, q: number) => Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(p), Math.abs(q))
  let teste = 0
  let sansY = true
  let affine = true
  for (const x of xs) {
    const v = ys.map((y) => F(x, y))
    if (!v.every(Number.isFinite)) continue
    teste++
    if (!(proche(v[0], v[1]) && proche(v[1], v[2]))) sansY = false
    const p1 = (v[1] - v[0]) / (ys[1] - ys[0])
    const p2 = (v[2] - v[1]) / (ys[2] - ys[1])
    if (!proche(p1, p2) || proche(p1, 0)) affine = false
  }
  if (teste < 2) return { murs: [] }
  if (sansY) {
    const g: Fonction = (x) => F(x, 0)
    const murs = racines(g, fen.xmin, fen.xmax).map((r) => aimanter(r, (t) => Math.abs(g(t)) <= Math.abs(g(r)) + 1e-12))
    return { murs }
  }
  if (affine) {
    const f: Fonction = (x) => {
      const a = F(x, 1) - F(x, 0)
      return a === 0 ? NaN : -F(x, 0) / a
    }
    return { f, murs: [] }
  }
  return { murs: [] }
}

/** Une aire « entre deux courbes » ou « zone touchée » de la page, calculée avec les courbes du moment (paramètres animés). */
export function resoudreAire(a: Aire, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()): AireResolue {
  const courbes = courbesBords(elements)
  const equations = equationsBords(elements)
  const r = repereVue(page)
  const cle = JSON.stringify([a, page.angle, r.ex, r.ey, r.cx, r.cy, [...courbes, ...equations].map((c) => [c.id, c.nom, c.saisie, valeursCourbe(c, maintenant)])])
  const deja = memoire.get(cle)
  if (deja) return deja
  const res = calculer(a, courbes, page, r, maintenant, equations)
  if (memoire.size > 40) memoire.delete(memoire.keys().next().value as string)
  memoire.set(cle, res)
  return res
}

function calculer(a: Aire, courbes: Courbe[], page: PageBlanche, r: Repere, maintenant: number, equations: Courbe[] = []): AireResolue {
  const couleur = typeof a.couleur === 'string' ? a.couleur : COULEUR_AIRE
  const base = { rang: typeof a.rang === 'number' ? a.rang : 1, couleur, trait: traitAire(couleur) }
  const fonctions = new Map<string, Fonction>()
  for (const c of courbes) {
    const f = fonctionCourbe(c, page, maintenant)
    if (f) fonctions.set(c.id, f)
  }
  const noms: Record<string, string> = Object.fromEntries([...courbes, ...equations].map((c) => [c.id, c.nom]))
  noms[BORD_AXE] = '0'
  // Expressions des courbes pour la primitive (valeurs exactes, 11/12/2026) : seulement si l'aire est calculée.
  const arbres = new Map<string, Noeud | null>()
  const exacte = (morceaux: Morceau[]) => {
    if (!arbres.size) for (const c of courbes) arbres.set(c.id, arbreCourbe(c, page, maintenant))
    return exactiser(morceaux, arbres, fonctions, page, noms, base.rang)
  }
  const fen = fenetreDe(r)
  if (a.mode === 'entre') {
    const f = fonctions.get(a.courbe)
    const g = a.courbe2 ? fonctions.get(a.courbe2) : undefined
    if (!f || !g) return { ...base, ok: false, erreur: 'Une des deux courbes a été retirée (ou n’est plus une fonction) : aire non calculée.' }
    if (a.courbe === a.courbe2) return { ...base, ok: false, erreur: 'Choisissez deux courbes différentes.' }
    if (!Number.isFinite(a.a) || !Number.isFinite(a.b)) return { ...base, ok: false, erreur: 'Bornes illisibles.' }
    const res = calculerAireEntre(f, g, a.a, a.b, { f: a.courbe, g: a.courbe2! })
    if (!res.ok) return { ...base, ok: false, erreur: res.erreur }
    const [u, v] = a.a <= a.b ? [a.a, a.b] : [a.b, a.a]
    const n = 400
    const haut: [number, number][] = []
    const bas: [number, number][] = []
    let sx = 0
    let sy = 0
    let sp = 0
    for (let i = 0; i <= n; i++) {
      const x = u + ((v - u) * i) / n
      const [yf, yg] = [f(x), g(x)]
      if (!Number.isFinite(yf) || !Number.isFinite(yg)) continue
      haut.push([x, yf])
      bas.push([x, yg])
      const p = Math.abs(yf - yg)
      sx += x * p
      sy += ((yf + yg) / 2) * p
      sp += p
    }
    const centre: [number, number] = sp > 0 ? [sx / sp, sy / sp] : [(u + v) / 2, f((u + v) / 2)]
    const ex = exacte(res.morceaux)
    return terminer(base, ex?.morceaux ?? res.morceaux, res.total, ex?.latexTotal ?? res.latexTotal, noms, [...haut, ...bas.reverse()], centre, u, v, `entre ${noms[a.courbe]} et ${noms[a.courbe2!]}`, ex?.lignes)
  }
  // Zone touchée.
  const p = a.point
  if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)) return { ...base, ok: false, erreur: 'Point touché illisible : touchez la zone de nouveau.' }
  const bords: Bord[] = [...fonctions].map(([id, f]) => ({ id, f }))
  const murs: Mur[] = []
  for (const e of equations) {
    const be = bordsEquation(e, page, fen, maintenant)
    if (be.f) bords.push({ id: e.id, f: be.f })
    for (const x of be.murs) murs.push({ id: e.id, x })
  }
  if (a.axe !== false) bords.push({ id: BORD_AXE, f: () => 0 })
  if (bords.length < 2) return { ...base, ok: false, erreur: MESSAGES_ZONE.ouverte }
  const res = regionTouchee(bords, p as [number, number], fen, murs)
  if (!res.ok) return { ...base, ok: false, erreur: res.erreur }
  const parId = new Map(bords.map((b) => [b.id, b.f]))
  const haut: [number, number][] = []
  const bas: [number, number][] = []
  let sx = 0
  let sy = 0
  let sp = 0
  const largeur = fen.xmax - fen.xmin
  for (const m of res.morceaux) {
    const fh = parId.get(m.haut)!
    const fb = parId.get(m.bas)!
    const k = Math.max(12, Math.ceil((600 * (m.v - m.u)) / largeur))
    for (let i = 0; i <= k; i++) {
      const x = m.u + ((m.v - m.u) * i) / k
      const [yh, yb] = [fh(x), fb(x)]
      if (!Number.isFinite(yh) || !Number.isFinite(yb)) continue
      haut.push([x, yh])
      bas.push([x, yb])
      const q = Math.max(0, yh - yb)
      sx += x * q
      sy += ((yh + yb) / 2) * q
      sp += q
    }
  }
  const centre: [number, number] = sp > 0 ? [sx / sp, sy / sp] : [p[0], p[1]]
  const quels = [...new Set([...res.morceaux.flatMap((m) => [m.haut, m.bas]), ...(res.murs ?? [])])].map((id) => (id === BORD_AXE ? 'l’axe des x' : noms[id]))
  const ex = exacte(res.morceaux)
  return terminer(base, ex?.morceaux ?? res.morceaux, res.total, ex?.latexTotal ?? res.latexTotal, noms, [...haut, ...bas.reverse()], centre, res.de, res.a, `zone entre ${quels.join(', ')}`, ex?.lignes)
}

function terminer(
  base: { rang: number; couleur: string; trait: string },
  morceaux: Morceau[],
  total: number,
  latexTotal: string,
  noms: Record<string, string>,
  contour: [number, number][],
  centre: [number, number],
  u: number,
  v: number,
  quoi: string,
  calcul?: string[],
): AireResolue {
  const decomposition = latexDecomposition(morceaux, noms)
  const ecrit = morceaux.length ? `${texteDecomposition(morceaux, noms)} ` : ''
  return {
    ...base,
    ok: true,
    morceaux,
    total,
    latexTotal,
    latexDecomposition: decomposition,
    noms,
    contour,
    centre,
    u,
    v,
    texte: `A${indice(base.rang)} (${quoi}) : ${ecrit}${texteDeLatex(latexTotal)}`,
    ...(calcul ? { calcul } : {}),
  }
}

const indice = (n: number) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])

/** Étiquette sur le repère : « A_{1} = \frac{9}{2} = 4{,}5 » ; « Écrire l'intégrale » : la décomposition avant la valeur. */
export function latexEtiquette(r: Extract<AireResolue, { ok: true }>, integrale: boolean): string {
  return `A_{${r.rang}} ${integrale && r.latexDecomposition ? `= ${r.latexDecomposition} ` : ''}${r.latexTotal}`
}

/** Étiquette sur le repère : comme `latexEtiquette`, mais « Écrire l'intégrale » avec plusieurs morceaux s'écrit sur plusieurs
 * lignes (un morceau par ligne, puis la valeur) — sur une ligne, trois morceaux dépassaient la largeur du tableau. `lignes` :
 * le LaTeX de chaque ligne (largeur de la boîte). */
export function latexEtiquetteRepere(r: Extract<AireResolue, { ok: true }>, integrale: boolean, calcul = false): { tex: string; lignes: string[] } {
  // « Montrer le calcul » (11/12/2026) : « A₁ = … », puis une ligne par morceau ([G(x)]ᵤᵛ = G(v) − G(u) = …) et la somme.
  if (calcul && r.calcul?.length) {
    const { tex, rangees } = latexAvecCalcul(latexEtiquette(r, false), r.calcul)
    return { tex, lignes: rangees }
  }
  if (!integrale || r.morceaux.length < 2) {
    const tex = latexEtiquette(r, integrale)
    return { tex, lignes: [tex] }
  }
  const i = r.morceaux.map((m) => latexDecomposition([m], r.noms))
  const lignes = [`A_{${r.rang}} = ${i[0]}`, ...i.slice(1).map((t) => `+ ${t}`), r.latexTotal]
  // \textstyle : dans « aligned », chaque ligne est en style display (grands signes ∫) ; ici, la taille du texte.
  const suite = i
    .slice(1)
    .map((t) => `&\\quad \\textstyle + ${t} \\\\`)
    .join(' ')
  return { tex: `\\begin{aligned} A_{${r.rang}} &= \\textstyle ${i[0]} \\\\ ${suite} &\\textstyle ${r.latexTotal} \\end{aligned}`, lignes }
}

/** Morceaux d'une ligne séparés par les « = » du premier niveau (hors accolades). */
function morceauxEgal(l: string): string[] {
  const res: string[] = []
  let p = 0
  let debut = 0
  for (let i = 0; i < l.length; i++) {
    const c = l[i]
    if (c === '{') p++
    else if (c === '}') p--
    else if (p === 0 && l.startsWith(' = ', i)) {
      res.push(l.slice(debut, i))
      debut = i + 3
      i += 2
    }
  }
  res.push(l.slice(debut))
  return res
}

/**
 * Lignes du calcul (« Montrer le calcul », 11/12/2026) en rangées alignées sur « = » : « ∫ₐᵇ f(x) dx = [F(x)]ₐᵇ » puis
 * « = F(b) − F(a) = … » en dessous (deux fois moins large au tableau et au panneau) ; « Aire = … = … » sur une rangée. Chaque
 * case à la taille du texte (\textstyle : « aligned » écrirait les fractions et les ∫ en grand, l'étiquette cacherait l'aire).
 */
export function rangeesCalcul(lignes: string[]): string[] {
  const t = '\\textstyle '
  return lignes.flatMap((l) => {
    const m = morceauxEgal(l)
    if (m.length < 2) return [`&${t}${l}`]
    if (m.length < 4) return [`${t}${m[0]} &${t}= ${m.slice(1).join(' = ')}`]
    // F(b) − F(a) long (deux parenthèses de fractions, …) : le résultat sur sa propre rangée, sinon il sort du panneau.
    if (largeurVisible(m.slice(2).join(' = ')) > 16)
      return [`${t}${m[0]} &${t}= ${m[1]}`, `&${t}= ${m[2]}`, `&${t}= ${m.slice(3).join(' = ')}`]
    return [`${t}${m[0]} &${t}= ${m[1]}`, `&${t}= ${m.slice(2).join(' = ')}`]
  })
}

/** Le calcul au PANNEAU (étroit) : rangées alignées à gauche, « = … » en retrait sous la première (l'alignement sur « = »
 * repousserait tout à droite du panneau). */
export function latexCalculPanneau(lignes: string[]): string {
  const rangees = lignes.flatMap((l) => {
    const m = morceauxEgal(l)
    if (m.length < 3 || largeurVisible(l) <= 24) return [l]
    const suite = largeurVisible(m.slice(2).join(' = ')) > 16 ? m.slice(2) : [m.slice(2).join(' = ')]
    return [`${m[0]} = ${m[1]}`, ...suite.map((x) => `\\qquad = ${x}`)]
  })
  return `\\begin{array}{l} ${rangees.join(' \\\\[2pt] ')} \\end{array}`
}

/** Largeur approchée d'un LaTeX en caractères affichés (une fraction compte pour son plus long étage). */
export function largeurVisible(l: string): number {
  let s = l.replace(/\\(left|right|mathrm|textstyle|text)\b/g, '').replace(/\\[,;!]/g, '').replace(/&/g, '')
  for (let i = 0; i < 5; i++) s = s.replace(/[\^_]\{([^{}]*)\}/g, '$1')
  for (let i = 0; i < 5; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a: string, b: string) => (a.length >= b.length ? a : b))
  return s.replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\s]/g, '').length
}

/** Le calcul en LaTeX (environnement « aligned »). */
export const latexCalcul = (lignes: string[]) => `\\begin{aligned} ${rangeesCalcul(lignes).join(' \\\\ ')} \\end{aligned}`

/** Étiquette du tableau avec le calcul : la valeur (`base`), puis les rangées alignées ; `rangees` : LaTeX de chaque rangée (largeur). */
export function latexAvecCalcul(base: string, lignes: string[]): { tex: string; rangees: string[] } {
  const rangees = rangeesCalcul(lignes)
  return { tex: `\\begin{array}{l} ${base} \\\\ ${latexCalcul(lignes)} \\end{array}`, rangees: [base, ...rangees] }
}

/** « Montrer le calcul » coché (11/12/2026, `primitive.ts`) : les lignes du calcul par une primitive, en texte (« Calcul : ∫ de 0 à 1
 * eˣ dx = [eˣ] de 0 à 1 = e¹ − e⁰ = e − 1 ») ; rien quand la case n'est pas cochée ou sans primitive simple. */
export function notesCalculAire(a: Aire, liste: ElementAnnotation[], page: PageBlanche): string[] {
  if (a.calcul !== true) return []
  let lignes: string[] | undefined
  if (a.mode) {
    const r = resoudreAire(a, liste, page)
    lignes = r.ok ? r.calcul : undefined
  } else {
    const c = liste.find((x): x is Courbe => x.genre === 'courbe' && x.id === a.courbe)
    const r = c ? calculerAireCourbe(c, page, a.a, a.b) : null
    lignes = r?.ok ? r.calcul : undefined
  }
  return (lignes ?? []).map((l) => `Calcul : ${texteDeLatex(l)}`)
}

/** Nom d'un bord en clair (panneau) : « f », « l'axe des x ». */
export const nomBord = (id: string, noms: Record<string, string>) => (id === BORD_AXE ? 'l’axe des x' : noms[id] ?? '?')

// ---------- dessin (canvas des courbes, avant les courbes) ----------

type Ctx = CanvasRenderingContext2D
const clampY = (y: number) => Math.max(-60, Math.min(780, y))

/** Zones des aires entre courbes : remplissage translucide de leur couleur ; bornes en pointillé (entre deux courbes). */
export function peindreAiresCourbes(x: Ctx, elements: ElementAnnotation[], page: PageBlanche, maintenant = Date.now()) {
  const r = repereVue(page)
  for (const a of elements.filter(estAire)) {
    if (!estAireCourbes(a)) continue
    const res = resoudreAire(a, elements, page, maintenant)
    if (!res.ok || res.contour.length < 3) continue
    x.beginPath()
    res.contour.forEach(([u, v], i) => (i === 0 ? x.moveTo(versPxX(u, r), clampY(versPxY(v, r))) : x.lineTo(versPxX(u, r), clampY(versPxY(v, r)))))
    x.closePath()
    x.fillStyle = res.couleur
    x.globalAlpha = 0.38
    x.fill('nonzero')
    x.globalAlpha = 1
    if (a.mode === 'entre') {
      const n = res.contour.length / 2
      x.strokeStyle = res.trait
      x.lineWidth = 3
      x.setLineDash([7, 6])
      for (const [h, b] of [
        [res.contour[0], res.contour[res.contour.length - 1]],
        [res.contour[n - 1], res.contour[n]],
      ]) {
        if (!h || !b) continue
        x.beginPath()
        x.moveTo(versPxX(h[0], r), clampY(versPxY(h[1], r)))
        x.lineTo(versPxX(b[0], r), clampY(versPxY(b[1], r)))
        x.stroke()
      }
      x.setLineDash([])
    }
  }
}
