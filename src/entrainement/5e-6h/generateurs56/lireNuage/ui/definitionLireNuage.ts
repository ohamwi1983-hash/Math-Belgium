// Copie 5e (6h) de `5e-4h/ui5e/definitionLireNuage.ts` (56gen110 ← 5gen76, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceLireNuage } from "../core/lireNuage";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseLireNuage } from "./formatLireNuage";
import { aide1, aide2, bonneOption, consigne, consigneGenerale, explicationChoix, figureEnonce, figureNuageSeul, indiceNuage, libelle, options, phases, recap, reponse } from "./formatLireNuage";
import { diagnostiquer, piege } from "../moteur/verificationLireNuage";
import { correctionDetailleeLireNuage } from "../corrigeDetaille";

/** `5gen76` : choix fermés seulement (une tentative, jugés ✗ / ✓, message ciblé avec la réponse). */
export const DEFINITION_LIRE_NUAGE: DefinitionEcrans<ExerciceLireNuage, PhaseLireNuage> = {
  phases,
  estChoix: () => true,
  mode: (e, p) => ({ type: "choix", options: options(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e, p) => (e.variante === "associer" ? figureNuageSeul(e, indiceNuage(p)) : figureEnonce(e)),
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  diagnostiquer,
  piege,
  piegeChoixRevele: true,
  bonneOption,
  explicationChoix,
  messageIllisible: () => "Choisis une proposition.",
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeLireNuage,
};
