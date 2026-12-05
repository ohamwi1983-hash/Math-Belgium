import type { ExerciceDetectiveCyclo } from "../core6e/detectiveCyclometriques.types";
import type { DefinitionEcrans } from "./ecransExp.types";
import { avecEnsemblesConstruits } from "../../5e-4h/ui5e/ensembleGuideTexte";
import { lireBorne } from "../moteur6e/lectureCycloLotG";
import type { PhaseDetectiveCyclo } from "./formatDetectiveCyclometriques";
import { aide1, aide2, champs, consigne, consigneGenerale, explicationChoix, libelle, messageIllisible, optionsErreur, optionsLigne, PHASES, recap, reponse } from "./formatDetectiveCyclometriques";
import { copie } from "../moteur6e/modeleDetectiveCyclometriques";
import { approchee, diagnostiquer, piege } from "../moteur6e/verificationDetectiveCyclometriques";
import { correctionDetailleeDetectiveCyclo } from "../generateurs6e/detectiveCyclometriques/corrigeDetaille";

/** `6gen152` : ligne fausse (choix), erreur (choix), correction (champs, ou intervalle). */
const DEFINITION_DETECTIVE_CYCLO_LIGNES: DefinitionEcrans<ExerciceDetectiveCyclo, PhaseDetectiveCyclo> = {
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
  correction: correctionDetailleeDetectiveCyclo,
  // Socle 5e (lot 3 de la saisie) : comportement de l'ancienne copie 6e gardé (deux niveaux d'aide sur un choix fermé,
  // message ciblé affiché avec la réponse révélée d'un choix faux).
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
};

/** Lot 3 de la saisie : l'intervalle corrigé est CONSTRUIT avec le constructeur du professeur (`EnsembleReelGuideBuilder`, bornes exactes), puis
 * convertis en lignes d'intervalles pour la vérification d'origine (le papier ne lit pas la définition). */
export const DEFINITION_DETECTIVE_CYCLO = avecEnsemblesConstruits(DEFINITION_DETECTIVE_CYCLO_LIGNES, (e, p) => (p === "correction" && copie(e).valeurs[0].genre === "intervalle" ? copie(e).valeurs[0].labelLatex ?? "S=" : null), { evaluer: lireBorne });

