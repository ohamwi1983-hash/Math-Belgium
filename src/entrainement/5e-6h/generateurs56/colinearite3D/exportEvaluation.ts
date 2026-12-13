import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceCO } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCO } from "./index";
import { DEFINITION_CO } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen136` « Vecteurs colinéaires, points alignés » (copie 3D de gen24 et gen129). Le verdict
 * (colinéaires ou non) n'entre ni dans la `forme` ni dans les critères : la série B ne recopie pas l'issue de la A. */
export const profilColinearite3D = (e: ExerciceCO): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationColinearite3D = adaptateurEcrans56<ExerciceCO, string>({
  def: DEFINITION_CO,
  titreDocument: "Vecteurs colinéaires, points alignés — Évaluation",
  nomFichierBase: "colinearite-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCO,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "k" || p === "m" || p === "choix" ? 2 : 1, critere: DEFINITION_CO.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Conclusion tirée de deux composantes seulement")], cout: "−2" },
    { description: [tx("Rapport pris à l'envers ou erreur de signe")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute justification par un réel k commun aux trois composantes (ou par les rapports).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "parametre" ? 0 : 1, nombres: 0 }),
  profil: profilColinearite3D,
});
