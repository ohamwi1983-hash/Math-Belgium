import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceCR } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCR } from "./index";
import { DEFINITION_CR } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen171` « Règle de Cramer ». La calculatrice résout le système : démarche évaluée. */
export const profilCramer = (e: ExerciceCR): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationCramer = adaptateurEcrans56<ExerciceCR, string>({
  def: DEFINITION_CR,
  titreDocument: "Règle de Cramer — Évaluation",
  nomFichierBase: "regle-cramer",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCR,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "solution" ? 1 : p === "detA" ? 1 : 2 / e.A.length, critere: DEFINITION_CR.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("|A| non calculé d'abord (règle appliquée sans vérifier |A| ≠ 0)")], cout: "−1" },
    { description: [tx("Termes indépendants placés dans une ligne au lieu d'une colonne")], cout: "−1" },
    { description: [tx("Fraction renversée |A| / |A_i|")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Fractions exactes équivalentes (−3/2 ou −1,5).")]],
  criteres: () => ({ methode: 0, piege: 0, nombres: 0 }),
  profil: profilCramer,
});
