import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { APPROCHEE_PI, ecranChamps, fr } from "../../commun56/ecransVoie1";
import { MESSAGES_ILLISIBLE_TRIG } from "../../../5e-4h/components5e/RetourSaisieTrig";
import type { ExerciceDegres, PhaseDegres } from "./degres56";
import { grandeur } from "./degres56";

/**
 * 56gen30 `degres`, `partage` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de
 * la copie de 5gen6 (`EtapeConversionArcSecteur` / `EtapeQuantiteArcSecteur`) : étiquette « θ (degrés) = »,
 * « θ (radians) = », « s = », « A = » à gauche du champ, unité dans l'étiquette, placeholders de la copie
 * (« ex : 37,5 », « ex : π/50 ou pi/50 », « ex : 1,5 » : hors tirages), messages `MESSAGES_ILLISIBLE_TRIG` de la copie.
 */

function champ(e: ExerciceDegres, p: PhaseDegres): { label: string; placeholder: string; message: string } {
  if (p === "angleDeg") return { label: "\\theta\\ (\\text{degrés}) =", placeholder: "ex : 37,5", message: MESSAGES_ILLISIBLE_TRIG.angleDeg };
  if (p === "angleRad") return { label: "\\theta\\ (\\text{radians}) =", placeholder: "ex : π/50 ou pi/50", message: MESSAGES_ILLISIBLE_TRIG.angleRad };
  if (p === "arc") return { label: "s\\ (\\text{cm}) =", placeholder: "ex : π/50 ou pi/50", message: MESSAGES_ILLISIBLE_TRIG.longueur };
  if (p === "aire") return { label: "A\\ (\\text{cm}^2) =", placeholder: "ex : π/50 ou pi/50", message: MESSAGES_ILLISIBLE_TRIG.aire };
  const g = grandeur(e, p);
  const aire = g.unite === "cm²";
  const rayon = e.forme === "deuxRayons";
  return {
    label: `${g.sym}\\ (\\text{${aire ? "cm}^2" : "cm}"}) =`,
    placeholder: rayon ? "ex : 1,5" : "ex : π/50 ou pi/50",
    message: aire ? MESSAGES_ILLISIBLE_TRIG.aire : MESSAGES_ILLISIBLE_TRIG.longueur,
  };
}

export function rendreEcranDegres(ctx: ContexteVoie1<ExerciceDegres, PhaseDegres>) {
  const { exercice: e, phase: p } = ctx;
  const c = champ(e, p);
  return ecranChamps(ctx, {
    consigne: p === "angleRad" ? [{ type: "texte", valeur: "Calcule cet angle en radians (valeur exacte)." }] : fr(ctx.def.consigne(e, p)),
    champs: [{ label: c.label, placeholder: c.placeholder }],
    texteIllisible: c.message,
    texteApprochee: APPROCHEE_PI,
  });
}
