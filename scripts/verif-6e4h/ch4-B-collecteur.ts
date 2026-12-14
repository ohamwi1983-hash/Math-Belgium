/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Géométrie analytique de l'espace » : 64gen49–64gen56 (14/12/2026).
 * Pour chaque copie : N tirages libres + N par variante —
 *  - familles ⁄ variantes GARDÉES seulement (et toutes tirées en libre) ;
 *  - `?code=` reproductible (même graine → même instance ; code encodé puis décodé) ;
 *  - copie = original : même graine et même variante → même instance que le générateur 5e (6h) (64gen49–53) ;
 *  - réponses RECALCULÉES À PART (`ch4-B-solveurs.ts`), écrites de plusieurs façons (fraction, virgule, « − », r ⁄ s ⁄ R,
 *    opérations de Gauss non réduites) et jugées justes ; chaque champ modifié refusé ; « abc » → `parse_error` avec le
 *    message au gabarit ; exemple « ex : … » lisible et jamais juste ; aucun message ciblé ni « approchée » sur une juste ;
 *  - KaTeX STRICT de tous les textes (écran, papier, corrigé, barème) ; égalités numériques du corrigé vérifiées ;
 *  - AUCUN mot interdit dans ce que voit l'élève ou le professeur : « scalaire », « • », « déterminant », « Cramer »,
 *    « mineur », « cofacteur », « Sarrus », « |A| », « distance », λ ⁄ μ ⁄ « lambda » (le manuel 4h écrit r, s), « drone »,
 *    « 56gen », « (cours, point », « synthèse n », « Chapitre n » ;
 *  - niveau et durée par variante, verdicts comptés.
 * Quiz 64gen56 : banque (KaTeX, doublons, équilibre, mots interdits, affirmations chiffrées recalculées), session sans
 * répétition. Usage : run.sh scripts/verif-6e4h/ch4-B-collecteur.ts [N] [filtre] */
import katex from "katex";

import { avecGraine, decoderCode, encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import { decoderCases, encoderCases } from "@src/entrainement/5e-4h/ui5e/ecransTrigo.types";
import { AUCUNE } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
import { BANQUE_QUIZ_ANALYTIQUE_ESPACE_64 } from "@src/entrainement/6e-4h/generateurs64/quizAnalytiqueEspace64/banque";
import { CATALOGUE_VARIANTES as THEMES56, creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizAnalytiqueEspace64";
import { GENS, signalements, dot, colin, resoudre } from "./ch4-B-solveurs";
import type { Gen, V } from "./ch4-B-solveurs";

const N = Number(process.argv[2] ?? 500);
const filtre = process.argv[3];
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
const parType: Record<string, number> = {};
function signaler(id: string, msg: string) {
  const type = `${id.replace(/#\d+$/, "").replace(/\/.*/, "")} : ${msg.replace(/-?\d+(\.\d+)?/g, "n").slice(0, 90)}`;
  parType[type] = (parType[type] ?? 0) + 1;
  if (parType[type] <= 2 && anomalies.length < 150) anomalies.push(`${id} : ${msg}`);
  inc("anomalies");
}

/* ---------------- KaTeX strict + textes ---------------- */
function verifierLatex(id: string, l: string) {
  inc("formules KaTeX");
  try {
    katex.renderToString(l, { throwOnError: true, strict: "error" });
  } catch (err) {
    signaler(id, `KaTeX : ${l.slice(0, 160)} → ${(err as Error).message.slice(0, 100)}`);
  }
}
const SUSPECT_CASSE = /NaN|undefined|\[object|Infinity/;
export const INTERDITS = /scalaire|\\bullet|•|déterminant|cramer|mineur|cofacteur|sarrus|\|A\||distance|λ|μ|µ|\\lambda|\\mu(?![a-z])|lambda|\bmu\b|drone|56gen|cours, point|synthèse \d|Chapitre \d/i;
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    if (INTERDITS.test(x) || SUSPECT_CASSE.test(x)) signaler(id, `texte suspect : ${x.slice(0, 160)}`);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  if (Array.isArray(x)) return x.forEach((y) => parcourir(id, y, vus));
  const o = x as Record<string, unknown>;
  if ((o.type === "latex" || o.type === "math") && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  if (typeof o.latex === "string") verifierLatex(id, o.latex);
  if (typeof o.labelLatex === "string") verifierLatex(id, o.labelLatex);
  for (const [k, v] of Object.entries(o)) if (!["svg", "figure", "enteteHtml", "figureHtml", "formes"].includes(k) && typeof v !== "function") parcourir(id, v, vus);
}

/* ---------------- Égalités numériques du corrigé ---------------- */
function versExpr(l: string): string | null {
  let s = l
    .replace(/\\left|\\right/g, "")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/\{,\}/g, ".")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\\,|\\ |\\quad/g, "")
    .replace(/[{}]/g, "");
  if (/[a-zA-Z\\|]/.test(s)) return null;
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
    inc("égalités du corrigé");
    if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) signaler(id, `égalité FAUSSE : ${l} (${a} ≠ ${b})`);
  }
}

