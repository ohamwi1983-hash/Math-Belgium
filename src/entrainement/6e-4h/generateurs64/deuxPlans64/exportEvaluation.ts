import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceDPl } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPl } from "./index";
import { DEFINITION_DPL_64 as DEFINITION_DPL } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen49` « Deux plans : parallèles, perpendiculaires » (copie de celui de `56gen159`). Les verdicts tirés
 * n'entrent ni dans la `forme` ni dans les critères. */
export const profilDeuxPlans64 = (e: ExerciceDPl): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDeuxPlans64 = adaptateurEcrans56<ExerciceDPl, string>({
  def: DEFINITION_DPL,
  titreDocument: "Deux plans : parallèles, perpendiculaires — Évaluation",
  nomFichierBase: "deux-plans-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPl,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_DPL.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Seconds membres utilisés pour décider du parallélisme ou dans aa′ + bb′ + cc′")], cout: "−2" },
    { description: [tx("Rapport vérifié sur deux coefficients seulement")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute justification par les vecteurs normaux (colinéarité, aa′ + bb′ + cc′ = 0).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "parametrePara" ? 1 : 0, nombres: 0 }),
  profil: profilDeuxPlans64,
});
