import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePL } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePL } from "./index";
import { DEFINITION_PL } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen169` « Équation d'un plan par un déterminant ». */
export const profilPlanDeterminant = (e: ExercicePL): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPlanDeterminant = adaptateurEcrans56<ExercicePL, string>({
  def: DEFINITION_PL,
  titreDocument: "Équation d'un plan par un déterminant — Évaluation",
  nomFichierBase: "equation-plan-determinant",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePL,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "abc" ? 2 : p === "equation" ? (e.famille === "troisPoints" ? 1 : 2) : 0.5, critere: DEFINITION_PL.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Signe « − » du cofacteur de la deuxième ligne oublié")], cout: "−1" },
    { description: [tx("Membre de droite d de mauvais signe")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Toute équation proportionnelle (multipliée par un réel non nul).")]],
  criteres: () => ({ methode: 0, piege: 0, nombres: 0 }),
  profil: profilPlanDeterminant,
});
