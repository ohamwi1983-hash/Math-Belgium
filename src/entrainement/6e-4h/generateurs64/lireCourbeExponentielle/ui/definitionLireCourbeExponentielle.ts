// Copie 6e (4h) de `6e-6h/ui6e/definitionLireCourbeExponentielle.ts` (64gen3 ← 6gen148, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceLireCourbeExpo } from "../core/lireCourbeExponentielle";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseLireCourbeExpo } from "./formatLireCourbeExponentielle";
import { PHASES_LIRE_COURBE_EXPO, aide1, aide2, champs, consigne, consigneGenerale, figure, libelle, messageIllisible, recap, reponse } from "./formatLireCourbeExponentielle";
import { diagnostiquer, piege } from "../moteur/verificationLireCourbeExponentielle";
import { correctionDetailleeLireCourbeExpo } from "../corrigeDetaille";

/** `6gen148` sur le socle d'écrans partagé (`AppEcransTrigo`) : quatre écrans à champ libre. */
export const DEFINITION_LIRE_COURBE_EXPO: DefinitionEcrans<ExerciceLireCourbeExpo, PhaseLireCourbeExpo> = {
  phases: () => PHASES_LIRE_COURBE_EXPO,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figure(e, "ecran"),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeLireCourbeExpo,
};
