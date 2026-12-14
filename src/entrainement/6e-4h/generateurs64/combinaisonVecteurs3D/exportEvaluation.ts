// Copie 6e (4h) de `5e-6h/generateurs56/combinaisonVecteurs3D/exportEvaluation.ts` (64gen33 ← 56gen133, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceCV } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCV } from "./index";
import { DEFINITION_CV } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen33` « Combinaison de vecteurs de l'espace » (copie de celui de 56gen133, famille « points » seule). */
export const profilCombinaisonVecteurs3D64 = (e: ExerciceCV): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationCombinaisonVecteurs3D64 = adaptateurEcrans56<ExerciceCV, string>({
  def: DEFINITION_CV,
  titreDocument: "Combinaison de vecteurs de l'espace — Évaluation",
  nomFichierBase: "combinaison-vecteurs-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCV,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "combinaison" ? 2 : 1, critere: DEFINITION_CV.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Composantes « origine − extrémité »")], cout: "−1" },
    { description: [tx("Coefficient oublié ou appliqué à une seule composante")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Écritures décimales ou fractionnaires équivalentes.")]],
  criteres: () => ({ methode: 0, piege: 0, nombres: 0 }),
  profil: profilCombinaisonVecteurs3D64,
});
