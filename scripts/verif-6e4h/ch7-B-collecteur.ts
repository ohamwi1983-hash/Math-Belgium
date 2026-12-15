/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Variables aléatoires et lois de probabilités » : 64gen90–64gen97 (15/12/2026).
 * Pour chaque copie : N tirages libres + N par variante —
 *  - familles ⁄ variantes GARDÉES seulement (64gen90 : B et D, jamais A, C, E ni D « centrée » ; 64gen93 : jamais « systeme » ;
 *    64gen94 : jamais « exactement » ni « moins de » ; 64gen96 : jamais « continuite »), toutes tirées ;
 *  - `?code=` reproductible (encodé ⁄ décodé ⁄ rejoué) ; copie = original 6e (6h) à graine et variante égales quand le tirage
 *    de la famille est inchangé ;
 *  - KaTeX STRICT de toutes les formules (écrans, aides, réponses, énoncé et corrigé papier, barème) ; barème = 4 ;
 *  - 0 mot interdit (Bayes, continuité, Tchebychev, hypergéométrique, géométrique, König, 68,27 ⁄ 95,45 ⁄ 99,73, « cours,
 *    point n », « Chapitre n », 6genN ; « Poisson » seulement dans 64gen95, dans les erreurs λ ⁄ contraire de 64gen96 et dans le
 *    thème `loiPoisson` du quiz) ;
 *  - réponses RECALCULÉES À PART : Φ par une intégration de Simpson INDÉPENDANTE (puis table arrondie à 10⁻⁴, comparée à la
 *    table partagée `lib/tablePhi.ts` case par case), lecture inverse par balayage de toutes les cases, loi binomiale exacte
 *    par produits, loi de Poisson par la formule ; réponses justes jugées « correct » (plusieurs écritures), réponse modifiée
 *    refusée, « abc » → `parse_error`, exemple « ex : … » jamais juste et toujours lisible.
 * Quiz 64gen97 : banque (KaTeX, doublons, équilibre des verdicts par thème, mots interdits, Poisson au seul thème `loiPoisson`,
 * tailles = `nombreQuestions`), session sans répétition, banque servie au panneau sous `lois-probabilite`, banque 6h intacte.
 * Usage : scratchpad/6e4h/ch7/generateurs-B/run.sh scripts/verif-6e4h/ch7-B-collecteur.ts [N] */
