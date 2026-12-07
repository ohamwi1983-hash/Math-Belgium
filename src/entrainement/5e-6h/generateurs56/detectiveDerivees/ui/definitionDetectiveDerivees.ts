// Copie 5e (6h) de `5e-4h/ui5e/definitionDetectiveDerivees.ts` (56gen94 ← 5gen72, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDetectiveDerivees } from "../core/detectiveDerivees.types";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseDetectiveDerivees } from "./formatDetectiveDerivees";
import { aide1, aide2, champs, consigne, consigneEcran, consigneGenerale, explicationChoix, libelle, messageIllisible, numeroLigneFausse, optionsErreur, optionsLigne, PHASES, recap, reponse } from "./formatDetectiveDerivees";
import { copie } from "../moteur/modeleDetectiveDerivees";
import { diagnostiquer, piege } from "../moteur/verificationDetectiveDerivees";
import { correctionDetailleeDetectiveDerivees } from "../corrigeDetaille";

/** `5gen72` : ligne fausse (choix), erreur (choix, 4 descriptions), correction (tangente ou extremums). */
export const DEFINITION_DETECTIVE_DERIVEES: DefinitionEcrans<ExerciceDetectiveDerivees, PhaseDetectiveDerivees> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p !== "correction",
  mode: (e, p) => {
    if (p === "ligne") return { type: "choix", options: optionsLigne(e) };
    if (p === "erreur") return { type: "choix", options: optionsErreur(e) };
    return { type: "champs", champs: champs(e) };
  },
  libelle,
  consigneGenerale,
  copie: (e, p) => ({ lignes: copie(e).lignes, signalee: p === "ligne" ? null : copie(e).ligneFausse }),
  consigne,
  consigneEcran,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption: (e, p) => (p === "ligne" ? `L${numeroLigneFausse(e)}` : e.variante),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeDetectiveDerivees,
};
