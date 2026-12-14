import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDO } from "./index";
import { OUTILS_DO } from "./definition";

/**
 * Adaptateur papier de `56gen179` « Détective d'erreurs : orthogonalité dans l'espace » (socle `communDetective56`) :
 * l'exercice, la figure du cube, la copie numérotée (marge rouge), la consigne globale ; les trois écrans = étapes a, b, c
 * du corrigé (sur papier, l'élève NOMME la droite ou le plan qu'il désigne à l'écran). Type d'erreur = variante (groupe à
 * verdict `groupe_erreur`) ; niveau et durée CONSTANTS (`sansCharge`) ; position de la ligne fausse tirée dans chaque
 * série, jamais dans `forme` ; aucun `calcul` ; aucun regroupement (copie propre à l'instance).
 */
export const adaptateurEvaluationDetectiveOrthogonalite = OUTILS_DO.adaptateur({
  titreDocument: "Détective d'erreurs : orthogonalité dans l'espace — Évaluation",
  nomFichierBase: "detective-erreurs-orthogonalite-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDO,
  genererVariante: construireAvecVariante,
  reponsesAcceptees: "Toute formulation équivalente de la règle ; toute droite ou tout plan qui convient (désigné par d'autres points) ; distances exactes sous toute forme équivalente",
});
