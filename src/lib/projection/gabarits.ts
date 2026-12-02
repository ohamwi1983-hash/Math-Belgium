/**
 * Gabarits de l'écran blanc (mode projection, planche P2 du 28/11/2026), PUR (aucun React, aucun DOM) :
 * tableau de signes, tableau de variations, arbre de probabilités, diagramme de Venn, droite graduée,
 * tableau statistique, tableau de valeurs.
 *
 * Un gabarit est un ÉLÉMENT de la page blanche (comme une courbe du traceur) : son type, ses réglages (taille),
 * sa place, son échelle et le CONTENU DE SES CASES (texte tapé, jamais une image). Annuler, deux écrans, export
 * annoté et conservation dans le navigateur le traitent comme les autres éléments.
 *
 * `disposer` donne, en px logiques à l'échelle 1, les traits à dessiner et les cases à toucher. Rien n'est jamais
 * calculé à la place de la classe : le gabarit ne remplit ni les produits, ni les totaux, ni les signes.
 *
 * Planche « Nouveaux gabarits » (projection 2, validée le 29/11/2026) : boîte à moustaches (dessinée dès que les cinq
 * nombres TAPÉS sont lisibles et rangés : rien n'est calculé), tableau à double entrée (seule exception décidée par le
 * professeur : totaux CALCULÉS, en gris, marqués « calculé » ; ou « vérifier », ou pas calculés ; vue « probabilités »),
 * cercle trigonométrique (angle tapé ou glissé ; cosinus, sinus, tangente, cotangente ; valeurs exactes à la demande).
 */
import { analyser, enLatex, formaterDecimal } from './calculatrice'
import { reconnaitre } from './traceurEnrichi'

export type TypeGabarit = 'signes' | 'variations' | 'arbre' | 'venn' | 'droite' | 'statistique' | 'valeurs' | 'moustaches' | 'doubleEntree' | 'cercle'

/** Gabarits de la planche « Nouveaux gabarits » : rangés sous un trait, à la fin du menu. */
export const NOUVEAUX_GABARITS: TypeGabarit[] = ['moustaches', 'doubleEntree', 'cercle']

/** Graduations du cercle trigonométrique. */
export type GradCercle = 'aucune' | '30' | '45' | '30-45'
export const GRADS_CERCLE: { v: GradCercle; nom: string }[] = [
  { v: 'aucune', nom: 'aucune' },
  { v: '30', nom: '30°' },
  { v: '45', nom: '45°' },
  { v: '30-45', nom: '30° et 45°' },
]
/** Pas proposés pour l'axe de la boîte à moustaches. */
export const PAS_AXE = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100]

/** Lignes possibles du tableau statistique, dans l'ordre. */
export const LIGNES_STAT = ['valeur', 'effectif', 'cumule', 'frequence', 'frequenceCumulee'] as const
export type LigneStat = (typeof LIGNES_STAT)[number]
export const NOMS_LIGNES_STAT: Record<LigneStat, string> = {
  valeur: 'Valeur',
  effectif: 'Effectif',
  cumule: 'Effectif cumulé',
  frequence: 'Fréquence',
  frequenceCumulee: 'Fréquence cumulée',
}
const DEFAUT_LIGNE_STAT: Record<LigneStat, string> = {
  valeur: 'Valeur x_i',
  effectif: 'Effectif n_i',
  cumule: 'Effectif cumulé',
  frequence: 'Fréquence f_i',
  frequenceCumulee: 'Fréquence cumulée',
}

/** Disposition du tableau statistique : une colonne par valeur (horizontal) ou une ligne par valeur (vertical). */
export type OrientationStat = 'horizontal' | 'vertical'
export const NOMS_ORIENTATION_STAT: Record<OrientationStat, { nom: string; detail: string }> = {
  horizontal: { nom: 'Horizontal', detail: 'une colonne par valeur' },
  vertical: { nom: 'Vertical', detail: 'une ligne par valeur' },
}

/** Réglages de taille (le dernier choix est retenu pour le prochain gabarit, voir `lireReglages`). */
export interface ReglagesGabarit {
  /** Tableau de signes : facteurs (lignes), valeurs qui annulent (colonnes), ligne du produit. */
  facteurs: number
  valeurs: number
  produit: boolean
  /** Tableau de variations : nombre d'intervalles, ligne du signe de la dérivée, ligne du signe de la dérivée
   * seconde (f″, retours du 02/12/2026 ; absente d'une ancienne séance = pas de ligne f″). */
  intervalles: number
  derivee: boolean
  derivee2: boolean
  /** Arbre : niveaux (2 ou 3) et branches par nœud (2 ou 3 ; 3 niveaux × 3 branches = 27 feuilles : refusé). */
  niveaux: number
  branches: number
  /** Venn : 2 ou 3 ensembles. */
  ensembles: number
  /** Droite graduée : de … à …, pas. */
  de: number
  a: number
  pas: number
  /** Tableaux statistique / de valeurs : nombre de colonnes de données. */
  colonnes: number
  lignesStat: Record<LigneStat, boolean>
  total: boolean
  /** Tableau statistique (retours du 02/12/2026) : « horizontal » = une colonne par valeur (la disposition d'avant, et
   * celle d'une ancienne séance) ; « vertical » = une ligne par valeur (les caractéristiques en colonnes). */
  orientationStat: OrientationStat
  /** Tableau de valeurs : 2 lignes (x, f(x)) ou 3 (x, f(x), g(x)). */
  lignesValeurs: number
  /** Boîte à moustaches : axe gradué (de, à, pas) et une ou deux séries. */
  axeDe: number
  axeA: number
  axePas: number
  series: number
  /** Tableau à double entrée : lignes et colonnes de données (2 à 6 chacune). */
  lignesDE: number
  colonnesDE: number
  /** Cercle trigonométrique : graduations. */
  gradCercle: GradCercle
}

export const REGLAGES_DEFAUT: ReglagesGabarit = {
  facteurs: 2,
  valeurs: 2,
  produit: true,
  intervalles: 2,
  derivee: true,
  derivee2: false,
  niveaux: 2,
  branches: 2,
  ensembles: 2,
  de: -5,
  a: 5,
  pas: 1,
  colonnes: 5,
  lignesStat: { valeur: true, effectif: true, cumule: false, frequence: true, frequenceCumulee: false },
  total: true,
  orientationStat: 'horizontal',
  lignesValeurs: 2,
  axeDe: 0,
  axeA: 14,
  axePas: 1,
  series: 1,
  lignesDE: 2,
  colonnesDE: 2,
  gradCercle: '30-45',
}

const borne = (v: unknown, min: number, max: number, defaut: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : defaut)

/** Réglages complets et bornés (lecture tolérante : une donnée abîmée retombe sur la valeur par défaut). */
export function reglagesComplets(r: Partial<ReglagesGabarit> | undefined): ReglagesGabarit {
  const d = REGLAGES_DEFAUT
  const x = r ?? {}
  const niveaux = borne(x.niveaux, 2, 3, d.niveaux)
  const pas = typeof x.pas === 'number' && x.pas > 0 && x.pas <= 1000 ? x.pas : d.pas
  let de = typeof x.de === 'number' && Number.isFinite(x.de) ? x.de : d.de
  let a = typeof x.a === 'number' && Number.isFinite(x.a) ? x.a : d.a
  if (a <= de) [de, a] = [d.de, d.a]
  // Au plus 40 graduations (lisibles) : sinon on revient au réglage par défaut.
  if ((a - de) / pas > 40) [de, a] = [d.de, d.a]
  let axePas = typeof x.axePas === 'number' && x.axePas > 0 && x.axePas <= 1000 ? x.axePas : d.axePas
  let axeDe = typeof x.axeDe === 'number' && Number.isFinite(x.axeDe) ? x.axeDe : d.axeDe
  let axeA = typeof x.axeA === 'number' && Number.isFinite(x.axeA) ? x.axeA : d.axeA
  if (axeA <= axeDe || (axeA - axeDe) / axePas > 40) [axeDe, axeA, axePas] = [d.axeDe, d.axeA, d.axePas]
  const ls = { ...d.lignesStat }
  for (const k of LIGNES_STAT) if (typeof x.lignesStat?.[k] === 'boolean') ls[k] = x.lignesStat[k]
  if (!LIGNES_STAT.some((k) => ls[k])) ls.valeur = true
  return {
    facteurs: borne(x.facteurs, 1, 4, d.facteurs),
    valeurs: borne(x.valeurs, 1, 4, d.valeurs),
    produit: typeof x.produit === 'boolean' ? x.produit : d.produit,
    intervalles: borne(x.intervalles, 1, 4, d.intervalles),
    derivee: typeof x.derivee === 'boolean' ? x.derivee : d.derivee,
    derivee2: typeof x.derivee2 === 'boolean' ? x.derivee2 : d.derivee2,
    niveaux,
    branches: niveaux === 3 ? 2 : borne(x.branches, 2, 3, d.branches),
    ensembles: borne(x.ensembles, 2, 3, d.ensembles),
    de,
    a,
    pas,
    colonnes: borne(x.colonnes, 2, 10, d.colonnes),
    lignesStat: ls,
    total: typeof x.total === 'boolean' ? x.total : d.total,
    orientationStat: x.orientationStat === 'vertical' ? 'vertical' : 'horizontal',
    lignesValeurs: borne(x.lignesValeurs, 2, 3, d.lignesValeurs),
    axeDe,
    axeA,
    axePas,
    series: borne(x.series, 1, 2, d.series),
    lignesDE: borne(x.lignesDE, 2, 6, d.lignesDE),
    colonnesDE: borne(x.colonnesDE, 2, 6, d.colonnesDE),
    gradCercle: GRADS_CERCLE.some((g) => g.v === x.gradCercle) ? (x.gradCercle as GradCercle) : d.gradCercle,
  }
}

/** Intervalle de la droite graduée : bornes en TEXTE (saisie libre : « −2 », « -inf », « +∞ », « 1/2 »). */
export interface IntervalleDroite {
  g: string
  d: string
  /** Crochet ouvert (borne exclue). Une borne infinie est toujours ouverte. */
  gOuvert: boolean
  dOuvert: boolean
}

/** Gabarit posé sur une page blanche (élément d'annotation). */
export interface Gabarit {
  genre: 'gabarit'
  id: string
  type: TypeGabarit
  /** Coin haut gauche, en px de la page (voir `vue.ts`). */
  x: number
  y: number
  /** Échelle (poignées des coins : proportions gardées). */
  k: number
  r: ReglagesGabarit
  /** Contenu des cases (texte tapé, tel quel). Absent = texte par défaut de la case ; '' = vidée. */
  cases: Record<string, string>
  /** Droite graduée : intervalles et façon de les combiner. */
  intervalles?: IntervalleDroite[]
  combinaison?: 'reunion' | 'intersection'
  /** Tableau à double entrée : vue (effectifs / probabilités), totaux (calculés / à vérifier / pas calculés), écriture des
   * probabilités (fraction / décimal). Absents = effectifs, calculés, fraction. */
  vueDE?: 'effectifs' | 'probabilites'
  totaux?: 'calcules' | 'verifier' | 'aucun'
  formatProba?: 'fraction' | 'decimal'
  /** Cercle trigonométrique : angle TAPÉ (texte, vide = pas encore placé), unité, ce qui est montré. */
  angle?: string
  unite?: 'deg' | 'rad'
  voir?: Partial<VoirCercle>
  /** Cercle réduit pour tenir dans la page quand on coche tangente / cotangente (et tableau statistique tourné,
   * `tournerStat`) : échelle choisie par le professeur
   * (`kVoulu`) et échelle posée par la réduction (`kAuto`) — décocher fait regrandir le cercle jusqu'à `kVoulu`, tant
   * que le professeur n'a pas changé la taille lui-même (`k` ≠ `kAuto`). */
  kVoulu?: number
  kAuto?: number
}

/** Ce que montre le cercle trigonométrique (cases à cocher de son panneau). */
export interface VoirCercle {
  cos: boolean
  sin: boolean
  tan: boolean
  cot: boolean
  /** Point symétrique M′ (angle associé du premier quadrant). */
  associe: boolean
  /** Valeurs exactes écrites dans les cases de lecture (pour corriger ; décoché d'office). */
  exactes: boolean
}
export const VOIR_DEFAUT: VoirCercle = { cos: true, sin: true, tan: false, cot: false, associe: false, exactes: false }
export const voirCercle = (g: Pick<Gabarit, 'voir'>): VoirCercle => {
  const v = { ...VOIR_DEFAUT }
  for (const k of Object.keys(v) as (keyof VoirCercle)[]) if (typeof g.voir?.[k] === 'boolean') v[k] = g.voir[k]!
  return v
}

export const NOMS_GABARITS: Record<TypeGabarit, string> = {
  signes: 'Tableau de signes',
  variations: 'Tableau de variations',
  arbre: 'Arbre de probabilités',
  venn: 'Diagramme de Venn',
  droite: 'Droite graduée',
  statistique: 'Tableau statistique',
  valeurs: 'Tableau de valeurs',
  moustaches: 'Boîte à moustaches',
  doubleEntree: 'Tableau à double entrée',
  cercle: 'Cercle trigonométrique',
}
export const TYPES_GABARITS = Object.keys(NOMS_GABARITS) as TypeGabarit[]

