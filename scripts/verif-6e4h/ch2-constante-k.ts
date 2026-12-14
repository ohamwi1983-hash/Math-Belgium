/* Constante d'intégration « k » (6e (4h), « Intégrales et primitives », 64gen16–64gen27, 14/12/2026).
 * Décision du professeur : comme dans le manuel 4h et le cours 4h, la constante d'intégration s'écrit k, jamais C.
 * Lancé par `ch2-constante-k.mjs` (esbuild, alias @src). Pour chaque générateur, N tirages libres (+ N ⁄ 5 par variante) :
 *  1. TOUT ce que l'élève ou le professeur voit est collecté : sorties de l'adaptateur papier (énoncé, énoncé papier,
 *     corrigé, barème, réponse brève, profil, version papier), fonctions d'écran du générateur (consignes, champs et
 *     exemples « ex : … », aides, réponses attendues, données, libellés), corrigé détaillé, lignes de copie et valeurs du
 *     détective, banque complète du quiz ; échec si une constante d'intégration « C » y apparaît (« + C », « C = »,
 *     « constante C », « en C », « isoler C »…). Les autres sens de C (coût C(q), point C…) ne sont pas visés (C suivi
 *     de « ( » ou « ′ »). Échec aussi si « k » sert à la fois de constante d'intégration et à autre chose dans une
 *     même sortie (« ∫k dx = kx », coefficient k).
 *  2. SAISIE : là où une primitive est demandée (64gen16, écrans empruntés de 64gen17 ⁄ 64gen19, lignes « une
 *     primitive » du détective 64gen21), la primitive de référence écrite « F(x) + k », « F(x)+C », « F(x)+k » et
 *     « F(x) » est acceptée ; 64gen17 : « k » laissé dans F(x) est refusé avec le message « remplace la lettre k ».
 * Usage : node scripts/verif-6e4h/ch2-constante-k.mjs [N] [--contextes] */
import { avecGraine } from "@src/entrainement/export/codeExercice";
import { versionPapier } from "@src/entrainement/export/consignePapier";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";

