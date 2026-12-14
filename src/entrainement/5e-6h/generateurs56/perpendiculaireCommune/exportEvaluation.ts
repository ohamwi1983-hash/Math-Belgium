import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./index";
import { DEFINITION_PC } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen164` « Perpendiculaire commune de deux droites gauches ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilPerpendiculaireCommune = (e: ExercicePC): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPerpendiculaireCommune = adaptateurEcrans56<ExercicePC, string>({
  def: DEFINITION_PC,
  titreDocument: "Perpendiculaire commune de deux droites gauches — Évaluation",
  nomFichierBase: "perpendiculaire-commune",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "eq1" || p === "parametres" || p === "distance" ? 2 : 1, critere: DEFINITION_PC.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Le même paramètre pour les deux droites")], cout: "−2" },
    { description: [tx("Erreur de signe dans PQ = Q − P")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode juste (système en λ et μ).")]],
  criteres: () => ({ methode: 2, piege: 1, nombres: 0 }),
  profil: profilPerpendiculaireCommune,
});
