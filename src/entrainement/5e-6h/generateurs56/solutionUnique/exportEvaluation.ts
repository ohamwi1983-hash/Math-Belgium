import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceSU } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSU } from "./index";
import { DEFINITION_SU } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen172` « Solution unique ou non ? ». Le verdict (cas tiré) n'est jamais dans `forme`. */
export const profilSolutionUnique = (e: ExerciceSU): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationSolutionUnique = adaptateurEcrans56<ExerciceSU, string>({
  def: DEFINITION_SU,
  titreDocument: "Solution unique ou non ? — Évaluation",
  nomFichierBase: "solution-unique-ou-non",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSU,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "verdict" ? 1.5 : 2.5, critere: DEFINITION_SU.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "systeme"
      ? [{ description: [tx("« Trois équations, trois inconnues, donc une solution » sans regarder les équations ni |A|")], cout: "−2" }]
      : [{ description: [tx("Ensemble contenant deux points distincts (et pas la droite qui les joint) jugé possible")], cout: "−2" }],
  reponsesAcceptees: () => [[tx("Toute justification équivalente.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0, sansCharge: true }),
  profil: profilSolutionUnique,
});
