/* Plan de réponses justes de 64gen28–34 pour des `?code=` (Playwright, `ch3-A-verif.mjs`) : node reponses.cjs <id> <code,code,…> [style]
 * → JSON { code: { phase: { type, valeurs, option?, nature?, fausse? } } }. */
import { decoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { GENS } from "./ch3-A-solveurs";
const [id, codes, style] = process.argv.slice(2);
const g = GENS.find((x) => x.id === id)!;
const sortie: Record<string, unknown> = {};
for (const code of codes.split(",")) {
  const e = genererAvecCode(decoderCode(code)!, g.catalogue, g.libre, g.variante) as never;
  const rep = g.solveur(e, Number(style ?? 0));
  const plan: Record<string, unknown> = {};
  for (const p of g.def.phases(e)) {
    const m = g.def.mode(e, p);
    if (m.type === "choix") {
      const option = m.options.findIndex((o) => o.id === rep[p][0]);
      plan[p] = { type: "choix", option, fausse: option === 0 ? 1 : 0 };
      continue;
    }
    if (m.type !== "champs") continue;
    const s = m.champs[0].saisie;
    plan[p] = { type: s?.type ?? "champs", valeurs: rep[p], nature: s?.type === "sommets" ? s.nature : undefined, exemple: m.champs[0].placeholder.replace(/^ex : /, "") };
  }
  sortie[code] = plan;
}
console.log(JSON.stringify(sortie));
