import type { ExerciceRestreindre } from "../core6e/restreindreInverser";
import type { DefinitionEcrans } from "../../5e-4h/ui5e/ecransTrigo.types";
import { avecEnsemblesConstruits } from "../../5e-4h/ui5e/ensembleGuideTexte";
import { lireBorne } from "../moteur6e/lectureCycloLotG";
import type { PhaseRestreindre } from "./formatRestreindreInverser";
import { aide1, aide2, champs, consigne, consigneGenerale, figure, libelle, messageIllisible, phases, recap, reponse } from "./formatRestreindreInverser";
import { approchee, diagnostiquer, piege } from "../moteur6e/verificationRestreindreInverser";
import { correctionDetailleeRestreindre } from "../generateurs6e/restreindreInverser/corrigeDetaille";

/** `6gen159` sur le socle d'écrans partagé : restriction (intervalles), domaine de g ou g(y₀), puis
 * l'expression de g (aperçu KaTeX). Figure : courbe de f, x₀ marqué. */
const DEFINITION_RESTREINDRE_LIGNES: DefinitionEcrans<ExerciceRestreindre, PhaseRestreindre> = {
  phases,
  estChoix: () => false,
  mode: (e, p) =>
    p === "intervalle" || p === "image"
      ? { type: "intervalles", variable: p === "intervalle" ? "x" : "y" }
      : { type: "champs", champs: champs(e, p) },
  libelle,
  consigneGenerale,
  figure: (e) => figure(e, "ecran"),
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeRestreindre,
};

/** Lot 3 de la saisie : l'intervalle de restriction et le domaine de g sont CONSTRUITS avec le constructeur du professeur (`EnsembleReelGuideBuilder`, bornes exactes), puis
 * convertis en lignes d'intervalles pour la vérification d'origine (le papier ne lit pas la définition). */
export const DEFINITION_RESTREINDRE = avecEnsemblesConstruits(DEFINITION_RESTREINDRE_LIGNES, (_e, p) => (p === "intervalle" ? "I=" : p === "image" ? "\\mathrm{dom}\\,g=" : null), { evaluer: lireBorne });

