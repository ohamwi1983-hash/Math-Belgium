/* Réponses attendues des parcours Playwright de `verif-generateurs.mjs` (56gen177–180) : pour chaque code `?code=` (graine,
 * variante), l'instance est rejouée EXACTEMENT comme l'appli (`genererAvecCode`), puis on écrit l'action juste de chaque
 * écran (indice du bouton, valeurs des champs — réponses des solveurs indépendants de `solveurs.ts` —, désignation) et une
 * action fausse pour la passe « réponse fausse ». Usage : run.sh scripts/verif-detectives/attentes.ts <sortie.json> */
import { writeFileSync } from "node:fs";
import { encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { GENS } from "./solveurs";

const sortie = process.argv[2]!;
const res: unknown[] = [];
for (const g of GENS) {
  g.catalogue.forEach((c, vi) => {
    for (const k of [0, 1, 2]) {
      const graine = 9000 + vi * 61 + k * 19 + Number(g.id.slice(5)) * 7;
      const code = encoderCode(graine, vi);
      const e = genererAvecCode({ graine, varianteIndex: vi }, g.catalogue, g.genererLibre, g.genererVariante) as any;
      const copie = g.copie(e);
      const def = g.def;
      const modeL = def.mode(e, "ligne");
      const modeE = def.mode(e, "erreur");
      const modeC = def.mode(e, "correction");
      const indice = (m: any, id: string) => m.options.findIndex((o: any) => o.id === id);
      const sol = g.solveur(e);
      let correction: any;
      let fausse: any;
      if (modeC.type === "choix") {
        const b = indice(modeC, "C0");
        correction = { choix: b };
        fausse = { choix: b === 0 ? 1 : 0 };
      } else {
        const champ = (modeC as any).champs[0];
        const s = champ.saisie;
        const juste = sol.justes[0]!;
        const faux = sol.copie ?? sol.faux[0]!;
        if (s?.type === "liste") {
          const lignes = (x: string[]) => (x[0] === "\u0002aucune" ? [] : x[0]!.split(" ; "));
          const bouton = s.aucune.auMoinsUne;
          correction = { liste: lignes(juste), bouton, aucune: s.aucune.libelle, ajouter: s.ajouter };
          fausse = { liste: lignes(faux), bouton, aucune: s.aucune.libelle, ajouter: s.ajouter };
        } else if (s?.type === "sommets") {
          correction = { designer: juste[0] };
          fausse = { saisie: [faux[0]] };
        } else {
          correction = { champs: juste };
          fausse = { champs: faux };
        }
      }
      res.push({
        id: g.id,
        variante: c.id,
        vi,
        k,
        code,
        ligne: indice(modeL, `L${copie.ligneFausse + 1}`),
        erreur: indice(modeE, e.variante),
        correction,
        fausse,
      });
    }
  });
}
writeFileSync(sortie, JSON.stringify(res, null, 1));
console.log(`${res.length} parcours écrits dans ${sortie}`);
