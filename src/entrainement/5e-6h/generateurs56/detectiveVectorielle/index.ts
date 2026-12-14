import type { ExerciceDetective56 } from "../communDetective56";
import { entier, finInstance, parmi } from "../communDetective56";
import { LEURRES } from "./modele";

/**
 * `56gen180` — « Détective d'erreurs : géométrie vectorielle » (5e (6h), chapitre « Géométrie vectorielle du plan et de
 * l'espace », carte en fin du point 17, processus 3 TRANSFÉRER ; chantier DÉTECTIVES du 14/12/2026). Mécanique de
 * 56gen94 ⁄ 56gen117 (socle commun `communDetective56`) ; écritures et saisies de 56gen131–151 (`communVectorielle`).
 *
 * DÉCOMPOSITION
 * - Étapes de l'élève : (1) trouver la PREMIÈRE ligne fausse de la résolution (les suivantes en découlent) ; (2) nommer la
 *   règle du cours mal appliquée ; (3) refaire la ligne et reprendre la fin de la résolution.
 * - Variantes = types d'erreur, un par piège du cours (renvois « (cours, point n) ») :
 *   `ordreAB` (point 5 : composantes « origine − extrémité ») ; `coteOubliee` (point 6 : la cote oubliée dans une
 *   distance) ; `colineariteDeux` (point 7 : colinéarité conclue sur deux composantes) ; `coplanariteTroisieme` (point 8 :
 *   r et s trouvés, troisième équation pas vérifiée) ; `travailSinus` (point 9 : W = F·d·sin θ) ; `angleSupplementaire`
 *   (point 14 : angle en B calculé avec AB et BC, d'où 180° − B) ; `orthoParColinearite` (point 15 : orthogonalité testée
 *   comme une colinéarité) ; `alKashiSigne` (point 16 : « + 2bc cos A »).
 * - Pièges des données : aucun (le type d'erreur EST la réponse de l'écran 2) ; coordonnées entières, angles en degrés.
 * - Écrans : ligne fausse (choix) ; erreur (quatre descriptions, choix) ; correction : coordonnées de D (trois champs côte à
 *   côte), distance exacte, angle au dixième de degré, m (fraction), a au dixième, W à l'unité, ou la conclusion (choix,
 *   une tentative) pour la colinéarité et la coplanarité.
 * - Aides (deux niveaux, jamais la réponse) : contrôler chaque ligne ⁄ la règle de chaque ligne ; refaire la ligne ⁄ la
 *   règle du cours ; la règle ⁄ la méthode de la correction.
 * - Vérification : champs LUS avant tout verdict (illisible → sans tentative ; valeur approchée d'une valeur exacte ou trop
 *   arrondie → sans tentative) ; valeur de la copie → message ciblé.
 * `Math.random()` seul : `?code=` rejoue le tirage (données, ordre des descriptions et des conclusions, puis `av`).
 */

export type VarianteDV = "ordreAB" | "coteOubliee" | "colineariteDeux" | "coplanariteTroisieme" | "travailSinus" | "angleSupplementaire" | "orthoParColinearite" | "alKashiSigne";

export interface ExerciceDV extends ExerciceDetective56 {
  variante: VarianteDV;
  /** Nombres tirés (sens propre à chaque variante, voir `modele.ts`). */
  d: Record<string, number>;
}

export const CATALOGUE_VARIANTES: { id: VarianteDV; label: string }[] = [
  { id: "ordreAB", label: "Composantes — « origine − extrémité »" },
  { id: "coteOubliee", label: "Distance — la cote oubliée" },
  { id: "colineariteDeux", label: "Alignement — deux composantes seulement" },
  { id: "coplanariteTroisieme", label: "Coplanarité — troisième équation non vérifiée" },
  { id: "travailSinus", label: "Travail d'une force — sinus au lieu du cosinus" },
  { id: "angleSupplementaire", label: "Angle en B — vecteurs AB et BC (180° − B)" },
  { id: "orthoParColinearite", label: "Orthogonalité — testée comme une colinéarité" },
  { id: "alKashiSigne", label: "Al Kashi — « + 2bc cos A »" },
];

