/**
 * `56gen145` — « Produit scalaire dans une figure » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel :
 * exercices 12 (triangle équilatéral), 14 (cube), 15 (tétraèdre régulier), synthèses 4–5). Chantier GÉNÉRATEURS B du
 * 13/12/2026. NOUVEAU.
 *
 * DÉCOMPOSITION
 * - Raisonnement : deux méthodes du cours. (A) Par l'ANGLE : ramener les deux vecteurs à une même origine (vecteurs
 *   égaux de la figure), lire l'angle — remarquable : 0°, 45°, 60°, 90°, 120°, 135°, 180°… — puis
 *   ‖u⃗‖·‖v⃗‖·cos θ (longueurs a, a√2, a√3 ⁄ 2…). (B) Par la PROJECTION (10.12) quand les deux vecteurs partent du
 *   même point X : XY⃗ • XZ⃗ = XY⃗ • XH⃗, H projeté orthogonal de Z sur la droite XY — un point NOMMÉ de la figure
 *   (sommet, milieu, centre d'une face) — puis ± |XY|·|XH|.
 * - Pièges : lire l'angle sans ramener les vecteurs à la même origine (les vecteurs AB et BC font 120°, pas 60°) ; oublier le
 *   signe d'un angle obtus ; projeter le mauvais point, ou sur la mauvaise droite ; prendre un milieu « au hasard » pour
 *   pied ; oublier d'élever l'arête au carré ; valeur approchée.
 * - Écrans : DEUX — (A) l'angle en degrés (trois tentatives), puis la valeur exacte ; (B) le projeté désigné en
 *   TOUCHANT la figure (mode `sommets` de 56gen126–129), puis la valeur exacte.
 * - Aides : 1) la méthode ; 2) posée pour l'instance (le vecteur égal à utiliser, la longueur de chaque vecteur, la
 *   perpendiculaire qui donne le pied) — jamais l'angle ni le pied.
 * - Vérification : angle à 10⁻⁶ près (« 120 », « 120° ») ; pied = point nommé exact ; valeur exacte k·a² (« 9/2 »,
 *   « 4,5 ») à 10⁻⁹ près, décimal proche d'une valeur non décimale = approchée SANS tentative ; messages ciblés
 *   (signe, angle supplémentaire, carré oublié, longueur d'un seul vecteur).
 * - Situations : 15 gabarits du cube (ex. 14 et plus), 13 du tétraèdre régulier (ex. 15), 13 du triangle équilatéral
 *   (ex. 12) — chacun recalculé en coordonnées (angle remarquable ou pied nommé, contrôlés par le collecteur) ; arête
 *   (côté) a ∈ {2, 3, 4, 5, 6} ; ordre des deux vecteurs tiré au hasard pour la méthode de l'angle.
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { P3 } from "../communProduitScalaire/figures";
import { COUL, figureSolide } from "../communProduitScalaire/figures";
import { parmi, selonPoids } from "../communProduitScalaire";

export type FamillePF = "triangle" | "cube" | "tetraedre";

export const CATALOGUE_VARIANTES: { id: FamillePF; label: string }[] = [
  { id: "triangle", label: "Triangle équilatéral" },
  { id: "cube", label: "Cube" },
  { id: "tetraedre", label: "Tétraèdre régulier" },
];

/** Gabarit : deux vecteurs nommés par deux points ; méthode de l'angle ou du projeté (pied nommé). */
export interface GabaritPF {
  u: string;
  v: string;
  /** Méthode A : angle (degrés) ; méthode B : pied (projeté de v[1] sur la droite u). */
  angle?: number;
  pied?: string;
  /** Égalité de vecteurs de la figure qui ramène les deux vecteurs à une même origine (aide de la méthode A) :
   * `[X, Y]` = « X⃗ = Y⃗ » ; contrôlée en coordonnées par le collecteur. */
  egal?: [string, string];
  /** Indice de l'aide 2 (méthode A sans égalité de vecteurs) : la propriété de la figure à utiliser, jamais l'angle. */
  indice?: string;
  /** Méthode B : pourquoi le pied est ce point (corrigé). */
  raison?: string;
}

interface SolidePF {
  points: Record<string, P3>;
  aretes: { a: string; b: string; cachee?: boolean }[];
  extras: string[];
  plan?: boolean;
  decalages?: Record<string, { x: number; y: number }>;
  gabarits: GabaritPF[];
  /** Phrase de l'énoncé (sans l'arête). */
  description: string;
}

