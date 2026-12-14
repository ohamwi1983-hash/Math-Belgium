import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDPD } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDPD } from "./index";
import { DEFINITION_DPD } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen163` « Distance d'un point à une droite ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilDistancePointDroite = (e: ExerciceDPD): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDistancePointDroite = adaptateurEcrans56<ExerciceDPD, string>({
  def: DEFINITION_DPD,
  titreDocument: "Distance d'un point à une droite — Évaluation",
  nomFichierBase: "distance-point-droite",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDPD,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "plan" || p === "distance" ? 2 : 1, critere: DEFINITION_DPD.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Point de la droite pris pour le vecteur normal du plan")], cout: "−2" },
    { description: [tx("Valeur approchée ou carré de la distance")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode juste (plan perpendiculaire, ou PQ orthogonal au vecteur directeur).")]],
  criteres: () => ({ methode: 1, piege: 0, nombres: 0 }),
  profil: profilDistancePointDroite,
});
