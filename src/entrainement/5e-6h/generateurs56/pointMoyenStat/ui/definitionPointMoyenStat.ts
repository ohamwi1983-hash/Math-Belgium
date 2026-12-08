// Copie 5e (6h) de `5e-4h/ui5e/definitionPointMoyenStat.ts` (56gen109 ← 5gen77, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExercicePointMoyen } from "../core/pointMoyenStat";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhasePointMoyen } from "./formatPointMoyenStat";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEcran, libelle, messageIllisible, phases, recap, reponse, tableau } from "./formatPointMoyenStat";
import { approchee, diagnostiquer, piege } from "../moteur/verificationPointMoyenStat";
import { correctionDetailleePointMoyen } from "../corrigeDetaille";

/** `5gen77` : écrans à champs (trois tentatives) ; valeur trop arrondie refusée sans tentative. */
export const DEFINITION_POINT_MOYEN_STAT: DefinitionEcrans<ExercicePointMoyen, PhasePointMoyen> = {
  phases,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: figureEcran,
  tableau,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  approchee,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleePointMoyen,
};