const nonNul = (a: number, b: number) => {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
};
const point = (m = 5) => [entier(-m, m), entier(-m, m), entier(-m, m)];
const croix = (u: number[], v: number[]) => [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
const nul = (u: number[]) => u.every((x) => x === 0);

/** Triplets à norme entière (signes et ordre tirés ensuite). */
const JOLIS = [
  [1, 2, 2],
  [2, 3, 6],
  [1, 4, 8],
  [4, 4, 7],
  [2, 6, 9],
  [6, 6, 7],
  [2, 2, 1],
];

function donnees(v: VarianteDV): Record<string, number> {
  switch (v) {
    case "ordreAB": {
      for (;;) {
        const [A, B, C] = [point(), point(), point()];
        const ab = A.map((x, i) => B[i]! - x);
        const ac = A.map((x, i) => C[i]! - x);
        if (nul(croix(ab, ac))) continue;
        return { ax: A[0]!, ay: A[1]!, az: A[2]!, bx: B[0]!, by: B[1]!, bz: B[2]!, cx: C[0]!, cy: C[1]!, cz: C[2]! };
      }
    }
    case "coteOubliee": {
      for (;;) {
        let delta: number[];
        if (Math.random() < 0.5) {
          const j = [...parmi(JOLIS)];
          for (let i = 2; i > 0; i--) {
            const k = entier(0, i);
            [j[i], j[k]] = [j[k]!, j[i]!];
          }
          delta = j.map((x) => (Math.random() < 0.5 ? -x : x));
        } else delta = [nonNul(-6, 6), nonNul(-6, 6), nonNul(-6, 6)];
        const A = point(4);
        return { ax: A[0]!, ay: A[1]!, az: A[2]!, dx: delta[0]!, dy: delta[1]!, dz: delta[2]! };
      }
    }
    case "colineariteDeux": {
      const A = point(4);
      const u = [nonNul(-4, 4), nonNul(-4, 4), nonNul(-4, 4)];
      const k = parmi([2, 3, -2, -3]);
      const delta = nonNul(-3, 3);
      return { ax: A[0]!, ay: A[1]!, az: A[2]!, ux: u[0]!, uy: u[1]!, uz: u[2]!, k, delta };
    }
    case "coplanariteTroisieme": {
      for (;;) {
        const A = point(3);
        const u = [nonNul(-3, 3), entier(-3, 3), entier(-3, 3)];
        const w = [entier(-3, 3), nonNul(-3, 3), entier(-3, 3)];
        if (u[0]! * w[1]! - u[1]! * w[0]! === 0) continue;
        const r = nonNul(-2, 2);
        const s = nonNul(-2, 2);
        const delta = nonNul(-3, 3);
        return { ax: A[0]!, ay: A[1]!, az: A[2]!, ux: u[0]!, uy: u[1]!, uz: u[2]!, vx: w[0]!, vy: w[1]!, vz: w[2]!, r, s, delta };
      }
    }
    case "travailSinus":
      return { F: parmi([20, 25, 40, 50, 60, 80, 120, 150, 200]), dist: parmi([3, 4, 5, 6, 8, 10, 12, 15, 20, 25]), theta: parmi([20, 25, 30, 35, 40, 50, 55, 60, 65, 70, 110, 115, 120, 125, 130, 140, 145, 150, 155, 160]) };
    case "angleSupplementaire": {
      for (;;) {
        const [A, B, C] = [point(4), point(4), point(4)];
        const ba = A.map((x, i) => x - B[i]!);
        const bc = C.map((x, i) => x - B[i]!);
        if (nul(ba) || nul(bc) || nul(croix(ba, bc))) continue;
        const cos = (ba[0]! * bc[0]! + ba[1]! * bc[1]! + ba[2]! * bc[2]!) / (Math.hypot(...ba) * Math.hypot(...bc));
        const ang = (Math.acos(cos) * 180) / Math.PI;
        if (Math.abs(ang - 90) < 8 || ang < 15 || ang > 165) continue;
        // pas d'ambiguïté d'arrondi au dixième
        if (Math.abs(ang * 10 - Math.round(ang * 10)) > 0.4) continue;
        return { ax: A[0]!, ay: A[1]!, az: A[2]!, bx: B[0]!, by: B[1]!, bz: B[2]!, cx: C[0]!, cy: C[1]!, cz: C[2]! };
      }
    }
    case "orthoParColinearite": {
      const b = [nonNul(-4, 4), nonNul(-5, 5), nonNul(-4, 4)];
      return { b1: b[0]!, b2: b[1]!, b3: b[2]!, t: parmi([2, 3, -2]) };
    }
    case "alKashiSigne": {
      for (;;) {
        const b = entier(3, 12);
        const c = entier(3, 12);
        const A = parmi([35, 40, 50, 55, 65, 70, 75, 105, 110, 115, 125, 130, 140]);
        const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos((A * Math.PI) / 180));
        if (Math.abs(a * 10 - Math.round(a * 10)) > 0.4) continue;
        return { b, c, A };
      }
    }
  }
}

export function construire(variante: VarianteDV): ExerciceDV {
  const d = donnees(variante);
  return { ...finInstance(variante, LEURRES[variante]), variante, d };
}

export function construireAvecVariante(id: string): ExerciceDV {
  return construire(CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? parmi(CATALOGUE_VARIANTES).id);
}

export function genererExerciceDV(): ExerciceDV {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
