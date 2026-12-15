/**
 * Renvois au cours des copies 6e (4h) du chapitre « Analyse combinatoire » (64gen70–82). Les générateurs 6e (6h) copiés
 * citaient « (cours, point n) » du chapitre 6h (`ui6e/corrigeCombinatoire.ts::COURS_*`, constantes `COURS` des textes) ;
 * le chapitre 4h n'a pas la même numérotation : on renvoie à la NOTION du cours, jamais à un numéro (même principe que
 * `coursPoints64.ts`). Notions du plan du COURS : `groupements`, `arrangements`, `permutations`,
 * `permutations-repetitions`, `combinaisons`, `reconnaitre-groupement`, `probabilites`, `triangle-pascal`.
 *
 * Les constantes `RENVOI_…` sont SANS parenthèses : `corrigeCombinatoire.ts::utiliseCours(sq, fragments, renvoi)` les
 * ajoute (« (cours : arrangements). ») ; dans un texte, on écrit `(${RENVOI_…})`.
 */

// --- 64gen70–75 (chantier GÉNÉRATEURS A, 14/12/2026) ---
/** `groupements` : dénombrer, procédé des cases (principe multiplicatif), principe additif, contraire. */
export const RENVOI_GROUPEMENTS_64 = "cours : dénombrer avec le procédé des cases";
/** `arrangements` : arrangement simple Aₙᵖ, arrangement avec répétition Bₙᵖ = nᵖ. */
export const RENVOI_ARRANGEMENTS_64 = "cours : arrangements";
/** `permutations` : permutation simple Pₙ = n!, factorielle, Aₙᵖ = n!/(n − p)!. */
export const RENVOI_PERMUTATIONS_64 = "cours : permutations simples et factorielle";
/** `permutations-repetitions` : Qₙ^{n₁,…,nₚ} = n!/(n₁!…nₚ!), anagrammes (− 1). */
export const RENVOI_PERMUTATIONS_REP_64 = "cours : permutations avec répétition";
/** `combinaisons` : Cₙᵖ = Aₙᵖ/Pₚ = n!/(p!(n − p)!). */
export const RENVOI_COMBINAISONS_64 = "cours : combinaisons";
/** `reconnaitre-groupement` : schéma de décision (l'ordre compte-t-il ? répétition ? tous les éléments ?). */
export const RENVOI_RECONNAITRE_64 = "cours : reconnaître le groupement";
// --- fin 64gen70–75 ---
// --- 64gen76–82 (chantier GÉNÉRATEURS B, 14/12/2026) ---
export const RENVOI_PERMUTATIONS_REPETITIONS_64 = "cours : permutations avec répétitions"; // permutations-repetitions
export const RENVOI_PROBABILITES_64 = "cours : retour aux probabilités"; // probabilites
export const RENVOI_PASCAL_64 = "cours : triangle de Pascal"; // triangle-pascal
// --- fin 64gen76–82 ---
