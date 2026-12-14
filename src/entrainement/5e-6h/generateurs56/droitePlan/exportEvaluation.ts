import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDPI } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPI } from "./index";
import { DEFINITION_DPI } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen160` « Droite et plan : point de percée, parallélisme ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilDroitePlan = (e: ExerciceDPI): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDroitePlan = adaptateurEcrans56<ExerciceDPI, string>({
  def: DEFINITION_DPI,
  titreDocument: "Droite et plan : point de percée, parallélisme — Évaluation",
  nomFichierBase: "droite-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPI,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "lambda" || p === "position" || p === "m" ? 2 : 1, critere: DEFINITION_DPI.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("u • n = 0 interprété comme une perpendicularité")], cout: "−2" },
    { description: [tx("Erreur de signe en résolvant l'équation en λ, ou point I non calculé")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode juste (substitution, système).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "position" || e.famille === "parametre" ? 1 : 0, nombres: 0 }),
  profil: profilDroitePlan,
});
