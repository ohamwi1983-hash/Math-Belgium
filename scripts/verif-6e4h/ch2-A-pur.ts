/* Tests purs des générateurs 64gen16–64gen21 (6e (4h), « Intégrales et primitives », chantier GÉNÉRATEURS A du chapitre 2,
 * 14/12/2026). Lancé par `ch2-A-pur.mjs` (esbuild, alias @src). Pour chaque générateur :
 * 1. tirages libres (N) : seules les familles gardées sortent, toutes sortent ; même graine → même instance (`?code=` libre) ;
 *    sorties papier calculées (énoncé, papier, corrigé, barème, réponse brève, critères, profil), KaTeX strict, niveau et
 *    durée ; jamais « (cours, point n) » du chapitre 6h, jamais arctan ⁄ arcsin ⁄ « éléments simples » ⁄ « paramètre m » ;
 * 2. COPIE = ORIGINAL variante par variante : même graine → même instance que le 6gen d'origine (sauf les familles dont
 *    le tirage a été restreint : A directe, B, D3 — comparées seulement quand l'original tire une forme gardée), mêmes
 *    sorties papier à la normalisation près des renvois au cours et des textes retouchés ; `?code=` d'une variante ;
 * 3. réponses RECALCULÉES ICI (formules du cours, indépendantes du code du générateur) :
 *    - 64gen16 ⁄ 64gen17 : primitive tapée (syntaxe élève) d'après les paramètres, jugée juste par l'écran final (avec
 *      et sans « + C », avec « + k ») ; la même plus x jugée fausse ; F′ = f vérifiée par dérivée numérique ; 64gen17 : C = b − F(a) ;
 *    - 64gen19 : intégrale (et valeur moyenne) par la méthode de Simpson, tapée en décimal, jugée juste ; modifiée de 0,5
 *      jugée fausse ;
 *    - tous : « abc » = `parse_error` (sans tentative) sur chaque écran à champs ; exemple « ex : … » de chaque champ
 *      jamais juste.
 * Usage : node scripts/verif-6e4h/ch2-A-pur.mjs [N]. */
