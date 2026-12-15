/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Probabilité » : 64gen63–64gen67 (14/12/2026).
 * Pour chaque copie : N tirages libres + N ⁄ 2 par variante —
 *  - familles ⁄ variantes GARDÉES seulement (64gen64 : jamais G ; 64gen65 : jamais Monty Hall), toutes tirées ;
 *  - `?code=` reproductible (même graine → même instance, libre et par variante) ;
 *  - copie = original : même graine et même variante → même instance que le générateur 6e (6h) ;
 *  - toutes les formules en KaTeX STRICT (énoncé, énoncé papier, corrigé détaillé, brève, barème, textes d'écran) ;
 *  - 0 mot interdit (combinaison, arrangement, C(n, k), Bayes, espérance, variable aléatoire, binomiale, probabilités
 *    totales, dénombrement, partition, « cours, point », « Chapitre n », 6gen, Monty, NaN, undefined) ;
 *  - réponses RECALCULÉES À PART (fractions exactes, énumération des chemins ⁄ configurations) puis jugées justes par la
 *    vérification de l'écran ; réponse modifiée refusée ; saisie illisible → `parse_error` ; « ex : … » jamais juste.
 * Quiz 64gen67 : banque (KaTeX, doublons, équilibre des verdicts, mots interdits, tailles), session sans répétition.
 * Usage : scratchpad/6e4h/ch5/generateurs-B/run.sh scripts/verif-6e4h/ch5-B-collecteur.ts [N] */
import katex from "katex";
import { avecGraine, decoderCode, encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
// 64gen63
import * as I63 from "@src/entrainement/6e-4h/generateurs64/independanceConditionnelle/generateurs6e/independanceBayes";
import { adaptateurEvaluationIndependanceBayes as A63 } from "@src/entrainement/6e-4h/generateurs64/independanceConditionnelle/generateurs6e/independanceBayes/exportEvaluation";
import * as F63 from "@src/entrainement/6e-4h/generateurs64/independanceConditionnelle/ui6e/formatIndependanceBayes";
import { correctionDetailleeIndependanceBayes as C63 } from "@src/entrainement/6e-4h/generateurs64/independanceConditionnelle/generateurs6e/independanceBayes/corrigeDetaille";
import { diagnostiquerEcran as D63 } from "@src/entrainement/6e-6h/moteur6e/verificationIndependanceBayes";
import { phasesPourExercice as P63 } from "@src/entrainement/6e-6h/moteur6e/typesIndependanceBayes";
import * as O63 from "@src/entrainement/6e-6h/generateurs6e/independanceBayes";
// 64gen64
import * as I64 from "@src/entrainement/6e-4h/generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes";
import { adaptateurEvaluationProbabilitesProblemes as A64 } from "@src/entrainement/6e-4h/generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes/exportEvaluation";
import * as F64 from "@src/entrainement/6e-4h/generateurs64/problemesProbabilite/ui6e/formatProbabilitesProblemes";
import { correctionDetailleeProbabilitesProblemes as C64 } from "@src/entrainement/6e-4h/generateurs64/problemesProbabilite/generateurs6e/probabilitesProblemes/corrigeDetaille";
import { diagnostiquerEcran as D64 } from "@src/entrainement/6e-4h/generateurs64/problemesProbabilite/moteur6e/verificationProbabilitesProblemes";
import { phasesPourExercice as P64 } from "@src/entrainement/6e-4h/generateurs64/problemesProbabilite/moteur6e/typesProbabilitesProblemes";
import * as O64 from "@src/entrainement/6e-6h/generateurs6e/probabilitesProblemes";
// 64gen65
import * as I65 from "@src/entrainement/6e-4h/generateurs64/intuitionProbabilite/generateurs6e/paradoxesProbabilites";
import { adaptateurEvaluationParadoxesProbabilites as A65 } from "@src/entrainement/6e-4h/generateurs64/intuitionProbabilite/generateurs6e/paradoxesProbabilites/exportEvaluation";
import * as F65 from "@src/entrainement/6e-4h/generateurs64/intuitionProbabilite/ui6e/formatParadoxesProbabilites";
import { correctionDetailleeParadoxes as C65 } from "@src/entrainement/6e-4h/generateurs64/intuitionProbabilite/generateurs6e/paradoxesProbabilites/corrigeDetaille";
import { diagnostiquerEcran as D65 } from "@src/entrainement/6e-4h/generateurs64/intuitionProbabilite/moteur6e/verificationParadoxesProbabilites";
import * as O65 from "@src/entrainement/6e-6h/generateurs6e/paradoxesProbabilites";
// 64gen66
import * as I66 from "@src/entrainement/6e-4h/generateurs64/detectiveProbabilite64/generateurs6e/detectiveProbabilites";
import { adaptateurEvaluationDetectiveProba as A66 } from "@src/entrainement/6e-4h/generateurs64/detectiveProbabilite64/generateurs6e/detectiveProbabilites/exportEvaluation";
import { DEFINITION_DETECTIVE_PROBA as DEF66 } from "@src/entrainement/6e-4h/generateurs64/detectiveProbabilite64/ui6e/definitionDetectiveProbabilites";
import * as O66 from "@src/entrainement/6e-6h/generateurs6e/detectiveProbabilites";
// 64gen67
import { BANQUE_QUIZ_PROBABILITE_64 } from "@src/entrainement/6e-4h/generateurs64/quizProbabilite64/generateurs6e/quizProbabilites/banque";
import { CATALOGUE_VARIANTES as CAT67, creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizProbabilite64/generateurs6e/quizProbabilites";

const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, msg: string) {
  if (anomalies.length < 200) anomalies.push(`${id} : ${msg}`);
  inc("anomalies");
}
function verifierLatex(id: string, l: string) {
  inc("formules KaTeX");
  try {
    katex.renderToString(l, { throwOnError: true, strict: "error" });
  } catch (err) {
    signaler(id, `KaTeX : ${l.slice(0, 160)} → ${(err as Error).message.slice(0, 100)}`);
  }
}
const INTERDIT =
  /combinaison|arrangement|\\binom|Bayes|espérance|variable aléatoire|binomial|probabilités totales|dénombr|(?<!ré)partition|cours, point|Chapitre \d|6gen\d|Monty|inclusion-exclusion|dérangement/i;
/** Notation des combinaisons (casse respectée : c₁, c₂ sont les causes d'un arbre). */
const INTERDIT_CASSE = /NaN|undefined|\[object|Infinity|C\(\s*\d+\s*[,;]|C_\{?\d+\}?\^|C_\{?n|D\(4\)/;
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    if (INTERDIT.test(x) || INTERDIT_CASSE.test(x)) signaler(id, `texte interdit : ${x.slice(0, 160)}`);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  const o = x as Record<string, unknown>;
  if ((o.type === "latex" || o.type === "math") && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  for (const [k, v] of Object.entries(o)) {
    if ((k === "latex" || k === "formule") && typeof v === "string") verifierLatex(id, v);
    else if (k === "svg" || k === "figureHtml" || k === "enteteHtml") {
      if (typeof v === "string" && INTERDIT.test(v.replace(/<[^>]*>/g, " "))) signaler(id, `figure : mot interdit`);
    } else parcourir(id, v, vus);
  }
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "function" ? undefined : v));

/** Sorties papier de l'adaptateur (versionPapier comme au registre) : tout est parcouru. */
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
    const somme = (b.criteres ?? []).reduce((s: number, c: { points?: number; poids?: number }) => s + (c.points ?? c.poids ?? 0), 0);
    if (somme <= 0) signaler(id, "barème vide");
  }
  if (a.profilInstance) parcourir(id, a.profilInstance(e));
  const nd = niveauEtDuree(a as AdaptateurFeuilleExercices<never>, e as never);
  inc(`${id} niveau ${nd.niveau}`);
  if (!(nd.dureeMinutes > 0)) signaler(id, `durée ${nd.dureeMinutes}`);
  inc("sorties papier");
}

// ---------------- écritures ----------------
const dec = (v: number, n = 10) => v.toFixed(n).replace(".", ",");
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b));
const fr = (n: number, d: number) => {
  const g = pgcd(n, d) || 1;
  return `${n / g}/${d / g}`;
};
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
/** « ex : … » (ou l'exemple seul) tapé dans CHAQUE champ : jamais une réponse juste. */
function exemplesJamaisJustes(id: string, champs: { placeholder?: string }[], juger: (v: string[]) => string, quoi: string) {
  const ex = champs.map((c) => (c.placeholder ?? "").replace(/^ex\s*:\s*/, "").split(" ou ")[0]!.trim());
  if (!champs.some((c) => /^ex\s*:/.test(c.placeholder ?? ""))) return;
  if (juger(ex) === "correct") signaler(id, `${quoi} : l'exemple « ${ex.join(" | ")} » est jugé juste`);
  else inc(`${id} exemples jamais justes`);
}

