import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceND } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceND } from "./index";
import { DEFINITION_ND } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen36` « Norme et distance dans l'espace » (copie de l'adaptateur de `56gen138`, sans la famille
 * `parametre`, avec `origine`). Nature (verdict) hors de la `forme` et des critères. */
export const profilNormeDistance64 = (e: ExerciceND): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationNormeDistance64 = adaptateurEcrans56<ExerciceND, string>({
  def: DEFINITION_ND,
  titreDocument: "Norme et distance dans l'espace — Évaluation",
  nomFichierBase: "norme-distance-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceND,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "norme" || e.famille === "origine" ? 4 : 2, critere: DEFINITION_ND.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Deux carrés seulement sous la racine (cote oubliée)")], cout: "−1" },
    { description: [tx("Racine oubliée, ou valeur approchée au lieu de la valeur exacte")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (√45 ou 3√5).")]],
  criteres: (e) => ({ methode: e.famille === "triangle" ? 1 : 0, piege: e.famille === "triangle" ? 1 : 0, nombres: 0 }),
  profil: profilNormeDistance64,
});
