// Copie 5e (6h) de `5e-4h/ui5e/definitionOptimisationDistance.ts` (56gen97 ← 5gen71, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceOptimisationDistance } from "../core/optimisationDistance";
import { modele } from "../core/optimisationDistance";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseOptimisationDistance } from "./formatOptimisationDistance";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEnonce, libelle, messageIllisible, optionsSigne, PHASES, recap, reponse } from "./formatOptimisationDistance";
import { approchee, diagnostiquer, piege } from "../moteur/verificationOptimisationDistance";
import { correctionDetailleeOptimisationDistance } from "../corrigeDetaille";

/** `5gen71` : modèle, dérivée (expressions), zéro x₀, signe sur le domaine (choix fermé), optimum. */
export const DEFINITION_OPTIMISATION_DISTANCE: DefinitionEcrans<ExerciceOptimisationDistance, PhaseOptimisationDistance> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p === "signe",
  mode: (e, p) => (p === "signe" ? { type: "choix", options: optionsSigne(e) } : { type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureEnonce(e),
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  approchee,
  piege,
  piegeChoixRevele: true,
  bonneOption: (e) => modele(e).motif,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeOptimisationDistance,
};
