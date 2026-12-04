// Copie 5e (6h) de `5e-4h/ui5e/recapitulatifComposeeGraphique.ts` (56gen55 ← 5gen4, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import type { EtatSessionComposeeGraphique } from "../moteur/typesComposeeGraphique";
import type { EntreeRecapitulatif } from "../../../../5e-4h/ui5e/recapitulatif";
import { imageCherchee } from "./formatComposeeGraphique";
import { nombreTypo } from "./composeeGraphiqueGraph";

function formatResultatAttendu(resultatAttendu: number | null): string {
  return resultatAttendu === null ? "n'existe pas" : nombreTypo(resultatAttendu);
}

/**
 * Construit le récapitulatif des questions déjà closes de l'exercice en cours. Contrairement aux
 * générateurs 4e à phases nommées fixes, chaque "étape" ici est une question de
 * `exercice.questions` (nombre variable) — on boucle donc sur `etat.resultatsQuestionsExercice`
 * (déjà accumulé par le moteur, un élément par question close, jamais recalculé) plutôt que sur un
 * ensemble fixe de champs `scoreXxxExercice`.
 */
export function calculerRecapitulatifComposeeGraphique(etat: EtatSessionComposeeGraphique): EntreeRecapitulatif[] {
  return etat.resultatsQuestionsExercice.map((resultat, index) => ({
    libelle: `Question ${index + 1} — ${imageCherchee(resultat.question)}`,
    estLatex: false,
    valeur: formatResultatAttendu(resultat.question.resultatAttendu),
    revele: resultat.revele,
  }));
}
