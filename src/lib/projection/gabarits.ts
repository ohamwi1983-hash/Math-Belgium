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
 *
 * Lot 1 des gabarits de « projection 3 » (décision du professeur du 10/12/2026, feu vert le 11/12) : grille de Horner,
 * triangle annoté, tableau de la loi de X (seule exception : le contrôle « Σ P = 1 », en option), plan de Gauss (le point
 * se place aux coordonnées TAPÉES ou glissées ; module et argument jamais calculés), triangle de Pascal, tableau libre.
 *
 * Lot 2 de « projection 3 » (11/12/2026) : histogramme / diagramme en bâtons (les barres se DESSINENT depuis les effectifs
 * tapés ; seule exception, en option : le polygone des effectifs cumulés, cumuls calculés), tableau à deux variables,
 * tableau de dichotomie, chaîne de composition, solutions sur le cercle (α et π − α, −α ou α + π placés : placer n'est pas
 * calculer), cases du principe multiplicatif, cadres du cours.
 */
import { analyser, enLatex, formaterDecimal } from './calculatrice'
import { reconnaitre } from './traceurEnrichi'

export type TypeGabarit =
  | 'signes'
  | 'variations'
  | 'arbre'
  | 'venn'
  | 'droite'
  | 'statistique'
  | 'valeurs'
  | 'moustaches'
  | 'doubleEntree'
  | 'cercle'
  // Lot 1 de « projection 3 » (11/12/2026).
  | 'horner'
  | 'triangle'
  | 'loi'
  | 'gauss'
  | 'pascal'
  | 'libre'
  // Lot 2 de « projection 3 » (11/12/2026).
  | 'histogramme'
  | 'deuxVariables'
  | 'dichotomie'
  | 'composition'
  | 'solutions'
  | 'multiplicatif'
  | 'cadre'

/** Gabarits marqués d'une pastille « nouveau » dans le menu jusqu'à leur première pose (planche du 29/11/2026, puis lot 1
 * du 11/12/2026). */
export const NOUVEAUX_GABARITS: TypeGabarit[] = [
  'moustaches',
  'doubleEntree',
  'cercle',
  'horner',
  'triangle',
  'loi',
  'gauss',
  'pascal',
  'libre',
  // Lot 2 (11/12/2026).
  'histogramme',
  'deuxVariables',
  'dichotomie',
  'composition',
  'solutions',
  'multiplicatif',
  'cadre',
]

/**
 * Groupes du menu « Gabarit ▾ » (lot 1 du 11/12/2026 : seize gabarits, une seule liste n'était plus lisible). Chaque groupe
 * a un titre ; les gabarits y sont sur deux colonnes. Les lots suivants (histogramme, dichotomie, cadres du cours…) se
 * rangent dans ces groupes (« Autres » accueille les cadres).
 */
export const GROUPES_MENU: { nom: string; types: TypeGabarit[] }[] = [
  // Lot 2 du 11/12/2026 : vingt-trois gabarits, mêmes quatre groupes (trois colonnes quand la fenêtre est large).
  { nom: 'Fonctions et algèbre', types: ['signes', 'variations', 'valeurs', 'horner', 'composition', 'dichotomie'] },
  { nom: 'Statistique et probabilités', types: ['statistique', 'histogramme', 'deuxVariables', 'moustaches', 'doubleEntree', 'loi', 'arbre', 'venn', 'pascal', 'multiplicatif'] },
  { nom: 'Géométrie et nombres', types: ['droite', 'triangle', 'cercle', 'solutions', 'gauss'] },
  { nom: 'Autres', types: ['libre', 'cadre'] },
]

/** Histogramme (classes contiguës, barres collées) ou diagramme en bâtons (valeurs, bâtons séparés). */
export type ModeHisto = 'batons' | 'histogramme'
/** Chaîne de composition : f∘g (g agit d'abord) ou g∘f (f agit d'abord). */
export type OrdreCompo = 'fg' | 'gf'
/** Équation trigonométrique des solutions sur le cercle : sin x = sin α, cos x = cos α, tan x = tan α. */
export type EquationCercle = 'sin' | 'cos' | 'tan'
/** Cadres du cours : sortes et couleurs des encadrés du cours (`components/chapter/Callouts.tsx`, jetons CLAIRS de
 * `index.css` — la page blanche est toujours claire) ; le mot du titre est toujours écrit (jamais la couleur seule).
 * Définition vert (`--good`), propriété violet (`--plan`), méthode orange (`--accent`), attention rouge (`--bad`, comme le
 * « piège » et l'attention de la page du cours), exemple bleu (`--sky`, comme l'exemple de la page du cours) ; fonds
 * éclaircis (mêlés de blanc) pour rester lisibles de loin. */
export type SorteCadre = 'definition' | 'propriete' | 'methode' | 'attention' | 'exemple'
export const SORTES_CADRE: { v: SorteCadre; nom: string; trait: string; fond: string; encre: string }[] = [
  { v: 'definition', nom: 'Définition', trait: '#2f7a4f', fond: '#ebf6ef', encre: '#24603e' },
  { v: 'propriete', nom: 'Propriété', trait: '#5b4ea3', fond: '#f4f2fb', encre: '#443a80' },
  { v: 'methode', nom: 'Méthode', trait: '#b65c1f', fond: '#f9efe5', encre: '#7a3c11' },
  { v: 'attention', nom: 'Attention', trait: '#b23a3a', fond: '#faecec', encre: '#8e2b2b' },
  { v: 'exemple', nom: 'Exemple', trait: '#2f6fb0', fond: '#ebf2fa', encre: '#1f4e7d' },
]

/** Forme du triangle annoté (un schéma, jamais une construction à l'échelle). */
export type FormeTriangle = 'acutangle' | 'obtusangle' | 'rectangle'
export const FORMES_TRIANGLE: { v: FormeTriangle; nom: string }[] = [
  { v: 'acutangle', nom: 'acutangle' },
  { v: 'obtusangle', nom: 'obtusangle' },
  { v: 'rectangle', nom: 'rectangle' },
]
/** Triangle rectangle (en A) : angle aigu auquel se rapportent « côté opposé » / « côté adjacent » (ou aucune étiquette). */
export type AngleTriangle = 'aucun' | 'B' | 'C'
/** Triangle de Pascal : en triangle (centré) ou en tableau (n en lignes, p en colonnes). */
export type FormePascal = 'triangle' | 'tableau'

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
  /** Arbre : niveaux (2 à 4) et branches par nœud (2 ou 3 ; lot 3 du 11/12/2026 : jusqu'à 3 × 3 = 27 feuilles et 4 niveaux de
   * 2 branches = 16 feuilles — 4 niveaux × 3 branches = 81 feuilles : refusé). */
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
  /** Grille de Horner : degré du polynôme (1 à 6). */
  degreHorner: number
  /** Triangle annoté : forme ; triangle rectangle : angle de référence des étiquettes opposé / adjacent. */
  formeTriangle: FormeTriangle
  angleTriangle: AngleTriangle
  /** Tableau de la loi de X : valeurs xᵢ (2 à 10), lignes xᵢ·P et xᵢ²·P, colonne Σ, contrôle « Σ P = 1 », disposition. */
  colonnesLoi: number
  esperanceLoi: boolean
  varianceLoi: boolean
  sommeLoi: boolean
  controleLoi: boolean
  orientationLoi: OrientationStat
  /** Plan de Gauss : axes de −n à n (2 à 10) ; module, argument et conjugué montrés. */
  gaussMax: number
  gaussModule: boolean
  gaussArgument: boolean
  gaussConjugue: boolean
  /** Triangle de Pascal : lignes (1 à 10), numéros n = 0… (et p en tableau), ligne mise en évidence (−1 = aucune), forme,
   * lignes 0 et 1 remplies de 1 (option décochée d'office). */
  lignesPascal: number
  numerosPascal: boolean
  evidencePascal: number
  formePascal: FormePascal
  rempliesPascal: boolean
  /** Tableau libre : lignes et colonnes (1 à 12), première ligne / colonne d'en-tête (fond léger). */
  lignesLibre: number
  colonnesLibre: number
  enteteLigneLibre: boolean
  enteteColonneLibre: boolean
  // ----- lot 2 (11/12/2026) : absents d'une ancienne séance = valeurs par défaut -----
  /** Histogramme / bâtons : forme, nombre de classes ou de valeurs (2 à 10), axe vertical de 0 à `maxHisto` (pas
   * `pasHisto`, au plus 40 graduations), polygone des effectifs cumulés (option CALCULÉE, décochée d'office). */
  modeHisto: ModeHisto
  colonnesHisto: number
  maxHisto: number
  pasHisto: number
  cumulHisto: boolean
  /** Tableau à deux variables : points (2 à 12), colonnes xᵢyᵢ, xᵢ², yᵢ², ligne Σ, disposition. */
  points2V: number
  xy2V: boolean
  x22V: boolean
  y22V: boolean
  somme2V: boolean
  orientation2V: OrientationStat
  /** Tableau de dichotomie : étapes (1 à 12), ligne « f(x) = … sur … », colonne b − a. */
  etapesDicho: number
  fonctionDicho: boolean
  longueurDicho: boolean
  /** Chaîne de composition : ordre, trois machines, cases des domaines. */
  ordreCompo: OrdreCompo
  troisCompo: boolean
  domainesCompo: boolean
  /** Solutions sur le cercle : équation. */
  equationCercle: EquationCercle
  /** Principe multiplicatif : cases (2 à 8), libellé de chaque étape au-dessus. */
  casesMulti: number
  libellesMulti: boolean
  /** Cadre du cours : sorte, lignes de texte (1 à 10), case du titre. */
  sorteCadre: SorteCadre
  lignesCadre: number
  titreCadre: boolean
  // ----- lot 3 (11/12/2026) : absents d'une ancienne séance = valeurs par défaut (= le gabarit d'avant) -----
  /** Arbre : case « produit » au bout de chaque chemin (vide, à remplir : jamais calculée). Absente = oui (comme avant). */
  produitArbre: boolean
  /** Venn : zones en effectifs (tapés) ou en probabilités (n / N, comme la vue « probabilités » du tableau à double entrée),
   * écrites en fraction (non simplifiée) ou en décimal. Absents = effectifs, fraction. */
  vueVenn: 'effectifs' | 'probabilites'
  formatVenn: 'fraction' | 'decimal'
  /** Droite graduée : 1 à 3 droites superposées (même graduation, nom de la condition à gauche) et dernière droite « ∩ » ou
   * « ∪ » à remplir par la classe. Absents = une droite, sans dernière droite (la droite d'avant). */
  droitesNb: number
  resultatDroite: 'aucun' | 'intersection' | 'reunion'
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
  degreHorner: 3,
  formeTriangle: 'acutangle',
  angleTriangle: 'B',
  colonnesLoi: 4,
  esperanceLoi: false,
  varianceLoi: false,
  sommeLoi: true,
  controleLoi: false,
  orientationLoi: 'horizontal',
  gaussMax: 5,
  gaussModule: true,
  gaussArgument: false,
  gaussConjugue: false,
  lignesPascal: 6,
  numerosPascal: true,
  evidencePascal: -1,
  formePascal: 'triangle',
  rempliesPascal: false,
  lignesLibre: 3,
  colonnesLibre: 4,
  enteteLigneLibre: true,
  enteteColonneLibre: false,
  modeHisto: 'histogramme',
  colonnesHisto: 4,
  maxHisto: 10,
  pasHisto: 1,
  cumulHisto: false,
  points2V: 5,
  xy2V: true,
  x22V: true,
  y22V: false,
  somme2V: true,
  orientation2V: 'vertical',
  etapesDicho: 4,
  fonctionDicho: true,
  longueurDicho: false,
  ordreCompo: 'fg',
  troisCompo: false,
  domainesCompo: true,
  equationCercle: 'sin',
  casesMulti: 3,
  libellesMulti: false,
  sorteCadre: 'definition',
  lignesCadre: 3,
  titreCadre: true,
  produitArbre: true,
  vueVenn: 'effectifs',
  formatVenn: 'fraction',
  droitesNb: 1,
  resultatDroite: 'aucun',
}

const oui = (v: unknown, defaut: boolean) => (typeof v === 'boolean' ? v : defaut)
const borne = (v: unknown, min: number, max: number, defaut: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : defaut)

