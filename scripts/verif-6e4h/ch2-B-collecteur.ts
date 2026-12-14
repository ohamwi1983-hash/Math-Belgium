/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Intégrales et primitives » : 64gen22, 64gen24–64gen27 (14/12/2026).
 * Pour chaque copie : N tirages libres + N ⁄ 2 par variante —
 *  - familles ⁄ variantes GARDÉES seulement (et toutes tirées) ;
 *  - `?code=` reproductible (même graine → même instance, libre et par variante) ;
 *  - copie = original : même graine et même variante → même instance que le générateur 6e (6h) (sauf 64gen25, dont la liste
 *    des transferts est réduite : l'instance est alors comparée au tirage de l'original pour le MÊME objet et le MÊME
 *    transfert imposé n'étant pas rejouable, on compare seulement les sorties papier sur l'instance de la copie) ; mêmes
 *    sorties papier que l'adaptateur original sur l'instance de la copie (énoncé, énoncé papier, corrigé, brève, barème,
 *    profil), aux renvois au cours près (« (cours : …) » au lieu de « (cours, point n) ») ;
 *  - toutes les formules en KaTeX STRICT, aucun texte suspect (NaN, undefined, « cours, point », « Chapitre n », « 6gen ») ;
 *  - réponses RECALCULÉES À PART (intégration numérique de Simpson, racines vérifiées, formules physiques) puis jugées
 *    justes par la vérification de l'écran ; réponse modifiée refusée ; saisie illisible → `parse_error`.
 * Quiz 64gen27 : banque (KaTeX, doublons, équilibre des verdicts, mots interdits), session sans répétition.
 * Usage : scratchpad/6e4h/ch2/generateurs-B/run.sh scripts/verif-6e4h/ch2-B-collecteur.ts [N] */
