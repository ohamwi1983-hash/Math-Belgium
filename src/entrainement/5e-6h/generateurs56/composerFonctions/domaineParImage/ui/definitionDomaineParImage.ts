// Copie 5e (6h) de `5e-4h/ui5e/definitionDomaineParImage.ts` (variante « domaine par l'image » de 56gen54 ← 5gen62, chantier D1 « Limites et asymptotes » du 04/12/2026) — renvois au cours de la 5e (6h).
import type { ExerciceDomaineParImage } from "../../../../../5e-4h/core5e/domaineParImage";
import type { DefinitionEcrans } from "../../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseDomaineParImage } from "./formatDomaineParImage";
import { aide1, aide2, consigne, consigneGenerale, libelle, messageIllisible, MODE_ENSEMBLE, phases, recap, reponse } from "./formatDomaineParImage";
import { aReprendre, diagnostiquer, piege } from "../moteur/verificationDomaineParImage";
import { correctionDetailleeDomaineParImage } from "../corrigeDetaille";

/** `5gen62` : quatre écrans d'ensemble (Im g, dom f, Im g ∩ dom f, dom(f∘g)), bouton ∅ toujours
 * présent (le domaine vide n'est jamais trahi par l'écran). */
export const DEFINITION_DOMAINE_PAR_IMAGE: DefinitionEcrans<ExerciceDomaineParImage, PhaseDomaineParImage> = {
  phases,
  estChoix: () => false,
  mode: () => MODE_ENSEMBLE,
  libelle,
  consigneGenerale,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  aReprendre,
  piege,
  messageIllisible: () => messageIllisible(),
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeDomaineParImage,
};
