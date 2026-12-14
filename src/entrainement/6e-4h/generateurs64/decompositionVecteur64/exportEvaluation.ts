import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceDC3 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC3 } from "./index";
import { DEFINITION_DC3 } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen35` « Décomposer un vecteur dans un parallélépipède » (copie de l'adaptateur de `56gen140`). */
export const profilDecompositionCube64 = (e: ExerciceDC3): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDecompositionCube64 = adaptateurEcrans56<ExerciceDC3, string>({
  def: DEFINITION_DC3,
  titreDocument: "Décomposer un vecteur dans un parallélépipède — Évaluation",
  nomFichierBase: "decomposition-parallelepipede",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC3,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "depuisA" ? 4 : p === "ij" ? 2 : 1, critere: DEFINITION_DC3.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Coefficient ½ oublié (milieu, centre de face)")], cout: "−1" },
    { description: [tx("Sens de la soustraction inversé (AI − AJ)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Coefficients décimaux ou fractionnaires équivalents (0,5 ou 1/2).")]],
  criteres: (e) => ({ methode: e.famille === "deuxPoints" ? 2 : 1, piege: 0, nombres: 0 }),
  profil: profilDecompositionCube64,
});
