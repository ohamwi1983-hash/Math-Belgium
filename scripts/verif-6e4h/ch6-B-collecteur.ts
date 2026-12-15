/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Analyse combinatoire » : 64gen76–64gen80 (14/12/2026).
 * Pour chaque copie : N tirages libres + N par variante —
 *  - familles ⁄ variantes GARDÉES seulement (64gen76 : jamais B ; 64gen77 : jamais C ; 64gen78 : jamais « parties » ;
 *    64gen79 : jamais « collier », ni le contexte « loi binomiale » ⁄ « pizza »), toutes tirées ;
 *  - `?code=` reproductible (encodé ⁄ décodé ⁄ rejoué deux fois, libre et par variante) ;
 *  - copie = original 6e (6h) à graine et variante égales pour les familles au tirage inchangé ;
 *  - KaTeX STRICT de toutes les formules (énoncé, énoncé papier, corrigé détaillé, brève, barème, textes d'écran) ;
 *  - 0 mot interdit (hypergéométrique, binomiale, Γ, étoiles et barres, combinaison avec répétition, inclusion-exclusion,
 *    binôme de Newton, terme indépendant, « cours, point n », « Chapitre n », 6genN, collier, pizza, X = …) ;
 *  - réponses RECALCULÉES À PART (entiers exacts en BigInt, fractions exactes ; poker par répartition des hauteurs, trois
 *    dés par énumération des 216 triplets, combinaisons par produit, probabilités par tirages successifs) puis jugées
 *    justes par la vérification de l'écran, écrites de plusieurs façons (milliers espacés ou non, fraction réduite ou
 *    non, décimal arrondi, calcul avec C(n ; k)) ; réponse modifiée refusée ; saisie illisible → `parse_error` ;
 *    « ex : … » jamais juste.
 * Quiz 64gen80 : banque (KaTeX, doublons, équilibre des verdicts, mots interdits, tailles), session sans répétition.
 * Usage : scratchpad/6e4h/ch6/generateurs-B/run.sh scripts/verif-6e4h/ch6-B-collecteur.ts [N] */