// ---------------- 64gen63 : solveurs indépendants ----------------
function controle63(e: any) {
  const id = "64gen63";
  const ok = (ph: string, v: string[], q: string) => attendu(id, D63(e, ph as never, v), `${e.famille}-${e.sousType ?? ""} ${q}`);
  const ko = (ph: string, v: string[], q: string) => refuse(id, D63(e, ph as never, v), `${e.famille} ${q}`);
  for (const ph of P63(e)) {
    parcourir(id, F63.consigneEcran(e, ph));
    parcourir(id, F63.aideNiveau1(e, ph));
    parcourir(id, F63.aideNiveau2(e, ph));
    parcourir(id, F63.formatReponseAttenduePhaseLatex(e, ph));
    parcourir(id, F63.LIBELLE_PHASE[ph]);
    if (!F63.estEcranChoix(ph)) parcourir(id, F63.champsEcran(e, ph));
  }
  parcourir(id, F63.consigneGenerale(e));
  for (const l of F63.blocDonnees(e)) verifierLatex(id, l);
  if (e.famille === "A" && e.sousType === "pannes") {
    const { p1, p2 } = e;
    ok("aPannesEcran1", [dec(1 - p1), dec(1 - p2)], "compléments");
    const v = { lesDeux: p1 * p2, aucun: (1 - p1) * (1 - p2), auMoinsUn: 1 - (1 - p1) * (1 - p2), exactementUn: p1 + p2 - 2 * p1 * p2 }[e.demandeEcran2 as string]!;
    ok("aPannesEcran2", [dec(v)], e.demandeEcran2);
    ko("aPannesEcran2", [dec(v + 0.05)], "valeur + 0,05");
    if (e.demandeEcran2 === "exactementUn") ko("aPannesEcran2", [dec(p1 * (1 - p2))], "un seul produit (piège)");
    illisible(id, D63(e, "aPannesEcran2", ["abc"]), "A pannes");
  } else if (e.famille === "A") {
    const pB = (e.pAouB - e.pA) / (1 - e.pA);
    if (Math.abs(e.pA + pB - e.pA * pB - e.pAouB) > 1e-12) signaler(id, "union : P(B) incohérent");
    ok("aUnionEcran1", [dec(1 - e.pA)], "P(Ā)");
    ok("aUnionEcran2", [dec(pB)], "P(B)");
    ok("aUnionEcran3", [dec(e.pA), dec(pB)], "P(A|B), P(B|A)");
    ko("aUnionEcran2", [dec(e.pAouB - e.pA)], "P(B) = P(A∪B) − P(A) (piège)");
    illisible(id, D63(e, "aUnionEcran2", ["P(B)"]), "A union");
  } else if (e.famille === "B" && e.sousType === "testIndependance") {
    const [[x, y], [z, t]] = e.cellules;
    const n = x + y + z + t;
    const verdict = x === 0 ? "incompatibles" : x * n === (x + y) * (x + z) ? "independants" : "ni";
    inc(`64gen63 verdict ${verdict}`);
    if (e.methode === "produit") ok("bIndepEcran1", [fr(x + y, n), fr(x + z, n), fr(x, n)], "P(A), P(B), P(A∩B)");
    else ok("bIndepEcran1", [fr(x + y, n), fr(x, x + z)], "P(A), P(A|B)");
    ok("bIndepEcran2", [verdict], "verdict");
    ko("bIndepEcran2", [verdict === "ni" ? "independants" : "ni"], "verdict faux");
    illisible(id, D63(e, "bIndepEcran1", e.methode === "produit" ? ["a", "b", "c"] : ["a", "b"]), "B test");
  } else if (e.famille === "B" && e.sousType === "tableauDonne") {
    const T = e.table.cellules as number[][];
    const tot = T.flat().reduce((a, b) => a + b, 0);
    const lig = T[e.ligneCible]!.reduce((a, b) => a + b, 0);
    const col = T.reduce((a, r) => a + r[e.colonneCible]!, 0);
    const c = T[e.ligneCible]![e.colonneCible]!;
    const v = { jointe: [c, tot], margLigne: [lig, tot], margColonne: [col, tot], condLigneSachantColonne: [c, col], condColonneSachantLigne: [c, lig] }[e.typeQuestion as string]!;
    ok("bTableEcran1", [fr(v[0]!, v[1]!)], `table ${e.typeQuestion}`);
    if (e.typeQuestion.startsWith("cond")) ko("bTableEcran1", [fr(c, tot)], "conditionnelle lue comme jointe (piège)");
    illisible(id, D63(e, "bTableEcran1", ["?"]), "B table");
  } else if (e.famille === "B") {
    const R = e.pourcentageLigne.map((p: number) => (e.total * p) / 100);
    const c00 = (R[0] * e.pourcentageReussiteLigne1) / 100;
    const c10 = (R[1] * e.pourcentageReussiteLigne2) / 100;
    const col1 = (e.total * e.pourcentageReussiteGlobale) / 100;
    const c20 = col1 - c00 - c10;
    const cellules = [c00, c10, c20, R[0] - c00, R[1] - c10, R[2] - c20];
    if (!cellules.every((v) => Number.isInteger(v) && v >= 0)) signaler(id, `reconstruire : cellules non entières ${cellules}`);
    ok("bReconEcran1", [R[0], R[1], R[2], c00, c10].map(String), "totaux et cellules directes");
    ok("bReconEcran2", [c20, R[0] - c00, R[1] - c10, R[2] - c20].map(String), "cellules par différence");
    ko("bReconEcran2", [c20 + 1, R[0] - c00, R[1] - c10, R[2] - c20].map(String), "cellule + 1");
    const T = [[c00, R[0] - c00], [c10, R[1] - c10], [c20, R[2] - c20]];
    const i = e.ligneCibleFinale;
    const j = e.colonneCibleFinale;
    const lig = T[i]![0]! + T[i]![1]!;
    const col = T[0]![j]! + T[1]![j]! + T[2]![j]!;
    const c = T[i]![j]!;
    const v = { jointe: [c, e.total], margLigne: [lig, e.total], margColonne: [col, e.total], condLigneSachantColonne: [c, col], condColonneSachantLigne: [c, lig] }[e.typeQuestionFinale as string]!;
    ok("bReconEcran3", [fr(v[0]!, v[1]!)], `reconstruit ${e.typeQuestionFinale}`);
    illisible(id, D63(e, "bReconEcran1", ["x", "1", "2", "3", "4"]), "B reconstruire");
  } else {
    const { p, q1, q2 } = e;
    const b = [p * q1, p * (1 - q1), (1 - p) * q2, (1 - p) * (1 - q2)];
    const pE = b[0]! + b[2]!;
    ok("cEcran1", b.map((x) => dec(x)), "branches");
    ok("cEcran2", [dec(pE)], "P(E)");
    const v = e.demandeEcran3 === "cause1SachantEffet" ? b[0]! / pE : b[1]! / (1 - pE);
    ok("cEcran3", [dec(v)], e.demandeEcran3);
    ko("cEcran3", [dec(e.demandeEcran3 === "cause1SachantEffet" ? q1 : 1 - q1)], "sens inversé (piège)");
    illisible(id, D63(e, "cEcran2", ["P(E)"]), "C");
  }
}

