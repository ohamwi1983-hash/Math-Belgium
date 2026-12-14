import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePD } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePD } from "./index";
import { DEFINITION_PD } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen168` « Propriétés des déterminants ». La propriété (verdict) n'est jamais dans `forme`. */
export const profilProprietesDeterminants = (e: ExercicePD): ProfilInstance => ({ casParticulier: null, forme: e.famille, calcul: "exacte" });

export const adaptateurEvaluationProprietesDeterminants = adaptateurEcrans56<ExercicePD, string>({
  def: DEFINITION_PD,
  titreDocument: "Propriétés des déterminants — Évaluation",
  nomFichierBase: "proprietes-determinants",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePD,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "sansCalcul" ? (p === "propriete" ? 2 : 2) : 2, critere: DEFINITION_PD.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "sansCalcul"
      ? [{ description: [tx("|A| = 0 affirmé sans citer de propriété")], cout: "−1" }]
      : [
          { description: [tx("r au lieu de r³ quand toute la matrice est multipliée")], cout: "−1" },
          { description: [tx("Signe oublié après une permutation ; combinaison qui « change » le déterminant")], cout: "−1" },
        ],
  reponsesAcceptees: () => [[tx("Toute justification par une propriété du cours.")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "sansCalcul" ? 1 : 0, nombres: 0 }),
  profil: profilProprietesDeterminants,
});
