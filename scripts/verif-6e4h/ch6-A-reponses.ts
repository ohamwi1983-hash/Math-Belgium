/* Plan de réponses justes de 64gen70–75 pour des `?code=` (Playwright, `ch6-A-verif.mjs`) : node reponses.cjs <id> <code,code,…>
 * → JSON { code: { phase: { type: "choix", option, fausse } | { type: "champs", valeurs, exemple } } }. Réponses recalculées par
 * les solveurs INDÉPENDANTS (`ch6-A-solveurs.ts`) ; ordre des options et nombre de champs lus dans les textes de l'écran. */
import { decoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { solveur70, solveur71, solveur72, solveur73, solveur74, solveur75 } from "./ch6-A-solveurs";
import type { Reponses } from "./ch6-A-solveurs";
import { avecExemples } from "@src/entrainement/6e-4h/commun64/exemplesCombinatoire64";
import { CATALOGUE_VARIANTES as K70, construireAvecVarianteId as V70, genererExerciceDenombrementFondamental as L70 } from "@src/entrainement/6e-4h/generateurs64/denombrementFondamental64";
import { DEFINITION_6GEN43 } from "@src/entrainement/6e-4h/generateurs64/denombrementFondamental64/moteur/verificationDenombrementFondamental";
import { FORMAT_6GEN43 } from "@src/entrainement/6e-4h/generateurs64/denombrementFondamental64/ui/formatDenombrementFondamental";
import { CATALOGUE_VARIANTES as K75, construireAvecVarianteId as V75, genererExerciceDenombrementCombine as L75 } from "@src/entrainement/6e-4h/generateurs64/selectionsContraintes64";
import { DEFINITION_6GEN44 } from "@src/entrainement/6e-4h/generateurs64/selectionsContraintes64/moteur/verificationDenombrementCombine";
import { FORMAT_6GEN44 } from "@src/entrainement/6e-4h/generateurs64/selectionsContraintes64/ui/formatDenombrementCombine";
import { CATALOGUE_100, construireAvecVariante100, genererExercice100 } from "@src/entrainement/6e-4h/generateurs64/quelleFormule64";
import { DEFINITION_100 } from "@src/entrainement/6e-4h/generateurs64/quelleFormule64/ui/definitionQuelleFormule";
import { CATALOGUE_101, construireAvecVariante101, genererExercice101 } from "@src/entrainement/6e-4h/generateurs64/factorielles64";
import { DEFINITION_101 } from "@src/entrainement/6e-4h/generateurs64/factorielles64/ui/definitionEquationsCombinatoires";
import { CATALOGUE_103, construireAvecVariante103, genererExercice103 } from "@src/entrainement/6e-4h/generateurs64/anagrammesContraintes64";
import { DEFINITION_103 } from "@src/entrainement/6e-4h/generateurs64/anagrammesContraintes64/ui/definitionAnagrammesContraintes";
import { CATALOGUE_VARIANTES as K74, construireAvecVariante as V74, genererExerciceAMU } from "@src/entrainement/6e-4h/generateurs64/auMoinsUnComplement64";
import { DEFINITION_AMU } from "@src/entrainement/6e-4h/generateurs64/auMoinsUnComplement64/ui/formatAuMoinsUnComplement";

interface Gen {
  catalogue: { id: string }[];
  libre: () => unknown;
  variante: (id: string) => unknown;
  phases: (x: any) => string[];
  choix: (x: any, p: string) => boolean;
  options: (x: any, p: string) => string[];
  champs: (x: any, p: string) => { placeholder?: string }[];
  solveur: (x: any, p: string) => Reponses;
}
const combi = (def: any, fmt: any): Pick<Gen, "phases" | "choix" | "options" | "champs"> => ({
  phases: def.phases,
  choix: def.estChoix,
  options: (x, p) => (fmt.champs(x, p)[0].options ?? []).map((o: any) => o.valeur),
  champs: (x, p) => avecExemples(fmt.champs(x, p)),
});
const trigo = (def: any): Pick<Gen, "phases" | "choix" | "options" | "champs"> => ({
  phases: def.phases,
  choix: def.estChoix,
  options: (x, p) => (def.mode(x, p).options ?? []).map((o: any) => o.id),
  champs: (x, p) => def.mode(x, p).champs ?? [],
});
export const GENS: Record<string, Gen> = {
  "64gen70": { catalogue: K70, libre: L70, variante: (id) => V70(id as never), ...combi(DEFINITION_6GEN43, FORMAT_6GEN43), solveur: solveur70 },
  "64gen71": { catalogue: CATALOGUE_100, libre: genererExercice100, variante: construireAvecVariante100, ...trigo(DEFINITION_100), solveur: solveur71 },
  "64gen72": { catalogue: CATALOGUE_101, libre: genererExercice101, variante: construireAvecVariante101, ...trigo(DEFINITION_101), solveur: solveur72 },
  "64gen73": { catalogue: CATALOGUE_103, libre: genererExercice103, variante: construireAvecVariante103, ...trigo(DEFINITION_103), solveur: solveur73 },
  "64gen74": { catalogue: K74, libre: genererExerciceAMU, variante: V74, ...trigo(DEFINITION_AMU), solveur: solveur74 },
  "64gen75": { catalogue: K75, libre: L75, variante: (id) => V75(id as never), ...combi(DEFINITION_6GEN44, FORMAT_6GEN44), solveur: solveur75 },
};

if (process.argv[2]) {
  const [id, codes] = process.argv.slice(2);
  const g = GENS[id]!;
  const sortie: Record<string, unknown> = {};
  for (const code of codes.split(",")) {
    const e = genererAvecCode(decoderCode(code)!, g.catalogue as never, g.libre as never, g.variante as never) as any;
    const plan: Record<string, unknown> = {};
    for (const p of g.phases(e)) {
      const r = g.solveur(e, p);
      if (g.choix(e, p)) {
        const opts = g.options(e, p);
        const option = opts.indexOf(r.choix!);
        plan[p] = { type: "choix", option, fausse: option === 0 ? 1 : 0 };
      } else {
        const ch = g.champs(e, p);
        plan[p] = { type: "champs", valeurs: r.champs, exemple: (ch[0]?.placeholder ?? "").replace(/^ex : /, "") };
      }
    }
    sortie[code] = plan;
  }
  console.log(JSON.stringify(sortie));
}
