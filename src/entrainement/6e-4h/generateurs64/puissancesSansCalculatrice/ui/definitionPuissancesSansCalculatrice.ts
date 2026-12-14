// Copie 6e (4h) de `6e-6h/ui6e/definitionPuissancesSansCalculatrice.ts` (64gen2 ← 6gen146, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExercicePuissances } from "../core/puissancesSansCalculatrice.types";
import type { DefinitionEcrans } from "../../../../6e-6h/ui6e/ecransExp.types";
import type { PhasePuissances } from "./formatPuissancesSansCalculatrice";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, options, phases, recap, reponse } from "./formatPuissancesSansCalculatrice";
import { approchee, diagnostiquer, piege } from "../moteur/verificationPuissancesSansCalculatrice";
import { correctionDetailleePuissances } from "../corrigeDetaille";

/** 6gen146 : deux écrans à champ (simplifier, inverse) ou trois choix fermés (comparer). */
export const DEFINITION_PUISSANCES: DefinitionEcrans<ExercicePuissances, PhasePuissances> = {
  phases,
  estChoix: (e) => e.variante === "comparer",
  mode: (e, p) => (e.variante === "comparer" ? { type: "choix", options: options(e, p) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  approchee,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleePuissances,
  // Socle 5e (lot 3 de la saisie) : comportement de l'ancienne copie 6e gardé (deux niveaux d'aide sur un choix fermé,
  // message ciblé affiché avec la réponse révélée d'un choix faux).
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
};