// ---------------- 64gen64 ----------------
function cheminsK(n: number, k: number) {
  let c = 0;
  for (let m = 0; m < 1 << n; m++) if (m.toString(2).split("").filter((x) => x === "1").length === k) c++;
  return c;
}
function controle64(e: any) {
  const id = "64gen64";
  if (!["A", "B", "C", "E", "F"].includes(e.famille)) return signaler(id, `famille ${e.famille} tirée`);
  inc(`64gen64 famille ${e.famille}`);
  const ok = (ph: string, v: string[], q: string) => attendu(id, D64(e, ph as never, v), `${e.famille} ${q}`);
  const ko = (ph: string, v: string[], q: string) => refuse(id, D64(e, ph as never, v), `${e.famille} ${q}`);
  for (const ph of P64(e)) {
    parcourir(id, F64.consigneEcran(e, ph));
    parcourir(id, F64.aideNiveau1(e, ph));
    parcourir(id, F64.aideNiveau2(e, ph));
    parcourir(id, F64.formatReponseAttenduePhaseLatex(e, ph));
    parcourir(id, F64.LIBELLE_PHASE[ph]);
    parcourir(id, F64.champsEcran(e, ph));
  }
  parcourir(id, F64.consigneGenerale(e));
  for (const l of F64.blocDonnees(e)) verifierLatex(id, l);
  switch (e.famille) {
    case "A": {
      const f = Array.from({ length: e.n - 1 }, (_, k) => (365 - (k + 1)) / 365);
      const t = f.reduce((a, b) => a * b, 1);
      ok("aEcran1", f.map((x, k) => fr(365 - (k + 1), 365)), "facteurs");
      ok("aEcran2", [dec(t)], "tous différents");
      ok("aEcran3", [dec(1 - t)], "au moins deux");
      ko("aEcran3", [dec(t)], "« tous différents » donné pour « au moins deux »");
      illisible(id, D64(e, "aEcran2", ["abc"]), "A");
      break;
    }
    case "B": {
      const { n, p, k } = e;
      const pk = (i: number) => cheminsK(n, i) * p ** i * (1 - p) ** (n - i);
      ok("bEcran1", [String(cheminsK(n, k))], "nombre de chemins");
      ok("bEcran2", [dec(pk(k))], "exactement k");
      let v3 = 0;
      if (e.demandeEcran3 === "auMoinsK") for (let i = k; i <= n; i++) v3 += pk(i);
      else v3 = 1 - p ** n - (1 - p) ** n;
      ok("bEcran3", [dec(v3)], e.demandeEcran3);
      ko("bEcran2", [dec(p ** k * (1 - p) ** (n - k))], "un seul chemin (piège)");
      illisible(id, D64(e, "bEcran1", ["deux"]), "B");
      break;
    }
    case "C": {
      const configs: number[][] = [];
      for (let m = 0; m < 8; m++) {
        const c = [0, 1, 2].filter((i) => (m >> i) & 1);
        if (c.length === e.k) configs.push(c);
      }
      const pc = (c: number[]) => [0, 1, 2].reduce((a, i) => a * (c.includes(i) ? e.p[i] : 1 - e.p[i]), 1);
      ok("cEcran1", configs.map((c) => c.map((i) => i + 1).join(" et ")), "configurations");
      ok("cEcran1", [...configs].reverse().map((c) => c.map((i) => i + 1).join(";")), "configurations, autre ordre");
      const canon = [[0], [1], [2], [0, 1], [0, 2], [1, 2]].filter((c) => c.length === e.k);
      ok("cEcran2", canon.map((c) => dec(pc(c))), "probabilités des configurations");
      ok("cEcran3", [dec(configs.reduce((a, c) => a + pc(c), 0))], "exactement k");
      ko("cEcran1", configs.slice(1).map((c) => c.map((i) => i + 1).join(" et ")), "configuration oubliée");
      illisible(id, D64(e, "cEcran3", ["x"]), "C");
      break;
    }
    case "E": {
      const { p, q1, q2 } = e.base;
      ok("eMixteEcran1", [dec(p), dec(q1), dec(q2)], "données réattribuées");
      ko("eMixteEcran1", [dec(q1), dec(p), dec(q2)], "données échangées");
      const b = [p * q1, p * (1 - q1), (1 - p) * q2, (1 - p) * (1 - q2)];
      const pE = b[0]! + b[2]!;
      ok("eMixteEcran2", [...b, pE].map((x) => dec(x)), "arbre et P(E)");
      const v = e.base.demandeEcran3 === "cause1SachantEffet" ? b[0]! / pE : b[1]! / (1 - pE);
      ok("eMixteEcran3", [dec(v)], "conditionnelle");
      illisible(id, D64(e, "eMixteEcran3", ["?"]), "E");
      break;
    }
    case "F": {
      const val = (conf: string, pos?: number) => {
        const [a, b, c] = e.p as number[];
        if (conf === "serie") return a! * b! * c!;
        if (conf === "parallele") return 1 - (1 - a!) * (1 - b!) * (1 - c!);
        const s = pos ?? 0;
        const autres = [0, 1, 2].filter((i) => i !== s).map((i) => e.p[i] as number);
        return e.p[s] * (1 - (1 - autres[0]!) * (1 - autres[1]!));
      };
      const v1 = val(e.configuration, e.positionMixte);
      ok("fEcran1", [dec(v1)], "fiabilité (calcul)");
      ok("fEcran2", [dec(v1)], "fiabilité");
      const v2 = val(e.configurationAlternative, e.positionMixteAlternative);
      if (e.demandeEcran3 === "comparerValeur") ok("fEcran3", [dec(v2)], "autre montage");
      else {
        const vrai = Math.abs(Math.round(v2 * 1e4 + 1e-7) / 1e4 - e.affirmationValeur) < 1e-9; // arrondi au plus proche, demie vers le haut
        inc(`64gen64 F affirmation ${vrai ? "vraie" : "fausse"}`);
        ok("fEcran3", [vrai ? "vrai" : "faux"], "affirmation");
        ko("fEcran3", [vrai ? "faux" : "vrai"], "affirmation inversée");
      }
      ko("fEcran2", [dec(v1 + 0.01)], "fiabilité + 0,01");
      illisible(id, D64(e, "fEcran2", ["fiable"]), "F");
      break;
    }
  }
}

