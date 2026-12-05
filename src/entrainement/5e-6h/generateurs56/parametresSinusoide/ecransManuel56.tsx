import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, l, t } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_TRIG } from "../../../5e-4h/components5e/RetourSaisieTrig";
import type { ExerciceManuel, PhaseManuelEcran } from "./manuel56";
import { APPROCHEE_EXACTE_MANUEL } from "./manuel56";

/**
 * 56gen34 `manuel` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écran de la copie de
 * 5gen8 (`EtapeParametreSinusoide`) : UN paramètre par écran, consigne « Quel(le) est … de cette fonction ? »,
 * aperçu KaTeX au-dessus du champ, étiquette « Amplitude = », « ω = », « T = », « Fréquence = », « φ = », « Φ = »,
 * « b = », placeholders de la copie (`formatParametresSinusoide.ts`, hors tirages : aucun dénominateur 7),
 * message `MESSAGES_ILLISIBLE_TRIG.nombre` de la copie.
 */

const EXACTE = " (valeur exacte)";

const ECRANS: Record<PhaseManuelEcran, { consigne: string; label: string; placeholder: string }> = {
  formeA: { consigne: `Quel est le coefficient A de cette fonction, écrite A sin(ωx + φ) + b ?${EXACTE}`, label: "A =", placeholder: "ex : −sqrt(7)" },
  formeOmega: { consigne: `Quelle est la pulsation ω de cette fonction ?${EXACTE}`, label: "\\omega =", placeholder: "ex : 5pi/7" },
  formePhi: { consigne: `Quel est le déphasage φ de cette fonction ?${EXACTE}`, label: "\\varphi =", placeholder: "ex : -5pi/7" },
  formeB: { consigne: "Quel est le décalage vertical b de cette fonction ?", label: "b =", placeholder: "ex : -7,5" },
  amplitude: { consigne: `Quelle est l'amplitude de cette fonction ?${EXACTE}`, label: "\\text{Amplitude} =", placeholder: "ex : 7/3" },
  periode: { consigne: `Quelle est la période T de cette fonction ?${EXACTE}`, label: "T =", placeholder: "ex : 7pi" },
  frequence: { consigne: `Quelle est la fréquence de cette fonction (nombre de périodes par unité de x) ?${EXACTE}`, label: "\\text{Fréquence} =", placeholder: "ex : 2/7" },
  decalage: { consigne: `Quel est le décalage horizontal Φ de cette fonction ?${EXACTE}`, label: "\\Phi =", placeholder: "ex : 5pi/7" },
};

export function rendreEcranManuel(ctx: ContexteVoie1<ExerciceManuel, PhaseManuelEcran>) {
  const c = ECRANS[ctx.phase];
  return ecranChamps(ctx, {
    consigne: ctx.phase === "formeA" ? [t("Quel est le coefficient A de cette fonction, écrite "), l("A\\sin(\\omega x+\\varphi)+b"), t(` ?${EXACTE}`)] : [t(c.consigne)],
    champs: [{ label: c.label, placeholder: c.placeholder, apercu: true, libelleApercu: c.label.replace(/\\text\{([^}]*)\}/, "$1").replace("\\omega", "ω").replace("\\varphi", "φ").replace("\\Phi", "Φ") }],
    texteIllisible: MESSAGES_ILLISIBLE_TRIG.nombre,
    texteApprochee: APPROCHEE_EXACTE_MANUEL,
  });
}
