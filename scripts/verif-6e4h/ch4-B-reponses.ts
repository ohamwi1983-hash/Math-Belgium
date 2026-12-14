/* Plan de réponses justes pour des `?code=` (Playwright, `ch4-B-verif.mjs`, chantier GÉNÉRATEURS B du ch. 4 de 6e (4h), 64gen49–55) : node reponses.cjs <id> <code,code,…> [style]
 * → JSON { code: { phase: { type, saisies, forme?, option?, fausse? } } } — `saisies` = valeurs à taper dans les champs
 * texte de l'écran, dans l'ordre du DOM (opération puis cases de la grille ; cases d'une matrice ligne par ligne ; champs
 * de l'ensemble après le bouton de forme). Réponses : solveurs indépendants (`ch4-B-solveurs.ts`). */
import { decoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { GENS } from "./ch4-B-solveurs";
const [id, codes, style] = process.argv.slice(2);
const g = GENS.find((x) => x.id === id)!;
const sortie: Record<string, unknown> = {};
for (const code of codes.split(",")) {
  const e = genererAvecCode(decoderCode(code)!, g.catalogue as never, g.libre, g.variante) as never;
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
    const types = m.champs.map((c) => c.saisie?.type ?? "texte");
    if (types[0] === "ensembleSolutions") {
      const [forme, ...champs] = rep[p][0].split("\u001f");
      plan[p] = { type: "ensemble", forme, saisies: champs };
      continue;
    }
    if (types[0] === "existence" || types[0] === "liste") {
      plan[p] = { type: types[0], valeurs: rep[p] };
      continue;
    }
    const saisies = rep[p].flatMap((v, i) => (types[i] === "matrice" ? v.split("\u001f") : [v]));
    plan[p] = { type: types.includes("matrice") ? "grille" : "champs", saisies };
  }
  sortie[code] = plan;
}
console.log(JSON.stringify(sortie));
