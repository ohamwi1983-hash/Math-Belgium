/* Tests purs des générateurs 64gen43–64gen48 (6e (4h), « Géométrie analytique de l'espace », chantier GÉNÉRATEURS A du
 * chapitre 4, 14/12/2026). Lancé par `ch4-A-pur.mjs` (esbuild, alias @src). Repris du collecteur des originaux 5e (6h)
 * (`scripts/verif-analytique/generateursA-collecteur.ts`) et de `ch3-A-pur.ts`, avec :
 * - familles GARDÉES ou ajustées seulement (et toutes tirées) ; aucune famille retirée ne sort ;
 * - 0 mot ni notation hors du manuel 4h dans tout ce que voient l'élève et le professeur (écrans, aides, messages ciblés et
 *   d'illisible, papier, corrigé, barème) : « scalaire », « déterminant », « cofacteur », « mineur », « Cramer », « Sarrus »,
 *   « médiateur », « distance », vmatrix, « • » (\bullet), λ ⁄ μ (le manuel écrit r, s, k), Oxy ⁄ Oyz ⁄ Oxz (le manuel écrit
 *   xOy), « 5e (6h) », « Chapitre n », renvoi numéroté ;
 * - COPIE = ORIGINAL : pour les familles au tirage inchangé, même graine → même instance que le 56gen d'origine (champs
 *   communs) ; 64gen47 et 64gen48 : mêmes sorties papier, au nom des plans du repère près ;
 * - `?code=` : `genererAvecCode(decoderCode(encoderCode(graine, variante)))` = l'instance de la graine.
 * Réponses RECALCULÉES par `ch4-A-solveurs.ts`, écrites de plusieurs façons → justes ; chaque champ modifié → faux ou
 * signalé ; « abc » → parse_error (message au gabarit, sans tentative) ; exemple « ex : … » lisible et jamais juste ;
 * message ciblé ⁄ « approchée » jamais sur une réponse juste ; KaTeX strict (aperçus compris, lignes coupées au « = ») ;
 * égalités numériques du corrigé. Usage : node scripts/verif-6e4h/ch4-A-pur.mjs [N] [filtre]. */
import katex from "katex";
import { avecGraine, decoderCode, encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import { decouperLigneCalcul } from "@src/entrainement/export/corrigeTableau";
import { NEXISTE_PAS, AUCUNE } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import { GENS } from "./ch4-A-solveurs";
import type { Gen } from "./ch4-A-solveurs";

const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const verdicts: Record<string, Record<string, number>> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, msg: string) {
  if (anomalies.length < 80) anomalies.push(`${id} : ${msg}`);
  inc("anomalies");
}

