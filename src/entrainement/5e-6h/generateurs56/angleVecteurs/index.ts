/**
 * `56gen147` — « Angle entre deux vecteurs » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ; manuel :
 * exploration 8 c, synthèse 7 (10.16, 10.17), exercice 18 a). Chantier GÉNÉRATEURS B du 13/12/2026. NOUVEAU.
 *
 * DÉCOMPOSITION
 * - Raisonnement : cos θ = u⃗ • v⃗ ⁄ (‖u⃗‖·‖v⃗‖) ; (1) le produit scalaire par les composantes ; (2) les deux normes ;
 *   (3) θ = arccos(…), en degrés, entre 0° et 180°. Pour un angle de triangle BAC : les vecteurs AB⃗ et AC⃗ (qui partent
 *   du sommet de l'angle).
 * - Pièges : arccos du produit scalaire sans diviser ; calculatrice en radians ; angle supplémentaire (signe du
 *   produit) ; vecteurs BA⃗ et AC⃗ pour l'angle en A (l'un des deux à l'envers) ; troisième composante oubliée.
 * - Écrans : TROIS — produit scalaire (exact), normes (deux champs, valeurs exactes), angle (degrés, arrondi au dixième).
 * - Aides : 1) la formule ; 2) posée pour l'instance (produits, sommes de carrés, quotient à calculer) — jamais l'angle.
 * - Vérification : exact à 10⁻⁹ près ; angle à 0,05° près (« 37,9 », « 37,9° », « 37,87 ») ; radians, supplémentaire et
 *   arccos sans division reçoivent un message ciblé.
 * - Situations : `plan` (composantes de −6 à 6), `espace` (−5 à 5), `triangle` (sommets A, B, C de l'espace à
 *   coordonnées de −5 à 5, angle en A, B ou C) ; produit jamais nul (l'angle droit est le sujet de 56gen148) ; angle
 *   aigu ou obtus à parts presque égales (tiré avant les nombres).
 */
import type { Vec } from "../communProduitScalaire";
import { entier, moins, norme, parmi, scal, selonPoids, vec } from "../communProduitScalaire";

export type FamilleAV = "plan" | "espace" | "triangle";

export const CATALOGUE_VARIANTES: { id: FamilleAV; label: string }[] = [
  { id: "plan", label: "Deux vecteurs du plan" },
  { id: "espace", label: "Deux vecteurs de l'espace" },
  { id: "triangle", label: "Angle d'un triangle de l'espace" },
];

export interface ExerciceAV {
  famille: FamilleAV;
  dim: 2 | 3;
  u: Vec;
  v: Vec;
  /** Triangle : sommets et sommet de l'angle (« A », « B » ou « C »). */
  points: Record<"A" | "B" | "C", Vec> | null;
  sommet: "A" | "B" | "C";
  /** Noms des deux vecteurs (« u », « v » ou « AB », « AC »). */
  noms: [string, string];
  theta: number;
}

function construire(famille: FamilleAV): ExerciceAV {
  const obtus = Math.random() < 0.5;
  for (;;) {
    let u: Vec;
    let v: Vec;
    let points: ExerciceAV["points"] = null;
    let sommet: "A" | "B" | "C" = "A";
    let noms: [string, string] = ["u", "v"];
    const dim = famille === "plan" ? 2 : 3;
    if (famille === "triangle") {
      const P = { A: vec(entier(-5, 5), entier(-5, 5), entier(-5, 5)), B: vec(entier(-5, 5), entier(-5, 5), entier(-5, 5)), C: vec(entier(-5, 5), entier(-5, 5), entier(-5, 5)) };
      sommet = parmi(["A", "B", "C"] as const);
      const [x, y] = (["A", "B", "C"] as const).filter((n) => n !== sommet);
      u = moins(P[x], P[sommet]);
      v = moins(P[y], P[sommet]);
      if ([u, v].some((w) => Math.max(Math.abs(w.x), Math.abs(w.y), Math.abs(w.z)) > 7 || norme(w) === 0)) continue;
      points = P;
      noms = [`${sommet}${x}`, `${sommet}${y}`];
    } else {
      const m = dim === 2 ? 6 : 5;
      u = vec(entier(-m, m), entier(-m, m), dim === 3 ? entier(-m, m) : 0);
      v = vec(entier(-m, m), entier(-m, m), dim === 3 ? entier(-m, m) : 0);
      if ([u, v].some((w) => [w.x, w.y, w.z].filter((c) => c !== 0).length < 2)) continue;
    }
    const p = scal(u, v);
    if (p === 0 || p < 0 !== obtus) continue;
    const c = p / (norme(u) * norme(v));
    if (Math.abs(c) > 1 - 1e-9) continue;
    const theta = (Math.acos(c) * 180) / Math.PI;
    // Jamais à moins de 0,02° d'un arrondi ambigu (…,x5).
    if (Math.abs(((theta * 10) % 1) - 0.5) < 0.02) continue;
    return { famille, dim, u, v, points, sommet, noms, theta };
  }
}

export function construireAvecVarianteId(id: string): ExerciceAV {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "espace") as FamilleAV);
}

/** Tirage libre : plan 30 %, espace 35 %, triangle 35 %. */
export function genererExerciceAV(): ExerciceAV {
  return construire(selonPoids<FamilleAV>(["plan", "espace", "triangle"], [30, 35, 35]));
}