const R3 = Math.sqrt(3);

const CUBE: SolidePF = {
  points: { A: { x: 0, y: 0, z: 0 }, B: { x: 1, y: 0, z: 0 }, C: { x: 1, y: 1, z: 0 }, D: { x: 0, y: 1, z: 0 }, E: { x: 0, y: 0, z: 1 }, F: { x: 1, y: 0, z: 1 }, G: { x: 1, y: 1, z: 1 }, H: { x: 0, y: 1, z: 1 }, O: { x: 0.5, y: 0.5, z: 0 } },
  aretes: [
    { a: "A", b: "B" },
    { a: "B", b: "C" },
    { a: "C", b: "D", cachee: true },
    { a: "D", b: "A", cachee: true },
    { a: "E", b: "F" },
    { a: "F", b: "G" },
    { a: "G", b: "H" },
    { a: "H", b: "E" },
    { a: "A", b: "E" },
    { a: "B", b: "F" },
    { a: "C", b: "G" },
    { a: "D", b: "H", cachee: true },
  ],
  extras: ["O"],
  decalages: { O: { x: 0, y: 15 } },
  description: "un cube ABCDEFGH (base ABCD, arêtes AE, BF, CG, DH parallèles) ; O est le centre de la face ABCD",
  gabarits: [
    { u: "AB", v: "GH", angle: 180, egal: ["GH", "BA"] },
    { u: "AE", v: "FG", angle: 90, egal: ["FG", "AD"] },
    { u: "AD", v: "DB", angle: 135, indice: "Fais partir les deux vecteurs de D : les vecteurs DA et DB font 45° (diagonale du carré ABCD), mais le vecteur AD va dans l'autre sens." },
    { u: "AF", v: "HC", angle: 90, egal: ["HC", "EB"] },
    { u: "AB", v: "AC", angle: 45, indice: "AC est une diagonale du carré ABCD." },
    { u: "AF", v: "AH", angle: 60, indice: "Les trois côtés du triangle AFH sont des diagonales de faces." },
    { u: "BD", v: "FH", angle: 0, egal: ["FH", "BD"] },
    { u: "AC", v: "EH", angle: 45, egal: ["EH", "AD"] },
    { u: "BE", v: "BG", angle: 60, indice: "Les trois côtés du triangle BEG sont des diagonales de faces." },
    { u: "AC", v: "GE", angle: 180, egal: ["GE", "CA"] },
    { u: "AC", v: "AG", pied: "C", raison: "CG est perpendiculaire à la face ABCD, qui contient AC." },
    { u: "AB", v: "AG", pied: "B", raison: "AB est perpendiculaire à la face BCGF, qui contient BG." },
    { u: "AE", v: "AG", pied: "E", raison: "AE est perpendiculaire à la face EFGH, qui contient EG." },
    { u: "AC", v: "AH", pied: "O", raison: "HD est perpendiculaire à la face ABCD et DO ⊥ AC (diagonales du carré) : AC est perpendiculaire au plan HDO, donc à HO." },
    { u: "EG", v: "EC", pied: "G", raison: "CG est perpendiculaire à la face EFGH, qui contient EG." },
  ],
};

const rT = 1 / R3;
const hT = Math.sqrt(2 / 3);
const TA = { x: -rT, y: 0, z: 0 };
const TB = { x: rT / 2, y: -0.5, z: 0 };
const TC = { x: rT / 2, y: 0.5, z: 0 };
const TS = { x: 0, y: 0, z: hT };
const mil = (p: P3, q: P3): P3 => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, z: (p.z + q.z) / 2 });

