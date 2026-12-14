/**
 * `56gen174` — « Discuter un système avec un paramètre » (5e (6h), « Géométrie analytique de l'espace » ; manuel :
 * synthèse 26 (deux exemples : par Gauss et par les déterminants), exercice 21 a–c). NOUVEAU (chantier GÉNÉRATEURS B,
 * 14/12/2026). Cas « raisonnables » (brief) : |A| du premier degré en m (deux équations) ou du second degré à deux racines
 * entières distinctes (trois équations).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) |A| en fonction de m ; 2) valeurs de m qui l'annulent ; 3) si |A| ≠ 0 : solution unique (règle de
 *   Cramer) ; 4) pour chaque valeur qui annule |A|, remplacer m dans le système et le résoudre (Gauss) : impossible,
 *   simplement ou doublement indéterminé.
 * - Pièges : 1) signe d'un produit en m, terme en m² oublié ; 2) une seule racine donnée ; 4) « |A| = 0 ⇒ aucune
 *   solution » sans étudier le système (il peut avoir une infinité de solutions).
 * - Écrans : `deux` 3 (|A| en m, valeur(s) de m, nature pour cette valeur) ; `trois` 4 (|A|, valeurs, nature pour la
 *   plus petite, nature pour l'autre).
 * - Aides : 1) la règle ; 2) le déterminant écrit pour l'instance ⁄ l'équation |A| = 0 ⁄ le système pour m remplacé.
 * - Vérification : |A| tapé, comparé EXACTEMENT comme polynôme en m (toute écriture développée ou factorisée, aperçu
 *   KaTeX) ; valeurs en liste (« Aucune valeur ⁄ Au moins une valeur ») ; nature : choix.
 */
import type { Mat } from "../communSystemes";
import { det, ent, entNonNul, parmi, resoudre, selonPoids } from "../communSystemes";

export type FamilleDS = "deux" | "trois";
export const CATALOGUE_VARIANTES: { id: FamilleDS; label: string }[] = [
  { id: "deux", label: "Deux équations, un paramètre m" },
  { id: "trois", label: "Trois équations, un paramètre m" },
];

/** Matrice dont chaque terme est α + β·m : [α, β]. */
export type MatM = [number, number][][];
export interface ExerciceDS {
  famille: FamilleDS;
  A: MatM;
  b: [number, number][];
  /** Racines de |A| (entiers, croissantes). */
  racines: number[];
}

export const evalM = (A: MatM, m: number): Mat => A.map((l) => l.map(([a, b]) => a + b * m));
export const evalV = (b: [number, number][], m: number) => b.map(([a, c]) => a + c * m);
/** |A|(m) = c0 + c1 m + c2 m² (+ c3 m³) par interpolation exacte (degré ≤ 3). */
export function polyDet(A: MatM): number[] {
  const v = [0, 1, -1, 2].map((m) => det(evalM(A, m)));
  // Interpolation de Lagrange sur 0, 1, −1, 2 (coefficients entiers ici).
  const c0 = v[0];
  const c2 = (v[1] + v[2]) / 2 - c0;
  const s = (v[1] - v[2]) / 2; // c1 + c3
  const c3 = (v[3] - c0 - 2 * s - 4 * c2) / 6;
  const c1 = s - c3;
  return [c0, c1, c2, c3].map((x) => Math.round(x) + 0);
}
export const natureEn = (e: ExerciceDS, m: number) => resoudre(evalM(e.A, m), evalV(e.b, m)).nature;

function deux(): ExerciceDS {
  for (;;) {
    const m0 = ent(-5, 5);
    const s = entNonNul(-4, 4);
    const tt = entNonNul(-4, 4);
    const k = parmi([-3, -2, -1, 2, 3]);
    const p = parmi([-2, -1, 1, 2]);
    const q = k * s - p * m0;
    const r = k * tt;
    const b2 = ent(-6, 6);
    const impossible = Math.random() < 0.5;
    const b1 = k * b2 + (impossible ? entNonNul(-4, 4) : 0);
    const A: MatM = [
      [
        [q, p],
        [r, 0],
      ],
      [
        [s, 0],
        [tt, 0],
      ],
    ];
    // Le paramètre peut aussi être dans le second membre (exercice 21 b) — une fois sur trois, sans changer m0.
    const b: [number, number][] = [
      [b1, 0],
      [b2, 0],
    ];
    if (Math.random() < 0.33) {
      const c = entNonNul(-2, 2);
      b[0] = [b1 - c * m0, c];
    }
    if (Math.abs(q) > 12 || Math.abs(r) > 12) continue;
    const P = polyDet(A);
    if (P[1] === 0) continue;
    return { famille: "deux", A, b, racines: [m0] };
  }
}

function trois(): ExerciceDS {
  for (;;) {
    const B: Mat = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => ent(-3, 3)));
    const A: MatM = B.map((l) => l.map((x) => [x, 0] as [number, number]));
    const positions = parmi([
      [
        [0, 0],
        [1, 1],
      ],
      [
        [0, 0],
        [2, 2],
      ],
      [
        [1, 1],
        [2, 2],
      ],
      [
        [0, 2],
        [2, 0],
      ],
      [
        [0, 0],
        [1, 2],
      ],
    ]);
    for (const [i, j] of positions) A[i][j] = [A[i][j][0], parmi([-1, 1, 2])];
    const P = polyDet(A);
    if (P[3] !== 0 || P[2] === 0) continue;
    const D = P[1] * P[1] - 4 * P[2] * P[0];
    if (D <= 0) continue;
    const r = Math.sqrt(D);
    if (!Number.isInteger(r)) continue;
    const racines = [(-P[1] - r) / (2 * P[2]), (-P[1] + r) / (2 * P[2])].sort((a, b) => a - b);
    if (!racines.every((x) => Number.isInteger(x) && Math.abs(x) <= 6)) continue;
    const b: [number, number][] = [
      [ent(-5, 5), 0],
      [ent(-5, 5), 0],
      [ent(-5, 5), 0],
    ];
    if (Math.random() < 0.3) b[ent(0, 2)][1] = entNonNul(-1, 1);
    const e: ExerciceDS = { famille: "trois", A, b, racines: racines.map((x) => x + 0) };
    const natures = e.racines.map((m) => natureEn(e, m));
    if (natures.some((n) => n === "unique")) continue;
    // Les deux issues pas toujours « impossible » : au moins une fois sur deux un cas indéterminé.
    if (natures.every((n) => n === "vide") && Math.random() < 0.85) continue;
    if (A.flat().some(([a, c]) => Math.abs(a) > 6 || Math.abs(c) > 2)) continue;
    return e;
  }
}

export const construireAvecVarianteId = (id: string): ExerciceDS => ((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "deux") === "deux" ? deux() : trois());
export const genererExerciceDS = (): ExerciceDS => (selonPoids(["deux", "trois"], [45, 55]) === "deux" ? deux() : trois());
