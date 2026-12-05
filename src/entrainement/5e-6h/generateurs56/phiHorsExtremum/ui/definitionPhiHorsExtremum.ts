// Copie 5e (6h) de `5e-4h/ui5e/definitionPhiHorsExtremum.ts` (56gen38 ← 5gen54, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExercicePhiHorsExtremum } from "../core/phiHorsExtremum";
import type { DefinitionEcrans, Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { scinderDefinition } from "../../../commun56/scissionEcrans56";
import type { PhasePhi } from "./formatPhiHorsExtremum";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsChoix, PHASES_PHI, recap, reponse } from "./formatPhiHorsExtremum";
import { diagnostiquer, piege } from "../moteur/verificationPhiHorsExtremum";
import { correctionDetailleePhiHorsExtremum } from "../corrigeDetaille";

/** Définition des cinq écrans de `5gen54` (toujours les mêmes : les puces ne trahissent rien). */
export const DEFINITION_PHI_HORS_EXTREMUM: DefinitionEcrans<ExercicePhiHorsExtremum, PhasePhi> = {
  phases: () => PHASES_PHI,
  estChoix: (_e, p) => p === "choix",
  mode: (e, p) => (p === "choix" ? { type: "choix", options: optionsChoix(e) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix: (e) => explicationChoix(e),
  correction: correctionDetailleePhiHorsExtremum,
};

const CONSIGNES_PARAMETRES: Frag[][] = [
  [tx("Calcule l'amplitude "), lx("A"), tx(".")],
  [tx("Calcule le décalage vertical "), lx("b"), tx(".")],
  [tx("Calcule la pulsation "), lx("\\omega"), tx(".")],
];

/**
 * Définition d'ÉCRAN de `56gen38` (lot 3 de la saisie, décision du professeur du 05/12/2026 : UN paramètre de sinusoïde par
 * écran, comme 5gen8 / 5gen13, et comme sa base 4h) : A, puis b, puis ω. Le papier et les `?code=` gardent `DEFINITION_PHI_HORS_EXTREMUM`.
 */
export const DEFINITION_PHI_HORS_EXTREMUM_ECRAN = scinderDefinition<ExercicePhiHorsExtremum, PhasePhi>(
  DEFINITION_PHI_HORS_EXTREMUM,
  (e, p, i) => (p === "parametres" ? ["Amplitude A", "Décalage vertical b", "Pulsation ω"][i] : DEFINITION_PHI_HORS_EXTREMUM.libelle(e, p)),
  { consigne: (_e, p, i) => (p === "parametres" ? CONSIGNES_PARAMETRES[i] : null) },
  ["parametres"],
);
