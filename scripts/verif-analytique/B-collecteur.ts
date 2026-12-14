/* Collecteur des générateurs 56gen165–175 (GÉNÉRATEURS B, « Géométrie analytique de l'espace », 14/12/2026) : N tirages par
 * variante + libres. Réponses RECALCULÉES indépendamment (`B-solveurs.ts`, fractions BigInt) et écrites de plusieurs façons
 * (fractions, décimaux, « − », « · », λ ⁄ lambda, opérations non réduites, équations multipliées) → jugées justes ; chaque
 * champ modifié → faux ; « abc » → illisible ; exemple du placeholder → lisible et jamais juste ; message ciblé et
 * « approchée » jamais sur une réponse juste ; options fausses refusées ; KaTeX strict de tous les textes (écran, papier,
 * corrigé, barème) ; égalités numériques du corrigé ; ?code= rejoué identique ; niveau et durée ; verdicts.
 * Usage : run.sh B-collecteur.ts [N] [filtre] */
import katex from "katex";
import { avecGraine } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import { GENS } from "./B-solveurs";
import type { Gen } from "./B-solveurs";

const N = Number(process.argv[2] ?? 300);
const filtre = process.argv[3];
const SEP = "\u001f";
const NEXISTE = "\u0003nexistepas";
const AUCUNE = "\u0003aucune";
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const verdicts: Record<string, Record<string, number>> = {};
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
  if (typeof x === "function") return;
  if (typeof x === "string") {
    if (/NaN|undefined|\[object|Infinity/.test(x)) signaler(id, `texte suspect : ${x.slice(0, 120)}`);
    if (/\b[A-ZÀ-Ý]{4,}\b/.test(x.replace(/\\[a-zA-Z]+|\$[^$]*\$/g, ""))) signaler(id, `majuscules d'insistance : ${x.slice(0, 120)}`);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  if (Array.isArray(x)) return x.forEach((y) => parcourir(id, y, vus));
  const o = x as Record<string, unknown>;
  if (o.type === "latex" && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  if (typeof o.latex === "string") verifierLatex(id, o.latex);
  if (typeof o.labelLatex === "string") verifierLatex(id, o.labelLatex);
  for (const [k, v] of Object.entries(o)) if (!["svg", "figure", "enteteHtml", "figureHtml"].includes(k)) parcourir(id, v, vus);
}
function versExpr(l: string): string | null {
  let s = l
    .replace(/\\left|\\right/g, "")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\{,\}/g, ".")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\(-1\)\^\{(\d+)\}/g, "(-1)**$1")
    .replace(/\^\{(\d+)\}/g, "**$1")
    .replace(/\^(\d)/g, "**$1")
    .replace(/\\,|\\ |\\quad|\\;/g, "")
    .replace(/[{}]/g, "");
  if (/[a-zA-Z\\|]/.test(s)) return null;
  s = s.replace(/\)\(/g, ")*(");
  return s.trim() === "" ? null : s;
}
function verifierEgalites(id: string, l: string) {
  const morceaux = l.split(/=|\\approx|\\Rightarrow|\\iff/);
  if (morceaux.length < 2) return;
  const valeurs = morceaux.map((m) => {
    const e = versExpr(m);
    if (!e) return null;
    try {
      const v = Function(`"use strict";return (${e});`)() as number;
      return Number.isFinite(v) ? v : null;
    } catch {
      return null;
    }
  });
  for (let i = 1; i < valeurs.length; i++) {
    const a = valeurs[i - 1];
    const b = valeurs[i];
    if (a === null || b === null) continue;
    inc("egalites");
    if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) signaler(id, `égalité FAUSSE : ${l} (${a} ≠ ${b})`);
  }
}

