import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceDD } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDD } from "./index";
import { DEFINITION_DD_64 as DEFINITION_DD } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen51` « Deux droites de l'espace » (copie de celui de `56gen161`, sans la famille `drones`). Les
 * verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilDeuxDroites64 = (e: ExerciceDD): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDeuxDroites64 = adaptateurEcrans56<ExerciceDD, string>({
  def: DEFINITION_DD,
  titreDocument: "Deux droites de l'espace — Évaluation",
  nomFichierBase: "deux-droites-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDD,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "position" || p === "parametres" ? 2 : 1, critere: DEFINITION_DD.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Le même paramètre pour les deux droites")], cout: "−2" },
    { description: [tx("Troisième équation non vérifiée (droites gauches prises pour sécantes)")], cout: "−2" },
  ],
  reponsesAcceptees: () => [[tx("Toute résolution juste du système (deux équations quelconques, puis contrôle par la troisième).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "intersection" || e.famille === "orthogonales" ? 0 : 1, nombres: 0 }),
  profil: profilDeuxDroites64,
});
