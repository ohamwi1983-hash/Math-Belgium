import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { APPROCHEE_PI, ecranChamps, fr, l, t } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_TRIG } from "../../../5e-4h/components5e/RetourSaisieTrig";
import type { ExerciceInscrit, PhaseInscrit } from "./inscrit56";

/**
 * 56gen31 `inscrit` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de la copie
 * de 5gen7 (`EtapeEcranUnChampPolygone`, `EtapeCercleEntier`) : placeholder de la copie « ex : 7π/11 » (hors
 * tirages : θ = 2π/n avec n = 8, 10, 12), étiquette « … = » à gauche du champ, unité dans l'étiquette, messages
 * `MESSAGES_ILLISIBLE_TRIG` de la copie.
 */

const EX = "ex : 7π/11 ou 7pi/11";

export function rendreEcranInscrit(ctx: ContexteVoie1<ExerciceInscrit, PhaseInscrit>) {
  const { exercice: e, phase: p } = ctx;
  if (p === "angle")
    return ecranChamps(ctx, {
      consigne: [t("Calcule la mesure exacte de l'angle au centre "), l("\\widehat{AOB}"), t(", en radians.")],
      champs: [{ label: "\\widehat{AOB}\\ (\\text{radians}) =", placeholder: EX }],
      texteIllisible: MESSAGES_ILLISIBLE_TRIG.angleRad,
      texteApprochee: APPROCHEE_PI,
    });
  const c =
    p === "arc"
      ? { label: "s\\ (\\text{cm}) =", message: MESSAGES_ILLISIBLE_TRIG.longueur }
      : p === "triangle"
        ? { label: "\\mathcal{A}_{AOB}\\ (\\text{cm}^2) =", message: MESSAGES_ILLISIBLE_TRIG.aire }
        : { label: "\\mathcal{A}\\ (\\text{cm}^2) =", message: MESSAGES_ILLISIBLE_TRIG.aire };
  return ecranChamps(ctx, {
    consigne: fr(ctx.def.consigne(e, p)),
    champs: [{ label: c.label, placeholder: EX }],
    texteIllisible: c.message,
  });
}
