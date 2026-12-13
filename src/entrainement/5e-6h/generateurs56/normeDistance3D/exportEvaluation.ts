import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceND } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceND } from "./index";
import { DEFINITION_ND } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen138` « Norme et distance dans l'espace » (copie 3D de gen26). Nature et nombre de solutions
 * (verdicts) hors de la `forme` et des critères. */
export const profilNormeDistance3D = (e: ExerciceND): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationNormeDistance3D = adaptateurEcrans56<ExerciceND, string>({
  def: DEFINITION_ND,
  titreDocument: "Norme et distance dans l'espace — Évaluation",
  nomFichierBase: "norme-distance-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceND,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "norme" ? 4 : 2, critere: DEFINITION_ND.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Deux carrés seulement sous la racine (cote oubliée)")], cout: "−1" },
    { description: [tx("Racine oubliée, ou valeur approchée au lieu de la valeur exacte")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (√45 ou 3√5).")]],
  criteres: (e) => ({ methode: e.famille === "parametre" ? 2 : e.famille === "triangle" ? 1 : 0, piege: e.famille === "triangle" || e.famille === "parametre" ? 1 : 0, nombres: 0 }),
  profil: profilNormeDistance3D,
});
