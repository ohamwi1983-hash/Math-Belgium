import type { ExerciceEtudeCyclo } from "../core6e/etudeCyclometrique";
import type { DefinitionEcrans } from "../../5e-4h/ui5e/ecransTrigo.types";
import { avecEnsemblesConstruits } from "../../5e-4h/ui5e/ensembleGuideTexte";
import { lireBorne } from "../moteur6e/lectureCycloLotG";
import type { PhaseEtudeCyclo } from "./formatEtudeCyclometrique";
import { PHASES_ETUDE, aide1, aide2, champs, consigne, consigneGenerale, libelle, messageIllisible, options, recap, reponse } from "./formatEtudeCyclometrique";
import { approchee, diagnostiquer, explicationChoix, piege } from "../moteur6e/verificationEtudeCyclometrique";
import { correctionDetailleeEtudeCyclo } from "../generateurs6e/etudeCyclometrique/corrigeDetaille";

/** `6gen157` sur le socle d'écrans partagé : domaine (intervalles), dérivée (expression), zéros (liste),
 * variations (choix fermé, une tentative), valeurs du tableau (champs exacts). */
const DEFINITION_LIGNES: DefinitionEcrans<ExerciceEtudeCyclo, PhaseEtudeCyclo> = {
  phases: () => PHASES_ETUDE,
  estChoix: (_e, p) => p === "variations",
  mode: (e, p) => {
    if (p === "domaine") return { type: "intervalles", variable: "x" };
    if (p === "variations") return { type: "choix", options: options(e) };
    return { type: "champs", champs: champs(e, p) };
  },
  libelle,
  consigneGenerale,
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege,
  messageIllisible,
  reponseAttendue: reponse,
  recap,
  aidesChoixDeuxNiveaux: true,
  explicationChoix,
  correction: correctionDetailleeEtudeCyclo,
};

/** Lot 3 de la saisie : le domaine est CONSTRUIT avec le constructeur du professeur (bornes exactes), converti en lignes
 * pour la vérification d'origine. */
export const DEFINITION_ETUDE_CYCLO = avecEnsemblesConstruits(DEFINITION_LIGNES, (_e, p) => (p === "domaine" ? "\\operatorname{dom} f=" : null), { evaluer: lireBorne });
