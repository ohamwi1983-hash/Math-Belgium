import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceEPa } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEPa } from "./index";
import { DEFINITION_EPA } from "./definition";
import { consignePapier, donnees, figurePapier, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen157` « Plans et droites particuliers ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilEnsemblesParticuliers = (e: ExerciceEPa): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationEnsemblesParticuliers = adaptateurEcrans56<ExerciceEPa, string>({
  def: DEFINITION_EPA,
  titreDocument: "Plans et droites particuliers — Évaluation",
  nomFichierBase: "plans-droites-particuliers",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEPa,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  figurePapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_EPA.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("« x = k » pris pour une droite, ou deux équations prises pour un point")], cout: "−2" },
    { description: [tx("Mauvaise coordonnée fixée (x, y et z confondus)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute équation équivalente ; tout point de l'ensemble.")]],
  criteres: (e) => ({ methode: 0, piege: 1, nombres: 0, ...(e.famille === "figure" ? { lectures: ["equation"] } : e.famille === "lire" ? { lectures: ["point"] } : {}) }),
  profil: profilEnsemblesParticuliers,
});
