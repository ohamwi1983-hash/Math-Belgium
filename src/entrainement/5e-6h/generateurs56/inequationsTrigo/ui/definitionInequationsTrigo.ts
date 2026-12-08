// Copie 5e (6h) de `5e-4h/ui5e/definitionInequationsTrigo.ts` (56gen120 ← 5gen55, chapitre « Équations et inéquations trigonométriques » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceInequationTrigo } from "../core/inequationsTrigo";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseInequation } from "./formatInequationsTrigo";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsConclusion, phases, recap, reponse, SYMBOLES_ECRAN } from "./formatInequationsTrigo";
import { figureCercleInequation } from "./figureInequationsTrigo";
import { diagnostiquer, piege } from "../moteur/verificationInequationsTrigo";
import { correctionDetailleeInequationTrigo } from "../corrigeDetaille";

/** Quatre écrans (isoler, arc, retour à x, intervalles) ; cas particulier : isoler puis conclusion. */
export const DEFINITION_INEQUATIONS_TRIGO: DefinitionEcrans<ExerciceInequationTrigo, PhaseInequation> = {
  phases,
  estChoix: (_e, p) => p === "conclusion",
  mode: (e, p) => {
    if (p === "conclusion") return { type: "choix", options: optionsConclusion() };
    // Lot 3 de la saisie : les intervalles d'une fenêtre [0 ; 2π[ restent construits sur l'écran « intervalles » (crochets à
    // bascule, bornes tapées, une ligne par intervalle) : « ℝ », « ℝ (sauf) » et les infinis du constructeur n'y ont pas de sens.
    if (p === "intervalles") return { type: "intervalles", variable: "x", placeholders: ["ex : 2π/7", "ex : 9pi/7"] };
    if (p === "isoler") return { type: "champs", champs: champs(e, p), symboles: { label: "Symbole", options: SYMBOLES_ECRAN } };
    return { type: "champs", champs: champs(e, p) };
  },
  libelle,
  consigneGenerale,
  // Figure : la droite seule pour lire l'arc (écran « arc »), l'arc validé ensuite comme support.
  figure: (e, p) => (e.cas || p === "isoler" ? null : figureCercleInequation(e, p !== "arc")),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix: (e) => explicationChoix(e),
  correction: correctionDetailleeInequationTrigo,
};
