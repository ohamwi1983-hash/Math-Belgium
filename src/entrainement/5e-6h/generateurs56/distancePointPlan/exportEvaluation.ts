import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDPP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPP } from "./index";
import { DEFINITION_DPP } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen162` « Distance d'un point à un plan ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilDistancePointPlan = (e: ExerciceDPP): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDistancePointPlan = adaptateurEcrans56<ExerciceDPP, string>({
  def: DEFINITION_DPP,
  titreDocument: "Distance d'un point à un plan — Évaluation",
  nomFichierBase: "distance-point-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "lambda" || p === "distance" ? 2 : 1, critere: DEFINITION_DPP.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Valeur approchée, ou carré de la distance")], cout: "−1" },
    { description: [tx("Erreur de signe dans l'équation en λ, ou norme oubliée au dénominateur")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode juste (projection orthogonale ou formule).")]],
  criteres: (e) => ({ methode: e.famille === "formule" ? 0 : 1, piege: 0, nombres: 0 }),
  profil: profilDistancePointPlan,
});
