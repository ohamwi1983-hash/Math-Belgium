/**
 * `56gen149` — « Théorème d'Al Kashi » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel : exploration
 * 10, synthèse 9, exercice 18 b). Chantier GÉNÉRATEURS B du 13/12/2026. NOUVEAU, avec une famille RECOPIÉE de gen29 (4e
 * « Applications physiques », résultante de deux forces par la loi des cosinus) écrite avec le produit scalaire.
 *
 * DÉCOMPOSITION
 * - Raisonnement : BC⃗ = BA⃗ + AC⃗, donc BC² = BA² + AC² − 2·AB⃗ • AC⃗ = b² + c² − 2bc·cos Â (a = |BC|, b = |CA|,
 *   c = |AB|). Trois usages : (1) deux côtés et l'angle compris → le troisième côté (a² puis a) ; (2) trois côtés →
 *   cos Â (fraction exacte) puis Â ; (3) triangle donné par coordonnées : les longueurs (normes), puis l'angle.
 *   Résultante : ‖F⃗₁ + F⃗₂‖² = F₁² + F₂² + 2·F⃗₁ • F⃗₂ (le signe « + » : l'angle θ est celui ENTRE les forces).
 * - Pièges : signe « + » dans la formule du triangle ; oublier la racine ; l'angle opposé au mauvais côté ; calculatrice
 *   en radians ; pour la résultante, le signe « − » (confusion avec l'angle du triangle des forces).
 * - Écrans : `cote` : a² (exact si Â vaut 60° ou 120°, sinon au centième), puis a ; `angle` : cos de l'angle (fraction),
 *   puis l'angle (dixième) ; `coordonnees` : les trois longueurs (exactes), puis l'angle (dixième) ; `resultante` :
 *   F⃗₁ • F⃗₂ (centième), puis ‖F⃗₁ + F⃗₂‖ (dixième).
 * - Aides : 1) la formule ; 2) posée pour l'instance (côtés à mettre au carré, côté opposé à l'angle) — jamais la valeur.
 * - Vérification : exact à 10⁻⁹ près ; arrondi à une demi-unité du rang demandé ; messages ciblés (signe, racine,
 *   radians, côté opposé).
 * - Situations : côtés entiers de 3 à 12 cm (triangle non dégénéré, jamais rectangle) ; angles de 25° à 155° hors de
 *   [85° ; 95°] (60° ⁄ 120° une fois sur trois : valeurs exactes) ; points de l'espace à coordonnées de −4 à 4 ; forces
 *   de 20 à 90 N, angle entre elles de 20° à 160°.
 */
import type { Vec } from "../communProduitScalaire";
import { cosDeg, entier, moins, norme2, parmi, selonPoids, vec } from "../communProduitScalaire";
import { figureAngle } from "../communProduitScalaire/figures";

export type FamilleAK = "cote" | "angle" | "coordonnees" | "resultante";

export const CATALOGUE_VARIANTES: { id: FamilleAK; label: string }[] = [
  { id: "cote", label: "Deux côtés et l'angle : le troisième côté" },
  { id: "angle", label: "Trois côtés : un angle" },
  { id: "coordonnees", label: "Triangle donné par ses sommets" },
  { id: "resultante", label: "Résultante de deux forces" },
];

export interface ExerciceAK {
  famille: FamilleAK;
  /** Côtés a = |BC|, b = |CA|, c = |AB| (carrés exacts pour `coordonnees`). */
  a: number;
  b: number;
  c: number;
  /** Sommet de l'angle utilisé (le côté opposé est celui qu'on calcule, ou l'angle qu'on cherche). */
  sommet: "A" | "B" | "C";
  /** Angle au sommet (degrés) : donné (`cote`) ou cherché. */
  angle: number;
  /** Valeurs exactes de `cote` quand l'angle vaut 60° ou 120°. */
  exact: boolean;
  points: Record<"A" | "B" | "C", Vec> | null;
  /** Résultante : intensités (N) et angle entre les forces. */
  f1: number;
  f2: number;
  svg: string | null;
}

export const SOMMETS = ["A", "B", "C"] as const;
/** Côtés adjacents au sommet et côté opposé : [adjacent 1, adjacent 2, opposé] (noms des longueurs). */
export function cotesDe(s: "A" | "B" | "C"): ["a" | "b" | "c", "a" | "b" | "c", "a" | "b" | "c"] {
  if (s === "A") return ["b", "c", "a"];
  if (s === "B") return ["a", "c", "b"];
  return ["a", "b", "c"];
}
export const segmentDe = (l: "a" | "b" | "c") => (l === "a" ? "BC" : l === "b" ? "CA" : "AB");

function angleQuelconque(): number {
  for (;;) {
    const t = entier(25, 155);
    if (Math.abs(t - 90) > 5 && t !== 60 && t !== 120) return t;
  }
}