import katex from "katex";
import { avecGraine, decoderCode, encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { valeurTablePhi } from "@src/lib/tablePhi";
import { chargerThemeVraiFaux } from "@src/lib/banquesVraiFaux";
// 64gen90
import * as I90 from "@src/entrainement/6e-4h/generateurs64/loiNormale64/generateurs6e/loiNormale";
import * as O90 from "@src/entrainement/6e-6h/generateurs6e/loiNormale";
import { adaptateurEvaluationLoiNormale as A90 } from "@src/entrainement/6e-4h/generateurs64/loiNormale64/generateurs6e/loiNormale/exportEvaluation";
import { DEFINITION_6GEN51 as D90 } from "@src/entrainement/6e-4h/generateurs64/loiNormale64/moteur6e/verificationLoiNormale";
import { FORMAT_6GEN51 as F90 } from "@src/entrainement/6e-4h/generateurs64/loiNormale64/ui6e/formatLoiNormale";
import { phasesPourExercice as P90 } from "@src/entrainement/6e-4h/generateurs64/loiNormale64/moteur6e/typesLoiNormale";
// 64gen91
import * as I91 from "@src/entrainement/6e-4h/generateurs64/lectureTablePhi64/generateurs6e/lectureTablePhi";
import * as O91 from "@src/entrainement/6e-6h/generateurs6e/lectureTablePhi";
import { adaptateurEvaluationLTP as A91 } from "@src/entrainement/6e-4h/generateurs64/lectureTablePhi64/generateurs6e/lectureTablePhi/exportEvaluation";
import { DEFINITION_LTP as D91 } from "@src/entrainement/6e-4h/generateurs64/lectureTablePhi64/ui6e/formatLectureTablePhi";
// 64gen92
import * as I92 from "@src/entrainement/6e-4h/generateurs64/courbeGauss64/generateurs6e/courbeGauss";
import * as O92 from "@src/entrainement/6e-6h/generateurs6e/courbeGauss";
import { adaptateurEvaluationCG as A92 } from "@src/entrainement/6e-4h/generateurs64/courbeGauss64/generateurs6e/courbeGauss/exportEvaluation";
import { DEFINITION_CG as D92, bonneOption as bonne92 } from "@src/entrainement/6e-4h/generateurs64/courbeGauss64/ui6e/formatCourbeGauss";
// 64gen93
import * as I93 from "@src/entrainement/6e-4h/generateurs64/normaleParametres64/generateurs6e/normaleParametres";
import * as O93 from "@src/entrainement/6e-6h/generateurs6e/normaleParametres";
import { adaptateurEvaluationNP as A93 } from "@src/entrainement/6e-4h/generateurs64/normaleParametres64/generateurs6e/normaleParametres/exportEvaluation";
import { DEFINITION_NP as D93 } from "@src/entrainement/6e-4h/generateurs64/normaleParametres64/ui6e/formatNormaleParametres";
import { proportion as proportion93, xDe as xDe93 } from "@src/entrainement/6e-4h/generateurs64/normaleParametres64/core6e/normaleParametres";
// 64gen94
import * as I94 from "@src/entrainement/6e-4h/generateurs64/approximationNormale64/generateurs6e/approximationNormale";
import { adaptateurEvaluationAN as A94 } from "@src/entrainement/6e-4h/generateurs64/approximationNormale64/generateurs6e/approximationNormale/exportEvaluation";
import { DEFINITION_AN as D94 } from "@src/entrainement/6e-4h/generateurs64/approximationNormale64/ui6e/formatApproximationNormale";
// 64gen95
import * as I95 from "@src/entrainement/6e-4h/generateurs64/loiPoisson64/generateurs6e/loiPoisson";
import * as O95 from "@src/entrainement/6e-6h/generateurs6e/loiPoisson";
import { adaptateurEvaluationLoiPoisson as A95 } from "@src/entrainement/6e-4h/generateurs64/loiPoisson64/generateurs6e/loiPoisson/exportEvaluation";
import { DEFINITION_6GEN53 as D95 } from "@src/entrainement/6e-4h/generateurs64/loiPoisson64/moteur6e/verificationLoiPoisson";
import { FORMAT_6GEN53 as F95 } from "@src/entrainement/6e-4h/generateurs64/loiPoisson64/ui6e/formatLoiPoisson";
import { phasesPourExercice as P95 } from "@src/entrainement/6e-4h/generateurs64/loiPoisson64/moteur6e/typesLoiPoisson";
// 64gen96
import * as I96 from "@src/entrainement/6e-4h/generateurs64/detectiveLois64/generateurs6e/detectiveVariablesAleatoires";
import * as O96 from "@src/entrainement/6e-6h/generateurs6e/detectiveVariablesAleatoires";
import { adaptateurEvaluationDVA as A96 } from "@src/entrainement/6e-4h/generateurs64/detectiveLois64/generateurs6e/detectiveVariablesAleatoires/exportEvaluation";
import { DEFINITION_DVA as D96, numeroLigneFausse } from "@src/entrainement/6e-4h/generateurs64/detectiveLois64/ui6e/formatDetectiveVariablesAleatoires";
// 64gen97
import { BANQUE_QUIZ_LOIS_64 } from "@src/entrainement/6e-4h/generateurs64/quizLois64/generateurs6e/quizVariablesAleatoires/banque";
import { CATALOGUE_VARIANTES as CAT97, creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizLois64/generateurs6e/quizVariablesAleatoires";

const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
const dejaVues = new Set<string>();
function signaler(id: string, msg: string) {
  inc("anomalies");
  const m = `${id} : ${msg}`;
  if (dejaVues.has(m)) return;
  dejaVues.add(m);
  if (anomalies.length < 200) anomalies.push(m);
}
function verifierLatex(id: string, l: string) {
  inc("formules KaTeX");
  try {
    katex.renderToString(l, { throwOnError: true, strict: "error" });
  } catch (err) {
    signaler(id, `KaTeX : ${l.slice(0, 160)} → ${(err as Error).message.slice(0, 100)}`);
  }
}
const INTERDIT = /Bayes|continuit|Tcheb|hypergéom|géométrique|König|cours, point|cours, §|Chapitre \d|6gen\d|NaN|undefined|\[object|Infinity/;
const POISSON_PERMIS = new Set(["64gen95"]);
function texteInterdit(id: string, s: string, poissonPermis: boolean) {
  if (INTERDIT.test(s)) signaler(id, `texte interdit : ${s.slice(0, 160)}`);
  if (!poissonPermis && /Poisson/.test(s)) signaler(id, `« Poisson » hors du complément : ${s.slice(0, 120)}`);
}
let poissonCourant = false;
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    texteInterdit(id, x, poissonCourant);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  const o = x as Record<string, unknown>;
  if ((o.type === "latex" || o.type === "math") && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  for (const [k, v] of Object.entries(o)) {
    if ((k === "latex" || k === "formule" || k === "labelLatex") && typeof v === "string") verifierLatex(id, v);
    else if (k === "svg" || k === "figureHtml" || k === "enteteHtml") {
      if (typeof v === "string") texteInterdit(id, v.replace(/<[^>]*>/g, " "), poissonCourant);
    } else parcourir(id, v, vus);
  }
}
/** Mini-syntaxe « texte $latex$ » des formats du socle combinatoire : chaque formule en KaTeX strict. */
function texteRiche(id: string, s: string | undefined) {
  if (!s) return;
  texteInterdit(id, s, poissonCourant);
  s.split("$").forEach((m, i) => {
    if (i % 2 === 1) verifierLatex(id, m);
  });
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "function" ? undefined : v));

function papier(id: string, adapt: AdaptateurFeuilleExercices<any>, e: unknown) {
  const a = versionPapier(adapt as AdaptateurFeuilleExercices<never>) as unknown as AdaptateurFeuilleExercices<any>;
  parcourir(id, a.construireEnonce(e));
  parcourir(id, a.construireCorrection(e));
  if (a.enoncePapier) parcourir(id, a.enoncePapier(e));
  if (a.correctionDetaillee) parcourir(id, a.correctionDetaillee(e));
  if (a.reponseBreve) parcourir(id, a.reponseBreve(e));
  if (a.bareme) {
    const b = a.bareme(e);
    parcourir(id, b);
    const somme = (b.criteres ?? []).reduce((s: number, c: { points?: number }) => s + (c.points ?? 0), 0);
    if (Math.abs(somme - 4) > 1e-9) signaler(id, `barème : total ${somme}`);
  }
  if (a.profilInstance) parcourir(id, a.profilInstance(e));
  const nd = niveauEtDuree(a as AdaptateurFeuilleExercices<never>, e as never);
  inc(`${id} niveau ${nd.niveau} · ${nd.dureeMinutes} min`);
  inc("sorties papier");
}

// ---------------- solveurs indépendants ----------------
/** Φ par Simpson (2 000 pas), sans rien emprunter au site. */
function phiSimpson(z: number): number {
  const neg = z < 0;
  const b = Math.abs(z);
  const n = 2000;
  const h = b / n;
  const f = (t: number) => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI);
  let s = f(0) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(i * h);
  const v = 0.5 + (s * h) / 3;
  return neg ? 1 - v : v;
}
const r4 = (x: number) => Math.round(x * 1e4 + 1e-9) / 1e4;
const r2 = (x: number) => Math.round(x * 100 + (x >= 0 ? 1e-9 : -1e-9)) / 100;
const r1 = (x: number) => Math.round(x * 10 + (x >= 0 ? 1e-9 : -1e-9)) / 10;
/** Table (4 décimales) pour z ≥ 0 au centième, calculée ici. */
const TABLE: number[] = Array.from({ length: 400 }, (_, i) => r4(phiSimpson(i / 100)));
const T = (z: number) => (z >= 0 ? TABLE[Math.round(z * 100)]! : r4(1 - TABLE[Math.round(-z * 100)]!));
/** Toutes les cases (z ≥ 0) les plus proches d'une valeur. */
function inverse(v: number): number[] {
  let best = Infinity;
  for (let i = 0; i < 350; i++) best = Math.min(best, Math.abs(TABLE[i]! - v));
  const r: number[] = [];
  for (let i = 0; i < 350; i++) if (Math.abs(Math.abs(TABLE[i]! - v) - best) < 1e-12) r.push(i / 100);
  return r;
}
{
  let ecarts = 0;
  for (let i = 0; i < 350; i++) if (Math.abs(valeurTablePhi(i / 100) - TABLE[i]!) > 1e-9) ecarts++;
  if (ecarts) signaler("table", `${ecarts} cases de la table partagée diffèrent de Φ (Simpson) arrondie à 10⁻⁴`);
  else inc("table de Φ partagée : cases identiques au calcul indépendant", 350);
}
const lnFact = (n: number) => {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
};
const binom = (n: number, p: number, k: number) => Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
const poisson = (l: number, k: number) => Math.exp(-l + k * Math.log(l) - lnFact(k));
const virg = (x: number, d?: number) => (d === undefined ? String(x) : x.toFixed(d)).replace(".", ",").replace("-", "−");

function attendu(id: string, statut: string, quoi: string) {
  if (statut === "correct") inc(`${id} réponses justes acceptées`);
  else signaler(id, `${quoi} : réponse juste jugée ${statut}`);
}
function refuse(id: string, statut: string, quoi: string) {
  if (statut === "not_equivalent") inc(`${id} réponses fausses refusées`);
  else signaler(id, `${quoi} : réponse fausse jugée ${statut}`);
}
function illisible(id: string, statut: string, quoi: string) {
  if (statut === "parse_error") inc(`${id} illisibles → parse_error`);
  else signaler(id, `${quoi} : saisie illisible jugée ${statut}`);
}
const tous = (s: string | string[]) => (Array.isArray(s) ? (s.includes("parse_error") ? "parse_error" : s.every((x) => x === "correct") ? "correct" : "not_equivalent") : s);
function exemples(id: string, D: (ph: string, v: string[]) => string, ph: string, placeholders: (string | undefined)[]) {
  const ex = placeholders.map((p) => (p ?? "").replace(/^ex : /, "").split(" ou ")[0]!);
  if (placeholders.some((p) => p !== undefined && !/^ex : /.test(p) && !/^par exemple /.test(p))) signaler(id, `placeholder sans « ex : » en ${ph}`);
  if (placeholders.some((p) => p === undefined)) signaler(id, `champ sans exemple en ${ph}`);
  const s = D(ph, ex);
  if (s === "correct") signaler(id, `exemple « ${ex.join(" | ")} » jugé juste en ${ph}`);
  else if (s === "parse_error") signaler(id, `exemple « ${ex.join(" | ")} » illisible en ${ph}`);
  else inc(`${id} exemples jamais justes (lisibles)`);
}
/** Écrans du socle `AppEcransTrigo` : textes, KaTeX, messages, exemples. */
function textesEcrans(id: string, Def: any, e: any) {
  parcourir(id, Def.consigneGenerale(e));
  for (const ph of Def.phases(e)) {
    parcourir(id, Def.consigne(e, ph));
    parcourir(id, Def.aide1(e, ph));
    parcourir(id, Def.aide2(e, ph));
    parcourir(id, Def.reponseAttendue(e, ph));
    parcourir(id, Def.mode(e, ph));
    if (Def.correction) parcourir(id, Def.correction(e));
    const m = Def.mode(e, ph);
    if (m.type === "champs") {
      const msg = Def.messageIllisible(e, ph);
      if (!/non reconnue? :/.test(msg) || !/ne compte pas comme une tentative/.test(msg)) signaler(id, `message d'illisible hors gabarit : ${msg}`);
      const D = (p: string, v: string[]) => tous(Def.diagnostiquer(e, p, v));
      if (!m.champs.some((c: any) => /^par exemple/.test(c.placeholder ?? ""))) exemples(id, D, ph, m.champs.map((c: any) => c.placeholder));
    }
  }
}
/** Écrans du socle combinatoire (64gen90, 64gen95). */
function textesCombi(id: string, F: any, P: (e: any) => string[], Def: any, e: any) {
  for (const fr of [...F.consigneGenerale(e), ...F.donnees(e).flat()]) parcourir(id, fr);
  for (const ph of P(e)) {
    parcourir(id, F.consigneEcran(e, ph));
    for (const a of F.aides(e, ph)) {
      texteRiche(id, a.texte);
      if (a.latex) verifierLatex(id, a.latex);
    }
    for (const l of F.reponseAttendue(e, ph)) verifierLatex(id, l);
    parcourir(id, F.explication(e, ph));
    const champs = F.champs(e, ph);
    for (const c of champs) texteRiche(id, c.label);
    const textes = champs.filter((c: any) => c.type === "texte");
    if (textes.length) exemples(id, (p, v) => tous(Def.diagnostiquer(e, p, v)), ph, textes.map((c: any) => c.placeholder));
  }
}

// ---------------- 64gen90 ----------------
function controle90(e: any) {
  const id = "64gen90";
  textesCombi(id, F90, P90, D90, e);
  const D = (ph: string, v: string[]) => tous(D90.diagnostiquer(e, ph as never, v) as string[]);
  if (e.famille === "B") {
    const z1 = r2((e.x1 - e.mu) / e.sigma);
    const z2 = e.x2 === null ? null : r2((e.x2 - e.mu) / e.sigma);
    let forme: string;
    let P: number;
    if (e.sousType === "inferieur") [forme, P] = [z1 >= 0 ? "phi" : "unMoinsPhi", T(z1)];
    else if (e.sousType === "superieur") [forme, P] = [z1 >= 0 ? "unMoinsPhi" : "phi", r4(1 - T(z1))];
    else [forme, P] = [z1 >= 0 ? "diff" : z2! <= 0 ? "diffInverse" : "sommeMoinsUn", r4(T(z2!) - T(z1))];
    inc(`64gen90 B ${e.sousType}`);
    attendu(id, D("bZ", z2 === null ? [virg(z1, 2)] : [virg(z1, 2), virg(z2, 2)]), "z");
    refuse(id, D("bZ", z2 === null ? [virg(-z1 || 0.5, 2)] : [virg(-z1 || 0.5, 2), virg(z2, 2)]), "z de signe opposé");
    illisible(id, D("bZ", z2 === null ? ["abc"] : ["abc", "1"]), "z");
    attendu(id, D("bForme", [forme]), "forme Φ");
    refuse(id, D("bForme", [forme === "phi" ? "unMoinsPhi" : "phi"]), "forme fausse");
    attendu(id, D("bProba", [virg(P, 4)]), "probabilité (table)");
    attendu(id, D("bProba", [String(P)]), "probabilité au point");
    refuse(id, D("bProba", [virg(r4(P + 0.01), 4)]), "probabilité + 0,01");
    illisible(id, D("bProba", ["abc"]), "probabilité");
    if (e.population !== null) {
      attendu(id, D("bEffectif", [String(Math.round(e.population * P))]), "effectif");
      refuse(id, D("bEffectif", [String(Math.round(e.population * P) + 7)]), "effectif + 7");
    }
  } else if (e.famille === "D") {
    if (e.sousType === "centre") signaler(id, "D « centrée » tirée (retirée)");
    const p = e.p;
    let eq: string;
    let cible: number;
    let signe: number;
    if (e.sousType === "inferieur") [eq, cible, signe] = p >= 0.5 ? ["phiP", p, 1] : ["phiOpposeUnMoinsP", r4(1 - p), -1];
    else if (e.sousType === "superieur") [eq, cible, signe] = p <= 0.5 ? ["phiUnMoinsP", r4(1 - p), 1] : ["phiOpposeP", p, -1];
    else [eq, cible, signe] = ["phiDemiPlusP", r4(0.5 + p), 1];
    const zs = inverse(cible).map((z) => r2(signe * z));
    inc(`64gen90 D ${e.sousType}`);
    if (!zs.some((z) => Math.abs(z - e.z) < 1e-9)) signaler(id, `D : z ${e.z} absent de la lecture inverse ${zs}`);
    attendu(id, D("dEquation", [eq]), "égalité de table");
    refuse(id, D("dEquation", [e.equations.find((q: any) => q.id !== eq).id]), "égalité fausse");
    attendu(id, D("dZ", [virg(zs[0]!, 2)]), "z");
    refuse(id, D("dZ", [virg(-zs[0]! || 0.37, 2)]), "z de signe opposé");
    const a = r1(e.mu + zs[0]! * e.sigma);
    attendu(id, D("dA", [virg(a)]), "a");
    refuse(id, D("dA", [virg(r1(a + 3))]), "a + 3");
    illisible(id, D("dA", ["abc"]), "a");
  } else signaler(id, `famille retirée tirée : ${e.famille}`);
}
// ---------------- 64gen91 ----------------
function controle91(e: any) {
  const id = "64gen91";
  textesEcrans(id, D91, e);
  const D = (ph: string, v: string[]) => tous(D91.diagnostiquer(e, ph as never, v));
  const { a, b } = e;
  switch (e.variante) {
    case "directe": {
      const c = Math.round(a * 100);
      attendu(id, D("case", [virg(Math.floor(c / 10) / 10), virg((c % 10) / 100)]), "case");
      attendu(id, D("valeur", [virg(T(a), 4)]), "Φ(a)");
      refuse(id, D("valeur", [virg(r4(1 - T(a)), 4)]), "1 − Φ(a)");
      break;
    }
    case "complement":
    case "symetrie":
      attendu(id, D("ecriture", ["unMoins"]), "écriture");
      refuse(id, D("ecriture", ["phi"]), "écriture Φ");
      attendu(id, D("valeur", [virg(r4(1 - T(a)), 4)]), "1 − Φ(a)");
      refuse(id, D("valeur", [virg(T(a), 4)]), "Φ(a) (piège)");
      break;
    case "intervalle": {
      const v = e.aNeg ? r4(T(b) + T(a) - 1) : r4(T(b) - T(a));
      attendu(id, D("ecriture", [e.aNeg ? "sommeMoinsUn" : "diff"]), "écriture");
      attendu(id, D("valeur", [virg(v, 4)]), "intervalle");
      refuse(id, D("valeur", [virg(r4(v + 0.02), 4)]), "intervalle + 0,02");
      break;
    }
    case "inverse": {
      const zs = inverse(e.p);
      if (!zs.some((z) => Math.abs(z - e.z) < 1e-9)) signaler(id, `inverse : ${e.z} ∉ ${zs}`);
      attendu(id, D("case", [virg(T(zs[0]!), 4)]), "case la plus proche");
      attendu(id, D("z", [virg(zs[0]!, 2)]), "z");
      refuse(id, D("z", [virg(-zs[0]!, 2)]), "−z");
      break;
    }
    case "inverseSymetrie": {
      const c = r4(1 - e.p);
      const zs = inverse(c).map((z) => (e.sens === "sup" ? z : -z));
      if (!zs.some((z) => Math.abs(z - e.z) < 1e-9)) signaler(id, `inverseSymetrie : ${e.z} ∉ ${zs}`);
      attendu(id, D("cible", [virg(c, 4)]), "valeur cherchée");
      attendu(id, D("z", [virg(zs[0]!, 2)]), "z signé");
      refuse(id, D("z", [virg(-zs[0]!, 2)]), "signe oublié");
      break;
    }
  }
  illisible(id, D(D91.phases(e)[1] as string, ["abc"]), "valeur");
}
// ---------------- 64gen92 ----------------
const REGLE: Record<number, number> = { 1: 68.3, 2: 95.4, 3: 99.7 };
function controle92(e: any) {
  const id = "64gen92";
  textesEcrans(id, D92, e);
  const D = (ph: string, v: string[]) => tous(D92.diagnostiquer(e, ph as never, v));
  if (e.variante === "aire" || e.variante === "figure") {
    attendu(id, D(e.variante, [bonne92(e, e.variante)]), "aire (option)");
    const x = e.aire;
    const phi = x.type === "gauche" ? (x.a > 0 ? "phi" : "unMoins") : x.type === "droite" ? (x.a > 0 ? "unMoins" : "phi") : x.type === "entre" ? (x.a >= 0 ? "diff" : "sommeMoinsUn") : x.a >= 0 ? "unMoinsDiff" : "deuxMoins";
    attendu(id, D("phi", [phi]), "écriture avec Φ (recalculée)");
    refuse(id, D("phi", [e.ordrePhi.find((o: string) => o !== phi)]), "écriture fausse");
    inc(`64gen92 aire ${x.type}`);
  } else {
    const p = REGLE[e.k]!;
    const q = e.question as string;
    const pct = q === "entre" ? p : q === "hors" ? 100 - p : q === "auDela" || q === "enDeca" ? (100 - p) / 2 : q === "moitieHaut" || q === "moitieBas" ? p / 2 : 50 + p / 2;
    attendu(id, D("k", [String(e.k)]), "k");
    refuse(id, D("k", [String(e.k + 1)]), "k + 1");
    attendu(id, D("pourcent", [virg(Math.round(pct * 1000) / 1000)]), "pourcentage (68,3 ⁄ 95,4 ⁄ 99,7)");
    refuse(id, D("pourcent", [virg(Math.round((pct + 3) * 1000) / 1000)]), "pourcentage + 3");
    illisible(id, D("pourcent", ["abc"]), "pourcentage");
    inc(`64gen92 règle k=${e.k} ${q}`);
  }
}
// ---------------- 64gen93 ----------------
function controle93(e: any) {
  const id = "64gen93";
  textesEcrans(id, D93, e);
  const D = (ph: string, v: string[]) => tous(D93.diagnostiquer(e, ph as never, v));
  if (e.variante === "systeme") return signaler(id, "variante retirée « systeme » tirée");
  const d = e.donnees[0];
  const prop = proportion93(d);
  // Φ(z) = P(X ≤ x) : la proportion donnée (« inf ») ou son complément (« sup ») ; z < 0 quand Φ(z) < 0,5 (symétrie)
  const phiZ = d.sens === "inf" ? prop : r4(1 - prop);
  const zs = phiZ >= 0.5 ? inverse(phiZ) : inverse(r4(1 - phiZ)).map((z) => -z);
  const zSigne = r2(zs[0]!);
  if (Math.abs(zSigne - d.zc / 100) > 1e-9) signaler(id, `z recalculé ${zSigne} ≠ ${d.zc / 100}`);
  const x = xDe93(e, d);
  attendu(id, D("z", [virg(zSigne, 2)]), "z");
  refuse(id, D("z", [virg(-zSigne, 2)]), "signe de z");
  if (e.variante === "sigma") {
    const s = (x - e.mu) / zSigne;
    if (Math.abs(s - e.sigma) > 0.06) signaler(id, `σ recalculé ${s} ≠ ${e.sigma}`);
    attendu(id, D("sigma", [virg(r1(s))]), "σ");
    refuse(id, D("sigma", [virg(r1(s) + 2)]), "σ + 2");
    illisible(id, D("sigma", ["abc"]), "σ");
  } else {
    const m = x - zSigne * e.sigma;
    if (Math.abs(m - e.mu) > 0.06) signaler(id, `μ recalculé ${m} ≠ ${e.mu}`);
    attendu(id, D("mu", [virg(r1(m))]), "μ");
    refuse(id, D("mu", [virg(r1(m) + 3)]), "μ + 3");
    illisible(id, D("mu", ["abc"]), "μ");
  }
  inc(`64gen93 ${e.variante}`);
}
// ---------------- 64gen94 ----------------
function controle94(e: any) {
  const id = "64gen94";
  textesEcrans(id, D94, e);
  const D = (ph: string, v: string[]) => tous(D94.diagnostiquer(e, ph as never, v));
  if (!["auPlus", "auMoins", "entre"].includes(e.variante)) return signaler(id, `variante retirée tirée : ${e.variante}`);
  const p = e.pc / 100;
  const ok = e.n > 30 && e.pc > 30 && e.pc < 70;
  if (ok !== e.approximable) signaler(id, `verdict ${e.approximable} mais conditions ${ok}`);
  inc(`64gen94 ${ok ? "approximable" : "non approximable"}`);
  attendu(id, D("verdict", [ok ? "oui" : "non"]), "verdict");
  refuse(id, D("verdict", [ok ? "non" : "oui"]), "verdict faux");
  const bornes = e.variante === "entre" ? [e.k, e.k2] : [e.k];
  if (ok) {
    const mu = e.n * p;
    const s = Math.sqrt(e.n * p * (1 - p));
    attendu(id, D("parametres", [virg(mu), virg(r2(s))]), "μ et σ");
    refuse(id, D("parametres", [virg(mu), virg(r2(s * s))]), "σ = variance (piège)");
    const zs = bornes.map((b) => r2((b - mu) / s));
    attendu(id, D("z", zs.map((z) => virg(z, 2))), "z (bornes non corrigées)");
    refuse(id, D("z", bornes.map((b) => virg(r2((b + 0.5 - mu) / s) + 0.05, 2))), "z décalé");
    const P = e.variante === "auPlus" ? T(zs[0]!) : e.variante === "auMoins" ? r4(1 - T(zs[0]!)) : r4(T(zs[1]!) - T(zs[0]!));
    attendu(id, D("proba", [virg(P, 4)]), "probabilité (table)");
    refuse(id, D("proba", [virg(r4(P + 0.03), 4)]), "probabilité + 0,03");
    illisible(id, D("proba", ["abc"]), "probabilité");
    let exacte = 0;
    for (let i = 0; i <= e.n; i++) if ((e.variante === "auPlus" && i <= e.k) || (e.variante === "auMoins" && i >= e.k) || (e.variante === "entre" && i >= e.k && i <= e.k2)) exacte += binom(e.n, p, i);
    inc(`64gen94 écart normale − binomiale ≤ 0,1 : ${Math.abs(P - exacte) <= 0.1 ? "oui" : "non"}`);
  } else {
    const cond = !(e.n > 30) ? "n" : "p";
    attendu(id, D("condition", [cond]), "condition en défaut");
    refuse(id, D("condition", [cond === "n" ? "p" : "n"]), "condition fausse");
    let exacte = 0;
    for (let i = 0; i <= e.n; i++) if ((e.variante === "auPlus" && i <= e.k) || (e.variante === "auMoins" && i >= e.k) || (e.variante === "entre" && i >= e.k && i <= e.k2)) exacte += binom(e.n, p, i);
    attendu(id, D("exacte", [virg(r4(exacte), 4)]), "probabilité binomiale exacte");
    refuse(id, D("exacte", [virg(r4(exacte + 0.01), 4)]), "binomiale + 0,01");
    illisible(id, D("exacte", ["abc"]), "exacte");
  }
}
// ---------------- 64gen95 ----------------
function controle95(e: any) {
  const id = "64gen95";
  poissonCourant = true;
  textesCombi(id, F95, P95, D95, e);
  const D = (ph: string, v: string[]) => tous(D95.diagnostiquer(e, ph as never, v) as string[]);
  if (e.famille === "A") {
    const p = e.pCentiemes / 100;
    const ok = e.n >= 30 && p <= 0.1 + 1e-12 && e.n * p <= 15 + 1e-9;
    if (ok !== e.approximable) signaler(id, `A : verdict ${e.approximable}, conditions ${ok}`);
    inc(`64gen95 A ${ok ? "approximable" : "non"}`);
    attendu(id, D("aVerdict", [ok ? "oui" : "non"]), "verdict");
    refuse(id, D("aVerdict", [ok ? "non" : "oui"]), "verdict faux");
    if (ok) {
      const l = e.n * p;
      attendu(id, D("aLambda", [virg(Math.round(l * 100) / 100)]), "λ = np");
      refuse(id, D("aLambda", [virg(e.n / p)]), "λ = n/p");
      attendu(id, D("aProba", [virg(r4(poisson(l, e.k)), 4)]), "P(X = k)");
      refuse(id, D("aProba", [virg(r4(binom(e.n, p, e.k) + 0.01), 4)]), "valeur décalée");
      illisible(id, D("aProba", ["abc"]), "P");
    } else {
      const cond = e.n < 30 ? "n" : p > 0.1 ? "p" : "np";
      attendu(id, D("aCondition", [cond]), "condition");
      refuse(id, D("aCondition", [cond === "n" ? "p" : "n"]), "condition fausse");
    }
  } else {
    const l = e.lambda;
    if (l < 1 || l > 15) signaler(id, `B : λ = ${l} hors [1 ; 15]`);
    let P = 0;
    if (e.typeQuestion === "exactement") P = poisson(l, e.k);
    else if (e.typeQuestion === "auPlus") for (let i = 0; i <= e.k; i++) P += poisson(l, i);
    else if (e.typeQuestion === "auMoins") {
      P = 1;
      for (let i = 0; i < e.k; i++) P -= poisson(l, i);
    } else for (let i = e.k; i <= e.kHaut; i++) P += poisson(l, i);
    inc(`64gen95 B ${e.typeQuestion}`);
    attendu(id, D("bLambda", [virg(l)]), "λ ajusté");
    attendu(id, D("bProba", [virg(r4(P), 4)]), "probabilité");
    refuse(id, D("bProba", [virg(r4(P + 0.02), 4)]), "probabilité + 0,02");
    illisible(id, D("bProba", ["abc"]), "probabilité");
  }
  poissonCourant = false;
}
// ---------------- 64gen96 ----------------
function controle96(e: any) {
  const id = "64gen96";
  poissonCourant = e.variante === "lambda" || e.variante === "complement";
  textesEcrans(id, D96, e);
  const D = (ph: string, v: string[]) => tous(D96.diagnostiquer(e, ph as never, v));
  const d = e.d;
  let juste: number;
  let dec: number;
  switch (e.variante) {
    case "moyenne":
      juste = (d.x1 * d.p1 + d.x2 * d.p2 + d.x3 * d.p3) / 10;
      dec = 2;
      break;
    case "ecartType": {
      const ps = [d.p1 / 10, d.p2 / 10, d.p3 / 10];
      const xs = [d.x1, d.x2, d.x3];
      const m = xs.reduce((s, x, i) => s + x * ps[i]!, 0);
      juste = Math.sqrt(xs.reduce((s, x, i) => s + (x - m) ** 2 * ps[i]!, 0));
      dec = 2;
      break;
    }
    case "symetriePhi":
      juste = r4(1 - T(d.zc / 100));
      dec = 4;
      break;
    case "regleUnCote":
      juste = (100 - REGLE[d.k]!) / 2;
      dec = 2;
      break;
    case "lambda":
      juste = poisson((d.r * d.t) / 60, d.k);
      dec = 4;
      break;
    case "complement": {
      juste = 1;
      for (let i = 0; i < d.k; i++) juste -= poisson(d.l2 / 2, i);
      dec = 4;
      break;
    }
    case "uniforme":
      juste = (d.L * d.L) / 12;
      dec = 2;
      break;
    case "coefficient": {
      const p = [1 / 2, 1 / 6, 1 / 4][d.ctx]!;
      juste = binom(d.n, p, d.k);
      dec = 6;
      break;
    }
    default:
      poissonCourant = false;
      return signaler(id, `variante retirée tirée : ${e.variante}`);
  }
  inc(`64gen96 ${e.variante}`);
  inc(`64gen96 ligne fausse ${numeroLigneFausse(e)}`);
  attendu(id, D("ligne", [`L${numeroLigneFausse(e)}`]), "ligne fausse");
  refuse(id, D("ligne", [`L${numeroLigneFausse(e) + 1}`]), "ligne suivante");
  attendu(id, D("erreur", [e.variante]), "erreur");
  refuse(id, D("erreur", [e.options.find((o: string) => o !== e.variante)]), "leurre");
  let s = virg(Math.round(juste * 10 ** dec) / 10 ** dec);
  if (e.variante === "coefficient") {
    // valeur EXACTE demandée : fraction Cₙᵏ·aᵏ·(b − a)ⁿ⁻ᵏ ⁄ bⁿ calculée en entiers (p = a ⁄ b)
    const [a, b] = [[1n, 2n], [1n, 6n], [1n, 4n]][d.ctx]!;
    let c = 1n;
    for (let i = 0; i < d.k; i++) c = (c * BigInt(d.n - i)) / BigInt(i + 1);
    let num = c * a ** BigInt(d.k) * (b - a) ** BigInt(d.n - d.k);
    let den = b ** BigInt(d.n);
    const g = (x: bigint, y: bigint): bigint => (y === 0n ? x : g(y, x % y));
    const q = g(num, den);
    num /= q;
    den /= q;
    if (Math.abs(Number(num) / Number(den) - juste) > 1e-12) signaler(id, "coefficient : fraction ≠ binomiale");
    s = `${num}/${den}`;
  }
  attendu(id, D("correction", [s]), `correction ${e.variante} (${s})`);
  refuse(id, D("correction", [virg(Math.round((juste + 1) * 10 ** dec) / 10 ** dec)]), "correction + 1");
  illisible(id, D("correction", ["abc"]), "correction");
  poissonCourant = false;
}

// ---------------- boucle ----------------
type Gen = {
  id: string;
  cat: { id: string }[];
  libre: () => any;
  variante: (id: string) => any;
  orig?: { variante: (id: string) => any; memeTirage: string[] };
  adapt: AdaptateurFeuilleExercices<any>;
  cle: (e: any) => string;
  controle: (e: any) => void;
  attendus: string[];
};
const GENS: Gen[] = [
  {
    id: "64gen90", cat: I90.CATALOGUE_VARIANTES, libre: I90.genererExerciceLoiNormale, variante: (v) => I90.construireAvecVarianteId(v),
    orig: { variante: (v) => O90.construireAvecVarianteId(v), memeTirage: ["B_inferieur", "B_superieur", "B_intervalle", "D_cumulee", "D_symetrique", "D_superieure"] },
    adapt: A90, cle: (e) => `${e.famille}_${e.sousType}`, controle: controle90,
    attendus: ["B_inferieur", "B_superieur", "B_intervalle", "D_inferieur", "D_superieur", "D_depuisZero"],
  },
  {
    id: "64gen91", cat: I91.CATALOGUE_VARIANTES, libre: I91.genererExerciceLTP, variante: I91.construireAvecVariante,
    orig: { variante: O91.construireAvecVariante, memeTirage: ["directe", "complement", "symetrie", "intervalle", "inverse", "inverseSymetrie"] },
    adapt: A91, cle: (e) => e.variante, controle: controle91, attendus: ["directe", "complement", "symetrie", "intervalle", "inverse", "inverseSymetrie"],
  },
  {
    id: "64gen92", cat: I92.CATALOGUE_VARIANTES, libre: I92.genererExerciceCG, variante: I92.construireAvecVariante,
    orig: { variante: O92.construireAvecVariante, memeTirage: ["aire", "figure", "regleEntre", "regleUnCote"] },
    adapt: A92, cle: (e) => e.variante, controle: controle92, attendus: ["aire", "figure", "regleEntre", "regleUnCote"],
  },
  {
    id: "64gen93", cat: I93.CATALOGUE_VARIANTES, libre: I93.genererExerciceNP, variante: I93.construireAvecVariante,
    orig: { variante: O93.construireAvecVariante, memeTirage: ["sigma", "mu"] },
    adapt: A93, cle: (e) => e.variante, controle: controle93, attendus: ["sigma", "mu"],
  },
  {
    id: "64gen94", cat: I94.CATALOGUE_VARIANTES, libre: I94.genererExerciceAN, variante: I94.construireAvecVariante,
    adapt: A94, cle: (e) => e.variante, controle: controle94, attendus: ["auPlus", "auMoins", "entre"],
  },
  {
    id: "64gen95", cat: I95.CATALOGUE_VARIANTES, libre: I95.genererExerciceLoiPoisson, variante: (v) => I95.construireAvecVarianteId(v),
    orig: { variante: (v) => O95.construireAvecVarianteId(v), memeTirage: ["A_verifier", "B_exactement", "B_entreAetB", "B_auPlus", "B_auMoins"] },
    adapt: A95, cle: (e) => (e.famille === "A" ? "A" : `B_${e.typeQuestion}`), controle: controle95, attendus: ["A", "B_exactement", "B_entreAetB", "B_auPlus", "B_auMoins"],
  },
  {
    id: "64gen96", cat: I96.CATALOGUE_VARIANTES, libre: I96.genererExerciceDVA, variante: I96.construireAvecVariante,
    orig: { variante: O96.construireAvecVariante, memeTirage: ["moyenne", "ecartType", "symetriePhi", "regleUnCote", "lambda", "complement", "uniforme", "coefficient"] },
    adapt: A96, cle: (e) => e.variante, controle: controle96, attendus: ["moyenne", "ecartType", "symetriePhi", "regleUnCote", "lambda", "complement", "uniforme", "coefficient"],
  },
];
for (const g of GENS) {
  const vus = new Set<string>();
  poissonCourant = POISSON_PERMIS.has(g.id);
  for (let i = 0; i < N; i++) {
    const graine = 1000 + i * 7919;
    const e = avecGraine(graine, g.libre);
    vus.add(g.cle(e));
    g.controle(e);
    poissonCourant = POISSON_PERMIS.has(g.id) || (g.id === "64gen96" && (e.variante === "lambda" || e.variante === "complement"));
    papier(g.id, g.adapt, e);
    poissonCourant = POISSON_PERMIS.has(g.id);
    inc(`${g.id} tirages libres`);
  }
  for (const a of g.attendus) if (!vus.has(a)) signaler(g.id, `famille gardée jamais tirée en libre : ${a}`);
  for (const v of vus) if (!g.attendus.includes(v)) signaler(g.id, `famille hors catalogue tirée : ${v}`);
  g.cat.forEach((c, vi) => {
    for (let i = 0; i < N; i++) {
      const graine = 77 + i * 104729;
      const e = avecGraine(graine, () => g.variante(c.id));
      g.controle(e);
      poissonCourant = POISSON_PERMIS.has(g.id) || (g.id === "64gen96" && (e.variante === "lambda" || e.variante === "complement"));
      papier(g.id, g.adapt, e);
      poissonCourant = POISSON_PERMIS.has(g.id);
      inc(`${g.id} tirages par variante`);
      if (i < 60) {
        const code = decoderCode(encoderCode(graine, vi))!;
        const a = genererAvecCode(code, g.cat, g.libre, g.variante);
        const b = genererAvecCode(decoderCode(encoderCode(graine, vi))!, g.cat, g.libre, g.variante);
        if (json(a) !== json(b) || json(a) !== json(e)) signaler(g.id, `?code= non reproductible (${c.id})`);
        else inc(`${g.id} ?code= reproductibles`);
        if (g.orig && g.orig.memeTirage.includes(c.id)) {
          const o = avecGraine(graine, () => g.orig!.variante(c.id));
          if (json(o) !== json(e)) signaler(g.id, `copie ≠ original (${c.id}, graine ${graine})`);
          else inc(`${g.id} copie = original`);
        }
      }
    }
  });
  for (let i = 0; i < 60; i++) {
    const code = decoderCode(encoderCode(5 + i * 31, null))!;
    if (json(genererAvecCode(code, g.cat, g.libre, g.variante)) !== json(genererAvecCode(code, g.cat, g.libre, g.variante))) signaler(g.id, "?code= libre non reproductible");
  }
}

// ---------------- 64gen97 : banque ----------------
{
  const id = "64gen97";
  const enonces = new Set<string>();
  let vraies = 0;
  let total = 0;
  for (const v of CAT97) {
    const banque = BANQUE_QUIZ_LOIS_64[v.id];
    if (nombreQuestions(v.id) !== banque.length) signaler(id, `nombreQuestions ≠ taille (${v.id})`);
    const vr = banque.filter((q) => q.reponse).length;
    vraies += vr;
    total += banque.length;
    inc(`64gen97 ${v.id} : ${banque.length} affirmations, ${vr} vraies`);
    if (vr / banque.length < 0.4 || vr / banque.length > 0.6) signaler(id, `${v.id} : verdicts déséquilibrés (${vr}/${banque.length})`);
    poissonCourant = v.id === "loiPoisson";
    for (const q of banque) {
      if (/68\{,\}27|95\{,\}45|99\{,\}73|15\{,\}87/.test(json(q))) signaler(id, `pourcentage exact au lieu de l'arrondi du manuel : ${json(q.enonce).slice(0, 80)}`);
      parcourir(id, q.enonce);
      parcourir(id, q.justification);
      const t = json(q.enonce);
      if (enonces.has(t)) signaler(id, `doublon : ${t.slice(0, 100)}`);
      enonces.add(t);
    }
    poissonCourant = false;
    const gen = creerGenerateurSansRepetition(v.id);
    const vu = new Set<string>();
    for (let i = 0; i < banque.length; i++) vu.add(json(gen().question.enonce));
    if (vu.size !== banque.length) signaler(id, `session avec répétition (${v.id})`);
  }
  inc("64gen97 affirmations", total);
  inc("64gen97 affirmations vraies", vraies);
  for (const th of ["variableDiscrete", "loiPoisson"]) {
    const r = await chargerThemeVraiFaux("lois-probabilite", th);
    if (!r || r.length !== BANQUE_QUIZ_LOIS_64[th as "loiPoisson"].length) signaler("banquesVraiFaux", `thème 4h ${th} absent`);
    else inc("banquesVraiFaux thèmes 4h servis");
  }
  const r6 = await chargerThemeVraiFaux("variables-aleatoires", "loiNormale");
  if (!r6 || r6.length !== 35) signaler("banquesVraiFaux", "banque 6h « variables-aleatoires » perdue");
  else inc("banquesVraiFaux banque 6h intacte");
}

for (const [k, v] of Object.entries(compte).sort()) console.log(`${k} : ${v}`);
console.log(anomalies.length ? `\n${anomalies.length} anomalie(s) (affichées : ${Math.min(200, anomalies.length)}) :\n${anomalies.join("\n")}` : "\n0 anomalie");
process.exit(anomalies.length ? 1 : 0);
