// 64gen24 (6e (4h), « Intégrales et primitives ») — consigne des écrans de `ui6e/formatVolumesRevolution.ts` (6e (6h), partagé,
// IMPORTÉ) avec un seul écart : l'écran 1 de la famille A ne cite plus l'identité cos²x = (1 + cos 2x) ⁄ 2 (la famille A
// trigonométrique est retirée en 6e (4h) et la linéarisation n'est pas au manuel 4h).
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";
import type { ExerciceVolumesRevolution } from "../../../../6e-6h/core6e/volumesRevolution.types";
import type { PhaseVolumesRevolution } from "../../../../6e-6h/moteur6e/typesVolumesRevolution";
import { consigneEcran as consigneEcran66 } from "../../../../6e-6h/ui6e/formatVolumesRevolution";

export function consigneEcran(exercice: ExerciceVolumesRevolution, phase: PhaseVolumesRevolution): FragmentConsigne[] {
  if (exercice.famille === "A" && phase === "aEcran1") return [{ type: "texte", valeur: "Développe et simplifie " }, { type: "latex", valeur: "[f(x)]^2" }, { type: "texte", valeur: "." }];
  return consigneEcran66(exercice, phase);
}
