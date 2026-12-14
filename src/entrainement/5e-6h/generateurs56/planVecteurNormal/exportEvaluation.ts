import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceVN } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceVN } from "./index";
import { DEFINITION_VN } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen156` « Plan et vecteur normal ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilPlanVecteurNormal = (e: ExerciceVN): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPlanVecteurNormal = adaptateurEcrans56<ExerciceVN, string>({
  def: DEFINITION_VN,
  titreDocument: "Plan et vecteur normal — Évaluation",
  nomFichierBase: "plan-vecteur-normal",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceVN,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "cart" ? 2 : 1, critere: DEFINITION_VN.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Vecteur directeur du plan pris pour un vecteur normal")], cout: "−2" },
    { description: [tx("Signe du second membre (x − x_A mal développé)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Tout multiple non nul du vecteur normal ; toute équation proportionnelle.")]],
  criteres: (e) => ({ methode: e.famille === "pointNormal" ? 0 : 1, piege: e.famille === "pointNormal" ? 1 : 0, nombres: 0 }),
  profil: profilPlanVecteurNormal,
});