// ---------------- 64gen65 ----------------
function controle65(e: any) {
  const id = "64gen65";
  if (e.famille !== "mere" && e.famille !== "deuxEnfants") return signaler(id, `famille ${e.famille} tirée`);
  inc(`64gen65 famille ${e.famille}`);
  for (const ph of ["prediction", "modeliser", "calculer", "conclure"] as const) {
    parcourir(id, F65.consigneEcran(e, ph));
    parcourir(id, F65.aideNiveau1(e, ph));
    parcourir(id, F65.aideNiveau2(e, ph));
    parcourir(id, F65.libellePhase(e, ph));
  }
  parcourir(id, F65.consigneGenerale(e));
  parcourir(id, F65.optionsPrediction(e));
  parcourir(id, F65.optionsConclusion(e));
  for (const ph of ["modeliser", "calculer"] as const) {
    parcourir(id, F65.formatReponseAttenduePhaseLatex(e, ph));
    parcourir(id, F65.champsEcran(e, ph));
    exemplesJamaisJustes(id, F65.champsEcran(e, ph), (v) => D65(e, ph, v), ph);
  }
  const ok = (ph: string, v: string[], q: string) => attendu(id, D65(e, ph as never, v), `${e.famille} ${q}`);
  if (e.famille === "mere") {
    const k = e.kLancersDouble;
    ok("modeliser", ["(5/6)^4", `(35/36)^${k}`], "contraires (exacts)");
    ok("modeliser", [dec((5 / 6) ** 4, 3), dec((35 / 36) ** k, 3)], "contraires (millième)");
    ok("calculer", [dec(1 - (5 / 6) ** 4, 4), dec(1 - (35 / 36) ** k, 4)], "gains");
    refuse(id, D65(e, "calculer", ["2/3", `${k}/36`]), "proportionnalité de Méré (piège)");
    // conclusion : pari 1 favorable (0,518) ; pari 2 favorable seulement si 25 lancers (0,506 contre 0,491)
    const p2 = 1 - (35 / 36) ** k;
    if ((k === 24 && p2 > 0.5) || (k === 25 && p2 < 0.5)) signaler(id, "Méré : seuil 1/2 inattendu");
  } else {
    const comp = e.information === "auMoinsUn" ? 3 : 2;
    // énumération indépendante des 4 issues (aîné, cadet)
    const s = e.sexe === "garcon" ? "G" : "F";
    const issues = ["GG", "GF", "FG", "FF"].filter((x) => (e.information === "auMoinsUn" ? x.includes(s) : e.rang === "aine" ? x[0] === s : x[1] === s));
    if (issues.length !== comp) signaler(id, "deux enfants : issues compatibles");
    ok("modeliser", [String(issues.length), "1"], "univers restreint");
    ok("calculer", [fr(1, issues.length)], "P(B|A)");
    refuse(id, D65(e, "calculer", [e.information === "auMoinsUn" ? "1/2" : "1/3"]), "intuition (piège)");
  }
  ok("conclure", ["0"], "conclusion");
  refuse(id, D65(e, "conclure", ["1"]), "conclusion fausse");
  illisible(id, D65(e, "calculer", ["abc", "abc"]), "calculer");
}

