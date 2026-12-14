// Copie 6e (4h) de `5e-6h/generateurs56/pointRelation/exportEvaluation.ts` (64gen32 ← 56gen132, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExercicePR } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePR } from "./index";
import { DEFINITION_PR } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen32` « Point défini par une relation vectorielle » (copie de celui de 56gen132, famille « relation » seule). */
export const profilPointRelation64 = (e: ExercicePR): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPointRelation64 = adaptateurEcrans56<ExercicePR, string>({
  def: DEFINITION_PR,
  titreDocument: "Point défini par une relation vectorielle — Évaluation",
  nomFichierBase: "point-relation-vectorielle",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePR,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "point" ? 1.5 : p === "vecteur" ? 1.5 : 1, critere: DEFINITION_PR.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Composantes calculées « origine − extrémité » (vecteur opposé)")], cout: "−1" },
    { description: [tx("Coefficient oublié, ou départ du mauvais point")], cout: "−1" },
    { description: [tx("Cote z oubliée ou recopiée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Coordonnées décimales ou fractionnaires équivalentes (2,5 ou 5/2).")]],
  criteres: () => ({ methode: 1, piege: 0, nombres: 0 }),
  profil: profilPointRelation64,
});
