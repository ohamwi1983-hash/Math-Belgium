/**
 * `56gen143` — « Produit scalaire : la définition » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel :
 * explorations 6–7, synthèse 4 (10.10, 10.11), exercice 16 a–b). Chantier GÉNÉRATEURS B du 13/12/2026. NOUVEAU (la 4e
 * ne nomme jamais le produit scalaire).
 *
 * DÉCOMPOSITION
 * - Raisonnement : u⃗·v⃗ = ‖u⃗‖·‖v⃗‖·cos θ (θ : angle entre les deux vecteurs, de 0° à 180°). (1) Le SIGNE se lit sur
 *   l'angle : aigu → positif, droit → nul, obtus → négatif (les normes sont positives) ; (2) le calcul : produit des
 *   normes, puis le cosinus (valeur exacte des angles remarquables, sinon la calculatrice). Dans l'autre sens :
 *   cos θ = u⃗·v⃗ ⁄ (‖u⃗‖·‖v⃗‖), puis θ = arccos(…) ; un cosinus est toujours entre −1 et 1, d'où |u⃗·v⃗| ≤ ‖u⃗‖·‖v⃗‖
 *   (Cauchy-Schwarz, exploration 7 e) : certaines données sont IMPOSSIBLES.
 * - Pièges : un produit scalaire est un NOMBRE (jamais un vecteur) ; oublier le signe « − » d'un angle obtus ; prendre sin
 *   au lieu de cos ; valeur approchée quand la valeur exacte est demandée ; calculatrice en radians ; arccos du produit
 *   sans diviser par les normes ; croire qu'un angle existe toujours.
 * - Écrans : DEUX par exercice — `remarquable` / `quelconque` : signe (choix), puis la valeur (exacte, ou arrondie au
 *   centième) ; `angle` / `cauchySchwarz` : cos θ (valeur exacte : une fraction), puis θ (« N'existe pas / Existe » puis
 *   le champ, comme 5gen4 ; arrondi au dixième de degré).
 * - Aides : 1) la formule ou la règle du signe ; 2) posée pour l'instance (produit des normes, encadrement du cosinus) —
 *   jamais la valeur.
 * - Vérification : valeur exacte à 10⁻⁹ près (« 21√2/2 », « 10,5*sqrt(2) »…), décimal proche = « valeur approchée » SANS
 *   tentative ; arrondi : écart ≤ une demi-unité du rang demandé ; angle en degrés (« ° » facultatif) ; un résultat en
 *   radians ou le sinus reçoivent un message ciblé.
 * - Situations : vecteurs u⃗, v⃗ ou AB⃗, AC⃗ (angle BAC, ex. 16 a) ; normes entières 2–9 (remarquable, angle) ou à une
 *   décimale (quelconque) ; θ ∈ {0°, 30°, 45°, 60°, 120°, 135°, 150°, 180°} (90° : cas particulier facultatif, produit
 *   nul lisible), θ quelconque de 5° à 175° hors de [82° ; 98°] ; produit donné entier, jamais égal à ±‖u⃗‖‖v⃗‖ ;
 *   `cauchySchwarz` : impossible une fois sur deux (|u⃗·v⃗| > ‖u⃗‖‖v⃗‖).
 */
import type { Rad } from "../communProduitScalaire";
import { COS_REMARQUABLE, cosDeg, entier, rad, radProduit, radValeur, selonPoids } from "../communProduitScalaire";
import { figureAngle } from "../communProduitScalaire/figures";

export type FamillePD = "remarquable" | "quelconque" | "angle" | "cauchySchwarz";

export const CATALOGUE_VARIANTES: { id: FamillePD; label: string }[] = [
  { id: "remarquable", label: "Angle remarquable : valeur exacte" },
  { id: "quelconque", label: "Angle quelconque : valeur approchée" },
  { id: "angle", label: "Retrouver l'angle" },
  { id: "cauchySchwarz", label: "Ces données sont-elles possibles ?" },
];

export interface ExercicePD {
  famille: FamillePD;
  /** Noms des deux vecteurs : « u », « v » ou « AB », « AC » (angle BAC). */
  noms: [string, string];
  nu: number;
  nv: number;
  /** Angle entre les vecteurs (degrés) : donné (remarquable, quelconque) ou cherché (angle, cauchySchwarz ; `null` si
   * impossible). */
  theta: number | null;
  /** Produit scalaire : donné (angle, cauchySchwarz) ou cherché. */
  produit: number;
  /** Valeur exacte du produit (remarquable). */
  produitExact: Rad | null;
  svg: string | null;
}

const ANGLES_REMARQUABLES = [0, 30, 45, 60, 90, 120, 135, 150, 180];

function noms(): [string, string] {
  return Math.random() < 0.3 ? ["AB", "AC"] : ["u", "v"];
}

function figure(n: [string, string], nu: number, nv: number, theta: number): string {
  return figureAngle({ theta, nomU: n[0], nomV: n[1], longU: nu, longV: nv, etiquetteAngle: `${theta}°`, directionU: theta > 120 ? 10 : 0 });
}

function construire(famille: FamillePD): ExercicePD {
  const n = noms();
  if (famille === "remarquable") {
    const nu = entier(2, 9);
    const nv = entier(2, 9);
    // 90° rare : cas particulier facultatif (produit nul lisible sans calcul).
    const theta = selonPoids(ANGLES_REMARQUABLES, [8, 14, 14, 14, 4, 14, 14, 14, 8]);
    const exact = radProduit(rad(nu * nv), COS_REMARQUABLE[theta]);
    return { famille, noms: n, nu, nv, theta, produit: radValeur(exact), produitExact: exact, svg: figure(n, nu, nv, theta) };
  }
  if (famille === "quelconque") {
    const nu = entier(20, 99) / 10;
    const nv = entier(20, 99) / 10;
    let theta = 90;
    while (Math.abs(theta - 90) < 8 || theta % 15 === 0) theta = entier(5, 175);
    return { famille, noms: n, nu, nv, theta, produit: nu * nv * cosDeg(theta), produitExact: null, svg: figure(n, nu, nv, theta) };
  }
  const nu = entier(2, 9);
  const nv = entier(2, 9);
  const max = nu * nv;
  const possible = famille === "angle" || Math.random() < 0.5;
  let produit = 0;
  if (possible) {
    while (produit === 0 || Math.abs(produit) >= max) produit = entier(-max + 1, max - 1);
  } else {
    produit = (Math.random() < 0.5 ? -1 : 1) * entier(max + 1, max + Math.max(4, Math.round(max / 3)));
  }
  const theta = possible ? (Math.acos(produit / max) * 180) / Math.PI : null;
  return { famille, noms: n, nu, nv, theta, produit, produitExact: null, svg: null };
}

export function construireAvecVarianteId(id: string): ExercicePD {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "remarquable") as FamillePD);
}

/** Tirage libre : remarquable 35 %, quelconque 25 %, angle 20 %, Cauchy-Schwarz 20 %. */
export function genererExercicePD(): ExercicePD {
  return construire(selonPoids<FamillePD>(["remarquable", "quelconque", "angle", "cauchySchwarz"], [35, 25, 20, 20]));
}

