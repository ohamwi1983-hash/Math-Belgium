/* Collecteur du chantier GÉNÉRATEURS B, 6e (4h) « Fonctions exponentielles et logarithmes » : 64gen9–64gen15 (14/12/2026).
 * Pour chaque copie : N tirages libres + N par variante — familles GARDÉES seulement, `?code=` reproductible (même graine
 * → même instance, libre et par variante), toutes les sorties papier (énoncé, corrigé, brève, barème, énoncé papier,
 * niveau ⁄ durée, profil) en KaTeX STRICT, aucun texte suspect (NaN, undefined, renvoi « cours, point n » du chapitre 6h,
 * « Hôpital », « Chapitre »), réponses RECALCULÉES À PART (sans les fonctions du générateur) puis jugées justes par la
 * vérification de l'écran, réponse modifiée jugée fausse, saisie illisible → `parse_error` (64gen9, 64gen11, 64gen12).
 * Quiz 64gen15 : banque (KaTeX, doublons, équilibre des verdicts), session sans répétition.
 * Usage : scratchpad/6e4h/generateurs-B/run.sh scripts/verif-6e4h/genB-collecteur.ts [N] */
import katex from "katex";
import { avecGraine, genererAvecCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { adaptateurEvaluationLimitesExponentielles64 } from "@src/entrainement/6e-4h/generateurs64/limitesHospital/generateurs6e/limitesExponentielles/exportEvaluation";
import { adaptateur64gen10 } from "@src/entrainement/6e-4h/generateurs64/graphiqueDerivee/exportEvaluation64";
import { adaptateurEvaluationExponentiellesProblemes64 } from "@src/entrainement/6e-4h/generateurs64/problemesCroissance/generateurs6e/exponentiellesProblemes/exportEvaluation";
import { adaptateurEvaluationEchellesLogarithmiques64 } from "@src/entrainement/6e-4h/generateurs64/echellesLogarithmiques/generateurs6e/echellesLogarithmiques/exportEvaluation";
import { adaptateurEvaluationLinearisationDonnees64 } from "@src/entrainement/6e-4h/generateurs64/linearisationDonnees/generateurs6e/linearisationDonnees/exportEvaluation";
import { adaptateur64gen14 } from "@src/entrainement/6e-4h/generateurs64/detectiveExpLog/exportEvaluation64";
import { estMarqueB } from "@src/entrainement/6e-4h/commun64/cote";
import { verifierAGlobale, verifierAExposant, verifierCGlobale, verifierHConclure, verifierHNumerateur, verifierHDenominateur, verifierHForme } from "@src/entrainement/6e-6h/moteur6e/verificationLimitesExponentielles";
import * as V11 from "@src/entrainement/6e-4h/generateurs64/problemesCroissance/moteur6e/verificationExponentiellesProblemes";
import { diagnostiquerEcran as diag12 } from "@src/entrainement/6e-4h/generateurs64/echellesLogarithmiques/moteur6e/verificationEchellesLogarithmiques";
import { BANQUE_QUIZ_EXP_LOG_64, THEMES_QUIZ_64 } from "@src/entrainement/6e-4h/generateurs64/quizExpLog/generateurs6e/quizFonctionsExponentielles/banqueChapitre";
import { creerGenerateurSansRepetition, nombreQuestions } from "@src/entrainement/6e-4h/generateurs64/quizExpLog/generateurs6e/quizFonctionsExponentielles";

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
const SUSPECT = /NaN|undefined|\[object|Infinity|cours, point|Hôpital|Chapitre \d|6gen\d/;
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

type Spec = { id: string; adaptateur: AdaptateurFeuilleExercices<any>; familleOk: (x: any) => string | null; controle?: (x: any) => void };

const FAMILLES_9 = new Set(["A", "C", "H"]);
const VAR_12 = new Set(["db-sources", "db-reduire", "db-combien", "db-comparer", "seisme-energie", "seisme-magnitude", "ph-comparer"]);
const VAR_14_EXP = new Set(["lnA", "signe", "sens", "racine", "regles", "croissance", "rapport"]);

const dec = (v: number, n = 6) => v.toFixed(n).replace(".", ",");

// ---------------- 64gen9 : limites recalculées numériquement ----------------
function controle9(e: any) {
  const id = "64gen9";
  if (e.famille === "A") {
    let valeur: number, exposant: number;
    if (e.sousCas === "puissance") {
      const x = e.direction === "plus_infini" ? 60 : -60;
      exposant = e.gAffine ? e.gAffine.m * x + e.gAffine.n : e.gCarreSigne * x * x;
      valeur = Math.pow(e.base, exposant);
    } else {
      const x = e.directionZero === "zero_plus" ? 1e-4 : -1e-4;
      exposant = (e.a * x + e.b) / Math.pow(x, e.s);
      valeur = Math.exp(exposant);
    }
    const cibleExp = exposant > 50 ? "plus_infini" : exposant < -50 ? "moins_infini" : "fini";
    const cibleGlob = valeur > 1e10 ? "plus_infini" : Math.abs(valeur) < 1e-10 ? "zero" : "fini";
    if (cibleExp !== e.limiteExposant.type) signaler(id, `A exposant ${JSON.stringify(e)}`);
    if (cibleGlob !== e.limiteGlobale.type) signaler(id, `A globale ${JSON.stringify(e)}`);
    if (!verifierAExposant(e, { type: cibleExp } as any) || !verifierAGlobale(e, { type: cibleGlob } as any)) signaler(id, "A : bonne réponse refusée");
    if (verifierAGlobale(e, { type: cibleGlob === "zero" ? "plus_infini" : "zero" } as any)) signaler(id, "A : mauvaise réponse acceptée");
    inc("64gen9 réponses justes acceptées", 2);
    inc("64gen9 réponses fausses refusées");
  } else if (e.famille === "C") {
    const x = 6;
    const v = e.quotient ? x ** e.r / Math.exp(x ** e.s) : x ** e.r * Math.exp(-(x ** e.s));
    if (!(v < 1e-10) || e.limiteGlobale !== 0) signaler(id, `C limite ${JSON.stringify(e)}`);
    if (!verifierCGlobale(e, "0")) signaler(id, "C : 0 refusé");
    if (verifierCGlobale(e, "1")) signaler(id, "C : 1 accepté");
    inc("64gen9 réponses justes acceptées");
    inc("64gen9 réponses fausses refusées");
  } else if (e.famille === "H") {
    const f = (x: number) => {
      const u = x - e.x0;
      const ex = Math.pow(e.base, e.k * u) - 1;
      return e.expAuNumerateur ? ex / (e.m * u) : (e.m * u) / ex;
    };
    const h = 1e-6;
    const lim = (f(e.x0 + h) + f(e.x0 - h)) / 2;
    if (Math.abs(lim - e.limiteFinale) > 1e-4 * Math.max(1, Math.abs(lim))) signaler(id, `H limite ${lim} ≠ ${e.limiteFinale}`);
    if (!verifierHForme(e, "zero_sur_zero")) signaler(id, "H forme refusée");
    const deriv = `${e.k}*ln(${e.base})*${e.base}^(${e.k}*(x-(${e.x0})))`;
    const okNum = e.expAuNumerateur ? verifierHNumerateur(e, deriv) && verifierHDenominateur(e, String(e.m)) : verifierHNumerateur(e, String(e.m)) && verifierHDenominateur(e, deriv);
    if (!okNum) signaler(id, `H dérivées refusées ${deriv}`);
    if (!verifierHConclure(e, dec(lim))) signaler(id, `H conclusion ${dec(lim)} refusée`);
    if (verifierHConclure(e, dec(lim + 1))) signaler(id, "H conclusion fausse acceptée");
    inc("64gen9 réponses justes acceptées", 4);
    inc("64gen9 réponses fausses refusées");
  }
}

// ---------------- 64gen11 : modèles recalculés ----------------
function controle11(e: any) {
  const id = "64gen11";
  const ok = (b: boolean, m: string) => (b ? inc("64gen11 réponses justes acceptées") : signaler(id, `${e.famille} ${m} ${JSON.stringify(e).slice(0, 200)}`));
  const ko = (b: boolean, m: string) => (!b ? inc("64gen11 réponses fausses refusées") : signaler(id, `${e.famille} faux accepté ${m}`));
  switch (e.famille) {
    case "A":
      if (e.sousType === "evaluer") {
        const v = e.Q0 * Math.pow(e.croissance ? 1 + e.p / 100 : 1 - e.p / 100, e.n);
        ok(V11.verifierAEcran1(e, `${e.Q0}*${dec(e.croissance ? 1 + e.p / 100 : 1 - e.p / 100, 4)}^t`), "modèle");
        ok(V11.verifierAEcran2(e, dec(v, 2)), "valeur");
        ko(V11.verifierAEcran2(e, dec(v * 1.2, 2)), "valeur ×1,2");
      } else {
        ok(V11.verifierAEcran2(e, String(e.T - e.k)), "doublement");
        ko(V11.verifierAEcran2(e, String(e.T - e.k - 1)), "doublement − 1");
      }
      break;
    case "B": {
      const q = 1 - e.p / 100;
      const comp = e.Q0 * (1 - q ** e.n);
      const t = Math.log(e.toleranceSeuil / e.Q0) / Math.log(q);
      ok(V11.verifierBEcran1(e, `${e.Q0}*${dec(q, 2)}^t`), "reste");
      ok(V11.verifierBEcran2(e, `${e.Q0}*(1-${dec(q, 2)}^t)`), "complément");
      ok(V11.verifierBEcran3(e, dec(comp, 2)), "évaluation");
      ok(V11.verifierBEcran4(e, dec(t, 2)), "seuil");
      ko(V11.verifierBEcran4(e, dec(t * 1.3 + 1, 2)), "seuil faux");
      break;
    }
    case "C": {
      // L'élève lit la valeur AFFICHÉE (arrondie) v2Affiche : r et Q0 se calculent à partir d'elle.
      const r = Math.pow(e.v2Affiche / e.v1, 1 / (e.t2 - e.t1));
      const q0 = e.v1 / Math.pow(r, e.t1);
      ok(V11.verifierCEcran1(e, dec(r, 4)), "r");
      ok(V11.verifierCEcran2(e, dec(q0, 3)), "Q0");
      ok(V11.verifierCEcran3(e, e.tempsDemandes.map((t: number) => dec(q0 * r ** t, 3))), "valeurs");
      ko(V11.verifierCEcran2(e, dec(q0 * 1.5, 3)), "Q0 ×1,5");
      break;
    }
    case "E": {
      let tm = 0;
      let fm = -1;
      for (let t = 0; t <= 20; t += 0.0005) {
        const f = e.k * t ** e.n * Math.exp(-e.a * t);
        if (f > fm) [fm, tm] = [f, t];
      }
      ok(V11.verifierEEcran2(e, dec(tm, 3)), "t max");
      ok(V11.verifierEEcran3(e, dec(fm, 3)), "f max");
      ko(V11.verifierEEcran2(e, "0"), "t = 0");
      break;
    }
    case "F": {
      const p1 = 1 - Math.exp(-e.k * e.n1);
      const p2 = 1 - Math.exp(-e.k * e.n2);
      ok(V11.verifierFEcran1(e, "1"), "limite");
      ok(V11.verifierFEcran2(e, dec(p1, 4)), "p(n1)");
      ok(V11.verifierFEcran3(e, dec(p2 * e.N, 1)), "personnes");
      ok(V11.verifierFEcran4(e, dec(e.g * p2 * e.N - (e.F + e.V * e.n2), 1)), "bénéfice");
      ko(V11.verifierFEcran3(e, dec(p1 * e.N, 1)), "n1 au lieu de n2");
      break;
    }
    case "G": {
      const t = (e.k - Math.log(e.sAffiche - e.c)) / e.a;
      const f = (x: number) => e.c + Math.exp(e.k - e.a * x);
      ok(V11.verifierGEcran1(e, dec(f(e.tEval1), 3), dec(f(e.tEval2), 3)), "évaluations");
      ok(V11.verifierGEcran2(e, dec(t, 3)), "seuil");
      const oui = e.objectif === "rester" ? e.duree <= t : t <= e.duree;
      ok(V11.verifierGEcran3(e, oui), "décision");
      ko(V11.verifierGEcran3(e, !oui), "décision inverse");
      break;
    }
    default:
      signaler(id, `famille inattendue ${e.famille}`);
  }
  // Illisible : jamais « correct », toujours parse_error.
  if (e.famille === "B") {
    const s = V11.diagnostiquerBEcran3(e, "12abc");
    s === "parse_error" ? inc("64gen11 illisibles → parse_error") : signaler(id, `illisible jugé ${s}`);
  }
}

// ---------------- 64gen12 : échelles recalculées ----------------
function controle12(e: any) {
  const id = "64gen12";
  const d = e.v2 - e.v1;
  let calcul: number, reponse: number;
  switch (e.variante) {
    case "db-sources":
      calcul = 10 * Math.log10(e.k);
      reponse = e.v1 + calcul;
      break;
    case "db-reduire":
      calcul = 10 * Math.log10(e.k);
      reponse = e.v1 - calcul;
      break;
    case "db-combien":
      calcul = d / 10;
      reponse = Math.ceil(10 ** calcul - 1e-9);
      break;
    case "db-comparer":
      calcul = d / 10;
      reponse = 10 ** calcul;
      break;
    case "seisme-energie":
      calcul = 1.5 * d;
      reponse = 10 ** calcul;
      break;
    case "seisme-magnitude":
      calcul = Math.log10(e.k) / 1.5;
      reponse = e.v1 + calcul;
      break;
    case "ph-comparer":
      calcul = d;
      reponse = 10 ** calcul;
      break;
    default:
      signaler(id, `variante inattendue ${e.variante}`);
      return;
  }
  const ok = (phase: string, t: string) => (diag12(e, phase as any, [t]) === "correct" ? inc("64gen12 réponses justes acceptées") : signaler(id, `${e.variante} ${phase} ${t} refusé`));
  ok("traduire", "0");
  ok("calcul", dec(calcul, 4));
  const rep = Math.abs(reponse) >= 100 ? String(Math.round(reponse)) : dec(reponse, 2);
  ok("reponse", rep);
  const faux = diag12(e, "reponse", [dec(reponse * 2 + 3, 2)]);
  faux === "correct" ? signaler(id, `${e.variante} réponse fausse acceptée`) : inc("64gen12 réponses fausses refusées");
  const ill = diag12(e, "reponse", ["douze"]);
  ill === "parse_error" ? inc("64gen12 illisibles → parse_error") : signaler(id, `illisible jugé ${ill}`);
}

const SPECS: Spec[] = [
  { id: "64gen9", adaptateur: adaptateurEvaluationLimitesExponentielles64, familleOk: (x) => (FAMILLES_9.has(x.famille) ? null : x.famille), controle: controle9 },
  { id: "64gen10", adaptateur: adaptateur64gen10, familleOk: (x) => (x.famille === "A" || x.famille === "C" ? null : `${estMarqueB(x) ? "log" : "exp"}-${x.famille}`) },
  { id: "64gen11", adaptateur: adaptateurEvaluationExponentiellesProblemes64, familleOk: (x) => (x.famille !== "D" ? null : "D"), controle: controle11 },
  { id: "64gen12", adaptateur: adaptateurEvaluationEchellesLogarithmiques64, familleOk: (x) => (VAR_12.has(x.variante) ? null : x.variante), controle: controle12 },
  { id: "64gen13", adaptateur: adaptateurEvaluationLinearisationDonnees64, familleOk: (x) => (["semilog", "loglog", "choisir"].includes(x.variante) ? null : x.variante) },
  { id: "64gen14", adaptateur: adaptateur64gen14, familleOk: (x) => (estMarqueB(x) ? (VAR_14_EXP.has(x.variante) ? null : `exp-${x.variante}`) : "SCDBPQVK".includes(String(x.scenario ?? "?")[0]) ? null : `log-${x.scenario}`) },
];

const cotes: Record<string, Record<string, number>> = {};
for (const s of SPECS) {
  const a = versionPapier(s.adaptateur);
  const cat = a.catalogueVariantes ?? [];
  const niveaux: Record<string, number> = {};
  const familles: Record<string, number> = {};
  const traiter = (x: any, quoi: string) => {
    inc(`${s.id} tirages`);
    const f = s.familleOk(x);
    if (f) signaler(s.id, `famille ⁄ variante retirée tirée : ${f} (${quoi})`);
    const cle = `${estMarqueB(x) ? "B:" : ""}${x.famille ?? x.variante ?? x.scenario ?? "?"}`;
    familles[cle] = (familles[cle] ?? 0) + 1;
    try {
      parcourir(s.id, a.construireEnonce(x));
      parcourir(s.id, a.construireCorrection(x));
      parcourir(s.id, a.reponseBreve?.(x));
      parcourir(s.id, a.correctionDetaillee?.(x));
      parcourir(s.id, a.bareme?.(x));
      parcourir(s.id, a.enoncePapier?.(x));
      parcourir(s.id, a.profilInstance?.(x));
      const nd = niveauEtDuree(a, x);
      if (nd) niveaux[`${nd.niveau}`] = (niveaux[`${nd.niveau}`] ?? 0) + 1;
      else signaler(s.id, "niveau absent");
    } catch (err) {
      signaler(s.id, `exception ${(err as Error).message.slice(0, 120)} sur ${JSON.stringify(x).slice(0, 120)}`);
    }
    if (s.controle) {
      try {
        s.controle(x);
      } catch (err) {
        signaler(s.id, `contrôle : exception ${(err as Error).message.slice(0, 120)}`);
      }
    }
  };
  for (let i = 0; i < N; i++) {
    const graine = 1000 + i * 7919;
    const x = avecGraine(graine, () => a.genererInstance());
    const y = genererAvecCode({ graine, varianteIndex: null }, cat, a.genererInstance, a.genererInstanceAvecVariante);
    if (JSON.stringify(x) !== JSON.stringify(y)) signaler(s.id, "?code= libre non reproductible");
    else inc("?code= reproductibles");
    traiter(x, "libre");
  }
  cat.forEach((v, idx) => {
    for (let i = 0; i < Math.ceil(N / 2); i++) {
      const graine = 77 + i * 104729;
      const x = genererAvecCode({ graine, varianteIndex: idx }, cat, a.genererInstance, a.genererInstanceAvecVariante);
      const y = avecGraine(graine, () => a.genererInstanceAvecVariante!(v.id));
      if (JSON.stringify(x) !== JSON.stringify(y)) signaler(s.id, `?code= variante ${v.id} non reproductible`);
      else inc("?code= reproductibles");
      traiter(x, v.id);
    }
  });
  cotes[s.id] = familles;
  console.log(`${s.id} : catalogue ${cat.map((c) => c.id).join(", ")}`);
  console.log(`   familles tirées ${JSON.stringify(familles)}`);
  console.log(`   niveaux ${JSON.stringify(niveaux)}`);
}

// ---------------- 64gen15 : banque ----------------
let vraies = 0;
let total = 0;
const vus = new Set<string>();
for (const t of THEMES_QUIZ_64) {
  const b = BANQUE_QUIZ_EXP_LOG_64[t.id];
  if (nombreQuestions(t.id) !== b.length) signaler("64gen15", `nombreQuestions ${t.id}`);
  const v = b.filter((q) => q.reponse).length;
  if (v / b.length < 0.4 || v / b.length > 0.6) signaler("64gen15", `thème ${t.id} déséquilibré ${v}/${b.length}`);
  vraies += v;
  total += b.length;
  for (const q of b) {
    parcourir("64gen15", q);
    const k = JSON.stringify(q.enonce);
    if (vus.has(k)) signaler("64gen15", `doublon ${k.slice(0, 80)}`);
    vus.add(k);
  }
  for (let s = 0; s < 5; s++) {
    const g = creerGenerateurSansRepetition(t.id);
    const vu = new Set<string>();
    for (let i = 0; i < b.length; i++) vu.add(JSON.stringify(g().question.enonce));
    if (vu.size !== b.length) signaler("64gen15", `session ${t.id} : répétition`);
    else inc("64gen15 sessions sans répétition");
  }
}
console.log(`64gen15 : ${THEMES_QUIZ_64.length} thèmes, ${total} affirmations, ${vraies} vraies (${((100 * vraies) / total).toFixed(1)} %)`);
console.log(JSON.stringify(compte, null, 1));
console.log(anomalies.length ? anomalies.join("\n") : "0 anomalie");
