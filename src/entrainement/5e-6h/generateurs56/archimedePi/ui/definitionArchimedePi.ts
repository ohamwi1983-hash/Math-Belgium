// Copie 5e (6h) de `5e-4h/ui5e/definitionArchimedePi.ts` (56gen29 ← 5gen56, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceArchimedePi } from "../core/archimedePi";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseArchimede } from "./formatArchimedePi";
import { aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, PHASES_ARCHIMEDE, recap, reponse } from "./formatArchimedePi";
import { figureArchimede } from "./figureArchimedePi";
import { diagnostiquer, piege } from "../moteur/verificationArchimedePi";
import { correctionDetailleeArchimedePi } from "../corrigeDetaille";

/** Cinq écrans : α, côtés, encadrement (n), encadrement (2n), nombre de côtés pour un seuil. */
export const DEFINITION_ARCHIMEDE_PI: DefinitionEcrans<ExerciceArchimedePi, PhaseArchimede> = {
  phases: () => PHASES_ARCHIMEDE,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureArchimede(e),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeArchimedePi,
};
