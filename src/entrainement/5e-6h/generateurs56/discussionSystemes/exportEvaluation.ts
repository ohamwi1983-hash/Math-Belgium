import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDS } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDS } from "./index";
import { DEFINITION_DS } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen174` « Discuter un système avec un paramètre ». Les natures (verdicts) ne sont jamais
 * dans `forme`. */
export const profilDiscussion = (e: ExerciceDS): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDiscussion = adaptateurEcrans56<ExerciceDS, string>({
  def: DEFINITION_DS,
  titreDocument: "Discuter un système — Évaluation",
  nomFichierBase: "discuter-systeme-parametre",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDS,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "detA" ? 1.5 : p === "valeurs" ? 1 : 1.5 / e.racines.length, critere: DEFINITION_DS.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("|A| = 0 conclu « aucune solution » sans étudier le système")], cout: "−1" },
    { description: [tx("Une valeur de m qui annule |A| oubliée")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("|A| sous forme développée ou factorisée.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: profilDiscussion,
});
