import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceAV } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAV } from "./index";
import { DEFINITION_AV } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen142` « Avions et drone : vecteurs-positions » (copie 3D de gen86). La distance arrondie
 * demande la calculatrice : `calcul: 'calculatrice'` (honnête, la calculatrice ne donne pas la réponse directement). */
export const profilPositionsAvions = (e: ExerciceAV): ProfilInstance => ({ casParticulier: null, forme: e.famille, calcul: "calculatrice" });

export const adaptateurEvaluationPositionsAvions = adaptateurEcrans56<ExerciceAV, string>({
  def: DEFINITION_AV,
  titreDocument: "Avions et drone : vecteurs-positions — Évaluation",
  nomFichierBase: "avions-drone-vecteurs",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAV,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "avions" ? (p === "distance" ? 1.5 : p === "vecteur" ? 1.5 : 1) : 2, critere: DEFINITION_AV.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Mètres et kilomètres mélangés")], cout: "−1" },
    { description: [tx("Distance « à plat », sans la différence d'altitude")], cout: "−1" },
    { description: [tx("Ouest, sud ou descente comptés positivement")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Distance au mètre près ; une valeur exacte avec √ est aussi acceptée.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 1 }),
  profil: profilPositionsAvions,
  calculatriceIndispensable: true,
});
