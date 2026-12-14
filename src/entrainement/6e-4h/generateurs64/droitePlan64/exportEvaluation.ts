import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceDPI } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPI } from "./index";
import { DEFINITION_DPI_64 as DEFINITION_DPI } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen50` « Droite et plan : point de percée, parallélisme » (copie de celui de `56gen160`, sans la famille
 * `parametre`). Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilDroitePlan64 = (e: ExerciceDPI): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDroitePlan64 = adaptateurEcrans56<ExerciceDPI, string>({
  def: DEFINITION_DPI,
  titreDocument: "Droite et plan : point de percée, parallélisme — Évaluation",
  nomFichierBase: "droite-plan-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPI,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "lambda" || p === "position" ? 2 : 1, critere: DEFINITION_DPI.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("x_u·x_n + y_u·y_n + z_u·z_n = 0 interprété comme une perpendicularité")], cout: "−2" },
    { description: [tx("Erreur de signe en résolvant l'équation en r (ou k), ou point I non calculé")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode juste (substitution, système).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "position" ? 1 : 0, nombres: 0 }),
  profil: profilDroitePlan64,
});