/** Réglages complets et bornés (lecture tolérante : une donnée abîmée retombe sur la valeur par défaut). */
export function reglagesComplets(r: Partial<ReglagesGabarit> | undefined): ReglagesGabarit {
  const d = REGLAGES_DEFAUT
  const x = r ?? {}
  const niveaux = borne(x.niveaux, 2, 4, d.niveaux)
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
  const lignesPascal = borne(x.lignesPascal, 1, 10, d.lignesPascal)
  // Histogramme : axe vertical de 0 à max (nombre > 0), pas > 0, au plus 40 graduations ; sinon l'axe par défaut.
  let maxHisto = typeof x.maxHisto === 'number' && Number.isFinite(x.maxHisto) && x.maxHisto > 0 && x.maxHisto <= 100000 ? x.maxHisto : d.maxHisto
  let pasHisto = typeof x.pasHisto === 'number' && Number.isFinite(x.pasHisto) && x.pasHisto > 0 ? x.pasHisto : d.pasHisto
  if (maxHisto / pasHisto > 40 + 1e-9 || maxHisto / pasHisto < 1 - 1e-9) [maxHisto, pasHisto] = [d.maxHisto, d.pasHisto]
  return {
    facteurs: borne(x.facteurs, 1, 4, d.facteurs),
    valeurs: borne(x.valeurs, 1, 4, d.valeurs),
    produit: typeof x.produit === 'boolean' ? x.produit : d.produit,
    intervalles: borne(x.intervalles, 1, 4, d.intervalles),
    derivee: typeof x.derivee === 'boolean' ? x.derivee : d.derivee,
    derivee2: typeof x.derivee2 === 'boolean' ? x.derivee2 : d.derivee2,
    niveaux,
    // Lot 3 : 3 × 3 permis (27 feuilles) ; 4 niveaux toujours à 2 branches (16 feuilles).
    branches: niveaux === 4 ? 2 : borne(x.branches, 2, 3, d.branches),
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
    degreHorner: borne(x.degreHorner, 1, 6, d.degreHorner),
    formeTriangle: FORMES_TRIANGLE.some((f) => f.v === x.formeTriangle) ? (x.formeTriangle as FormeTriangle) : d.formeTriangle,
    angleTriangle: x.angleTriangle === 'aucun' || x.angleTriangle === 'C' ? x.angleTriangle : 'B',
    colonnesLoi: borne(x.colonnesLoi, 2, 10, d.colonnesLoi),
    esperanceLoi: oui(x.esperanceLoi, d.esperanceLoi),
    varianceLoi: oui(x.varianceLoi, d.varianceLoi),
    sommeLoi: oui(x.sommeLoi, d.sommeLoi),
    controleLoi: oui(x.controleLoi, d.controleLoi),
    orientationLoi: x.orientationLoi === 'vertical' ? 'vertical' : 'horizontal',
    gaussMax: borne(x.gaussMax, 2, 10, d.gaussMax),
    gaussModule: oui(x.gaussModule, d.gaussModule),
    gaussArgument: oui(x.gaussArgument, d.gaussArgument),
    gaussConjugue: oui(x.gaussConjugue, d.gaussConjugue),
    lignesPascal,
    numerosPascal: oui(x.numerosPascal, d.numerosPascal),
    // Ligne mise en évidence : −1 (aucune) ou une ligne qui existe.
    evidencePascal: borne(x.evidencePascal, -1, lignesPascal - 1, d.evidencePascal),
    formePascal: x.formePascal === 'tableau' ? 'tableau' : 'triangle',
    rempliesPascal: oui(x.rempliesPascal, d.rempliesPascal),
    lignesLibre: borne(x.lignesLibre, 1, 12, d.lignesLibre),
    colonnesLibre: borne(x.colonnesLibre, 1, 12, d.colonnesLibre),
    enteteLigneLibre: oui(x.enteteLigneLibre, d.enteteLigneLibre),
    enteteColonneLibre: oui(x.enteteColonneLibre, d.enteteColonneLibre),
    modeHisto: x.modeHisto === 'batons' ? 'batons' : 'histogramme',
    colonnesHisto: borne(x.colonnesHisto, 2, 10, d.colonnesHisto),
    maxHisto,
    pasHisto,
    cumulHisto: oui(x.cumulHisto, d.cumulHisto),
    points2V: borne(x.points2V, 2, 12, d.points2V),
    xy2V: oui(x.xy2V, d.xy2V),
    x22V: oui(x.x22V, d.x22V),
    y22V: oui(x.y22V, d.y22V),
    somme2V: oui(x.somme2V, d.somme2V),
    orientation2V: x.orientation2V === 'horizontal' ? 'horizontal' : 'vertical',
    etapesDicho: borne(x.etapesDicho, 1, 12, d.etapesDicho),
    fonctionDicho: oui(x.fonctionDicho, d.fonctionDicho),
    longueurDicho: oui(x.longueurDicho, d.longueurDicho),
    ordreCompo: x.ordreCompo === 'gf' ? 'gf' : 'fg',
    troisCompo: oui(x.troisCompo, d.troisCompo),
    domainesCompo: oui(x.domainesCompo, d.domainesCompo),
    equationCercle: x.equationCercle === 'cos' || x.equationCercle === 'tan' ? x.equationCercle : 'sin',
    casesMulti: borne(x.casesMulti, 2, 8, d.casesMulti),
    libellesMulti: oui(x.libellesMulti, d.libellesMulti),
    sorteCadre: SORTES_CADRE.some((c) => c.v === x.sorteCadre) ? (x.sorteCadre as SorteCadre) : d.sorteCadre,
    lignesCadre: borne(x.lignesCadre, 1, 10, d.lignesCadre),
    titreCadre: oui(x.titreCadre, d.titreCadre),
    produitArbre: oui(x.produitArbre, d.produitArbre),
    vueVenn: x.vueVenn === 'probabilites' ? 'probabilites' : 'effectifs',
    formatVenn: x.formatVenn === 'decimal' ? 'decimal' : 'fraction',
    droitesNb: borne(x.droitesNb, 1, 3, d.droitesNb),
    resultatDroite: x.resultatDroite === 'intersection' || x.resultatDroite === 'reunion' ? x.resultatDroite : 'aucun',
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
  /** Plan de Gauss : coordonnées TAPÉES (ou glissées) du point z, en texte ; vides = pas encore placé. */
  zRe?: string
  zIm?: string
  /** Arbre (lot 3) : nœuds repliés (« niveau-rang », ex. « 1-2 ») — leurs branches sont cachées, ce qui y est tapé est gardé. */
  replies?: string[]
  /** Droite graduée (lot 3) : intervalles des droites 2 et 3 (réunis ; la droite 1 garde `intervalles` / `combinaison`), et
   * de la dernière droite « ∩ » / « ∪ » (vide d'office : la classe la remplit). */
  autresDroites?: IntervalleDroite[][]
  resultat?: IntervalleDroite[]
  /** Cadre du cours (13/12/2026, « comme une zone de texte ») : rendu de chaque case écrite avec l'éditeur de texte du
   * cadre — « phrase » (mini-syntaxe du site : `$…$`, `**…**`) ou « formule » (toute la ligne en maths), comme l'outil
   * « Texte ». Posé à la PREMIÈRE modification de la case avec cet éditeur. Case absente (cadres d'avant, case jamais
   * retouchée) = rendu d'avant (`saisieVersLatex`), à l'identique. Voir `renduCaseCadre`. */
  rendus?: Record<string, RenduCase>
}

/** Rendu d'une case de cadre écrite avec l'éditeur de texte (13/12/2026). */
export type RenduCase = 'phrase' | 'formule'
/** Rendu d'une case : « phrase » / « formule » (éditeur du cadre) ou null = rendu d'avant (`saisieVersLatex`). Lecture
 * tolérante : autre type de gabarit, valeur abîmée = null. */
export function renduCaseCadre(g: Pick<Gabarit, 'type' | 'rendus'>, id: string): RenduCase | null {
  if (g.type !== 'cadre' || !g.rendus || typeof g.rendus !== 'object') return null
  const r = (g.rendus as Record<string, unknown>)[id]
  return r === 'phrase' || r === 'formule' ? r : null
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
  horner: 'Grille de Horner',
  triangle: 'Triangle annoté',
  loi: 'Tableau de la loi de X',
  gauss: 'Plan de Gauss',
  pascal: 'Triangle de Pascal',
  libre: 'Tableau libre',
  histogramme: 'Histogramme / bâtons',
  deuxVariables: 'Tableau à deux variables',
  dichotomie: 'Tableau de dichotomie',
  composition: 'Chaîne de composition',
  solutions: 'Solutions sur le cercle',
  multiplicatif: 'Principe multiplicatif',
  cadre: 'Cadre du cours',
}
export const TYPES_GABARITS = Object.keys(NOMS_GABARITS) as TypeGabarit[]
/** Type connu (lecture tolérante : un gabarit d'un type inconnu ou abîmé est ignoré, jamais une erreur). */
export const typeConnu = (t: unknown): t is TypeGabarit => TYPES_GABARITS.includes(t as TypeGabarit)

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
 * - expression (« x+3 », « (x−1)(x+3) », « 0,25 », « 1/2 ») : parseur de la calculatrice (fraction, virgule) — jamais
 *   quand la saisie contient une MAJUSCULE (« E(X) », « P(A) » : le parseur les lisait en minuscules, e·x) ;
 * - sinon : texte (mots en `\text{…}`, indices « x_i » gardés) ; lot 1 du 11/12/2026 : lettres grecques (α, β, γ, θ, Σ…,
 *   ou « alpha » seul), « ° », « √13 » / « √(…) », « ² » « ³ », « · », « z̄ » (barre du conjugué), sin, cos, tan, arg… droits.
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
  if (GREC_MOTS[t.toLowerCase()] && t === t.toLowerCase()) return GREC_MOTS[t]
  // « arcsin x » : le parseur de la calculatrice l'écrivait sin⁻¹ ; la page « Symboles » (13/12/2026) promet « arcsin ».
  if (!/[A-Z]/.test(t) && !/arc(sin|cos|tan)/.test(t))
    try {
      const arbre = analyser(t, { variable: true })
      return enLatex(arbre, 'rad', { fractions: true }).replace(/\\dfrac/g, '\\frac')
    } catch {
      // Texte libre : mots en \text{…}, le reste échappé.
    }
  // Morceaux de LaTeX posés pendant la lecture (lettres grecques, √, °…) : mis de côté sous un repère sans lettre ni virgule,
  // remis à la fin (les étapes suivantes ne les touchent pas).
  const gardes: string[] = []
  const garder = (latex: string) => `\uE000${gardes.push(latex) - 1}\uE001`
  return t
    .replace(/([A-Za-z])\u0304/g, (_, l: string) => garder(`\\overline{${l}}`))
    // Lot 2 (cadres du cours) : élision (« l’hypoténuse », « d'un ») et ordinal (« 1er », « 2e ») écrits en texte, jamais une
    // lettre de maths ; « f'(x) » (prime) n'est pas touché (pas de mot après l'apostrophe).
    .replace(/\b([A-Za-z])(['’])(?=[A-Za-zÀ-ÿ]{2,})/g, (_, l: string, a: string) => garder(`\\text{${l}${a === "'" ? '’' : a}}`))
    .replace(/\b(\d+)(er|re|e|ème|eme)(?![A-Za-zÀ-ÿ])/g, (_, d: string, s: string) => garder(`\\text{${d}${s}}`))
    // Lot 3 (droites superposées, probabilités) : ≤ ≥ ≠ (ou <= >= !=), ∩ ∪ dans un texte (« x ≥ 2 et x < 5 », « P(A ∩ B) »).
    .replace(/<=|≤/g, () => garder('\\leq '))
    .replace(/>=|≥/g, () => garder('\\geq '))
    .replace(/!=|≠/g, () => garder('\\neq '))
    .replace(/[∩∪]/g, (c) => garder(c === '∩' ? '\\cap ' : '\\cup '))
    // Page « Symboles » des petits claviers (13/12/2026) : ensembles, logique, relations, divers (`SYMBOLES_TEXTE`), ℝ₀ (∛ : après l'échappement, comme √).
    .replace(/[₀-₉]/g, (c) => garder(`_{${c.charCodeAt(0) - 0x2080}}`))
    .replace(/′/g, "'")
    .replace(/∃!/g, () => garder('\\exists! '))
    .replace(new RegExp(`[${Object.keys(SYMBOLES_TEXTE).join('')}]`, 'gu'), (c) => garder(SYMBOLES_TEXTE[c]))
    .replace(/[\\#$%&{}~^]/g, (c) => (c === '^' ? '^' : c === '\\' ? '' : `\\${c}`))
    .replace(/√\s*(\(([^()]*)\)|\d+(?:[.,]\d+)?|[A-Za-z])/g, (_, tout: string, dedans: string | undefined) => `${garder('\\sqrt')}{${dedans ?? tout}}`)
    .replace(/∛\s*(\(([^()]*)\)|\d+(?:[.,]\d+)?|[A-Za-z])/g, (_, tout: string, dedans: string | undefined) => `${garder('\\sqrt[3]')}{${dedans ?? tout}}`)
    // Racine encore sans nombre (touche « √ » / « ∛ » de la page Symboles, juste touchée) : le signe seul.
    .replace(/[√∛]/g, (c) => garder(c === '√' ? '\\surd ' : '\\sqrt[3]{\\phantom{x}}'))
    .replace(/°/g, () => garder('^{\\circ}'))
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/[·×]/g, (c) => garder(c === '·' ? '\\cdot ' : '\\times '))
    .replace(/[α-ωΑ-Ω]/g, (c) => (GREC[c] ? garder(`${GREC[c]} `) : c))
    .replace(/([A-Za-zÀ-ÿ]{2,})/g, (m) => (FONCTIONS_LATEX.has(m) ? garder(`\\${m} `) : MOTS_LATEX.has(m) ? m : `\\text{${m}}`))
    .replace(/,/g, '{,}')
    .replace(/\s+/g, '\\ ')
    .replace(/\uE000(\d+)\uE001/g, (_, i: string) => gardes[Number(i)])
}

/** Lettres grecques (minuscules et majuscules usuelles) → LaTeX. */
const GREC: Record<string, string> = {
  α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', ε: '\\varepsilon', θ: '\\theta', λ: '\\lambda', μ: '\\mu', π: '\\pi', ρ: '\\rho', σ: '\\sigma', φ: '\\varphi', ω: '\\omega',
  τ: '\\tau', Δ: '\\Delta', Σ: '\\Sigma', Ω: '\\Omega', Π: '\\Pi', Φ: '\\Phi',
}
/** Nom d'une lettre grecque tapé SEUL (« alpha » → α : le clavier de l'ordinateur n'a pas de lettres grecques). */
const GREC_MOTS: Record<string, string> = { alpha: '\\alpha', beta: '\\beta', gamma: '\\gamma', delta: '\\delta', theta: '\\theta', phi: '\\varphi', omega: '\\omega' }
/** Fonctions écrites en caractères droits dans un texte libre (« cos 30° », « arg z ») ; 13/12/2026 : arcsin, arccos,
 * arctan, lim (page « Symboles »). */
const FONCTIONS_LATEX = new Set(['sin', 'cos', 'tan', 'cot', 'arg', 'ln', 'log', 'exp', 'arcsin', 'arccos', 'arctan', 'lim'])
/** Symboles de la page « Symboles » (13/12/2026) écrits dans une case → LaTeX (tapés au clavier de l'ordinateur aussi). */
const SYMBOLES_TEXTE: Record<string, string> = {
  '∈': '\\in ', '∉': '\\notin ', '⊂': '\\subset ', '⊄': '\\not\\subset ', '⊆': '\\subseteq ', '∖': '\\setminus ', '∅': '\\varnothing ',
  'ℕ': '\\mathbb{N}', 'ℤ': '\\mathbb{Z}', 'ℚ': '\\mathbb{Q}', 'ℝ': '\\mathbb{R}', 'ℂ': '\\mathbb{C}',
  '⇒': '\\Rightarrow ', '⇐': '\\Leftarrow ', '⇔': '\\Leftrightarrow ', '∀': '\\forall ', '∃': '\\exists ', '∄': '\\nexists ', '¬': '\\neg ', '∧': '\\land ', '∨': '\\lor ',
  '≈': '\\approx ', '≡': '\\equiv ', '±': '\\pm ', '∓': '\\mp ', '÷': '\\div ', '∞': '\\infty ', '→': '\\to ', '↦': '\\mapsto ',
  '⊥': '\\perp ', '∥': '\\parallel ', '∠': '\\angle ', '…': '\\ldots ', '∘': '\\circ ', '∫': '\\int ',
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
  /** Texte aligné à gauche (lignes d'un cadre du cours, lot 2) ; absent = centré comme avant. */
  gauche?: boolean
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
  const lettres = ['A', 'B', 'C', 'D'][niveau - 1]
  if (branches === 2) return [lettres, `non ${lettres}`]
  return niveau === 1 ? ['A', 'B', 'C'] : niveau === 2 ? ['D', 'E', 'F'] : ['G', 'H', 'I']
}

/** Nœuds repliés d'un arbre (lecture tolérante : seulement des nœuds INTÉRIEURS qui existent, « niveau-rang »). */
export function repliesDe(g: Pick<Gabarit, 'replies' | 'r'>): Set<string> {
  const ok = new Set<string>()
  if (!Array.isArray(g.replies)) return ok
  for (const id of g.replies) {
    const m = typeof id === 'string' ? /^(\d)-(\d+)$/.exec(id) : null
    if (!m) continue
    const n = Number(m[1])
    const rang = Number(m[2])
    if (n >= 1 && n < g.r.niveaux && rang < Math.pow(g.r.branches, n)) ok.add(id)
  }
  return ok
}

/** Arbre : replier / déplier un nœud intérieur (« niveau-rang ») ; ce qui est tapé dans ses branches reste (caché). */
export function basculerRepli(g: Gabarit, id: string): Gabarit | null {
  if (g.type !== 'arbre') return null
  const r = repliesDe(g)
  const m = /^(\d)-(\d+)$/.exec(id)
  if (!m || Number(m[1]) < 1 || Number(m[1]) >= g.r.niveaux || Number(m[2]) >= Math.pow(g.r.branches, Number(m[1]))) return null
  if (r.has(id)) r.delete(id)
  else r.add(id)
  const n: Gabarit = { ...g, replies: [...r].sort() }
  if (r.size === 0) delete n.replies
  return n
}

/** Nœuds intérieurs visibles d'un arbre (ceux qu'on peut replier / déplier), dans l'ordre de lecture. */
export function noeudsRepliables(g: Gabarit): { id: string; replie: boolean }[] {
  if (g.type !== 'arbre' || g.r.niveaux < 3) return []
  const reps = repliesDe(g)
  const res: { id: string; replie: boolean }[] = []
  const B = g.r.branches
  const visiter = (n: number, rang: number) => {
    if (n >= g.r.niveaux) return
    const id = `${n}-${rang}`
    if (n >= 1) res.push({ id, replie: reps.has(id) })
    if (n >= 1 && reps.has(id)) return
    for (let b = 0; b < B; b++) visiter(n + 1, rang * B + b)
  }
  visiter(0, 0)
  return res
}

/** Arbre « d'avant » (2 ou 3 niveaux, au plus 9 feuilles, rien de replié) : disposition d'avant le lot 3, octet pour octet. */
const arbreAncien = (g: Gabarit) => g.r.niveaux <= 3 && Math.pow(g.r.branches, g.r.niveaux) <= 9 && repliesDe(g).size === 0

function arbre(g: Gabarit): Disposition {
  return arbreAncien(g) ? arbrePetit(g) : arbreGrand(g)
}

function arbrePetit(g: Gabarit): Disposition {
  const N = g.r.niveaux
  const B = g.r.branches
  const feuilles = Math.pow(B, N)
  const esp = Math.min(118, 660 / feuilles)
  const L = N === 2 ? 270 : 220
  const X0 = 24
  const NOEUD = 76
  // Lot 3 : case « produit » en option (absente d'une ancienne séance = oui : disposition d'avant).
  const PROD = g.r.produitArbre ? 130 : 0
  const w = X0 + N * L + NOEUD / 2 + (PROD ? 24 + PROD : 24)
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
    if (nd.niveau === N && PROD) cases.push({ id: `f${id}`, x: xN(N) + NOEUD / 2 + 24, y: nd.y - 22, w: PROD, h: 44, nom: `produit de la feuille ${nd.rang + 1}`, pointillee: true, taille: 22, couleur: '#33434f' })
  }
  formes.push({ f: 'cercle', cx: X0, cy: h / 2, r: 5, bord: TRAIT, fond: TRAIT, ep: 2 })
  return { w, h, formes, cases }
}

/**
 * Grand arbre (lot 3 du 11/12/2026) : 4 niveaux de 2 branches (16 feuilles) ou 3 × 3 (27 feuilles), et tout arbre dont des
 * nœuds sont REPLIÉS (leurs branches cachées, trois points après le nœud ; ce qui y était tapé est gardé). MÊMES identifiants
 * de cases que l'arbre d'avant (`n<niveau>-<rang>`, `p…`, `f…` au bout des chemins) : changer un réglage garde ce qui est tapé
 * dans les cases qui existent encore. Lisible de loin : la hauteur est partagée entre les chemins VISIBLES (un nœud replié
 * compte pour un), cases et texte suivent la place de chaque nœud ; quand elle manque (plus de 9 chemins visibles), la
 * probabilité de la branche se met juste avant le nœud, sur la branche (jamais deux cases l'une sur l'autre).
 */
function arbreGrand(g: Gabarit): Disposition {
  const N = g.r.niveaux
  const B = g.r.branches
  const reps = repliesDe(g)
  const replie = (n: number, rang: number) => n >= 1 && n < N && reps.has(`${n}-${rang}`)
  const places = (n: number, rang: number): number => {
    if (n === N || replie(n, rang)) return 1
    let s = 0
    for (let b = 0; b < B; b++) s += places(n + 1, rang * B + b)
    return s
  }
  const S = places(0, 0)
  const esp = Math.min(118, 660 / S)
  // Assez de place entre deux chemins : probabilité au milieu de la branche (comme l'arbre d'avant) ; sinon juste avant le nœud.
  const milieu = esp >= 72
  const L = N === 2 ? 270 : N === 3 ? 240 : 222
  const X0 = 24
  const NOEUD = 76
  const PW = 92
  const PROD = g.r.produitArbre ? 130 : 0
  const w = X0 + N * L + NOEUD / 2 + 24 + PROD + (PROD ? 0 : 20)
  const h = S * esp
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const xN = (n: number) => X0 + n * L
  // Parcours : chaque nœud visible reçoit la bande de ses chemins visibles (ordonnée = milieu de la bande).
  const visiter = (n: number, rang: number, debut: number, py: number) => {
    const nb = places(n, rang)
    const y = (debut + nb / 2) * esp
    if (n >= 1) {
      const id = `${n}-${rang}`
      const noms = nomsNiveau(n, B)
      const nomDefaut = noms[rang % B]
      const place = nb * esp
      const hL = Math.round(Math.min(52, Math.max(16, place - 3)))
      const hP = Math.round(Math.min(44, Math.max(16, place - 3)))
      const tL = Math.min(30, Math.round(hL * 0.8))
      const tP = Math.min(24, Math.round(hP * 0.68))
      const x1 = n === 1 ? X0 : xN(n - 1) + NOEUD / 2 - 4
      const xLab = xN(n) - NOEUD / 2
      cases.push({ id: `n${id}`, x: xLab, y: y - hL / 2, w: NOEUD, h: hL, defaut: nomDefaut, nom: `événement ${nomDefaut} (niveau ${n})`, taille: tL })
      const nomP = `probabilité de la branche vers ${nomLisible(g, `n${id}`, nomDefaut)} (niveau ${n})`
      if (milieu) {
        const x2 = xLab + 4
        formes.push({ f: 'ligne', x1, y1: py, x2, y2: y, ep: 3 })
        const mx = (x1 + x2) / 2
        const my = (py + y) / 2
        const haut = y < py || (y === py && rang % B === 0)
        cases.push({ id: `p${id}`, x: mx - PW / 2, y: haut ? my - 50 : my + 4, w: PW, h: 44, nom: nomP, pointillee: true, fond: true, taille: 24 })
      } else {
        // Branche jusqu'à la case de probabilité, posée sur la branche juste avant le nœud.
        const xp = xLab - 6 - PW
        formes.push({ f: 'ligne', x1, y1: py, x2: xp - 2, y2: y, ep: 3 })
        formes.push({ f: 'ligne', x1: xp + PW, y1: y, x2: xLab + 4, y2: y, ep: 3 })
        cases.push({ id: `p${id}`, x: xp, y: y - hP / 2, w: PW, h: hP, nom: nomP, pointillee: true, fond: true, taille: tP })
      }
      if (replie(n, rang)) {
        // Nœud replié : trois points après lui (des branches sont cachées).
        for (let i = 0; i < 3; i++) formes.push({ f: 'cercle', cx: xLab + NOEUD + 12 + i * 13, cy: y, r: 3.5, bord: TRAIT, fond: TRAIT, ep: 1 })
        return
      }
      if (n === N) {
        if (PROD) cases.push({ id: `f${id}`, x: xN(N) + NOEUD / 2 + 24, y: y - hP / 2, w: PROD, h: hP, nom: `produit de la feuille ${rang + 1}`, pointillee: true, taille: Math.min(22, tP), couleur: '#33434f' })
        return
      }
    }
    let d = debut
    for (let b = 0; b < B; b++) {
      const r2 = rang * B + b
      visiter(n + 1, r2, d, y)
      d += places(n + 1, r2)
    }
  }
  visiter(0, 0, 0, h / 2)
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
  if (g.r.vueVenn === 'probabilites') return vennProbabilites(g, { w, h, formes, cases })
  return { w, h, formes, cases }
}

/** Effectifs tapés dans les zones du Venn et effectif total N (null dès qu'une zone est vide ou illisible). */
export function effectifsVenn(g: Pick<Gabarit, 'cases' | 'r'>): { valeurs: Record<string, number | null>; total: number | null } {
  const ids = g.r.ensembles === 3 ? ['z100', 'z010', 'z001', 'z110', 'z101', 'z011', 'z111', 'z000'] : ['z10', 'z11', 'z01', 'z00']
  const valeurs = Object.fromEntries(ids.map((id) => [id, lireNombre(g.cases[id])])) as Record<string, number | null>
  const l = Object.values(valeurs)
  return { valeurs, total: l.every((v) => v !== null) ? (l as number[]).reduce((a, b) => a + b, 0) : null }
}

/**
 * Venn, vue « probabilités » (lot 3 du 11/12/2026) — faite comme celle du tableau à double entrée (même exception décidée par
 * le professeur) : chaque zone montre n / N (fraction non simplifiée, ou décimal) à partir des effectifs TAPÉS, seulement quand
 * toutes les zones sont remplies ; sinon les zones restent vides et une phrase le dit. Zones inertes dans cette vue (on tape
 * les effectifs dans la vue « effectifs ») ; mêmes places, mêmes identifiants : rien ne saute quand on change de vue.
 */
function vennProbabilites(g: Gabarit, d: Disposition): Disposition {
  const { valeurs, total: N } = effectifsVenn(g)
  const format = g.r.formatVenn
  const cases = d.cases.map((c): CaseGabarit => {
    if (!(c.id in valeurs)) return c
    const v = valeurs[c.id]
    return { ...c, latex: v !== null && N ? latexProba(v, N, format) : '', inerte: true, taille: format === 'fraction' ? (c.h >= 52 ? 28 : 26) : 28 }
  })
  cases.push({
    id: 'etq-n',
    x: 0,
    y: d.h + 8,
    w: d.w,
    h: 48,
    inerte: true,
    taille: 22,
    couleur: N ? '#51626f' : '#a3410a',
    latex: N ? `\\text{Chaque zone divisée par l'effectif total } N = ${latexNombre(N)}` : `\\text{Tapez d'abord l'effectif de chaque zone.}`,
    nom: 'effectif total',
  })
  return { ...d, h: d.h + 60, cases }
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
  const formes: Forme[] = []
  traitsDroite(formes, { Y: 86, X0: M, U, de, a, pas, n, xMin: 8, xFin: w, intervalles: g.intervalles ?? [], combinaison: g.combinaison ?? 'reunion' })
  return { w, h, formes, cases: [] }
}

/**
 * Traits d'UNE droite graduée (la droite d'avant, et chaque droite des droites superposées du lot 3) : blocs gardé / exclu
 * (mots au-dessus), droite et flèche, graduations et nombres, bornes hors graduation en gras, crochets comme le cours.
 * `X0` = abscisse de la graduation `de` ; `xMin` = début de la droite ; `xFin` = bout de la flèche + 8.
 */
function traitsDroite(
  formes: Forme[],
  o: { Y: number; X0: number; U: number; de: number; a: number; pas: number; n: number; xMin: number; xFin: number; intervalles: IntervalleDroite[]; combinaison: 'reunion' | 'intersection' },
): Morceau1D[] {
  const { Y, X0, U, de, a, pas, n, xMin } = o
  const X = (v: number) => X0 + ((v - de) / pas) * U
  const xMax = o.xFin - 26
  const { morceaux, erreur } = lireIntervalles(o.intervalles)
  const garde = erreur ? [] : o.combinaison === 'intersection' ? intersection(morceaux) : reunion(morceaux)
  const vx = (v: number) => (v === -Infinity ? xMin : v === Infinity ? xMax : Math.max(xMin, Math.min(xMax, X(v))))
  const HB = 28
  if (!erreur && o.intervalles.length > 0) {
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
  formes.push({ f: 'ligne', x1: xMin, y1: Y, x2: o.xFin - 14, y2: Y, ep: 3, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${o.xFin - 26} ${Y - 10} L ${o.xFin - 8} ${Y} L ${o.xFin - 26} ${Y + 10} Z`, fond: TRAIT })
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
  return garde
}

// ---------- droites superposées (lot 3 du 11/12/2026) ----------

/** Intervalles d'une droite lus avec tolérance (une donnée abîmée est ignorée, jamais une erreur). */
function intervallesValides(l: unknown): IntervalleDroite[] {
  if (!Array.isArray(l)) return []
  return l
    .filter((x): x is IntervalleDroite => !!x && typeof x === 'object' && typeof (x as IntervalleDroite).g === 'string' && typeof (x as IntervalleDroite).d === 'string')
    .slice(0, 3)
    .map((x) => ({ g: x.g, d: x.d, gOuvert: x.gOuvert === true, dOuvert: x.dOuvert === true }))
}

/** Intervalle proposé pour une droite ajoutée (droite 2, droite 3) : à changer dans l'éditeur. */
export const DEFAUTS_DROITES: IntervalleDroite[] = [
  { g: '1', d: '+∞', gOuvert: true, dOuvert: true },
  { g: '−∞', d: '4', gOuvert: true, dOuvert: false },
]

/** Droites superposées (au moins deux droites, ou une dernière droite « ∩ » / « ∪ ») ; sinon la droite d'avant, à l'identique. */
export const droitesSuperposees = (g: Pick<Gabarit, 'r'>) => g.r.droitesNb >= 2 || g.r.resultatDroite !== 'aucun'

/** Les droites des conditions (1 à 3) : la droite 1 garde `intervalles` / `combinaison` ; les droites 2 et 3, `autresDroites`
 * (réunion). */
export function droitesDe(g: Gabarit): { intervalles: IntervalleDroite[]; combinaison: 'reunion' | 'intersection' }[] {
  const autres = Array.isArray(g.autresDroites) ? g.autresDroites : []
  return Array.from({ length: g.r.droitesNb }, (_, i) =>
    i === 0 ? { intervalles: intervallesValides(g.intervalles), combinaison: g.combinaison === 'intersection' ? 'intersection' : 'reunion' } : { intervalles: intervallesValides(autres[i - 1]), combinaison: 'reunion' },
  )
}

/** Ajouter une droite (au plus 3) : elle reçoit un intervalle proposé (ou celui qu'elle avait, si elle a déjà existé). */
export function ajouterDroite(g: Gabarit): Gabarit | null {
  if (g.type !== 'droite' || g.r.droitesNb >= 3) return null
  const nb = g.r.droitesNb + 1
  const autres = (Array.isArray(g.autresDroites) ? g.autresDroites : []).map(intervallesValides)
  while (autres.length < nb - 1) autres.push([{ ...DEFAUTS_DROITES[autres.length] }])
  return { ...g, r: reglagesComplets({ ...g.r, droitesNb: nb }), autresDroites: autres }
}

/** Retirer la droite i (0 = la première) quand il y en a au moins deux : les suivantes remontent (intervalles et nom). */
export function retirerDroite(g: Gabarit, i: number): Gabarit | null {
  const nb = g.r.droitesNb
  if (g.type !== 'droite' || nb < 2 || i < 0 || i >= nb) return null
  const toutes = droitesDe(g)
  toutes.splice(i, 1)
  const cases = { ...g.cases }
  for (let j = i; j < nb; j++) {
    const suivant = g.cases[`cond-${j + 1}`]
    if (j < nb - 1 && suivant !== undefined) cases[`cond-${j}`] = suivant
    else delete cases[`cond-${j}`]
  }
  return {
    ...g,
    r: reglagesComplets({ ...g.r, droitesNb: nb - 1 }),
    intervalles: toutes[0].intervalles,
    combinaison: toutes[0].combinaison,
    autresDroites: toutes.slice(1).map((d) => d.intervalles),
    cases,
  }
}

/** Dernière droite « ∩ » / « ∪ » / aucune. Ses intervalles (tapés par la classe) restent si on la cache puis la remet. */
export function changerResultatDroite(g: Gabarit, v: ReglagesGabarit['resultatDroite']): Gabarit | null {
  if (g.type !== 'droite' || g.r.resultatDroite === v) return null
  return { ...g, r: reglagesComplets({ ...g.r, resultatDroite: v }), resultat: intervallesValides(g.resultat) }
}

/**
 * Droites superposées (lot 3 du 11/12/2026 ; 4e Inéquations, 5e) : 1 à 3 droites alignées sur la MÊME graduation, chacune avec
 * le nom de sa condition dans une case à gauche (« x > 2 », vide d'office, hachurée), ses blocs gardé / exclu et ses crochets
 * (mêmes couleurs que la droite d'avant) ; jamais de pointillés aux bornes (décision du professeur, 11/12/2026 : ils
 * souffleraient la réponse) ; en option une
 * dernière droite « ∩ » ou « ∪ » VIDE d'office : la classe la remplit (intervalles tapés dans l'éditeur, ou au stylo) — rien
 * n'est calculé.
 */
/** Ordonnée (px à l'échelle 1) de la droite de chaque rangée des droites superposées : conditions, puis dernière droite. */
export function rangsDroites(g: Gabarit): { cle: number | 'resultat'; y: number }[] {
  const nb = g.r.droitesNb
  const l: { cle: number | 'resultat'; y: number }[] = Array.from({ length: nb }, (_, i) => ({ cle: i, y: 56 + i * RH_DROITES }))
  if (g.r.resultatDroite !== 'aucun') l.push({ cle: 'resultat', y: 56 + nb * RH_DROITES + SEP_DROITES })
  return l
}
const RH_DROITES = 136
const SEP_DROITES = 14

function droites(g: Gabarit): Disposition {
  const { de, a, pas } = g.r
  const n = Math.max(1, Math.round((a - de) / pas))
  const U = Math.max(36, Math.min(100, 900 / n))
  const LAB = 220
  const M = 56
  const w = LAB + M + n * U + M + 20
  const RH = RH_DROITES
  const conds = droitesDe(g)
  const res = g.r.resultatDroite
  const rangs = conds.length + (res === 'aucun' ? 0 : 1)
  const SEP = res === 'aucun' ? 0 : SEP_DROITES
  const h = rangs * RH + SEP + 8
  const ys = rangsDroites(g).map((x) => x.y)
  const Yde = (i: number) => ys[i]
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  conds.forEach((c, i) => {
    const Y = Yde(i)
    traitsDroite(formes, { Y, X0: LAB + M, U, de, a, pas, n, xMin: LAB + 8, xFin: w, intervalles: c.intervalles, combinaison: c.combinaison })
    cases.push({ id: `cond-${i}`, x: 8, y: Y - 32, w: LAB - 28, h: 64, nom: `condition de la droite ${i + 1}`, hachuree: true, taille: 28 })
  })
  if (res !== 'aucun') {
    const Y = Yde(conds.length)
    const ySep = Y - 56 - SEP / 2 + 4
    formes.push({ f: 'ligne', x1: 8, y1: ySep, x2: w - 8, y2: ySep, ep: 2, couleur: '#c7d1d8' })
    traitsDroite(formes, { Y, X0: LAB + M, U, de, a, pas, n, xMin: LAB + 8, xFin: w, intervalles: intervallesValides(g.resultat), combinaison: 'reunion' })
    cases.push({ id: 'etq-op', x: 8, y: Y - 34, w: LAB - 28, h: 68, latex: res === 'intersection' ? '\\cap' : '\\cup', inerte: true, taille: 52, nom: res === 'intersection' ? 'intersection des conditions' : 'réunion des conditions' })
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
      return droitesSuperposees(g) ? droites(g) : droite(g)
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
    case 'horner':
      return horner(g)
    case 'triangle':
      return triangle(g)
    case 'loi':
      return loi(g)
    case 'gauss':
      return gauss(g)
    case 'pascal':
      return pascal(g)
    case 'libre':
      return libre(g)
    case 'histogramme':
      return histogramme(g)
    case 'deuxVariables':
      return deuxVariables(g)
    case 'dichotomie':
      return dichotomie(g)
    case 'composition':
      return composition(g)
    case 'solutions':
      return solutionsCercle(g)
    case 'multiplicatif':
      return multiplicatif(g)
    case 'cadre':
      return cadre(g)
    default:
      // Type inconnu (séance abîmée, version plus récente) : rien à dessiner, jamais une erreur.
      return { w: 1, h: 1, formes: [], cases: [] }
  }
}

/** Nouveau gabarit : centré en largeur, sous la petite barre ; échelle réduite s'il est plus large que la page. */
export function nouveauGabarit(type: TypeGabarit, r: ReglagesGabarit, id: string): Gabarit {
  const g: Gabarit = { genre: 'gabarit', id, type, x: 0, y: 0, k: 1, r: reglagesComplets(r), cases: {} }
  if (type === 'droite') {
    g.intervalles = [{ g: '−2', d: '3', gOuvert: true, dOuvert: false }]
    g.combinaison = 'reunion'
    // Lot 3 : droites superposées — un intervalle proposé par droite ajoutée ; dernière droite vide (la classe la remplit).
    if (g.r.droitesNb >= 2) g.autresDroites = DEFAUTS_DROITES.slice(0, g.r.droitesNb - 1).map((x) => [{ ...x }])
    if (g.r.resultatDroite !== 'aucun') g.resultat = []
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
  if (type === 'gauss') {
    g.zRe = ''
    g.zIm = ''
  }
  if (type === 'solutions') {
    g.angle = ''
    g.unite = 'deg'
  }
  const d = disposer(g)
  // Solutions sur le cercle (lot 2) : comme le cercle, à gauche, son panneau à côté (à droite).
  if (type === 'solutions') {
    g.k = Math.round(Math.min(1, 800 / d.w, 600 / d.h) * 1000) / 1000
    g.x = 16
    g.y = Math.round(Math.max(96, Math.min(130, (720 - d.h * g.k) / 2 - 20)))
    return g
  }
  // Grand arbre (lot 3 : 16 ou 27 chemins) : toute la hauteur utile de la page, pour rester lisible.
  if (type === 'arbre' && !arbreAncien(g)) {
    g.k = Math.round(Math.min(1, 1200 / d.w, 560 / d.h) * 1000) / 1000
    g.x = Math.round((1280 - d.w * g.k) / 2)
    g.y = Math.round(Math.max(84, Math.min(130, (720 - d.h * g.k) / 2 - 20)))
    return g
  }
  // Droites superposées (lot 3) : la petite barre de l'objet tient au-dessus (le nom de la première condition reste visible).
  if (type === 'droite' && droitesSuperposees(g)) {
    g.k = Math.round(Math.min(1, 1200 / d.w, 512 / d.h) * 1000) / 1000
    g.x = Math.round((1280 - d.w * g.k) / 2)
    g.y = Math.round(Math.max(140, Math.min(160, (720 - d.h * g.k) / 2)))
    return g
  }
  // Cercle : son panneau se met à côté (pas de clavier dessous), il peut prendre presque toute la hauteur, à gauche.
  const cercleG = type === 'cercle'
  // Plan de Gauss (lot 1) : à gauche, assez petit pour que le panneau « Placer le point » tienne à sa droite.
  if (type === 'gauss') {
    g.k = Math.round(Math.min(1, 860 / d.w, 560 / d.h) * 1000) / 1000
    g.x = 12
    g.y = Math.round(Math.max(96, Math.min(130, (720 - d.h * g.k) / 2 - 20)))
    return g
  }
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

/** Tableau de la loi de X : prochaine ligne facultative pas encore montrée (xᵢ·P, puis xᵢ²·P). */
const prochaineLigneLoi = (r: ReglagesGabarit): 'esperanceLoi' | 'varianceLoi' | null => (!r.esperanceLoi ? 'esperanceLoi' : !r.varianceLoi ? 'varianceLoi' : null)
/** Loi de X, comme le tableau statistique : « + colonne » / « + ligne » gardent leur sens géométrique (une valeur de plus,
 * ou la ligne facultative suivante). */
const sensLoi = (g: Gabarit, geste: 'colonne' | 'ligne'): 'valeur' | 'caracteristique' => ((g.r.orientationLoi === 'vertical') === (geste === 'ligne') ? 'valeur' : 'caracteristique')
function ajouterLoi(g: Gabarit, quoi: 'valeur' | 'caracteristique'): Gabarit | null {
  const r = { ...g.r }
  if (quoi === 'valeur') {
    if (r.colonnesLoi >= 10) return null
    r.colonnesLoi += 1
  } else {
    const k = prochaineLigneLoi(r)
    if (!k) return null
    r[k] = true
  }
  return { ...g, r: reglagesComplets(r) }
}
const peutLoi = (g: Gabarit, quoi: 'valeur' | 'caracteristique') => (quoi === 'valeur' ? g.r.colonnesLoi < 10 : prochaineLigneLoi(g.r) !== null)
/** Ce que fait « + colonne » / « + ligne » d'un tableau de la loi de X (titre du bouton). */
export function aideAjoutLoi(g: Gabarit, geste: 'colonne' | 'ligne'): string {
  if (sensLoi(g, geste) === 'valeur') return 'Une valeur de plus'
  const k = prochaineLigneLoi(g.r)
  return k === 'esperanceLoi' ? 'Ajouter la ligne xᵢ·P(X = xᵢ) (espérance)' : k === 'varianceLoi' ? 'Ajouter la ligne xᵢ²·P(X = xᵢ) (variance)' : 'Toutes les lignes sont déjà dans le tableau'
}

/** Réglages « + colonne » / « + ligne » d'un gabarit posé (null = pas de sens pour ce type). */
export function ajouterColonne(g: Gabarit): Gabarit | null {
  const r = { ...g.r }
  if (g.type === 'loi') return ajouterLoi(g, sensLoi(g, 'colonne'))
  if (g.type === 'signes') r.valeurs = Math.min(4, r.valeurs + 1)
  else if (g.type === 'variations') r.intervalles = Math.min(4, r.intervalles + 1)
  else if (g.type === 'statistique') return ajouterStat(g, sensStat(g, 'colonne'))
  else if (g.type === 'valeurs') r.colonnes = Math.min(10, r.colonnes + 1)
  else if (g.type === 'doubleEntree') r.colonnesDE = Math.min(6, r.colonnesDE + 1)
  else if (g.type === 'horner') r.degreHorner = Math.min(6, r.degreHorner + 1)
  else if (g.type === 'libre') r.colonnesLibre = Math.min(12, r.colonnesLibre + 1)
  else if (g.type === 'histogramme') r.colonnesHisto = Math.min(10, r.colonnesHisto + 1)
  else if (g.type === 'multiplicatif') r.casesMulti = Math.min(8, r.casesMulti + 1)
  else if (g.type === 'deuxVariables') return ajouter2V(g, sens2V(g, 'colonne'))
  else return null
  return { ...g, r: reglagesComplets(r) }
}
export function ajouterLigne(g: Gabarit): Gabarit | null {
  const r = { ...g.r }
  if (g.type === 'loi') return ajouterLoi(g, sensLoi(g, 'ligne'))
  if (g.type === 'signes') r.facteurs = Math.min(4, r.facteurs + 1)
  else if (g.type === 'valeurs') r.lignesValeurs = Math.min(3, r.lignesValeurs + 1)
  else if (g.type === 'variations' && !r.derivee) r.derivee = true
  else if (g.type === 'statistique') return ajouterStat(g, sensStat(g, 'ligne'))
  else if (g.type === 'doubleEntree') r.lignesDE = Math.min(6, r.lignesDE + 1)
  else if (g.type === 'pascal') r.lignesPascal = Math.min(10, r.lignesPascal + 1)
  else if (g.type === 'libre') r.lignesLibre = Math.min(12, r.lignesLibre + 1)
  else if (g.type === 'dichotomie') r.etapesDicho = Math.min(12, r.etapesDicho + 1)
  else if (g.type === 'cadre') r.lignesCadre = Math.min(10, r.lignesCadre + 1)
  else if (g.type === 'deuxVariables') return ajouter2V(g, sens2V(g, 'ligne'))
  else return null
  return { ...g, r: reglagesComplets(r) }
}
export const peutAjouterColonne = (g: Gabarit) =>
  (g.type === 'signes' && g.r.valeurs < 4) ||
  (g.type === 'variations' && g.r.intervalles < 4) ||
  (g.type === 'statistique' && peutStat(g, sensStat(g, 'colonne'))) ||
  (g.type === 'valeurs' && g.r.colonnes < 10) ||
  (g.type === 'doubleEntree' && g.r.colonnesDE < 6) ||
  (g.type === 'horner' && g.r.degreHorner < 6) ||
  (g.type === 'loi' && peutLoi(g, sensLoi(g, 'colonne'))) ||
  (g.type === 'libre' && g.r.colonnesLibre < 12) ||
  (g.type === 'histogramme' && g.r.colonnesHisto < 10) ||
  (g.type === 'multiplicatif' && g.r.casesMulti < 8) ||
  (g.type === 'deuxVariables' && peut2V(g, sens2V(g, 'colonne')))
export const peutAjouterLigne = (g: Gabarit) =>
  (g.type === 'signes' && g.r.facteurs < 4) ||
  (g.type === 'valeurs' && g.r.lignesValeurs < 3) ||
  (g.type === 'variations' && !g.r.derivee) ||
  (g.type === 'statistique' && peutStat(g, sensStat(g, 'ligne'))) ||
  (g.type === 'doubleEntree' && g.r.lignesDE < 6) ||
  (g.type === 'loi' && peutLoi(g, sensLoi(g, 'ligne'))) ||
  (g.type === 'pascal' && g.r.lignesPascal < 10) ||
  (g.type === 'libre' && g.r.lignesLibre < 12) ||
  (g.type === 'dichotomie' && g.r.etapesDicho < 12) ||
  (g.type === 'cadre' && g.r.lignesCadre < 10) ||
  (g.type === 'deuxVariables' && peut2V(g, sens2V(g, 'ligne')))
/** Types dont la petite barre propose « + colonne » / « + ligne » (le bouton est grisé quand on ne peut plus ajouter). */
export const AVEC_COLONNE: TypeGabarit[] = ['signes', 'variations', 'statistique', 'valeurs', 'doubleEntree', 'horner', 'loi', 'libre', 'histogramme', 'deuxVariables', 'multiplicatif']
export const AVEC_LIGNE: TypeGabarit[] = ['signes', 'valeurs', 'variations', 'statistique', 'doubleEntree', 'loi', 'pascal', 'libre', 'deuxVariables', 'dichotomie', 'cadre']

/** Tableau de variations : ajouter / retirer la ligne de f″. Retirer GARDE ce qui y était tapé (caché) : la remettre le
 * fait revenir ; Ctrl+Z défait l'un comme l'autre. */
export function basculerDerivee2(g: Gabarit, avec: boolean): Gabarit | null {
  if (g.type !== 'variations' || g.r.derivee2 === avec) return null
  return { ...g, r: reglagesComplets({ ...g.r, derivee2: avec }) }
}

/** Triangle de Pascal : ligne mise en évidence suivante (aucune → 0 → 1 → … → dernière → aucune). */
export function evidenceSuivante(g: Gabarit): Gabarit | null {
  if (g.type !== 'pascal') return null
  const ev = g.r.evidencePascal + 1
  return { ...g, r: reglagesComplets({ ...g.r, evidencePascal: ev >= g.r.lignesPascal ? -1 : ev }) }
}
/** Triangle annoté : forme suivante (acutangle → obtusangle → rectangle) ; les cases tapées restent (mêmes identifiants). */
export function formeTriangleSuivante(g: Gabarit): Gabarit | null {
  if (g.type !== 'triangle') return null
  const i = FORMES_TRIANGLE.findIndex((f) => f.v === g.r.formeTriangle)
  return { ...g, r: reglagesComplets({ ...g.r, formeTriangle: FORMES_TRIANGLE[(i + 1) % FORMES_TRIANGLE.length].v }) }
}
/** Triangle rectangle : angle de référence des étiquettes suivant (B̂ → Ĉ → aucune → B̂). */
export function angleTriangleSuivant(g: Gabarit): Gabarit | null {
  if (g.type !== 'triangle' || g.r.formeTriangle !== 'rectangle') return null
  const suivant: Record<AngleTriangle, AngleTriangle> = { B: 'C', C: 'aucun', aucun: 'B' }
  return { ...g, r: reglagesComplets({ ...g.r, angleTriangle: suivant[g.r.angleTriangle] }) }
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
  if (g.type !== 'statistique' && g.type !== 'loi' && g.type !== 'deuxVariables') return null
  // Tableau de la loi de X (lot 1 du 11/12/2026) et tableau à deux variables (lot 2) : même geste, leur propre disposition.
  const r =
    g.type === 'loi'
      ? reglagesComplets({ ...g.r, orientationLoi: g.r.orientationLoi === 'vertical' ? 'horizontal' : 'vertical' })
      : g.type === 'deuxVariables'
        ? reglagesComplets({ ...g.r, orientation2V: g.r.orientation2V === 'vertical' ? 'horizontal' : 'vertical' })
        : reglagesComplets({ ...g.r, orientationStat: g.r.orientationStat === 'vertical' ? 'horizontal' : 'vertical' })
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

// ---------- lot 1 de « projection 3 » (11/12/2026) : Horner, triangle, loi de X, plan de Gauss, Pascal, tableau libre ----------

const ENTETE_FOND = '#f1f5f8'
const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** « x³ », « x », « la constante » : nom lisible de la colonne d'une puissance. */
const puissance = (k: number) => (k === 0 ? 'la constante' : k === 1 ? 'x' : `x${String(k).split('').map((c) => EXPOSANTS[Number(c)]).join('')}`)

/**
 * Grille de Horner « comme au tableau » : coefficients en haut (`c-j`, j = 0 pour le plus haut degré), racine essayée à
 * gauche (`r`), produits sur la ligne du milieu (`p-j`, pas sous le premier coefficient), sommes en bas (`s-j`) ; barre
 * verticale après la racine, barre horizontale avant les sommes, coin du reste (dernière somme `s-n`, cadre orangé et fond
 * doux). Rien n'est calculé.
 */
function horner(g: Gabarit): Disposition {
  const n = g.r.degreHorner
  const LAB = 124
  const C = 116
  const H = 78
  const w = LAB + (n + 1) * C + 14
  const h = 3 * H + 6
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const xC = (j: number) => LAB + j * C + 8
  // Coin du reste : fond doux et cadre plus épais (sous les cases).
  formes.push({ f: 'rect', x: xC(n) - 4, y: 2 * H + 4, w: C - 8, h: H - 6, fond: '#fff1e2', bord: '#b65c1f', ep: 3.5, rx: 6 })
  formes.push({ f: 'ligne', x1: LAB, y1: 4, x2: LAB, y2: h - 2, ep: 3, couleur: TRAIT })
  formes.push({ f: 'ligne', x1: 10, y1: 2 * H, x2: w - 4, y2: 2 * H, ep: 3, couleur: TRAIT })
  cases.push({ id: 'r', x: 12, y: H + 8, w: LAB - 26, h: H - 16, nom: 'racine essayée', pointillee: true, taille: 32 })
  for (let j = 0; j <= n; j++) cases.push({ id: `c-${j}`, x: xC(j), y: 8, w: C - 16, h: H - 16, nom: `coefficient de ${puissance(n - j)}`, pointillee: true, taille: 32 })
  for (let j = 1; j <= n; j++) cases.push({ id: `p-${j}`, x: xC(j), y: H + 8, w: C - 16, h: H - 16, nom: `produit, colonne de ${puissance(n - j)}`, hachuree: true, taille: 32 })
  for (let j = 0; j <= n; j++) cases.push({ id: `s-${j}`, x: xC(j), y: 2 * H + 8, w: C - 16, h: H - 16, nom: j === n ? 'reste' : `somme, colonne de ${puissance(n - j)}`, hachuree: true, taille: 32 })
  return { w, h, formes, cases }
}

type Pt = [number, number]
const SOMMETS_TRIANGLE: Record<FormeTriangle, [Pt, Pt, Pt]> = {
  // A, B, C (schémas : jamais à l'échelle). Rectangle : angle droit en A, hypoténuse [BC].
  acutangle: [
    [330, 70],
    [90, 400],
    [600, 400],
  ],
  obtusangle: [
    [230, 215],
    [60, 400],
    [620, 400],
  ],
  rectangle: [
    [110, 400],
    [110, 100],
    [600, 400],
  ],
}
const COULEURS_COTES = { hyp: '#33434f', opp: '#0072B2', adj: '#009E73' } as const

/**
 * Triangle annoté (4e, triangles quelconques) : sommets A, B, C (`A`, `B`, `C`), côtés a, b, c opposés (`a`, `b`, `c`),
 * angles α, β, γ à leurs places (`alpha`, `beta`, `gamma`) — tous renommables (ce sont des cases). Forme : acutangle,
 * obtusangle ou rectangle (en A : angle droit marqué ; étiquettes « hypoténuse », « côté opposé à B̂ », « côté adjacent à
 * B̂ » relatives à l'angle choisi, côtés de la couleur de leur étiquette — jamais la couleur seule : les mots y sont).
 */
function triangle(g: Gabarit): Disposition {
  const forme = g.r.formeTriangle
  const rect = forme === 'rectangle'
  const ref = rect ? g.r.angleTriangle : 'aucun'
  const P = SOMMETS_TRIANGLE[forme]
  const ids = ['A', 'B', 'C'] as const
  const cotes = ['a', 'b', 'c'] as const
  const angles = ['alpha', 'beta', 'gamma'] as const
  const defAngles = ['α', 'β', 'γ']
  const G: Pt = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]
  const unit = (v: Pt): Pt => {
    const n = Math.hypot(v[0], v[1]) || 1
    return [v[0] / n, v[1] / n]
  }
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const nomSommet = (i: number) => nomLisible(g, ids[i], ids[i])
  const latexSommet = (i: number) => saisieVersLatex(texteCase(g, { id: ids[i], defaut: ids[i] })) || ids[i]
  // Rôle de chaque côté (triangle rectangle avec un angle de référence) : hypoténuse a, opposé / adjacent selon l'angle.
  const role = (i: number): keyof typeof COULEURS_COTES | null => {
    if (ref === 'aucun') return null
    if (i === 0) return 'hyp'
    return (ref === 'B') === (i === 1) ? 'opp' : 'adj'
  }
  // Côtés (opposé au sommet i : entre les deux autres).
  for (let i = 0; i < 3; i++) {
    const [p, q] = [P[(i + 1) % 3], P[(i + 2) % 3]]
    const ro = role(i)
    formes.push({ f: 'ligne', x1: p[0], y1: p[1], x2: q[0], y2: q[1], ep: ro ? 5 : 3.5, couleur: ro ? COULEURS_COTES[ro] : TRAIT, rond: true })
  }
  // Angles : arc (ou carré de l'angle droit en A), case dans l'angle, sur la bissectrice.
  for (let i = 0; i < 3; i++) {
    const V = P[i]
    const u1 = unit([P[(i + 1) % 3][0] - V[0], P[(i + 1) % 3][1] - V[1]])
    const u2 = unit([P[(i + 2) % 3][0] - V[0], P[(i + 2) % 3][1] - V[1]])
    const bis = unit([u1[0] + u2[0], u1[1] + u2[1]])
    const ouverture = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])))
    const droit = rect && i === 0
    const enValeur = ref !== 'aucun' && ids[i] === ref
    if (droit) {
      const s = 26
      formes.push({ f: 'chemin', d: `M ${V[0] + u1[0] * s} ${V[1] + u1[1] * s} L ${V[0] + (u1[0] + u2[0]) * s} ${V[1] + (u1[1] + u2[1]) * s} L ${V[0] + u2[0] * s} ${V[1] + u2[1] * s}`, bord: TRAIT, ep: 3 })
    } else {
      const ra = enValeur ? 46 : 40
      // Arc de u1 vers u2 (sens le plus court).
      const sens = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0
      formes.push({ f: 'chemin', d: `M ${V[0] + u1[0] * ra} ${V[1] + u1[1] * ra} A ${ra} ${ra} 0 0 ${sens} ${V[0] + u2[0] * ra} ${V[1] + u2[1] * ra}`, bord: enValeur ? MEDIANE : TRAIT, ep: enValeur ? 5 : 3 })
    }
    // Case de l'angle : plus loin du sommet quand l'angle est étroit (elle doit tenir entre les deux côtés).
    const d = droit ? 70 : Math.max(80, Math.min(140, 40 / Math.sin(ouverture / 2)))
    const [cx, cy] = [V[0] + bis[0] * d, V[1] + bis[1] * d]
    cases.push({ id: angles[i], x: cx - 38, y: cy - 24, w: 76, h: 48, defaut: defAngles[i], nom: `angle en ${nomSommet(i)}`, taille: 28, couleur: enValeur ? '#7a3c11' : undefined })
    // Sommet : à l'extérieur, à l'opposé du centre de gravité.
    const out = unit([V[0] - G[0], V[1] - G[1]])
    cases.push({ id: ids[i], x: V[0] + out[0] * 40 - 32, y: V[1] + out[1] * 40 - 26, w: 64, h: 52, defaut: ids[i], nom: `sommet ${ids[i]}`, taille: 34 })
  }
  // Noms des côtés (et, pour le triangle rectangle, leurs étiquettes) : à l'extérieur, au milieu du côté.
  for (let i = 0; i < 3; i++) {
    const [p, q] = [P[(i + 1) % 3], P[(i + 2) % 3]]
    const M: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    let nrm = unit([-(q[1] - p[1]), q[0] - p[0]])
    if (nrm[0] * (M[0] - P[i][0]) + nrm[1] * (M[1] - P[i][1]) < 0) nrm = [-nrm[0], -nrm[1]]
    const cw = 68
    const ch = 50
    const dCase = 12 + (cw / 2) * Math.abs(nrm[0]) + (ch / 2) * Math.abs(nrm[1])
    cases.push({ id: cotes[i], x: M[0] + nrm[0] * dCase - cw / 2, y: M[1] + nrm[1] * dCase - ch / 2, w: cw, h: ch, defaut: cotes[i], nom: `côté ${cotes[i]}, opposé à ${nomSommet(i)}`, taille: 30 })
    const ro = role(i)
    if (ro) {
      const angleRef = ref === 'B' ? 1 : 2
      const chapeau = `\\widehat{${latexSommet(angleRef)}}`
      const texte = ro === 'hyp' ? '\\text{hypoténuse}' : `\\text{côté ${ro === 'opp' ? 'opposé' : 'adjacent'} à }${chapeau}`
      const lw = ro === 'hyp' ? 170 : 250
      const lh = 44
      // Étiquette du même côté que le nom du côté, assez loin pour ne pas croiser le côté, et glissée le long du côté (vers
      // son second bout) pour ne pas cacher le nom : elle reste tout près du côté qu'elle désigne.
      const dir = unit([q[0] - p[0], q[1] - p[1]])
      const dEtq = Math.max(dCase, (lw / 2) * Math.abs(nrm[0]) + (lh / 2) * Math.abs(nrm[1]) + 10)
      const glisse = (lw / 2) * Math.abs(dir[0]) + (lh / 2) * Math.abs(dir[1]) + (cw / 2) * Math.abs(dir[0]) + (ch / 2) * Math.abs(dir[1]) + 8
      const [ex, ey] = [M[0] + nrm[0] * dEtq + dir[0] * glisse, M[1] + nrm[1] * dEtq + dir[1] * glisse]
      cases.push({ id: `etq-${ro}`, x: ex - lw / 2, y: ey - lh / 2, w: lw, h: lh, latex: texte, inerte: true, taille: 24, couleur: COULEURS_COTES[ro], nom: ro === 'hyp' ? 'hypoténuse' : `côté ${ro === 'opp' ? 'opposé' : 'adjacent'} à l'angle ${nomSommet(angleRef)}` })
    }
  }
  // Cadre : tout (cases et étiquettes comprises) ramené dans le dessin, avec une marge.
  const xs = [...P.map((p) => p[0]), ...cases.flatMap((c) => [c.x, c.x + c.w])]
  const ys = [...P.map((p) => p[1]), ...cases.flatMap((c) => [c.y, c.y + c.h])]
  const [x0, y0] = [Math.min(...xs) - 10, Math.min(...ys) - 10]
  const dx = (v: number) => Math.round((v - x0) * 10) / 10
  const dy = (v: number) => Math.round((v - y0) * 10) / 10
  const decaler = (f: Forme): Forme => {
    if (f.f === 'ligne') return { ...f, x1: dx(f.x1), y1: dy(f.y1), x2: dx(f.x2), y2: dy(f.y2) }
    if (f.f === 'chemin') {
      // Chemins M / L / A : les deux derniers nombres de chaque commande sont un point.
      const d = f.d.replace(/([MLA])([^MLA]*)/g, (_, c: string, reste: string) => {
        const nb = reste.trim().split(/\s+/).map(Number)
        const n = nb.length
        nb[n - 2] = dx(nb[n - 2])
        nb[n - 1] = dy(nb[n - 1])
        return `${c} ${nb.join(' ')} `
      })
      return { ...f, d: d.trim() }
    }
    return f
  }
  return {
    w: Math.ceil(Math.max(...xs) - x0 + 10),
    h: Math.ceil(Math.max(...ys) - y0 + 10),
    formes: formes.map(decaler),
    cases: cases.map((c) => ({ ...c, x: dx(c.x), y: dy(c.y) })),
  }
}

/** Lignes du tableau de la loi de X, dans l'ordre (identifiants stables : `l-…`, `c-…-j`, `t-…`). */
export function lignesLoi(r: ReglagesGabarit): { id: string; defaut: string }[] {
  return [
    { id: 'x', defaut: 'x_i' },
    { id: 'p', defaut: 'P(X=x_i)' },
    ...(r.esperanceLoi ? [{ id: 'xp', defaut: 'x_i·P(X=x_i)' }] : []),
    ...(r.varianceLoi ? [{ id: 'x2p', defaut: 'x_i²·P(X=x_i)' }] : []),
  ]
}

/** Contrôle « Σ P = 1 » (seule exception au « rien n'est calculé », en option, comme les totaux du tableau à double
 * entrée) : la somme n'existe que si TOUTES les probabilités tapées sont lisibles ; sinon rien. */
export function controleLoi(g: Pick<Gabarit, 'cases' | 'r'>): { somme: number | null; juste: boolean } {
  const ps = Array.from({ length: g.r.colonnesLoi }, (_, j) => lireNombre(g.cases[`c-p-${j}`]))
  if (ps.some((v) => v === null)) return { somme: null, juste: false }
  const somme = (ps as number[]).reduce((a, b) => a + b, 0)
  return { somme, juste: Math.abs(somme - 1) < 1e-9 }
}

/**
 * Tableau de la loi de X (6e, variables aléatoires) : lignes xᵢ, P(X = xᵢ) et, en option, xᵢ·P(X = xᵢ) (espérance),
 * xᵢ²·P(X = xᵢ) (variance) ; colonne Σ (en-tête « Σ », cases à remplir). Horizontal (une colonne par valeur) ou vertical
 * (une ligne par valeur) avec les MÊMES identifiants que le tableau statistique (tourner transpose ce qui est tapé). Seule
 * exception : contrôle « Σ P = 1 » (option) — la somme des probabilités, en gris « calculé », coche verte si elle vaut 1,
 * message sinon ; rien tant qu'une probabilité manque ou est illisible.
 */
function loi(g: Gabarit): Disposition {
  const lignes = lignesLoi(g.r)
  const somme = g.r.sommeLoi
  const vertical = g.r.orientationLoi === 'vertical'
  const g2: Gabarit = { ...g, r: { ...g.r, colonnes: g.r.colonnesLoi } }
  const d = vertical ? tableauColonnes(g2, lignes, 250, 64, 60, somme) : tableauLignes(g2, lignes, 270, 104, 66, somme)
  const formes = [...d.formes]
  const cases: CaseGabarit[] = []
  const ctl = g.r.controleLoi ? controleLoi(g) : null
  for (const c of d.cases) {
    if (c.id === 't-x') {
      cases.push({ ...c, defaut: undefined, latex: '\\Sigma', inerte: true, hachuree: false, taille: 34, nom: 'somme' })
      formes.unshift({ f: 'rect', x: c.x, y: c.y, w: c.w, h: c.h, fond: ENTETE_FOND })
      continue
    }
    if (c.id === 't-p' && ctl) {
      cases.push({ ...c, latex: ctl.somme === null ? '' : latexNombre(ctl.somme), inerte: true, hachuree: false, calcule: ctl.somme !== null, nom: 'somme des probabilités' })
      formes.unshift({ f: 'rect', x: c.x, y: c.y, w: c.w, h: c.h, fond: '#f4f4f1' })
      if (ctl.juste) formes.push({ f: 'chemin', d: `M ${c.x + c.w - 32} ${c.y + 14} l 7 8 l 14 -16`, bord: VERT_GARDE, ep: 5, rond: true })
      continue
    }
    cases.push(c.id.startsWith('t-') ? { ...c, nom: c.nom.replace(/, total$/, ', somme') } : c)
  }
  let h = d.h
  if (ctl) {
    const message = ctl.somme === null ? '\\text{Contrôle : } \\Sigma\\, P = 1 \\text{ dès que toutes les probabilités sont tapées.}' : ctl.juste ? '\\Sigma\\, P = 1 \\text{ : la somme des probabilités vaut bien 1.}' : `\\text{La somme des probabilités vaut } ${latexNombre(ctl.somme)} \\text{ : elle doit valoir 1.}`
    cases.push({ id: 'etq-controle', x: 0, y: d.h + 8, w: Math.max(d.w, 640), h: 46, latex: message, inerte: true, taille: 22, couleur: ctl.somme === null ? '#6b7a86' : ctl.juste ? '#00684c' : '#a3410a', nom: 'contrôle de la somme des probabilités' })
    h += 60
  }
  return { w: Math.max(d.w, ctl ? 640 : 0), h, formes, cases }
}

/** Plan de Gauss : unité (px) et origine du repère carré (px à l'échelle 1). */
function repereGauss(r: ReglagesGabarit) {
  const PL = 540
  const N = r.gaussMax
  const U = PL / (2 * N + 1.4)
  return { PL, N, U, ox: PL / 2, oy: PL / 2 }
}

/** Coordonnées TAPÉES du point z (null si l'une est vide ou illisible, `dehors` si le point sort des axes). */
export function pointGauss(g: Pick<Gabarit, 'zRe' | 'zIm' | 'r'>): { re: number; im: number } | null | 'dehors' {
  const re = lireNombre(g.zRe)
  const im = lireNombre(g.zIm)
  if (re === null || im === null) return null
  const N = g.r.gaussMax
  return Math.abs(re) > N + 0.5 || Math.abs(im) > N + 0.5 ? 'dehors' : { re, im }
}

/** Point glissé (px depuis l'origine, échelle 1) → coordonnées accrochées au demi-carreau, dans les axes. Un placement,
 * jamais un calcul : le module et l'argument restent à écrire par la classe. */
export function placerGauss(g: Pick<Gabarit, 'r'>, dx: number, dy: number): { zRe: string; zIm: string } {
  const { U, N } = repereGauss(g.r)
  const accroche = (v: number) => Math.max(-N, Math.min(N, Math.round(v * 2) / 2))
  return { zRe: texteNombre(accroche(dx / U)), zIm: texteNombre(accroche(-dy / U)) }
}

/**
 * Plan de Gauss (6e, nombres complexes) : axes Re / Im gradués de −n à n, point z placé aux coordonnées TAPÉES (`zRe`,
 * `zIm`, éditeur) ou glissées (poignée `Z`, demi-carreau), nom du point (`nz`), projections en pointillé ; en option le
 * module (segment [Oz]), l'argument (arc depuis l'axe réel) et le conjugué z̄ (`nzb`, symétrique par rapport à l'axe réel,
 * rond creux vert). À côté : cases a, b, |z|, arg z et forme trigonométrique — jamais calculées.
 */
function gauss(g: Gabarit): Disposition {
  const { PL, N, U, ox, oy } = repereGauss(g.r)
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const poignees: PoigneeGabarit[] = []
  const X = (re: number) => ox + re * U
  const Y = (im: number) => oy - im * U
  formes.push({ f: 'rect', x: 0, y: 0, w: PL, h: PL, fond: '#fff' })
  for (let k = -N; k <= N; k++) {
    if (k === 0) continue
    formes.push({ f: 'ligne', x1: X(k), y1: 8, x2: X(k), y2: PL - 8, ep: 1, couleur: '#dfe7ec' })
    formes.push({ f: 'ligne', x1: 8, y1: Y(k), x2: PL - 8, y2: Y(k), ep: 1, couleur: '#dfe7ec' })
  }
  formes.push({ f: 'ligne', x1: 6, y1: oy, x2: PL - 16, y2: oy, ep: 2.5, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${PL - 22} ${oy - 9} L ${PL - 4} ${oy} L ${PL - 22} ${oy + 9} Z`, fond: TRAIT })
  formes.push({ f: 'ligne', x1: ox, y1: PL - 6, x2: ox, y2: 16, ep: 2.5, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${ox - 9} 22 L ${ox} 4 L ${ox + 9} 22 Z`, fond: TRAIT })
  const tous = Math.max(1, Math.ceil(40 / U))
  for (let k = -N; k <= N; k++) {
    if (k === 0) continue
    formes.push({ f: 'ligne', x1: X(k), y1: oy - 7, x2: X(k), y2: oy + 7, ep: 2.5, couleur: TRAIT })
    formes.push({ f: 'ligne', x1: ox - 7, y1: Y(k), x2: ox + 7, y2: Y(k), ep: 2.5, couleur: TRAIT })
    if (k % tous !== 0) continue
    formes.push({ f: 'texte', x: X(k), y: oy + 30, t: texteNombre(k), taille: 20, couleur: '#51626f', ancre: 'middle', police: 'mono' })
    formes.push({ f: 'texte', x: ox - 12, y: Y(k) + 7, t: texteNombre(k), taille: 20, couleur: '#51626f', ancre: 'end', police: 'mono' })
  }
  formes.push({ f: 'texte', x: ox - 7, y: oy + 26, t: 'O', taille: 22, couleur: TRAIT, ancre: 'end', police: 'sans' })
  formes.push({ f: 'texte', x: PL - 10, y: oy - 16, t: 'Re', taille: 24, gras: true, couleur: TRAIT, ancre: 'end', police: 'sans' })
  formes.push({ f: 'texte', x: ox + 16, y: 30, t: 'Im', taille: 24, gras: true, couleur: TRAIT, police: 'sans' })
  const nomZ = saisieVersLatex(texteCase(g, { id: 'nz', defaut: 'z' })) || 'z'
  const z = pointGauss(g)
  if (z && z !== 'dehors') {
    const [px, py] = [X(z.re), Y(z.im)]
    const conj = g.r.gaussConjugue
    if (conj) {
      const qy = Y(-z.im)
      formes.push({ f: 'ligne', x1: px, y1: py, x2: px, y2: qy, ep: 2, tirets: '4 7', couleur: VERT_B, rond: true })
    }
    // Projections sur les axes (lecture de a et de b).
    if (z.im !== 0) formes.push({ f: 'ligne', x1: px, y1: py, x2: px, y2: oy, ep: 2, tirets: '7 6', couleur: '#8a97a1' })
    if (z.re !== 0) formes.push({ f: 'ligne', x1: px, y1: py, x2: ox, y2: py, ep: 2, tirets: '7 6', couleur: '#8a97a1' })
    if (g.r.gaussModule && (z.re !== 0 || z.im !== 0)) formes.push({ f: 'ligne', x1: ox, y1: oy, x2: px, y2: py, ep: 4, couleur: BLEU_A })
    if (g.r.gaussArgument && (z.re !== 0 || z.im !== 0)) {
      // Arc de l'axe réel (sens positif) jusqu'à [Oz], dans le sens trigonométrique (argument dans ]−180° ; 180°]).
      const t = Math.atan2(z.im, z.re)
      const ra = Math.max(26, Math.min(64, 0.4 * Math.hypot(px - ox, py - oy)))
      const pts: string[] = []
      const nb = Math.max(6, Math.ceil((Math.abs(t) * 180) / Math.PI / 5))
      for (let i = 0; i <= nb; i++) pts.push(`${i ? 'L' : 'M'} ${(ox + ra * Math.cos((t * i) / nb)).toFixed(1)} ${(oy - ra * Math.sin((t * i) / nb)).toFixed(1)}`)
      formes.push({ f: 'chemin', d: pts.join(' '), bord: MEDIANE, ep: 4 })
    }
    const etiquette = (id: string, x: number, y: number, defaut: string, couleur: string, nom: string, re: number, im: number) => {
      const [ex, ey] = [x + (re >= 0 ? 34 : -34), y + (im >= 0 ? -30 : 30)]
      cases.push({ id, x: Math.max(2, Math.min(PL - 62, ex - 30)), y: Math.max(2, Math.min(PL - 48, ey - 23)), w: 60, h: 46, defaut, nom, taille: 32, couleur })
    }
    if (conj) {
      const qy = Y(-z.im)
      formes.push({ f: 'cercle', cx: px, cy: qy, r: 9, bord: VERT_B, fond: '#fff', ep: 3.5 })
      etiquette('nzb', px, qy, 'z̄', VERT_B, 'nom du conjugué', z.re, -z.im)
    }
    formes.push({ f: 'cercle', cx: px, cy: py, r: 9, bord: BLEU_A, fond: BLEU_A, ep: 2 })
    etiquette('nz', px, py, 'z', BLEU_A, 'nom du point', z.re, z.im)
    poignees.push({ id: 'Z', x: px, y: py, cx: ox, cy: oy, nom: `Point ${nomLisible(g, 'nz', 'z')} : glisser pour le placer` })
  }
  // Cases à côté du plan (jamais calculées).
  const x0 = PL + 34
  const LW = 120
  const CW = 170
  cases.push({ id: 'etq-z', x: x0, y: 8, w: LW + CW, h: 48, latex: `${nomZ} = a + b\\,i`, inerte: true, taille: 28, couleur: '#51626f', nom: 'forme algébrique' })
  const rangee = (id: string, y: number, latex: string, nom: string) => {
    cases.push({ id: `etq-${id}`, x: x0, y, w: LW, h: 56, latex, inerte: true, taille: 28, couleur: TRAIT, nom })
    cases.push({ id, x: x0 + LW, y, w: CW, h: 56, nom, hachuree: true, taille: 30 })
  }
  rangee('a', 70, 'a =', 'partie réelle a')
  rangee('b', 136, 'b =', 'partie imaginaire b')
  rangee('mod', 202, `|${nomZ}| =`, 'module')
  rangee('arg', 268, `\\arg ${nomZ} =`, 'argument')
  cases.push({ id: 'etq-trig', x: x0, y: 344, w: 370, h: 40, latex: '\\text{forme trigonométrique :}', inerte: true, taille: 22, couleur: '#51626f', nom: 'forme trigonométrique' })
  cases.push({ id: 'trig', x: x0, y: 388, w: 370, h: 64, nom: 'forme trigonométrique', hachuree: true, taille: 28 })
  return { w: x0 + 378, h: PL, formes, cases, poignees }
}

/** Triangle de Pascal : en triangle (rangées centrées) ou en tableau (n en lignes, p en colonnes). Une case par
 * coefficient (`k<n>-<p>`), vides (lignes 0 et 1 remplies de 1 seulement si l'option, décochée d'office, est cochée) ;
 * numéros n = 0… (et p = 0… en tableau) en option ; une ligne mise en évidence (fond orangé doux et cadre). */
function pascal(g: Gabarit): Disposition {
  const N = g.r.lignesPascal
  const tableau = g.r.formePascal === 'tableau'
  const num = g.r.numerosPascal
  const CW = 80
  const CH = 54
  const SX = 90
  const SY = 64
  const NUM = num ? 104 : 0
  const HP = tableau && num ? 50 : 0
  const w = NUM + N * SX + 8
  const h = HP + N * SY + 6
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const xCase = (n: number, p: number) => NUM + (tableau ? p * SX : ((N - 1 - n) * SX) / 2 + p * SX) + (SX - CW) / 2
  const yCase = (n: number) => HP + n * SY + (SY - CH) / 2
  const ev = g.r.evidencePascal
  if (ev >= 0 && ev < N) {
    // Du numéro de la ligne (s'il est montré) à sa dernière case.
    const x1 = num ? 2 : xCase(ev, 0) - 6
    formes.push({ f: 'rect', x: x1, y: yCase(ev) - 5, w: xCase(ev, ev) + CW + 6 - x1, h: CH + 10, fond: 'rgb(230 159 0 / 0.16)', bord: '#b65c1f', ep: 3, rx: 10 })
  }
  for (let n = 0; n < N; n++) {
    if (num) cases.push({ id: `etq-n${n}`, x: 4, y: yCase(n), w: NUM - 12, h: CH, latex: `n = ${n}`, inerte: true, taille: 22, couleur: '#51626f', nom: `ligne n = ${n}` })
    for (let p = 0; p <= n; p++) {
      const [x, y] = [xCase(n, p), yCase(n)]
      formes.push({ f: 'rect', x, y, w: CW, h: CH, bord: '#b5c3cd', ep: 1.6, rx: 6, fond: '#fff' })
      cases.push({ id: `k${n}-${p}`, x, y, w: CW, h: CH, nom: `ligne ${n}, case ${p + 1}`, hachuree: true, taille: 28, defaut: g.r.rempliesPascal && n <= 1 ? '1' : undefined })
    }
  }
  if (tableau && num) for (let p = 0; p < N; p++) cases.push({ id: `etq-p${p}`, x: NUM + p * SX, y: 4, w: SX, h: HP - 8, latex: `p = ${p}`, inerte: true, taille: 22, couleur: '#51626f', nom: `colonne p = ${p}` })
  return { w, h, formes, cases }
}

/** Tableau libre : n × m cases vierges (`c<i>-<j>`, 1 à 12 chacun), première ligne / colonne d'en-tête en option (fond
 * léger, trait plus épais, cases non hachurées). */
function libre(g: Gabarit): Disposition {
  const L = g.r.lignesLibre
  const C = g.r.colonnesLibre
  const CW = C > 8 ? 96 : 120
  const H = L > 8 ? 56 : 64
  const eL = g.r.enteteLigneLibre && L > 1
  const eC = g.r.enteteColonneLibre && C > 1
  const w = C * CW
  const h = L * H
  const formes: Forme[] = [{ f: 'rect', x: 0, y: 0, w, h, fond: '#fff' }]
  if (eL) formes.push({ f: 'rect', x: 0, y: 0, w, h: H, fond: ENTETE_FOND })
  if (eC) formes.push({ f: 'rect', x: 0, y: 0, w: CW, h, fond: ENTETE_FOND })
  formes.push({ f: 'rect', x: 0, y: 0, w, h, bord: TRAIT, ep: 2.5 })
  for (let j = 1; j < C; j++) formes.push({ f: 'ligne', x1: j * CW, y1: 0, x2: j * CW, y2: h, ep: j === 1 && eC ? 3 : 1.6 })
  for (let i = 1; i < L; i++) formes.push({ f: 'ligne', x1: 0, y1: i * H, x2: w, y2: i * H, ep: i === 1 && eL ? 3 : 1.6 })
  const cases: CaseGabarit[] = []
  for (let i = 0; i < L; i++)
    for (let j = 0; j < C; j++) {
      const entete = (eL && i === 0) || (eC && j === 0)
      cases.push({ id: `c${i}-${j}`, x: j * CW, y: i * H, w: CW, h: H, nom: `${entete ? 'en-tête, ' : ''}ligne ${i + 1}, colonne ${j + 1}`, hachuree: !entete, taille: 26 })
    }
  return { w, h, formes, cases }
}

// ---------- lot 2 de « projection 3 » (11/12/2026) ----------

/** Texte tapé par la classe, recopié dans un message KaTeX `\text{…}` : sans les caractères spéciaux de LaTeX. */
const pourTexte = (t: string) => t.trim().replace(/[\\{}$%&#^_~]/g, '')

/**
 * Histogramme / bâtons : effectifs TAPÉS (cases `n-j`) lus colonne par colonne. Une barre n'est DESSINÉE que pour un
 * effectif lisible, positif, qui tient dans l'axe (dessiner ce qui est tapé n'est pas calculer) ; le premier souci est dit
 * en clair (illisible, négatif, au-dessus de l'axe), la saisie est gardée.
 */
export function lireHisto(g: Pick<Gabarit, 'cases' | 'r'>): { valeurs: (number | null)[]; message: string | null } {
  const valeurs: (number | null)[] = []
  let message: string | null = null
  for (let j = 0; j < g.r.colonnesHisto; j++) {
    const t = g.cases[`n-${j}`] ?? ''
    if (!t.trim()) {
      valeurs.push(null)
      continue
    }
    const v = lireNombre(t)
    let souci: string | null = null
    if (v === null) souci = `Colonne ${j + 1} : « ${pourTexte(t)} » n'est pas un nombre.`
    else if (v < 0) souci = `Colonne ${j + 1} : un effectif ne peut pas être négatif.`
    else if (v > g.r.maxHisto + 1e-9) souci = `Colonne ${j + 1} : ${texteNombre(v)} dépasse l'axe (jusqu'à ${texteNombre(g.r.maxHisto)}) : agrandissez l'axe.`
    if (souci) message ??= souci
    valeurs.push(souci ? null : v)
  }
  return { valeurs, message }
}

/** Effectifs cumulés (SEULE exception de l'histogramme, en option, comme le contrôle Σ P = 1) : seulement quand TOUS les
 * effectifs tapés sont lisibles et positifs ; sinon null (rien n'est écrit, rien n'est dessiné). */
export function cumulsHisto(g: Pick<Gabarit, 'cases' | 'r'>): number[] | null {
  const vs = Array.from({ length: g.r.colonnesHisto }, (_, j) => lireNombre(g.cases[`n-${j}`]))
  if (vs.some((v) => v === null || v < 0)) return null
  let s = 0
  return (vs as number[]).map((v) => Math.round((s += v) * 1e9) / 1e9)
}

/**
 * Histogramme (classes contiguës, barres collées ; bornes des classes en cases `b-0 … b-n` sous l'axe) ou diagramme en
 * bâtons (valeurs `v-j` dans le tableau, bâtons séparés), comme le chapitre de statistique de 4e (xᵢ, nᵢ, [a ; b[).
 * Tableau sous le graphique aligné sur les barres : effectifs `n-j` (mêmes cases dans les deux formes). Axe vertical de 0
 * à `maxHisto`, nom des axes (`ay` « nᵢ », `ax` « xᵢ »). Option « polygone des effectifs cumulés » (histogramme) : cumuls
 * CALCULÉS (gris « calculé ») et polygone aux bornes supérieures, seulement quand tous les effectifs sont tapés.
 */
function histogramme(g: Gabarit): Disposition {
  const n = g.r.colonnesHisto
  const hist = g.r.modeHisto === 'histogramme'
  const { maxHisto: max, pasHisto: pas } = g.r
  const C = n <= 6 ? 112 : 92
  const X0 = 224
  const LAB = 190
  const T = 60
  const HG = 300
  const yAxe = T + HG
  const Y = (v: number) => yAxe - (v / max) * HG
  const xFin = X0 + n * C + 24
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  // Graduations de l'axe vertical, quadrillage léger.
  const nb = Math.max(1, Math.floor(max / pas + 1e-9))
  const tous = Math.max(1, Math.ceil(30 / ((HG * pas) / max)))
  for (let i = 1; i <= nb; i++) {
    const y = Y(i * pas)
    formes.push({ f: 'ligne', x1: LAB, y1: y, x2: xFin, y2: y, ep: 1, couleur: '#dfe7ec' })
    formes.push({ f: 'ligne', x1: LAB - 8, y1: y, x2: LAB, y2: y, ep: 2.5, couleur: TRAIT })
    if (i % tous === 0) formes.push({ f: 'texte', x: LAB - 14, y: y + 8, t: texteNombre(i * pas), taille: 22, couleur: '#51626f', ancre: 'end', police: 'mono' })
  }
  formes.push({ f: 'texte', x: LAB - 14, y: yAxe + 8, t: '0', taille: 22, couleur: '#51626f', ancre: 'end', police: 'mono' })
  const { valeurs, message } = lireHisto(g)
  // Barres (ou bâtons) : SOUS les axes.
  for (let j = 0; j < n; j++) {
    const v = valeurs[j]
    if (v === null || v === 0) continue
    if (hist) formes.push({ f: 'rect', x: X0 + j * C, y: Y(v), w: C, h: yAxe - Y(v), fond: 'rgb(29 82 168 / 0.2)', bord: BLEU_A, ep: 3 })
    else formes.push({ f: 'rect', x: X0 + j * C + C / 2 - 6, y: Y(v), w: 12, h: yAxe - Y(v), fond: BLEU_A })
  }
  formes.push({ f: 'ligne', x1: LAB, y1: yAxe + 6, x2: LAB, y2: T - 24, ep: 3, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${LAB - 10} ${T - 18} L ${LAB} ${T - 38} L ${LAB + 10} ${T - 18} Z`, fond: TRAIT })
  formes.push({ f: 'ligne', x1: LAB - 6, y1: yAxe, x2: xFin + 22, y2: yAxe, ep: 3, couleur: TRAIT })
  formes.push({ f: 'chemin', d: `M ${xFin + 18} ${yAxe - 10} L ${xFin + 38} ${yAxe} L ${xFin + 18} ${yAxe + 10} Z`, fond: TRAIT })
  cases.push({ id: 'ay', x: LAB + 14, y: 0, w: 130, h: 46, defaut: 'n_i', nom: 'nom de l’axe vertical', taille: 28 })
  cases.push({ id: 'ax', x: xFin + 4, y: yAxe - 56, w: 110, h: 46, defaut: 'x_i', nom: 'nom de l’axe horizontal', taille: 28 })
  if (hist) {
    for (let j = 0; j <= n; j++) {
      const x = X0 + j * C
      formes.push({ f: 'ligne', x1: x, y1: yAxe, x2: x, y2: yAxe + 9, ep: 2.5, couleur: TRAIT })
      cases.push({ id: `b-${j}`, x: x - (C - 14) / 2, y: yAxe + 12, w: C - 14, h: 44, nom: `borne ${j + 1} des classes`, hachuree: true, taille: 24 })
    }
  } else for (let j = 0; j < n; j++) formes.push({ f: 'ligne', x1: X0 + j * C + C / 2, y1: yAxe, x2: X0 + j * C + C / 2, y2: yAxe + 9, ep: 2.5, couleur: TRAIT })
  // Tableau aligné sur les barres.
  const cumul = hist && g.r.cumulHisto
  const cum = cumul ? cumulsHisto(g) : null
  const rangs: ('v' | 'n' | 'c')[] = hist ? ['n', ...(cumul ? (['c'] as const) : [])] : ['v', 'n']
  const H = 58
  const yT = hist ? yAxe + 70 : yAxe + 20
  const wT = X0 + n * C
  formes.push({ f: 'rect', x: 0, y: yT, w: wT, h: rangs.length * H, fond: '#fff', bord: TRAIT, ep: 2.5 })
  formes.push({ f: 'ligne', x1: X0, y1: yT, x2: X0, y2: yT + rangs.length * H, ep: 2.5 })
  for (let j = 1; j < n; j++) formes.push({ f: 'ligne', x1: X0 + j * C, y1: yT, x2: X0 + j * C, y2: yT + rangs.length * H, ep: 1.6 })
  for (let i = 1; i < rangs.length; i++) formes.push({ f: 'ligne', x1: 0, y1: yT + i * H, x2: wT, y2: yT + i * H, ep: 1.6 })
  rangs.forEach((rg, i) => {
    const y = yT + i * H
    if (rg === 'c') {
      formes.unshift({ f: 'rect', x: X0, y, w: n * C, h: H, fond: '#f4f4f1' })
      cases.push({ id: 'etq-cumul', x: 0, y, w: X0, h: H, latex: '\\text{Effectif cumulé}', inerte: true, taille: 22, couleur: TRAIT, nom: 'effectif cumulé' })
      for (let j = 0; j < n; j++) cases.push({ id: `cum-${j}`, x: X0 + j * C, y, w: C, h: H, latex: cum ? latexNombre(cum[j]) : '', inerte: true, calcule: !!cum, taille: 26, nom: `effectif cumulé, colonne ${j + 1}` })
      return
    }
    const nomL = rg === 'v' ? 'Valeur x_i' : 'Effectif n_i'
    cases.push({ id: `l-${rg}`, x: 0, y, w: X0, h: H, defaut: nomL, nom: `nom de la ligne ${i + 1}`, taille: 24 })
    for (let j = 0; j < n; j++) cases.push({ id: `${rg}-${j}`, x: X0 + j * C, y, w: C, h: H, nom: `${rg === 'v' ? 'valeur' : 'effectif'}, colonne ${j + 1}`, hachuree: true, taille: 26 })
  })
  // Polygone des effectifs cumulés (aux bornes supérieures, départ à 0 sur la première borne).
  let note: { t: string; erreur: boolean } | null = message ? { t: message, erreur: true } : null
  if (cumul) {
    if (cum && cum[n - 1] > max + 1e-9) note ??= { t: `Les effectifs cumulés montent jusqu'à ${texteNombre(cum[n - 1])} : l'axe s'arrête à ${texteNombre(max)}. Agrandissez-le.`, erreur: true }
    else if (cum) {
      const pts: [number, number][] = [[X0, yAxe], ...cum.map((c, j): [number, number] => [X0 + (j + 1) * C, Y(c)])]
      formes.push({ f: 'chemin', d: pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${Math.round(y * 10) / 10}`).join(' '), bord: MEDIANE, ep: 4, rond: true })
      for (const [x, y] of pts) formes.push({ f: 'cercle', cx: x, cy: Math.round(y * 10) / 10, r: 6, bord: MEDIANE, fond: MEDIANE, ep: 2 })
      formes.push({ f: 'texte', x: xFin, y: 30, t: 'polygone des effectifs cumulés', taille: 20, couleur: '#7a3c11', ancre: 'end', gras: true, police: 'sans' })
    } else note ??= { t: 'Le polygone des effectifs cumulés se dessine dès que tous les effectifs sont tapés.', erreur: false }
  }
  const yN = yT + rangs.length * H + 8
  if (note) cases.push({ id: 'etq-message', x: 0, y: yN, w: Math.max(wT, 640), h: 44, latex: `\\text{${note.t}}`, inerte: true, taille: 21, couleur: note.erreur ? '#a3410a' : '#6b7a86', nom: 'message' })
  return { w: Math.max(xFin + 118, 640), h: yN + 50, formes, cases }
}

/** Colonnes (ou lignes) du tableau à deux variables, dans l'ordre (identifiants stables : `l-…`, `c-…-j`, `t-…`). */
export function lignes2V(r: ReglagesGabarit): { id: string; defaut: string }[] {
  return [
    { id: 'x', defaut: 'x_i' },
    { id: 'y', defaut: 'y_i' },
    ...(r.xy2V ? [{ id: 'xy', defaut: 'x_i·y_i' }] : []),
    ...(r.x22V ? [{ id: 'x2', defaut: 'x_i²' }] : []),
    ...(r.y22V ? [{ id: 'y2', defaut: 'y_i²' }] : []),
  ]
}
const prochaine2V = (r: ReglagesGabarit): 'xy2V' | 'x22V' | 'y22V' | null => (!r.xy2V ? 'xy2V' : !r.x22V ? 'x22V' : !r.y22V ? 'y22V' : null)
/** Deux variables, comme le tableau statistique : « + colonne » / « + ligne » gardent leur sens géométrique (un point de
 * plus, ou la colonne facultative suivante xᵢyᵢ → xᵢ² → yᵢ²). */
const sens2V = (g: Gabarit, geste: 'colonne' | 'ligne'): 'valeur' | 'caracteristique' => ((g.r.orientation2V === 'vertical') === (geste === 'ligne') ? 'valeur' : 'caracteristique')
function ajouter2V(g: Gabarit, quoi: 'valeur' | 'caracteristique'): Gabarit | null {
  const r = { ...g.r }
  if (quoi === 'valeur') {
    if (r.points2V >= 12) return null
    r.points2V += 1
  } else {
    const k = prochaine2V(r)
    if (!k) return null
    r[k] = true
  }
  return { ...g, r: reglagesComplets(r) }
}
const peut2V = (g: Gabarit, quoi: 'valeur' | 'caracteristique') => (quoi === 'valeur' ? g.r.points2V < 12 : prochaine2V(g.r) !== null)
/** Ce que fait « + colonne » / « + ligne » du tableau à deux variables (titre du bouton). */
export function aideAjout2V(g: Gabarit, geste: 'colonne' | 'ligne'): string {
  if (sens2V(g, geste) === 'valeur') return 'Un point de plus (xᵢ ; yᵢ)'
  const k = prochaine2V(g.r)
  return k === 'xy2V' ? 'Ajouter xᵢ·yᵢ' : k === 'x22V' ? 'Ajouter xᵢ²' : k === 'y22V' ? 'Ajouter yᵢ²' : 'Toutes les colonnes sont déjà dans le tableau'
}

/**
 * Tableau à deux variables (5e, statistique à deux variables) : xᵢ, yᵢ et, en option, xᵢyᵢ, xᵢ², yᵢ² ; ligne (ou colonne)
 * Σ, en-tête « Σ » inerte ; vertical (une ligne par point, comme au cours, d'office) ou horizontal, MÊMES identifiants
 * (« Tourner » transpose). Rien n'est calculé.
 */
function deuxVariables(g: Gabarit): Disposition {
  const lignes = lignes2V(g.r)
  const g2: Gabarit = { ...g, r: { ...g.r, colonnes: g.r.points2V } }
  const d = g.r.orientation2V === 'vertical' ? tableauColonnes(g2, lignes, 170, 64, 58, g.r.somme2V) : tableauLignes(g2, lignes, 170, 96, 64, g.r.somme2V)
  const formes = [...d.formes]
  const cases: CaseGabarit[] = []
  for (const c of d.cases) {
    if (c.id === 't-x') {
      cases.push({ ...c, defaut: undefined, latex: '\\Sigma', inerte: true, hachuree: false, taille: 34, nom: 'somme' })
      formes.unshift({ f: 'rect', x: c.x, y: c.y, w: c.w, h: c.h, fond: ENTETE_FOND })
      continue
    }
    cases.push(c.id.startsWith('t-') ? { ...c, nom: c.nom.replace(/, total$/, ', somme') } : c)
  }
  return { w: d.w, h: d.h, formes, cases }
}

/** Colonnes du tableau de dichotomie (identifiants stables : en-tête `h-<col>`, cases `<col>-<i>`). */
const COLONNES_DICHO = [
  { id: 'a', defaut: 'a', w: 130 },
  { id: 'b', defaut: 'b', w: 130 },
  { id: 'm', defaut: 'm', w: 150 },
  { id: 'fm', defaut: 'f(m)', w: 160 },
  { id: 's', defaut: 'signe de f(m)', w: 190 },
  { id: 'int', defaut: 'nouvel intervalle', w: 260 },
  { id: 'lg', defaut: 'b − a', w: 140 },
] as const

/**
 * Tableau de dichotomie (5e (6h), continuité) : ligne « f(x) = … sur … » (option), puis colonnes a, b, m, f(m), signe de
 * f(m), nouvel intervalle (et b − a en option), une ligne par étape (numérotée), « + ligne ». En-têtes renommables (« c »
 * au lieu de « m »…). Rien n'est calculé.
 */
function dichotomie(g: Gabarit): Disposition {
  const cols = COLONNES_DICHO.filter((c) => c.id !== 'lg' || g.r.longueurDicho)
  const N = g.r.etapesDicho
  const NUM = 84
  const HE = 64
  const H = 58
  const y0 = g.r.fonctionDicho ? 76 : 0
  const w = NUM + cols.reduce((s, c) => s + c.w, 0)
  const h = y0 + HE + N * H
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  if (g.r.fonctionDicho) {
    cases.push({ id: 'etq-fx', x: 0, y: 6, w: 110, h: 56, latex: 'f(x) =', inerte: true, taille: 28, couleur: TRAIT, nom: 'f(x) =' })
    cases.push({ id: 'fx', x: 110, y: 6, w: Math.min(440, w - 420), h: 56, nom: 'expression de f', pointillee: true, taille: 28, gauche: true })
    const x2 = 110 + Math.min(440, w - 420) + 10
    cases.push({ id: 'etq-sur', x: x2, y: 6, w: 70, h: 56, latex: '\\text{sur}', inerte: true, taille: 26, couleur: TRAIT, nom: 'sur' })
    cases.push({ id: 'i0', x: x2 + 70, y: 6, w: 220, h: 56, nom: 'intervalle de départ', pointillee: true, taille: 28, gauche: true })
  }
  formes.push({ f: 'rect', x: 0, y: y0, w, h: HE + N * H, fond: '#fff' })
  formes.push({ f: 'rect', x: 0, y: y0, w, h: HE, fond: ENTETE_FOND })
  formes.push({ f: 'rect', x: 0, y: y0, w, h: HE + N * H, bord: TRAIT, ep: 2.5 })
  formes.push({ f: 'ligne', x1: 0, y1: y0 + HE, x2: w, y2: y0 + HE, ep: 3 })
  for (let i = 1; i < N; i++) formes.push({ f: 'ligne', x1: 0, y1: y0 + HE + i * H, x2: w, y2: y0 + HE + i * H, ep: 1.6 })
  let x = NUM
  formes.push({ f: 'ligne', x1: NUM, y1: y0, x2: NUM, y2: h, ep: 2.5 })
  cases.push({ id: 'etq-n', x: 0, y: y0, w: NUM, h: HE, latex: '\\text{étape}', inerte: true, taille: 20, couleur: '#51626f', nom: 'numéro de l’étape' })
  for (let i = 0; i < N; i++) cases.push({ id: `etq-n${i}`, x: 0, y: y0 + HE + i * H, w: NUM, h: H, latex: String(i + 1), inerte: true, taille: 24, couleur: '#51626f', nom: `étape ${i + 1}` })
  cols.forEach((c, k) => {
    if (k > 0) formes.push({ f: 'ligne', x1: x, y1: y0, x2: x, y2: h, ep: 1.6 })
    const nomCol = nomLisible(g, `h-${c.id}`, c.defaut)
    cases.push({ id: `h-${c.id}`, x, y: y0, w: c.w, h: HE, defaut: c.defaut, nom: `en-tête de la colonne ${k + 1}`, taille: 24 })
    for (let i = 0; i < N; i++) cases.push({ id: `${c.id}-${i}`, x, y: y0 + HE + i * H, w: c.w, h: H, nom: `${nomCol}, étape ${i + 1}`, hachuree: true, taille: c.id === 's' ? 32 : 26 })
    x += c.w
  })
  return { w, h, formes, cases }
}

/** Noms des machines dans l'ordre où elles AGISSENT (la première reçoit x) : f∘g → g puis f ; g∘f → f puis g ; trois
 * machines : f∘g∘h → h, g, f ; h∘g∘f → f, g, h. */
export function nomsMachines(r: ReglagesGabarit): string[] {
  if (r.ordreCompo === 'gf') return r.troisCompo ? ['f', 'g', 'h'] : ['f', 'g']
  return r.troisCompo ? ['h', 'g', 'f'] : ['g', 'f']
}

/**
 * Chaîne de composition (5e, rappels sur les fonctions), comme l'illustration du cours (x → g → g(x) → f → f(g(x))) :
 * case d'entrée `e-0` (« x », ou un nombre), machines (boîtes, nom `nom-k`), flèches, cases des résultats `e-k` (vides, le
 * nom symbolique au-dessus : « g(x) », « f(g(x)) », qui suit les noms TAPÉS), sous chaque machine « g(x) = » `expr-k` et
 * « dom g = » `dom-k` (option), puis « (f∘g)(x) = » `compo` et « dom (f∘g) = » `domc`. Ordre (f∘g / g∘f) et trois machines :
 * réglages (cases par POSITION : leur contenu reste). Rien n'est calculé.
 */
function composition(g: Gabarit): Disposition {
  const noms = nomsMachines(g.r)
  const m = noms.length
  const dom = g.r.domainesCompo
  const nm = (k: number) => saisieVersLatex(texteCase(g, { id: `nom-${k}`, defaut: noms[k] })) || noms[k]
  const nomTexte = (k: number) => nomLisible(g, `nom-${k}`, noms[k])
  const CY = 110
  const BW = 150
  const BH = 104
  const FL = 70
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const fleche = (x1: number, x2: number) => {
    formes.push({ f: 'ligne', x1, y1: CY, x2: x2 - 14, y2: CY, ep: 3.5, couleur: TRAIT })
    formes.push({ f: 'chemin', d: `M ${x2 - 18} ${CY - 11} L ${x2} ${CY} L ${x2 - 18} ${CY + 11} Z`, fond: TRAIT })
  }
  let x = 0
  cases.push({ id: 'e-0', x, y: CY - 32, w: 110, h: 64, defaut: 'x', nom: 'valeur de départ', pointillee: true, taille: 34 })
  x += 110
  let symbole = 'x'
  const centres: number[] = []
  for (let k = 0; k < m; k++) {
    fleche(x + 6, x + FL - 4)
    x += FL
    formes.push({ f: 'rect', x, y: CY - BH / 2, w: BW, h: BH, rx: 10, fond: k === m - 1 ? '#fbf3ea' : '#f4f7f9', bord: k === m - 1 ? MEDIANE : TRAIT, ep: 3.5 })
    cases.push({ id: `nom-${k}`, x: x + 20, y: CY - 32, w: BW - 40, h: 64, defaut: noms[k], nom: `nom de la machine ${k + 1}`, taille: 44, couleur: k === m - 1 ? '#7a3c11' : undefined })
    centres.push(x + BW / 2)
    x += BW
    fleche(x + 6, x + FL - 4)
    x += FL
    symbole = `${nm(k)}(${symbole})`
    const wv = k === m - 1 ? 220 : 180
    cases.push({ id: `etq-e${k + 1}`, x: x - 20, y: CY - 86, w: wv + 40, h: 44, latex: symbole, inerte: true, taille: 26, couleur: '#51626f', nom: `résultat ${k + 1}` })
    cases.push({ id: `e-${k + 1}`, x, y: CY - 32, w: wv, h: 64, nom: `résultat de la machine ${nomTexte(k)}`, hachuree: true, taille: 32 })
    x += wv
  }
  const w = x + 24
  // Sous chaque machine : son expression et son domaine.
  const LW = 120
  const CW = 210
  for (let k = 0; k < m; k++) {
    const x0 = centres[k] - (LW + CW) / 2
    cases.push({ id: `etq-expr${k}`, x: x0, y: CY + 70, w: LW, h: 52, latex: `${nm(k)}(x) =`, inerte: true, taille: 26, couleur: TRAIT, nom: `${nomTexte(k)}(x) =` })
    cases.push({ id: `expr-${k}`, x: x0 + LW, y: CY + 70, w: CW, h: 52, nom: `expression de ${nomTexte(k)}`, hachuree: true, taille: 26 })
    if (dom) {
      cases.push({ id: `etq-dom${k}`, x: x0, y: CY + 128, w: LW, h: 52, latex: `\\text{dom } ${nm(k)} =`, inerte: true, taille: 24, couleur: TRAIT, nom: `domaine de ${nomTexte(k)}` })
      cases.push({ id: `dom-${k}`, x: x0 + LW, y: CY + 128, w: CW, h: 52, nom: `domaine de ${nomTexte(k)}`, hachuree: true, taille: 26 })
    }
  }
  // La fonction composée : accolade pointillée sous les machines, puis ses cases.
  const rond = Array.from({ length: m }, (_, i) => nm(m - 1 - i)).join(' \\circ ')
  const yA = CY + (dom ? 194 : 136)
  formes.push({ f: 'chemin', d: `M ${centres[0]} ${yA} Q ${(centres[0] + centres[m - 1]) / 2} ${yA + 40} ${centres[m - 1]} ${yA}`, bord: MEDIANE, ep: 2.5, tirets: '6 6' })
  const yC = yA + 34
  const x0 = Math.max(0, (centres[0] + centres[m - 1]) / 2 - 330)
  cases.push({ id: 'etq-compo', x: x0, y: yC, w: 210, h: 54, latex: `(${rond})(x) =`, inerte: true, taille: 26, couleur: '#7a3c11', nom: 'fonction composée' })
  cases.push({ id: 'compo', x: x0 + 210, y: yC, w: 420, h: 54, nom: 'expression de la fonction composée', hachuree: true, taille: 26 })
  let h = yC + 60
  if (dom) {
    cases.push({ id: 'etq-domc', x: x0, y: yC + 60, w: 210, h: 54, latex: `\\text{dom } (${rond}) =`, inerte: true, taille: 24, couleur: '#7a3c11', nom: 'domaine de la fonction composée' })
    cases.push({ id: 'domc', x: x0 + 210, y: yC + 60, w: 420, h: 54, nom: 'domaine de la fonction composée', hachuree: true, taille: 26 })
    h += 60
  }
  return { w: Math.max(w, x0 + 640), h: h + 4, formes, cases }
}

/** Second point solution sur le cercle (en degrés) : π − α (sinus), −α (cosinus), α + π (tangente). Placer n'est pas
 * calculer : la classe écrit les solutions dans les cases. */
export function angleSolution(deg: number, eq: EquationCercle): number {
  return eq === 'sin' ? 180 - deg : eq === 'cos' ? -deg : deg + 180
}

/**
 * Solutions sur le cercle (équations trigonométriques) : EXTENSION du cercle trigonométrique (même dessin : axes,
 * graduations, angle α TAPÉ ou glissé en M, son arc orange), avec le second point placé et relié — π − α (sin x = sin α :
 * même hauteur, trait horizontal), −α (cos x = cos α : même abscisse, trait vertical), α + π (tan x = tan α : diamétralement
 * opposé, droite par O jusqu'à l'axe des tangentes) —, case de la valeur a sur l'axe (`va`), et à droite « x = … + 2kπ »
 * (deux familles `x1`, `x2` ; une seule « + kπ » pour la tangente) en cases VIDES. L'équation est un réglage
 * (`equationCercle`). Une ancienne séance avec un cercle ne change pas (type `cercle` intact).
 */
function solutionsCercle(g: Gabarit): Disposition {
  const eq = g.r.equationCercle
  const rad = (g.unite ?? 'deg') === 'rad'
  const base = cercle({ ...g, voir: { cos: false, sin: false, tan: false, cot: false, associe: false, exactes: false } })
  const { R, cx, cy, w } = cadreCercle({ voir: {} })
  const formes = [...base.formes]
  const cases = base.cases.filter((c) => c.id !== 'etq-m')
  const poignees = (base.poignees ?? []).map((p) => ({ ...p, nom: p.nom.replace(/^Point M/, 'Point α') }))
  const P = (deg: number): [number, number] => [cx + R * Math.cos((deg * Math.PI) / 180), cy - R * Math.sin((deg * Math.PI) / 180)]
  const vert = '#2f7a4f'
  const deg = lireAngle(g.angle, g.unite ?? 'deg')
  if (eq === 'tan') formes.push({ f: 'ligne', x1: cx + R, y1: 30, x2: cx + R, y2: 2 * cy - 30, ep: 2, couleur: COULEURS_TRIGO.tan })
  if (deg !== null) {
    const d2 = angleSolution(deg, eq)
    const [x1, y1] = P(deg)
    const [x2, y2] = P(d2)
    const c = Math.cos((deg * Math.PI) / 180)
    // Le trait qui relie les deux points (et la valeur a lue sur l'axe).
    if (eq === 'sin') {
      formes.push({ f: 'ligne', x1: cx - R - 40, y1, x2: cx + R + 40, y2: y1, ep: 3, tirets: '10 7', couleur: COULEURS_TRIGO.sin })
      formes.push({ f: 'cercle', cx, cy: y1, r: 7, bord: COULEURS_TRIGO.sin, fond: COULEURS_TRIGO.sin })
      cases.push({ id: 'va', x: cx - 128, y: y1 - (y1 < cy ? 60 : -8), w: 112, h: 52, nom: 'valeur de sin x (a)', pointillee: true, fond: true, taille: 28, couleur: COULEURS_TRIGO.sin })
    } else if (eq === 'cos') {
      formes.push({ f: 'ligne', x1, y1: cy - R - 40, x2: x1, y2: cy + R + 40, ep: 3, tirets: '10 7', couleur: COULEURS_TRIGO.cos })
      formes.push({ f: 'cercle', cx: x1, cy, r: 7, bord: COULEURS_TRIGO.cos, fond: COULEURS_TRIGO.cos })
      cases.push({ id: 'va', x: x1 + (x1 >= cx ? 8 : -120), y: cy + 10, w: 112, h: 52, nom: 'valeur de cos x (a)', pointillee: true, fond: true, taille: 28, couleur: COULEURS_TRIGO.cos })
    } else {
      // Droite (OM) prolongée jusqu'à l'axe des tangentes x = 1 (si elle le coupe dans le dessin).
      const t = Math.abs(c) > 1e-9 ? Math.tan((deg * Math.PI) / 180) : null
      const yT = t === null ? null : cy - t * R
      const dedans = yT !== null && yT >= 34 && yT <= 2 * cy - 34
      const k = dedans ? 1 / Math.max(Math.abs(c), 1e-9) : 1.15
      formes.push({ f: 'ligne', x1: cx - (x1 - cx) * k, y1: cy - (y1 - cy) * k, x2: cx + (x1 - cx) * k, y2: cy + (y1 - cy) * k, ep: 3, tirets: '10 7', couleur: COULEURS_TRIGO.tan })
      if (dedans && yT !== null) {
        formes.push({ f: 'cercle', cx: cx + R, cy: yT, r: 7, bord: COULEURS_TRIGO.tan, fond: COULEURS_TRIGO.tan })
        cases.push({ id: 'va', x: cx + R + 12, y: yT - 26, w: 112, h: 52, nom: 'valeur de tan x (a)', pointillee: true, fond: true, taille: 28, couleur: COULEURS_TRIGO.tan })
      }
    }
    // Les deux rayons et les deux points (le premier est le point M glissé du cercle, redessiné par-dessus).
    formes.push({ f: 'ligne', x1: cx, y1: cy, x2, y2, ep: 4, couleur: vert })
    formes.push({ f: 'cercle', cx: x2, cy: y2, r: 12, bord: vert, fond: vert, ep: 3 })
    const lab = (id: string, px: number, py: number, latex: string, couleur: string, nom: string) => {
      const dx = px - cx
      const dy = py - cy
      const n = Math.hypot(dx, dy) || 1
      const lw = 150
      cases.push({ id, x: px + (dx / n) * 70 - lw / 2, y: py + (dy / n) * 46 - 22, w: lw, h: 44, latex, inerte: true, taille: 28, couleur, nom })
    }
    lab('etq-p1', x1, y1, '\\alpha', BLEU_A, 'premier point : α')
    // La case de la valeur a ne cache jamais le nom α du point : écartée au-dessus ou en dessous.
    const va = cases.find((c) => c.id === 'va')
    const l1 = cases.find((c) => c.id === 'etq-p1')!
    if (va && va.x < l1.x + l1.w && l1.x < va.x + va.w && va.y < l1.y + l1.h && l1.y < va.y + va.h) va.y = l1.y - va.h - 4 >= 4 ? l1.y - va.h - 4 : l1.y + l1.h + 4
    const second = eq === 'sin' ? (rad ? '\\pi - \\alpha' : '180^{\\circ} - \\alpha') : eq === 'cos' ? '-\\alpha' : rad ? '\\alpha + \\pi' : '\\alpha + 180^{\\circ}'
    lab('etq-p2', x2, y2, second, vert, `second point : ${eq === 'sin' ? 'π − α' : eq === 'cos' ? '−α' : 'α + π'}`)
  }
  // À droite : l'équation et les familles de solutions (cases vides).
  const X = w + 10
  const periode = eq === 'tan' ? (rad ? '+ k\\pi' : '+ k \\cdot 180^{\\circ}') : rad ? '+ 2k\\pi' : '+ k \\cdot 360^{\\circ}'
  cases.push({ id: 'etq-eq', x: X, y: 70, w: 400, h: 56, latex: `\\${eq} x = \\${eq} \\alpha`, inerte: true, taille: 32, couleur: TRAIT, nom: 'équation' })
  cases.push({ id: 'etq-equiv', x: X, y: 130, w: 400, h: 44, latex: '\\Leftrightarrow', inerte: true, taille: 28, couleur: '#51626f', nom: 'équivaut à' })
  const famille = (i: number, y: number, couleur: string) => {
    cases.push({ id: `etq-x${i}`, x: X, y, w: 66, h: 60, latex: 'x =', inerte: true, taille: 30, couleur: TRAIT, nom: 'x =' })
    cases.push({ id: `x${i}`, x: X + 66, y, w: 180, h: 60, nom: `solution ${i}`, hachuree: true, taille: 30, couleur })
    cases.push({ id: `etq-k${i}`, x: X + 246, y, w: 154, h: 60, latex: periode, inerte: true, taille: 28, couleur: TRAIT, nom: periode })
  }
  famille(1, 182, BLEU_A)
  if (eq !== 'tan') {
    cases.push({ id: 'etq-ou', x: X, y: 248, w: 400, h: 40, latex: '\\text{ou}', inerte: true, taille: 26, couleur: '#51626f', nom: 'ou' })
    famille(2, 294, vert)
  }
  cases.push({ id: 'etq-z', x: X, y: eq === 'tan' ? 254 : 366, w: 400, h: 44, latex: 'k \\in \\mathbb{Z}', inerte: true, taille: 26, couleur: '#51626f', nom: 'k entier' })
  return { w: X + 410, h: base.h, formes, cases, poignees }
}

/**
 * Cases du principe multiplicatif (6e, analyse combinatoire) : « _ × _ × _ » (2 à 8 cases `s-j`, soulignées), sous
 * chaque case son « nombre de choix » `n-j`, puis « = » et la case du produit `p` ; libellé de chaque étape au-dessus
 * (`e-j`, option). Rien n'est calculé.
 */
function multiplicatif(g: Gabarit): Disposition {
  const n = g.r.casesMulti
  const lib = g.r.libellesMulti
  const LAB = 200
  const SW = 116
  const PAS = 172
  const formes: Forme[] = []
  const cases: CaseGabarit[] = []
  const yS = lib ? 62 : 0
  const yN = yS + 116
  const xS = (j: number) => LAB + j * PAS
  for (let j = 0; j < n; j++) {
    if (lib) cases.push({ id: `e-${j}`, x: xS(j) - 22, y: 0, w: SW + 44, h: 52, nom: `libellé de l’étape ${j + 1}`, pointillee: true, taille: 22 })
    formes.push({ f: 'ligne', x1: xS(j) + 4, y1: yS + 86, x2: xS(j) + SW - 4, y2: yS + 86, ep: 4, couleur: TRAIT, rond: true })
    cases.push({ id: `s-${j}`, x: xS(j), y: yS + 4, w: SW, h: 78, nom: `case ${j + 1}`, hachuree: true, taille: 40 })
    cases.push({ id: `n-${j}`, x: xS(j) + 8, y: yN, w: SW - 16, h: 62, nom: `nombre de choix de l’étape ${j + 1}`, pointillee: true, taille: 32 })
    if (j < n - 1) {
      formes.push({ f: 'texte', x: xS(j) + SW + (PAS - SW) / 2, y: yS + 58, t: '×', taille: 44, couleur: TRAIT, ancre: 'middle', police: 'sans' })
      formes.push({ f: 'texte', x: xS(j) + SW + (PAS - SW) / 2, y: yN + 44, t: '×', taille: 36, couleur: '#51626f', ancre: 'middle', police: 'sans' })
    }
  }
  cases.push({ id: 'etq-choix', x: 0, y: yN, w: LAB - 16, h: 62, latex: '\\text{nombre de choix}', inerte: true, taille: 22, couleur: '#51626f', nom: 'nombre de choix' })
  const xP = xS(n - 1) + SW + 16
  formes.push({ f: 'texte', x: xP + 22, y: yN + 44, t: '=', taille: 40, couleur: TRAIT, ancre: 'middle', police: 'sans' })
  formes.push({ f: 'rect', x: xP + 50, y: yN - 4, w: 170, h: 70, rx: 8, fond: '#fff1e2', bord: MEDIANE, ep: 3 })
  cases.push({ id: 'p', x: xP + 54, y: yN, w: 162, h: 62, nom: 'produit (nombre de possibilités)', hachuree: true, taille: 34 })
  return { w: xP + 226, h: yN + 70, formes, cases }
}

/**
 * Cadre du cours (Définition, Propriété, Méthode, Attention, Exemple) aux couleurs des encadrés du cours (`SORTES_CADRE`) :
 * fond doux, barre de couleur à gauche, mot du titre (« Définition ») écrit, case du titre (`titre`, option), puis
 * `lignesCadre` lignes de texte (`t-0 …`, alignées à gauche). Rien n'est rempli d'office.
 */
function cadre(g: Gabarit): Disposition {
  const s = SORTES_CADRE.find((c) => c.v === g.r.sorteCadre) ?? SORTES_CADRE[0]
  const N = g.r.lignesCadre
  const w = 980
  const HT = 64
  const H = 60
  const h = HT + N * H + 14
  const formes: Forme[] = [
    { f: 'rect', x: 0, y: 0, w, h, rx: 10, fond: s.fond, bord: s.trait, ep: 1.6 },
    { f: 'rect', x: 0, y: 0, w: 12, h, rx: 4, fond: s.trait },
  ]
  const mot = s.v === 'attention' ? `⚠ ${s.nom}` : s.nom
  formes.push({ f: 'texte', x: 34, y: 44, t: mot, taille: 30, gras: true, couleur: s.encre, police: 'sans' })
  const cases: CaseGabarit[] = []
  const wMot = 34 + Math.round(mot.length * 17.5) + 18
  if (g.r.titreCadre) cases.push({ id: 'titre', x: wMot, y: 8, w: w - wMot - 18, h: 50, nom: 'titre du cadre', pointillee: true, taille: 28, couleur: s.encre, gauche: true })
  for (let i = 0; i < N; i++) cases.push({ id: `t-${i}`, x: 30, y: HT + i * H, w: w - 48, h: H - 6, nom: `ligne ${i + 1} du cadre`, hachuree: true, taille: 28, gauche: true })
  return { w, h, formes, cases }
}

/** Cadre du cours : sorte suivante (définition → propriété → méthode → attention → exemple) ; le texte tapé reste. */
export function sorteCadreSuivante(g: Gabarit): Gabarit | null {
  if (g.type !== 'cadre') return null
  const i = SORTES_CADRE.findIndex((c) => c.v === g.r.sorteCadre)
  return { ...g, r: reglagesComplets({ ...g.r, sorteCadre: SORTES_CADRE[(i + 1) % SORTES_CADRE.length].v }) }
}
