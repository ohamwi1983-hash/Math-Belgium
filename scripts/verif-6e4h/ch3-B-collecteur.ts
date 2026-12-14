/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Calcul vectoriel dans l'espace » : 64gen35–64gen42 (14/12/2026).
 * Pour chaque copie : N tirages libres + N par variante —
 *  - familles ⁄ variantes GARDÉES seulement (et toutes tirées en libre) ;
 *  - `?code=` reproductible (même graine → même instance) ;
 *  - copie = original : même graine et même variante → même instance que le générateur 5e (6h) quand la construction de la
 *    famille n'a pas changé (64gen35, 36 sauf `origine`, 37, 38, 40, 41) ;
 *  - réponses RECALCULÉES À PART (solveurs écrits ici, sans importer les étapes), écrites de plusieurs façons (fraction,
 *    virgule, « − », √ ⁄ sqrt, « km ») et jugées justes ; chaque champ modifié refusé ; « abc » → `parse_error` avec le
 *    message au gabarit ; exemple « ex : … » lisible et jamais juste ; aucun message ciblé ni « approchée » sur une juste ;
 *  - KaTeX STRICT de tous les textes (écran, papier, corrigé, barème) ; égalités numériques du corrigé vérifiées ;
 *  - AUCUN « scalaire », « \bullet », « • », « (cours, point », « 56gen », « Chapitre n », « Al Kashi », « travail »,
 *    « drone », « directeur », « parallèles » dans ce que voit l'élève ou le professeur ;
 *  - niveau et durée par variante.
 * Quiz 64gen42 : banque (KaTeX, doublons, équilibre des verdicts, mots interdits, affirmations chiffrées recalculées),
 * session sans répétition. Usage : run.sh scripts/verif-6e4h/ch3-B-collecteur.ts [N] [filtre] */
import katex from "katex";


import { avecGraine, decoderCode, encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import { NEXISTE_PAS, AUCUNE } from "@src/entrainement/5e-6h/generateurs56/communVectorielle/etapes";
// copies
import { BANQUE_QUIZ_VECTEURS_ESPACE_64 } from "@src/entrainement/6e-4h/generateurs64/quizVecteursEspace64/banque";
import { CATALOGUE_VARIANTES as THEMES42, creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizVecteursEspace64";
// originaux 5e (6h)

import { GENS, signalements, dot, croix, n2, moins, plus, fois, eq, eqV } from "./ch3-B-solveurs";
import type { Gen, V } from "./ch3-B-solveurs";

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
const SUSPECT = /scalaire|\\bullet|•|cours, point|56gen|Chapitre \d|Kashi|travail|drone|directeur|soient parallèles|Δ|discriminant/i;
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    if (SUSPECT.test(x) || SUSPECT_CASSE.test(x)) signaler(id, `texte suspect : ${x.slice(0, 140)}`);
    if (/\b(?!(?:ABCD|EFGH|ABCDEFGH|OABCDEFG|ABDC|ABGH|TROIS)\b)[A-ZÀ-Ý]{4,}\b/.test(x.replace(/\\[a-z]+|[A-H]{3,8}/g, ""))) inc("majuscules (contrôle manuel)");
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  if (Array.isArray(x)) return x.forEach((y) => parcourir(id, y, vus));
  const o = x as Record<string, unknown>;
  if ((o.type === "latex" || o.type === "math") && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  if (typeof o.latex === "string") verifierLatex(id, o.latex);
  if (typeof o.labelLatex === "string") verifierLatex(id, o.labelLatex);
  for (const [k, v] of Object.entries(o)) if (!["svg", "figure", "scene", "touchable", "enteteHtml", "figureHtml"].includes(k) && typeof v !== "function") parcourir(id, v, vus);
}

/* ---------------- Égalités numériques du corrigé ---------------- */
function versExpr(l: string): string | null {
  let s = l
    .replace(/\\left|\\right/g, "")
    .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))")
    .replace(/(\d*)\\sqrt\{([^{}]*)\}/g, (_m, k, r) => `${k ? `${k}*` : ""}Math.sqrt(${r})`)
    .replace(/\{,\}/g, ".")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\^\{(\d+)\}/g, "**$1")
    .replace(/\^(\d)/g, "**$1")
    .replace(/\\,|\\ |\\quad/g, "")
    .replace(/[{}]/g, "");
  if (/[a-zA-Z\\]/.test(s.replace(/Math\.sqrt/g, ""))) return null;
  s = s.replace(/\)\(/g, ")*(");
  return s.trim() === "" ? null : s;
}
function verifierEgalites(id: string, l: string) {
  const morceaux = l.split(/=|\\approx/);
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
  const approx = l.includes("\\approx");
  for (let i = 1; i < valeurs.length; i++) {
    const a = valeurs[i - 1];
    const b = valeurs[i];
    if (a === null || b === null) continue;
    inc("égalités du corrigé");
    if (Math.abs(a - b) > (approx ? 0.006 * Math.max(1, Math.abs(b)) : 1e-9 * Math.max(1, Math.abs(b)))) signaler(id, `égalité FAUSSE : ${l} (${a} ≠ ${b})`);
  }
}