// ---------------- 64gen66 ----------------
function controle66(e: any) {
  const id = "64gen66";
  const d = e.d;
  let juste: number;
  switch (e.variante) {
    case "complementaire": {
      const p = d.ctx === 1 ? 1 / 6 : d.k / 10;
      juste = 1 - (1 - p) ** d.n;
      break;
    }
    case "reunion":
      juste = (d.N - d.a - d.b + d.c) / d.N;
      break;
    case "conditionnelleInversee":
      juste = d.c / d.b;
      break;
    case "produitSansRemise":
      juste = (d.r / (d.r + d.b)) * ((d.r - 1) / (d.r + d.b - 1));
      break;
    case "arbreMalPondere":
      juste = (d.kA / 10) * (d.dA / 100) + (1 - d.kA / 10) * (d.dB / 100);
      break;
    case "ordreOublie":
      juste = d.ctx === 1 ? 2 / 36 : (2 * d.r * d.b) / ((d.r + d.b) * (d.r + d.b - 1));
      break;
    default:
      return signaler(id, `variante ${e.variante}`);
  }
  inc(`64gen66 variante ${e.variante}`);
  const juger = (p: string, v: string[]) => {
    const s = DEF66.diagnostiquer(e, p as never, v);
    return s.includes("parse_error") ? "parse_error" : s.every((x: string) => x === "correct") ? "correct" : "not_equivalent";
  };
  attendu(id, juger("correction", [String(juste).replace(".", ",")]), `${e.variante} valeur exacte ${juste}`);
  refuse(id, juger("correction", [String(juste + 0.1).replace(".", ",")]), `${e.variante} + 0,1`);
  illisible(id, juger("correction", ["abc"]), e.variante);
  const bonneLigne = DEF66.bonneOption(e, "ligne");
  attendu(id, juger("ligne", [bonneLigne]), "ligne fausse");
  refuse(id, juger("ligne", ["L99"]), "autre ligne");
  attendu(id, juger("erreur", [e.variante]), "erreur");
  for (const p of ["ligne", "erreur", "correction"] as const) {
    parcourir(id, DEF66.consigne(e, p));
    parcourir(id, DEF66.aide1(e, p));
    parcourir(id, DEF66.aide2(e, p));
    parcourir(id, DEF66.reponseAttendue(e, p));
    parcourir(id, DEF66.libelle(e, p));
    const m = DEF66.mode(e, p);
    parcourir(id, m);
    if (m.type === "champs") exemplesJamaisJustes(id, m.champs, (v) => juger(p, v), "correction");
  }
  parcourir(id, DEF66.consigneGenerale(e));
  parcourir(id, DEF66.copie(e, "correction"));
}

