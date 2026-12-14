import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDPl } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPl } from "./index";
import { DEFINITION_DPL } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen159` « Deux plans : parallèles, perpendiculaires ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilDeuxPlans = (e: ExerciceDPl): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDeuxPlans = adaptateurEcrans56<ExerciceDPl, string>({
  def: DEFINITION_DPL,
  titreDocument: "Deux plans : parallèles, perpendiculaires — Évaluation",
  nomFichierBase: "deux-plans",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPl,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_DPL.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Seconds membres utilisés pour décider du parallélisme ou dans le produit scalaire")], cout: "−2" },
    { description: [tx("Rapport vérifié sur deux coefficients seulement")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute justification par les vecteurs normaux (colinéarité, produit scalaire).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "parametrePara" ? 1 : 0, nombres: 0 }),
  profil: profilDeuxPlans,
});
