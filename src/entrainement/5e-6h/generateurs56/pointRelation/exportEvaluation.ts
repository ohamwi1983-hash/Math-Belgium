import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePR } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePR } from "./index";
import { DEFINITION_PR } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen132` « Point défini par une relation vectorielle » (copie 3D de gen20 ⁄ gen21). */
export const profilPointRelation = (e: ExercicePR): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPointRelation = adaptateurEcrans56<ExercicePR, string>({
  def: DEFINITION_PR,
  titreDocument: "Point défini par une relation vectorielle — Évaluation",
  nomFichierBase: "point-relation-vectorielle",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePR,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "translation" ? 4 : e.famille === "symetrique" ? 2 : p === "point" ? 1.5 : p === "vecteur" ? 1.5 : 1, critere: DEFINITION_PR.reponseAttendue(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Composantes calculées « origine − extrémité » (vecteur opposé)")], cout: "−1" },
    { description: [tx(e.famille === "relation" ? "Coefficient oublié, ou départ du mauvais point" : "Composantes soustraites au lieu d'être ajoutées")], cout: "−1" },
    { description: [tx("Cote z oubliée ou recopiée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Coordonnées décimales ou fractionnaires équivalentes (2,5 ou 5/2).")]],
  criteres: (e) => ({ methode: e.famille === "translation" ? 0 : 1, piege: 0, nombres: 0 }),
  profil: profilPointRelation,
});
