import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceIS } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIS } from "./index";
import { DEFINITION_IS } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen173` « Interprétation géométrique d'un système ». La configuration (verdict) n'est jamais
 * dans `forme`. */
export const profilInterpretation = (e: ExerciceIS): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationInterpretation = adaptateurEcrans56<ExerciceIS, string>({
  def: DEFINITION_IS,
  titreDocument: "Interprétation géométrique d'un système — Évaluation",
  nomFichierBase: "interpretation-geometrique-systeme",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIS,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_IS.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("« Aucun point commun » interprété comme « plans (droites) parallèles » sans comparer les vecteurs normaux")], cout: "−1" },
    { description: [tx("Parallèles distinctes et confondues confondues")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute paramétrisation juste de la droite commune.")]],
  criteres: (e) => ({ methode: 1, piege: 1, nombres: 0, ...(e.famille === "troisPlans" ? { lectures: ["nature"] } : {}) }),
  profil: profilInterpretation,
});
