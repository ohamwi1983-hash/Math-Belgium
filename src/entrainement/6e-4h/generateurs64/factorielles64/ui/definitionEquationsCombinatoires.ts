// Copie 6e (4h) de `6e-6h/ui6e/definitionEquationsCombinatoires.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice101, Phase101 } from "../core/equationsCombinatoires";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { aide1_101, aide2_101, champs101, consigne101, consigneGenerale101, libelle101, messageIllisible101, phases101, recap101, reponse101 } from "./formatEquationsCombinatoires";
import { aReprendre101, diagnostiquer101, piege101 } from "../moteur/verificationEquationsCombinatoires";
import { correctionDetaillee101 } from "../corrigeDetaille";

/** `64gen72` sur le socle d'écrans partagé : polynôme (aperçu KaTeX ; forme de départ « à reprendre » sans tentative),
 * puis la valeur du quotient numérique (un champ ; « 9!/7! » recopié « à reprendre » sans tentative). Deux écrans à
 * champ, trois tentatives chacun. */
export const DEFINITION_101: DefinitionEcrans<Exercice101, Phase101> = {
  phases: phases101,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs101(e, p) }),
  libelle: libelle101,
  consigneGenerale: consigneGenerale101,
  consigne: consigne101,
  aide1: aide1_101,
  aide2: aide2_101,
  diagnostiquer: diagnostiquer101,
  aReprendre: aReprendre101,
  piege: piege101,
  messageIllisible: messageIllisible101,
  reponseAttendue: reponse101,
  recap: recap101,
  correction: correctionDetaillee101,
};