const sansFigure = (x: unknown) => JSON.stringify(x, (cle, v) => (cle === "svg" ? undefined : typeof v === "function" ? undefined : v));
const estJuste = (st: string[]) => st.every((x) => x === "correct");

function controler<E>(g: Gen<E>) {
  const ad = versionPapier(g.adapt);
  const niveaux: Record<string, Record<string, number>> = {};
  const durees: Record<string, number[]> = {};
  const vues: Record<string, number> = {};
  const verdicts: Record<string, number> = {};
  const sources: [string, () => E][] = [["libre", g.libre], ...g.catalogue.map((c) => [c.id, () => g.variante(c.id)] as [string, () => E])];
  for (const [nom, genr] of sources) {
    for (let k = 0; k < N; k++) {
      const graine = 1000 + k * 7919;
      const e = avecGraine(graine, genr);
      const e2 = avecGraine(graine, genr);
      const id = `${g.id}/${nom}#${k}`;
      inc(`${g.id} tirages`);
      if (sansFigure(e) !== sansFigure(e2)) signaler(id, "?code= : deux tirages de la même graine diffèrent");
      const f = g.famille(e as never);
      if (!g.familles.includes(f)) signaler(id, `famille retirée tirée : ${f}`);
      if (nom === "libre") vues[f] = (vues[f] ?? 0) + 1;
      if (nom !== "libre" && f !== nom) signaler(id, `variante forcée ${nom} → ${f}`);
      if (g.original && nom !== "libre" && g.original.ids.includes(nom)) {
        const o = avecGraine(graine, () => g.original!.variante(nom)) as Record<string, unknown>;
        inc("instances comparées à l'original");
        const commun = Object.fromEntries(Object.keys(e as object).map((cle) => [cle, o[cle]]));
        if (sansFigure(commun) !== sansFigure(e)) signaler(id, "instance différente de l'original 5e (6h)");
      }
      if (k < 20) {
        const code = encoderCode(graine, nom === "libre" ? null : g.catalogue.findIndex((c) => c.id === nom));
        const r1 = genererAvecCode(decoderCode(code)!, g.catalogue as never, g.libre, g.variante);
        const r2 = genererAvecCode(decoderCode(code)!, g.catalogue as never, g.libre, g.variante);
        if (sansFigure(r1) !== sansFigure(r2)) signaler(id, "?code= décodé : instances différentes");
      }
      const rep = g.solveur(e, k);
      parcourir(id, g.def.consigneGenerale(e));
      const phases = g.def.phases(e);
      for (const p of Object.keys(rep)) if (!phases.includes(p)) signaler(id, `écran attendu absent : ${p} (écrans ${phases.join(", ")})`);
      for (const p of phases) {
        const mode = g.def.mode(e, p);
        parcourir(id, [g.def.libelle(e, p), g.def.consigne(e, p), g.def.consigneEcran?.(e, p), g.def.aide1(e, p), g.def.aide2(e, p), g.def.reponseAttendue(e, p), g.def.recap(e, p), g.def.explicationChoix?.(e, p), g.def.messageIllisible(e, p), mode, g.def.copie?.(e, p)]);
        const juste = rep[p];
        if (!juste) {
          signaler(id, `pas de solveur pour l'écran ${p}`);
          continue;
        }
        const st = g.def.diagnostiquer(e, p, juste);
        inc("écrans");
        if (!estJuste(st)) signaler(id, `${p} : réponse juste refusée ${JSON.stringify(juste)} → ${st}`);
        if (g.def.piege(e, p, juste)) signaler(id, `${p} : message ciblé sur une réponse juste`);
        if (g.def.approchee?.(e, p, juste)) signaler(id, `${p} : « approchée » sur une réponse juste`);
        if (mode.type === "choix") {
          verdicts[`${p}:${juste[0]}`] = (verdicts[`${p}:${juste[0]}`] ?? 0) + 1;
          for (const o of mode.options) if (o.id !== juste[0] && estJuste(g.def.diagnostiquer(e, p, [o.id]))) signaler(id, `${p} : option fausse ${o.id} acceptée`);
          parcourir(id, mode.options.map((o) => g.def.piege(e, p, [o.id])));
          continue;
        }
        if (mode.type !== "champs") continue;
        const msg = g.def.messageIllisible(e, p);
        if (!/non reconnue?.*: écris .*par exemple .*Cette saisie ne compte pas comme une tentative\./.test(msg)) signaler(id, `${p} : message d'illisible hors gabarit « ${msg} »`);
        mode.champs.forEach((c, i) => {
          const v = [...juste];
          const s = c.saisie;
          const tester = (val: string, quoi: string, attendu: "faux" | "illisible") => {
            const w = [...juste];
            w[i] = val;
            const r = g.def.diagnostiquer(e, p, w);
            if (attendu === "faux" && r[i] === "correct") signaler(id, `${p} : ${quoi} accepté (${val})`);
            if (attendu === "faux" && r[i] === "parse_error") signaler(id, `${p} : ${quoi} illisible (${val})`);
            if (attendu === "illisible" && r[i] !== "parse_error") signaler(id, `${p} : ${quoi} lisible (${val})`);
            if (attendu === "faux" && r[i] !== "correct") parcourir(id, g.def.piege(e, p, w));
          };
          tester("abc", "« abc »", "illisible");
          if (s?.type === "liste") {
            tester(juste[i] === AUCUNE ? "13/7" : AUCUNE, "liste inversée", "faux");
            return;
          }
          if (s?.type === "matrice") {
            const cases = decoderCases(juste[i]);
            cases[0] = `${cases[0]}+1`;
            tester(encoderCases(cases), "case modifiée", "faux");
            return;
          }
          if (s?.type === "ensembleSolutions") {
            inc("ensembles jugés");
            if (juste[i] === "vide") tester(encoderCases(["unique", "1", "2", "3"]), "ensemble faux", "faux");
            else {
              const cases = decoderCases(juste[i]);
              cases[1] = `${cases[1]} + 1`;
              tester(encoderCases(cases), "champ de l'ensemble modifié", "faux");
              tester("vide", "ensemble vide", "faux");
              for (const [forme, ex] of Object.entries(s.placeholders)) {
                const t = ex!.replace(/^ex : /, "");
                if (/λ|μ|lambda/.test(t)) signaler(id, `${p} : exemple en λ ⁄ μ « ${t} »`);
                const w = [...juste];
                w[i] = encoderCases([forme, t, t, t]);
                if (estJuste(g.def.diagnostiquer(e, p, w))) signaler(id, `${p} : exemple « ${t} » juste`);
              }
            }
            return;
          }
          if (/leftarrow/.test(c.labelLatex ?? "")) {
            tester("L1 + L2 + L3", "opération à trois lignes", "faux");
            const ex = c.placeholder.replace(/^ex : /, "");
            tester(ex, `exemple « ${ex} »`, "faux");
            return;
          }
          v[i] = `${juste[i]}+1`;
          const r = g.def.diagnostiquer(e, p, v);
          if (r[i] === "correct") signaler(id, `${p} : champ ${i} modifié accepté (${v[i]})`);
          if (!c.placeholder.startsWith("ex : ")) signaler(id, `${p} : placeholder « ${c.placeholder} »`);
          const ex = c.placeholder.replace(/^ex : /, "").split(" ou ")[0];
          tester(ex, `exemple « ${ex} »`, "faux");
        });
      }
      const papier = [ad.enoncePapier?.(e), ad.construireEnonce(e), ad.reponseBreve?.(e), ad.bareme?.(e), ad.profilInstance?.(e), ad.titreDocument];
      parcourir(id, papier);
      const corr = ad.correctionDetaillee?.(e) ?? [];
      parcourir(id, corr);
      inc("corrigés");
      for (const c of corr) for (const lc of (c as { calcul?: { latex: string }[] }).calcul ?? []) verifierEgalites(id, lc.latex);
      const nd = niveauEtDuree(ad as never, e);
      if (nd) {
        niveaux[nom] ??= {};
        niveaux[nom][nd.niveau] = (niveaux[nom][nd.niveau] ?? 0) + 1;
        (durees[nom] ??= []).push(nd.dureeMinutes);
      }
    }
  }
  for (const f of g.familles) if (!vues[f]) signaler(g.id, `famille ${f} jamais tirée en libre`);
  return {
    familles: vues,
    verdicts,
    niveaux,
    durees: Object.fromEntries(Object.entries(durees).map(([k, d]) => [k, `${Math.min(...d)}–${Math.max(...d)} (moy. ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)})`])),
  };
}

