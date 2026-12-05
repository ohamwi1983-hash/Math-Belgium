import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { APPROCHEE_PI, ecranChamps, fr, l, t } from "../../commun56/ecransVoie1";
import type { FragmentConsigne } from "../../../export/genererFeuilleExercices";
import { MESSAGES_ILLISIBLE_TRIG } from "../../../5e-4h/components5e/RetourSaisieTrig";
import type { ExerciceOscillo, PhaseOscillo } from "./variantes56";

/**
 * 56gen36 `oscillogramme` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écran de la copie
 * de 5gen9 (`EtapeParametreSinusoideGraphique`) : une grandeur par écran, consigne « Quel(le) est … ? », aperçu
 * KaTeX au-dessus du champ, étiquette « … = » à gauche (unité dans l'étiquette), placeholder EXEMPLE hors tirages
 * (Uₘₐₓ ∈ {0,5 ; 1 ; … ; 15}, T ∈ {4, 8, 16, 20} ms, f ∈ {50 ; 62,5 ; 125 ; 250} Hz, Φ multiple de 0,5 ms sans
 * ±3,5, φ de dénominateur 1, 2 ou 4), message `MESSAGES_ILLISIBLE_TRIG.nombre` de la copie.
 */

const ECRANS: Record<PhaseOscillo, { consigne: FragmentConsigne[] | null; label: string; apercu: string; placeholder: string }> = {
  umax: { consigne: [t("Quelle est la tension maximale "), l("U_{\\max}"), t(" de cette tension, en volts ?")], label: "U_{\\max}\\ (\\text{V}) =", apercu: "Umax (V) =", placeholder: "ex : 7/3" },
  periode: { consigne: [t("Quelle est la période T de cette tension, en millisecondes ?")], label: "T\\ (\\text{ms}) =", apercu: "T (ms) =", placeholder: "ex : 7,5" },
  frequence: { consigne: [t("Quelle est la fréquence de cette tension, en hertz (nombre de périodes par seconde) ?")], label: "\\text{Fréquence}\\ (\\text{Hz}) =", apercu: "Fréquence (Hz) =", placeholder: "ex : 70" },
  decalage: {
    consigne: [t("Quel est le décalage horizontal "), l("\\Phi"), t(" de cette tension, c'est-à-dire l'instant (en ms) le plus proche de 0 où la courbe traverse l'axe en montant ?")],
    label: "\\Phi\\ (\\text{ms}) =",
    apercu: "Φ (ms) =",
    placeholder: "ex : −3,5",
  },
  phi: { consigne: null, label: "\\varphi =", apercu: "φ =", placeholder: "ex : -5pi/7" },
};

export function rendreEcranOscillo(ctx: ContexteVoie1<ExerciceOscillo, PhaseOscillo>) {
  const c = ECRANS[ctx.phase];
  return ecranChamps(ctx, {
    consigne: c.consigne ?? fr(ctx.def.consigne(ctx.exercice, ctx.phase)),
    champs: [{ label: c.label, placeholder: c.placeholder, apercu: true, libelleApercu: c.apercu }],
    texteIllisible: MESSAGES_ILLISIBLE_TRIG.nombre,
    texteApprochee: APPROCHEE_PI,
  });
}
