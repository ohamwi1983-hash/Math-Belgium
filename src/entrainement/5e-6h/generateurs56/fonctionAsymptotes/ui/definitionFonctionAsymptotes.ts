// Copie 5e (6h) de `5e-4h/ui5e/definitionFonctionAsymptotes.ts` (56gen62 ← 5gen65, chantier D2 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceFonctionAsymptotes } from "../core/fonctionAsymptotes";
import { estGraphique } from "../core/fonctionAsymptotes";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseFonctionAsymptotes } from "./formatFonctionAsymptotes";
import { aide1, aide2, champs, consigne, consigneGenerale, figureEcran, libelle, messageIllisible, PHASES, recap, reponse } from "./formatFonctionAsymptotes";
import { diagnostiquer, piege } from "../moteur/verificationFonctionAsymptotes";
import { correctionDetailleeFonctionAsymptotes } from "../corrigeDetaille";

/** `5gen65` : asymptote verticale, horizontale / oblique, point (champs numériques), f(x)
 * (expression), vérification (limite à droite de p). Figure seulement pour les variantes graphiques. */
export const DEFINITION_FONCTION_ASYMPTOTES: DefinitionEcrans<ExerciceFonctionAsymptotes, PhaseFonctionAsymptotes> = {
  phases: () => PHASES,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => (estGraphique(e) ? figureEcran(e) : null),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeFonctionAsymptotes,
};