/* ---------------- Quiz 64gen56 ---------------- */
type Lin = { a: number[]; c: number };
/** Expression linéaire en x, y, z (« 4x+6y+3z », « \dfrac{y}{3} »). */
function lireLin(t: string): Lin | null {
  let s = t.replace(/\\dfrac\{([xyz])\}\{(\d+)\}/g, "(1/$2)$1").replace(/\{,\}/g, ".").replace(/\s/g, "");
  if (s === "") return null;
  if (!/^[-+]/.test(s)) s = `+${s}`;
  const r: Lin = { a: [0, 0, 0], c: 0 };
  const re = /([-+])(\(1\/\d+\)|\d+(?:\.\d+)?)?([xyz])?/g;
  let m: RegExpExecArray | null;
  let lu = 0;
  while ((m = re.exec(s)) && m[0] !== "") {
    lu += m[0].length;
    const sg = m[1] === "-" ? -1 : 1;
    const k = m[2] ? (m[2].startsWith("(") ? 1 / Number(m[2].slice(3, -1)) : Number(m[2])) : 1;
    if (m[3]) r.a["xyz".indexOf(m[3])] += sg * k;
    else if (m[2]) r.c += sg * k;
    else return null;
  }
  return lu === s.length ? r : null;
}
/** Plans d'un énoncé : chaque « $…=…$ » qui est une équation en x, y, z (a·X = d). */
function plans(s: string): { n: number[]; d: number }[] {
  const res: { n: number[]; d: number }[] = [];
  for (const l of s.split("$").filter((_m, i) => i % 2 === 1)) {
    const eqs = l.includes("\\begin{cases}") ? l.replace(/.*\\begin\{cases\}|\\end\{cases\}.*/g, "").split("\\\\") : [l];
    for (const e of eqs) {
      const m = e.split("=");
      if (m.length !== 2 || !/[xyz]/.test(m[0]) || /[a-wA-Z]|\\(?!dfrac)/.test(m[0].replace(/\\dfrac/g, "").replace(/[xyz]/g, ""))) continue;
      const g = lireLin(m[0]);
      const d = lireLin(m[1]);
      if (!g || !d || d.a.some((x) => x !== 0)) continue;
      res.push({ n: g.a, d: d.c - g.c });
    }
  }
  return res;
}
const colonnes = (s: string): number[][] => [...s.matchAll(/\\begin\{pmatrix\}([^]*?)\\end\{pmatrix\}/g)].map((m) => m[1].split("\\\\").map((x) => Number(x.trim().replace("{,}", "."))));
const points = (s: string): number[][] => [...s.matchAll(/\(([-\d]+)\\,;\s*([-\d]+)\\,;\s*([-\d]+)\)/g)].map((m) => [m[1], m[2], m[3]].map(Number));

