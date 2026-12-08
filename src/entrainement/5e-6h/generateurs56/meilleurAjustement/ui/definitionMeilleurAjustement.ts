// Copie 5e (6h) de `5e-4h/ui5e/definitionMeilleurAjustement.ts` (56gen113 ← 5gen79, chapitre « Statistique à deux variables » du 08/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceMeilleurAjustement } from "../core/meilleurAjustement";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { PhaseMeilleur } from "./formatMeilleurAjustement";
import {
  aide1,
  aide2,
  bonneRepere,
  bonneVerdict,
  champs,
  consigne,
  consigneGenerale,
  explicationChoix,
  figure,
  libelle,
  messageIllisible,
  optionsRepere,
  optionsVerdict,
  phases,
  recap,
  reponse,
  tableau,
} from "./formatMeilleurAjustement";
import { approchee, diagnostiquer, piege } from "../moteur/verificationMeilleurAjustement";
import { correctionDetailleeMeilleurAjustement } from "../corrigeDetaille";

/** `5gen79` : deux droites (écart, S₁, S₂, verdict), Mayer ou moindres carrés (G, S₁, S₂, verdict), point aberrant. */
export const DEFINITION_MEILLEUR_AJUSTEMENT: DefinitionEcrans<ExerciceMeilleurAjustement, PhaseMeilleur> = {
  phases,
  estChoix: (_e, p) => p === "verdict" || p === "repere",
  mode: (e, p) => {
    if (p === "verdict") return { type: "choix", options: optionsVerdict(e) };
    if (p === "repere") return { type: "choix", options: optionsRepere(e) };
    return { type: "champs", champs: champs(e, p) };
  },
  libelle,
  consigneGenerale,
  tableau,
  figure,
  consigne,
  aide1,
  aide2,
  aidesChoixDeuxNiveaux: true,
  approchee,
  diagnostiquer,
  piege,
  bonneOption: (e, p) => (p === "repere" ? bonneRepere(e) : bonneVerdict(e)),
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeMeilleurAjustement,
  apercuEnonce: (e) =>
    e.variante === "aberrant" ? [tx(`${e.points.length} relevés, un point aberrant`)] : [tx(`${e.points.length} points, droites `), lx("d_1"), tx(" et "), lx("d_2")],
};
