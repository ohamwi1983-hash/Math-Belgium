import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceIS } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIS } from "./index";
import { DEFINITION_IS_64 as DEFINITION_IS } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen53` « Interprétation géométrique d'un système » (copie de celui de `56gen173`, trois plans
 * seulement). La configuration (verdict) n'est jamais dans `forme`. */
export const profilInterpretation64 = (e: ExerciceIS): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationInterpretation64 = adaptateurEcrans56<ExerciceIS, string>({
  def: DEFINITION_IS,
  titreDocument: "Interprétation géométrique d'un système — Évaluation",
  nomFichierBase: "interpretation-geometrique-trois-plans",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIS,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_IS.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("« Aucun point commun » interprété comme « plans parallèles » sans comparer les vecteurs normaux")], cout: "−1" },
    { description: [tx("Plans parallèles distincts pris pour des plans confondus (ou l'inverse)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute justification juste par les vecteurs normaux (proportionnels ou non) et les équations.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0, lectures: ["nature"] }),
  profil: profilInterpretation64,
});