// ---------- symboles de concavité (retours du 02/12/2026) ----------

/** Convexe ∪, concave ∩ et les quatre flèches de croissance courbées du tableau de variations. */
export type SymboleVariation =
  | 'convexe'
  | 'concave'
  | 'croissanteConvexe'
  | 'croissanteConcave'
  | 'decroissanteConvexe'
  | 'decroissanteConcave'
  // Flèches en S : la courbure CHANGE en passant par un point d'inflexion (ajout du professeur, 02/12/2026).
  | 'croissanteConcaveConvexe'
  | 'croissanteConvexeConcave'
  | 'decroissanteConcaveConvexe'
  | 'decroissanteConvexeConcave'

/**
 * Les dix symboles, dans l'ordre du petit clavier : `texte` = ce que la touche écrit dans la case (et ce que le
 * professeur voit dans le champ), `nom` = libellé lu (touche, lecteur d'écran), `latex` = écriture de repli (attribut
 * `data-tex`) — le dessin, lui, est un SVG (`cheminsSymbole`), lisible de loin, à l'écran comme à l'export.
 */
export const SYMBOLES_VARIATION: { s: SymboleVariation; texte: string; nom: string; latex: string }[] = [
  { s: 'convexe', texte: '∪', nom: 'convexe (∪)', latex: '\\cup' },
  { s: 'concave', texte: '∩', nom: 'concave (∩)', latex: '\\cap' },
  { s: 'croissanteConvexe', texte: '↗ convexe', nom: 'croissante et convexe', latex: '\\nearrow_{\\cup}' },
  { s: 'croissanteConcave', texte: '↗ concave', nom: 'croissante et concave', latex: '\\nearrow_{\\cap}' },
  { s: 'decroissanteConvexe', texte: '↘ convexe', nom: 'décroissante et convexe', latex: '\\searrow_{\\cup}' },
  { s: 'decroissanteConcave', texte: '↘ concave', nom: 'décroissante et concave', latex: '\\searrow_{\\cap}' },
  { s: 'croissanteConcaveConvexe', texte: '↗ concave puis convexe', nom: 'croissante, concave puis convexe', latex: '\\nearrow_{\\cap\\cup}' },
  { s: 'croissanteConvexeConcave', texte: '↗ convexe puis concave', nom: 'croissante, convexe puis concave', latex: '\\nearrow_{\\cup\\cap}' },
  { s: 'decroissanteConcaveConvexe', texte: '↘ concave puis convexe', nom: 'décroissante, concave puis convexe', latex: '\\searrow_{\\cap\\cup}' },
  { s: 'decroissanteConvexeConcave', texte: '↘ convexe puis concave', nom: 'décroissante, convexe puis concave', latex: '\\searrow_{\\cup\\cap}' },
]
const SYMBOLE = Object.fromEntries(SYMBOLES_VARIATION.map((x) => [x.s, x])) as Record<SymboleVariation, (typeof SYMBOLES_VARIATION)[number]>

/**
 * Symbole de concavité tapé dans une case (null sinon). Mots courts acceptés (documentés) :
 * - « ∪ » ou « cvx » = convexe, « ∩ » ou « ccv » = concave, précédés au besoin d'un signe (« + ∪ », « −ccv » : le signe de
 *   f″ et la concavité dans la même case) ;
 * - flèche courbée : « ↗ » ou « / » (croissante), « ↘ » ou « \ » (décroissante), puis « ∪ », « cvx », « convexe »,
 *   « ∩ », « ccv » ou « concave » : « /cvx », « \ccv », « ↗ convexe » (ce qu'écrit la touche du clavier) ;
 * - flèche en S (la courbure change au point d'inflexion) : deux mots de courbure DIFFÉRENTS, dans l'ordre, séparés au
 *   besoin par une espace, « - » ou « puis » : « /ccv cvx », « \cvx-ccv », « ↗∩∪ », « ↘ convexe puis concave ».
 * Les mots seuls « convexe », « croissante convexe »… restent du TEXTE (on peut toujours les écrire en toutes lettres).
 */