const TETRA: SolidePF = {
  points: { S: TS, A: TA, B: TB, C: TC, M: mil(TA, TB), N: mil(TS, TC), O: { x: 0, y: 0, z: 0 } },
  aretes: [
    { a: "S", b: "A" },
    { a: "S", b: "B" },
    { a: "S", b: "C" },
    { a: "A", b: "B" },
    { a: "B", b: "C" },
    { a: "A", b: "C", cachee: true },
  ],
  extras: ["M", "N", "O"],
  decalages: { M: { x: -4, y: 16 }, N: { x: 15, y: -6 }, O: { x: -14, y: 5 }, S: { x: 0, y: -15 } },
  description: "un tétraèdre régulier SABC (ses quatre faces sont des triangles équilatéraux) ; M est le milieu de [AB], N le milieu de [SC] et O le centre du triangle ABC",
  gabarits: [
    { u: "AB", v: "BC", angle: 120, indice: "Fais partir les deux vecteurs de B : les vecteurs BA et BC font 60°, mais le vecteur AB va dans l'autre sens." },
    { u: "AC", v: "BS", angle: 90, indice: "AC et BS sont deux arêtes opposées du tétraèdre régulier." },
    { u: "SA", v: "SB", angle: 60, indice: "Le triangle SAB est équilatéral." },
    { u: "BA", v: "BC", angle: 60, indice: "Le triangle ABC est équilatéral." },
    { u: "AM", v: "AC", angle: 60, indice: "Le vecteur AM a la direction et le sens du vecteur AB." },
    { u: "MN", v: "AB", angle: 90, indice: "Le triangle ABN est isocèle en N (NA = NB) : sa médiane NM est aussi une hauteur." },
    { u: "MN", v: "SC", angle: 90, indice: "Le triangle SMC est isocèle en M (MS = MC) : sa médiane MN est aussi une hauteur." },
    { u: "SA", v: "BC", angle: 90, indice: "SA et BC sont deux arêtes opposées du tétraèdre régulier." },
    { u: "AB", v: "CA", angle: 120, indice: "Fais partir les deux vecteurs de A : les vecteurs AB et AC font 60°, et le vecteur CA va dans l'autre sens." },
    { u: "MC", v: "MS", pied: "O", raison: "SO est perpendiculaire au plan ABC (O est le centre du triangle équilatéral ABC) et O est sur la médiane MC." },
    { u: "AO", v: "AS", pied: "O", raison: "SO est perpendiculaire au plan ABC, qui contient AO." },
    { u: "SO", v: "SA", pied: "O", raison: "SO est perpendiculaire au plan ABC, qui contient AO." },
    { u: "AB", v: "AS", pied: "M", raison: "Le triangle SAB est équilatéral : sa médiane SM est aussi une hauteur." },
  ],
};

const XA = { x: 0.5, y: 0, z: R3 / 2 };
const XB = { x: 0, y: 0, z: 0 };
const XC = { x: 1, y: 0, z: 0 };

const TRIANGLE: SolidePF = {
  points: { A: XA, B: XB, C: XC, P: mil(XB, XC), Q: mil(XA, XC), R: mil(XA, XB) },
  aretes: [
    { a: "A", b: "B" },
    { a: "B", b: "C" },
    { a: "C", b: "A" },
  ],
  extras: ["P", "Q", "R"],
  plan: true,
  decalages: { P: { x: 0, y: 16 }, Q: { x: 14, y: -4 }, R: { x: -14, y: -4 } },
  description: "un triangle équilatéral ABC ; P, Q et R sont les milieux de [BC], [AC] et [AB]",
  gabarits: [
    { u: "AB", v: "AC", angle: 60, indice: "Le triangle ABC est équilatéral." },
    { u: "AB", v: "BC", angle: 120, indice: "Fais partir les deux vecteurs de B : les vecteurs BA et BC font 60°, mais le vecteur AB va dans l'autre sens." },
    { u: "BP", v: "AB", angle: 120, indice: "Le vecteur BP a la direction et le sens du vecteur BC ; fais partir les deux vecteurs de B." },
    { u: "CR", v: "AB", angle: 90, indice: "CR est une médiane du triangle équilatéral : c'est aussi une hauteur." },
    { u: "PR", v: "PQ", angle: 60, indice: "Le triangle PQR des milieux est équilatéral." },
    { u: "AR", v: "AB", angle: 0, indice: "R est le milieu de [AB]." },
    { u: "AP", v: "RP", angle: 30, egal: ["RP", "AQ"] },
    { u: "RQ", v: "BC", angle: 0, egal: ["RQ", "BP"] },
    { u: "QR", v: "BC", angle: 180, egal: ["QR", "PB"] },
    { u: "BC", v: "BA", pied: "P", raison: "AP est une médiane du triangle équilatéral, donc aussi une hauteur : AP ⊥ BC." },
    { u: "AP", v: "AB", pied: "P", raison: "AP est une médiane du triangle équilatéral, donc aussi une hauteur : BP ⊥ AP." },
    { u: "CR", v: "CA", pied: "R", raison: "CR est une médiane du triangle équilatéral, donc aussi une hauteur : AR ⊥ CR." },
    { u: "BQ", v: "BA", pied: "Q", raison: "BQ est une médiane du triangle équilatéral, donc aussi une hauteur : AQ ⊥ BQ." },
  ],
};