// ---------------- boucle générique ----------------
type Gen = {
  id: string;
  cat: { id: string }[];
  libre: () => unknown;
  variante: (id: string) => unknown;
  origLibre: () => unknown;
  origVariante: (id: string) => unknown;
  /** variantes de la copie qui existent à l'identique dans l'original (même id ⇒ même tirage). */
  memeQueOriginal: (vid: string) => boolean;
  libreMemeQueOriginal: boolean;
  adapt: AdaptateurFeuilleExercices<any>;
  controle: (e: any) => void;
  cle: (e: any) => string;
};
const GENS: Gen[] = [
  { id: "64gen63", cat: I63.CATALOGUE_VARIANTES, libre: I63.genererExerciceIndependanceBayes, variante: (v) => I63.construireAvecVarianteId(v as never), origLibre: O63.genererExerciceIndependanceBayes, origVariante: (v) => O63.construireAvecVarianteId(v as never), memeQueOriginal: () => true, libreMemeQueOriginal: true, adapt: A63 as never, controle: controle63, cle: (e) => `${e.famille}-${e.sousType ?? e.demandeEcran3}` },
  { id: "64gen64", cat: I64.CATALOGUE_VARIANTES, libre: I64.genererExerciceProbabilitesProblemes, variante: (v) => I64.construireAvecVarianteId(v as never), origLibre: O64.genererExerciceProbabilitesProblemes, origVariante: (v) => O64.construireAvecVarianteId(v as never), memeQueOriginal: () => true, libreMemeQueOriginal: false, adapt: A64 as never, controle: controle64, cle: (e) => e.famille },
  { id: "64gen65", cat: I65.CATALOGUE_VARIANTES, libre: I65.genererExerciceParadoxesProbabilites, variante: (v) => I65.construireAvecVarianteId(v as never), origLibre: O65.genererExerciceParadoxesProbabilites, origVariante: (v) => O65.construireAvecVarianteId(v as never), memeQueOriginal: () => true, libreMemeQueOriginal: false, adapt: A65 as never, controle: controle65, cle: (e) => e.famille },
  { id: "64gen66", cat: I66.CATALOGUE_VARIANTES, libre: I66.genererExerciceDetectiveProba, variante: (v) => I66.construireAvecVariante(v), origLibre: O66.genererExerciceDetectiveProba, origVariante: (v) => O66.construireAvecVariante(v), memeQueOriginal: () => true, libreMemeQueOriginal: true, adapt: A66 as never, controle: controle66, cle: (e) => e.variante },
];

