/**
 * Renvois au cours des copies 6e (4h) du chapitre « Variables aléatoires et lois de probabilités » (64gen83–99). Les
 * générateurs 6e (6h) copiés citaient « (cours, point n) » du chapitre 6h (`ui6e/corrigeVariablesAleatoires.ts::COURS_*`,
 * textes « (cours, point 6) ») ; le chapitre 4h n'a pas la même numérotation : on renvoie à la NOTION du cours, jamais à un
 * numéro (même principe que `coursPointsCombinatoire64.ts`). Points du plan du COURS : `variable-discrete`,
 * `esperance-variance`, `loi-uniforme-discrete`, `loi-binomiale`, `variable-continue`, `discrete-ou-continue`,
 * `loi-uniforme-continue`, `loi-normale`, `calculer-loi-normale`, `suit-loi-normale`, `approximation-normale`, `loi-poisson`.
 *
 * Constantes SANS parenthèses : `corrigeCombinatoire.ts::utiliseCours(sq, fragments, renvoi)` les ajoute ; dans un texte, on
 * écrit `(${B_RENVOI_…})`. Chaque chantier a SON bloc et SON préfixe (`A_`, `B_`) : aucune collision à la fusion.
 */

// --- 64gen90–99 (chantier GÉNÉRATEURS B, 15/12/2026) ---
/** `esperance-variance` : espérance, variance V = E(X²) − [E(X)]², écart-type. */
export const B_RENVOI_ESPERANCE_64 = "cours : espérance, variance et écart-type";
/** `loi-binomiale` : schéma de Bernoulli, B(n,p), P(X = k) = Cₙᵏ pᵏ(1 − p)ⁿ⁻ᵏ. */
export const B_RENVOI_BINOMIALE_64 = "cours : la loi binomiale";
/** `loi-uniforme-continue` : loi uniforme sur [a ; b], E = (a + b)/2, V = (b − a)²/12. */
export const B_RENVOI_UNIFORME_CONTINUE_64 = "cours : la loi uniforme continue";
/** `loi-normale` : courbe de Gauss, symétrie, aire 1, 68,3 ⁄ 95,4 ⁄ 99,7 %. */
export const B_RENVOI_LOI_NORMALE_64 = "cours : la loi normale et sa courbe";
/** `calculer-loi-normale` : table de N(0,1), P(X > a) = 1 − P(X ≤ a), symétrie, T = (X − μ)/σ. */
export const B_RENVOI_CALCULER_NORMALE_64 = "cours : calculer une probabilité avec la loi normale";
/** `approximation-normale` : n > 30, 0,3 < p < 0,7, μ = np, σ = √(np(1 − p)). */
export const B_RENVOI_APPROXIMATION_64 = "cours : approcher une loi binomiale par une loi normale";
/** `loi-poisson` (complément) : P(X = k) = λᵏe^(−λ)/k!, E = V = λ, changement d'intervalle, approximation de B(n,p). */
export const B_RENVOI_POISSON_64 = "cours : la loi de Poisson (complément)";
// --- fin 64gen90–99 ---
