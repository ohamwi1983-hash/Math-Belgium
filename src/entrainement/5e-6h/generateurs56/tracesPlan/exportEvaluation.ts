import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceTP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTP } from "./index";
import { DEFINITION_TP } from "./definition";
import { consignePapier, donnees, figurePapier, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen158` « Traces d'un plan ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilTracesPlan = (e: ExerciceTP): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationTracesPlan = adaptateurEcrans56<ExerciceTP, string>({
  def: DEFINITION_TP,
  titreDocument: "Traces d'un plan — Évaluation",
  nomFichierBase: "traces-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  figurePapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "trace" || p === "cart" ? 2 : 1, critere: DEFINITION_TP.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Second membre multiplié au lieu d'être divisé, ou signe oublié")], cout: "−1" },
    { description: [tx("Point d'intersection donné pour un axe parallèle au plan")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute équation équivalente (de la trace : deux plans qui la contiennent).")]],
  criteres: (e) => ({ methode: e.famille === "axes" ? 0 : 1, piege: 1, nombres: 0 }),
  profil: profilTracesPlan,
});