const sansFigure = (x: unknown) => JSON.stringify(x, (cle, v) => (cle === "touchable" || cle === "svg" ? undefined : typeof v === "function" ? undefined : v));

function controler<E>(g: Gen<E>) {
  const ad = versionPapier(g.adapt);
  const niveaux: Record<string, Record<string, number>> = {};
  const durees: Record<string, number[]> = {};
  const vues: Record<string, number> = {};
  const verdicts: Record<string, number> = {};
  const sources: [string, () => E][] = [["libre", g.libre], ...g.catalogue.map((c) => [c.id, () => g.variante(c.id)] as [string, () => E])];
  for (const [nom, gen] of sources) {
    for (let k = 0; k < N; k++) {
      const graine = 1000 + k * 7919;
      const e = avecGraine(graine, gen);
      const e2 = avecGraine(graine, gen);
      const id = `${g.id}/${nom}#${k}`;
      inc(`${g.id} tirages`);
      if (sansFigure(e) !== sansFigure(e2)) signaler(id, "?code= : deux tirages de la même graine diffèrent");
      const f = g.famille(e as never);
      if (!g.familles.includes(f)) signaler(id, `famille retirée tirée : ${f}`);
      if (nom === "libre") vues[f] = (vues[f] ?? 0) + 1;
      if (nom !== "libre" && f !== nom) signaler(id, `variante forcée ${nom} → ${f}`);
      // Copie = original (même graine, même variante).
      if (g.original && nom !== "libre" && g.original.ids.includes(nom)) {
        const o = avecGraine(graine, () => g.original!.variante(nom)) as Record<string, unknown>;
        inc("instances comparées à l'original");
        // Champs de la copie seulement (les champs des familles retirées n'existent plus dans la copie).
        const commun = Object.fromEntries(Object.keys(e as object).map((cle) => [cle, o[cle]]));
        if (sansFigure(commun) !== sansFigure(e)) signaler(id, "instance différente de l'original 5e (6h)");
      }
      // ?code= rejoué par le décodeur (même chemin que l'appli).
      if (k < 20) {
        const code = encoderCode(graine, nom === "libre" ? null : g.catalogue.findIndex((c) => c.id === nom));
        const r1 = genererAvecCode(decoderCode(code)!, g.catalogue as never, g.libre, g.variante);
        const r2 = genererAvecCode(decoderCode(code)!, g.catalogue as never, g.libre, g.variante);
        if (sansFigure(r1) !== sansFigure(r2)) signaler(id, "?code= décodé : instances différentes");
      }
      const rep = g.solveur(e, k);
      parcourir(id, g.def.consigneGenerale(e));
      for (const p of g.def.phases(e)) {
        const mode = g.def.mode(e, p);
        parcourir(id, [g.def.libelle(e, p), g.def.consigne(e, p), g.def.consigneEcran?.(e, p), g.def.aide1(e, p), g.def.aide2(e, p), g.def.reponseAttendue(e, p), g.def.recap(e, p), mode]);
        const juste = rep[p];
        if (!juste) {
          signaler(id, `pas de solveur pour l'écran ${p}`);
          continue;
        }
        const st = g.def.diagnostiquer(e, p, juste);
        inc("écrans");
        if (!st.every((x) => x === "correct")) signaler(id, `${p} : réponse juste refusée ${JSON.stringify(juste)} → ${st}`);
        if (g.def.piege(e, p, juste)) signaler(id, `${p} : message ciblé sur une réponse juste`);
        if (g.def.approchee?.(e, p, juste)) signaler(id, `${p} : « approchée » sur une réponse juste`);
        if (mode.type === "choix") {
          if (["verdict", "nature", "verdictTriangle"].includes(p)) verdicts[`${f}:${juste[0]}`] = (verdicts[`${f}:${juste[0]}`] ?? 0) + 1;
          for (const o of mode.options) if (o.id !== juste[0] && g.def.diagnostiquer(e, p, [o.id]).every((x) => x === "correct")) signaler(id, `${p} : option fausse ${o.id} acceptée`);
          parcourir(id, mode.options.map((o) => g.def.piege(e, p, [o.id])));
          continue;
        }
        if (mode.type !== "champs") continue;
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
          v[i] = `${juste[i].replace(" km", "")}+1`;
          const r = g.def.diagnostiquer(e, p, v);
          if (r[i] === "correct") signaler(id, `${p} : champ ${i} modifié accepté (${v[i]})`);
          if (r[i] === "parse_error" && p !== "expression") signaler(id, `${p} : champ ${i} « ${v[i]} » illisible`);
          v[i] = "abc";
          if (g.def.diagnostiquer(e, p, v)[i] !== "parse_error") signaler(id, `${p} : « abc » lisible`);
          const msg = g.def.messageIllisible(e, p);
          if (!/non reconnue? : écris .*par exemple .*Cette saisie ne compte pas comme une tentative\./.test(msg)) signaler(id, `${p} : message d'illisible hors gabarit « ${msg} »`);
          const ex = c.placeholder.replace(/^ex : /, "").split(" ou ")[0];
          const w = [...juste];
          w[i] = ex;
          const rr = g.def.diagnostiquer(e, p, w);
          if (rr[i] === "correct") signaler(id, `${p} : exemple « ${ex} » juste`);
          if (rr[i] === "parse_error") signaler(id, `${p} : exemple « ${ex} » illisible`);
          if (!c.placeholder.startsWith("ex : ")) signaler(id, `${p} : placeholder « ${c.placeholder} »`);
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

/* ---------------- Quiz 64gen42 ---------------- */
function controlerQuiz() {
  const bilan: Record<string, string> = {};
  const vus = new Set<string>();
  let verifies = 0;
  const morceauxLatex = (s: string) => s.split("$").filter((_m, i) => i % 2 === 1);
  const cols = (s: string): number[][] => [...s.matchAll(/\\begin\{pmatrix\}([^]*?)\\end\{pmatrix\}/g)].map((m) => m[1].split("\\\\").map((x) => Number(x.trim())));
  const points = (s: string): number[][] => [...s.matchAll(/\(([-−\d]+)\\,;\s*([-−\d]+)\\,;\s*([-−\d]+)\)/g)].map((m) => [m[1], m[2], m[3]].map((x) => Number(x.replace("−", "-"))));
  for (const t of THEMES42) {
    const banque = BANQUE_QUIZ_VECTEURS_ESPACE_64[t.id];
    const vrais = banque.filter((q) => q.reponse).length;
    bilan[t.id] = `${banque.length} affirmations, ${vrais} vraies`;
    if (banque.length < 10) signaler(`64gen42/${t.id}`, "moins de 10 affirmations");
    if (Math.abs(vrais - banque.length / 2) > 2) signaler(`64gen42/${t.id}`, `verdicts déséquilibrés (${vrais}/${banque.length})`);
    if (nombreQuestions(t.id) !== banque.length) signaler(`64gen42/${t.id}`, "nombreQuestions ≠ taille réelle");
    // Session sans répétition.
    const gen = creerGenerateurSansRepetition(t.id);
    const tires = new Set(Array.from({ length: banque.length }, () => gen().question.enonce));
    if (tires.size !== banque.length) signaler(`64gen42/${t.id}`, "répétition dans une session");
    for (const q of banque) {
      const id = `64gen42/${t.id}`;
      if (vus.has(q.enonce)) signaler(id, `doublon : ${q.enonce}`);
      vus.add(q.enonce);
      for (const s of [q.enonce, q.justification]) {
        if (s.split("$").length % 2 !== 1) signaler(id, `nombre de $ impair : ${s}`);
        for (const l of morceauxLatex(s)) verifierLatex(id, l);
        if (/scalaire|\\bullet|•|Kashi|cours, point|56gen/i.test(s)) signaler(id, `mot interdit : ${s}`);
      }
      // Affirmations chiffrées recalculées.
      const c = cols(q.enonce);
      const pts = points(q.enonce);
      const dire = (ok: boolean) => {
        verifies++;
        if (ok !== q.reponse) signaler(id, `verdict faux : ${q.enonce}`);
      };
      if (/orthogonaux\.$/.test(q.enonce) && c.length === 2 && c.every((v) => v.every(Number.isFinite))) dire(dot(c[0] as V, c[1] as V) === 0);
      else if (/colinéaires\.$/.test(q.enonce) && c.length === 2) dire(n2(croix(c[0] as V, c[1] as V)) === 0);
      else if (/à l'origine vaut/.test(q.enonce) && pts.length === 1) {
        const m = /vaut (\$\\sqrt\{(\d+)\}\$|(\d+))\./.exec(q.enonce)!;
        const val = m[2] ? Math.sqrt(Number(m[2])) : Number(m[3]);
        dire(eq(Math.sqrt(n2(pts[0] as V)), val));
      } else if (/^La distance entre/.test(q.enonce) && pts.length === 2) {
        const m = /vaut (\$\\sqrt\{(\d+)\}\$|(\d+))\./.exec(q.enonce)!;
        const val = m[2] ? Math.sqrt(Number(m[2])) : Number(m[3]);
        dire(eq(Math.sqrt(n2(moins(pts[1] as V, pts[0] as V))), val));
      } else if (/sont alignés\.$/.test(q.enonce) && pts.length === 3) dire(n2(croix(moins(pts[1] as V, pts[0] as V), moins(pts[2] as V, pts[0] as V))) === 0);
      else if (/Le milieu de/.test(q.enonce) && pts.length === 3) dire(eqV(fois(plus(pts[0] as V, pts[1] as V), 0.5), pts[2] as V));
      else if (/le vecteur \$\\overrightarrow\{(AB|CD)\}\$ a pour composantes/.test(q.enonce) && pts.length === 2 && c.length === 1) dire(eqV(moins(pts[1] as V, pts[0] as V), c[0] as V));
      else if (/La norme de/.test(q.enonce) && c.length === 1) {
        const m = /vaut (\d+)\./.exec(q.enonce)!;
        dire(eq(Math.sqrt(n2(c[0] as V)), Number(m[1])));
      } else if (/a pour composantes/.test(q.enonce) && c.length === 3) dire(eqV(plus(c[0] as V, c[1] as V), c[2] as V));
      else if (/\$3\\vec\{u\}\$ a pour composantes/.test(q.enonce) && c.length === 2) dire(eqV(fois(c[0] as V, 3), c[1] as V));
    }
  }
  const total = Object.values(BANQUE_QUIZ_VECTEURS_ESPACE_64).flat();
  bilan.total = `${total.length} affirmations, ${total.filter((q) => q.reponse).length} vraies ; ${verifies} affirmations chiffrées recalculées`;
  return bilan;
}

const bilan: Record<string, unknown> = {};
for (const g of GENS) {
  if (filtre && !g.id.endsWith(filtre)) continue;
  const t0 = Date.now();
  bilan[g.id] = { ...controler(g), ms: Date.now() - t0 };
}
if (!filtre || filtre === "42") bilan["64gen42"] = controlerQuiz();
console.log(JSON.stringify(bilan, null, 1));
for (const m of signalements) signaler("solveurs", m);
console.log(JSON.stringify(compte));
console.log(anomalies.join("\n"));