import katex from "katex";
import { avecGraine, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
// copies
import { adaptateurEvaluationCalculAires64 } from "@src/entrainement/6e-4h/generateurs64/calculAires/generateurs6e/calculAires/exportEvaluation";
import { adaptateurEvaluationVolumesRevolution64 } from "@src/entrainement/6e-4h/generateurs64/volumesRevolution/generateurs6e/volumesRevolution/exportEvaluation";
import { adaptateurEvaluationContenanceObjets64 } from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/generateurs6e/contenanceObjets/exportEvaluation";
import { adaptateurEvaluationIntegralesProblemes64 } from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/generateurs6e/integralesProblemes/exportEvaluation";
import { diagnostiquerEcran as diag22, refusSaisieCalculAires } from "@src/entrainement/6e-4h/generateurs64/calculAires/moteur6e/verificationCalculAires";
import { diagnostiquerEcran as diag24 } from "@src/entrainement/6e-4h/generateurs64/volumesRevolution/moteur6e/verificationVolumesRevolution";
import { diagnostiquerChamps as diag25 } from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/moteur6e/verificationContenanceObjets";
import { diagnostiquerEcran as diag26 } from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/moteur6e/verificationIntegralesProblemes";
import { BANQUE_QUIZ_INTEGRALES_64, THEMES_QUIZ_INTEGRALES_64 } from "@src/entrainement/6e-4h/generateurs64/quizIntegrales/generateurs6e/quizIntegralesPrimitives/banqueChapitre";
import { creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizIntegrales/generateurs6e/quizIntegralesPrimitives";
import { champsEcran as champs22 } from "@src/entrainement/6e-6h/ui6e/formatCalculAires";
import { phasesPourExercice as phases22 } from "@src/entrainement/6e-6h/moteur6e/typesCalculAires";
import { champsEcran as champs24 } from "@src/entrainement/6e-6h/ui6e/formatVolumesRevolution";
import { phasesPourExercice as phases24 } from "@src/entrainement/6e-6h/moteur6e/typesVolumesRevolution";
import { champsEcran as champs25 } from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/ui6e/formatContenanceObjets";
import { PHASES_CONTENANCE } from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/moteur6e/typesContenanceObjets";
import { champsEcran as champs26 } from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/ui6e/formatIntegralesProblemes";
import { phasesPourExercice as phases26 } from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/moteur6e/typesIntegralesProblemes";
// originaux 6e (6h)
import { adaptateurEvaluationCalculAires } from "@src/entrainement/6e-6h/generateurs6e/calculAires/exportEvaluation";
import { adaptateurEvaluationVolumesRevolution } from "@src/entrainement/6e-6h/generateurs6e/volumesRevolution/exportEvaluation";
import { adaptateurEvaluationContenanceObjets } from "@src/entrainement/6e-6h/generateurs6e/contenanceObjets/exportEvaluation";
import { adaptateurEvaluationIntegralesProblemes } from "@src/entrainement/6e-6h/generateurs6e/integralesProblemes/exportEvaluation";

const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, msg: string) {
  if (anomalies.length < 150) anomalies.push(`${id} : ${msg}`);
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
const SUSPECT = /NaN|undefined|\[object|Infinity|cours, point|Chapitre \d|6gen\d|arctan|arcsin|longueur d'arc|rondelle/;
function parcourir(id: string, x: unknown, vus = new Set<unknown>()) {
  if (x === null || x === undefined || vus.has(x)) return;
  if (typeof x === "string") {
    if (SUSPECT.test(x)) signaler(id, `texte suspect : ${x.slice(0, 140)}`);
    return;
  }
  if (typeof x !== "object") return;
  vus.add(x);
  const o = x as Record<string, unknown>;
  if ((o.type === "latex" || o.type === "math") && typeof o.valeur === "string") verifierLatex(id, o.valeur);
  for (const [k, v] of Object.entries(o)) {
    if (k === "latex" && typeof v === "string") verifierLatex(id, v);
    else if (k === "svg" || k === "figureHtml" || k === "enteteHtml") continue;
    else parcourir(id, v, vus);
  }
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "function" ? undefined : v));
/** Écarts VOULUS entre copie et original, ramenés à une même écriture avant comparaison : renvois au cours, numéros des
 * marqueurs SVG (compteur global), textes 6e (4h) sans « rondelles » ni cos² (64gen24, 64gen25). */
const ECARTS_VOULUS: [RegExp, string][] = [
  [/\((?:cours, point \d+|cours : [^)]*)\)/g, "(cours)"],
  [/ri\d+(?=[a-z])/g, "riN"],
  [/ \(utilise l'identité \"\},\{\"type\":\"latex\",\"valeur\":\"\\\\cos\^2\(x\)=\\\\dfrac\{1\+\\\\cos\(2x\)\}\{2\}\"\},\{\"type\":\"texte\",\"valeur\":\" si f est trigonométrique\)\./g, "."],
  [/disques ou rondelles, quel profil/g, "quel profil, quelle formule"],
  [/Prendre des rondelles entre le profil extérieur et f : /g, "Utiliser le profil extérieur g (avec [g(x)]² − [f(x)]²) : "],
];
/** Constante d'intégration (14/12/2026) : C en 6e (6h), k en 6e (4h) (« + k », « k = … », « k_1 », coût « + k » au lieu
 * de « + K ») ; la fonction constante « k → kx » ⁄ « ∫ k dx = kx » s'écrit c en 4h, le coefficient de cos(kx) (détective)
 * a. Ces lettres sont ramenées à un même jeton des deux côtés avant de comparer copie et original. */
function memeConstante(t: string): string {
  return t
    .replace(/\\\\int [ck]\\\\,dx=[ck]x/g, "INTCST")
    .replace(/(?<![\p{L}\\])[ck]\\\\to [ck]x/gu, "CSTTO")
    .replace(/"valeur":"[ck]"\},\{"type":"texte","valeur":" : "\},\{"type":"latex","valeur":"[ck]x"/g, "CSTPRIM")
    .replace(/\\\\(cos|sin)\([ak]x\)/g, "\\\\$1(Ax)")
    .replace(/\\\\dfrac\{1\}\{[ak]\}/g, "\\\\dfrac{1}{A}")
    .replace(/(?<![\p{L}\\])[CkK](?![\p{L}\d(′'])/gu, "κ");
}
const sansCours = (s: string) => memeConstante(ECARTS_VOULUS.reduce((acc, [re, r]) => acc.replace(re, r), s));

// ---------------- outils indépendants ----------------
function simpson(f: (x: number) => number, a: number, b: number, n = 2000): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
type Terme = { type: string; coef: number; n?: number; base?: number };
function evalTermes(termes: Terme[], x: number): number {
  let s = 0;
  for (const t of termes) {
    switch (t.type) {
      case "puissance":
        s += t.coef * x ** (t.n ?? 1);
        break;
      case "constante":
        s += t.coef;
        break;
      case "expX":
        s += t.coef * Math.exp(x);
        break;
      case "invX":
        s += t.coef / x;
        break;
      case "cosX":
        s += t.coef * Math.cos(x);
        break;
      default:
        throw new Error(`terme inattendu ${t.type}`);
    }
  }
  return s;
}
const dec = (v: number, n = 6) => v.toFixed(n).replace(".", ",");

function attendu(id: string, statut: string, quoi: string) {
  if (statut === "correct") inc(`${id} réponses justes acceptées`);
  else signaler(id, `${quoi} : réponse juste jugée ${statut}`);
}
function refuse(id: string, statut: string, quoi: string) {
  if (statut !== "correct") inc(`${id} réponses fausses refusées`);
  else signaler(id, `${quoi} : réponse fausse acceptée`);
}
function illisible(id: string, statut: string, quoi: string) {
  if (statut === "parse_error") inc(`${id} illisibles → parse_error`);
  else signaler(id, `${quoi} : saisie illisible jugée ${statut}`);
}

// ---------------- 64gen22 : aires ----------------
function controle22(e: any) {
  const id = "64gen22";
  const racinesOk = (f: (x: number) => number, rs: number[]) => rs.every((r) => Math.abs(f(r)) < 1e-9);
  if (e.famille === "A") {
    const f = (x: number) => evalTermes([e.terme], x);
    const aire = Math.abs(simpson(f, e.a, e.b));
    const k = Math.abs(e.terme.coef);
    const exact = e.terme.type === "expX" ? `${k}*(e^(${e.b})-e^(${e.a}))` : e.terme.type === "cosX" ? `${k}*(sin(${e.b})-sin(${e.a}))` : `${k}*abs(ln(${Math.abs(e.b)})-ln(${Math.abs(e.a)}))`;
    const exact2 = e.terme.type === "invX" ? `${k}*(ln(${Math.max(Math.abs(e.a), Math.abs(e.b))})-ln(${Math.min(Math.abs(e.a), Math.abs(e.b))}))` : exact;
    attendu(id, diag22(e, "aEcran2", [exact2]), `A exact ${exact2} (aire ${aire})`);
    if (refusSaisieCalculAires(e, "aEcran2", [dec(aire, 2)]) === null) signaler(id, `A : arrondi ${dec(aire, 2)} non refusé`);
    else inc("64gen22 arrondis refusés (A, forme exacte exigée)");
    attendu(id, diag22(e, "aEcran1", [aire > 0 && simpson(f, e.a, e.b) > 0 ? "positif" : "negatif"]), "A signe");
    refuse(id, diag22(e, "aEcran2", [dec(aire + 1, 4)]), "A aire + 1");
    illisible(id, diag22(e, "aEcran2", ["douze"]), "A");
  } else if (e.famille === "B") {
    const f = (x: number) => evalTermes(e.termes, x);
    if (!racinesOk(f, [e.r1, e.r2])) signaler(id, `B racines ${e.r1}, ${e.r2} fausses`);
    const I = simpson(f, e.r1, e.r2);
    attendu(id, diag22(e, "bEcran1", [String(e.r1), String(e.r2)]), "B racines");
    attendu(id, diag22(e, "bEcran2", [I > 0 ? "positif" : "negatif"]), "B signe");
    attendu(id, diag22(e, "bEcran3", [dec(Math.abs(I))]), "B aire");
    refuse(id, diag22(e, "bEcran3", [dec(Math.abs(I) * 1.1 + 0.5)]), "B aire fausse");
    illisible(id, diag22(e, "bEcran3", ["abc"]), "B");
  } else if (e.famille === "C") {
    const f = (x: number) => evalTermes(e.termes, x);
    if (!racinesOk(f, [e.r1, e.r2, e.r3])) signaler(id, "C racines fausses");
    const i1 = simpson(f, e.r1, e.r2);
    const i2 = simpson(f, e.r2, e.r3);
    if (Math.sign(i1) === Math.sign(i2)) signaler(id, "C : pas de changement de signe");
    attendu(id, diag22(e, "cEcran1", [String(e.r1), String(e.r2), String(e.r3)]), "C racines");
    attendu(id, diag22(e, "cEcran2", [i1 > 0 ? "positif" : "negatif", i2 > 0 ? "positif" : "negatif"]), "C signes");
    attendu(id, diag22(e, "cEcran3", [dec(i1), dec(i2)]), "C intégrales");
    attendu(id, diag22(e, "cEcran4", [dec(Math.abs(i1) + Math.abs(i2))]), "C aire totale");
    refuse(id, diag22(e, "cEcran4", [dec(Math.abs(i1 + i2))]), "C aire = |∫ global| (piège)");
    illisible(id, diag22(e, "cEcran4", ["1,2,3"]), "C");
  } else if (e.famille === "D") {
    if (e.sousType === "parametre") return signaler(id, "D paramètre tiré");
    const f = (x: number) => evalTermes(e.termesF, x);
    const g = (x: number) => evalTermes(e.termesG, x);
    if (!racinesOk((x) => f(x) - g(x), [e.r1, e.r2])) signaler(id, "D intersections fausses");
    const I = simpson((x) => f(x) - g(x), e.r1, e.r2);
    if (e.sousType === "bornesATrouver") attendu(id, diag22(e, "dEcran1", [String(e.r1), String(e.r2)]), "D intersections");
    attendu(id, diag22(e, "dEcran2", [I > 0 ? "fSurG" : "gSurF"]), "D ordre");
    attendu(id, diag22(e, "dEcran3", [dec(Math.abs(I))]), "D aire");
    refuse(id, diag22(e, "dEcran3", [dec(Math.abs(I) + 1)]), "D aire + 1");
    illisible(id, diag22(e, "dEcran3", ["x"]), "D");
  }
}

// ---------------- 64gen24 : volumes ----------------
function controle24(e: any) {
  const id = "64gen24";
  if (e.famille === "A") {
    if (e.type === "trigonometrique") return signaler(id, "A trigonométrique tirée");
    const f = (x: number) => evalTermes(e.termes, x);
    const V = Math.PI * simpson((x) => f(x) ** 2, e.a, e.b);
    // forme exacte exigée : V écrit à partir des coefficients (f = c·x + d ou c·eˣ + d), comparé à l'intégrale de Simpson
    const c = e.termes.find((t: Terme) => t.type !== "constante")?.coef ?? 0;
    const d = e.termes.find((t: Terme) => t.type === "constante")?.coef ?? 0;
    const exact =
      e.type === "polynomiale"
        ? { txt: `π*((${c}*${e.b}+${d})^3-(${c}*${e.a}+${d})^3)/(3*${c})`, v: (Math.PI * ((c * e.b + d) ** 3 - (c * e.a + d) ** 3)) / (3 * c) }
        : { txt: `π*(${c * c}/2*(e^(${2 * e.b})-e^(${2 * e.a}))+${2 * c * d}*(e^(${e.b})-e^(${e.a}))+${d * d}*${e.b - e.a})`, v: Math.PI * ((c * c) / 2 * (Math.exp(2 * e.b) - Math.exp(2 * e.a)) + 2 * c * d * (Math.exp(e.b) - Math.exp(e.a)) + d * d * (e.b - e.a)) };
    if (Math.abs(exact.v - V) > 1e-6 * Math.max(1, V)) signaler(id, `A : forme exacte ${exact.txt} ≠ Simpson ${V}`);
    attendu(id, diag24(e, "aEcran3", [exact.txt.replace(/\+-/g, "-")]), `A volume ${exact.txt}`);
    refuse(id, diag24(e, "aEcran3", [dec(Math.PI * Math.abs(simpson(f, e.a, e.b)))]), "A sans le carré (piège)");
    refuse(id, diag24(e, "aEcran3", [dec(V / Math.PI)]), "A sans π");
    illisible(id, diag24(e, "aEcran3", ["vingt"]), "A");
  } else if (e.famille === "D") {
    const k = e.kNum / e.kDen;
    const Vp = Math.PI * simpson((x) => k * k * x, 0, e.L);
    const Vc = Math.PI * (k * Math.sqrt(e.L)) ** 2 * e.L;
    // forme exacte exigée : k²L²⁄2·π et k²L²·π (recalculées), comparées aussi à l'intégrale de Simpson
    if (Math.abs(Vp - (Math.PI * k * k * e.L * e.L) / 2) > 1e-6) signaler(id, "D : formule du paraboloïde ≠ Simpson");
    attendu(id, diag24(e, "dEcran1", [`${(k * k * e.L * e.L) / 2}*π`.replace(".", ",")]), "D paraboloïde");
    attendu(id, diag24(e, "dEcran2", [`${k * k * e.L * e.L}*π`.replace(".", ",")]), "D cylindre");
    if (Math.abs(Vc - Math.PI * k * k * e.L * e.L) > 1e-9) signaler(id, "D : cylindre");
    attendu(id, diag24(e, "dEcran3", [dec(Vp / Vc, 4)]), "D rapport");
    refuse(id, diag24(e, "dEcran3", ["1/3"]), "D rapport 1/3");
    illisible(id, diag24(e, "dEcran1", ["?"]), "D");
  } else signaler(id, `famille ${e.famille} tirée`);
}

// ---------------- 64gen25 : contenance ----------------
function rayon(e: any, x: number): number {
  const p = e.profil;
  if (p.type === "racine") return Math.sqrt(p.a * x);
  if (p.type === "droite") return p.r + ((p.R - p.r) * x) / p.h;
  throw new Error(`profil ${p.type}`);
}
function controle25(e: any) {
  const id = "64gen25";
  if (!["verre", "pot"].includes(e.objet)) return signaler(id, `objet ${e.objet}`);
  const permis = e.objet === "verre" ? ["hauteur", "comparer"] : ["hauteur"];
  if (!permis.includes(e.transfert)) return signaler(id, `transfert ${e.transfert} pour ${e.objet}`);
  inc(`64gen25 ${e.objet}-${e.transfert}`);
  const V = Math.PI * simpson((x) => rayon(e, x) ** 2, e.a, e.b);
  const tous = (s: string[], quoi: string) => (s.every((x) => x === "correct") ? inc("64gen25 réponses justes acceptées") : signaler(id, `${quoi} : ${s.join(",")}`));
  tous(diag25(e, "calculer", [dec(V)]), `volume ${V}`);
  const enCL = e.objet === "verre";
  tous(diag25(e, "convertir", [dec(enCL ? V / 10 : V / 1000)]), "contenance");
  refuse(id, diag25(e, "calculer", [dec(V * 1.05 + 2)])[0], "volume faux");
  illisible(id, diag25(e, "calculer", ["mille"])[0], "volume");
  if (e.transfert === "hauteur") {
    const cible = e.fraction ? (V * e.fraction.num) / e.fraction.den : enCL ? e.quantite * 10 : e.quantite * 1000;
    let bas = e.a;
    let haut = e.b;
    for (let i = 0; i < 60; i++) {
      const m = (bas + haut) / 2;
      if (Math.PI * simpson((x) => rayon(e, x) ** 2, e.a, m, 400) < cible) bas = m;
      else haut = m;
    }
    const h = (bas + haut) / 2 - e.a;
    tous(diag25(e, "transfert", [dec(h, 3)]), `hauteur ${h}`);
    refuse(id, diag25(e, "transfert", [dec(h + 0.5, 2)])[0], "hauteur + 0,5");
  } else {
    const s = e.second;
    const V2 = s.forme === "cone" ? (Math.PI * (s.diametre / 2) ** 2 * s.hauteur) / 3 : Math.PI * (s.diametre / 2) ** 2 * s.hauteur;
    const correct = V > V2 ? "premier" : "second";
    tous(diag25(e, "transfert", [correct]), "comparaison");
    refuse(id, diag25(e, "transfert", [correct === "premier" ? "second" : "premier"])[0], "comparaison inversée");
  }
}

// ---------------- 64gen26 : problèmes ----------------
function controle26(e: any) {
  const id = "64gen26";
  const ok = (phase: string, v: string[], quoi: string) => attendu(id, diag26(e, phase as any, v), `${e.famille}${e.sousType ? "-" + e.sousType : ""} ${quoi}`);
  const ko = (phase: string, v: string[], quoi: string) => refuse(id, diag26(e, phase as any, v), `${e.famille} ${quoi}`);
  switch (e.famille) {
    case "A": {
      const n = e.y.length - 1;
      let s = (e.y[0] + e.y[n]) / 2;
      for (let i = 1; i < n; i++) s += e.y[i];
      ok("aEcran1", [dec(s)], "somme des trapèzes");
      const fin = e.deltaX * s * (e.dimensionSupplementaire ?? 1);
      ok("aEcran2", [dec(fin)], "valeur finale");
      ko("aEcran2", [dec(e.deltaX * e.y.reduce((a: number, b: number) => a + b, 0) * (e.dimensionSupplementaire ?? 1))], "somme des rectangles (piège)");
      illisible(id, diag26(e, "aEcran2", ["deux"]), "A");
      break;
    }
    case "B": {
      if (e.sousType !== "evaluer") return signaler(id, `B ${e.sousType} tirée`);
      const t = e.t1;
      const x = (e.k / 6) * t ** 3 + (e.p / 2) * t ** 2 + e.v0 * t + e.x0;
      ok("bEcran1", [`${e.k}/2*t^2+${e.p}*t+${e.v0}`], "v(t)");
      ok("bEcran2", [`${e.k}/6*t^3+${e.p}/2*t^2+${e.v0}*t+${e.x0}`], "x(t)");
      ok("bEcran3", [dec(x)], "x(t1)");
      ko("bEcran2", [`${e.k}/6*t^3+${e.p}/2*t^2+${e.v0}*t+${e.x0 + 1}`], "x(t) sans la bonne constante");
      illisible(id, diag26(e, "bEcran3", ["t1"]), "B");
      break;
    }
    case "C": {
      const k = e.F0 / e.x0;
      const W = (k * (e.b ** 2 - e.a ** 2)) / 2;
      ok("cEcran1", [dec(k)], "k");
      ok("cEcran2", [dec(W)], "W");
      ko("cEcran2", [dec(k * (e.b - e.a))], "W = k·(b − a) (force constante, piège)");
      if (e.a2 !== null) {
        const W2 = (k * (e.b2 ** 2 - e.a2 ** 2)) / 2;
        ok("cEcran3", [dec(W2)], "W2");
        ok("cEcran4", [W2 > W ? "W2" : "W"], "comparaison");
      }
      illisible(id, diag26(e, "cEcran2", ["joule"]), "C");
      break;
    }
    case "D": {
      const b = e.bNum / e.bDen;
      const C = (q: number) => e.a * q - (b * q * q) / 2 + e.F0;
      ok("dEcran1", [`${e.a}*q-${b}/2*q^2+${e.F0}`], "C(q)");
      ok("dEcran2", [dec(C(e.q1))], "C(q1)");
      ok("dEcran3", [dec(C(e.q2) - C(e.q1))], "augmentation");
      ok("dEcran4", [`(${e.a}*q-${b}/2*q^2+${e.F0})/q`], "coût moyen");
      ko("dEcran1", [`${e.a}*q-${b}/2*q^2`], "C(q) sans frais fixes (piège)");
      illisible(id, diag26(e, "dEcran2", ["cent"]), "D");
      break;
    }
    case "E": {
      const m = e.exerciceMoyenne;
      const f = (t: number) => evalTermes(m.primitive.termes, t);
      const I = simpson(f, m.a, m.b);
      ok("eEcran1", [dec(I)], "intégrale");
      ok("eEcran2", [dec(I / (m.b - m.a))], "valeur moyenne");
      ko("eEcran2", [dec(I)], "moyenne = intégrale (piège)");
      ok("eEcran3", [e.interpretationCorrecte], "interprétation");
      break;
    }
    case "F": {
      const k = e.kNum / e.kDen;
      const dem = (x: number) => e.A * Math.exp(-k * x);
      let bas = 0;
      let haut = 30;
      for (let i = 0; i < 80; i++) {
        const mi = (bas + haut) / 2;
        if (dem(mi) - (e.m * mi + e.p) > 0) bas = mi;
        else haut = mi;
      }
      const Q = (bas + haut) / 2;
      const P = e.m * Q + e.p;
      ok("fEcran1", [dec(Q, 4), dec(P, 4)], "équilibre");
      const S = simpson((x) => dem(x) - P, 0, Q);
      ok("fEcran2", [dec(S, 3)], `surplus ${S}`);
      ko("fEcran2", [dec(simpson(dem, 0, Q), 3)], "surplus sans retirer P·Q (piège)");
      break;
    }
    case "G": {
      if (e.sousType === "soustraction") {
        if (e.volumeTotal.type === "trigonometrique") signaler(id, "G soustraction : a·cos x tirée");
        const f = (x: number) => evalTermes(e.volumeTotal.termes, x);
        const Vt = Math.PI * simpson((x) => f(x) ** 2, e.volumeTotal.a, e.volumeTotal.b);
        const rho = e.rayonTrouNum / e.rayonTrouDen;
        ok("gSoustractionEcran1", [dec(Vt)], "volume total");
        ok("gSoustractionEcran2", [dec(Vt - Math.PI * rho * rho * (e.volumeTotal.b - e.volumeTotal.a))], "volume restant");
      } else if (e.sousType === "archimede") {
        const k = e.paraboloide.kNum / e.paraboloide.kDen;
        const Vp = Math.PI * simpson((x) => k * k * x, 0, e.paraboloide.L);
        const Vb = (4 / 3) * Math.PI * e.r ** 3;
        ok("gArchimedeEcran1", [dec(Vp)], "volume du verre");
        ok("gArchimedeEcran2", [dec(Vb)], "volume de la bille");
        ok("gArchimedeEcran3", [dec(Vb / Vp, 8)], "fraction");
      } else {
        const r = e.r;
        const h = e.hDemande;
        ok("gCalotteEcran1", [`${r}^2-(y-${r})^2`], "intégrande");
        ok("gCalotteEcran3", [dec((Math.PI * h * h * (3 * r - h)) / 3)], "calotte");
        ko("gCalotteEcran3", [dec((Math.PI * h ** 3) / 3)], "πh³/3 (piège)");
      }
      break;
    }
    default:
      signaler(id, `famille ${e.famille}`);
  }
}

/** « ex : … » jamais juste : les exemples des champs texte d'un écran, soumis tels quels, ne doivent jamais être acceptés. */
function exemplesJamaisJustes(id: string, x: any, phases: string[], champs: (x: any, p: any) => any[], diag: (x: any, p: any, v: string[]) => string | string[]) {
  for (const p of phases) {
    const cs = champs(x, p).filter((c: any) => c.type !== "choix" && !c.options);
    if (cs.length === 0) continue;
    const vals = cs.map((c: any) => String(c.placeholder ?? "").replace(/^ex\s*:\s*/, "").split(" ou ")[0]);
    if (vals.some((v: string) => v === "")) continue;
    const st = diag(x, p, vals);
    const juste = Array.isArray(st) ? st.length > 0 && st.every((t) => t === "correct") : st === "correct";
    if (juste) signaler(id, `exemple jugé juste à l'écran ${p} : ${vals.join(" ; ")}`);
    else inc("exemples « ex : … » jamais justes");
  }
}

type Spec = {
  id: string;
  copie: AdaptateurFeuilleExercices<any>;
  original: AdaptateurFeuilleExercices<any>;
  attendus: Set<string>;
  cle: (x: any) => string;
  memeInstance: boolean;
  controle: (x: any) => void;
};
const SPECS: Spec[] = [
  {
    id: "64gen22",
    copie: adaptateurEvaluationCalculAires64,
    original: adaptateurEvaluationCalculAires,
    attendus: new Set(["A-exponentielle", "A-rationnelle", "A-trigonometrique", "B-parabole", "C-", "D-bornesDonnees", "D-bornesATrouver"]),
    cle: (x) => `${x.famille}-${x.type ?? x.sousType ?? ""}`,
    memeInstance: true,
    controle: controle22,
  },
  {
    id: "64gen24",
    copie: adaptateurEvaluationVolumesRevolution64,
    original: adaptateurEvaluationVolumesRevolution,
    attendus: new Set(["A-polynomiale", "A-exponentielle", "D-"]),
    cle: (x) => `${x.famille}-${x.type ?? ""}`,
    memeInstance: true,
    controle: controle24,
  },
  {
    id: "64gen25",
    copie: adaptateurEvaluationContenanceObjets64,
    original: adaptateurEvaluationContenanceObjets,
    attendus: new Set(["verre-hauteur", "verre-comparer", "pot-hauteur"]),
    cle: (x) => `${x.objet}-${x.transfert}`,
    memeInstance: false,
    controle: controle25,
  },
  {
    id: "64gen26",
    copie: adaptateurEvaluationIntegralesProblemes64,
    original: adaptateurEvaluationIntegralesProblemes,
    attendus: new Set(["A-", "B-evaluer", "C-", "D-", "E-", "F-", "G-soustraction", "G-archimede", "G-calotte"]),
    cle: (x) => `${x.famille}-${x.famille === "C" ? "" : (x.sousType ?? "")}`,
    memeInstance: true,
    controle: controle26,
  },
];

for (const s of SPECS) {
  const a = versionPapier(s.copie);
  const o = versionPapier(s.original);
  const cat = a.catalogueVariantes ?? [];
  const familles: Record<string, number> = {};
  const niveaux: Record<string, number> = {};
  const traiter = (x: any, quoi: string) => {
    inc(`${s.id} tirages`);
    const cle = s.cle(x);
    familles[cle] = (familles[cle] ?? 0) + 1;
    if (!s.attendus.has(cle)) signaler(s.id, `famille ⁄ variante retirée tirée : ${cle} (${quoi})`);
    try {
      const sorties = (ad: AdaptateurFeuilleExercices<any>) => [ad.construireEnonce(x), ad.construireCorrection(x), ad.reponseBreve?.(x), ad.correctionDetaillee?.(x), ad.bareme?.(x), ad.enoncePapier?.(x), ad.profilInstance?.(x)];
      const sc = sorties(a);
      for (const p of sc) parcourir(s.id, p);
      const so = sorties(o);
      const [jc, jo] = [sansCours(json(sc)), sansCours(json(so))];
      if (jc !== jo) {
        let d = 0;
        while (jc[d] === jo[d]) d++;
        signaler(s.id, `sorties papier ≠ original (${cle}) : « ${jc.slice(Math.max(0, d - 60), d + 60)} » ≠ « ${jo.slice(Math.max(0, d - 60), d + 60)} »`);
      }
      else inc("sorties papier = original");
      const nd = niveauEtDuree(a, x);
      if (nd) niveaux[`${nd.niveau}`] = (niveaux[`${nd.niveau}`] ?? 0) + 1;
      else signaler(s.id, "niveau absent");
    } catch (err) {
      signaler(s.id, `exception ${(err as Error).message.slice(0, 120)} sur ${json(x).slice(0, 120)}`);
    }
    try {
      if (s.id === "64gen22") exemplesJamaisJustes(s.id, x, phases22(x), champs22, diag22);
      if (s.id === "64gen24") exemplesJamaisJustes(s.id, x, phases24(x), champs24, diag24);
      if (s.id === "64gen25") exemplesJamaisJustes(s.id, x, PHASES_CONTENANCE, champs25, diag25);
      if (s.id === "64gen26") exemplesJamaisJustes(s.id, x, phases26(x), champs26, diag26);
      s.controle(x);
    } catch (err) {
      signaler(s.id, `contrôle : exception ${(err as Error).message.slice(0, 160)}`);
    }
  };
  for (let i = 0; i < N; i++) {
    const graine = 1000 + i * 7919;
    const x = avecGraine(graine, () => a.genererInstance());
    const y = genererAvecCode({ graine, varianteIndex: null }, cat, a.genererInstance, a.genererInstanceAvecVariante);
    if (json(x) !== json(y)) signaler(s.id, "?code= libre non reproductible");
    else inc("?code= reproductibles");
    traiter(x, "libre");
  }
  cat.forEach((v, idx) => {
    for (let i = 0; i < Math.ceil(N / 2); i++) {
      const graine = 77 + i * 104729;
      const x = genererAvecCode({ graine, varianteIndex: idx }, cat, a.genererInstance, a.genererInstanceAvecVariante);
      const y = avecGraine(graine, () => a.genererInstanceAvecVariante!(v.id));
      if (json(x) !== json(y)) signaler(s.id, `?code= variante ${v.id} non reproductible`);
      else inc("?code= reproductibles");
      // 64gen26 : G « soustraction » (pièce sans cos), E (intégrale non nulle) et G « calotte » (h ≠ 1,5·r) sont des ajustements
      // voulus de la copie : instance comparée seulement quand l'original ne tombe pas dans le cas écarté.
      const ecarte = (z: any) => s.id === "64gen26" && (v.id === "G_soustraction" || (v.id === "E" && z.exerciceMoyenne.primitive.primitiveReference(z.exerciceMoyenne.b) === 0) || (v.id === "G_calotte" && 2 * z.hDemande === 3 * z.r));
      if (s.memeInstance && !ecarte(avecGraine(graine, () => o.genererInstanceAvecVariante!(v.id)))) {
        const z = avecGraine(graine, () => o.genererInstanceAvecVariante!(v.id));
        if (json(x) !== json(z)) signaler(s.id, `variante ${v.id} : instance ≠ original`);
        else inc("instances = original (même graine, même variante)");
      }
      traiter(x, v.id);
    }
  });
  for (const k of s.attendus) if (!familles[k]) signaler(s.id, `famille gardée jamais tirée : ${k}`);
  console.log(`${s.id} : catalogue ${cat.map((c) => c.id).join(", ")}`);
  console.log(`   familles tirées ${JSON.stringify(familles)}`);
  console.log(`   niveaux ${JSON.stringify(niveaux)}`);
}

// ---------------- 64gen27 : banque ----------------
let vraies = 0;
let total = 0;
const vus = new Set<string>();
const INTERDIT = /arctan|arcsin|arccos|\\operatorname|longueur d'arc|rondelle|\\cos\^2|cos²|\bimpaire|fonction paire|PAIRE|x=a\\sin|r\\sin\(\\theta\)|théorème de la moyenne/;
for (const t of THEMES_QUIZ_INTEGRALES_64) {
  const b = BANQUE_QUIZ_INTEGRALES_64[t.id];
  if (nombreQuestions(t.id) !== b.length) signaler("64gen27", `nombreQuestions ${t.id}`);
  const v = b.filter((q) => q.reponse).length;
  if (v / b.length < 0.4 || v / b.length > 0.6) signaler("64gen27", `thème ${t.id} déséquilibré ${v}/${b.length}`);
  vraies += v;
  total += b.length;
  for (const q of b) {
    parcourir("64gen27", q);
    const txt = json(q);
    if (INTERDIT.test(txt)) signaler("64gen27", `hors matière 4h : ${txt.slice(0, 120)}`);
    const k = json(q.enonce);
    if (vus.has(k)) signaler("64gen27", `doublon ${k.slice(0, 80)}`);
    vus.add(k);
  }
  for (let s = 0; s < 5; s++) {
    const g = creerGenerateurSansRepetition(t.id);
    const vu = new Set<string>();
    for (let i = 0; i < b.length; i++) vu.add(json(g().question.enonce));
    if (vu.size !== b.length) signaler("64gen27", `session ${t.id} : répétition`);
    else inc("64gen27 sessions sans répétition");
  }
}
console.log(`64gen27 : ${THEMES_QUIZ_INTEGRALES_64.length} thèmes, ${total} affirmations, ${vraies} vraies (${((100 * vraies) / total).toFixed(1)} %)`);
console.log(JSON.stringify(compte, null, 1));
console.log(anomalies.length ? anomalies.join("\n") : "0 anomalie");
process.exit(anomalies.length ? 1 : 0);
