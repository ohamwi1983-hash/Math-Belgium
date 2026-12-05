import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { EcranEnsembleVoie1, EcranListeValeurs, ecranChoixDef, fr } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../../5e-4h/ui5e/retoursFonctions1";
import { LATEX_DOM_F } from "../../../5e-4h/ui5e/formatDomaineDefinition";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceIrr, PhaseIrr } from "./irrationnelles56";

/**
 * 56gen51 `irr-*` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de la copie de 5gen1.
 * Domaine : `EnsembleReelGuideBuilder` (« ℝ (tout) », « ℝ (sauf) », « Intervalle(s) », crochets qui basculent,
 * ±∞ par bouton), consigne de la copie « Exprime le domaine de définition de f en notation ensembliste. » — plus
 * d'ensemble tapé ni de boutons qui insèrent « ∪ », « ∞ ». Valeurs qui annulent : une ligne « x = » par valeur avec
 * « + Ajouter une valeur » (jamais de liste tapée avec « ; »).
 */

/** « Donne les valeurs… » → « Détermine les valeurs… » (verbe du professeur). */
function determine(f: Frag[]): Frag[] {
  return f.map((x, i) => (i === 0 && x.type === "texte" ? { ...x, valeur: x.valeur.replace(/^Donne /, "Détermine ") } : x));
}

export function rendreEcranIrr(ctx: ContexteVoie1<ExerciceIrr, PhaseIrr>) {
  if (ctx.phase === "conditions") return ecranChoixDef(ctx);
  if (ctx.phase === "racines")
    return <EcranListeValeurs ctx={ctx} consigne={fr(determine(ctx.def.consigne(ctx.exercice, "racines")))} label="x" placeholder="ex : 13/7" texteIllisible={MESSAGES_ILLISIBLE_FONCTIONS.nombre} />;
  return <EcranEnsembleVoie1 ctx={ctx} consigne="Exprime le domaine de définition de f en notation ensembliste." prefixApercu={`${LATEX_DOM_F} =`} />;
}