import { adaptateurEvaluationCalculPrimitives as a16 } from "@src/entrainement/6e-4h/generateurs64/calculPrimitives/exportEvaluation";
import { adaptateurEvaluationQuellePrimitive as a17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/exportEvaluation";
import { adaptateurEvaluationFonctionAire as a18 } from "@src/entrainement/6e-4h/generateurs64/fonctionAire/exportEvaluation";
import { adaptateurEvaluationIntegralesDefinies as a19 } from "@src/entrainement/6e-4h/generateurs64/integralesDefinies/exportEvaluation";
import { adaptateurEvaluationIntegraleGraphique as a20 } from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/exportEvaluation";
import { adaptateurEvaluationDetectiveIntegrales as a21 } from "@src/entrainement/6e-4h/generateurs64/detectiveIntegrales/exportEvaluation";
import { adaptateurEvaluationCalculAires64 as a22 } from "@src/entrainement/6e-4h/generateurs64/calculAires/generateurs6e/calculAires/exportEvaluation";
import { adaptateurEvaluationVolumesRevolution64 as a24 } from "@src/entrainement/6e-4h/generateurs64/volumesRevolution/generateurs6e/volumesRevolution/exportEvaluation";
import { adaptateurEvaluationContenanceObjets64 as a25 } from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/generateurs6e/contenanceObjets/exportEvaluation";
import { adaptateurEvaluationIntegralesProblemes64 as a26 } from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/generateurs6e/integralesProblemes/exportEvaluation";

// Modules d'écran — les MÊMES que ceux qu'importent les App64genN.tsx.
import * as ui16 from "@src/entrainement/6e-4h/generateurs64/calculPrimitives/ui/formatCalculPrimitives64";
import * as co16 from "@src/entrainement/6e-4h/generateurs64/calculPrimitives/corrigeDetaille";
import { phasesPourExercice as phases16 } from "@src/entrainement/6e-6h/moteur6e/typesCalculPrimitives";
import * as ui17 from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/ui/formatQuellePrimitive";
import * as co17 from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/corrigeDetaille";
import { phasesPourExercice as phases17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/moteur/typesQuellePrimitive";
import * as ui18 from "@src/entrainement/6e-4h/generateurs64/fonctionAire/ui/formatFonctionAire";
import * as co18 from "@src/entrainement/6e-4h/generateurs64/fonctionAire/corrigeDetaille";
import { phasesPourExercice as phases18 } from "@src/entrainement/6e-4h/generateurs64/fonctionAire/moteur/typesFonctionAire";
import * as ui19 from "@src/entrainement/6e-4h/generateurs64/integralesDefinies/ui/formatIntegralesDefinies";
import * as co19 from "@src/entrainement/6e-4h/generateurs64/integralesDefinies/corrigeDetaille";
import { phasesPourExercice as phases19 } from "@src/entrainement/6e-6h/moteur6e/typesIntegralesDefinies";
import * as ui20 from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/ui/formatIntegraleGraphique";
import * as co20 from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/corrigeDetaille";
import { PHASES_INTEGRALE_GRAPHIQUE } from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/moteur/typesIntegraleGraphique";
import * as ui21 from "@src/entrainement/6e-4h/generateurs64/detectiveIntegrales/ui/formatDetectiveIntegrales";
import * as co21 from "@src/entrainement/6e-4h/generateurs64/detectiveIntegrales/corrigeDetaille";
import * as mo21 from "@src/entrainement/6e-4h/generateurs64/detectiveIntegrales/moteur/modeleDetectiveIntegrales64";
import * as ui22 from "@src/entrainement/6e-6h/ui6e/formatCalculAires";
import * as co22 from "@src/entrainement/6e-4h/generateurs64/calculAires/generateurs6e/calculAires/corrigeDetaille";
import { phasesPourExercice as phases22 } from "@src/entrainement/6e-6h/moteur6e/typesCalculAires";
import * as ui24 from "@src/entrainement/6e-6h/ui6e/formatVolumesRevolution";
import * as cv24 from "@src/entrainement/6e-4h/generateurs64/volumesRevolution/ui6e/consigneVolumes64";
import * as co24 from "@src/entrainement/6e-4h/generateurs64/volumesRevolution/generateurs6e/volumesRevolution/corrigeDetaille";
import { phasesPourExercice as phases24 } from "@src/entrainement/6e-6h/moteur6e/typesVolumesRevolution";
import * as ui25 from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/ui6e/formatContenanceObjets";
import * as co25 from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/generateurs6e/contenanceObjets/corrigeDetaille";
import { PHASES_CONTENANCE } from "@src/entrainement/6e-4h/generateurs64/contenanceObjets/moteur6e/typesContenanceObjets";
import * as ui26 from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/ui6e/formatIntegralesProblemes";
import * as co26 from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/generateurs6e/integralesProblemes/corrigeDetaille";
import { phasesPourExercice as phases26 } from "@src/entrainement/6e-4h/generateurs64/integralesProblemes/moteur6e/typesIntegralesProblemes";
import { BANQUE_QUIZ_INTEGRALES_64 } from "@src/entrainement/6e-4h/generateurs64/quizIntegrales/generateurs6e/quizIntegralesPrimitives/banqueChapitre";
import * as qz27 from "@src/entrainement/6e-4h/generateurs64/quizIntegrales/generateurs6e/quizIntegralesPrimitives";

// Vérifications de saisie — les MÊMES que celles des écrans 6e (4h).
import { diagnostiquerEcran as diag16, messageSpecifiqueEcran as msg16 } from "@src/entrainement/6e-6h/moteur6e/verificationCalculPrimitives";
import { diagnostiquerEcranQuellePrimitive as diag17, messageSpecifiqueQuellePrimitive as msg17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/moteur/verificationQuellePrimitive";
import { diagnostiquerEcran as diag19 } from "@src/entrainement/6e-6h/moteur6e/verificationIntegralesDefinies";
import { diagnostiquerCorrection as diag21 } from "@src/entrainement/6e-4h/generateurs64/detectiveIntegrales/moteur/verificationDetectiveIntegrales64";
import { evaluerExpressionExponentielle } from "@src/entrainement/6e-6h/moteur6e/expressionExponentielle";

type A = AdaptateurFeuilleExercices<any>;
const N = Number(process.argv[2] ?? 500);
const CONTEXTES = process.argv.includes("--contextes");
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, m: string) {
  inc("anomalies");
  if (anomalies.length < 120 && !anomalies.includes(`${id} : ${m}`)) anomalies.push(`${id} : ${m}`);
}

// ---------------------------------------------------------------------------------------------------------------
// 1. Collecte des textes
// ---------------------------------------------------------------------------------------------------------------
/** Clés d'identifiants internes (jamais affichés tels quels). */
const CLES_INTERNES = new Set(["famille", "sousType", "scenario", "variante", "id", "type", "genre", "phase", "objet", "transfert", "typeU", "typeG", "trig", "cyclo", "disque", "theme", "variable", "svg", "figureHtml", "enteteHtml"]);
function textes(x: unknown, acc: string[] = [], vus = new Set<unknown>()): string[] {
  if (x === null || x === undefined) return acc;
  if (typeof x === "string") {
    acc.push(x);
    return acc;
  }
  if (typeof x !== "object" || vus.has(x)) return acc;
  vus.add(x);
  if (Array.isArray(x)) {
    for (const y of x) textes(y, acc, vus);
    return acc;
  }
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) if (!CLES_INTERNES.has(k)) textes(v, acc, vus);
  return acc;
}
/** Appelle chaque fonction d'écran exportée d'un module avec (x), (x, phase), (x, n) — (phase) pour les libellés : tout ce qui
 * répond sans erreur est collecté (fonctions pures de mise en forme). Les constantes exportées sont collectées aussi. */
const ECRAN = /^(consigne|aide|champs|blocDonnees|etatActuel|formatReponse|libelle|reponseAttendue|lignes|enonce|valeur|messages|constat|piege|nomErreur|description|correction|titre|rappel|etapes|explication|indication)/i;
function sortiesModule(ns: Record<string, unknown>, x: unknown, phases: readonly unknown[], acc: unknown[]) {
  for (const [nom, v] of Object.entries(ns)) {
    if (typeof v !== "function") {
      acc.push(v);
      continue;
    }
    // Seules les fonctions d'ÉCRAN (consignes, aides, champs, données, réponses attendues, corrigés, détective) : les
    // utilitaires (fractions, monômes…) ne prennent pas une instance. Les fonctions d'UNE famille (« aideNiveau2A »,
    // « champsC »…) sont appelées par leur répartiteur, jamais directement (une autre famille peut les faire boucler).
    if (!ECRAN.test(nom) || /[a-z0-9][A-G]\d?$/.test(nom)) continue;
    const essais: unknown[][] = [[x], ...phases.map((p) => [x, p]), ...(/^(libelle|consigneEcran)/i.test(nom) ? phases.map((p) => [p]) : []), [x, 0], [x, 1], [x, 2], [x, 3]];
    for (const args of essais) {
      try {
        acc.push((v as (...a: unknown[]) => unknown)(...args));
      } catch {
        /* signature différente : ignorée */
      }
    }
  }
}
function sortiesAdaptateur(a: A, x: any, acc: unknown[]) {
  acc.push(a.titreDocument, a.construireEnonce(x), a.enoncePapier?.(x), a.correctionDetaillee?.(x), a.bareme?.(x), a.reponseBreve?.(x), a.profilInstance?.(x), a.catalogueVariantes);
  try {
    acc.push(versionPapier(a, x));
  } catch {
    /* pas de version papier */
  }
  for (const [k, v] of Object.entries(a)) if (typeof v === "string" || (Array.isArray(v) && k !== "catalogueVariantes")) acc.push(v);
}

/** Constante d'intégration écrite C : « + C », « C = », « = C », « constante C », « isole C », « C_1 »… — jamais C( (coût
 * C(q)), C′ ⁄ C' (coût marginal), coût moyen C_{moy}, °C, « C'est », un mot en capitales (« CÔNE »), [AC]. */
const MOTIF_C = /(?<![\p{L}\\°\[{^])C(?![\p{L}\d(′'\]]|\\prime|\^\{?\\prime|_\{\\text)/gu;
/** Constante en K majuscule (« + K », « K = ») : aussi refusée (le cours 4h écrit k). */
const MOTIF_K = /\+\s*K(?![\p{L}\d(])|(?<![\p{L}\\])K\s*=/u;
/** Autres C admis, reconnus à leur contexte : lettre de famille (« C — Substitution… », « Simple — C — … ») et
 * identifiants internes de variantes, de scénarios ou de cas particuliers (« C1 », « constante|cinematique|L1|C2 »,
 * « C-egal-b »). */
const C_ADMIS: RegExp[] = [/^C —|— C —/, /^C\d$/, /^[a-zA-Z]+\|/, /^C-egal-b$/];
function contexteC(s: string): string[] {
  if (C_ADMIS.some((r) => r.test(s))) return [];
  const res: string[] = [];
  for (const m of s.matchAll(MOTIF_C)) {
    const i = m.index!;
    res.push(s.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, " "));
  }
  if (MOTIF_K.test(s)) res.push(`K : ${s.slice(0, 80)}`);
  return res;
}
/** k constante d'intégration (« + k », « k = … » après une condition, « k_1 ») et k d'un AUTRE sens dans la même sortie
 * (un exercice) : fonction constante « ∫k dx = kx », « k → kx », « k·f », coefficient « (1 + k)I », « cos(kx) »,
 * « k√x », raideur. Les nombres tirés (« 3x ») ne sont jamais des lettres : seul le symbole k est cherché. */
const K_INTEGRATION = /\+\s*k(?![\p{L}\d(])|(?<![\p{L}\\])k_\d/u;
const K_AUTRE = [
  /\\int\s*k\s*\\,?\s*d|∫\s*k\s*d|\bk\s*\\to|=\s*kx\b/,
  /(?<![\p{L}\\])k\s*\\cdot|\\cdot\s*k(?![\p{L}])|k·|\(1\+k\)|-k\\,I/u,
  /\\(?:cos|sin)\(kx\)|\{1\}\{k\}|(?<![\p{L}\\])k\\sqrt|(?<![\p{L}\\])kx\^?|(?<![\p{L}\\])k\\,x/u,
  /coefficient k|réel k|raideur k|constante de raideur/,
];

const contextes: Record<string, Map<string, number>> = {};
function analyser(id: string, s: string) {
  for (const c of contexteC(s)) {
    signaler(id, `C : « …${c}… »`);
    const m = (contextes[id] ??= new Map());
    m.set(c, (m.get(c) ?? 0) + 1);
  }
}
function analyserTout(id: string, sorties: unknown) {
  const tous = textes(sorties);
  for (const s of tous) analyser(id, s);
  inc("textes analysés", tous.length);
  // Deux sens de k dans une même sortie (un exercice) ?
  const joint = tous.join(" ¦ ");
  if (K_INTEGRATION.test(joint)) for (const r of K_AUTRE) if (r.test(joint)) signaler(id, `k de deux sens (« ${r.source} » avec « + k ») : …${joint.slice(Math.max(0, joint.search(r) - 50), joint.search(r) + 60)}…`);
}

interface Cas {
  id: string;
  adaptateur?: A;
  modules: Record<string, unknown>[];
  phases: (x: any) => readonly unknown[];
  saisie?: (x: any, id: string) => void;
}

// ---------------------------------------------------------------------------------------------------------------
// 2. Saisie : primitives écrites avec « + k », « +C », « +k », sans constante
// ---------------------------------------------------------------------------------------------------------------
const n = (v: number) => `(${v})`;
/** Primitive de référence tapée (syntaxe élève) pour les familles où elle s'écrit simplement — d'après les paramètres. */
function primitiveTapee(e: any): string | null {
  if (e.famille === "A" && e.sousType === "direct")
    return e.termes
      .map((t: any) =>
        t.type === "invX" ? `${n(t.coef)}*ln(abs(x))` : t.type === "puissance" ? `${n(t.coef)}/${t.n + 1}*x^${t.n + 1}` : t.type === "expX" ? `${n(t.coef)}*exp(x)` : t.type === "cosX" ? `${n(t.coef)}*sin(x)` : t.type === "baseX" ? `${n(t.coef)}*${t.base}^x/ln(${t.base})` : t.type === "constante" ? `${n(t.coef)}*x` : "HORS",
      )
      .join("+");
  if (e.famille === "A" && e.sousType === "diviserFraction") {
    const p = e.p - e.r + 1;
    const q = e.q - e.r + 1;
    return `${n(e.a)}/${p}*x^${p}+${n(e.b)}/${q}*x^${q}`;
  }
  if (e.famille === "B") {
    const l = `${n(e.k)}/${n(e.mCoef)}`;
    const u = e.typeU === "affine" ? `(${e.mAffine}*x+${n(e.nAffine)})` : `(x^${e.pPuissance}+${n(e.cPuissance)})`;
    if (e.typeG === "puissance") return `${l}*${u}^${e.nG + 1}/${e.nG + 1}`;
    if (e.typeG === "invU") return `${l}*ln(abs${u})`;
    if (e.typeG === "expU") return `${l}*exp${u}`;
    if (e.typeG === "cosU") return `${l}*sin${u}`;
    if (e.typeG === "sinU") return `-${l}*cos${u}`;
  }
  return null;
}
/** LaTeX simple d'une réponse du détective → syntaxe élève (\dfrac, \ln|x|, \sin, \left( …). */
function latexVersSaisie(l: string): string {
  let s = l.replace(/\\left|\\right/g, "").replace(/\\,/g, "").replace(/\\cdot/g, "*");
  s = s.replace(/\^\{([^{}]*)\}/g, "^($1)");
  for (let i = 0; i < 5; i++) s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  s = s.replace(/\\ln\|([^|]*)\|/g, "ln(abs($1))").replace(/\|([^|]*)\|/g, "abs($1)").replace(/\\(ln|sin|cos|sqrt|pi)/g, "$1");
  return s.replace(/[{}]/g, "");
}
const ECRITURES = (P: string) => [P, `${P} + k`, `${P}+k`, `${P}+C`, `${P} + C`, `${P} +K`];
/** Dernier écran (primitive finale) d'un exercice de primitive de 64gen16. */
function saisie16(e: any, id: string) {
  const ph = phases16(e);
  const fin = ph[ph.length - 1];
  // Primitive tapée d'après les paramètres (familles A, B) ; sinon son LaTeX réécrit en syntaxe élève, gardé seulement
  // s'il est jugé juste tel quel (le convertisseur de ce test ne sait pas tout lire).
  let P = primitiveTapee(e);
  if (!P || P.includes("HORS")) {
    P = latexVersSaisie(ui16.primitiveLatex(e));
    if (diag16(e, fin, [P]) !== "correct") return void inc("64gen16 primitives non converties");
  }
  for (const r of ECRITURES(P)) {
    const s = diag16(e, fin, [r]);
    if (s !== "correct") signaler(id, `primitive « ${r} » jugée ${s} (${e.famille}${e.sousType ?? ""})`);
    else inc(`${id} primitives « + k ⁄ + C ⁄ sans » acceptées`);
  }
  if (diag16(e, fin, [`${P}+x`]) === "correct") signaler(id, "primitive + x jugée juste");
  // Une écriture avec k ne doit jamais déclencher un message d'erreur.
  const m = msg16(e, fin, [`${P} + k`]);
  if (m) signaler(id, `message pour « + k » : ${m}`);
}

const CAS: Cas[] = [
  { id: "64gen16", adaptateur: a16, modules: [ui16, co16], phases: (x) => phases16(x), saisie: saisie16 },
  {
    id: "64gen17",
    adaptateur: a17,
    modules: [ui17, co17],
    phases: (x) => phases17(x),
    saisie: (x, id) => {
      const e = x.exerciceBase;
      const P = primitiveTapee(e);
      if (!P) return;
      // Écran emprunté « primitive générale » (avant la condition initiale) : + k accepté.
      const ph = phases17(x).filter((p: string) => p !== "final");
      const fin = ph[ph.length - 1];
      for (const r of ECRITURES(P)) {
        const s = diag17(x, fin, [r]);
        if (s !== "correct") signaler(id, `primitive générale « ${r} » jugée ${s}`);
        else inc(`${id} primitives « + k ⁄ + C ⁄ sans » acceptées`);
      }
      // Écran final : la lettre k (ou C) laissée dans F(x) est refusée, avec le message en k.
      const k = x.b - evaluerExpressionExponentielle(P, { x: x.a });
      for (const lettre of ["k", "C"]) {
        const s = diag17(x, "final", [k.toFixed(8), `${P}+${lettre}`]);
        if (s === "correct") signaler(id, `F(x) + ${lettre} accepté à l'écran final`);
        const m = msg17(x, "final", [k.toFixed(8), `${P}+${lettre}`]);
        if (!m || !/lettre k\b/.test(m) || /\bC\b/.test(m)) signaler(id, `message pour « ${lettre} » laissé : ${m}`);
      }
      if (diag17(x, "final", [k.toFixed(8), `${P}+(${k.toFixed(10)})`]) !== "correct") signaler(id, "réponse finale juste refusée");
      inc("saisies écran final");
    },
  },
  { id: "64gen18", adaptateur: a18, modules: [ui18, co18], phases: (x) => phases18(x) },
  {
    id: "64gen19",
    adaptateur: a19,
    modules: [ui19, co19],
    phases: (x) => phases19(x),
    saisie: (x, id) => {
      const P = primitiveTapee(x.primitive);
      if (!P) return;
      // Écran « primitive » (emprunté à 64gen16) : dernier écran avant finalIntegrale.
      const ph = phases19(x);
      const i = ph.indexOf(x.scenario === "moyenne" ? "valeurMoyenne" : "finalIntegrale");
      const ecranPrimitive = ph.slice(0, i).filter((p: string) => !/finalIntegrale|valeurMoyenne/.test(p)).pop();
      if (!ecranPrimitive) return;
      for (const r of ECRITURES(P)) {
        const s = diag19(x, ecranPrimitive, [r]);
        if (s !== "correct") signaler(id, `primitive « ${r} » jugée ${s} (${ecranPrimitive})`);
        else inc(`${id} primitives « + k ⁄ + C ⁄ sans » acceptées`);
      }
    },
  },
  { id: "64gen20", adaptateur: a20, modules: [ui20, co20], phases: () => PHASES_INTEGRALE_GRAPHIQUE },
  {
    id: "64gen21",
    adaptateur: a21,
    modules: [ui21, co21, mo21],
    phases: () => [0, 1, 2],
    saisie: (x, id) => {
      const vals = mo21.valeursAttendues(x);
      vals.forEach((v: any, i: number) => {
        if (v.genre !== "fonction" || !v.aConstantePres) return;
        const juste = (t: string) => {
          const ts = vals.map(() => "1");
          ts[i] = t;
          return diag21(x, ts)[i];
        };
        // Référence : le LaTeX de la bonne réponse, réécrit en syntaxe élève ; on vérifie d'abord qu'il est jugé juste
        // tel quel (sinon le convertisseur de ce test est en cause, pas la vérification).
        const P = latexVersSaisie(v.latex);
        if (juste(P) !== "correct") return void (process.env.K_DEBUG && console.error("non converti", v.latex, P), inc("64gen21 lignes « une primitive » non converties"));
        for (const r of ECRITURES(P)) {
          const s = juste(r);
          if (s !== "correct") signaler(id, `ligne « une primitive » : « ${r} » jugée ${s}`);
          else inc(`${id} primitives « + k ⁄ + C ⁄ sans » acceptées`);
        }
      });
    },
  },
  { id: "64gen22", adaptateur: a22, modules: [ui22, co22], phases: (x) => phases22(x) },
  { id: "64gen24", adaptateur: a24, modules: [ui24, cv24, co24], phases: (x) => phases24(x) },
  { id: "64gen25", adaptateur: a25, modules: [ui25, co25], phases: () => PHASES_CONTENANCE },
  { id: "64gen26", adaptateur: a26, modules: [ui26, co26], phases: (x) => phases26(x) },
];

for (const c of CAS) {
  const a = c.adaptateur!;
  const tirages: [string, () => any][] = [];
  for (let g = 1; g <= N; g++) tirages.push([`libre ${g}`, () => avecGraine(7000 + g, () => a.genererInstance())]);
  for (const v of a.catalogueVariantes ?? []) for (let g = 1; g <= Math.ceil(N / 5); g++) tirages.push([`${v.id} ${g}`, () => avecGraine(g, () => a.genererInstanceAvecVariante!(v.id))]);
  for (const [nom, tirer] of tirages) {
    let x: any;
    try {
      x = tirer();
    } catch (e) {
      signaler(c.id, `${nom} : tirage impossible (${(e as Error).message})`);
      continue;
    }
    const acc: unknown[] = [];
    try {
      sortiesAdaptateur(a, x, acc);
    } catch (e) {
      signaler(c.id, `${nom} : adaptateur en erreur (${(e as Error).message})`);
    }
    for (const m of c.modules) sortiesModule(m, x, c.phases(x), acc);
    analyserTout(c.id, acc);
    try {
      c.saisie?.(x, c.id);
    } catch (e) {
      signaler(c.id, `${nom} : saisie en erreur (${(e as Error).message})`);
    }
    inc(`${c.id} tirages`);
  }
}
// Quiz 64gen27 : banque complète + exercices tirés.
for (const [theme, qs] of Object.entries(BANQUE_QUIZ_INTEGRALES_64)) {
  for (const q of qs) analyserTout(`64gen27 ${theme}`, q);
  inc("64gen27 affirmations", qs.length);
}
{
  // Une affirmation tirée = un exercice : analysée seule (la raideur k de Hooke et le « + k » d'une autre affirmation ne
  // se rencontrent jamais dans le même exercice).
  const acc: unknown[] = [];
  sortiesModule(qz27 as Record<string, unknown>, undefined, [], acc);
  analyserTout("64gen27", acc);
  for (let g = 1; g <= N; g++) analyserTout("64gen27", avecGraine(g, () => qz27.genererExerciceQuizIntegralesPrimitives()));
  inc("64gen27 tirages", N);
}

if (CONTEXTES)
  for (const [id, m] of Object.entries(contextes)) {
    console.log(`== ${id}`);
    for (const [c, k] of [...m.entries()].sort((p, q) => q[1] - p[1])) console.log(`  ${k}× ${c}`);
  }
console.log(JSON.stringify(compte, null, 1));
console.log(anomalies.length ? anomalies.join("\n") : "0 anomalie");
process.exit(anomalies.length ? 1 : 0);
