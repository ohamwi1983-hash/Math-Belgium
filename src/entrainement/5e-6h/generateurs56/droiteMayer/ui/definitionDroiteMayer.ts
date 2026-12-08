// Copie 5e (6h) de `5e-4h/ui5e/definitionDroiteMayer.ts` (56gen111 ← 5gen36, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDroiteMayer } from "../../../../5e-4h/core5e/droiteMayer";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseDroiteMayer } from "../../../../5e-4h/ui5e/formatDroiteMayer";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEcran, libelle, messageIllisible, PHASES, recap, reponse, tableau } from "../../../../5e-4h/ui5e/formatDroiteMayer";
import { approchee, diagnostiquer, piege } from "../moteur/verificationDroiteMayer";
import { correctionDetailleeDroiteMayer } from "../corrigeDetaille";

/** `5gen36` : six écrans à champs (trois tentatives) ; valeur trop arrondie refusée sans tentative. */
export const DEFINITION_DROITE_MAYER: DefinitionEcrans<ExerciceDroiteMayer, PhaseDroiteMayer> = {
  phases: () => PHASES,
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
  correction: correctionDetailleeDroiteMayer,
};
