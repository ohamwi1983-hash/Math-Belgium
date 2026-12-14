import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceEP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEP } from "./index";
import { DEFINITION_EP } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen155` « Équations d'un plan ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilEquationsPlan = (e: ExerciceEP): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationEquationsPlan = adaptateurEcrans56<ExerciceEP, string>({
  def: DEFINITION_EP,
  titreDocument: "Équations d'un plan — Évaluation",
  nomFichierBase: "equations-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "cart" ? 2 : 1, critere: DEFINITION_EP.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Signe « − » du cofacteur de la deuxième ligne oublié")], cout: "−1" },
    { description: [tx("Second membre de l'équation faux (point non vérifié)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute équation proportionnelle ; tout point du plan et tout couple de vecteurs directeurs non parallèles.")]],
  criteres: (e) => ({ methode: e.famille === "pointVecteurs" ? 1 : 1, piege: e.famille === "parametriquesVersCart" ? 1 : 0, nombres: 0 }),
  profil: profilEquationsPlan,
});