export function lireSymbole(saisie: string): { signe: '' | '+' | '-'; s: SymboleVariation } | null {
  const t = saisie.replace(/[−–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase()
  if (!t) return null
  const seul = /^([+-]?)\s*(∪|∩|cvx|ccv)$/.exec(t)
  if (seul) return { signe: seul[1] as '' | '+' | '-', s: seul[2] === '∪' || seul[2] === 'cvx' ? 'convexe' : 'concave' }
  const fleche = /^(↗|\/|↘|\\)\s*(∪|∩|cvx|ccv|convexe|concave)(?:\s*(?:puis|-)?\s*(∪|∩|cvx|ccv|convexe|concave))?$/.exec(t)
  if (!fleche) return null
  const monte = fleche[1] === '↗' || fleche[1] === '/'
  const estConvexe = (m: string) => m === '∪' || m === 'cvx' || m === 'convexe'
  const convexe = estConvexe(fleche[2])
  if (fleche[3] !== undefined) {
    // Même courbure deux fois : ce n'est pas une flèche en S (on laisse le texte tel quel).
    if (estConvexe(fleche[3]) === convexe) return null
    return { signe: '', s: monte ? (convexe ? 'croissanteConvexeConcave' : 'croissanteConcaveConvexe') : convexe ? 'decroissanteConvexeConcave' : 'decroissanteConcaveConvexe' }
  }
  return { signe: '', s: monte ? (convexe ? 'croissanteConvexe' : 'croissanteConcave') : convexe ? 'decroissanteConvexe' : 'decroissanteConcave' }
}

/** Libellé lu d'un symbole (« croissante et convexe »). */
export const nomSymbole = (s: SymboleVariation) => SYMBOLE[s].nom

/**
 * Dessin d'un symbole dans un carré de 48 × 48 (SVG, trait épais à bouts ronds, `currentColor`) : `trait` = chemin
 * tracé, `pointe` = triangle plein de la flèche (flèches seulement). Les quatre flèches se distinguent par leur FORME
 * (jamais la couleur seule) : la courbe part à plat et finit raide (croissante convexe, décroissante concave) ou part
 * raide et finit à plat (croissante concave, décroissante convexe). Les quatre flèches en S (Bézier cubique) changent de
 * courbure au milieu : `inflexion` = ce point (petit rond creux posé sur la courbe) ; elles vont raide → à plat → raide
 * (croissante concave puis convexe, décroissante convexe puis concave) ou à plat → raide → à plat (les deux autres).
 */
export function cheminsSymbole(s: SymboleVariation): { trait: string; pointe?: string; inflexion?: [number, number] } {
  if (s === 'convexe') return { trait: 'M 12 8 V 24 A 12 12 0 0 0 36 24 V 8' }
  if (s === 'concave') return { trait: 'M 12 40 V 24 A 12 12 0 0 1 36 24 V 40' }
  const f = (v: number) => String(Math.round(v * 10) / 10)
  const L = 14
  const demi = 7.5
  /** Pointe au bout (x1, y1), dans le sens (point de contrôle → bout) ; le trait s'arrête DANS la pointe (son bout rond
   * ne la dépasse jamais). */
  const pointe = (cx: number, cy: number, x1: number, y1: number) => {
    const n = Math.hypot(x1 - cx, y1 - cy)
    const [ux, uy] = [(x1 - cx) / n, (y1 - cy) / n]
    const [bx, by] = [x1 - ux * L, y1 - uy * L]
    return {
      fin: `${f(x1 - ux * (L - 4))} ${f(y1 - uy * (L - 4))}`,
      pointe: `M ${f(bx - uy * demi)} ${f(by + ux * demi)} L ${x1} ${y1} L ${f(bx + uy * demi)} ${f(by - ux * demi)} Z`,
    }
  }
  // Flèches en S : départ, deux points de contrôle (Bézier cubique), arrivée.
  const enS: Partial<Record<SymboleVariation, number[]>> = {
    croissanteConcaveConvexe: [5, 43, 9, 14, 39, 34, 43, 5],
    croissanteConvexeConcave: [4, 43, 34, 43, 14, 5, 44, 5],
    decroissanteConcaveConvexe: [4, 5, 34, 5, 14, 43, 44, 43],
    decroissanteConvexeConcave: [5, 5, 9, 34, 39, 14, 43, 43],
  }
  const c = enS[s]
  if (c) {
    const [x0, y0, ax, ay, bx, by, x1, y1] = c
    const p = pointe(bx, by, x1, y1)
    return { trait: `M ${x0} ${y0} C ${ax} ${ay} ${bx} ${by} ${p.fin}`, pointe: p.pointe, inflexion: [(x0 + 3 * ax + 3 * bx + x1) / 8, (y0 + 3 * ay + 3 * by + y1) / 8] }
  }
  // Départ, point de contrôle (courbe de Bézier quadratique), arrivée (pointe de la flèche).
  const geo: Record<string, [number, number, number, number, number, number]> = {
    croissanteConvexe: [5, 43, 37, 42, 41, 6],
    croissanteConcave: [5, 43, 7, 9, 43, 7],
    decroissanteConvexe: [5, 5, 7, 39, 43, 41],
    decroissanteConcave: [5, 5, 37, 6, 41, 42],
  }
  const [x0, y0, cx, cy, x1, y1] = geo[s]
  const p = pointe(cx, cy, x1, y1)
  return { trait: `M ${x0} ${y0} Q ${cx} ${cy} ${p.fin}`, pointe: p.pointe }
}

/** « P.I. » (point d'inflexion), seul ou après une valeur (« 2 P.I. », « 2 (P.I.) »). */
const POINT_INFLEXION = /^(.*?)\s*\(?\s*p\.\s?i\.?\s*\)?$/i

// ---------- saisie d'une case → LaTeX ----------

const MOTS_LATEX = new Set(['sin', 'cos', 'tan', 'ln', 'log', 'sqrt', 'frac', 'dfrac', 'overline', 'infty', 'text', 'mathrm', 'left', 'right', 'nearrow', 'searrow'])

/**
 * Texte d'une case → LaTeX affiché (KaTeX). Jamais d'erreur : ce qui n'est pas reconnu est écrit tel quel.
 * - signes du tableau : « + », « − », « 0 », « ‖ » (ou « | », « || »), « ↗ » « ↘ » ;
 * - symboles de concavité (∪, ∩, flèches courbées : `lireSymbole`) : écriture de repli (le gabarit les DESSINE) ;
 * - « P.I. » (point d'inflexion), seul ou après une valeur : \text{P.I.} ;
 * - « −∞ », « -inf », « +oo » ; « non A » ou « !A » → Ā ;
 * - expression (« x+3 », « (x−1)(x+3) », « 0,25 », « 1/2 ») : parseur de la calculatrice (fraction, virgule) ;
 * - sinon : texte (mots en `\text{…}`, indices « x_i » gardés).
 */
export function saisieVersLatex(saisie: string): string {
  const t = saisie.replace(/[−–—]/g, '-').trim()
  if (!t) return ''
  if (t === '+' || t === '-') return t
  if (/^(‖|\|\||\|)$/.test(t)) return '\\|'
  if (t === '↗' || t === '/') return '\\nearrow'
  if (t === '↘' || t === '\\') return '\\searrow'
  const sym = lireSymbole(t)
  if (sym) return `${sym.signe}${sym.signe ? '\\,' : ''}${SYMBOLE[sym.s].latex}`
  const pi = POINT_INFLEXION.exec(t)
  if (pi) return `${pi[1].trim() ? `${saisieVersLatex(pi[1])}\\ ` : ''}\\text{P.I.}`
  const inf = /^([+-]?)\s*(∞|inf(ini)?|oo)$/i.exec(t)
  if (inf) return `${inf[1] || '+'}\\infty`
  const non = /^(?:non\s+|!)([A-Za-z])$/i.exec(t)
  if (non) return `\\overline{${non[1]}}`
  if (/^[A-Za-z]$/.test(t)) return t
  try {
    const arbre = analyser(t, { variable: true })
    return enLatex(arbre, 'rad', { fractions: true }).replace(/\\dfrac/g, '\\frac')
  } catch {
    // Texte libre : mots en \text{…}, le reste échappé.
  }
  return t
    .replace(/[\\#$%&{}~^]/g, (c) => (c === '^' ? '^' : c === '\\' ? '' : `\\${c}`))
    .replace(/([A-Za-zÀ-ÿ]{2,})/g, (m) => (MOTS_LATEX.has(m) ? m : `\\text{${m}}`))
    .replace(/,/g, '{,}')
    .replace(/\s+/g, '\\ ')
}

// ---------- disposition ----------

export type Forme =
  | { f: 'ligne'; x1: number; y1: number; x2: number; y2: number; ep?: number; pointille?: boolean; couleur?: string; tirets?: string; rond?: boolean }
  | { f: 'rect'; x: number; y: number; w: number; h: number; fond?: string; opacite?: number; bord?: string; ep?: number; rx?: number }
  | { f: 'cercle'; cx: number; cy: number; r: number; bord: string; fond?: string; ep?: number }
  | { f: 'chemin'; d: string; bord?: string; fond?: string; ep?: number; tirets?: string; rond?: boolean }
  | { f: 'texte'; x: number; y: number; t: string; taille: number; couleur?: string; gras?: boolean; ancre?: 'start' | 'middle' | 'end'; police?: 'mono' | 'sans' }

/** Case à toucher : rectangle (px à l'échelle 1), texte par défaut, nom lisible (clavier, lecteur d'écran). */
export interface CaseGabarit {
  id: string
  x: number
  y: number
  w: number
  h: number
  defaut?: string
  /** Nom lisible : « x − 1 sous −3 ». */
  nom: string
  /** Case vide hachurée (« reste à remplir », jamais exportée) ; case de probabilité : pointillé tant qu'elle est vide. */
  hachuree?: boolean
  pointillee?: boolean
  /** Fond blanc (la case recouvre un trait : « 0 » posé sur la barre verticale). */
  fond?: boolean
  taille?: number
  couleur?: string
  /** LaTeX imposé (valeur CALCULÉE par le gabarit, étiquette) au lieu du texte tapé. */
  latex?: string
  /** Valeur calculée : gris italique, petit « calculé » dans le coin. */
  calcule?: boolean
  /** Étiquette seulement : pas de clavier, hors de l'ordre des cases. */
  inerte?: boolean
  /** Couleur de fond (en-têtes du tableau à double entrée). */
  teinte?: string
}

/** Poignée à glisser (point M du cercle trigonométrique) : position et centre du cercle, px à l'échelle 1. */
export interface PoigneeGabarit {
  id: string
  x: number
  y: number
  cx: number
  cy: number
  nom: string
}

export interface Disposition {
  w: number
  h: number
  formes: Forme[]
  cases: CaseGabarit[]
  poignees?: PoigneeGabarit[]
}

const TRAIT = '#33434f'

/** Texte d'une case (contenu tapé, sinon texte par défaut). */
export function texteCase(g: Pick<Gabarit, 'cases'>, c: Pick<CaseGabarit, 'id' | 'defaut'>): string {
  const v = g.cases[c.id]
  return v === undefined ? (c.defaut ?? '') : v
}

function nomLisible(g: Gabarit, id: string, repli: string): string {
  const t = g.cases[id]
  return t && t.trim() ? t.trim().replace(/-/g, '−') : repli
}

function tableauSignes(g: Gabarit): Disposition {
  const { facteurs: n, valeurs: m, produit } = g.r
  const LAB = 230
  const V = 78
  const S = 104
  const H = 72
  const lignes = 1 + n + (produit ? 1 : 0)
  const w = LAB + (m + 2) * V + (m + 1) * S
  const h = lignes * H
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  // Abscisse du centre de la colonne de la valeur j (0 = −∞, m + 1 = +∞) et de la colonne du signe j (0…m).
  const xV = (j: number) => LAB + j * (V + S) + V / 2
  formes.push({ f: 'rect', x: 0, y: 0, w, h, bord: TRAIT, ep: 2.5, fond: '#fff' })
  formes.push({ f: 'ligne', x1: LAB, y1: 0, x2: LAB, y2: h, ep: 2.5 })
  for (let i = 1; i < lignes; i++) formes.push({ f: 'ligne', x1: 0, y1: i * H, x2: w, y2: i * H, ep: i === 1 ? 3.5 : 2 })
  for (let j = 1; j <= m; j++) formes.push({ f: 'ligne', x1: xV(j), y1: H, x2: xV(j), y2: h, ep: 2 })
  const valeur = (j: number) => (j === 0 ? '−∞' : j === m + 1 ? '+∞' : nomLisible(g, `v${j}`, `la valeur ${j}`))
  cases.push({ id: 'x', x: 0, y: 0, w: LAB, h: H, defaut: 'x', nom: 'en-tête de la colonne de gauche' })
  for (let j = 0; j <= m + 1; j++) cases.push({ id: `v${j}`, x: xV(j) - V / 2, y: 0, w: V, h: H, defaut: j === 0 ? '−∞' : j === m + 1 ? '+∞' : undefined, nom: `valeur ${j === 0 ? 'de gauche' : j === m + 1 ? 'de droite' : j}` })
  for (let i = 1; i < lignes; i++) {
    const y = i * H
    const estProduit = produit && i === lignes - 1
    const nomLigne = nomLisible(g, `l${i}`, estProduit ? 'ligne du produit' : `facteur ${i}`)
    cases.push({ id: `l${i}`, x: 0, y, w: LAB, h: H, nom: `nom de la ligne ${i}`, taille: 27 })
    // Case du signe : tout l'intervalle entre deux barres, sauf la place des « 0 » / « ‖ » posés sur les barres.
    for (let j = 0; j <= m; j++) {
      const x1 = j === 0 ? LAB + 6 : xV(j) + 30
      const x2 = j === m ? w - 6 : xV(j + 1) - 30
      cases.push({ id: `s${i}-${j}`, x: x1, y: y + 4, w: x2 - x1, h: H - 8, nom: `${nomLigne}, entre ${valeur(j)} et ${valeur(j + 1)}`, hachuree: true })
    }
    for (let j = 1; j <= m; j++) cases.push({ id: `z${i}-${j}`, x: xV(j) - 26, y: y + 12, w: 52, h: H - 24, nom: `${nomLigne}, sous ${valeur(j)}`, fond: true })
  }
  return { w, h, formes, cases }
}

function tableauVariations(g: Gabarit): Disposition {
  const { intervalles: k, derivee, derivee2 } = g.r
  const LAB = 160
  const V = 96
  const S = 130
  const HT = 66
  const HF = 160
  const w = LAB + (k + 1) * V + k * S
  const h = HT + (derivee ? HT : 0) + (derivee2 ? HT : 0) + HF
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const xV = (j: number) => LAB + j * (V + S) + V / 2
  const xS = (j: number) => LAB + j * (V + S) + V + S / 2
  formes.push({ f: 'rect', x: 0, y: 0, w, h, bord: TRAIT, ep: 2.5, fond: '#fff' })
  formes.push({ f: 'ligne', x1: LAB, y1: 0, x2: LAB, y2: h, ep: 2.5 })
  formes.push({ f: 'ligne', x1: 0, y1: HT, x2: w, y2: HT, ep: 3.5 })
  if (derivee) formes.push({ f: 'ligne', x1: 0, y1: 2 * HT, x2: w, y2: 2 * HT, ep: 2 })
  // Ligne de f″ (retours du 02/12/2026) : sous celle de f′ (ou sous x), même dessin. Sans elle, rien ne change.
  if (derivee2) formes.push({ f: 'ligne', x1: 0, y1: (derivee ? 3 : 2) * HT, x2: w, y2: (derivee ? 3 : 2) * HT, ep: 2 })
  const valeur = (j: number) => nomLisible(g, `v${j}`, j === 0 ? 'la valeur de gauche' : j === k ? 'la valeur de droite' : `la valeur ${j}`)
  cases.push({ id: 'x', x: 0, y: 0, w: LAB, h: HT, defaut: 'x', nom: 'en-tête de la colonne de gauche' })
  for (let j = 0; j <= k; j++) cases.push({ id: `v${j}`, x: xV(j) - V / 2, y: 0, w: V, h: HT, defaut: j === 0 ? '−∞' : j === k ? '+∞' : undefined, nom: `valeur ${j === 0 ? 'de gauche' : j === k ? 'de droite' : j}` })
  let y = HT
  if (derivee) {
    for (let j = 1; j < k; j++) formes.push({ f: 'ligne', x1: xV(j), y1: y, x2: xV(j), y2: y + HT, ep: 2 })
    cases.push({ id: 'ld', x: 0, y, w: LAB, h: HT, defaut: "f'(x)", nom: 'nom de la ligne du signe' })
    for (let j = 0; j < k; j++) cases.push({ id: `d-${j}`, x: xS(j) - S / 2, y, w: S, h: HT, nom: `signe entre ${valeur(j)} et ${valeur(j + 1)}`, hachuree: true })
    for (let j = 1; j < k; j++) cases.push({ id: `dz-${j}`, x: xV(j) - 26, y: y + 10, w: 52, h: HT - 20, nom: `signe sous ${valeur(j)}`, fond: true })
    y += HT
  }
  if (derivee2) {
    for (let j = 1; j < k; j++) formes.push({ f: 'ligne', x1: xV(j), y1: y, x2: xV(j), y2: y + HT, ep: 2 })
    cases.push({ id: 'ld2', x: 0, y, w: LAB, h: HT, defaut: "f''(x)", nom: 'nom de la ligne du signe de la dérivée seconde' })
    for (let j = 0; j < k; j++) cases.push({ id: `d2-${j}`, x: xS(j) - S / 2, y, w: S, h: HT, nom: `signe de f″ entre ${valeur(j)} et ${valeur(j + 1)}`, hachuree: true })
    for (let j = 1; j < k; j++) cases.push({ id: `d2z-${j}`, x: xV(j) - 26, y: y + 10, w: 52, h: HT - 20, nom: `signe de f″ sous ${valeur(j)}`, fond: true })
    y += HT
  }
  cases.push({ id: 'lf', x: 0, y, w: LAB, h: HF, defaut: 'f(x)', nom: 'nom de la ligne des variations' })
  for (let j = 0; j <= k; j++) {
    cases.push({ id: `fh-${j}`, x: xV(j) - V / 2, y: y + 6, w: V, h: 52, nom: `valeur en haut sous ${valeur(j)}` })
    cases.push({ id: `fb-${j}`, x: xV(j) - V / 2, y: y + HF - 58, w: V, h: 52, nom: `valeur en bas sous ${valeur(j)}` })
  }
  for (let j = 0; j < k; j++) cases.push({ id: `fl-${j}`, x: xS(j) - S / 2 + 8, y: y + 40, w: S - 16, h: HF - 80, nom: `flèche entre ${valeur(j)} et ${valeur(j + 1)}`, hachuree: true, taille: 52 })
  // Avec f″ : une case à mi-hauteur sous chaque valeur intérieure (point d'inflexion : valeur, « P.I. »).
  if (derivee2) for (let j = 1; j < k; j++) cases.push({ id: `fm-${j}`, x: xV(j) - V / 2, y: y + HF / 2 - 21, w: V, h: 42, nom: `valeur à mi-hauteur sous ${valeur(j)} (point d'inflexion)`, taille: 24 })
  return { w, h, formes, cases }
}

/** Noms par défaut des événements d'un niveau de l'arbre. */
function nomsNiveau(niveau: number, branches: number): string[] {
  const lettres = ['A', 'B', 'C'][niveau - 1]
  if (branches === 2) return [lettres, `non ${lettres}`]
  return niveau === 1 ? ['A', 'B', 'C'] : niveau === 2 ? ['D', 'E', 'F'] : ['G', 'H', 'I']
}

function arbre(g: Gabarit): Disposition {
  const N = g.r.niveaux
  const B = g.r.branches
  const feuilles = Math.pow(B, N)
  const esp = Math.min(118, 660 / feuilles)
  const L = N === 2 ? 270 : 220
  const X0 = 24
  const NOEUD = 76
  const PROD = 130
  const w = X0 + N * L + NOEUD / 2 + 24 + PROD
  const h = feuilles * esp
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  // Ordonnée d'un nœud : milieu de ses feuilles.
  type Noeud = { niveau: number; rang: number; y: number; chemin: number[] }
  const noeuds: Noeud[] = [{ niveau: 0, rang: 0, y: h / 2, chemin: [] }]
  for (let n = 1; n <= N; n++) {
    const parNoeud = Math.pow(B, N - n)
    for (let r = 0; r < Math.pow(B, n); r++) noeuds.push({ niveau: n, rang: r, y: (r * parNoeud + parNoeud / 2) * esp, chemin: [] })
  }
  const xN = (n: number) => X0 + n * L
  for (const nd of noeuds) {
    if (nd.niveau === 0) continue
    const parent = noeuds.find((p) => p.niveau === nd.niveau - 1 && p.rang === Math.floor(nd.rang / B))!
    const x1 = nd.niveau === 1 ? X0 : xN(nd.niveau - 1) + NOEUD / 2 - 4
    const x2 = xN(nd.niveau) - NOEUD / 2 + 4
    formes.push({ f: 'ligne', x1, y1: parent.y, x2, y2: nd.y, ep: 3 })
    const id = `${nd.niveau}-${nd.rang}`
    const noms = nomsNiveau(nd.niveau, B)
    cases.push({ id: `n${id}`, x: xN(nd.niveau) - NOEUD / 2, y: nd.y - 26, w: NOEUD, h: 52, defaut: noms[nd.rang % B], nom: `événement ${noms[nd.rang % B]} (niveau ${nd.niveau})`, taille: 30 })
    // Case de probabilité au milieu de la branche, un peu au-dessus (branche du haut) ou en dessous.
    const mx = (x1 + x2) / 2
    const my = (parent.y + nd.y) / 2
    const haut = nd.y < parent.y || (nd.y === parent.y && nd.rang % B === 0)
    cases.push({ id: `p${id}`, x: mx - 46, y: haut ? my - 50 : my + 4, w: 92, h: 44, nom: `probabilité de la branche vers ${nomLisible(g, `n${id}`, noms[nd.rang % B])} (niveau ${nd.niveau})`, pointillee: true, fond: true, taille: 24 })
    if (nd.niveau === N) cases.push({ id: `f${id}`, x: xN(N) + NOEUD / 2 + 24, y: nd.y - 22, w: PROD, h: 44, nom: `produit de la feuille ${nd.rang + 1}`, pointillee: true, taille: 22, couleur: '#33434f' })
  }
  formes.push({ f: 'cercle', cx: X0, cy: h / 2, r: 5, bord: TRAIT, fond: TRAIT, ep: 2 })
  return { w, h, formes, cases }
}

const COULEURS_VENN = ['#1d52a8', '#b65c1f', '#2f7a4f']
const FONDS_VENN = ['rgb(29 82 168 / 0.06)', 'rgb(182 92 31 / 0.06)', 'rgb(47 122 79 / 0.06)']

function venn(g: Gabarit): Disposition {
  const trois = g.r.ensembles === 3
  const w = 560
  const h = trois ? 470 : 390
  const formes: Forme[] = [{ f: 'rect', x: 2, y: 2, w: w - 4, h: h - 4, bord: TRAIT, ep: 3, fond: '#fff' }]
  const cases: CaseGabarit[] = []
  formes.push({ f: 'texte', x: 28, y: 44, t: 'Ω', taille: 28, couleur: TRAIT })
  const noms = ['A', 'B', 'C']
  const nom = (i: number) => nomLisible(g, `e${i}`, noms[i])
  if (!trois) {
    const c = [
      [205, 200],
      [355, 200],
    ]
    const R = 132
    c.forEach(([cx, cy], i) => formes.push({ f: 'cercle', cx, cy, r: R, bord: COULEURS_VENN[i], fond: FONDS_VENN[i], ep: 3 }))
    cases.push({ id: 'e0', x: 92, y: 40, w: 70, h: 46, defaut: 'A', nom: 'nom du premier ensemble', couleur: COULEURS_VENN[0], taille: 30 })
    cases.push({ id: 'e1', x: 398, y: 40, w: 70, h: 46, defaut: 'B', nom: 'nom du deuxième ensemble', couleur: COULEURS_VENN[1], taille: 30 })
    cases.push({ id: 'z10', x: 104, y: 174, w: 92, h: 52, nom: `${nom(0)} seul` })
    cases.push({ id: 'z11', x: 238, y: 174, w: 84, h: 52, nom: `${nom(0)} et ${nom(1)}` })
    cases.push({ id: 'z01', x: 364, y: 174, w: 92, h: 52, nom: `${nom(1)} seul` })
    cases.push({ id: 'z00', x: 462, y: 322, w: 84, h: 52, nom: `ni ${nom(0)} ni ${nom(1)}` })
  } else {
    const c = [
      [215, 175],
      [345, 175],
      [280, 288],
    ]
    const R = 118
    c.forEach(([cx, cy], i) => formes.push({ f: 'cercle', cx, cy, r: R, bord: COULEURS_VENN[i], fond: FONDS_VENN[i], ep: 3 }))
    cases.push({ id: 'e0', x: 84, y: 34, w: 70, h: 46, defaut: 'A', nom: 'nom du premier ensemble', couleur: COULEURS_VENN[0], taille: 30 })
    cases.push({ id: 'e1', x: 406, y: 34, w: 70, h: 46, defaut: 'B', nom: 'nom du deuxième ensemble', couleur: COULEURS_VENN[1], taille: 30 })
    cases.push({ id: 'e2', x: 372, y: 400, w: 70, h: 46, defaut: 'C', nom: 'nom du troisième ensemble', couleur: COULEURS_VENN[2], taille: 30 })
    const z = (id: string, x: number, y: number, n: string) => cases.push({ id, x: x - 38, y: y - 24, w: 76, h: 48, nom: n })
    z('z100', 165, 140, `${nom(0)} seul`)
    z('z010', 395, 140, `${nom(1)} seul`)
    z('z001', 280, 350, `${nom(2)} seul`)
    z('z110', 280, 125, `${nom(0)} et ${nom(1)} seulement`)
    z('z101', 210, 265, `${nom(0)} et ${nom(2)} seulement`)
    z('z011', 350, 265, `${nom(1)} et ${nom(2)} seulement`)
    z('z111', 280, 218, `${nom(0)}, ${nom(1)} et ${nom(2)}`)
    z('z000', 505, 420, `aucun des trois`)
  }
  return { w, h, formes, cases }
}

function tableauLignes(g: Gabarit, lignes: { id: string; defaut: string }[], LAB: number, C: number, H: number, total: boolean): Disposition {
  const n = g.r.colonnes
  const T = total ? 110 : 0
  const w = LAB + n * C + T
  const h = lignes.length * H
  const formes: Forme[] = [{ f: 'rect', x: 0, y: 0, w, h, bord: TRAIT, ep: 2.5, fond: '#fff' }]
  formes.push({ f: 'ligne', x1: LAB, y1: 0, x2: LAB, y2: h, ep: 2.5 })
  for (let j = 1; j < n; j++) formes.push({ f: 'ligne', x1: LAB + j * C, y1: 0, x2: LAB + j * C, y2: h, ep: 1.6 })
  if (total) formes.push({ f: 'ligne', x1: LAB + n * C, y1: 0, x2: LAB + n * C, y2: h, ep: 2.5 })
  for (let i = 1; i < lignes.length; i++) formes.push({ f: 'ligne', x1: 0, y1: i * H, x2: w, y2: i * H, ep: i === 1 ? 3 : 1.6 })
  const cases: CaseGabarit[] = []
  lignes.forEach((l, i) => {
    const nomLigne = nomLisible(g, `l-${l.id}`, l.defaut)
    cases.push({ id: `l-${l.id}`, x: 0, y: i * H, w: LAB, h: H, defaut: l.defaut, nom: `nom de la ligne ${i + 1}`, taille: 24 })
    for (let j = 0; j < n; j++) cases.push({ id: `c-${l.id}-${j}`, x: LAB + j * C, y: i * H, w: C, h: H, nom: `${nomLigne}, colonne ${j + 1}`, hachuree: i > 0, taille: 26 })
    if (total) cases.push({ id: `t-${l.id}`, x: LAB + n * C, y: i * H, w: T, h: H, defaut: i === 0 ? 'Total' : undefined, nom: `${nomLigne}, total`, hachuree: i > 0, taille: 26 })
  })
  return { w, h, formes, cases }
}

/**
 * Tableau statistique VERTICAL (retours du 02/12/2026) : une ligne par valeur, les caractéristiques (valeur, effectif…)
 * en colonnes, « Total » en bas. MÊMES identifiants de cases que la disposition horizontale (`l-…` = nom de la
 * caractéristique, `c-…-j` = valeur j, `t-…` = total) : tourner le tableau transpose ce qui est tapé sans rien recopier.
 */
function tableauColonnes(g: Gabarit, lignes: { id: string; defaut: string }[], C: number, HE: number, H: number, total: boolean): Disposition {
  const n = g.r.colonnes
  const w = lignes.length * C
  const hT = total ? H : 0
  const h = HE + n * H + hT
  const formes: Forme[] = [{ f: 'rect', x: 0, y: 0, w, h, bord: TRAIT, ep: 2.5, fond: '#fff' }]
  formes.push({ f: 'ligne', x1: 0, y1: HE, x2: w, y2: HE, ep: 2.5 })
  for (let j = 1; j < n; j++) formes.push({ f: 'ligne', x1: 0, y1: HE + j * H, x2: w, y2: HE + j * H, ep: 1.6 })
  if (total) formes.push({ f: 'ligne', x1: 0, y1: HE + n * H, x2: w, y2: HE + n * H, ep: 2.5 })
  for (let i = 1; i < lignes.length; i++) formes.push({ f: 'ligne', x1: i * C, y1: 0, x2: i * C, y2: h, ep: i === 1 ? 3 : 1.6 })
  const cases: CaseGabarit[] = []
  lignes.forEach((l, i) => {
    const nomCol = nomLisible(g, `l-${l.id}`, l.defaut)
    cases.push({ id: `l-${l.id}`, x: i * C, y: 0, w: C, h: HE, defaut: l.defaut, nom: `nom de la colonne ${i + 1}`, taille: 24 })
    for (let j = 0; j < n; j++) cases.push({ id: `c-${l.id}-${j}`, x: i * C, y: HE + j * H, w: C, h: H, nom: `${nomCol}, ligne ${j + 1}`, hachuree: i > 0, taille: 26 })
    if (total) cases.push({ id: `t-${l.id}`, x: i * C, y: HE + n * H, w: C, h: H, defaut: i === 0 ? 'Total' : undefined, nom: `${nomCol}, total`, hachuree: i > 0, taille: 26 })
  })
  return { w, h, formes, cases }
}

/** Ensemble « gardé » de la droite graduée : morceaux [a ; b] avec crochets (bornes infinies possibles). */
export interface Morceau1D {
  a: number
  b: number
  aOuvert: boolean
  bOuvert: boolean
}

/** Borne tapée → nombre (±∞ compris) ; null si illisible. */
export function lireBorne(s: string): number | null {
  const t = s.replace(/[−–—]/g, '-').trim()
  if (!t) return null
  const inf = /^([+-]?)\s*(∞|inf(ini)?|oo)$/i.exec(t)
  if (inf) return inf[1] === '-' ? -Infinity : Infinity
  try {
    const a = analyser(t)
    // Évaluation simple (nombres, fractions, √, π) sans exception visible.
    const v = evaluerSansX(a)
    return Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}

function evaluerSansX(n: ReturnType<typeof analyser>): number {
  switch (n.t) {
    case 'nb':
      return n.v
    case 'cst':
      return n.nom === 'pi' ? Math.PI : n.nom === 'e' ? Math.E : NaN
    case 'par':
      return evaluerSansX(n.a)
    case 'neg':
      return -evaluerSansX(n.a)
    case 'bin': {
      const a = evaluerSansX(n.a)
      const b = evaluerSansX(n.b)
      return n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '/' ? a / b : a * b
    }
    case 'pow':
      return Math.pow(evaluerSansX(n.a), evaluerSansX(n.b))
    case 'fn':
      return n.nom === 'racine' ? Math.sqrt(evaluerSansX(n.a)) : n.nom === 'abs' ? Math.abs(evaluerSansX(n.a)) : NaN
    default:
      return NaN
  }
}

/** Intervalles lus (bornes infinies toujours ouvertes) ; `erreur` si une borne est illisible ou mal rangée. */
export function lireIntervalles(l: IntervalleDroite[]): { morceaux: Morceau1D[]; erreur: string | null } {
  const morceaux: Morceau1D[] = []
  for (const [i, it] of l.entries()) {
    const a = lireBorne(it.g)
    const b = lireBorne(it.d)
    if (a === null || b === null) return { morceaux, erreur: `Intervalle ${i + 1} : écrivez deux bornes (un nombre, ou −∞ / +∞).` }
    if (a > b || (a === b && (it.gOuvert || it.dOuvert))) return { morceaux, erreur: `Intervalle ${i + 1} : la borne de gauche doit être plus petite que celle de droite.` }
    if (a === Infinity || b === -Infinity) return { morceaux, erreur: `Intervalle ${i + 1} : −∞ s'écrit à gauche, +∞ à droite.` }
    morceaux.push({ a, b, aOuvert: it.gOuvert || a === -Infinity, bOuvert: it.dOuvert || b === Infinity })
  }
  return { morceaux, erreur: null }
}

/** Réunion de morceaux (triés, fusionnés quand ils se touchent par une borne comprise). */
export function reunion(ms: Morceau1D[]): Morceau1D[] {
  const t = [...ms].sort((p, q) => p.a - q.a || Number(p.aOuvert) - Number(q.aOuvert))
  const res: Morceau1D[] = []
  for (const m of t) {
    const d = res[res.length - 1]
    if (d && (m.a < d.b || (m.a === d.b && !(m.aOuvert && d.bOuvert)))) {
      if (m.b > d.b || (m.b === d.b && !m.bOuvert)) {
        d.b = m.b
        d.bOuvert = m.bOuvert
      }
    } else res.push({ ...m })
  }
  return res
}

/** Intersection de tous les morceaux (vide possible). */
export function intersection(ms: Morceau1D[]): Morceau1D[] {
  if (ms.length === 0) return []
  let cur: Morceau1D | null = { ...ms[0] }
  for (const m of ms.slice(1)) {
    if (!cur) break
    const a = Math.max(cur.a, m.a)
    const aOuvert: boolean = a === cur.a && a === m.a ? cur.aOuvert || m.aOuvert : a === cur.a ? cur.aOuvert : m.aOuvert
    const b = Math.min(cur.b, m.b)
    const bOuvert: boolean = b === cur.b && b === m.b ? cur.bOuvert || m.bOuvert : b === cur.b ? cur.bOuvert : m.bOuvert
    cur = a < b || (a === b && !aOuvert && !bOuvert) ? { a, b, aOuvert, bOuvert } : null
  }
  return cur ? [cur] : []
}

/** Couleurs sûres pour les daltoniens (Okabe-Ito) : vert bleuté = gardé, vermillon = exclu ; jamais la couleur seule. */
export const VERT_GARDE = '#009E73'
export const ROUGE_EXCLU = '#D55E00'
const MOT_GARDE = '#00684c'
const MOT_EXCLU = '#a3410a'
const CROCHET = '#b65c1f'

/** Texte d'une graduation : virgule, vrai signe moins. */
export function texteNombre(v: number): string {
  const r = Math.round(v * 1000) / 1000
  return String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−')
}

function droite(g: Gabarit): Disposition {
  const { de, a, pas } = g.r
  const n = Math.max(1, Math.round((a - de) / pas))
  const U = Math.max(40, Math.min(110, 1000 / n))
  const M = 60
  const w = M + n * U + M + 20
  const h = 170
  const Y = 86
  const X = (v: number) => M + ((v - de) / pas) * U
  const xMin = 8
  const xMax = w - 26
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const { morceaux, erreur } = lireIntervalles(g.intervalles ?? [])
  const garde = erreur ? [] : g.combinaison === 'intersection' ? intersection(morceaux) : reunion(morceaux)
  const vx = (v: number) => (v === -Infinity ? xMin : v === Infinity ? xMax : Math.max(xMin, Math.min(xMax, X(v))))
  const HB = 28
  if (!erreur && (g.intervalles?.length ?? 0) > 0) {
    // Exclu = complément du gardé dans la droite visible.
    let x0 = xMin
    const blocs: { x1: number; x2: number; garde: boolean }[] = []
    for (const m of garde) {
      const x1 = vx(m.a)
      const x2 = vx(m.b)
      if (x1 > x0) blocs.push({ x1: x0, x2: x1, garde: false })
      if (x2 > x1) blocs.push({ x1, x2, garde: true })
      x0 = Math.max(x0, x2)
    }
    if (x0 < xMax) blocs.push({ x1: x0, x2: xMax, garde: false })
    for (const b of blocs) {
      formes.push({ f: 'rect', x: b.x1, y: Y - HB / 2, w: b.x2 - b.x1, h: HB, fond: b.garde ? VERT_GARDE : ROUGE_EXCLU, opacite: b.garde ? 0.34 : 0.3, rx: 4 })
      if (b.x2 - b.x1 >= 64) formes.push({ f: 'texte', x: (b.x1 + b.x2) / 2, y: Y - HB / 2 - 14, t: b.garde ? 'gardé' : 'exclu', taille: 24, gras: true, couleur: b.garde ? MOT_GARDE : MOT_EXCLU, ancre: 'middle', police: 'sans' })
    }
  }
  formes.push({ f: 'ligne', x1: xMin, y1: Y, x2: w - 14, y2: Y, ep: 3, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${w - 26} ${Y - 10} L ${w - 8} ${Y} L ${w - 26} ${Y + 10} Z`, fond: TRAIT })
  const bornesFinies = new Set<number>()
  for (const m of garde) {
    if (Number.isFinite(m.a)) bornesFinies.add(m.a)
    if (Number.isFinite(m.b)) bornesFinies.add(m.b)
  }
  for (let i = 0; i <= n; i++) {
    const v = de + i * pas
    const x = X(v)
    formes.push({ f: 'ligne', x1: x, y1: Y - HB / 2, x2: x, y2: Y + HB / 2, ep: 3, couleur: TRAIT })
    const gras = [...bornesFinies].some((b) => Math.abs(b - v) < 1e-9)
    formes.push({ f: 'texte', x, y: Y + (gras ? 70 : 60), t: texteNombre(v), taille: 24, couleur: gras ? '#7a3c11' : TRAIT, gras, ancre: 'middle', police: 'mono' })
  }
  // Bornes qui ne tombent pas sur une graduation : leur nombre en gras sous le crochet.
  for (const b of bornesFinies) {
    const surGraduation = Math.abs((b - de) / pas - Math.round((b - de) / pas)) < 1e-9
    if (!surGraduation && b >= de - pas && b <= a + pas) formes.push({ f: 'texte', x: X(b), y: Y + 70, t: texteNombre(b), taille: 22, couleur: '#7a3c11', gras: true, ancre: 'middle', police: 'mono' })
  }
  // Crochets : « [ » tourné vers l'intérieur = compris, « ] » vers l'extérieur = exclu (comme dans le cours).
  for (const m of garde) {
    for (const [v, ouvert, gauche] of [
      [m.a, m.aOuvert, true],
      [m.b, m.bOuvert, false],
    ] as const) {
      if (!Number.isFinite(v)) continue
      const x = X(v)
      // Bras vers la droite (« [ ») : borne gauche comprise, ou borne droite exclue.
      const versDroite = gauche ? !ouvert : ouvert
      const dx = versDroite ? 14 : -14
      const xv = x + (versDroite ? -4 : 4)
      formes.push({ f: 'chemin', d: `M ${xv + dx} ${Y - 38} H ${xv} V ${Y + 38} H ${xv + dx}`, bord: CROCHET, ep: 6 })
    }
  }
  return { w, h, formes, cases }
}

/** Disposition d'un gabarit (px à l'échelle 1). */
export function disposer(g: Gabarit): Disposition {
  switch (g.type) {
    case 'signes':
      return tableauSignes(g)
    case 'variations':
      return tableauVariations(g)
    case 'arbre':
      return arbre(g)
    case 'venn':
      return venn(g)
    case 'droite':
      return droite(g)
    case 'statistique': {
      const lignes = LIGNES_STAT.filter((k) => g.r.lignesStat[k]).map((k) => ({ id: k, defaut: DEFAUT_LIGNE_STAT[k] }))
      if (g.r.orientationStat === 'vertical') return tableauColonnes(g, lignes, 210, 64, 58, g.r.total)
      return tableauLignes(g, lignes, 250, 92, 64, g.r.total)
    }
    case 'valeurs': {
      const lignes = [
        { id: 'x', defaut: 'x' },
        { id: 'f', defaut: 'f(x)' },
        ...(g.r.lignesValeurs >= 3 ? [{ id: 'g', defaut: 'g(x)' }] : []),
      ]
      return tableauLignes(g, lignes, 140, 92, 64, false)
    }
    case 'moustaches':
      return moustaches(g)
    case 'doubleEntree':
      return doubleEntree(g)
    case 'cercle':
      return cercle(g)
  }
}

/** Nouveau gabarit : centré en largeur, sous la petite barre ; échelle réduite s'il est plus large que la page. */
export function nouveauGabarit(type: TypeGabarit, r: ReglagesGabarit, id: string): Gabarit {
  const g: Gabarit = { genre: 'gabarit', id, type, x: 0, y: 0, k: 1, r: reglagesComplets(r), cases: {} }
  if (type === 'droite') {
    g.intervalles = [{ g: '−2', d: '3', gOuvert: true, dOuvert: false }]
    g.combinaison = 'reunion'
  }
  if (type === 'doubleEntree') {
    g.vueDE = 'effectifs'
    g.totaux = 'calcules'
    g.formatProba = 'fraction'
  }
  if (type === 'cercle') {
    g.angle = ''
    g.unite = 'deg'
    g.voir = { ...VOIR_DEFAUT }
  }
  const d = disposer(g)
  // Cercle : son panneau se met à côté (pas de clavier dessous), il peut prendre presque toute la hauteur, à gauche.
  const cercleG = type === 'cercle'
  const k = Math.min(1, (cercleG ? 760 : 1180) / d.w, (cercleG ? 600 : 520) / d.h)
  g.k = Math.round(k * 1000) / 1000
  g.x = Math.round(cercleG ? Math.max(20, 400 - (d.w * g.k) / 2) : (1280 - d.w * g.k) / 2)
  // Plutôt en haut (sous la petite barre) : le petit clavier trouve sa place dessous.
  g.y = Math.round(Math.max(96, Math.min(130, (720 - d.h * g.k) / 2 - 20)))
  return g
}

/** Tableau statistique : prochaine caractéristique pas encore montrée (ordre de `LIGNES_STAT`), null s'il n'y en a plus. */
export function prochaineLigneStat(g: Pick<Gabarit, 'r'>): LigneStat | null {
  return LIGNES_STAT.find((k) => !g.r.lignesStat[k]) ?? null
}
/** Tableau statistique : « + colonne » / « + ligne » gardent leur sens dans chaque orientation — une valeur de plus
 * (colonne en horizontal, ligne en vertical) ou une caractéristique de plus (ligne en horizontal, colonne en vertical). */
const sensStat = (g: Gabarit, geste: 'colonne' | 'ligne'): 'valeur' | 'caracteristique' =>
  (g.r.orientationStat === 'vertical') === (geste === 'ligne') ? 'valeur' : 'caracteristique'
function ajouterStat(g: Gabarit, quoi: 'valeur' | 'caracteristique'): Gabarit | null {
  const r = { ...g.r }
  if (quoi === 'valeur') r.colonnes = Math.min(10, r.colonnes + 1)
  else {
    const k = prochaineLigneStat(g)
    if (!k) return null
    r.lignesStat = { ...r.lignesStat, [k]: true }
  }
  return { ...g, r: reglagesComplets(r) }
}
const peutStat = (g: Gabarit, quoi: 'valeur' | 'caracteristique') => (quoi === 'valeur' ? g.r.colonnes < 10 : prochaineLigneStat(g) !== null)
/** Ce que fait « + colonne » / « + ligne » d'un tableau statistique, dit au professeur (titre du bouton). */
export function aideAjoutStat(g: Gabarit, geste: 'colonne' | 'ligne'): string {
  if (sensStat(g, geste) === 'valeur') return 'Une valeur de plus'
  const k = prochaineLigneStat(g)
  return k ? `Ajouter « ${NOMS_LIGNES_STAT[k]} »` : 'Toutes les caractéristiques sont déjà dans le tableau'
}

/** Réglages « + colonne » / « + ligne » d'un gabarit posé (null = pas de sens pour ce type). */
export function ajouterColonne(g: Gabarit): Gabarit | null {
  const r = { ...g.r }
  if (g.type === 'signes') r.valeurs = Math.min(4, r.valeurs + 1)
  else if (g.type === 'variations') r.intervalles = Math.min(4, r.intervalles + 1)
  else if (g.type === 'statistique') return ajouterStat(g, sensStat(g, 'colonne'))
  else if (g.type === 'valeurs') r.colonnes = Math.min(10, r.colonnes + 1)
  else if (g.type === 'doubleEntree') r.colonnesDE = Math.min(6, r.colonnesDE + 1)
  else return null
  return { ...g, r: reglagesComplets(r) }
}
export function ajouterLigne(g: Gabarit): Gabarit | null {
  const r = { ...g.r }
  if (g.type === 'signes') r.facteurs = Math.min(4, r.facteurs + 1)
  else if (g.type === 'valeurs') r.lignesValeurs = Math.min(3, r.lignesValeurs + 1)
  else if (g.type === 'variations' && !r.derivee) r.derivee = true
  else if (g.type === 'statistique') return ajouterStat(g, sensStat(g, 'ligne'))
  else if (g.type === 'doubleEntree') r.lignesDE = Math.min(6, r.lignesDE + 1)
  else return null
  return { ...g, r: reglagesComplets(r) }
}
export const peutAjouterColonne = (g: Gabarit) =>
  (g.type === 'signes' && g.r.valeurs < 4) ||
  (g.type === 'variations' && g.r.intervalles < 4) ||
  (g.type === 'statistique' && peutStat(g, sensStat(g, 'colonne'))) ||
  (g.type === 'valeurs' && g.r.colonnes < 10) ||
  (g.type === 'doubleEntree' && g.r.colonnesDE < 6)
export const peutAjouterLigne = (g: Gabarit) =>
  (g.type === 'signes' && g.r.facteurs < 4) ||
  (g.type === 'valeurs' && g.r.lignesValeurs < 3) ||
  (g.type === 'variations' && !g.r.derivee) ||
  (g.type === 'statistique' && peutStat(g, sensStat(g, 'ligne'))) ||
  (g.type === 'doubleEntree' && g.r.lignesDE < 6)

/** Tableau de variations : ajouter / retirer la ligne de f″. Retirer GARDE ce qui y était tapé (caché) : la remettre le
 * fait revenir ; Ctrl+Z défait l'un comme l'autre. */
export function basculerDerivee2(g: Gabarit, avec: boolean): Gabarit | null {
  if (g.type !== 'variations' || g.r.derivee2 === avec) return null
  return { ...g, r: reglagesComplets({ ...g.r, derivee2: avec }) }
}

/** Page où un gabarit tourné doit tenir (px de la page : sous la petite barre, au-dessus de la barre du bas). */
const BORNES_PAGE = { gauche: 4, droite: 1276, haut: 70, bas: 656 }

/**
 * Tourner un tableau statistique (horizontal ↔ vertical), à tout moment après la pose : les cases tapées suivent
 * (mêmes identifiants : transposition), « Total » aussi. Le coin haut gauche reste en place ; si le tableau tourné ne
 * tient plus dans la page, il est réduit et ramené dedans (comme le cercle trigonométrique : `kVoulu` / `kAuto`) —
 * le retourner lui rend sa taille d'avant, tant que le professeur ne l'a pas changée lui-même.
 */
export function tournerStat(g: Gabarit, bornes = BORNES_PAGE): Gabarit | null {
  if (g.type !== 'statistique') return null
  const r = reglagesComplets({ ...g.r, orientationStat: g.r.orientationStat === 'vertical' ? 'horizontal' : 'vertical' })
  const d = disposer({ ...g, r })
  const voulu = g.kVoulu !== undefined && g.kAuto === g.k ? g.kVoulu : g.k
  const k = Math.min(voulu, Math.floor(Math.min((bornes.droite - bornes.gauche) / d.w, (bornes.bas - bornes.haut) / d.h) * 1000) / 1000)
  const x = Math.max(bornes.gauche, Math.min(Math.floor(bornes.droite - d.w * k), g.x))
  const y = Math.max(bornes.haut, Math.min(Math.floor(bornes.bas - d.h * k), g.y))
  const n: Gabarit = { ...g, r, k, x, y }
  delete n.kVoulu
  delete n.kAuto
  if (k < voulu) Object.assign(n, { kVoulu: voulu, kAuto: k })
  return n
}

/** Tableau à double entrée : retirer la ligne (ou la colonne) de données `i` (0 = la première) ; au moins 2 restent.
 * Les cases suivantes remontent d'un rang (contenu gardé). */
export function retirerLigneDE(g: Gabarit, i: number): Gabarit | null {
  if (g.type !== 'doubleEntree' || g.r.lignesDE <= 2 || i < 0 || i >= g.r.lignesDE) return null
  return { ...g, r: reglagesComplets({ ...g.r, lignesDE: g.r.lignesDE - 1 }), cases: decalerCases(g.cases, 'ligne', i) }
}
export function retirerColonneDE(g: Gabarit, j: number): Gabarit | null {
  if (g.type !== 'doubleEntree' || g.r.colonnesDE <= 2 || j < 0 || j >= g.r.colonnesDE) return null
  return { ...g, r: reglagesComplets({ ...g.r, colonnesDE: g.r.colonnesDE - 1 }), cases: decalerCases(g.cases, 'colonne', j) }
}
function decalerCases(cases: Record<string, string>, sens: 'ligne' | 'colonne', k: number): Record<string, string> {
  const res: Record<string, string> = {}
  const rang = (n: number) => (n < k ? n : n > k ? n - 1 : -1)
  for (const [id, v] of Object.entries(cases)) {
    let m: RegExpExecArray | null
    let nouvel: string | null = id
    if ((m = /^c(\d+)-(\d+)$/.exec(id))) {
      const [i, j] = [Number(m[1]), Number(m[2])]
      if (sens === 'ligne') nouvel = rang(i) < 0 ? null : `c${rang(i)}-${j}`
      else nouvel = rang(j) < 0 ? null : `c${i}-${rang(j)}`
    } else if ((m = /^(r|tl)(\d+)$/.exec(id)) && sens === 'ligne') nouvel = rang(Number(m[2])) < 0 ? null : `${m[1]}${rang(Number(m[2]))}`
    else if ((m = /^(k|tc)(\d+)$/.exec(id)) && sens === 'colonne') nouvel = rang(Number(m[2])) < 0 ? null : `${m[1]}${rang(Number(m[2]))}`
    if (nouvel) res[nouvel] = v
  }
  return res
}


// ---------- réglages retenus (navigateur, try/catch) ----------

const CLE_REGLAGES = 'projection:gabarit-reglages'

export function lireReglages(): { type: TypeGabarit; r: ReglagesGabarit } {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_REGLAGES) ?? 'null') as { type?: string; r?: Partial<ReglagesGabarit> } | null
    const type = TYPES_GABARITS.includes(brut?.type as TypeGabarit) ? (brut!.type as TypeGabarit) : 'signes'
    return { type, r: reglagesComplets(brut?.r) }
  } catch {
    return { type: 'signes', r: { ...REGLAGES_DEFAUT } }
  }
}

export function retenirReglages(type: TypeGabarit, r: ReglagesGabarit) {
  try {
    localStorage.setItem(CLE_REGLAGES, JSON.stringify({ type, r }))
  } catch {
    // Stockage refusé : le choix vaut pour cette visite.
  }
}

// ---------- nouveautés (pastille « nouveau » jusqu'à la première pose, navigateur, try/catch) ----------

const CLE_VUS = 'projection:nouveautes-vues'

/** « gabarit:moustaches », « fond:pointe »… : vrai tant que le professeur ne l'a jamais posé / choisi. */
export function estNouveau(cle: string): boolean {
  try {
    const vus = JSON.parse(localStorage.getItem(CLE_VUS) ?? '[]') as unknown
    return !(Array.isArray(vus) && vus.includes(cle))
  } catch {
    return false
  }
}
export function marquerVu(cle: string) {
  try {
    const vus = JSON.parse(localStorage.getItem(CLE_VUS) ?? '[]') as unknown
    const l = Array.isArray(vus) ? vus.filter((x) => typeof x === 'string') : []
    if (!l.includes(cle)) localStorage.setItem(CLE_VUS, JSON.stringify([...l, cle]))
  } catch {
    // Stockage refusé : la pastille reste.
  }
}

// ---------- nombres tapés → nombres, nombres → LaTeX ----------

/** Nombre tapé dans une case (virgule, « − », fraction, √, π) ; null si vide ou illisible. */
export function lireNombre(s: string | undefined): number | null {
  if (!s || !s.trim()) return null
  const v = lireBorne(s)
  return v === null || !Number.isFinite(v) ? null : v
}

/** Nombre → LaTeX court : entier, décimal (≤ 4 décimales, virgule), sinon fraction simple, sinon ≈ 4 décimales. */
export function latexNombre(v: number): string {
  if (Math.abs(v) < 1e-12) return '0'
  const r = Math.round(v * 1e4) / 1e4
  if (Math.abs(v - r) < 1e-9 * Math.max(1, Math.abs(v))) return formaterDecimal(r).latex
  for (let q = 2; q <= 1000; q++) {
    const p = Math.round(Math.abs(v) * q)
    if (Math.abs(Math.abs(v) - p / q) < 1e-9) return `${v < 0 ? '-' : ''}\\frac{${p}}{${q}}`
  }
  return `\\approx ${formaterDecimal(r).latex}`
}

// ---------- boîte à moustaches ----------

export const NOMS_CINQ = ['min', 'Q₁', 'médiane', 'Q₃', 'max']
const LATEX_CINQ = ['\\text{min}', 'Q_1', '\\text{médiane}', 'Q_3', '\\text{max}']

/** Les cinq nombres TAPÉS d'une série (cases `a0…a4` / `b0…b4`) : dessinables, en attente ou en erreur (message clair). */
export function lireCinq(g: Pick<Gabarit, 'cases' | 'r'>, serie: 'a' | 'b'): { valeurs: number[] | null; etat: 'vide' | 'attente' | 'erreur' | 'ok'; message: string | null } {
  const textes = [0, 1, 2, 3, 4].map((i) => g.cases[`${serie}${i}`] ?? '')
  if (textes.every((t) => !t.trim())) return { valeurs: null, etat: 'vide', message: null }
  const vs: number[] = []
  for (const [i, t] of textes.entries()) {
    if (!t.trim()) return { valeurs: null, etat: 'attente', message: 'La boîte se dessine dès que les cinq nombres sont tapés.' }
    const v = lireNombre(t)
    if (v === null) return { valeurs: null, etat: 'erreur', message: `${NOMS_CINQ[i]} : « ${t.trim()} » n'est pas un nombre.` }
    vs.push(v)
  }
  for (let i = 1; i < 5; i++) if (vs[i] < vs[i - 1] - 1e-12) return { valeurs: null, etat: 'erreur', message: 'Les nombres doivent aller en croissant : min ≤ Q₁ ≤ médiane ≤ Q₃ ≤ max.' }
  const { axeDe, axeA } = g.r
  if (vs[0] < axeDe - 1e-9 || vs[4] > axeA + 1e-9) return { valeurs: null, etat: 'erreur', message: `Un nombre sort de l'axe (de ${texteNombre(axeDe)} à ${texteNombre(axeA)}) : changez l'axe.` }
  return { valeurs: vs, etat: 'ok', message: null }
}

const BLEU_A = '#1d52a8'
const VERT_B = '#2f7a4f'
const MEDIANE = '#b65c1f'

function moustaches(g: Gabarit): Disposition {
  const { axeDe, axeA, axePas, series } = g.r
  const deux = series === 2
  const n = Math.max(1, Math.round((axeA - axeDe) / axePas))
  const U = Math.max(30, Math.min(90, 900 / n), 460 / n)
  const LAB = 150
  const X0 = LAB + 40
  const L = n * U
  const X = (v: number) => X0 + ((v - axeDe) / axePas) * U
  const w = X0 + L + 60
  const CW = 100
  const CH = 58
  const yCasesA = 42
  const yA = 176
  const yB = 268
  const yAxe = (deux ? yB : yA) + 96
  const yCasesB = yAxe + 62
  const h = deux ? yCasesB + CH + 10 : yAxe + 56
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  // Cinq cases réparties sur la largeur de l'axe (jamais serrées).
  const cx = (i: number) => X0 + (i * L) / 4
  for (let i = 0; i < 5; i++) cases.push({ id: `etq${i}`, x: cx(i) - CW / 2 - 10, y: 0, w: CW + 20, h: 38, latex: LATEX_CINQ[i], inerte: true, taille: 24, couleur: '#51626f', nom: NOMS_CINQ[i] })
  const rangee = (serie: 'a' | 'b', y: number) => {
    for (let i = 0; i < 5; i++) cases.push({ id: `${serie}${i}`, x: cx(i) - CW / 2, y, w: CW, h: CH, nom: `${NOMS_CINQ[i]}${deux ? ` de la série ${serie.toUpperCase()}` : ''}`, pointillee: true, fond: true, taille: 32 })
  }
  formes.push({ f: 'texte', x: 12, y: yCasesA + 38, t: deux ? 'Série A' : 'Série', taille: 26, gras: true, couleur: '#51626f', police: 'sans' })
  rangee('a', yCasesA)
  if (deux) {
    formes.push({ f: 'texte', x: 12, y: yCasesB + 38, t: 'Série B', taille: 26, gras: true, couleur: '#51626f', police: 'sans' })
    rangee('b', yCasesB)
  }
  // Axe gradué.
  formes.push({ f: 'ligne', x1: X0 - 24, y1: yAxe, x2: X0 + L + 36, y2: yAxe, ep: 3, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${X0 + L + 30} ${yAxe - 10} L ${X0 + L + 50} ${yAxe} L ${X0 + L + 30} ${yAxe + 10} Z`, fond: TRAIT })
  const tous = Math.max(1, Math.ceil(46 / U))
  for (let i = 0; i <= n; i++) {
    const x = X0 + i * U
    formes.push({ f: 'ligne', x1: x, y1: yAxe - 10, x2: x, y2: yAxe + 10, ep: 2.5, couleur: TRAIT })
    if (i % tous === 0) formes.push({ f: 'texte', x, y: yAxe + 40, t: texteNombre(axeDe + i * axePas), taille: 22, couleur: TRAIT, ancre: 'middle', police: 'mono' })
  }
  const boite = (serie: 'a' | 'b', y: number, couleur: string, fondB: string) => {
    const { valeurs, message, etat } = lireCinq(g, serie)
    if (!valeurs) {
      if (message) formes.push({ f: 'texte', x: X0, y: y + 8, t: `${deux ? `Série ${serie.toUpperCase()} : ` : ''}${message}`, taille: 22, couleur: etat === 'erreur' ? '#a3410a' : '#6b7a86', police: 'sans' })
      return
    }
    const [mn, q1, me, q3, mx] = valeurs.map(X)
    const H = 70
    // Pointillés jusqu'à l'axe (lecture des cinq nombres).
    for (const x of [mn, q1, me, q3, mx]) formes.push({ f: 'ligne', x1: x, y1: y + H / 2, x2: x, y2: yAxe - 12, ep: 1.6, pointille: true, couleur: '#8a97a1' })
    formes.push({ f: 'ligne', x1: mn, y1: y, x2: q1, y2: y, ep: 4, couleur })
    formes.push({ f: 'ligne', x1: q3, y1: y, x2: mx, y2: y, ep: 4, couleur })
    formes.push({ f: 'ligne', x1: mn, y1: y - 26, x2: mn, y2: y + 26, ep: 4, couleur })
    formes.push({ f: 'ligne', x1: mx, y1: y - 26, x2: mx, y2: y + 26, ep: 4, couleur })
    formes.push({ f: 'rect', x: q1, y: y - H / 2, w: Math.max(0, q3 - q1), h: H, fond: fondB, bord: couleur, ep: 4 })
    formes.push({ f: 'ligne', x1: me, y1: y - H / 2 - 4, x2: me, y2: y + H / 2 + 4, ep: 7, couleur: MEDIANE })
    if (deux) formes.push({ f: 'texte', x: X0 - 34, y: y + 10, t: serie.toUpperCase(), taille: 28, gras: true, couleur, ancre: 'middle', police: 'sans' })
  }
  boite('a', yA, BLEU_A, 'rgb(29 82 168 / 0.12)')
  if (deux) boite('b', yB, VERT_B, 'rgb(47 122 79 / 0.12)')
  return { w, h, formes, cases }
}

// ---------- tableau à double entrée ----------

/** Nom par défaut d'une ligne / colonne : A, non A (deux lignes), sinon A₁, A₂… ; colonnes B, non B, sinon B₁… */
function nomDefautDE(lettre: 'A' | 'B', i: number, n: number): string {
  if (n === 2) return i === 0 ? lettre : `non ${lettre}`
  return `${lettre}_${i + 1}`
}

/** Totaux et effectif total d'un tableau à double entrée (null = une case de la ligne / colonne est vide ou illisible). */
export function totauxDE(g: Pick<Gabarit, 'cases' | 'r'>): { lignes: (number | null)[]; colonnes: (number | null)[]; total: number | null; valeurs: (number | null)[][] } {
  const L = g.r.lignesDE
  const C = g.r.colonnesDE
  const valeurs = Array.from({ length: L }, (_, i) => Array.from({ length: C }, (_, j) => lireNombre(g.cases[`c${i}-${j}`])))
  const somme = (l: (number | null)[]) => (l.every((v) => v !== null) ? (l as number[]).reduce((a, b) => a + b, 0) : null)
  const lignes = valeurs.map((l) => somme(l))
  const colonnes = Array.from({ length: C }, (_, j) => somme(valeurs.map((l) => l[j])))
  return { lignes, colonnes, total: somme(lignes), valeurs }
}

/** Vue « probabilités » : n / N en fraction (non simplifiée, comme le cours) ou en décimal. */
export function latexProba(n: number, N: number, format: 'fraction' | 'decimal'): string {
  if (N === 0) return ''
  const entiers = Number.isInteger(n) && Number.isInteger(N)
  if (format === 'fraction' && entiers) return n === N ? '1' : `\\frac{${n}}{${N}}`
  return latexNombre(n / N)
}

function doubleEntree(g: Gabarit): Disposition {
  const L = g.r.lignesDE
  const C = g.r.colonnesDE
  const LAB = 160
  const CW = C > 3 ? 128 : 160
  const H = L > 3 ? 72 : 88
  const proba = g.vueDE === 'probabilites'
  const mode = g.totaux ?? 'calcules'
  const format = g.formatProba ?? 'fraction'
  const w = LAB + (C + 1) * CW
  const hTab = (L + 2) * H
  const h = hTab + (proba ? 60 : 0)
  const formes: Forme[] = [{ f: 'rect', x: 0, y: 0, w, h: hTab, fond: '#fff' }]
  const cases: CaseGabarit[] = []
  const tot = totauxDE(g)
  const N = tot.total
  const ENTETE = '#f1f5f8'
  const CALC = '#f4f4f1'
  // Fonds : en-têtes, puis cases des totaux.
  formes.push({ f: 'rect', x: 0, y: 0, w, h: H, fond: ENTETE })
  formes.push({ f: 'rect', x: 0, y: 0, w: LAB, h: hTab, fond: ENTETE })
  if (mode === 'calcules' || proba) {
    formes.push({ f: 'rect', x: LAB + C * CW, y: H, w: CW, h: (L + 1) * H, fond: CALC })
    formes.push({ f: 'rect', x: LAB, y: (L + 1) * H, w: C * CW, h: H, fond: CALC })
  }
  formes.push({ f: 'rect', x: 0, y: 0, w, h: hTab, bord: TRAIT, ep: 2.5 })
  for (let j = 0; j <= C; j++) formes.push({ f: 'ligne', x1: LAB + j * CW, y1: 0, x2: LAB + j * CW, y2: hTab, ep: j === 0 || j === C ? 2.5 : 1.6 })
  for (let i = 1; i <= L + 1; i++) formes.push({ f: 'ligne', x1: 0, y1: i * H, x2: w, y2: i * H, ep: i === 1 || i === L + 1 ? 2.5 : 1.6 })
  const nomLigne = (i: number) => nomLisible(g, `r${i}`, nomDefautDE('A', i, L).replace('_', ''))
  const nomColonne = (j: number) => nomLisible(g, `k${j}`, nomDefautDE('B', j, C).replace('_', ''))
  cases.push({ id: 'coin', x: 0, y: 0, w: LAB, h: H, nom: 'case du coin (titre facultatif)', taille: 24 })
  for (let j = 0; j < C; j++) cases.push({ id: `k${j}`, x: LAB + j * CW, y: 0, w: CW, h: H, defaut: nomDefautDE('B', j, C), nom: `nom de la colonne ${j + 1}`, taille: 36 })
  for (let i = 0; i < L; i++) cases.push({ id: `r${i}`, x: 0, y: (i + 1) * H, w: LAB, h: H, defaut: nomDefautDE('A', i, L), nom: `nom de la ligne ${i + 1}`, taille: 36 })
  cases.push({ id: 'etq-tc', x: LAB + C * CW, y: 0, w: CW, h: H, latex: '\\text{Total}', inerte: true, taille: 30, nom: 'Total' })
  cases.push({ id: 'etq-tl', x: 0, y: (L + 1) * H, w: LAB, h: H, latex: '\\text{Total}', inerte: true, taille: 30, nom: 'Total' })
  // Cases du milieu : tapées (effectifs) ; en vue « probabilités », n / N calculé (pas de clavier).
  for (let i = 0; i < L; i++)
    for (let j = 0; j < C; j++) {
      const c: CaseGabarit = { id: `c${i}-${j}`, x: LAB + j * CW, y: (i + 1) * H, w: CW, h: H, nom: `${nomLigne(i)} et ${nomColonne(j)}`, hachuree: true, taille: 36 }
      if (proba) {
        const v = tot.valeurs[i][j]
        Object.assign(c, { latex: v !== null && N ? latexProba(v, N, format) : '', inerte: true, hachuree: false, taille: format === 'fraction' ? 30 : 32 })
      }
      cases.push(c)
    }
  // Totaux.
  const totalCase = (id: string, x: number, y: number, nom: string, valeur: number | null) => {
    const c: CaseGabarit = { id, x, y, w: CW, h: H, nom, taille: 36 }
    if (proba) Object.assign(c, { latex: valeur !== null && N ? latexProba(valeur, N, format) : '', inerte: true, calcule: valeur !== null && !!N, taille: format === 'fraction' ? 30 : 32 })
    else if (mode === 'calcules') Object.assign(c, { latex: valeur === null ? '' : latexNombre(valeur), inerte: true, calcule: valeur !== null })
    else {
      c.hachuree = true
      // « Vérifier » : coche verte quand le total tapé est juste (rien n'est dit s'il est faux).
      const tape = lireNombre(g.cases[id])
      if (mode === 'verifier' && tape !== null && valeur !== null && Math.abs(tape - valeur) < 1e-9 * Math.max(1, Math.abs(valeur))) {
        formes.push({ f: 'chemin', d: `M ${x + CW - 34} ${y + 16} l 7 8 l 14 -16`, bord: VERT_GARDE, ep: 5, rond: true })
      }
    }
    cases.push(c)
  }
  for (let i = 0; i < L; i++) totalCase(`tl${i}`, LAB + C * CW, (i + 1) * H, `total de la ligne ${nomLigne(i)}`, tot.lignes[i])
  for (let j = 0; j < C; j++) totalCase(`tc${j}`, LAB + j * CW, (L + 1) * H, `total de la colonne ${nomColonne(j)}`, tot.colonnes[j])
  totalCase('tg', LAB + C * CW, (L + 1) * H, 'total général', N)
  if (proba)
    cases.push({
      id: 'etq-n',
      x: 0,
      y: hTab + 8,
      w,
      h: 48,
      inerte: true,
      taille: 24,
      couleur: N ? '#51626f' : '#a3410a',
      latex: N ? `\\text{Chaque case divisée par l'effectif total } N = ${latexNombre(N)}` : `\\text{Vue « probabilités » : remplissez d'abord toutes les cases.}`,
      nom: 'effectif total',
    })
  return { w, h, formes, cases }
}

// ---------- cercle trigonométrique ----------

/** Couleurs Okabe-Ito (sûres pour les daltoniens) ET traits distincts : jamais la couleur seule. */
export const COULEURS_TRIGO = { cos: '#0072B2', sin: '#D55E00', tan: '#009E73', cot: '#8E44AD' } as const
/** Plein, tirets, mixte (trait-point), pointillé rond. */
export const TIRETS_TRIGO: Record<Trigo, string | undefined> = { cos: undefined, sin: '14 8', tan: '18 6 4 6', cot: '1 9' }
export const NOMS_TRIGO = { cos: 'cosinus', sin: 'sinus', tan: 'tangente', cot: 'cotangente' } as const
export type Trigo = keyof typeof COULEURS_TRIGO

/** Angle tapé → degrés (radians lus avec π : « 5π/6 », « 5pi/6 ») ; null si vide, illisible. */
export function lireAngle(texte: string | undefined, unite: 'deg' | 'rad'): number | null {
  const v = lireNombre(texte)
  if (v === null) return null
  return unite === 'rad' ? (v * 180) / Math.PI : v
}

/** Angle → LaTeX : « 150^\circ », « -30^\circ », ou en radians « \frac{5\pi}{6} » (sinon ≈). */
export function latexAngle(deg: number, unite: 'deg' | 'rad'): string {
  if (unite === 'deg') return `${formaterDecimal(Math.round(deg * 100) / 100).latex}^\\circ`
  const rad = (deg * Math.PI) / 180
  return reconnaitre(rad, 1e-9) ?? `\\approx ${formaterDecimal(Math.round(rad * 100) / 100).latex}`
}

/** Texte à écrire dans le champ « Angle » (glisser M) : « 150 » ou « 5π/6 ». */
export function texteAngle(deg: number, unite: 'deg' | 'rad'): string {
  if (unite === 'deg') return texteNombre(deg)
  const k = Math.round(deg / 15)
  if (Math.abs(deg - k * 15) < 1e-9) {
    if (k === 0) return '0'
    const d = pgcdEntiers(Math.abs(k), 12)
    const p = k / d
    const q = 12 / d
    return `${p === 1 ? '' : p === -1 ? '−' : String(p).replace('-', '−')}π${q === 1 ? '' : `/${q}`}`
  }
  return texteNombre(Math.round(((deg * Math.PI) / 180) * 100) / 100)
}
const pgcdEntiers = (a: number, b: number): number => (b === 0 ? a : pgcdEntiers(b, a % b))

/** Valeur d'une ligne trigonométrique : LaTeX exact (multiples de 30° et 45°) ou approché, ou « pas défini ». */
export interface ValeurTrigo {
  defini: boolean
  valeur: number
  latex: string
  exacte: boolean
}

const EXACTS: Record<number, { cos: string; sin: string; tan: string | null }> = {
  0: { cos: '1', sin: '0', tan: '0' },
  30: { cos: '\\frac{\\sqrt{3}}{2}', sin: '\\frac{1}{2}', tan: '\\frac{\\sqrt{3}}{3}' },
  45: { cos: '\\frac{\\sqrt{2}}{2}', sin: '\\frac{\\sqrt{2}}{2}', tan: '1' },
  60: { cos: '\\frac{1}{2}', sin: '\\frac{\\sqrt{3}}{2}', tan: '\\sqrt{3}' },
  90: { cos: '0', sin: '1', tan: null },
}

/** cos, sin, tan, cot d'un angle en degrés ; tan non défini quand cos = 0, cot quand sin = 0. */
export function valeursTrigo(deg: number): Record<Trigo, ValeurTrigo> {
  const m = ((deg % 360) + 360) % 360
  const rad = (deg * Math.PI) / 180
  const c = Math.abs(Math.cos(rad)) < 1e-12 ? 0 : Math.cos(rad)
  const s = Math.abs(Math.sin(rad)) < 1e-12 ? 0 : Math.sin(rad)
  const entier = Math.abs(m - Math.round(m)) < 1e-9 ? Math.round(m) % 360 : null
  // Angle de référence (premier quadrant) et signes du quadrant.
  const ref = entier === null ? null : entier <= 90 ? entier : entier <= 180 ? 180 - entier : entier <= 270 ? entier - 180 : 360 - entier
  const ex = ref !== null ? EXACTS[ref] : undefined
  const signe = (v: number, t: string) => (t === '0' ? '0' : v < 0 ? `-${t}` : t)
  const approx = (v: number) => `\\approx ${formaterDecimal(Math.round(v * 1000) / 1000 || 0).latex}`
  const res = (defini: boolean, valeur: number, exact: string | null | undefined): ValeurTrigo =>
    !defini ? { defini, valeur: NaN, latex: '\\text{pas défini}', exacte: true } : exact != null ? { defini, valeur, latex: signe(valeur, exact), exacte: true } : { defini, valeur, latex: approx(valeur), exacte: false }
  const cotEx = ref === null ? undefined : ref === 0 ? null : EXACTS[90 - ref]?.tan
  return {
    cos: res(true, c, ex?.cos),
    sin: res(true, s, ex?.sin),
    tan: res(c !== 0, c !== 0 ? s / c : NaN, ex?.tan),
    cot: res(s !== 0, s !== 0 ? c / s : NaN, cotEx),
  }
}

/** Dimensions du cercle : la tangente demande de la hauteur (axe x = 1), la cotangente de la largeur (axe y = 1). */
export function cadreCercle(g: Pick<Gabarit, 'voir'>) {
  const v = voirCercle(g)
  const R = 210
  const mx = v.cot ? Math.round(1.8 * R + 70) : R + 130
  const my = v.tan ? Math.round(1.8 * R + 40) : R + 80
  return { R, cx: mx, cy: my, w: 2 * mx, h: 2 * my }
}

function cercle(g: Gabarit): Disposition {
  const { R, cx, cy, w, h } = cadreCercle(g)
  const voir = voirCercle(g)
  const unite = g.unite ?? 'deg'
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const poignees: PoigneeGabarit[] = []
  const P = (u: number, v: number): [number, number] => [cx + u * R, cy - v * R]
  // Axes.
  formes.push({ f: 'ligne', x1: 14, y1: cy, x2: w - 22, y2: cy, ep: 2.5, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${w - 26} ${cy - 10} L ${w - 6} ${cy} L ${w - 26} ${cy + 10} Z`, fond: TRAIT })
  formes.push({ f: 'ligne', x1: cx, y1: h - 14, x2: cx, y2: 22, ep: 2.5, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${cx - 10} 26 L ${cx} 6 L ${cx + 10} 26 Z`, fond: TRAIT })
  const etiquette = (id: string, x: number, y: number, latex: string, taille = 26, couleur = '#33434f', lw = 70, lh = 40) =>
    cases.push({ id, x: x - lw / 2, y: y - lh / 2, w: lw, h: lh, latex, inerte: true, taille, couleur, nom: latex })
  etiquette('etq-cos', w - 40, cy + 34, '\\cos', 28, TRAIT, 70)
  etiquette('etq-sin', cx + 44, 22, '\\sin', 28, TRAIT, 70)
  etiquette('etq-1x', cx + R + 18, cy + 26, '1', 22, '#51626f', 30)
  etiquette('etq-m1x', cx - R - 20, cy - 22, '-1', 22, '#51626f', 40)
  etiquette('etq-1y', cx + 16, cy - R - 20, '1', 22, '#51626f', 30)
  etiquette('etq-m1y', cx + 22, cy + R + 22, '-1', 22, '#51626f', 40)
  // Cercle et graduations (petits traits, sans nombres).
  formes.push({ f: 'cercle', cx, cy, r: R, bord: TRAIT, ep: 3 })
  const grad = g.r.gradCercle
  const crans = new Set<number>()
  if (grad === '30' || grad === '30-45') for (let a = 0; a < 360; a += 30) crans.add(a)
  if (grad === '45' || grad === '30-45') for (let a = 0; a < 360; a += 45) crans.add(a)
  for (const a of crans) {
    if (a % 90 === 0) continue
    const t = (a * Math.PI) / 180
    formes.push({ f: 'ligne', x1: cx + (R - 11) * Math.cos(t), y1: cy - (R - 11) * Math.sin(t), x2: cx + (R + 11) * Math.cos(t), y2: cy - (R + 11) * Math.sin(t), ep: 2.5, couleur: TRAIT })
  }
  // Axes de la tangente (x = 1) et de la cotangente (y = 1).
  if (voir.tan) formes.push({ f: 'ligne', x1: cx + R, y1: 30, x2: cx + R, y2: h - 30, ep: 2, couleur: COULEURS_TRIGO.tan })
  if (voir.cot) formes.push({ f: 'ligne', x1: 30, y1: cy - R, x2: w - 30, y2: cy - R, ep: 2, couleur: COULEURS_TRIGO.cot })
  const deg = lireAngle(g.angle, unite)
  if (deg === null) return { w, h, formes, cases, poignees }
  const t = (deg * Math.PI) / 180
  const [c, s] = [Math.cos(t), Math.sin(t)]
  const vals = valeursTrigo(deg)
  const [mx, my] = P(c, s)
  const nomAngle = unite === 'deg' ? `${texteNombre(deg)}°` : (g.angle ?? '').trim()
  // Angle associé (premier quadrant) : M′ en gris, pointillés.
  const m = ((deg % 360) + 360) % 360
  const ref = m <= 90 ? m : m <= 180 ? 180 - m : m <= 270 ? m - 180 : 360 - m
  if (voir.associe && Math.abs(ref - m) > 1e-9) {
    const tr = (ref * Math.PI) / 180
    const [ax, ay] = P(Math.cos(tr), Math.sin(tr))
    formes.push({ f: 'ligne', x1: cx, y1: cy, x2: ax, y2: ay, ep: 2.5, tirets: '9 7', couleur: '#8a97a1' })
    formes.push({ f: 'ligne', x1: mx, y1: my, x2: ax, y2: ay, ep: 2, tirets: '6 6', couleur: '#8a97a1' })
    formes.push({ f: 'cercle', cx: ax, cy: ay, r: 9, bord: '#8a97a1', fond: '#fff', ep: 3 })
    etiquette('etq-mp', ax + 36, ay - 28, "M'", 30, '#6b7a86', 60, 44)
  }
  // Arc orange de l'angle, depuis l'axe des cosinus.
  const ra = R * 0.32
  const fin = Math.sign(deg) * Math.min(Math.abs(deg), 359.9)
  if (Math.abs(fin) > 0.5) {
    const pts: string[] = []
    const nb = Math.max(8, Math.ceil(Math.abs(fin) / 4))
    for (let i = 0; i <= nb; i++) {
      const a = ((fin * i) / nb) * (Math.PI / 180)
      pts.push(`${i ? 'L' : 'M'} ${(cx + ra * Math.cos(a)).toFixed(1)} ${(cy - ra * Math.sin(a)).toFixed(1)}`)
    }
    formes.push({ f: 'chemin', d: pts.join(' '), bord: MEDIANE, ep: 4 })
    // Étiquette près du DÉBUT de l'arc (juste au-dessus / au-dessous de l'axe des cosinus, comme la maquette) : jamais
    // sur la case du sinus ni sur le point M.
    const mi = ((Math.sign(fin) * Math.min(Math.abs(fin) / 2, 22)) * Math.PI) / 180
    etiquette('etq-angle', cx + (ra + 60) * Math.cos(mi), cy - (ra + 44) * Math.sin(mi), latexAngle(deg, unite), 28, '#7a3c11', 110, 52)
  }
  // Lignes trigonométriques : couleur ET trait distincts.
  const style = (k: Trigo, ep = 6) => ({ couleur: COULEURS_TRIGO[k], tirets: TIRETS_TRIGO[k], ep, rond: k === 'cot' })
  const caseLecture = (k: Trigo, x: number, y: number, ww = 128) => {
    const v = vals[k]
    const id = `v${k}`
    const nom = `${k} ${nomAngle}`
    // Fond à peine voilé : le cercle et les traits restent visibles sous la case.
    if (voir.exactes) cases.push({ id, x, y, w: ww, h: 64, latex: v.latex, inerte: true, taille: 28, couleur: '#00684c', teinte: 'rgb(255 255 255 / 0.6)', nom })
    else cases.push({ id, x, y, w: ww, h: 64, nom: `valeur de ${nom}`, pointillee: true, taille: 30, couleur: COULEURS_TRIGO[k], teinte: 'rgb(255 255 255 / 0.45)' })

  }
  if (voir.cos) {
    formes.push({ f: 'ligne', x1: mx, y1: my, x2: mx, y2: cy, ep: 2, tirets: '5 6', couleur: COULEURS_TRIGO.cos })
    formes.push({ f: 'ligne', x1: cx, y1: cy, x2: mx, y2: cy, ...style('cos') })
    formes.push({ f: 'cercle', cx: mx, cy, r: 6, bord: COULEURS_TRIGO.cos, fond: COULEURS_TRIGO.cos })
    caseLecture('cos', Math.max(4, Math.min(w - 132, mx - 64)), s >= 0 ? cy + 14 : cy - 78)
  }
  if (voir.sin) {
    formes.push({ f: 'ligne', x1: mx, y1: my, x2: cx, y2: my, ep: 2, tirets: '5 6', couleur: COULEURS_TRIGO.sin })
    formes.push({ f: 'ligne', x1: cx, y1: cy, x2: cx, y2: my, ...style('sin') })
    formes.push({ f: 'cercle', cx, cy: my, r: 6, bord: COULEURS_TRIGO.sin, fond: COULEURS_TRIGO.sin })
    caseLecture('sin', c >= 0 ? cx - 142 : cx + 14, Math.max(4, Math.min(h - 68, my - 32)))
  }
  const indefini = (id: string, x: number, y: number, k: Trigo) =>
    cases.push({ id, x: x - 150, y: y - 24, w: 300, h: 48, inerte: true, taille: 24, couleur: COULEURS_TRIGO[k], fond: true, latex: `\\${k} ${latexAngle(deg, unite)} \\text{ : pas défini}`, nom: `${k} ${nomAngle} pas défini` })
  if (voir.tan) {
    if (!vals.tan.defini) indefini('vtan', Math.min(w - 154, cx + R + 10), 60, 'tan')
    else {
      const ty = cy - vals.tan.valeur * R
      const tyc = Math.max(34, Math.min(h - 34, ty))
      const dedans = tyc === ty
      // Prolongement de (OM) jusqu'à l'axe x = 1 (ou jusqu'au bord du dessin, flèche).
      const k = dedans ? 1 : (cy - tyc) / (cy - ty)
      formes.push({ f: 'ligne', x1: cx, y1: cy, x2: cx + R * k, y2: cy - vals.tan.valeur * R * k, ep: 2, tirets: '5 6', couleur: COULEURS_TRIGO.tan })
      formes.push({ f: 'ligne', x1: cx + R, y1: cy, x2: cx + R, y2: tyc, ...style('tan', 7) })
      if (dedans) formes.push({ f: 'cercle', cx: cx + R, cy: ty, r: 6, bord: COULEURS_TRIGO.tan, fond: COULEURS_TRIGO.tan })
      else formes.push({ f: 'chemin', d: `M ${cx + R - 10} ${tyc + (ty < tyc ? 12 : -12)} L ${cx + R} ${tyc} L ${cx + R + 10} ${tyc + (ty < tyc ? 12 : -12)}`, bord: COULEURS_TRIGO.tan, ep: 4 })
      caseLecture('tan', Math.min(w - 136, cx + R + 12), Math.max(4, Math.min(h - 68, tyc - 32)))
    }
  }
  if (voir.cot) {
    if (!vals.cot.defini) indefini('vcot', Math.max(154, Math.min(w - 154, cx + R * 0.6)), cy - R - 36, 'cot')
    else {
      const tx = cx + vals.cot.valeur * R
      const txc = Math.max(34, Math.min(w - 34, tx))
      const dedans = txc === tx
      const k = dedans ? 1 : (txc - cx) / (tx - cx)
      formes.push({ f: 'ligne', x1: cx, y1: cy, x2: cx + vals.cot.valeur * R * k, y2: cy - R * k, ep: 2, tirets: '5 6', couleur: COULEURS_TRIGO.cot })
      formes.push({ f: 'ligne', x1: cx, y1: cy - R, x2: txc, y2: cy - R, ...style('cot', 7) })
      if (dedans) formes.push({ f: 'cercle', cx: tx, cy: cy - R, r: 6, bord: COULEURS_TRIGO.cot, fond: COULEURS_TRIGO.cot })
      else formes.push({ f: 'chemin', d: `M ${txc + (tx < txc ? 12 : -12)} ${cy - R - 10} L ${txc} ${cy - R} L ${txc + (tx < txc ? 12 : -12)} ${cy - R + 10}`, bord: COULEURS_TRIGO.cot, ep: 4 })
      caseLecture('cot', Math.max(4, Math.min(w - 132, txc - 64)), cy - R - 76)
    }
  }
  // Rayon [OM] et point M (à glisser).
  formes.push({ f: 'ligne', x1: cx, y1: cy, x2: mx, y2: my, ep: 4, couleur: BLEU_A })
  formes.push({ f: 'cercle', cx: mx, cy: my, r: 12, bord: BLEU_A, fond: '#fff', ep: 4.5 })
  etiquette('etq-m', mx + (c >= 0 ? 34 : -34), my + (s >= 0 ? -30 : 30), 'M', 34, BLEU_A, 50, 46)
  poignees.push({ id: 'M', x: mx, y: my, cx, cy, nom: `Point M : glisser pour changer l'angle (${nomAngle})` })
  return { w, h, formes, cases, poignees }
}

/** Angle (degrés) d'un point du cercle, accroché aux graduations (et aux angles droits) à moins de 6°, sinon au degré. */
export function angleAccroche(dx: number, dy: number, grad: GradCercle): number {
  let a = (Math.atan2(-dy, dx) * 180) / Math.PI
  if (a < 0) a += 360
  const crans: number[] = [0, 90, 180, 270, 360]
  if (grad === '30' || grad === '30-45') for (let x = 30; x < 360; x += 30) crans.push(x)
  if (grad === '45' || grad === '30-45') for (let x = 45; x < 360; x += 45) crans.push(x)
  const proche = crans.reduce((p, q) => (Math.abs(q - a) < Math.abs(p - a) ? q : p), crans[0])
  const r = Math.abs(proche - a) <= 6 ? proche : Math.round(a)
  return r % 360
}
