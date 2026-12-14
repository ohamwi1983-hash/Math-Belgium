/**
 * `56gen151` — « Équilibre de forces dans l'espace » (5e (6h), « Géométrie vectorielle du plan et de l'espace » ;
 * manuel : exercice 29 a–b, synthèse 3). Chantier GÉNÉRATEURS B du 13/12/2026. RECOPIE EN 3D de gen90 (4e « Équilibre de
 * forces en composantes », `4e/generateurs/equilibreForces`) : forces à trois composantes, lustre suspendu par TROIS
 * câbles (ou objet tenu par trois cordes), un repère orthonormé de l'espace (z vers le haut).
 *
 * DÉCOMPOSITION
 * - Raisonnement : à l'équilibre, la somme des forces est nulle : F⃗₁ + F⃗₂ + F⃗₃ = 0⃗, donc F⃗₃ = −(F⃗₁ + F⃗₂),
 *   composante par composante ; puis l'intensité ‖F⃗₃‖ = √(x² + y² + z²).
 * - Pièges : oublier le signe « − » (F⃗₃ = F⃗₁ + F⃗₂) ; oublier la troisième composante (le poids est sur z) ; additionner
 *   les intensités ; oublier la racine.
 * - Écrans : DEUX — composantes de F⃗₃ (trois champs), puis son intensité (arrondie au dixième de newton).
 * - Aides : 1) la condition d'équilibre ; 2) posée pour l'instance (somme F⃗₁ + F⃗₂ à calculer, composante z) — jamais
 *   les valeurs.
 * - Vérification : composantes exactes champ par champ ; intensité à 0,05 N près ; messages ciblés (opposé, somme des
 *   intensités, racine oubliée).
 * - Situations : `lustre` : poids (0 ; 0 ; −P), P de 60 à 240 N, deux câbles connus qui tirent vers le haut ; `cordes` :
 *   deux forces quelconques (multiples de 10 N) ; la troisième a toujours trois composantes non nulles, au plus 200 N.
 */
import type { Vec } from "../communProduitScalaire";
import { entier, entierNonNul, plus, selonPoids, vec } from "../communProduitScalaire";

export type FamilleEF = "lustre" | "cordes";

export const CATALOGUE_VARIANTES: { id: FamilleEF; label: string }[] = [
  { id: "lustre", label: "Lustre suspendu à trois câbles" },
  { id: "cordes", label: "Trois forces quelconques" },
];

export interface ExerciceEF {
  famille: FamilleEF;
  F1: Vec;
  F2: Vec;
  F3: Vec;
}

function construire(famille: FamilleEF): ExerciceEF {
  for (;;) {
    let F1: Vec;
    let F2: Vec;
    if (famille === "lustre") {
      F1 = vec(0, 0, -10 * entier(6, 24));
      F2 = vec(10 * entierNonNul(-8, 8), 10 * entierNonNul(-8, 8), 10 * entier(2, 10));
    } else {
      F1 = vec(10 * entierNonNul(-9, 9), 10 * entier(-9, 9), 10 * entierNonNul(-9, 9));
      F2 = vec(10 * entier(-9, 9), 10 * entierNonNul(-9, 9), 10 * entierNonNul(-9, 9));
    }
    const s = plus(F1, F2);
    const F3 = vec(-s.x, -s.y, -s.z);
    if ([F3.x, F3.y, F3.z].some((c) => c === 0 || Math.abs(c) > 200)) continue;
    if (famille === "lustre" && F3.z <= 0) continue;
    const n = Math.hypot(F3.x, F3.y, F3.z);
    if (Math.abs(((n * 10) % 1) - 0.5) < 0.02) continue;
    return { famille, F1, F2, F3 };
  }
}

export function construireAvecVarianteId(id: string): ExerciceEF {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "lustre") as FamilleEF);
}

export function genererExerciceEF(): ExerciceEF {
  return construire(selonPoids<FamilleEF>(["lustre", "cordes"], [60, 40]));
}
