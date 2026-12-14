import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceAV } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAV } from "./index";
import { DEFINITION_AV } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen37` « Avions et tour de contrôle » (copie de l'adaptateur de `56gen142`). La distance arrondie
 * demande la calculatrice : `calcul: 'calculatrice'` (honnête, la calculatrice ne donne pas la réponse directement). */
export const profilAvionsTour64 = (e: ExerciceAV): ProfilInstance => ({ casParticulier: null, forme: e.famille, calcul: "calculatrice" });

export const adaptateurEvaluationAvionsTour64 = adaptateurEcrans56<ExerciceAV, string>({
  def: DEFINITION_AV,
  titreDocument: "Avions et tour de contrôle : vecteurs-positions — Évaluation",
  nomFichierBase: "avions-tour-vecteurs",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAV,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 1, critere: DEFINITION_AV.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Mètres et kilomètres mélangés")], cout: "−1" },
    { description: [tx("Distance « à plat », sans l'altitude ou sans la différence d'altitude")], cout: "−1" },
    { description: [tx("Ouest ou sud comptés positivement")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Distance au mètre près ; une valeur exacte avec √ est aussi acceptée.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 1 }),
  profil: profilAvionsTour64,
  calculatriceIndispensable: true,
});