const vide = { points: null, f1: 0, f2: 0, svg: null };

function construireCote(): ExerciceAK {
  const exact = Math.random() < 1 / 3;
  const sommet = parmi(SOMMETS);
  for (;;) {
    const x = entier(3, 12);
    const y = entier(3, 12);
    const angle = exact ? parmi([60, 120]) : angleQuelconque();
    const z2 = x * x + y * y - 2 * x * y * cosDeg(angle);
    const [k1, k2, k3] = cotesDe(sommet);
    const cotes = { a: 0, b: 0, c: 0 };
    cotes[k1] = x;
    cotes[k2] = y;
    cotes[k3] = Math.sqrt(z2);
    // a exact entier : la racine n'apparaît plus, on retire (sauf rarement).
    if (exact && Number.isInteger(Math.round(Math.sqrt(z2) * 1e9) / 1e9)) continue;
    return { famille: "cote", ...cotes, sommet, angle, exact, ...vide };
  }
}

function construireAngle(): ExerciceAK {
  const sommet = parmi(SOMMETS);
  for (;;) {
    const a = entier(3, 12);
    const b = entier(3, 12);
    const c = entier(3, 12);
    if (a + b <= c || a + c <= b || b + c <= a) continue;
    const [x, y, z] = [a * a, b * b, c * c].sort((p, q) => p - q);
    if (x + y === z) continue;
    const C = { a, b, c };
    const [k1, k2, k3] = cotesDe(sommet);
    const cosv = (C[k1] ** 2 + C[k2] ** 2 - C[k3] ** 2) / (2 * C[k1] * C[k2]);
    const angle = (Math.acos(cosv) * 180) / Math.PI;
    if (Math.abs(angle - 90) < 3 || Math.abs(((angle * 10) % 1) - 0.5) < 0.02) continue;
    return { famille: "angle", a, b, c, sommet, angle, exact: false, ...vide };
  }
}

function construireCoordonnees(): ExerciceAK {
  const sommet = parmi(SOMMETS);
  for (;;) {
    const P = { A: vec(entier(-4, 4), entier(-4, 4), entier(-4, 4)), B: vec(entier(-4, 4), entier(-4, 4), entier(-4, 4)), C: vec(entier(-4, 4), entier(-4, 4), entier(-4, 4)) };
    const a2 = norme2(moins(P.C, P.B));
    const b2 = norme2(moins(P.A, P.C));
    const c2 = norme2(moins(P.B, P.A));
    if (!a2 || !b2 || !c2) continue;
    const a = Math.sqrt(a2);
    const b = Math.sqrt(b2);
    const c = Math.sqrt(c2);
    if (a + b <= c + 1e-6 || a + c <= b + 1e-6 || b + c <= a + 1e-6) continue;
    const C = { a, b, c };
    const [k1, k2, k3] = cotesDe(sommet);
    const angle = (Math.acos((C[k1] ** 2 + C[k2] ** 2 - C[k3] ** 2) / (2 * C[k1] * C[k2])) * 180) / Math.PI;
    if (Math.abs(angle - 90) < 3 || Math.abs(((angle * 10) % 1) - 0.5) < 0.02) continue;
    return { famille: "coordonnees", a, b, c, sommet, angle, exact: false, points: P, f1: 0, f2: 0, svg: null };
  }
}

function construireResultante(): ExerciceAK {
  for (;;) {
    const f1 = 5 * entier(4, 18);
    const f2 = 5 * entier(4, 18);
    const angle = entier(20, 160);
    if (Math.abs(angle - 90) < 5) continue;
    const r = Math.sqrt(f1 * f1 + f2 * f2 + 2 * f1 * f2 * cosDeg(angle));
    if (Math.abs(((r * 10) % 1) - 0.5) < 0.02) continue;
    const svg = figureAngle({ theta: angle, nomU: "F₁", nomV: "F₂", longU: f1, longV: f2, etiquetteAngle: `${angle}°`, directionU: 0 });
    return { famille: "resultante", a: r, b: 0, c: 0, sommet: "A", angle, exact: false, points: null, f1, f2, svg };
  }
}

export function construireAvecVarianteId(id: string): ExerciceAK {
  const f = (CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "cote") as FamilleAK;
  return f === "cote" ? construireCote() : f === "angle" ? construireAngle() : f === "coordonnees" ? construireCoordonnees() : construireResultante();
}

/** Tirage libre : côté 30 %, angle 25 %, coordonnées 25 %, résultante 20 %. */
export function genererExerciceAK(): ExerciceAK {
  return construireAvecVarianteId(selonPoids<FamilleAK>(["cote", "angle", "coordonnees", "resultante"], [30, 25, 25, 20]));
}
