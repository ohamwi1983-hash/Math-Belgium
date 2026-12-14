/* Collecteur des « Détective d'erreurs » 56gen177–56gen180 (chantier DÉTECTIVES, 14/12/2026).
 * N tirages par variante (+ N libres) : copie (ligne fausse en position av + 1, lignes avant ⁄ après), KaTeX STRICT de
 * tous les textes (écran, aides, options, papier, corrigé, barème), réponses RECALCULÉES À PART (`solveurs.ts`, sans les
 * fonctions du modèle) écrites de plusieurs façons → justes, valeur de la copie → fausse AVEC message ciblé, « A1? » →
 * illisible, exemple du placeholder → lisible et jamais juste, contrôles propres à chaque type d'erreur (la ligne fausse
 * est fausse, les lignes d'avant justes), `?code=` reproductible, niveau ⁄ durée constants, positions et verdicts.
 * Usage : scratchpad/detectives/run.sh scripts/verif-detectives/collecteur.ts [N] */
import katex from "katex";
import { avecGraine } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import { GENS } from "./solveurs";

const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, msg: string) {
  if (anomalies.length < 120) anomalies.push(`${id} : ${msg}`);
  inc("anomalies");
}
function verifierLatex(id: string, l: string) {
  inc("latex");
  try {
    katex.renderToString(l, { throwOnError: true, strict: "error" });
  } catch (err) {
    signaler(id, `KaTeX : ${l.slice(0, 160)} → ${(err as Error).message.slice(0, 100)}`);
  }
}
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    if (/NaN|undefined|\[object|Infinity/.test(x)) signaler(id, `texte suspect : ${x.slice(0, 120)}`);
    if (/\b[A-ZÀ-Ý]{3,}\b/.test(x.replace(/\\[a-zA-Z]+|[A-HO]{2,8}|\b(?:ABCD|EFGH)\b/g, "").replace(/\b(OK|PDF|QR)\b/g, ""))) signaler(id, `majuscules d'insistance : ${x.slice(0, 120)}`);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  const o = x as Record<string, unknown>;
  if ((o.type === "latex" || o.type === "math") && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  if (typeof o.latex === "string") verifierLatex(id, o.latex);
  for (const v of Object.values(o)) if (typeof v !== "function") parcourir(id, v, vus);
}

for (const g of GENS) {
  const papier = versionPapier(g.adaptateur);
  const niveaux: Record<string, Set<string>> = {};
  const positions: Record<string, number[]> = {};
  const choixBons: Record<string, number[]> = {};
  for (const variante of g.catalogue.map((c) => c.id)) {
    positions[variante] = [0, 0, 0, 0];
    choixBons[variante] = [];
    for (let i = 0; i < N; i++) {
      const graine = 1000 + i * 7919 + variante.length * 13;
      const e = avecGraine(graine, () => g.genererVariante(variante));
      const e2 = avecGraine(graine, () => g.genererVariante(variante));
      const ctx = `${g.id}/${variante}/${graine}`;
      inc("tirages");
      if (JSON.stringify(e) !== JSON.stringify(e2)) signaler(ctx, "?code= non reproductible");
      const def = g.def;
      const c = g.copie(e);
      // Position : av lignes justes avant la ligne fausse.
      if (c.ligneFausse !== Math.min(3, e.av)) signaler(ctx, `ligne fausse ${c.ligneFausse} ≠ av ${e.av}`);
      positions[variante][c.ligneFausse]++;
      if (c.lignes.length < 2) signaler(ctx, "copie trop courte");
      // Écrans : consignes, aides, options, réponses.
      for (const p of def.phases(e)) {
        parcourir(ctx, def.consigne(e, p));
        parcourir(ctx, def.aide1(e, p));
        parcourir(ctx, def.aide2(e, p));
        parcourir(ctx, def.reponseAttendue(e, p));
        const m = def.mode(e, p);
        parcourir(ctx, m);
        if (m.type === "choix") {
          const bonne = def.bonneOption!(e, p);
          if (!m.options.some((o) => o.id === bonne)) signaler(ctx, `${p} : bonne option absente`);
          if (new Set(m.options.map((o) => o.id)).size !== m.options.length) signaler(ctx, `${p} : options en double`);
          for (const o of m.options) {
            const s = def.diagnostiquer(e, p, [o.id]);
            if ((s[0] === "correct") !== (o.id === bonne)) signaler(ctx, `${p} : option ${o.id} mal jugée`);
          }
          if (p === "correction") choixBons[variante].push(m.options.findIndex((o) => o.id === bonne));
        }
      }
      parcourir(ctx, def.consigneGenerale(e));
      parcourir(ctx, c.lignes);
      if (def.tableau) parcourir(ctx, def.tableau(e));
      // Écran 2 : la description de la variante + trois leurres distincts.
      if (e.options.length !== 4 || !e.options.includes(e.variante)) signaler(ctx, "descriptions de l'écran 2");
      // Correction : réponses recalculées à part.
      const corr = c.correction;
      const sol = g.solveur(e);
      if (corr.genre === "champs") {
        if (sol.genre !== "champs") signaler(ctx, "solveur : genre");
        else {
          for (const juste of sol.justes) {
            inc("justes");
            const s = corr.diagnostiquer(juste);
            if (!s.every((x) => x === "correct")) signaler(ctx, `juste refusée ${JSON.stringify(juste)} → ${s.join(",")}`);
            if (corr.approchee?.(juste)) signaler(ctx, `juste prise pour approchée ${JSON.stringify(juste)}`);
          }
          for (const faux of sol.faux) {
            inc("faux");
            const s = corr.diagnostiquer(faux);
            if (s.every((x) => x === "correct")) signaler(ctx, `fausse acceptée ${JSON.stringify(faux)}`);
            if (s.some((x) => x === "parse_error")) signaler(ctx, `fausse illisible ${JSON.stringify(faux)}`);
          }
          if (sol.copie) {
            inc("copie");
            const s = corr.diagnostiquer(sol.copie);
            if (s.every((x) => x === "correct")) signaler(ctx, `valeur de la copie acceptée ${JSON.stringify(sol.copie)}`);
            const pg = def.piege(e, "correction", sol.copie);
            if (!pg) signaler(ctx, `valeur de la copie sans message ciblé ${JSON.stringify(sol.copie)}`);
            else parcourir(ctx, pg);
          }
          for (const juste of sol.justes) if (def.piege(e, "correction", juste)) signaler(ctx, "message ciblé sur une réponse juste");
          // Illisible : sans tentative (parse_error) + message au gabarit.
          for (const illisible of sol.designation ? ["A1?", "AZ", "AA", "A"] : ["A1?"]) {
            const ill = corr.champs.map(() => illisible);
            const s = corr.diagnostiquer(ill);
            inc("illisibles");
            if (!s.some((x) => x === "parse_error")) signaler(ctx, `« ${illisible} » pas illisible → ${s.join(",")}`);
          }
          if (!/ non reconnue? : écris .*par exemple .*Cette saisie ne compte pas comme une tentative\.$/.test(corr.messageIllisible) && !/ non reconnue? : touche .*par exemple .*tentative\.$/.test(corr.messageIllisible)) signaler(ctx, `message illisible hors gabarit : ${corr.messageIllisible}`);
          // Exemples des placeholders : lisibles, jamais justes.
          const ex = corr.champs.map((ch) => ch.placeholder.replace(/^ex : /, "").split(" ou ")[0]!);
          if (!corr.champs.every((ch) => ch.placeholder.startsWith("ex : "))) signaler(ctx, "placeholder sans « ex : »");
          const sEx = corr.diagnostiquer(ex);
          if (sEx.some((x) => x === "parse_error")) signaler(ctx, `exemple illisible ${JSON.stringify(ex)}`);
          if (sEx.length === 1 ? sEx[0] === "correct" : sEx.some((x) => x === "correct")) signaler(ctx, `exemple juste ${JSON.stringify(ex)}`);
        }
      }
      // Contrôles propres au type d'erreur (ligne fausse fausse, lignes d'avant justes…).
      for (const msg of sol.controles ?? []) signaler(ctx, msg);
      // Papier, corrigé, barème.
      parcourir(ctx, papier.construireEnonce(e));
      parcourir(ctx, papier.enoncePapier?.(e));
      parcourir(ctx, papier.correctionDetaillee?.(e));
      parcourir(ctx, papier.bareme?.(e));
      parcourir(ctx, papier.reponseBreve?.(e));
      const nd = niveauEtDuree(papier, e);
      (niveaux[variante] ??= new Set()).add(`${nd?.niveau}·${nd?.dureeMinutes}`);
      if (papier.profilInstance?.(e).forme !== variante) signaler(ctx, "profil : forme ≠ variante");
    }
  }
  // Tirages libres.
  for (let i = 0; i < N; i++) {
    const e = avecGraine(77 + i, () => g.genererLibre());
    inc(`libre:${g.id}:${e.variante}`);
  }
  console.log(`\n== ${g.id}`);
  for (const v of Object.keys(niveaux)) console.log(`  ${v.padEnd(24)} niveau·durée ${[...niveaux[v]].join(" | ")}  positions ${positions[v].join("/")}  bon choix en position ${choixBons[v].length ? [0, 1, 2, 3, 4].map((k) => choixBons[v].filter((x) => x === k).length).join("/") : "—"}`);
  for (const v of Object.keys(niveaux)) if (niveaux[v].size !== 1) signaler(g.id, `niveau non constant (${v}) : ${[...niveaux[v]].join(" | ")}`);
  console.log("  libres : " + Object.entries(compte).filter(([k]) => k.startsWith(`libre:${g.id}:`)).map(([k, n]) => `${k.split(":")[2]} ${n}`).join(", "));
}
console.log("\n" + JSON.stringify(Object.fromEntries(Object.entries(compte).filter(([k]) => !k.startsWith("libre:")))));
console.log(`${anomalies.length ? anomalies.length : 0} anomalie(s) listée(s)`);
for (const a of anomalies) console.log(" - " + a);
process.exit(compte.anomalies ? 1 : 0);