export const SOLIDES: Record<FamillePF, SolidePF> = { triangle: TRIANGLE, cube: CUBE, tetraedre: TETRA };

export interface ExercicePF {
  famille: FamillePF;
  gabarit: GabaritPF;
  /** Ordre d'écriture : `true` = v⃗ • u⃗ (méthode A seulement). */
  inverse: boolean;
  a: number;
  svg: string;
  touchable: FigureSommets;
  /** Exemple du champ de désignation (un point nommé qui n'est pas le pied). */
  exemplePied: string;
  /** Valeur du produit scalaire en a² : fraction [p, q] (recalculée en coordonnées). */
  coef: [number, number];
}

export const vecteur = (f: FamillePF, n: string): P3 => {
  const p = SOLIDES[f].points;
  return { x: p[n[1]].x - p[n[0]].x, y: p[n[1]].y - p[n[0]].y, z: p[n[1]].z - p[n[0]].z };
};
export const ps3 = (u: P3, v: P3) => u.x * v.x + u.y * v.y + u.z * v.z;

/** Coefficient k (valeur = k·a²), arrondi à la fraction de dénominateur ≤ 24 la plus proche. */
export function coefficient(f: FamillePF, g: GabaritPF): [number, number] {
  const k = ps3(vecteur(f, g.u), vecteur(f, g.v));
  for (let q = 1; q <= 24; q++) {
    const p = Math.round(k * q);
    if (Math.abs(p / q - k) < 1e-9) return [p, q];
  }
  return [Math.round(k * 24), 24];
}
/** Carré de la longueur d'un vecteur, en a² (fraction). */
export function longueur2(f: FamillePF, n: string): [number, number] {
  const v = vecteur(f, n);
  const k = ps3(v, v);
  for (let q = 1; q <= 24; q++) {
    const p = Math.round(k * q);
    if (Math.abs(p / q - k) < 1e-9) return [p, q];
  }
  return [Math.round(k * 24), 24];
}

export const valeur = (e: ExercicePF) => {
  const [p, q] = coefficient(e.famille, e.gabarit);
  return (p / q) * e.a * e.a;
};

function construire(famille: FamillePF): ExercicePF {
  const s = SOLIDES[famille];
  const gabarit = parmi(s.gabarits);
  const inverse = gabarit.angle !== undefined && Math.random() < 0.5;
  const a = parmi([2, 3, 4, 5, 6]);
  const { svg, touchable } = figureSolide({
    points: s.points,
    aretes: s.aretes,
    extras: s.extras,
    plan: s.plan,
    decalages: s.decalages,
    vecteurs: [
      { de: gabarit.u[0], vers: gabarit.u[1], couleur: COUL.u },
      { de: gabarit.v[0], vers: gabarit.v[1], couleur: COUL.v },
    ],
    aria: famille === "cube" ? "Cube ABCDEFGH en perspective cavalière, avec deux vecteurs en couleur" : famille === "tetraedre" ? "Tétraèdre régulier SABC en perspective cavalière, avec deux vecteurs en couleur" : "Triangle équilatéral ABC et les milieux de ses côtés, avec deux vecteurs en couleur",
  });
  const autres = Object.keys(s.points).filter((n) => n !== gabarit.pied && n !== gabarit.u[0] && n !== gabarit.v[1]);
  return { famille, gabarit, inverse, a, svg, touchable, exemplePied: parmi(autres), coef: coefficient(famille, gabarit) };
}

export function construireAvecVarianteId(id: string): ExercicePF {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "cube") as FamillePF);
}

/** Tirage libre : triangle 30 %, cube 40 %, tétraèdre 30 %. */
export function genererExercicePF(): ExercicePF {
  return construire(selonPoids<FamillePF>(["triangle", "cube", "tetraedre"], [30, 40, 30]));
}
