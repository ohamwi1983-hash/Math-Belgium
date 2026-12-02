// Copie 5e (6h) de `5e-4h/ui5e/definitionRelevesSinusoide.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceRelevesSinusoide } from "../core/relevesSinusoide";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseReleves } from "./formatRelevesSinusoide";
import { aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, phasesReleves, recap, reponse, tableau } from "./formatRelevesSinusoide";
import { diagnostiquer, piege } from "../moteur/verificationRelevesSinusoide";
import { correctionDetailleeRelevesSinusoide } from "../corrigeDetaille";

/** Écrans : lecture (max, min, T), A, b, ω, φ (modèle), prévision ; écart tableau − modèle pour Uccle et la marée
 * des douzièmes. Le tableau des relevés pour le papier (`tableauHtml`) reste celui de la 4h (importé). */
export const DEFINITION_RELEVES_SINUSOIDE: DefinitionEcrans<ExerciceRelevesSinusoide, PhaseReleves> = {
  phases: phasesReleves,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  tableau,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeRelevesSinusoide,
};
