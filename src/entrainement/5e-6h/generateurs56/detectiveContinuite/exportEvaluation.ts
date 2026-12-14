import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDC } from "./index";
import { OUTILS_DC } from "./definition";

/**
 * Adaptateur papier de `56gen177` « Détective d'erreurs : continuité » (socle `communDetective56`) : l'exercice que
 * l'élève devait faire, sa copie numérotée (marge rouge) et la consigne globale ; les trois écrans deviennent les étapes
 * a, b, c du corrigé. Type d'erreur = variante (groupe à verdict `groupe_erreur`) ; niveau et durée CONSTANTS (trois
 * étapes, méthode 1, piège 0, nombres 0, `sansCharge`) ; position de la ligne fausse tirée dans chaque série, jamais
 * dans `forme` ; aucun `calcul` (règle du 24/11 : détective d'erreurs) ; aucun regroupement (copie propre à l'instance).
 */
export const adaptateurEvaluationDetectiveContinuite = OUTILS_DC.adaptateur({
  titreDocument: "Détective d'erreurs : continuité — Évaluation",
  nomFichierBase: "detective-erreurs-continuite",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVariante,
  reponsesAcceptees: "Toute formulation équivalente de la règle ; valeurs écrites en fraction ou en décimal ; pour δ, toute valeur strictement positive plus petite que celle du corrigé",
});
