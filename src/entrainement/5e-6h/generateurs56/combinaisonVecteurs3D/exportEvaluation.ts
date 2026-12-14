import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceCV } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCV } from "./index";
import { DEFINITION_CV } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen133` « Combinaison de vecteurs de l'espace » (copie 3D de gen22). */
export const profilCombinaisonVecteurs3D = (e: ExerciceCV): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationCombinaisonVecteurs3D = adaptateurEcrans56<ExerciceCV, string>({
  def: DEFINITION_CV,
  titreDocument: "Combinaison de vecteurs de l'espace — Évaluation",
  nomFichierBase: "combinaison-vecteurs-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCV,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "points" ? (p === "combinaison" ? 2 : 1) : 2, critere: DEFINITION_CV.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "points"
      ? [
          { description: [tx("Composantes « origine − extrémité »")], cout: "−1" },
          { description: [tx("Coefficient oublié ou appliqué à une seule composante")], cout: "−1" },
        ]
      : [
          { description: [tx("Facteur non distribué à toute la parenthèse, ou « − » devant une parenthèse mal traité")], cout: "−1" },
          { description: [tx("Erreur de calcul sur une composante")], cout: "−0,5" },
        ],
  reponsesAcceptees: () => [[tx("Écritures décimales ou fractionnaires équivalentes.")]],
  criteres: (e) => ({ methode: 0, piege: e.famille === "parentheses" ? 1 : 0, nombres: 0 }),
  profil: profilCombinaisonVecteurs3D,
});