import katex from "katex";
import { avecGraine, genererAvecCode, encoderCode, decoderCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";

import { adaptateurEvaluationCalculPrimitives as a16 } from "@src/entrainement/6e-4h/generateurs64/calculPrimitives/exportEvaluation";
import { adaptateurEvaluationCalculPrimitives as o16 } from "@src/entrainement/6e-6h/generateurs6e/calculPrimitives/exportEvaluation";
import { adaptateurEvaluationQuellePrimitive as a17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/exportEvaluation";
import { adaptateurEvaluationQuellePrimitive as o17 } from "@src/entrainement/6e-6h/generateurs6e/quellePrimitive/exportEvaluation";
import { adaptateurEvaluationFonctionAire as a18 } from "@src/entrainement/6e-4h/generateurs64/fonctionAire/exportEvaluation";
import { adaptateurEvaluationFonctionAire as o18 } from "@src/entrainement/6e-6h/generateurs6e/fonctionAire/exportEvaluation";
import { adaptateurEvaluationIntegralesDefinies as a19 } from "@src/entrainement/6e-4h/generateurs64/integralesDefinies/exportEvaluation";
import { adaptateurEvaluationIntegralesDefinies as o19 } from "@src/entrainement/6e-6h/generateurs6e/integralesDefinies/exportEvaluation";
import { adaptateurEvaluationIntegraleGraphique as a20 } from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/exportEvaluation";
import { adaptateurEvaluationIntegraleGraphique as o20 } from "@src/entrainement/6e-6h/generateurs6e/integraleGraphique/exportEvaluation";
import { adaptateurEvaluationDetectiveIntegrales as a21 } from "@src/entrainement/6e-4h/generateurs64/detectiveIntegrales/exportEvaluation";
import { adaptateurEvaluationDetectiveIntegrales as o21 } from "@src/entrainement/6e-6h/generateurs6e/detectiveIntegrales/exportEvaluation";

import { diagnostiquerEcran as diag16 } from "@src/entrainement/6e-6h/moteur6e/verificationCalculPrimitives";
import { phasesPourExercice as phases16 } from "@src/entrainement/6e-6h/moteur6e/typesCalculPrimitives";
import { champsEcran as champs16 } from "@src/entrainement/6e-4h/generateurs64/calculPrimitives/ui/formatCalculPrimitives64";
import { diagnostiquerEcranQuellePrimitive as diag17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/moteur/verificationQuellePrimitive";
import { phasesPourExercice as phases17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/moteur/typesQuellePrimitive";
import { champsQuellePrimitive as champs17 } from "@src/entrainement/6e-4h/generateurs64/quellePrimitive/ui/formatQuellePrimitive";
import { diagnostiquerChamps as diag18 } from "@src/entrainement/6e-4h/generateurs64/fonctionAire/moteur/verificationFonctionAire";
import { phasesPourExercice as phases18, estPhaseChoix as choix18 } from "@src/entrainement/6e-4h/generateurs64/fonctionAire/moteur/typesFonctionAire";
import { champsEcran as champs18 } from "@src/entrainement/6e-4h/generateurs64/fonctionAire/ui/formatFonctionAire";
import { diagnostiquerEcran as diag19, formeExacteExigee as formeExacte19, refusSaisieIntegralesDefinies as refus19 } from "@src/entrainement/6e-6h/moteur6e/verificationIntegralesDefinies";
import { phasesPourExercice as phases19 } from "@src/entrainement/6e-6h/moteur6e/typesIntegralesDefinies";
import { champsEcran as champs19 } from "@src/entrainement/6e-4h/generateurs64/integralesDefinies/ui/formatIntegralesDefinies";
import { diagnostiquerChamps as diag20 } from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/moteur/verificationIntegraleGraphique";
import { PHASES_INTEGRALE_GRAPHIQUE, estPhaseChoix as choix20 } from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/moteur/typesIntegraleGraphique";
import { champsEcran as champs20 } from "@src/entrainement/6e-4h/generateurs64/integraleGraphique/ui/formatIntegraleGraphique";
import { diagnostiquerCorrection as diag21 } from "@src/entrainement/6e-6h/moteur6e/verificationDetectiveIntegrales";

type A = AdaptateurFeuilleExercices<any>;
const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, m: string) {
  inc("anomalies");
  if (anomalies.length < 80) anomalies.push(`${id} : ${m}`);
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "function" ? undefined : typeof v === "number" && !Number.isFinite(v) ? String(v) : v));

function latexDe(x: unknown, acc: string[] = []): string[] {
  if (Array.isArray(x)) x.forEach((y) => latexDe(y, acc));
  else if (x && typeof x === "object") {
    const o = x as Record<string, unknown>;
    if (o.type === "latex" && typeof o.valeur === "string") acc.push(o.valeur);
    for (const [k, v] of Object.entries(o)) {
      if ((k === "calcul" || k === "latex" || k === "expression") && typeof v === "string") acc.push(v);
      else if (typeof v === "object") latexDe(v, acc);
    }
  }
  return acc;
}
function verifierKatex(id: string, s: unknown) {
  for (const l of latexDe(s)) {
    inc("latex");
    try {
      katex.renderToString(l, { throwOnError: true, strict: "error" });
    } catch (e) {
      signaler(id, `KaTeX « ${l.slice(0, 120)} » : ${(e as Error).message.slice(0, 80)}`);
    }
  }
}
function sorties(a: A, x: any) {
  return {
    enonce: a.construireEnonce(x),
    papier: a.enoncePapier?.(x),
    corrige: a.correctionDetaillee?.(x),
    bareme: a.bareme?.(x),
    breve: a.reponseBreve?.(x),
    criteres: a.criteresDifficulte?.(x),
    profil: a.profilInstance?.(x),
  };
}
/** Constante d'intégration (14/12/2026) : C en 6e (6h), k en 6e (4h) (« + k », « k = … », « k_1 », coût « + k » au lieu
 * de « + K ») ; la fonction constante « k → kx » ⁄ « ∫ k dx = kx » s'écrit c en 4h, le coefficient de cos(kx) (détective)
 * a. Ces lettres sont ramenées à un même jeton des deux côtés avant de comparer copie et original. Le HTML KaTeX déjà
 * rendu (copie d'élève du détective, `enteteHtml`) est réduit à son texte : la largeur d'un glyphe k ≠ C y change les
 * styles (`margin-right`, hauteur de ligne). */
function memeConstante(t: string): string {
  return t
    .replace(/<[^<>]*>/g, " ")
    .replace(/\\\\int [ck]\\\\,dx=[ck]x/g, "INTCST")
    .replace(/(?<![\p{L}\\])[ck]\\\\to [ck]x/gu, "CSTTO")
    .replace(/"valeur":"[ck]"\},\{"type":"texte","valeur":" : "\},\{"type":"latex","valeur":"[ck]x"/g, "CSTPRIM")
    .replace(/\\\\(cos|sin)\([ak]x\)/g, "\\\\$1(Ax)")
    .replace(/\\\\dfrac\{1\}\{[ak]\}/g, "\\\\dfrac{1}{A}")
    .replace(/(?<![\p{L}\\])[CkK](?![\p{L}\d(′'])/gu, "κ");
}
/** Normalisation des retouches voulues (renvois au cours, textes 4h, constante k) avant de comparer à l'original. */
function normaliser(t: string): string {
  return memeConstante(t)
    .replace(/(id=\\"|#)([a-zA-Z_-]+?)\d+/g, "$1$2N")
    .replace(/\(cours[^)]*\)/g, "(cours)")
    .replace(/Pour u, priorité au logarithme, puis (à la fonction cyclométrique, )?au polynôme/g, "Pour u, priorité au logarithme, puis au polynôme")
    .replace(/comme ln( ou arctan)?\)/g, "comme ln)")
    .replace(/la formule du volume de révolution|la méthode des disques/g, "VOL")
    .replace(/Méthode des disques :|Volume d'un solide de révolution :/g, "VOL :")
    .replace(/méthode des disques :|volume de révolution :/g, "vol :")
    .replace(/chaque petit cylindre de rayon|un disque de rayon/g, "R")
    .replace(/ a une base d'aire | a pour aire /g, " AIRE ")
    .replace(/ \/\/ 6e \(4h\)[^"]*/g, "")
    .replace(/Inclure un cas particulier \([^)]*\)/g, "CAS");
}
const INTERDITS = [/\(cours, point/, /\\arctan|\\arcsin|arctan|arcsin/, /éléments simples/, /cyclométrique/, /paramètre m|réel m\b/, /Chapitre \d/];

// ---------------------------------------------------------------------------------------------------------------
// Primitives tapées (syntaxe élève), recalculées depuis les paramètres — formules du cours, pas le code du générateur.
// ---------------------------------------------------------------------------------------------------------------
const n = (v: number) => `(${v})`;
function primitiveTapee(e: any): string | null {
  switch (e.famille) {
    case "A":
      if (e.sousType === "direct")
        return e.termes
          .map((t: any) => {
            switch (t.type) {
              case "invX":
                return `${n(t.coef)}*ln(abs(x))`;
              case "puissance":
                return `${n(t.coef)}/${t.n + 1}*x^${t.n + 1}`;
              case "expX":
                return `${n(t.coef)}*exp(x)`;
              case "cosX":
                return `${n(t.coef)}*sin(x)`;
              case "baseX":
                return `${n(t.coef)}*${t.base}^x/ln(${t.base})`;
              case "constante":
                return `${n(t.coef)}*x`;
              default:
                return "ARCTAN";
            }
          })
          .join("+");
      if (e.sousType === "diviserFraction") {
        const p = e.p - e.r + 1;
        const q = e.q - e.r + 1;
        return `${n(e.a)}/${p}*x^${p}+${n(e.b)}/${q}*x^${q}`;
      }
      return `${n(e.c)}*2/${2 * e.k + 3}*x^(${2 * e.k + 3}/2)`;
    case "B": {
      const l = `${n(e.k)}/${n(e.mCoef)}`;
      const u = e.typeU === "affine" ? `(${e.mAffine}*x+${n(e.nAffine)})` : `(x^${e.pPuissance}+${n(e.cPuissance)})`;
      switch (e.typeG) {
        case "puissance":
          return `${l}*${u}^${e.nG + 1}/${e.nG + 1}`;
        case "invU":
          return `${l}*ln(abs${u})`;
        case "expU":
          return `${l}*exp${u}`;
        case "cosU":
          return `${l}*sin${u}`;
        case "sinU":
          return `-${l}*cos${u}`;
        default:
          return "ARCTAN";
      }
    }
    case "C":
      if (e.sousType === "1") return `${n(e.k)}/${e.a * e.a}*(2/5*(${e.a}x+${n(e.b)})^(5/2)-${n(e.b)}*2/3*(${e.a}x+${n(e.b)})^(3/2))`;
      if (e.sousType === "4") return `2*${n(e.k)}*sqrt(exp(x)+1)`;
      return "HORS";
    case "D":
      switch (e.sousType) {
        case "1":
          return e.trig === "cos"
            ? `(${e.a}x+${n(e.b)})*sin(${e.kTrig}x)/${e.kTrig}+${e.a}*cos(${e.kTrig}x)/${e.kTrig * e.kTrig}`
            : `-(${e.a}x+${n(e.b)})*cos(${e.kTrig}x)/${e.kTrig}+${e.a}*sin(${e.kTrig}x)/${e.kTrig * e.kTrig}`;
        case "2":
          return `exp(${e.kExp}x)*((x+${n(e.c)})^2/${e.kExp}-2(x+${n(e.c)})/${e.kExp ** 2}+2/${e.kExp ** 3})`;
        case "3":
          return e.cyclo === "ln" ? `${e.k}*(x*ln(x)-x)` : "ARCTAN";
        case "4":
          return e.trig === "sin" ? `exp(${e.kExp}x)*(${e.kExp}sin(x)-cos(x))/${e.kExp ** 2 + 1}` : `exp(${e.kExp}x)*(${e.kExp}cos(x)+sin(x))/${e.kExp ** 2 + 1}`;
        case "5":
          return `${e.k}*(${e.base}*e)^x/(1+ln(${e.base}))`;
      }
      return "HORS";
    case "F":
      return e.sousType === "tan" ? `-${n(e.k)}*ln(abs(cos(x)))` : "HORS";
  }
  return "HORS";
}
/** F′ = f : dérivée numérique de la primitive de référence aux points où tout est fini. */
function verifierDerivee(id: string, e: any) {
  let vus = 0;
  for (let i = -30; i <= 30; i++) {
    const x = i / 7 + 0.013;
    const h = 1e-5;
    const f = e.integrandeReference(x);
    const d = (e.primitiveReference(x + h) - e.primitiveReference(x - h)) / (2 * h);
    if (![f, d].every((v) => Number.isFinite(v) && Math.abs(v) < 1e4)) continue;
    vus++;
    if (Math.abs(f - d) > 1e-4 * Math.max(1, Math.abs(f))) {
      signaler(id, `F′ ≠ f en x = ${x.toFixed(3)} (${f} ≠ ${d})`);
      return;
    }
  }
  if (vus < 3) signaler(id, "F′ = f : trop peu de points");
}
function simpson(f: (x: number) => number, a: number, b: number, m = 2000): number {
  const h = (b - a) / m;
  let s = f(a) + f(b);
  for (let i = 1; i < m; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
/** Contrôle « abc » illisible et exemples jamais justes sur un écran à champs. */
function controleChamps(id: string, champs: { placeholder: string }[], diag: (v: string[]) => string[] | string) {
  if (champs.length === 0) return;
  const vide = champs.map(() => "1");
  for (let i = 0; i < champs.length; i++) {
    const v = [...vide];
    v[i] = "abc";
    const r = diag(v);
    const s = Array.isArray(r) ? r[i] : r;
    if (s !== "parse_error") signaler(id, `« abc » dans le champ ${i} jugé ${s}`);
    const ex = (champs[i].placeholder ?? "").replace(/^ex ?[.:] ?/, "");
    if (/^ex\./.test(champs[i].placeholder ?? "")) signaler(id, `placeholder « ${champs[i].placeholder} » (forme « ex. »)`);
    if (!ex || ex === champs[i].placeholder) continue;
    const w = [...vide];
    w[i] = ex;
    const t = diag(w);
    if ((Array.isArray(t) ? t[i] : t) === "correct" && (Array.isArray(t) || champs.length === 1)) signaler(id, `exemple « ${ex} » jugé juste`);
    inc("exemples");
  }
}

interface Cas {
  id: string;
  copie: A;
  original: A;
  famille: (x: any) => string;
  gardees: string[];
  /** Restriction de tirage dans la famille : l'instance d'origine n'est comparable que si elle reste dans le 4h. */
  comparable?: (x: any) => boolean;
  ecrans: (x: any, id: string) => void;
}
const fam16 = (e: any) => (e.famille === "A" ? `A_${e.sousType}` : e.famille === "B" ? "B" : `${e.famille}${e.sousType}`);
const sansCyclo = (e: any) => !/arctan|arcsin|invUsq|invSqrtU/.test(json(e));
const CAS: Cas[] = [
  {
    id: "64gen16",
    copie: a16,
    original: o16,
    famille: fam16,
    gardees: ["A_direct", "A_diviserFraction", "A_diviserProduit", "B", "C1", "C4", "D1", "D2", "D3", "D4", "D5", "Ftan"],
    comparable: sansCyclo,
    ecrans: (e, id) => {
      verifierDerivee(id, e);
      const ph = phases16(e);
      const fin = ph[ph.length - 1];
      const tape = primitiveTapee(e);
      if (!tape || /ARCTAN|HORS/.test(tape)) return signaler(id, `famille sans formule : ${fam16(e)}`);
      for (const r of [tape, `${tape}+C`, `${tape} + k`]) if (diag16(e, fin, [r]) !== "correct") signaler(id, `${fam16(e)} : primitive recalculée « ${r} » jugée ${diag16(e, fin, [r])}`);
      if (diag16(e, fin, [`${tape}+x`]) === "correct") signaler(id, `${fam16(e)} : primitive + x jugée juste`);
      inc("réponses recalculées");
      for (const p of ph) controleChamps(`${id} ${fam16(e)} ${p}`, champs16(e, p), (v) => diag16(e, p, v));
    },
  },
  {
    id: "64gen17",
    copie: a17,
    original: o17,
    famille: (x) => fam16(x.exerciceBase),
    gardees: ["A_direct", "A_diviserFraction", "A_diviserProduit", "B"],
    comparable: sansCyclo,
    ecrans: (x, id) => {
      const e = x.exerciceBase;
      verifierDerivee(id, e);
      const tape = primitiveTapee(e)!;
      // C = b − F(a), F lue sur la primitive TAPÉE (sans constante) : valeur indépendante du générateur.
      const Fa = evaluerTape(tape, x.a);
      const C = x.b - Fa;
      const ok = diag17(x, "final", [C.toFixed(8), `${tape}+(${C.toFixed(10)})`]);
      if (ok !== "correct") signaler(id, `${fam16(e)} : C et F recalculés jugés ${ok} (C = ${C})`);
      if (diag17(x, "final", [(C + 1).toFixed(8), `${tape}+(${(C + 1).toFixed(10)})`]) === "correct") signaler(id, "C + 1 jugé juste");
      if (diag17(x, "final", ["abc", tape]) !== "parse_error") signaler(id, "« abc » pour C non illisible");
      inc("réponses recalculées");
      for (const p of phases17(x)) controleChamps(`${id} ${p}`, champs17(x, p), (v) => diag17(x, p, v));
    },
  },
  {
    id: "64gen18",
    copie: a18,
    original: o18,
    famille: (x) => x.variante,
    gardees: ["valeurs", "variations", "extremums", "pente", "graphique"],
    ecrans: (x, id) => {
      for (const p of phases18(x)) if (!choix18(p)) controleChamps(`${id} ${p}`, champs18(x, p), (v) => diag18(x, p, v));
    },
  },
  {
    id: "64gen19",
    copie: a19,
    original: o19,
    famille: (x) => `${x.scenario}_${fam16(x.primitive)}`,
    gardees: [
      ...["A_direct", "A_diviserFraction", "A_diviserProduit", "B", "C1", "C4"].map((f) => `simple_${f}`),
      ...["A_direct", "A_diviserFraction", "A_diviserProduit", "B"].map((f) => `moyenne_${f}`),
    ],
    comparable: (x) => x.scenario !== "parametre" && sansCyclo(x),
    ecrans: (x, id) => {
      verifierDerivee(id, x.primitive);
      // Intégrale recalculée deux fois : Simpson (numérique) et la primitive TAPÉE évaluée aux bornes ; elles doivent coïncider.
      const tape = primitiveTapee(x.primitive)!;
      const en = (b: number) => tape.replace(/(?<![a-z])x(?![a-z])/g, `(${b})`);
      const diffTapee = `(${en(x.b)})-(${en(x.a)})`;
      const I = simpson(x.primitive.integrandeReference, x.a, x.b);
      if (Math.abs(evaluerTape(diffTapee, 0) - I) > 1e-4 * Math.max(1, Math.abs(I))) signaler(id, `Simpson ${I} ≠ F(b) − F(a) tapé ${evaluerTape(diffTapee, 0)}`);
      const ph = phases19(x);
      const fin = x.scenario === "moyenne" ? "valeurMoyenne" : "finalIntegrale";
      if (!ph.includes(fin)) return signaler(id, `écran ${fin} absent`);
      const exacte = formeExacte19(x);
      // Forme exacte exigée : on tape F(b) − F(a) (avec ln, e, √…) ; sinon la valeur décimale de Simpson.
      const tapeI = exacte ? diffTapee : I.toFixed(9);
      const tapeV = x.scenario === "moyenne" ? (exacte ? `(${diffTapee})/(${x.b - x.a})` : (I / (x.b - x.a)).toFixed(9)) : tapeI;
      const v = x.scenario === "moyenne" ? I / (x.b - x.a) : I;
      if (ph.includes("finalIntegrale") && diag19(x, "finalIntegrale", [tapeI]) !== "correct") signaler(id, `∫ recalculée « ${tapeI} » jugée ${diag19(x, "finalIntegrale", [tapeI])}`);
      const s = diag19(x, fin, [tapeV]);
      if (s !== "correct") signaler(id, `${x.scenario} ${fam16(x.primitive)} : valeur recalculée « ${tapeV} » jugée ${s}`);
      if (diag19(x, fin, [(v + 0.5).toFixed(9)]) === "correct") signaler(id, "valeur + 0,5 jugée juste");
      if (exacte && refus19(x, fin, [v.toFixed(2)]) === null) signaler(id, "arrondi non refusé alors que la forme exacte est exigée");
      inc(exacte ? "64gen19 formes exactes" : "64gen19 rationnelles");
      inc("réponses recalculées");
      for (const p of ph) controleChamps(`${id} ${p}`, champs19(x, p), (w) => diag19(x, p, w));
    },
  },
  {
    id: "64gen20",
    copie: a20,
    original: o20,
    famille: (x) => x.variante + (x.disque && x.disque !== "aucun" ? "-disque" : ""),
    gardees: ["calcul", "calcul-disque", "aireIntegrale", "aireIntegrale-disque", "proprietes", "proprietes-disque"],
    ecrans: (x, id) => {
      for (const p of PHASES_INTEGRALE_GRAPHIQUE) if (!choix20(x, p)) controleChamps(`${id} ${p}`, champs20(x, p), (v) => diag20(x, p, v));
    },
  },
  {
    id: "64gen21",
    copie: a21,
    original: o21,
    famille: (x) => x.scenario,
    gardees: ["A1", "A2", "L1", "L2", "G1", "G2", "R1", "R2", "V1", "V2", "B1", "C1", "C2"],
    ecrans: (x, id) => {
      const r = diag21(x, ["abc", "abc"]);
      if (r.some((s: string) => s !== "parse_error")) signaler(id, `« abc » jugé ${r}`);
    },
  },
];

// Évaluateur des réponses tapées (celui des écrans : seule lecture possible d'une saisie d'élève).
import { evaluerExpressionExponentielle } from "@src/entrainement/6e-6h/moteur6e/expressionExponentielle";
function evaluerTape(t: string, x: number): number {
  return evaluerExpressionExponentielle(t, { x });
}

const niveaux: Record<string, Record<string, number>> = {};
const durees: Record<string, number[]> = {};
for (const c of CAS) {
  const vus: Record<string, number> = {};
  niveaux[c.id] = {};
  durees[c.id] = [];
  for (let g = 1; g <= N; g++) {
    const x = avecGraine(1000 + g, () => c.copie.genererInstance());
    const f = c.famille(x);
    vus[f] = (vus[f] ?? 0) + 1;
    if (!c.gardees.includes(f)) signaler(c.id, `famille retirée tirée : ${f}`);
    if (!sansCyclo(x)) signaler(c.id, `arctan ⁄ arcsin dans l'instance (${f})`);
    const y = avecGraine(1000 + g, () => c.copie.genererInstance());
    if (json(x) !== json(y)) signaler(c.id, `graine ${1000 + g} : deux tirages différents`);
    let s: Record<string, unknown>;
    try {
      s = sorties(c.copie, x);
    } catch (e) {
      signaler(c.id, `exception ${(e as Error).message}`);
      continue;
    }
    verifierKatex(c.id, s);
    const texte = json(s);
    for (const r of INTERDITS) if (r.test(texte)) signaler(c.id, `${f} : « ${r.source} » dans les sorties papier`);
    const nd = niveauEtDuree(c.copie, x);
    if (!nd) signaler(c.id, "niveau absent");
    else {
      niveaux[c.id][nd.niveau] = (niveaux[c.id][nd.niveau] ?? 0) + 1;
      durees[c.id].push(nd.dureeMinutes);
    }
    try {
      c.ecrans(x, c.id);
    } catch (e) {
      signaler(c.id, `écrans : exception ${(e as Error).message}`);
    }
    inc("tirages");
  }
  for (const f of c.gardees) if (!vus[f]) signaler(c.id, `famille gardée jamais tirée en ${N} tirages : ${f}`);
  compte[`${c.id} familles`] = Object.keys(vus).length;
  // Copie = original, variante par variante.
  for (const [i, v] of (c.copie.catalogueVariantes ?? []).entries()) {
    if (!(c.original.catalogueVariantes ?? []).some((w) => w.id === v.id)) signaler(c.id, `variante ${v.id} absente de l'original`);
    let comparees = 0;
    for (let g = 1; g <= Math.ceil(N / 5); g++) {
      const x = avecGraine(g, () => c.copie.genererInstanceAvecVariante!(v.id));
      if (!c.gardees.includes(c.famille(x))) signaler(c.id, `variante ${v.id} : famille ${c.famille(x)}`);
      const code = decoderCode(encoderCode(g, i))!;
      const z = genererAvecCode(code, c.copie.catalogueVariantes, c.copie.genererInstance, c.copie.genererInstanceAvecVariante);
      if (json(z) !== json(x)) signaler(c.id, `?code= de la variante ${v.id}, graine ${g} : autre instance`);
      try {
        c.ecrans(x, c.id);
      } catch (e) {
        signaler(c.id, `écrans ${v.id} : exception ${(e as Error).message}`);
      }
      // Tirage RESTREINT dans la famille (A directe, B : liste de formes plus courte) : la suite des tirages diffère de
      // l'original, aucune comparaison instance à instance possible — ces variantes sont couvertes par les points 1 et 3.
      if (/(^|_)(A_direct|B)$/.test(v.id)) continue;
      const xo = avecGraine(g, () => c.original.genererInstanceAvecVariante!(v.id));
      if (c.comparable && !c.comparable(xo)) continue;
      inc("comparaisons");
      comparees++;
      if (json(x) !== json(xo)) {
        signaler(c.id, `variante ${v.id}, graine ${g} : instance ≠ original`);
        continue;
      }
      const sc = normaliser(json(sorties(c.copie, x)));
      const so = normaliser(json(sorties(c.original, xo)));
      if (sc !== so) {
        let k = 0;
        while (k < sc.length && sc[k] === so[k]) k++;
        signaler(c.id, `variante ${v.id}, graine ${g} : sorties ≠ original … ${sc.slice(Math.max(0, k - 60), k + 80)} ⁄ ${so.slice(Math.max(0, k - 60), k + 80)}`);
      }
    }
    if (comparees === 0 && !/(^|_)(A_direct|B)$/.test(v.id)) signaler(c.id, `variante ${v.id} : aucune comparaison possible`);
  }
}

console.log(JSON.stringify({ compte, niveaux, durees: Object.fromEntries(Object.entries(durees).map(([k, v]) => [k, { min: Math.min(...v), max: Math.max(...v), moy: +(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1) }])) }, null, 1));
console.log(anomalies.length ? anomalies.join("\n") : "0 anomalie");
process.exit(anomalies.length ? 1 : 0);
