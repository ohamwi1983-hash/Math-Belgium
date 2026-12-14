// Copie 6e (4h) de `5e-6h/generateurs56/combinaisonVecteurs3D/index.ts` (64gen33 ← 56gen133, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen33` — « Combinaison de vecteurs de l'espace » (6e (4h), « Calcul vectoriel dans l'espace », composantes de AB et
 * opérations sur les composantes ; manuel 4h : synthèse 4 (3.7 exemple, 3.8), exercices 6 c (composantes de AB, AC, AG, DB
 * dans un cube) et 8 a (« u = AB, v = CD, u + v, 2u − 3v »)). Copie de 56gen133 (5e (6h)), lui-même copie 3D de 4e gen22.
 * Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * Familles : `points` GARDÉE (u = AB, v = CD, puis α·u + β·v — ex. 8 a ; couple (1 ; 1) AJOUTÉ aux coefficients tirés,
 * petit ajustement de la copie pour « u + v ») ; `parentheses` RETIRÉE (réduire a(u + v) − b(…) : aucun exercice du
 * manuel 4h).
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) composantes de chaque vecteur donné par deux points (extrémité − origine) ; (2) composantes de la
 *   combinaison, composante par composante (k·u : × k ; u + v : on additionne).
 * - Pièges : composantes « origine − extrémité », troisième composante oubliée, coefficient d'un seul vecteur appliqué,
 *   signe du dernier coefficient.
 * - Écrans : TROIS (u = AB, v = CD, combinaison).
 * - Aides : 1) la règle ; 2) posée pour l'instance (première composante) — jamais le résultat.
 * - Vérification : nombres exacts (coefficient ½ avec des composantes paires).
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, mul, parmi, pointAleatoire, sub, vecteurAleatoire } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleCV = "points";
export const CATALOGUE_VARIANTES: { id: FamilleCV; label: string }[] = [{ id: "points", label: "Vecteurs donnés par des points, puis combinaison" }];

export interface ExerciceCV {
  famille: FamilleCV;
  A: V3;
  B: V3;
  C: V3;
  D: V3;
  /** Vecteurs u = AB, v = CD (w : toujours nul, gardé pour le calcul de la combinaison copié). */
  u: V3;
  v: V3;
  w: V3;
  /** Coefficients de la combinaison (le troisième vaut 0). */
  coefs: [number, number, number];
}

function construire(famille: FamilleCV): ExerciceCV {
  // Coefficients entiers, ou en demis avec des composantes qui s'y prêtent ; (1 ; 1) et (2 ; −3) : ex. 8 a du manuel 4h.
  const paire = parmi<[number, number]>([
    [2, -3],
    [3, 1],
    [-1, 2],
    [2, 1],
    [-2, 3],
    [1, -2],
    [-0.5, 2],
    [3, -0.5],
    [1, 1],
  ]);
  const A = pointAleatoire(4);
  const C = pointAleatoire(4);
  let u = vecteurAleatoire(4, 1);
  let v = vecteurAleatoire(4, 1);
  if (!Number.isInteger(paire[0])) u = mul(vecteurAleatoire(2, 1), 2);
  if (!Number.isInteger(paire[1])) v = mul(vecteurAleatoire(2, 1), 2);
  return { famille, A, B: add(A, u), C, D: add(C, v), u, v, w: { x: 0, y: 0, z: 0 }, coefs: [paire[0], paire[1], 0] };
}

export function construireAvecVarianteId(id: string): ExerciceCV {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "points") as FamilleCV);
}
export function genererExerciceCV(): ExerciceCV {
  return construire("points");
}

export const resultat = (e: ExerciceCV): V3 => add(add(mul(e.u, e.coefs[0]), mul(e.v, e.coefs[1])), mul(e.w, e.coefs[2]));
void sub;
