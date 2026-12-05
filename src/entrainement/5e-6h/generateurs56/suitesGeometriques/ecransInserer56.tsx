import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { ecranChamps, fr } from "../../commun56/ecransVoie1";
import { AidesTrig } from "../../../5e-4h/components5e/RetourSaisieTrig";
import { MESSAGES_ILLISIBLE_FONCTIONS } from "../../../5e-4h/ui5e/retoursFonctions1";
import { EtapeTrouverQ } from "./composants/EtapeTrouverQ";
import type { ExerciceInserer, PhaseInserer } from "./inserer";

/**
 * 56gen2 `inserer` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : la famille passe
 * par les écrans de la copie de 5gen15. Raisons : `EtapeTrouverQ` (« q = », « + Ajouter une autre valeur »,
 * « q₁ = », « q₂ = », « × ») au lieu d'une liste tapée avec « ; » ; nombres : un champ « étiquette = »
 * avec « ex : 13/7 » (exemple de la copie, hors tirages : dénominateurs des tirages = puissances de 2 et 3).
 */

const EX = "ex : 13/7";

export function rendreEcranInserer(ctx: ContexteVoie1<ExerciceInserer, PhaseInserer>) {
  const e = ctx.exercice;
  if (ctx.phase === "puissance") {
    return ecranChamps(ctx, {
      consigne: fr(ctx.def.consigne(e, "puissance")),
      champs: [{ label: `q^{${e.k + 1}} =`, placeholder: EX }],
      texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
    });
  }
  if (ctx.phase === "raisons") {
    // Les valeurs de q (une ligne chacune) sont transmises au moteur comme une liste, lue par `lireListe56`.
    const versMoteur = (v: string[]) => [v.join(" ; ")];
    return (
      <EtapeTrouverQ
        exercice={undefined as never}
        surMesure={{
          enTete: ctx.enTete,
          consigne: "Détermine la ou les valeurs possibles de la raison q.",
          aides: <AidesTrig niveauAide={ctx.niveauAide} aides={ctx.aides} />,
          illisible: (v) => ctx.illisible(versMoteur(v)),
          texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
          cible: (v) => ctx.cible(versMoteur(v)),
        }}
        tentativesUtilisees={ctx.tentativesUtilisees}
        tentativesMax={ctx.tentativesMax}
        niveauAide={ctx.niveauAide}
        niveauAideMax={ctx.niveauAideMax}
        onActiverAide={ctx.onActiverAide}
        onValider={(v) => ctx.valider(versMoteur(v))}
        validation={ctx.validation}
      />
    );
  }
  return ecranChamps(ctx, {
    consigne: fr(ctx.def.consigne(e, "termes")),
    champs: Array.from({ length: e.k }, (_, i) => ({ label: `u_{${i + 2}} =`, placeholder: EX })),
    texteIllisible: MESSAGES_ILLISIBLE_FONCTIONS.nombre,
  });
}
