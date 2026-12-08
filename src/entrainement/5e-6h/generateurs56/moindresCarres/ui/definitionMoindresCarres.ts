// Copie 5e (6h) de `5e-4h/ui5e/definitionMoindresCarres.ts` (56gen112 ← 5gen37, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceMoindresCarres } from "../core/moindresCarres";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseMoindresCarres } from "./formatMoindresCarres";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEcran, libelle, messageIllisible, phases, recap, reponse, tableau } from "./formatMoindresCarres";
import { approchee, diagnostiquer, piege } from "../moteur/verificationMoindresCarres";
import { correctionDetailleeMoindresCarres } from "../corrigeDetaille";

/** `5gen37` : écrans à champs (trois tentatives) ; valeur trop arrondie refusée sans tentative. */
export const DEFINITION_MOINDRES_CARRES: DefinitionEcrans<ExerciceMoindresCarres, PhaseMoindresCarres> = {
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
  correction: correctionDetailleeMoindresCarres,
};