function controler(g: Gen<unknown>) {
  const ad = versionPapier(g.adapt);
  const niveaux: Record<string, Record<string, number>> = {};
  const durees: Record<string, number[]> = {};
  const sources: [string, () => unknown][] = [["libre", g.libre], ...g.catalogue.map((c) => [c.id, () => g.variante(c.id)] as [string, () => unknown])];
  for (const [nom, gen] of sources) {
    for (let k = 0; k < N; k++) {
      const graine = 1000 + k * 7919;
      const e = avecGraine(graine, gen) as object;
      const e2 = avecGraine(graine, gen);
      const id = `${g.id}/${nom}#${k}`;
      inc(`${g.id} tirages`);
      if (JSON.stringify(e) !== JSON.stringify(e2)) signaler(id, "?code= : deux tirages de la même graine diffèrent");
      parcourir(id, g.def.consigneGenerale(e));
      for (let style = 0; style < 3; style++) {
        const rep = g.solveur(e, style);
        for (const p of g.def.phases(e)) {
          const mode = g.def.mode(e, p);
          if (style === 0) parcourir(id, [g.def.consigne(e, p), g.def.consigneEcran?.(e, p), g.def.aide1(e, p), g.def.aide2(e, p), g.def.reponseAttendue(e, p), g.def.recap(e, p), mode]);
          const juste = rep[p];
          if (!juste) {
            signaler(id, `pas de solveur pour l'écran ${p}`);
            continue;
          }
          const st = g.def.diagnostiquer(e, p, juste);
          inc("ecrans");
          if (!st.every((s) => s === "correct")) {
            signaler(id, `${p} (style ${style}) : réponse juste refusée ${JSON.stringify(juste).replace(/\\u001f/g, "|")} → ${st}`);
            continue;
          }
          if (g.def.piege(e, p, juste)) signaler(id, `${p} : message ciblé sur une réponse juste`);
          if (g.def.approchee?.(e, p, juste)) signaler(id, `${p} : « approchée » sur une réponse juste`);
          if (style > 0) continue;
          if (mode.type === "choix") {
            (verdicts[`${g.id}/${p}`] ??= {})[juste[0]] = (verdicts[`${g.id}/${p}`]?.[juste[0]] ?? 0) + 1;
            for (const o of mode.options) if (o.id !== juste[0] && g.def.diagnostiquer(e, p, [o.id]).every((s) => s === "correct")) signaler(id, `${p} : option fausse ${o.id} acceptée`);
            if (!mode.options.some((o) => o.id === juste[0])) signaler(id, `${p} : réponse juste absente des options`);
            continue;
          }
          if (mode.type !== "champs") continue;
          if (!g.def.messageIllisible(e, p).includes("ne compte pas comme une tentative")) signaler(id, `${p} : message d'illisible hors gabarit`);
          mode.champs.forEach((c, i) => {
            const s = c.saisie;
            const v = [...juste];
            const essai = (val: string, attendu: "faux" | "illisible", quoi: string) => {
              v[i] = val;
              const r = g.def.diagnostiquer(e, p, v);
              if (attendu === "faux" && (r.every((x) => x === "correct") || r.includes("parse_error"))) signaler(id, `${p} : ${quoi} (${val.replace(/\u001f/g, "|")}) → ${r}`);
              if (attendu === "illisible" && !r.includes("parse_error")) signaler(id, `${p} : ${quoi} lisible (${val.replace(/\u001f/g, "|")}) → ${r}`);
              v[i] = juste[i];
            };
            if (s?.type === "matrice") {
              const cases = juste[i].split(SEP);
              const c2 = [...cases];
              c2[c2.length - 1] = `${cases[c2.length - 1]}+1`;
              essai(c2.join(SEP), "faux", "case modifiée acceptée");
              const c3 = [...cases];
              c3[0] = "abc";
              essai(c3.join(SEP), "illisible", "case « abc »");
              return;
            }
            if (s?.type === "ensembleSolutions") {
              if (juste[i] === "vide") {
                essai(["unique", ...s.inconnues.map(() => "13/7")].join(SEP), "faux", "ensemble non vide accepté");
                return;
              }
              const [f, ...ch] = juste[i].split(SEP);
              essai("vide", "faux", "∅ accepté");
              const ch2 = [...ch];
              ch2[0] = `${ch[0]}+1`;
              essai([f, ...ch2].join(SEP), "faux", "champ modifié accepté");
              const ch3 = [...ch];
              ch3[0] = "abc";
              essai([f, ...ch3].join(SEP), "illisible", "« abc »");
              // Exemple de la forme : lisible et jamais juste.
              const ex = (s.placeholders[f as keyof typeof s.placeholders] ?? "").replace(/^ex : /, "");
              if (ex) essai([f, ...ch.map(() => ex)].join(SEP), "faux", "exemple juste ou illisible");
              return;
            }
            if (s?.type === "existence") {
              essai(juste[i] === NEXISTE ? "13/7" : NEXISTE, "faux", "existence inversée acceptée");
              return;
            }
            if (s?.type === "liste") {
              essai(juste[i] === AUCUNE ? "13/7" : AUCUNE, "faux", "liste fausse acceptée");
              if (juste[i] !== AUCUNE) essai(`${juste[i]} ; 99`, "faux", "valeur en trop acceptée");
              return;
            }
            if (c.label.startsWith("Opération")) {
              essai(juste[i].replace(/L(\d)$/, "L$1").replace(/^(\d+)/, (m) => `${Number(m) + 7}`), "faux", "opération modifiée acceptée");
              essai("abc", "illisible", "« abc »");
              const ex = c.placeholder.replace(/^ex : /, "");
              essai(ex, "faux", "exemple d'opération juste ou illisible");
              return;
            }
            essai(`${juste[i]}+1`, "faux", "champ modifié accepté");
            essai("abc", "illisible", "« abc »");
            if (c.placeholder) {
              if (!c.placeholder.startsWith("ex : ")) signaler(id, `${p} : placeholder « ${c.placeholder} »`);
              essai(c.placeholder.replace(/^ex : /, "").split(" ou ")[0], "faux", "exemple juste ou illisible");
            }
          });
        }
      }
      const papier = [ad.enoncePapier?.(e as never), ad.construireEnonce(e as never), ad.reponseBreve?.(e as never), ad.bareme?.(e as never)];
      parcourir(id, papier);
      const corr = ad.correctionDetaillee?.(e as never) ?? [];
      parcourir(id, corr);
      for (const c of corr) for (const lc of c.calcul ?? []) verifierEgalites(id, lc.latex);
      const nd = niveauEtDuree(ad, e as never);
      if (nd) {
        niveaux[nom] ??= {};
        niveaux[nom][nd.niveau] = (niveaux[nom][nd.niveau] ?? 0) + 1;
        (durees[nom] ??= []).push(nd.dureeMinutes);
      }
    }
  }
  return { niveaux, durees: Object.fromEntries(Object.entries(durees).map(([k, d]) => [k, `${Math.min(...d)}–${Math.max(...d)} (moy. ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)})`])) };
}

const bilan: Record<string, unknown> = {};
for (const g of GENS) {
  if (filtre && !g.id.endsWith(filtre)) continue;
  const t0 = Date.now();
  bilan[g.id] = { ...controler(g), ms: Date.now() - t0 };
}
console.log(JSON.stringify(bilan));
console.log(JSON.stringify(compte));
console.log(JSON.stringify(verdicts));
console.log(anomalies.join("\n"));
