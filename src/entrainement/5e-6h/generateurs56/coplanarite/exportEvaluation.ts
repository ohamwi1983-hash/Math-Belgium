import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceCP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCP } from "./index";
import { DEFINITION_CP } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen137` « Points coplanaires, vecteurs coplanaires » (nouveau ; exercices 3 c, 11 b). Verdict hors
 * de la `forme` et des critères. */
export const profilCoplanarite = (e: ExerciceCP): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationCoplanarite = adaptateurEcrans56<ExerciceCP, string>({
  def: DEFINITION_CP,
  titreDocument: "Points coplanaires, vecteurs coplanaires — Évaluation",
  nomFichierBase: "coplanarite",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "parametre" ? (p === "rs" ? 1.5 : p === "m" ? 1 : 0.75) : 2, critere: DEFINITION_CP.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Conclusion sans contrôler la troisième composante")], cout: "−2" },
    { description: [tx("Erreur dans la résolution du système en r et s")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode de résolution du système ; justification par les trois composantes.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: profilCoplanarite,
});
