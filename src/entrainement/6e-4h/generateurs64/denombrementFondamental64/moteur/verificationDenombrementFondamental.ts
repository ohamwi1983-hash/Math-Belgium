// Copie 6e (4h) de `6e-6h/moteur6e/verificationDenombrementFondamental.ts` (64gen70 ← 6gen43, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceDenombrementFondamental } from "../core/denombrementFondamental.types";
import { diagnostiquerAttentes } from "../../../../6e-6h/moteur6e/attentesCombinatoire";
import type { Attente } from "../../../../6e-6h/moteur6e/attentesCombinatoire";
import type { DefinitionSession } from "../../../../6e-6h/moteur6e/sessionCombinatoire";
import { estChoixDenombrementFondamental, phasesPourExercice } from "./typesDenombrementFondamental";
import type { PhaseDenombrementFondamental } from "./typesDenombrementFondamental";

/**
 * Vérification de `6gen43` : ce qu'attend chaque champ (lecture commune `saisieCombinatoire` :
 * « 249 900 », « 9 × 8 × 7 », « 6! », « C(10 ; 3) » lus pareil partout — audit, G9 et § 2 n° 19).
 */

const entier = (cible: number): Attente => ({ nature: "entier", cible });

export function attentesDenombrementFondamental(e: ExerciceDenombrementFondamental, p: PhaseDenombrementFondamental): Attente[] {
  switch (e.famille) {
    case "A": {
      const i = Number(p.slice(1)) - 1;
      return (e.valeursEcrans[i] ?? []).map(entier);
    }
    case "B":
      return [entier(e.diagonales)];
    case "C":
      return p === "c1" ? [{ choix: e.formule }] : [entier(e.resultat)];
    case "D":
      if (p === "d1") return [entier(e.nombreUnites)];
      if (p === "d2") return [entier(e.arrangementsBlocs)];
      return [entier(e.resultatFinal)];
  }
}

export const DEFINITION_6GEN43: DefinitionSession<ExerciceDenombrementFondamental, PhaseDenombrementFondamental> = {
  phases: phasesPourExercice,
  estChoix: estChoixDenombrementFondamental,
  diagnostiquer: (e, p, valeurs) => diagnostiquerAttentes(attentesDenombrementFondamental(e, p), valeurs),
};
