import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePG } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePG } from "./index";
import { DEFINITION_PG } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen141` « Parallélogramme dans l'espace » (copie 3D de gen84). Verdicts et natures hors de la
 * `forme` et des critères. */
export const profilParallelogrammeEspace = (e: ExercicePG): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationParallelogrammeEspace = adaptateurEcrans56<ExercicePG, string>({
  def: DEFINITION_PG,
  titreDocument: "Parallélogramme dans l'espace — Évaluation",
  nomFichierBase: "parallelogramme-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePG,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "verifier" ? (p === "verdict" ? 2 : 1) : 1, critere: DEFINITION_PG.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("AB comparé à CD au lieu de DC (ordre des lettres)")], cout: "−2" },
    { description: [tx("Nature conclue sur une seule propriété")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Égalité AD = BC acceptée à la place de AB = DC.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: profilParallelogrammeEspace,
});