for (const g of GENS) {
  const vus = new Set<string>();
  const tirages: { e: unknown; graine: number; vi: number | null }[] = [];
  for (let i = 0; i < N; i++) tirages.push({ graine: 1000 + i * 7919, vi: null, e: null });
  g.cat.forEach((_c, vi) => {
    for (let i = 0; i < Math.ceil(N / 2); i++) tirages.push({ graine: ((50000 + i * 104729 + vi * 7) % 16777000) + 1, vi, e: null }); // graine sur 24 bits (code imprimé)
  });
  for (const t of tirages) {
    const gen = () => (t.vi === null ? g.libre() : g.variante(g.cat[t.vi]!.id));
    const e = avecGraine(t.graine, gen);
    const e2 = avecGraine(t.graine, gen);
    if (json(e) !== json(e2)) signaler(g.id, "même graine, instance différente");
    const code = decoderCode(encoderCode(t.graine, t.vi));
    const e3 = code ? genererAvecCode(code, g.cat, g.libre, g.variante) : null;
    if (json(e3) !== json(e)) signaler(g.id, "?code= ne rouvre pas la même instance");
    else inc(`${g.id} ?code= reproductibles`);
    if (t.vi === null ? g.libreMemeQueOriginal : g.memeQueOriginal(g.cat[t.vi]!.id)) {
      const o = avecGraine(t.graine, () => (t.vi === null ? g.origLibre() : g.origVariante(g.cat[t.vi!]!.id)));
      if (json(o) !== json(e)) signaler(g.id, `copie ≠ original (variante ${t.vi === null ? "libre" : g.cat[t.vi]!.id})`);
      else inc(`${g.id} instances = original`);
    }
    vus.add(g.cle(e));
    try {
      g.controle(e);
      papier(g.id, g.adapt, e);
    } catch (err) {
      signaler(g.id, `exception : ${(err as Error).message}`);
    }
    inc(`${g.id} tirages`);
  }
  console.log(`${g.id} : clés tirées = ${[...vus].sort().join(", ")}`);
}

