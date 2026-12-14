// Copie 6e (4h) de `src/entrainement/6e-6h/ui6e/definitionDetectiveExponentielles.ts` (64gen14, « Fonctions exponentielles et logarithmes »).
import type { ExerciceDetectiveExp } from "../core6e/detectiveExponentielles.types";
import type { DefinitionEcrans } from "../../../../6e-6h/ui6e/ecransExp.types";
import { avecEnsemblesConstruits } from "../../../../5e-4h/ui5e/ensembleGuideTexte";
import { lireBorne } from "../../../../6e-6h/moteur6e/lectureCycloLotG";
import type { PhaseDetectiveExp } from "./formatDetectiveExponentielles";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsErreur, optionsLigne, PHASES, recap, reponse } from "./formatDetectiveExponentielles";
import { copie } from "../moteur6e/modeleDetectiveExponentielles";
import { approchee, diagnostiquer, piege } from "../moteur6e/verificationDetectiveExponentielles";
import { correctionDetailleeDetectiveExp } from "../generateurs6e/detectiveExponentielles/corrigeDetaille";

/** 6gen144 : ligne fausse (choix), erreur (choix), correction (champs, ou intervalle pour l'inéquation). */
const DEFINITION_DETECTIVE_EXP_LIGNES: DefinitionEcrans<ExerciceDetectiveExp, PhaseDetectiveExp> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p !== "correction",
  mode: (e, p) => {
    if (p === "ligne") return { type: "choix", options: optionsLigne(e) };
    if (p === "erreur") return { type: "choix", options: optionsErreur(e) };
    if (copie(e).valeurs[0].genre === "intervalle") return { type: "intervalles", variable: "x" };
    return { type: "champs", champs: champs(e) };
  },
  libelle,
  consigneGenerale,
  tableau: (e) => copie(e).tableau ?? null,
  copie: (e, p) => ({ lignes: copie(e).lignes, signalee: p === "ligne" ? null : copie(e).ligneFausse }),
  consigne,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  approchee,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  explicationChoix,
  correction: correctionDetailleeDetectiveExp,
  // Socle 5e (lot 3 de la saisie) : comportement de l'ancienne copie 6e gardé (deux niveaux d'aide sur un choix fermé,
  // message ciblé affiché avec la réponse révélée d'un choix faux).
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
};

/** Lot 3 de la saisie : l'intervalle corrigé est CONSTRUIT avec le constructeur du professeur (`EnsembleReelGuideBuilder`, bornes exactes), puis
 * convertis en lignes d'intervalles pour la vérification d'origine (le papier ne lit pas la définition). */
export const DEFINITION_DETECTIVE_EXP = avecEnsemblesConstruits(DEFINITION_DETECTIVE_EXP_LIGNES, (e, p) => (p === "correction" && copie(e).valeurs[0].genre === "intervalle" ? copie(e).valeurs[0].labelLatex ?? "S=" : null), { evaluer: lireBorne });

