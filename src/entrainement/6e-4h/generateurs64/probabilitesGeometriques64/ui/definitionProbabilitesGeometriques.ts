// Copie 6e (4h) de `6e-6h/ui6e/definitionProbabilitesGeometriques.ts` (64gen62 ← 6gen162, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceProbaGeo, PhaseProbaGeo } from "../../../../6e-6h/core6e/probabilitesGeometriques";
import type { DefinitionEcrans } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, phases, recap, reponse } from "./formatProbabilitesGeometriques";
import { figureProbaGeo } from "./figureProbabilitesGeometriques";
import { approchee, diagnostiquer, piege } from "../../../../6e-6h/moteur6e/verificationProbabilitesGeometriques";
import { correctionDetailleeProbaGeo } from "../corrigeDetaille";

/** `6gen162` sur le socle d'écrans partagé : deux ou trois champs (aire / longueur totale, zone,
 * probabilité ou rayon), trois tentatives chacun ; la figure reste sous l'énoncé à chaque écran. */
export const DEFINITION_PROBA_GEO: DefinitionEcrans<ExerciceProbaGeo, PhaseProbaGeo> = {
  phases,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  figure: (e) => figureProbaGeo(e),
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeProbaGeo,
};
