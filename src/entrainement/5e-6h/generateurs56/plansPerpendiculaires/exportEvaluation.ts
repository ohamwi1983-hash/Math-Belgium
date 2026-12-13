import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePP } from "./index";
import type { PhasePP } from "./format";
import { donneesFrag, reponse, reponseBreve } from "./format";
import { DEFINITION_PP } from "./definition";

/**
 * Adaptateur papier de `56gen128` « Plans perpendiculaires » (exploration 3, exercice 3). Énoncé papier = figure + données +
 * UNE consigne par variante (« vérifier » : la même pour les deux verdicts). Pas de regroupement (une figure par exercice).
 */

type E = ExercicePP;

const consignePapier = (e: E): Frag[] =>
  e.variante === "verifier"
    ? [tx("Les plans α et β sont-ils perpendiculaires ? Justifie en nommant une droite bien choisie.")]
    : [tx("Détermine le plan qui contient la droite l et qui est perpendiculaire au plan α. Justifie.")];

const POIDS: Record<PhasePP, number> = { verdict: 1, droite: 3, perpendiculaire: 2, plan: 2 };

export const profilPlansPerpendiculaires = (e: E): ProfilInstance => ({ casParticulier: null, forme: e.scene.cube ? "cube" : "pave" });

export const adaptateurEvaluationPlansPerpendiculaires = adaptateurEcrans56<E, PhasePP>({
  def: DEFINITION_PP,
  titreDocument: "Plans perpendiculaires — Évaluation",
  nomFichierBase: "plans-perpendiculaires",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donneesFrag,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Droite orthogonale à une seule droite du plan, prise pour une perpendiculaire au plan")], cout: "−1" },
    { description: [tx("Plan qui contient la droite donnée mais pas la perpendiculaire")], cout: "−1" },
    { description: [tx("Verdict sans justification")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute droite (ou tout triplet de sommets) qui convient, justifiée par le critère.")]],
  criteres: (e) => ({ methode: e.variante === "verifier" ? 2 : 1, piege: 1, nombres: 0, ...(e.variante === "verifier" ? { lectures: ["verdict" as PhasePP] } : {}) }),
  profil: profilPlansPerpendiculaires,
});