/* ---------------- KaTeX strict + textes ---------------- */
const INTERDITS = [/(?<![\\a-zA-Z])(equiv|cdot|dfrac|vec|overrightarrow)\b/, /scalaire/i, /d[ée]terminant/i, /cofacteur/i, /mineur/i, /cramer/i, /sarrus/i, /m[ée]diat/i, /distance/i, /vmatrix/, /\\bullet|•/, /λ|μ|µ|\\lambda|\\mu(?![a-z])/, /\bO(xy|yz|xz)\b/, /5e \(6h\)/, /Chapitre \d/, /\(cours, point/, /\(\d+\.\d+\)/];
function verifierLatex(id: string, l: string) {
  inc("latex");
  // Commande écrite sans sa barre oblique (« piequiv » rendu comme du texte) : KaTeX ne la refuse pas.
  if (/(?<!\\)(equiv|cdot|dfrac|overrightarrow|begin\{|end\{|perp|iff|Rightarrow|left\(|right\))/.test(l)) signaler(id, `commande KaTeX sans « \\ » : ${l.slice(0, 140)}`);
  try {
    katex.renderToString(l, { throwOnError: true, strict: "error" });
  } catch (err) {
    signaler(id, `KaTeX : ${l.slice(0, 160)} → ${(err as Error).message.slice(0, 100)}`);
  }
}
function texte(id: string, x: string) {
  if (/NaN|undefined|\[object|Infinity/.test(x)) signaler(id, `texte suspect : ${x.slice(0, 120)}`);
  for (const re of INTERDITS) if (re.test(x)) signaler(id, `texte hors 6e (4h) (${re}) : ${x.slice(0, 140)}`);
  if (/\b(?!(?:ABCD|EFGH|ABCDEFGH|OABCDEFG)\b)[A-ZÀ-Ý]{4,}\b/.test(x.replace(/\\[a-z]+|[A-H]{3,8}/g, ""))) signaler(id, `majuscules d'insistance : ${x.slice(0, 120)}`);
}
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") return texte(id, x);
  if (typeof x !== "object") return;
  vus.add(x);
  if (Array.isArray(x)) return x.forEach((y) => parcourir(id, y, vus));
  const o = x as Record<string, unknown>;
  if (o.type === "latex" && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  if (typeof o.latex === "string") verifierLatex(id, o.latex);
  if (typeof o.labelLatex === "string") verifierLatex(id, o.labelLatex);
  for (const [k, v] of Object.entries(o)) if (!["svg", "figure", "scene", "touchable", "enteteHtml", "figureHtml"].includes(k)) parcourir(id, v, vus);
}

/* ---------------- Égalités numériques du corrigé ---------------- */
function versExpr(l: string): string | null {
  let s = l
    .replace(/\\left|\\right/g, "")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\{,\}/g, ".")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\\,|\\ |\\quad/g, "")
    .replace(/[{}]/g, "");
  if (/[a-zA-Z\\]/.test(s)) return null;
  s = s.replace(/\)\(/g, ")*(");
  return s.trim() === "" ? null : s;
}
function verifierEgalites(id: string, l: string) {
  const morceaux = l.split(/=/);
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

/* ---------------- Contrôle d'un générateur ---------------- */
const sansFonctions = (x: unknown) => JSON.stringify(x, (cle, v) => (cle === "touchable" || typeof v === "function" ? undefined : v));
const projeter = (x: unknown, champs: string[]) => sansFonctions(Object.fromEntries(champs.map((c) => [c, (x as Record<string, unknown>)[c]])));
/** Sorties papier comparables : seul le nom des plans du repère change (Oxy → xOy). */
function papierDe(ad: ReturnType<typeof versionPapier>, e: unknown) {
  const x = e as never;
  return sansFonctions([ad.enoncePapier?.(x), ad.construireEnonce(x), ad.reponseBreve?.(x), ad.correctionDetaillee?.(x)])
    .replace(/Oxy/g, "xOy")
    .replace(/Oyz/g, "yOz")
    .replace(/Oxz/g, "xOz")
    .replace(/ — Évaluation/g, "");
}

function controler<E>(g: Gen<E>) {
  const ad = versionPapier(g.adapt);
  const orig = g.original?.adapt ? versionPapier(g.original.adapt) : null;
  const famillesVues: Record<string, number> = {};
  const niveaux: Record<string, Record<string, number>> = {};
  const durees: Record<string, number[]> = {};
  const sources: [string, () => E][] = [["libre", g.libre], ...g.catalogue.map((c) => [c.id, () => g.variante(c.id)] as [string, () => E])];
  for (const [nom, gen] of sources) {
    for (let k = 0; k < N; k++) {
      const graine = 1000 + k * 7919;
      const e = avecGraine(graine, gen);
      const id = `${g.id}/${nom}#${k}`;
      inc(`${g.id} tirages`);
      if (sansFonctions(e) !== sansFonctions(avecGraine(graine, gen))) signaler(id, "?code= : deux tirages de la même graine diffèrent");
      const f = g.famille(e);
      famillesVues[f] = (famillesVues[f] ?? 0) + 1;
      if (!g.familles.includes(f)) signaler(id, `famille retirée tirée : ${f}`);
      if (nom !== "libre" && f !== nom) signaler(id, `variante ${nom} → famille ${f}`);
      const vi = nom === "libre" ? null : g.catalogue.findIndex((c) => c.id === nom);
      const code = encoderCode(graine, vi);
      inc("codes");
      if (sansFonctions(genererAvecCode(decoderCode(code)!, g.catalogue, g.libre, g.variante)) !== sansFonctions(e)) signaler(id, `?code= ${code} rouvre une autre instance`);
      if (g.original && nom !== "libre" && g.original.familles.includes(nom)) {
        const o = avecGraine(graine, () => g.original!.variante(nom));
        inc("copie = original");
        if (projeter(o, g.original.champs) !== projeter(e, g.original.champs)) signaler(id, "instance ≠ original 5e (6h) à graine égale");
        else if (orig) {
          inc("papier = original");
          if (papierDe(orig, o) !== papierDe(ad, e)) signaler(id, "sorties papier ≠ original 5e (6h)");
        }
      }
      const rep = g.solveur(e);
      parcourir(id, g.def.consigneGenerale(e));
      for (const p of g.def.phases(e)) {
        const mode = g.def.mode(e, p);
        parcourir(id, [g.def.libelle(e, p), g.def.consigne(e, p), g.def.consigneEcran?.(e, p), g.def.aide1(e, p), g.def.aide2(e, p), g.def.reponseAttendue(e, p), g.def.recap(e, p), mode, g.def.messageIllisible(e, p)]);
        const fig = g.def.figure?.(e, p);
        if (fig && /NaN|undefined/.test(fig)) signaler(id, `${p} : figure suspecte`);
        const justes = rep[p];
        if (!justes || justes.length === 0) {
          signaler(id, `pas de solveur pour l'écran ${p}`);
          continue;
        }
        for (const juste of justes) {
          const st = g.def.diagnostiquer(e, p, juste);
          inc("reponses justes testees");
          if (!st.every((s) => s === "correct")) signaler(id, `${p} : réponse juste refusée ${JSON.stringify(juste)} → ${st}`);
          if (g.def.piege(e, p, juste)) signaler(id, `${p} : message ciblé sur une réponse juste ${JSON.stringify(juste)}`);
          if (g.def.approchee?.(e, p, juste)) signaler(id, `${p} : « approchée » sur une réponse juste`);
        }
        const juste = justes[0];
        inc("ecrans");
        if (mode.type === "choix") {
          (verdicts[`${g.id}/${p}`] ??= {})[juste[0]] = (verdicts[`${g.id}/${p}`]?.[juste[0]] ?? 0) + 1;
          if (!mode.options.some((o) => o.id === juste[0])) signaler(id, `${p} : bonne option ${juste[0]} absente`);
          for (const o of mode.options) {
            if (o.id === juste[0]) continue;
            if (g.def.diagnostiquer(e, p, [o.id]).every((s) => s === "correct")) signaler(id, `${p} : option fausse ${o.id} acceptée`);
            parcourir(id, g.def.piege(e, p, [o.id]));
          }
          continue;
        }
        if (mode.type !== "champs") continue;
        mode.champs.forEach((c, i) => {
          if (c.apercuLatex) {
            const ap = c.apercuLatex(juste[i] ?? "");
            if (ap) verifierLatex(id, ap);
            else if (!c.saisie) signaler(id, `${p} : aperçu absent pour « ${juste[i]} »`);
          }
        });
        mode.champs.forEach((c, i) => {
          const v = [...juste];
          const s = c.saisie;
          if (s?.type === "existence") {
            v[i] = juste[i] === NEXISTE_PAS ? "13/7" : NEXISTE_PAS;
            if (g.def.diagnostiquer(e, p, v).every((x) => x === "correct")) signaler(id, `${p} : existence inversée acceptée`);
            return;
          }
          if (s?.type === "liste") {
            v[i] = juste[i] === AUCUNE ? "13/7" : AUCUNE;
            if (g.def.diagnostiquer(e, p, v).every((x) => x === "correct")) signaler(id, `${p} : liste fausse acceptée`);
            return;
          }
          v[i] = `${juste[i]}+1`;
          const r = g.def.diagnostiquer(e, p, v);
          // Paramétriques ⁄ équations : « +1 » peut donner une autre écriture juste (autre point) — compté, pas une anomalie.
          if (r.every((x) => x === "correct")) inc("modifies encore justes");
          if (r[i] === "parse_error") signaler(id, `${p} : champ ${i} « ${v[i]} » illisible`);
          parcourir(id, g.def.piege(e, p, v));
          v[i] = "abc";
          if (g.def.diagnostiquer(e, p, v)[i] !== "parse_error") signaler(id, `${p} : « abc » lisible`);
          if (!g.def.messageIllisible(e, p).includes("ne compte pas comme une tentative")) signaler(id, `${p} : message d'illisible hors gabarit`);
          const ex = c.placeholder.replace(/^ex : /, "").split(" ou ")[0];
          const w = [...juste];
          w[i] = ex;
          const rr = g.def.diagnostiquer(e, p, w);
          inc("exemples");
          if (rr.every((x) => x === "correct")) signaler(id, `${p} : exemple « ${ex} » juste`);
          if (rr[i] === "parse_error") signaler(id, `${p} : exemple « ${ex} » illisible`);
          if (!c.placeholder.startsWith("ex : ")) signaler(id, `${p} : placeholder « ${c.placeholder} »`);
        });
      }
      parcourir(id, [ad.enoncePapier?.(e), ad.construireEnonce(e), ad.reponseBreve?.(e), ad.bareme?.(e)]);
      const corr = ad.correctionDetaillee?.(e) ?? [];
      parcourir(id, corr);
      for (const c of corr)
        for (const lc of c.calcul ?? []) {
          verifierEgalites(id, lc.latex);
          const { gauche, droite } = decouperLigneCalcul(lc.latex);
          if (droite !== null) {
            verifierLatex(`${id} (gauche)`, gauche || "{}");
            verifierLatex(`${id} (droite)`, `{}${droite}`);
          }
        }
      const nd = niveauEtDuree(ad, e);
      if (nd) {
        niveaux[nom] ??= {};
        niveaux[nom][nd.niveau] = (niveaux[nom][nd.niveau] ?? 0) + 1;
        (durees[nom] ??= []).push(nd.dureeMinutes);
      }
    }
  }
  for (const f of g.familles) if (!famillesVues[f]) signaler(g.id, `famille ${f} jamais tirée`);
  return { familles: famillesVues, niveaux, durees: Object.fromEntries(Object.entries(durees).map(([k, d]) => [k, `${Math.min(...d)}–${Math.max(...d)} (moy. ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)})`])) };
}

const filtre = process.argv[3];
const bilan: Record<string, unknown> = {};
for (const g of GENS) {
  if (filtre && !g.id.endsWith(filtre)) continue;
  const t0 = Date.now();
  bilan[g.id] = { ...controler(g), ms: Date.now() - t0 };
}
console.log(JSON.stringify(bilan, null, 1));
console.log(JSON.stringify(compte));
console.log(JSON.stringify(verdicts));
console.log(anomalies.length ? `ANOMALIES :\n${anomalies.join("\n")}` : "0 anomalie");
process.exitCode = anomalies.length ? 1 : 0;
