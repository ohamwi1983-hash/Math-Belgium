import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, ecranChoixDef, fr, t } from "../../commun56/ecransVoie1";
import type { FragmentConsigne } from "../../../export/genererFeuilleExercices";
import type { DefinitionEcrans } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { EcranChoixLimites } from "../../../5e-4h/components5e/EcranSaisieLimites";
import { MESSAGES_ILLISIBLE_LIMITES } from "../../../5e-4h/ui5e/retoursLimites";
import type { ExerciceLimiteManuel, PhaseManuel } from "./manuel56";
import { DEFINITION_LIMITE_MANUEL } from "./manuel56";

/**
 * 56gen57 `manuel` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écrans de la copie de 5gen20
 * (`EcranSaisieLimites`, `EcranChoixLimites`).
 * - Forme k ⁄ 0 : « Détermine la limite à gauche, puis la limite à droite. », deux questions à boutons « +∞ » / « −∞ »
 *   (étiquette « lim_{x→a⁻} f(x) = »), une seule tentative (choix fermé), comme l'écran « limites à gauche et à
 *   droite » de 5gen20 — plus de champ ni de boutons qui insèrent « +∞ », « −∞ », « / ».
 * - Limite finie : « Détermine la limite. », champ « lim_{x→a} f(x) = » avec « ex : 13/7 » (exemple de 5gen20).
 * - Substitution, fraction simplifiée : champs « N(a) = », « D(a) = », « f(x) = » (aperçu), « ex : … » ; nature :
 *   boutons d'option en une colonne (phrases longues, comme `EtapeQCMClassique`).
 * Le papier garde `DEFINITION_LIMITE_MANUEL`.
 */

const estK0 = (e: ExerciceLimiteManuel) => {
  const m = DEFINITION_LIMITE_MANUEL.mode(e, "limite");
  return m.type === "champs" && m.champs.length === 2;
};

/** Définition d'ÉCRAN : les limites infinies (forme k ⁄ 0) sont un choix fermé (une tentative), comme dans 5gen20. */
export const DEFINITION_LIMITE_MANUEL_ECRAN: DefinitionEcrans<ExerciceLimiteManuel, PhaseManuel> = {
  ...DEFINITION_LIMITE_MANUEL,
  estChoix: (e, p) => p === "nature" || (p === "limite" && estK0(e)),
};

const INFINIS: { id: string; fragments: FragmentConsigne[] }[] = [
  { id: "+∞", fragments: [{ type: "latex", valeur: "+\\infty" }] },
  { id: "−∞", fragments: [{ type: "latex", valeur: "-\\infty" }] },
];

function champs(ctx: ContexteVoie1<ExerciceLimiteManuel, PhaseManuel>) {
  const m = ctx.def.mode(ctx.exercice, ctx.phase);
  return m.type === "champs" ? m.champs : [];
}

export function rendreEcranLimiteManuel(ctx: ContexteVoie1<ExerciceLimiteManuel, PhaseManuel>) {
  const e = ctx.exercice;
  switch (ctx.phase) {
    case "nature":
      return ecranChoixDef(ctx);
    case "substitution":
      return ecranChamps(ctx, {
        consigne: fr(ctx.def.consigne(e, "substitution")),
        champs: champs(ctx).map((c) => ({ label: c.labelLatex ?? c.label, placeholder: "ex : 13/7" })),
        texteIllisible: MESSAGES_ILLISIBLE_LIMITES.nombre,
      });
    case "simplifiee":
      return ecranChamps(ctx, {
        consigne: fr(ctx.def.consigne(e, "simplifiee")),
        champs: [{ label: "f(x) =", placeholder: "ex : (7x + 1)/(x − 9)", apercu: true, libelleApercu: "f(x) =" }],
        texteIllisible: MESSAGES_ILLISIBLE_LIMITES.expression,
      });
    case "limite":
      if (estK0(e)) {
        const [g, d] = champs(ctx);
        return (
          <EcranChoixLimites<string>
            enTete={ctx.enTete}
            consigne={[t("Détermine la limite à gauche, puis la limite à droite.")]}
            questions={[
              { label: [{ type: "latex", valeur: g!.labelLatex ?? g!.label }], options: INFINIS },
              { label: [{ type: "latex", valeur: d!.labelLatex ?? d!.label }], options: INFINIS },
            ]}
            aides={ctx.aides}
            niveauAide={ctx.niveauAide}
            niveauAideMax={ctx.niveauAideMax}
            onActiverAide={ctx.onActiverAide}
            tentativesUtilisees={ctx.tentativesUtilisees}
            tentativesMax={ctx.tentativesMax}
            onValider={(v) => ctx.valider(v)}
            validation={ctx.validation}
          />
        );
      }
      return ecranChamps(ctx, {
        consigne: [t("Détermine la limite.")],
        champs: champs(ctx).map((c) => ({ label: c.labelLatex ?? c.label, placeholder: "ex : 13/7" })),
        texteIllisible: MESSAGES_ILLISIBLE_LIMITES.limite,
        texteApprochee: MESSAGES_ILLISIBLE_LIMITES.approchee,
      });
  }
}
