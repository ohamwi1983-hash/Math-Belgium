import type { ExercicePhiHorsExtremum } from "../core5e/phiHorsExtremum";
import type { DefinitionEcrans, Frag } from "./ecransTrigo.types";
import { lx, tx } from "./ecransTrigo.types";
import { scinderDefinition } from "../../5e-6h/commun56/scissionEcrans56";
import type { PhasePhi } from "./formatPhiHorsExtremum";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsChoix, PHASES_PHI, recap, reponse } from "./formatPhiHorsExtremum";
import { diagnostiquer, piege } from "../moteur5e/verificationPhiHorsExtremum";
import { correctionDetailleePhiHorsExtremum } from "../generateurs5e/phiHorsExtremum/corrigeDetaille";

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
 * Définition d'ÉCRAN de `5gen54` (lot 3 de la saisie, décision du professeur du 05/12/2026 : UN paramètre de sinusoïde par
 * écran, comme 5gen8 / 5gen13) : A, puis b, puis ω. Les deux candidats φ₁, φ₂ (« dans n'importe quel ordre ») restent sur
 * un écran. Le papier et les `?code=` gardent `DEFINITION_PHI_HORS_EXTREMUM`.
 */
export const DEFINITION_PHI_HORS_EXTREMUM_ECRAN = scinderDefinition<ExercicePhiHorsExtremum, PhasePhi>(
  DEFINITION_PHI_HORS_EXTREMUM,
  (e, p, i) => (p === "parametres" ? ["Amplitude A", "Décalage vertical b", "Pulsation ω"][i] : libelle(e, p)),
  { consigne: (_e, p, i) => (p === "parametres" ? CONSIGNES_PARAMETRES[i] : null) },
  ["parametres"],
);
