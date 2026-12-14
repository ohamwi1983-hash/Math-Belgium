/**
 * `56gen169` — « Équation d'un plan par un déterminant » (5e (6h), « Géométrie analytique de l'espace » ; manuel :
 * synthèse 11 et sa remarque (trois points), synthèse 12 (forme ax + by + cz = d), exercice 10 série 2 a). NOUVEAU
 * (chantier GÉNÉRATEURS B, 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) (trois points) deux vecteurs directeurs AB⃗ et AC⃗ ; 2) P(x ; y ; z) ∈ π ⇔ AP⃗ combinaison de u⃗ et
 *   v⃗ ⇔ |x − x_A  u₁  v₁ ; y − y_A  u₂  v₂ ; z − z_A  u₃  v₃| = 0 (une colonne combinaison des deux autres) ;
 *   3) développement selon la PREMIÈRE colonne : a(x − x_A) + b(y − y_A) + c(z − z_A) = 0 avec a, b, c les cofacteurs
 *   (a = u₂v₃ − u₃v₂, b = −(u₁v₃ − u₃v₁), c = u₁v₂ − u₂v₁) ; 4) forme canonique ax + by + cz = d, d = ax_A + by_A + cz_A.
 * - Pièges : 1) B − A pris à l'envers (sans gravité pour le plan, mais composantes fausses) ; 2) signe « − » du
 *   cofacteur de y − y_A oublié ; 3) d calculé avec le mauvais signe ou avec un autre point ; une équation de plan
 *   n'est pas unique (toute équation proportionnelle est acceptée).
 * - Écrans : `troisPoints` 4 (AB⃗, AC⃗, a b c, équation) ; `vecteurs` 2 (a b c, équation).
 * - Aides : 1) la règle ; 2) posée pour l'instance (déterminant écrit, mineurs à calculer ; point à remplacer).
 * - Vérification : composantes exactes ; a, b, c exacts (développement imposé) ; équation tapée, juste à un facteur non
 *   nul près (« 2x − 4y + 6z = 8 » vaut « x − 2y + 3z = 4 »), aperçu KaTeX.
 */
import { ent, selonPoids } from "../communSystemes";

export type FamillePL = "troisPoints" | "vecteurs";
export const CATALOGUE_VARIANTES: { id: FamillePL; label: string }[] = [
  { id: "troisPoints", label: "Plan passant par trois points" },
  { id: "vecteurs", label: "Plan donné par un point et deux vecteurs directeurs" },
];

export interface ExercicePL {
  famille: FamillePL;
  A: number[];
  u: number[];
  v: number[];
}

export const normale = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], -(u[0] * v[2] - u[2] * v[0]), u[0] * v[1] - u[1] * v[0]].map((x) => x + 0);

function construire(f: FamillePL): ExercicePL {
  for (;;) {
    const A = [ent(-5, 5), ent(-5, 5), ent(-5, 5)];
    const u = [ent(-4, 4), ent(-4, 4), ent(-4, 4)];
    const v = [ent(-4, 4), ent(-4, 4), ent(-4, 4)];
    const n = normale(u, v);
    if (n.filter((x) => x === 0).length > 1 || n.some((x) => Math.abs(x) > 25)) continue;
    if ([u, v].some((w) => w.filter((x) => x === 0).length > 1)) continue;
    // Le « − » du cofacteur de y − y_A doit compter : u₁v₃ − u₃v₁ ≠ 0.
    if (n[1] === 0) continue;
    if (f === "troisPoints" && [...A.map((x, i) => x + u[i]), ...A.map((x, i) => x + v[i])].some((x) => Math.abs(x) > 8)) continue;
    if (A.every((x) => x === 0)) continue;
    return { famille: f, A, u, v };
  }
}

export const construireAvecVarianteId = (id: string): ExercicePL => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "troisPoints") as FamillePL);
export const genererExercicePL = (): ExercicePL => construire(selonPoids<FamillePL>(["troisPoints", "vecteurs"], [55, 45]));