function controlerQuiz() {
  const bilan: Record<string, string> = {};
  const vus = new Set<string>();
  let verifies = 0;
  const morceauxLatex = (s: string) => s.split("$").filter((_m, i) => i % 2 === 1);
  for (const t of THEMES56) {
    const banque = BANQUE_QUIZ_ANALYTIQUE_ESPACE_64[t.id];
    const vrais = banque.filter((q) => q.reponse).length;
    bilan[t.id] = `${banque.length} affirmations, ${vrais} vraies`;
    if (banque.length < 10) signaler(`64gen56/${t.id}`, "moins de 10 affirmations");
    if (vrais > 7 || banque.length - vrais > 7) signaler(`64gen56/${t.id}`, `plus de 7 d'une même réponse (${vrais}/${banque.length})`);
    if (nombreQuestions(t.id) !== banque.length) signaler(`64gen56/${t.id}`, "nombreQuestions ≠ taille réelle");
    const gen = creerGenerateurSansRepetition(t.id);
    const tires = new Set(Array.from({ length: banque.length }, () => gen().question.enonce));
    if (tires.size !== banque.length) signaler(`64gen56/${t.id}`, "répétition dans une session");
    for (const q of banque) {
      const id = `64gen56/${t.id}`;
      if (vus.has(q.enonce)) signaler(id, `doublon : ${q.enonce}`);
      vus.add(q.enonce);
      for (const s of [q.enonce, q.justification]) {
        if (s.split("$").length % 2 !== 1) signaler(id, `nombre de $ impair : ${s}`);
        for (const l of morceauxLatex(s)) verifierLatex(id, l);
        if (INTERDITS.test(s)) signaler(id, `mot interdit : ${s}`);
      }
      // Affirmations chiffrées recalculées (plans, points, vecteurs lus dans l'énoncé).
      const pl = plans(q.enonce);
      const c = colonnes(q.enonce);
      const pts = points(q.enonce);
      const dire = (ok: boolean, quoi: string) => {
        verifies++;
        if (ok !== q.reponse) signaler(id, `verdict faux (${quoi}) : ${q.enonce}`);
      };
      const E = q.enonce;
      if (/appartient au plan/.test(E) && pl.length === 1 && pts.length === 1) dire(dot(pts[0] as V, pl[0].n as V) === pl[0].d, "point du plan");
      else if (/^Les plans .* sont perpendiculaires\.$/.test(E) && pl.length === 2) dire(dot(pl[0].n as V, pl[1].n as V) === 0, "plans perpendiculaires");
      else if (/^Les plans .* sont parallèles/.test(E) && pl.length === 2) {
        const par = colin(pl[0].n as V, pl[1].n as V);
        const k = pl[1].n.find((x) => x !== 0)! / pl[0].n.find((x) => x !== 0)!;
        dire(par && (/distincts/.test(E) ? Math.abs(pl[1].d - k * pl[0].d) > 1e-9 : true), "plans parallèles");
      } else if (/coupe l'axe \$O([xyz])\$ au point/.test(E) && pl.length === 1 && pts.length === 1) {
        const ax = "xyz".indexOf(/axe \$O([xyz])\$/.exec(E)![1]);
        const attendu = [0, 0, 0];
        attendu[ax] = pl[0].d / pl[0].n[ax];
        dire(pts[0].every((v, i) => Math.abs(v - attendu[i]) < 1e-9), "trace sur un axe");
      } else if (/de vecteur normal .* a pour équation/.test(E) && pts.length === 1 && c.length === 1 && pl.length === 1) {
        dire(colin(c[0] as V, pl[0].n as V) && Math.abs(dot(pl[0].n as V, pts[0] as V) - pl[0].d) < 1e-9, "plan par un point et un vecteur normal");
      } else if (/est normal au plan/.test(E) && c.length === 1 && pl.length === 1) dire(colin(c[0] as V, pl[0].n as V), "vecteur normal");
      else if (/est un vecteur directeur du plan/.test(E) && c.length === 1 && pl.length === 1) dire(dot(c[0] as V, pl[0].n as V) === 0, "vecteur directeur d'un plan");
      else if (/est perpendiculaire au plan/.test(E) && c.length === 1 && pl.length === 1) dire(colin(c[0] as V, pl[0].n as V), "droite perpendiculaire au plan");
      else if (/est parallèle au plan/.test(E) && c.length === 1 && pl.length === 1) dire(dot(c[0] as V, pl[0].n as V) === 0, "droite parallèle au plan");
      else if (/est solution du système/.test(E) && pts.length === 1 && pl.length >= 2) dire(pl.every((p) => Math.abs(dot(p.n as V, pts[0] as V) - p.d) < 1e-9), "triplet solution");
      else if (/n'a aucune solution\.$/.test(E) && pl.length >= 2) {
        const r = resoudre(pl.map((p) => [...p.n, p.d]));
        dire(r.rangAug > r.rang, "système sans solution");
      } else if (/décrivent le même plan/.test(E) && pl.length === 2) dire(colin(pl[0].n as V, pl[1].n as V) && Math.abs(pl[1].d * pl[0].n[0] - pl[0].d * pl[1].n[0]) < 1e-9, "même plan");
    }
  }
  const total = Object.values(BANQUE_QUIZ_ANALYTIQUE_ESPACE_64).flat();
  bilan.total = `${total.length} affirmations, ${total.filter((q) => q.reponse).length} vraies ; ${verifies} affirmations chiffrées recalculées`;
  return bilan;
}

const bilan: Record<string, unknown> = {};
for (const g of GENS) {
  if (filtre && !g.id.endsWith(filtre)) continue;
  const t0 = Date.now();
  bilan[g.id] = { ...controler(g), ms: Date.now() - t0 };
}
if (!filtre || filtre === "56") bilan["64gen56"] = controlerQuiz();
console.log(JSON.stringify(bilan, null, 1));
for (const m of signalements) signaler("solveurs", m);
console.log(JSON.stringify(compte));
console.log(anomalies.join("\n"));
