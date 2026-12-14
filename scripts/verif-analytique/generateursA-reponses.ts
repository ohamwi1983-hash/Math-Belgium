/* Plan de réponses justes pour des `?code=` (Playwright, GÉNÉRATEURS A « Géométrie analytique de l'espace ») :
 * node reponses.cjs <id> <code,code,…> [style] → JSON { code: { phase: { type, valeurs, option?, fausse?, exemples } } }.
 * `style` choisit l'écriture (0 : la plus simple ; 1 : la suivante quand il y en a une — autre point, multiple, facteur). */
import { decoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { GENS } from "./generateursA-solveurs";
const [id, codes, style] = process.argv.slice(2);
const g = GENS.find((x) => x.id === id)!;
const sortie: Record<string, unknown> = {};
for (const code of codes.split(",")) {
  const e = genererAvecCode(decoderCode(code)!, g.catalogue, g.libre, g.variante) as never;
  const rep = g.solveur(e);
  const plan: Record<string, unknown> = {};
  for (const p of g.def.phases(e)) {
    const m = g.def.mode(e, p);
    const justes = rep[p];
    const juste = justes[Math.min(Number(style ?? 0), justes.length - 1)];
    if (m.type === "choix") {
      const option = m.options.findIndex((o) => o.id === juste[0]);
      plan[p] = { type: "choix", option, fausse: option === 0 ? 1 : 0 };
      continue;
    }
    if (m.type !== "champs") continue;
    const s = m.champs[0].saisie;
    plan[p] = { type: s?.type ?? "champs", valeurs: juste, exemples: m.champs.map((c) => c.placeholder.replace(/^ex : /, "").split(" ou ")[0]), exemple: m.champs[0].placeholder.replace(/^ex : /, "").split(" ou ")[0] };
  }
  sortie[code] = plan;
}
console.log(JSON.stringify(sortie));
