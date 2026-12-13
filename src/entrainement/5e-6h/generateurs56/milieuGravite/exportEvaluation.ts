import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceMG } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceMG } from "./index";
import { DEFINITION_MG } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen139` « Milieu et centre de gravité ». */
export const profilMilieuGravite = (e: ExerciceMG): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationMilieuGravite = adaptateurEcrans56<ExerciceMG, string>({
  def: DEFINITION_MG,
  titreDocument: "Milieu et centre de gravité — Évaluation",
  nomFichierBase: "milieu-centre-gravite",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceMG,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "milieu" || e.famille === "sommet" ? 4 : 2, critere: DEFINITION_MG.reponseAttendue(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx(e.famille === "gravite" || e.famille === "sommet" ? "Division par 2 au lieu de 3" : "Différence au lieu de la somme, ou somme non divisée par 2")], cout: "−1" },
    { description: [tx("Valeur arrondie au lieu de la fraction exacte")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Fractions ou décimaux exacts équivalents (5/2 ou 2,5 ; 7/3).")]],
  criteres: (e) => ({ methode: e.famille === "milieu" ? 0 : 1, piege: e.famille === "extremite" || e.famille === "sommet" ? 1 : 0, nombres: 0 }),
  profil: profilMilieuGravite,
});