import katex from "katex";
import { avecGraine, decoderCode, encoderCode, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
// 64gen76
import * as I76 from "@src/entrainement/6e-4h/generateurs64/problemesDenombrement64/generateurs6e/denombrementCombinatoirePur";
import * as O76 from "@src/entrainement/6e-6h/generateurs6e/denombrementCombinatoirePur";
import { adaptateurEvaluationDenombrementCombinatoirePur as A76 } from "@src/entrainement/6e-4h/generateurs64/problemesDenombrement64/generateurs6e/denombrementCombinatoirePur/exportEvaluation";
import { DEFINITION_6GEN46 as D76 } from "@src/entrainement/6e-4h/generateurs64/problemesDenombrement64/moteur6e/verificationDenombrementCombinatoirePur";
import { FORMAT_6GEN46 as F76 } from "@src/entrainement/6e-4h/generateurs64/problemesDenombrement64/ui6e/formatDenombrementCombinatoirePur";
import { phasesPourExercice as P76 } from "@src/entrainement/6e-4h/generateurs64/problemesDenombrement64/moteur6e/typesDenombrementCombinatoirePur";
// 64gen77
import * as I77 from "@src/entrainement/6e-4h/generateurs64/probabilitesDenombrement64/generateurs6e/probabiliteHypergeometrique";
import * as O77 from "@src/entrainement/6e-6h/generateurs6e/probabiliteHypergeometrique";
import { adaptateurEvaluationProbabiliteHypergeometrique as A77 } from "@src/entrainement/6e-4h/generateurs64/probabilitesDenombrement64/generateurs6e/probabiliteHypergeometrique/exportEvaluation";
import { DEFINITION_6GEN47 as D77 } from "@src/entrainement/6e-4h/generateurs64/probabilitesDenombrement64/moteur6e/verificationProbabiliteHypergeometrique";
import { FORMAT_6GEN47 as F77 } from "@src/entrainement/6e-4h/generateurs64/probabilitesDenombrement64/ui6e/formatProbabiliteHypergeometrique";
import { phasesPourExercice as P77 } from "@src/entrainement/6e-4h/generateurs64/probabilitesDenombrement64/moteur6e/typesProbabiliteHypergeometrique";
// 64gen78
import * as I78 from "@src/entrainement/6e-4h/generateurs64/trianglePascal64/generateurs6e/trianglePascal";
import * as O78 from "@src/entrainement/6e-6h/generateurs6e/trianglePascal";
import { adaptateurEvaluation102 as A78 } from "@src/entrainement/6e-4h/generateurs64/trianglePascal64/generateurs6e/trianglePascal/exportEvaluation";
import { DEFINITION_102 as D78 } from "@src/entrainement/6e-4h/generateurs64/trianglePascal64/ui6e/definitionTrianglePascal";
// 64gen79
import * as I79 from "@src/entrainement/6e-4h/generateurs64/detectiveCombinatoire64/generateurs6e/detectiveCombinatoire";
import * as O79 from "@src/entrainement/6e-6h/generateurs6e/detectiveCombinatoire";
import { adaptateurEvaluationDetectiveCombi as A79 } from "@src/entrainement/6e-4h/generateurs64/detectiveCombinatoire64/generateurs6e/detectiveCombinatoire/exportEvaluation";
import { DEFINITION_DETECTIVE_COMBI as D79 } from "@src/entrainement/6e-4h/generateurs64/detectiveCombinatoire64/ui6e/formatDetectiveCombinatoire";
import { MOTS } from "@src/entrainement/6e-4h/generateurs64/detectiveCombinatoire64/core6e/detectiveCombinatoire";
// 64gen80
import { BANQUE_QUIZ_COMBINATOIRE_64 } from "@src/entrainement/6e-4h/generateurs64/quizCombinatoire64/generateurs6e/quizCombinatoire/banque";
import { CATALOGUE_VARIANTES as CAT80, creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizCombinatoire64/generateurs6e/quizCombinatoire";
import { chargerThemeVraiFaux } from "@src/lib/banquesVraiFaux";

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
const INTERDIT =
  /hypergéom|binomial|Γ|\\Gamma|étoiles et barres|combinaisons? avec répétition|inclusion-exclusion|binôme de Newton|terme indépendant|cours, point|cours, §|Chapitre \d|6gen\d|collier|table ronde|pizza|partie vide|groupes? (non )?nommés?\b|sans nom\b|multinomial|\bloi\b/i;
const INTERDIT_CASSE = /P\(X|\bX\s*=|NaN|undefined|\[object|Infinity/;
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
    if ((k === "latex" || k === "formule" || k === "labelLatex") && typeof v === "string") verifierLatex(id, v);
    else if (k === "svg" || k === "figureHtml" || k === "enteteHtml") {
      if (typeof v === "string" && INTERDIT.test(v.replace(/<[^>]*>/g, " "))) signaler(id, `figure : mot interdit`);
    } else parcourir(id, v, vus);
  }
}
/** Mini-syntaxe « texte $latex$ » des formats 6gen43–48 : chaque formule en KaTeX strict. */
function texteRiche(id: string, s: string | undefined) {
  if (!s) return;
  if (INTERDIT.test(s) || INTERDIT_CASSE.test(s)) signaler(id, `texte interdit : ${s.slice(0, 160)}`);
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
  if (a.profilInstance) {
    const p = a.profilInstance(e);
    parcourir(id, p);
    if (p.casParticulier) signaler(id, `cas particulier ${p.casParticulier}`);
  }
  const nd = niveauEtDuree(a as AdaptateurFeuilleExercices<never>, e as never);
  inc(`${id} niveau ${nd.niveau} · ${nd.dureeMinutes} min`);
  inc("sorties papier");
}

// ---------------- outils exacts ----------------
const C = (n: number, k: number): bigint => {
  if (k < 0 || k > n) return 0n;
  let r = 1n;
  for (let i = 0; i < k; i++) r = (r * BigInt(n - i)) / BigInt(i + 1);
  return r;
};
const A = (n: number, k: number): bigint => {
  let r = 1n;
  for (let i = 0; i < k; i++) r *= BigInt(n - i);
  return r;
};
const fact = (n: number): bigint => A(n, n);
const pgcd = (a: bigint, b: bigint): bigint => (b === 0n ? (a < 0n ? -a : a) : pgcd(b, a % b));
type Fr = { n: bigint; d: bigint };
const red = (n: bigint, d: bigint): Fr => {
  const g = pgcd(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const frStr = (f: Fr) => `${f.n}/${f.d}`;
const milliers = (x: bigint | number) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
/** Décimal arrondi à `dec` décimales (virgule), sans perte. */
function decimal(f: Fr, dec: number): string {
  const p = 10n ** BigInt(dec);
  const q = (f.n * p * 2n + f.d) / (2n * f.d);
  const s = q.toString().padStart(dec + 1, "0");
  return `${s.slice(0, s.length - dec)},${s.slice(s.length - dec)}`;
}
function decimalesPourProba(f: Fr): number {
  const x = Number(f.n) / Number(f.d);
  let d = 3;
  while (d < 12 && Number(x.toFixed(d)) * 10 ** d < 100) d++; // au moins deux chiffres significatifs
  return d + 1;
}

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

// ---------------- 64gen76 : solveurs ----------------
/** Mains de 5 cartes d'un jeu h × c, classées par répartition des hauteurs (sans formule du cours). */
function mainsPoker(h: number, c: number): Record<string, bigint> {
  const r: Record<string, bigint> = {};
  const rec = (i: number, reste: number, poids: bigint, motif: number[]) => {
    if (reste === 0) {
      const cle = [...motif].sort((a, b) => b - a).join("");
      r[cle] = (r[cle] ?? 0n) + poids;
      return;
    }
    if (i === h) return;
    for (let k = 0; k <= Math.min(c, reste); k++) rec(i + 1, reste - k, poids * C(c, k), k ? [...motif, k] : motif);
  };
  rec(0, 5, 1n, []);
  return r;
}
const MOTIF_POKER: Record<string, string> = { carre: "41", brelan: "311", paire: "2111", deuxPaires: "221" };
function troisDes() {
  const ordres = new Map<number, Map<string, number>>();
  for (let a = 1; a <= 6; a++)
    for (let b = 1; b <= 6; b++)
      for (let c = 1; c <= 6; c++) {
        const s = a + b + c;
        const cle = [a, b, c].sort((x, y) => x - y).join(" ; ");
        if (!ordres.has(s)) ordres.set(s, new Map());
        const m = ordres.get(s)!;
        m.set(cle, (m.get(cle) ?? 0) + 1);
      }
  return ordres;
}
const DES = troisDes();

function controle76(e: any) {
  const id = "64gen76";
  const D = (ph: string, v: string[]) => D76.diagnostiquer(e, ph as never, v) as string;
  for (const ph of P76(e)) {
    for (const fr of [...F76.consigneEcran(e, ph), ...F76.consigneGenerale(e), ...F76.donnees(e).flat()]) parcourir(id, fr);
    for (const a of F76.aides(e, ph)) {
      texteRiche(id, a.texte);
      if (a.latex) verifierLatex(id, a.latex);
    }
    for (const l of F76.reponseAttendue(e, ph)) verifierLatex(id, l);
    parcourir(id, F76.explication(e, ph));
    for (const c of F76.champs(e, ph)) {
      texteRiche(id, c.label);
      if (c.placeholder && !/^ex : /.test(c.placeholder)) signaler(id, `placeholder sans « ex : » : ${c.placeholder}`);
    }
  }
  if (e.famille === "A") {
    const brut = mainsPoker(e.hauteurs, e.couleurs)[MOTIF_POKER[e.sousType]!] ?? 0n;
    if (BigInt(e.resultatFinal) !== brut) signaler(id, `poker ${e.sousType} ${e.hauteurs}×${e.couleurs} : ${e.resultatFinal} ≠ ${brut}`);
    if (BigInt(e.etape1) * BigInt(e.etape2) !== brut) signaler(id, "poker : étapes ≠ total");
    if (e.hauteurs === 8 && e.couleurs === 4) inc(`64gen76 poker 32 cartes (${e.sousType})`);
    attendu(id, D("aEcran1", [String(e.etape1)]), "étape 1");
    attendu(id, D("aEcran2", [milliers(e.etape2)]), "étape 2");
    attendu(id, D("aEcran3", [milliers(brut)]), "total espacé");
    attendu(id, D("aEcran3", [String(brut)]), "total collé");
    attendu(id, D("aEcran3", [`${e.etape1} × ${e.etape2}`]), "total en produit");
    refuse(id, D("aEcran3", [String(brut + 1n)]), "total + 1");
    illisible(id, D("aEcran3", ["abc"]), "total");
  } else if (e.famille === "C") {
    let p = 1n;
    for (let i = 0; i < e.k; i++) p *= BigInt(e.n);
    if (BigInt(e.resultat) !== p) signaler(id, "C : nᵏ faux");
    attendu(id, D("cEcran1", [milliers(p)]), "nᵏ espacé");
    attendu(id, D("cEcran1", [`${e.n}^${e.k}`]), "nᵏ en puissance");
    refuse(id, D("cEcran1", [String(BigInt(e.k) ** BigInt(e.n))]), "kⁿ (piège)");
    illisible(id, D("cEcran1", ["n^k ?"]), "C");
  } else if (e.famille === "D") {
    const m1 = DES.get(e.s1)!;
    const m2 = DES.get(e.s2)!;
    const t1 = [...m1.values()].reduce((a, b) => a + b, 0);
    const t2 = [...m2.values()].reduce((a, b) => a + b, 0);
    const verdict = t1 > t2 ? "s1" : t1 < t2 ? "s2" : "egal";
    inc(`64gen76 D verdict ${verdict}`);
    if (e.s1 === 9 && e.s2 === 10) inc("64gen76 D : sommes 9 et 10 (prince de Toscane)");
    const lignes = (m: Map<string, number>) => [...m.keys()].reverse().join("\n");
    attendu(id, D("dEcran1", [lignes(m1), lignes(m2)]), "décompositions");
    refuse(id, D("dEcran1", [lignes(m1).split("\n").slice(1).join("\n") || "1 ; 1 ; 1", lignes(m2)]), "une décomposition oubliée");
    illisible(id, D("dEcran1", ["a ; b ; c", lignes(m2)]), "décompositions");
    const ex = F76.champs(e, "dEcran1").map((c) => (c.placeholder ?? "").replace(/^ex : /, ""));
    if (D("dEcran1", ex) === "correct") signaler(id, "exemple des décompositions jugé juste");
    else if (D("dEcran1", ex) === "parse_error") signaler(id, "exemple des décompositions illisible");
    else inc("64gen76 exemples jamais justes");
    const ordres = [...e.decompositionsS1, ...e.decompositionsS2].map((d: any, i: number) => (i < e.decompositionsS1.length ? m1 : m2).get([...d.valeurs].sort((a: number, b: number) => a - b).join(" ; "))!);
    attendu(id, D("dEcran2", ordres.map(String)), "ordres");
    attendu(id, D("dEcran3", [String(t1), String(t2)]), "totaux");
    refuse(id, D("dEcran3", [String(m1.size), String(m2.size)]), "nombres de décompositions (piège)");
    attendu(id, D("dEcran4", [verdict]), "verdict");
    refuse(id, D("dEcran4", [verdict === "egal" ? "s1" : "egal"]), "verdict faux");
  } else signaler(id, `famille retirée tirée : ${e.famille}`);
}

// ---------------- 64gen77 ----------------
function controle77(e: any) {
  const id = "64gen77";
  const D = (ph: string, v: string[]) => D77.diagnostiquer(e, ph as never, v) as string;
  for (const ph of P77(e)) {
    for (const fr of [...F77.consigneEcran(e, ph), ...F77.consigneGenerale(e), ...F77.donnees(e).flat()]) parcourir(id, fr);
    for (const a of F77.aides(e, ph)) {
      texteRiche(id, a.texte);
      if (a.latex) verifierLatex(id, a.latex);
    }
    for (const l of F77.reponseAttendue(e, ph)) verifierLatex(id, l);
    parcourir(id, F77.explication(e, ph));
    for (const c of F77.champs(e, ph)) texteRiche(id, c.label);
  }
  if (e.famille === "A") {
    const { N: NN, K, n, k } = e;
    const p = red(C(K, k) * C(NN - K, n - k), C(NN, n));
    // tirages successifs : k cherchés puis n − k autres, × C(n, k) ordres
    let num = 1n;
    let den = 1n;
    for (let i = 0; i < k; i++) num *= BigInt(K - i);
    for (let i = 0; i < n - k; i++) num *= BigInt(NN - K - i);
    for (let i = 0; i < n; i++) den *= BigInt(NN - i);
    const q = red(num * C(n, k), den);
    if (p.n !== q.n || p.d !== q.d) signaler(id, "A : combinaisons ≠ tirages successifs");
    inc(`64gen77 A ${e.sousType} ${e.contexte.id}`);
    attendu(id, D("aEcran1", [`C(${K};${k})*C(${NN - K};${n - k})/C(${NN};${n})`]), "formule C(n;k)");
    attendu(id, D("aEcran1", [`C(${K},${k}) × C(${NN - K},${n - k}) / C(${NN},${n})`]), "formule C(n,k)");
    attendu(id, D("aEcran2", [frStr(p)]), "fraction réduite");
    attendu(id, D("aEcran2", [`${C(K, k) * C(NN - K, n - k)}/${C(NN, n)}`]), "fraction non réduite");
    attendu(id, D("aEcran2", [decimal(p, decimalesPourProba(p))]), "décimal arrondi");
    if (C(NN - K, n - k) !== 1n) refuse(id, D("aEcran2", [frStr(red(C(K, k), C(NN, n)))]), "facteur oublié (piège)");
    refuse(id, D("aEcran2", [frStr(red(p.n + 1n, p.d))]), "fraction modifiée");
    illisible(id, D("aEcran2", ["abc"]), "A");
    illisible(id, D("aEcran1", ["abc"]), "A formule");
  } else if (e.famille === "B") {
    let r = e.n1;
    let b = e.n2;
    let t = e.n1 + e.n2;
    let num = 1n;
    let den = 1n;
    for (const c of e.sequence) {
      num *= BigInt(c === "c1" ? r : b);
      den *= BigInt(t);
      if (c === "c1") r--;
      else b--;
      t--;
    }
    const seq = red(num, den);
    const a = e.sequence.filter((c: string) => c === "c1").length;
    const comp = red(C(e.n1, a) * C(e.n2, 3 - a), C(e.n1 + e.n2, 3));
    const comp2 = red(seq.n * C(3, a), seq.d);
    if (comp.n !== comp2.n || comp.d !== comp2.d) signaler(id, "B : composition ≠ ordres × séquence");
    attendu(id, D("bEcran1", [frStr(seq)]), "séquence");
    attendu(id, D("bEcran2", [String(C(3, a))]), "ordres");
    attendu(id, D("bEcran3", [frStr(comp)]), "composition");
    attendu(id, D("bEcran3", [decimal(comp, 4)]), "composition décimale");
    refuse(id, D("bEcran3", [frStr(seq)]), "un seul ordre (piège)");
    illisible(id, D("bEcran1", ["?"]), "B");
  } else signaler(id, `famille retirée tirée : ${e.famille}`);
}

// ---------------- 64gen78 ----------------
function controle78(e: any) {
  const id = "64gen78";
  const D = (ph: string, v: string[]) => tous(D78.diagnostiquer(e, ph as never, v) as string[]);
  parcourir(id, D78.consigneGenerale(e));
  for (const ph of D78.phases(e)) {
    parcourir(id, D78.consigne(e, ph));
    parcourir(id, D78.aide1(e, ph));
    parcourir(id, D78.aide2(e, ph));
    parcourir(id, D78.reponseAttendue(e, ph));
    parcourir(id, D78.mode(e, ph));
    const m = D78.mode(e, ph);
    if (m.type === "champs") {
      const ex = m.champs.map((c) => (c.placeholder ?? "").replace(/^ex : /, "").split(" ou "));
      for (const v of ex.flat()) if (D(ph, [v]) === "correct") signaler(id, `exemple « ${v} » juste en ${ph}`);
      inc("64gen78 exemples jamais justes");
      if (!/non reconnu/.test(D78.messageIllisible(e, ph)) || !/ne compte pas comme une tentative/.test(D78.messageIllisible(e, ph))) signaler(id, "message d'illisible hors gabarit");
    }
  }
  const { n, k } = e;
  if (e.variante === "ligne") {
    attendu(id, D("pascal", [String(C(n + 1, k))]), "Pascal");
    attendu(id, D("pascal", [`${C(n, k - 1)} + ${C(n, k)}`]), "Pascal en somme");
    attendu(id, D("symetrique", [String(C(n + 1, n + 1 - k))]), "symétrique");
    let s = 0n;
    for (let j = 0; j <= n + 1; j++) s += C(n + 1, j);
    attendu(id, D("somme", [String(s)]), "somme de la ligne");
    refuse(id, D("somme", [String(s / 2n)]), "somme de la ligne précédente (piège)");
    illisible(id, D("pascal", ["abc"]), "ligne");
  } else if (e.variante === "symetrie") {
    attendu(id, D("partenaire", [String(C(n, n - k))]), "partenaire");
    attendu(id, D("suivant", [String(C(n + 1, k + 1))]), "suivant");
    attendu(id, D("suivant", [`C(${n + 1};${k + 1})`]), "suivant en C(n;k)");
    refuse(id, D("suivant", [String(C(n, k) * C(n, k + 1))]), "produit (piège)");
    illisible(id, D("partenaire", ["?"]), "symétrie");
  } else if (e.variante === "identite") {
    const formes: Record<string, [bigint, bigint[]]> = {
      pascal: [C(n, k) + C(n, k + 1), [C(n + 1, k + 1), C(n + 1, k), C(n, 2 * k + 1), C(2 * n, 2 * k + 1)]],
      symetrie: [C(n, k), [C(n, n - k), C(n, n - k + 1), C(n, k + 1), C(n + 1, n - k)]],
      somme: [2n ** BigInt(n), [2n ** BigInt(n), BigInt(2 * n), BigInt(n * n), 2n ** BigInt(n + 1)]],
    };
    const [g, ds] = formes[e.propriete]!;
    const vrai = g === ds[e.fausse]!;
    if (vrai !== e.vrai) signaler(id, `identité : verdict ${e.vrai} mais valeurs ${vrai}`);
    inc(`64gen78 identité ${vrai ? "vraie" : "fausse"}`);
    attendu(id, D("propriete", [e.propriete]), "propriété");
    refuse(id, D("propriete", [e.propriete === "pascal" ? "symetrie" : "pascal"]), "propriété fausse");
    attendu(id, D("verdict", [vrai ? "vrai" : "faux"]), "verdict");
    refuse(id, D("verdict", [vrai ? "faux" : "vrai"]), "verdict faux");
  } else signaler(id, `variante retirée tirée : ${e.variante}`);
}

// ---------------- 64gen79 ----------------
function controle79(e: any) {
  const id = "64gen79";
  const D = (ph: string, v: string[]) => tous(D79.diagnostiquer(e, ph as never, v) as string[]);
  parcourir(id, D79.consigneGenerale(e));
  for (const ph of D79.phases(e)) {
    parcourir(id, D79.consigne(e, ph));
    parcourir(id, D79.aide1(e, ph));
    parcourir(id, D79.aide2(e, ph));
    parcourir(id, D79.reponseAttendue(e, ph));
    parcourir(id, D79.mode(e, ph));
    if (D79.copie) parcourir(id, D79.copie(e, ph));
  }
  const d = e.d;
  let juste: Fr;
  const motif = (i: number) => MOTS[i]!;
  const mult = (i: number) => fact(motif(i).mot.length) / motif(i).rep.reduce((p, [, x]) => p * fact(x), 1n);
  switch (e.variante) {
    case "ordre":
      juste = { n: d.ctx === 0 ? C(d.n, d.k) : A(d.n, 3), d: 1n };
      break;
    case "denominateur":
      juste = red(C(d.K, d.j) * C(d.N - d.K, d.n - d.j), C(d.N, d.n));
      break;
    case "exposants":
      if (d.ctx !== 0) signaler(id, "exposants : contexte retiré tiré");
      juste = { n: BigInt(d.n) ** BigInt(d.k), d: 1n };
      break;
    case "moinsUn":
      if (d.ctx !== 0) signaler(id, "moinsUn : contexte retiré tiré");
      juste = { n: mult(d.mot) - 1n, d: 1n };
      break;
    case "repetitions":
      juste = { n: mult(d.mot), d: 1n };
      break;
    default:
      signaler(id, `variante retirée tirée : ${e.variante}`);
      return;
  }
  inc(`64gen79 ligne fausse ${d.av + 1}`);
  attendu(id, D("ligne", [`L${d.av + 1}`]), "ligne fausse");
  refuse(id, D("ligne", [`L${d.av + 2}`]), "ligne suivante");
  attendu(id, D("erreur", [e.variante]), "erreur");
  refuse(id, D("erreur", [e.options.find((o: string) => o !== e.variante)]), "leurre");
  attendu(id, D("correction", [juste.d === 1n ? milliers(juste.n) : frStr(juste)]), "correction");
  if (juste.d === 1n) attendu(id, D("correction", [String(juste.n)]), "correction collée");
  refuse(id, D("correction", [juste.d === 1n ? String(juste.n + 1n) : frStr(red(juste.n + 1n, juste.d))]), "correction modifiée");
  illisible(id, D("correction", ["abc"]), "correction");
  const ex = (D79.mode(e, "correction") as any).champs.map((c: any) => (c.placeholder ?? "").replace(/^ex : /, ""));
  if (D("correction", ex) === "correct") signaler(id, "exemple juste");
  else inc("64gen79 exemples jamais justes");
}

// ---------------- boucle ----------------
type Gen = {
  id: string;
  cat: { id: string }[];
  libre: () => any;
  variante: (id: string) => any;
  orig?: { cat: { id: string }[]; variante: (id: string) => any; memeTirage: string[] };
  adapt: AdaptateurFeuilleExercices<any>;
  cle: (e: any) => string;
  controle: (e: any) => void;
  attendus: string[];
};
const GENS: Gen[] = [
  {
    id: "64gen76", cat: I76.CATALOGUE_VARIANTES, libre: I76.genererExerciceDenombrementCombinatoirePur, variante: (v) => I76.construireAvecVarianteId(v as never),
    orig: { cat: O76.CATALOGUE_VARIANTES, variante: (v) => O76.construireAvecVarianteId(v as never), memeTirage: ["A_carre", "A_brelan", "A_paire", "A_deuxPaires", "C_affichages", "D_sommeTriplets"] },
    adapt: A76, cle: (e) => (e.famille === "A" ? `A_${e.sousType}` : e.famille), controle: controle76, attendus: ["A_carre", "A_brelan", "A_paire", "A_deuxPaires", "C", "D"],
  },
  {
    id: "64gen77", cat: I77.CATALOGUE_VARIANTES, libre: I77.genererExerciceProbabiliteHypergeometrique, variante: (v) => I77.construireAvecVarianteId(v as never),
    orig: { cat: O77.CATALOGUE_VARIANTES, variante: (v) => O77.construireAvecVarianteId(v as never), memeTirage: ["A_aucun", "A_tous", "A_exactement", "B_ordreComposition"] },
    adapt: A77, cle: (e) => (e.famille === "A" ? `A_${e.sousType}` : e.famille), controle: controle77, attendus: ["A_aucun", "A_tous", "A_exactement", "B"],
  },
  {
    id: "64gen78", cat: I78.CATALOGUE_102, libre: I78.genererExercice102, variante: I78.construireAvecVariante102,
    orig: { cat: O78.CATALOGUE_102, variante: O78.construireAvecVariante102, memeTirage: ["ligne", "symetrie", "identite"] },
    adapt: A78, cle: (e) => e.variante, controle: controle78, attendus: ["ligne", "symetrie", "identite"],
  },
  {
    id: "64gen79", cat: I79.CATALOGUE_VARIANTES, libre: I79.genererExerciceDetectiveCombi, variante: I79.construireAvecVariante,
    orig: { cat: O79.CATALOGUE_VARIANTES, variante: O79.construireAvecVariante, memeTirage: ["ordre", "denominateur", "repetitions"] },
    adapt: A79, cle: (e) => e.variante, controle: controle79, attendus: ["ordre", "denominateur", "exposants", "moinsUn", "repetitions"],
  },
];

for (const g of GENS) {
  const vus = new Set<string>();
  for (let i = 0; i < N; i++) {
    const graine = 1000 + i * 7919;
    const e = avecGraine(graine, g.libre);
    vus.add(g.cle(e));
    g.controle(e);
    papier(g.id, g.adapt, e);
    inc(`${g.id} tirages libres`);
  }
  for (const a of g.attendus) if (!vus.has(a)) signaler(g.id, `famille gardée jamais tirée en libre : ${a}`);
  for (const v of vus) if (!g.attendus.includes(v)) signaler(g.id, `famille hors catalogue tirée : ${v}`);
  g.cat.forEach((c, vi) => {
    for (let i = 0; i < N; i++) {
      const graine = 77 + i * 104729;
      const e = avecGraine(graine, () => g.variante(c.id));
      g.controle(e);
      papier(g.id, g.adapt, e);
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

// ---------------- 64gen80 : banque ----------------
{
  const id = "64gen80";
  const enonces = new Set<string>();
  for (const v of CAT80) {
    const banque = BANQUE_QUIZ_COMBINATOIRE_64[v.id];
    if (nombreQuestions(v.id) !== banque.length) signaler(id, `nombreQuestions ≠ taille (${v.id})`);
    const vraies = banque.filter((q) => q.reponse).length;
    const part = vraies / banque.length;
    inc(`64gen80 ${v.id} : ${banque.length} affirmations, ${vraies} vraies`);
    if (part < 0.4 || part > 0.6) signaler(id, `${v.id} : verdicts déséquilibrés (${vraies}/${banque.length})`);
    for (const q of banque) {
      parcourir(id, q.enonce);
      parcourir(id, q.justification);
      const t = json(q.enonce);
      if (enonces.has(t)) signaler(id, `doublon : ${t.slice(0, 100)}`);
      enonces.add(t);
    }
    const gen = creerGenerateurSansRepetition(v.id);
    const vu = new Set<string>();
    for (let i = 0; i < banque.length; i++) vu.add(json(gen().question.enonce));
    if (vu.size !== banque.length) signaler(id, `session avec répétition (${v.id})`);
  }
  inc("64gen80 affirmations", enonces.size);
}

// banques vrai ⁄ faux du panneau : la banque 4h sous `combinatoire`, la banque 6h intacte sous `analyse-combinatoire`
const verifBanques = async () => {
  for (const th of ["groupements", "triangle-pascal"]) {
    const r = await chargerThemeVraiFaux("combinatoire", th);
    if (!r || r.length !== BANQUE_QUIZ_COMBINATOIRE_64[th as "groupements"].length) signaler("banquesVraiFaux", `thème 4h ${th} absent`);
    else inc("banquesVraiFaux thèmes 4h servis");
  }
  for (const th of ["denombrementFondamental", "binomialeSequence"]) {
    const r = await chargerThemeVraiFaux("analyse-combinatoire", th);
    if (!r || r.length !== 35) signaler("banquesVraiFaux", `thème 6h ${th} perdu`);
    if (await chargerThemeVraiFaux("combinatoire", th)) signaler("banquesVraiFaux", `thème 6h ${th} servi sous combinatoire`);
    else inc("banquesVraiFaux thèmes 6h servis");
  }
};
await verifBanques();

for (const [k, v] of Object.entries(compte).sort()) console.log(`${k} : ${v}`);
console.log(anomalies.length ? `\n${anomalies.length} anomalie(s) (affichées : ${Math.min(200, anomalies.length)}) :\n${anomalies.join("\n")}` : "\n0 anomalie");
process.exit(anomalies.length ? 1 : 0);
