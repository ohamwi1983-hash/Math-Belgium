/* Plan de réponses justes de 64gen83–89 pour des `?code=` (Playwright, `ch7-A-verif.mjs`) : node reponses.cjs <id> <code,code,…>
 * → JSON { code: { phase: { type: "choix", option, fausse } | { type: "champs", valeurs, faux, exemple } } }. Réponses
 * recalculées par les solveurs INDÉPENDANTS (`ch7-A-solveurs.ts`) ; ordre des options et nombre de champs lus dans les textes
 * de l'écran. */
import { decoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { solveur83, solveur84, solveur85, solveur86, solveur87, solveur88, solveur89 } from "./ch7-A-solveurs";
import type { Reponses } from "./ch7-A-solveurs";
import { ecr, fr, plus } from "./ch7-A-solveurs";
import { avecExemples } from "@src/entrainement/6e-4h/commun64/exemplesCombinatoire64";
import { CATALOGUE_VARIANTES as K83, construireAvecVarianteId as V83, genererExerciceVariablesDiscretesEsperance as L83 } from "@src/entrainement/6e-4h/generateurs64/variablesDiscretes64";
import { DEFINITION_6GEN49 } from "@src/entrainement/6e-4h/generateurs64/variablesDiscretes64/moteur/verificationVariablesDiscretesEsperance";
import { FORMAT_6GEN49 } from "@src/entrainement/6e-4h/generateurs64/variablesDiscretes64/ui/formatVariablesDiscretesEsperance";
import { CATALOGUE_VARIANTES as K85, construireAvecVarianteId as V85, genererExerciceLoiBinomiale as L85 } from "@src/entrainement/6e-4h/generateurs64/loiBinomiale64";
import { DEFINITION_6GEN50 } from "@src/entrainement/6e-4h/generateurs64/loiBinomiale64/moteur/verificationLoiBinomiale";
import { FORMAT_6GEN50 } from "@src/entrainement/6e-4h/generateurs64/loiBinomiale64/ui/formatLoiBinomiale";
import { CATALOGUE_110, construireAvecVariante110, genererExercice110 } from "@src/entrainement/6e-4h/generateurs64/varianceLoiDiscrete64";
import { DEFINITION_110 } from "@src/entrainement/6e-4h/generateurs64/varianceLoiDiscrete64/ui/definitionVarianceLoiDiscrete";
import { CATALOGUE_112, construireAvecVariante112, genererExercice112 } from "@src/entrainement/6e-4h/generateurs64/fonctionRepartition64";
import { DEFINITION_112 } from "@src/entrainement/6e-4h/generateurs64/fonctionRepartition64/ui/definitionFonctionRepartition";
import { CATALOGUE_113, construireAvecVariante113, genererExercice113 } from "@src/entrainement/6e-4h/generateurs64/densiteProbabilite64";
import { DEFINITION_113 } from "@src/entrainement/6e-4h/generateurs64/densiteProbabilite64/ui/definitionDensiteProbabilite";
import { CATALOGUE_114, construireAvecVariante114, genererExercice114 } from "@src/entrainement/6e-4h/generateurs64/discreteOuContinue64";
import { DEFINITION_114 } from "@src/entrainement/6e-4h/generateurs64/discreteOuContinue64/ui/definitionDiscreteOuContinue";
import { CATALOGUE_115, construireAvecVariante115, genererExercice115 } from "@src/entrainement/6e-4h/generateurs64/loiUniformeContinue64";
import { DEFINITION_115 } from "@src/entrainement/6e-4h/generateurs64/loiUniformeContinue64/ui/definitionLoiUniformeContinue";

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
const s88 = (x: any, p: string) =>
  solveur88(
    x,
    p,
    JSON.stringify(DEFINITION_114.consigneGenerale(x)),
    (DEFINITION_114.mode(x, p as never) as any).options.map((o: any) => ({ id: o.id, latex: o.fragments.map((f: any) => f.valeur ?? "").join("") })),
  );
export const GENS: Record<string, Gen> = {
  "64gen83": { catalogue: K83, libre: L83, variante: V83, ...combi(DEFINITION_6GEN49, FORMAT_6GEN49), solveur: solveur83 },
  "64gen84": { catalogue: CATALOGUE_110, libre: genererExercice110, variante: construireAvecVariante110, ...trigo(DEFINITION_110), solveur: solveur84 },
  "64gen85": { catalogue: K85, libre: L85, variante: V85, ...combi(DEFINITION_6GEN50, FORMAT_6GEN50), solveur: solveur85 },
  "64gen86": { catalogue: CATALOGUE_112, libre: genererExercice112, variante: construireAvecVariante112, ...trigo(DEFINITION_112), solveur: solveur86 },
  "64gen87": { catalogue: CATALOGUE_113, libre: genererExercice113, variante: construireAvecVariante113, ...trigo(DEFINITION_113), solveur: solveur87 },
  "64gen88": { catalogue: CATALOGUE_114, libre: genererExercice114, variante: construireAvecVariante114, ...trigo(DEFINITION_114), solveur: s88 },
  "64gen89": { catalogue: CATALOGUE_115, libre: genererExercice115, variante: construireAvecVariante115, ...trigo(DEFINITION_115), solveur: solveur89 },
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
        plan[p] = { type: "champs", valeurs: r.champs, faux: r.faux ?? (r.champs ?? []).map((c, i) => (r.fractions?.[i] ? ecr(plus(r.fractions[i], fr(1, 7))) : "999")), exemple: (ch[0]?.placeholder ?? "").replace(/^ex : /, "") };
      }
    }
    sortie[code] = plan;
  }
  console.log(JSON.stringify(sortie));
}
