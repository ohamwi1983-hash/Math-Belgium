/**
 * Textes d'écran de `64gen16` (6e (4h), « Intégrales et primitives ») : ceux de 6gen23
 * (`6e-6h/ui6e/formatCalculPrimitives.ts`, réexportés tels quels), sauf la consigne et l'aide de l'écran « choix de u et
 * dv » de l'intégration par parties, qui citaient la fonction CYCLOMÉTRIQUE (arctan) — absente du manuel 4h. Les copies
 * 6e (4h) (appli, adaptateur papier, corrigé) importent d'ici ; les 6gen d'origine ne changent pas.
 *
 * Constante d'intégration (14/12/2026) : k en 6e (4h), comme le manuel et le cours (C en 6e (6h)). Tous les textes
 * d'écran repris de 6gen23 passent par `constanteK` (exemples « ex : … + k », rappel « La constante +k est
 * facultative », réponses attendues « F(x) = … + k ») ; « k » au sens d'une fonction constante devient c
 * (`FORMULE_PRIMITIVE_TERME` : « c → cx ») et le coefficient k de l'exponentielle (IPP qui reboucle) devient m, pour
 * que k n'ait jamais deux sens dans un même exercice.
 */
import type { ExerciceCalculPrimitives } from "../../../../6e-6h/core6e/calculPrimitives.types";
import type { PhaseCalculPrimitives } from "../../../../6e-6h/moteur6e/typesCalculPrimitives";
import type { FragmentConsigne } from "../../../../export/genererFeuilleExercices";
import { texte } from "../../../../export/fragmentsDocx";
import type { AideAvecLatex, ChampDef } from "../../../../6e-6h/ui6e/formatCalculPrimitives";
import {
  FORMULE_PRIMITIVE_TERME as FORMULE_PRIMITIVE_TERME_ORIGINE,
  aideNiveau1 as aideNiveau1Origine,
  aideNiveau2 as aideNiveau2Origine,
  blocDonnees as blocDonneesOrigine,
  champsEcran as champsEcranOrigine,
  consigneEcran as consigneEcranOrigine,
  consigneGenerale as consigneGeneraleOrigine,
  etatActuel as etatActuelOrigine,
  formatReponseAttenduePhaseLatex as formatReponseAttenduePhaseLatexOrigine,
} from "../../../../6e-6h/ui6e/formatCalculPrimitives";
import { constanteKProfond } from "../../../commun64/constanteK";

export * from "../../../../6e-6h/ui6e/formatCalculPrimitives";

/** Ordre de choix de u en 6e (4h) : logarithme, polynôme, puis trigonométrique ou exponentielle. */
export const PRIORITE_U_64 = "Pour u, priorité au logarithme, puis au polynôme, et enfin à la fonction trigonométrique ou exponentielle.";

/** Primitives de référence citées dans le corrigé : la fonction constante s'écrit c (« c → cx »), k étant la constante
 * d'intégration en 6e (4h). */
export const FORMULE_PRIMITIVE_TERME: typeof FORMULE_PRIMITIVE_TERME_ORIGINE = { ...FORMULE_PRIMITIVE_TERME_ORIGINE, constante: "c\\to cx" };

/** Les deux autres « k » des aides de 6gen23 : la fonction constante (« k → kx » des primitives immédiates) devient c,
 * le coefficient de l'IPP qui reboucle (« I = … − k I ⟹ (1 + k) I = … ») devient m. */
function sansAutreK(aide: AideAvecLatex): AideAvecLatex {
  if (!aide.latex) return aide;
  return { ...aide, latex: aide.latex.replace(/k\\to kx/g, "c\\to cx").replace(/-k\\,I/g, "-m\\,I").replace(/\(1\+k\)\\,I/g, "(1+m)\\,I") };
}

export function consigneGenerale(exercice: ExerciceCalculPrimitives): FragmentConsigne[] {
  return constanteKProfond(consigneGeneraleOrigine(exercice));
}

export function blocDonnees(exercice: ExerciceCalculPrimitives): string[] {
  return constanteKProfond(blocDonneesOrigine(exercice));
}

export function consigneEcran(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): FragmentConsigne[] {
  if (phase === "dEcran1") return [texte(`Choisis u et dv pour l'intégration par parties (IPP). ${PRIORITE_U_64}`)];
  return constanteKProfond(consigneEcranOrigine(exercice, phase));
}

export function etatActuel(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): string[] | null {
  return constanteKProfond(etatActuelOrigine(exercice, phase));
}

export function champsEcran(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): ChampDef[] {
  return constanteKProfond(champsEcranOrigine(exercice, phase));
}

export function aideNiveau1(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): AideAvecLatex {
  if (phase === "dEcran1") return { texte: "u doit être la partie qui se SIMPLIFIE en la dérivant (ou qui n'a pas de primitive immédiate, comme ln) ; dv est le reste, facile à primitiver.", latex: null };
  return sansAutreK(constanteKProfond(aideNiveau1Origine(exercice, phase)));
}

export function aideNiveau2(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): AideAvecLatex {
  return sansAutreK(constanteKProfond(aideNiveau2Origine(exercice, phase)));
}

export function formatReponseAttenduePhaseLatex(exercice: ExerciceCalculPrimitives, phase: PhaseCalculPrimitives): string[] {
  return constanteKProfond(formatReponseAttenduePhaseLatexOrigine(exercice, phase));
}
