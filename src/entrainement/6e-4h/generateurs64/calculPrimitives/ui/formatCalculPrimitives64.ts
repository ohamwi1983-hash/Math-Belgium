/**
 * Textes d'écran de `64gen16` (6e (4h), « Intégrales et primitives ») : ceux de 6gen23
 * (`6e-6h/ui6e/formatCalculPrimitives.ts`, réexportés tels quels), sauf la consigne et l'aide de l'écran « choix de u et
 * dv » de l'intégration par parties, qui citaient la fonction CYCLOMÉTRIQUE (arctan) — absente du manuel 4h. Les copies
 * 6e (4h) (appli, adaptateur papier, corrigé) importent d'ici ; les 6gen d'origine ne changent pas.
 */
import type { ExerciceCalculPrimitives } from "../../../../6e-6h/core6e/calculPrimitives.types";
import type { PhaseCalculPrimitives } from "../../../../6e-6h/moteur6e/typesCalculPrimitives";
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";
import { texte } from "../../../../export/fragmentsDocx";
import { aideNiveau1 as aideNiveau1Origine, consigneEcran as consigneEcranOrigine } from "../../../../6e-6h/ui6e/formatCalculPrimitives";

export * from "../../../../6e-6h/ui6e/formatCalculPrimitives";

/** Ordre de choix de u en 6e (4h) : logarithme, polynôme, puis trigonométrique ou exponentielle. */
export const PRIORITE_U_64 = "Pour u, priorité au logarithme, puis au polynôme, et enfin à la fonction trigonométrique ou exponentielle.";

export function consigneEcran(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): FragmentConsigne[] {
  if (phase === "dEcran1") return [texte(`Choisis u et dv pour l'intégration par parties (IPP). ${PRIORITE_U_64}`)];
  return consigneEcranOrigine(exercice, phase);
}

export function aideNiveau1(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): ReturnType<typeof aideNiveau1Origine> {
  if (phase === "dEcran1") return { texte: "u doit être la partie qui se SIMPLIFIE en la dérivant (ou qui n'a pas de primitive immédiate, comme ln) ; dv est le reste, facile à primitiver.", latex: null };
  return aideNiveau1Origine(exercice, phase);
}
