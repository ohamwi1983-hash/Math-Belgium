import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceCF } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCF } from "./index";
import { DEFINITION_CF } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen167` « Mineurs, cofacteurs, développement ». La calculatrice donne |A| (profil exacte). */
export const profilCofacteurs = (e: ExerciceCF): ProfilInstance => ({ casParticulier: null, forme: e.famille, calcul: "exacte" });

export const adaptateurEvaluationCofacteurs = adaptateurEcrans56<ExerciceCF, string>({
  def: DEFINITION_CF,
  titreDocument: "Mineurs et cofacteurs — Évaluation",
  nomFichierBase: "mineurs-cofacteurs",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCF,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "cofacteur" ? 2 : p === "rangee" ? 1 : p === "cofacteurs" ? 2 : 1, critere: DEFINITION_CF.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Signe (−1)^(i+j) du cofacteur oublié")], cout: "−1" },
    { description: [tx("Ligne et colonne supprimées échangées (mineur de a_ji)")], cout: "−1" },
  ],
  reponsesAcceptees: (e) => (e.famille === "cofacteur" ? [] : [[tx("Tout développement juste (autre rangée) : tous les points si le calcul est exact.")]]),
  criteres: (e) => ({ methode: e.famille === "cofacteur" ? 0 : 1, piege: 0, nombres: 0, ...(e.famille !== "cofacteur" ? { lectures: ["rangee"] } : {}) }),
  profil: profilCofacteurs,
});