// ---------------- 64gen67 : quiz ----------------
{
  const id = "64gen67";
  const vus = new Set<string>();
  let vrais = 0;
  let total = 0;
  for (const { id: th } of CAT67) {
    const banque = BANQUE_QUIZ_PROBABILITE_64[th];
    if (nombreQuestions(th) !== banque.length) signaler(id, `nombreQuestions(${th})`);
    if (banque.length < 10) signaler(id, `thème ${th} : ${banque.length} affirmations seulement`);
    const v = banque.filter((q) => q.reponse).length;
    if (Math.abs(v - (banque.length - v)) > 2) signaler(id, `thème ${th} déséquilibré : ${v} vraies sur ${banque.length}`);
    vrais += v;
    total += banque.length;
    for (const q of banque) {
      const cle = json(q.enonce);
      if (vus.has(cle)) signaler(id, `doublon : ${cle.slice(0, 80)}`);
      vus.add(cle);
      parcourir(id, q.enonce);
      parcourir(id, q.justification);
      for (const f of [...q.enonce, ...q.justification]) if (f.type === "texte" && /\{,\}|\\[a-z]/.test(f.valeur)) signaler(id, `LaTeX dans le texte : ${f.valeur.slice(0, 60)}`);
    }
    const gen = creerGenerateurSansRepetition(th);
    const tires = new Set<string>();
    for (let i = 0; i < banque.length; i++) tires.add(json(gen().question.enonce));
    if (tires.size !== banque.length) signaler(id, `session ${th} : répétition`);
    console.log(`64gen67 ${th} : ${banque.length} affirmations, ${v} vraies`);
  }
  // Affirmations chiffrées de la banque, recalculées à part (énumération ou formule directe) : [description, valeur calculée, valeur écrite].
  const des2 = [1, 2, 3, 4, 5, 6].flatMap((a) => [1, 2, 3, 4, 5, 6].map((b) => [a, b] as const));
  const P2 = (f: (a: number, b: number) => boolean) => des2.filter(([a, b]) => f(a, b)).length / 36;
  const tetra = [1, 2, 3, 4].flatMap((a) => [1, 2, 3, 4].map((b) => a + b));
  const faits: [string, number, number][] = [
    ["Ω pièce 3 lancers", 2 ** 3, 8],
    ["multiples de 9 de 1 à 100", Array.from({ length: 100 }, (_, i) => i + 1).filter((x) => x % 9 === 0).length, 11],
    ["pairs de 1 à 100", 50, 50],
    ["cœur et figure (52)", (13 / 52) * (12 / 52), 3 / 52],
    ["dés : 1er = 4 et 2e pair", P2((a, b) => a === 4 && b % 2 === 0), (1 / 6) * (1 / 2)],
    ["dés : somme 7 et 1er = 4", P2((a, b) => a + b === 7 && a === 4), (1 / 6) * (1 / 6)],
    ["fréquence 31/200", 31 / 200, 0.155],
    ["fréquence 265/10000 ≈ 0,027", Math.round((265 / 10000) * 1000) / 1000, 0.027],
    ["1/36 ≈ 0,028", Math.round((1 / 36) * 1000) / 1000, 0.028],
    ["G40 P(A∪B)", (18 + 15 - 6) / 40, 27 / 40],
    ["indépendants P(A∪B)", 0.4 + 0.5 - 0.2, 0.7],
    ["dé truqué P(1)=1/3 : P(2)", (1 - 1 / 3) / 5, 2 / 15],
    ["dé truqué P(6)=1/2 : p", (1 - 1 / 2) / 5, 1 / 10],
    ["faces paires doubles : P(pair)", 3 * (2 / 9), 2 / 3],
    ["3 détecteurs : aucun", 0.2 ** 3, 0.008],
    ["ex. 21 : P(B)", (2 / 3 - 1 / 2) / (1 - 1 / 2), 1 / 3],
    ["P(somme = 5)", P2((a, b) => a + b === 5), 1 / 9],
    ["P(somme = 7)", P2((a, b) => a + b === 7), 6 / 36],
    ["P(somme = 9)", P2((a, b) => a + b === 9), 1 / 9],
    ["P(somme = 10)", P2((a, b) => a + b === 10), 3 / 36],
    ["dé à 12 faces : multiple de 4", 3 / 12, 1 / 4],
    ["dé à 4 faces deux fois : somme ≤ 4", tetra.filter((x) => x <= 4).length / 16, 3 / 8],
    ["urne 5R 3B avec remise : 2 rouges", (5 / 8) ** 2, 25 / 64],
    ["sans remise : 2 rouges", (5 / 8) * (4 / 7), 5 / 14],
    ["sans remise : une rouge", 2 * (5 / 8) * (3 / 7), 15 / 28],
    ["avec remise : une rouge", 2 * (5 / 8) * (3 / 8), 15 / 32],
    ["bus ⁄ vélo : retard", 0.6 * 0.1 + 0.4 * 0.2, 0.14],
    ["8B 6R : couleurs différentes", 2 * (8 / 14) * (6 / 13), 48 / 91],
    ["6V 4J sans remise : même couleur", (6 * 5 * 4 + 4 * 3 * 2) / (10 * 9 * 8), 0.2],
    ["6V 4J avec remise : même couleur", 0.6 ** 3 + 0.4 ** 3, 0.28],
    ["G40 : ni A ni B", (40 - 27) / 40, 13 / 40],
    ["G40 : Ā ∪ B̄", 1 - 6 / 40, 34 / 40],
    ["musique : filles au piano", 60 - 28 - (60 - 38 - 15), 25],
    ["camp : aucun sport", (80 - (55 + 33 - 16)) / 80, 0.1],
    ["restaurant : V ∩ G", 0.6 + 0.3 - 0.8, 0.1],
    ["restaurant : V ∩ Ḡ", 0.6 - 0.1, 0.5],
    ["bureau : au moins une langue", 18 + 22 + 17 - 9 - 6 - 5 + 2, 39],
    ["G40 : P(A|B̄)", 12 / 25, 12 / 25],
    ["musique : guitare|garçon", 15 / (60 - 38), 15 / 22],
    ["test : P(malade|T+)", (0.1 * 0.9) / (0.1 * 0.9 + 0.9 * 0.2), 1 / 3],
    ["freins : P(F|Ē)", (0.2 * 0.7) / (1 - (0.2 * 0.3 + 0.8 * 0.15)), 7 / 41],
    ["clients : jeune|carte", 90 / 130, 9 / 13],
  ];
  for (const [quoi, calcule, ecrit] of faits) {
    if (Math.abs(calcule - ecrit) > 1e-9) signaler(id, `banque : ${quoi} = ${calcule}, écrit ${ecrit}`);
    else inc("64gen67 affirmations chiffrées recalculées");
  }
  compte["64gen67 affirmations"] = total;
  compte["64gen67 vraies"] = vrais;
}

console.log(JSON.stringify(compte, null, 1));
console.log(anomalies.length ? `ANOMALIES (${compte.anomalies}) :\n` + anomalies.join("\n") : "0 anomalie");
process.exit(anomalies.length ? 1 : 0);
