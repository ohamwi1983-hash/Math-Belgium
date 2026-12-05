// Copie 5e (6h) de `5e-4h/ui5e/definitionRelevesSinusoide.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceRelevesSinusoide } from "../core/relevesSinusoide";
import type { DefinitionEcrans, Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { scinderDefinition } from "../../../commun56/scissionEcrans56";
import type { PhaseReleves } from "./formatRelevesSinusoide";
import { aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, phasesReleves, recap, reponse, tableau } from "./formatRelevesSinusoide";
import { diagnostiquer, piege } from "../moteur/verificationRelevesSinusoide";
import { correctionDetailleeRelevesSinusoide } from "../corrigeDetaille";

/** Écrans : lecture (max, min, T), A, b, ω, φ (modèle), prévision ; écart tableau − modèle pour Uccle et la marée
 * des douzièmes. Le tableau des relevés pour le papier (`tableauHtml`) reste celui de la 4h (importé). */
export const DEFINITION_RELEVES_SINUSOIDE: DefinitionEcrans<ExerciceRelevesSinusoide, PhaseReleves> = {
  phases: phasesReleves,
  estChoix: () => false,
  mode: (e, p) => ({ type: "champs", champs: champs(e, p) }),
  libelle,
  consigneGenerale,
  tableau,
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  correction: correctionDetailleeRelevesSinusoide,
};

const CONSIGNES_PARAMETRES: Frag[][] = [
  [tx("Calcule l'amplitude "), lx("A"), tx(".")],
  [tx("Calcule le décalage vertical "), lx("b"), tx(".")],
  [tx("Calcule la pulsation "), lx("\\omega"), tx(" (valeur exacte ou arrondie à quatre décimales).")],
];

/**
 * Définition d'ÉCRAN de `56gen41` (lot 3 de la saisie, décision du professeur du 05/12/2026 : UN paramètre de sinusoïde par
 * écran, comme 5gen8 / 5gen13, et comme sa base 4h) : A, puis b, puis ω. Le papier et les `?code=` gardent `DEFINITION_RELEVES_SINUSOIDE`.
 */
export const DEFINITION_RELEVES_SINUSOIDE_ECRAN = scinderDefinition<ExerciceRelevesSinusoide, PhaseReleves>(
  DEFINITION_RELEVES_SINUSOIDE,
  (e, p, i) => (p === "parametres" ? ["Amplitude A", "Décalage vertical b", "Pulsation ω"][i] : DEFINITION_RELEVES_SINUSOIDE.libelle(e, p)),
  { consigne: (_e, p, i) => (p === "parametres" ? CONSIGNES_PARAMETRES[i] : null) },
  ["parametres"],
);
