// Copie 6e (4h) de `5e-6h/generateurs56/ensemblesParticuliers/exportEvaluation.ts` (64gen47 ← 56gen157, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceEPa64 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEPa64 } from "./index";
import { DEFINITION_EPA64 } from "./definition";
import { consignePapier, donnees, figurePapier, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen47` « Plans et droites particuliers ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilPlansDroitesParticuliers64 = (e: ExerciceEPa64): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPlansDroitesParticuliers64 = adaptateurEcrans56<ExerciceEPa64, string>({
  def: DEFINITION_EPA64,
  titreDocument: "Plans et droites particuliers — Évaluation",
  nomFichierBase: "plans-droites-particuliers",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEPa64,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  figurePapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_EPA64.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("« x = k » pris pour une droite, ou deux équations prises pour un point")], cout: "−2" },
    { description: [tx("Mauvaise coordonnée fixée (x, y et z confondus)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute équation équivalente ; tout point de l'ensemble.")]],
  criteres: (e) => ({ methode: 0, piege: 1, nombres: 0, ...(e.famille === "figure" ? { lectures: ["equation"] } : e.famille === "lire" ? { lectures: ["point"] } : {}) }),
  profil: profilPlansDroitesParticuliers64,
});
