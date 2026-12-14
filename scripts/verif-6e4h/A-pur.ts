/* Tests purs des générateurs 64gen1–64gen8 (6e (4h), « Fonctions exponentielles et logarithmes », chantier GÉNÉRATEURS A,
 * 14/12/2026). Lancé par `A-pur.mjs` (esbuild, alias @src). Pour chaque générateur :
 * 1. COPIE = ORIGINAL sur les familles gardées : même graine → même instance que le générateur 6e (6h) d'origine, mêmes
 *    sorties papier (énoncé, énoncé papier, corrigé détaillé, barème, réponse brève, critères, profil) — sauf les
 *    changements voulus (64gen1 : écran « pentes » retiré) ; la copie hérite donc des mesures de l'original (réponses
 *    recalculées, écritures acceptées / refusées, `parse_error`, exemples hors tirages) ;
 * 2. tirages libres (N par générateur) : seules les familles gardées sortent, toutes sortent ;
 * 3. KaTeX strict de tous les fragments LaTeX des sorties papier ; niveau et durée calculés ;
 * 4. `?code=` : même graine (libre ou variante) → même instance, deux fois ; mêmes fonctions appli / adaptateur ;
 * 5. 64gen1 (seul générateur dont les écrans changent) : réponses recalculées ICI (A′ = coordonnées de A échangées,
 *    domaine / image échangés) jugées justes, réponses modifiées fausses, « abc » illisible, exemples des champs jamais
 *    justes. Usage : node scripts/verif-6e4h/A-pur.mjs [N]. */
import katex from "katex";
import { avecGraine, genererAvecCode, encoderCode, decoderCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";

import { adaptateurEvaluationGrapheReciproque as a1 } from "@src/entrainement/6e-4h/generateurs64/grapheReciproque/exportEvaluation";
import { adaptateurEvaluationGrapheReciproque as o1 } from "@src/entrainement/6e-6h/generateurs6e/grapheReciproque/exportEvaluation";
import { adaptateurEvaluationPuissancesSansCalculatrice as a2 } from "@src/entrainement/6e-4h/generateurs64/puissancesSansCalculatrice/exportEvaluation";
import { adaptateurEvaluationPuissancesSansCalculatrice as o2 } from "@src/entrainement/6e-6h/generateurs6e/puissancesSansCalculatrice/exportEvaluation";
import { adaptateurEvaluationLireCourbeExpo as a3 } from "@src/entrainement/6e-4h/generateurs64/lireCourbeExponentielle/exportEvaluation";
import { adaptateurEvaluationLireCourbeExpo as o3 } from "@src/entrainement/6e-6h/generateurs6e/lireCourbeExponentielle/exportEvaluation";
import { adaptateurEvaluationProprietesLogarithme as a4 } from "@src/entrainement/6e-4h/generateurs64/proprietesLogarithme/exportEvaluation";
import { adaptateurEvaluationProprietesLogarithme as o4 } from "@src/entrainement/6e-6h/generateurs6e/proprietesLogarithme/exportEvaluation";
import { adaptateurEvaluationEquationsExpLog as a5 } from "@src/entrainement/6e-4h/generateurs64/equationsExpLog/exportEvaluation";
import { adaptateurEvaluationEquationsExpLog as o5 } from "@src/entrainement/6e-6h/generateurs6e/equationsExpLog/exportEvaluation";
import { adaptateurEvaluationInequations64 as a6 } from "@src/entrainement/6e-4h/generateurs64/inequations/exportEvaluation";
import { adaptateurEvaluationInequationsExponentielles as o6e } from "@src/entrainement/6e-6h/generateurs6e/inequationsExponentielles/exportEvaluation";
import { adaptateurEvaluationInequationsLogarithmiques as o6l } from "@src/entrainement/6e-6h/generateurs6e/inequationsLogarithmiques/exportEvaluation";
import { adaptateurEvaluationDomaineDeriveeExponentielles as a7 } from "@src/entrainement/6e-4h/generateurs64/domaineDeriveeExponentielles/exportEvaluation";
import { adaptateurEvaluationDomaineDeriveeExponentielles as o7 } from "@src/entrainement/6e-6h/generateurs6e/domaineDeriveeExponentielles/exportEvaluation";
import { adaptateurEvaluationDomaineDeriveeLogarithme as a8 } from "@src/entrainement/6e-4h/generateurs64/domaineDeriveeLogarithme/exportEvaluation";
import { adaptateurEvaluationDomaineDeriveeLogarithme as o8 } from "@src/entrainement/6e-6h/generateurs6e/domaineDeriveeLogarithme/exportEvaluation";
import { CATALOGUE_INEQUATIONS_64, construireInequation64, estInequationLog, genererInequation64 } from "@src/entrainement/6e-4h/generateurs64/inequations";
import { DEFINITION_GRAPHE_RECIPROQUE } from "@src/entrainement/6e-4h/generateurs64/grapheReciproque/ui/definitionGrapheReciproque";
import { diagnostiquer as diag1 } from "@src/entrainement/6e-4h/generateurs64/grapheReciproque/moteur/verificationGrapheReciproque";
import { champs as champs1, PHASES_GRAPHE } from "@src/entrainement/6e-4h/generateurs64/grapheReciproque/ui/formatGrapheReciproque";
import { domaineF, imageF, pointA, lettreReciproque, LETTRES_GRAPHES } from "@src/entrainement/6e-4h/generateurs64/grapheReciproque/moteur/modeleGrapheReciproque";

type A = AdaptateurFeuilleExercices<any>;
const N = Number(process.argv[2] ?? 500);
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, m: string) {
  inc("anomalies");
  if (anomalies.length < 60) anomalies.push(`${id} : ${m}`);
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "number" && !Number.isFinite(v) ? String(v) : v));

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
function verifierKatex(id: string, sorties: unknown) {
  for (const l of latexDe(sorties)) {
    inc("latex");
    try {
      katex.renderToString(l, { throwOnError: true, strict: "error" });
    } catch (e) {
      signaler(id, `KaTeX « ${l.slice(0, 120)} » : ${(e as Error).message.slice(0, 80)}`);
    }
  }
}
function sorties(a: A, x: any, sans?: string[]) {
  const s: Record<string, unknown> = {
    enonce: a.construireEnonce(x),
    papier: a.enoncePapier?.(x),
    corrige: a.correctionDetaillee?.(x),
    bareme: a.bareme?.(x),
    breve: a.reponseBreve?.(x),
    criteres: a.criteresDifficulte?.(x),
    profil: a.profilInstance?.(x),
  };
  for (const k of sans ?? []) delete s[k];
  return s;
}

interface Cas {
  id: string;
  copie: A;
  original: (id: string) => A;
  /** Famille / variante de l'instance, pour le contrôle des familles gardées. */
  famille: (x: any) => string;
  gardees: string[];
  /** Sorties comparées à l'original (absentes : toutes). */
  comparer?: boolean;
}
const familleCombo = (x: any) => {
  const c: string[] = [];
  const parcourir = (n: any) => {
    if (!n || typeof n !== "object") return;
    if (n.kind && n.kind !== "var") c.push(n.kind);
    for (const v of Object.values(n)) parcourir(v);
  };
  parcourir(x.arbre);
  if (x.avecChangementBase) c.push("changementBase");
  return [...new Set(c)].sort().join("+");
};
const CAS: Cas[] = [
  { id: "64gen1", copie: a1, original: () => o1, famille: (x) => x.variante, gardees: ["croissante", "decroissante"], comparer: false },
  { id: "64gen2", copie: a2, original: () => o2, famille: (x) => x.variante, gardees: ["simplifier", "inverse"] },
  { id: "64gen3", copie: a3, original: () => o3, famille: (x) => x.variante, gardees: ["droite", "gauche"] },
  {
    id: "64gen4",
    copie: a4,
    original: () => o4,
    famille: familleCombo,
    gardees: ["produit+puissance+quotient", "produit+quotient+racine", "produit+puissance+racine", "puissance+quotient+racine", "produit+puissance+quotient+racine"],
  },
  { id: "64gen5", copie: a5, original: () => o5, famille: (x) => x.famille, gardees: ["A", "B", "C", "D", "E"] },
  {
    id: "64gen6",
    copie: a6,
    original: (v) => (CATALOGUE_INEQUATIONS_64.findIndex((c) => c.id === v) >= 5 ? o6l : o6e),
    famille: (x) => (estInequationLog(x) ? `log-${x.famille}${x.sousType ? "-" + x.sousType : ""}` : `exp-${x.famille}${x.sousType ? "-" + x.sousType : ""}`),
    gardees: ["exp-A", "exp-B", "exp-C-f", "exp-D-constant", "exp-D-variable", "log-A", "log-B-direct", "log-C-produit", "log-C-quotient"],
  },
  { id: "64gen7", copie: a7, original: () => o7, famille: (x) => x.famille, gardees: ["A", "B", "C", "D", "E"] },
  { id: "64gen8", copie: a8, original: () => o8, famille: (x) => x.famille, gardees: ["A", "B", "C", "D", "E"] },
];

const niveaux: Record<string, Record<string, number>> = {};
const durees: Record<string, number[]> = {};
for (const c of CAS) {
  const vus: Record<string, number> = {};
  niveaux[c.id] = {};
  durees[c.id] = [];
  // 2. tirages libres
  for (let g = 1; g <= N; g++) {
    const x = avecGraine(1000 + g, () => c.copie.genererInstance());
    const f = c.famille(x);
    vus[f] = (vus[f] ?? 0) + 1;
    if (!c.gardees.includes(f)) signaler(c.id, `famille retirée tirée : ${f}`);
    // 4. ?code= libre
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
    const nd = niveauEtDuree(c.copie, x);
    if (!nd) signaler(c.id, "niveau absent");
    else {
      niveaux[c.id][nd.niveau] = (niveaux[c.id][nd.niveau] ?? 0) + 1;
      durees[c.id].push(nd.dureeMinutes);
    }
    inc("tirages");
  }
  for (const f of c.gardees) if (!vus[f]) signaler(c.id, `famille gardée jamais tirée en ${N} tirages libres : ${f}`);
  compte[`${c.id} familles`] = Object.keys(vus).length;
  // 1. copie = original, variante par variante
  for (const [i, v] of (c.copie.catalogueVariantes ?? []).entries()) {
    const orig = c.original(v.id);
    if (!(orig.catalogueVariantes ?? []).some((w) => w.id === v.id)) signaler(c.id, `variante ${v.id} absente de l'original`);
    for (let g = 1; g <= Math.ceil(N / 5); g++) {
      const x = avecGraine(g, () => c.copie.genererInstanceAvecVariante!(v.id));
      const xo = avecGraine(g, () => orig.genererInstanceAvecVariante!(v.id));
      inc("comparaisons");
      if (json(x) !== json(xo)) {
        signaler(c.id, `variante ${v.id}, graine ${g} : instance ≠ original`);
        continue;
      }
      if (!c.gardees.includes(c.famille(x))) signaler(c.id, `variante ${v.id} : famille ${c.famille(x)}`);
      if (c.comparer !== false) {
        const sc = json(sorties(c.copie, x));
        const so = json(sorties(orig, xo));
        if (sc !== so) signaler(c.id, `variante ${v.id}, graine ${g} : sorties papier ≠ original`);
      }
      // ?code= d'une variante : même instance par genererAvecCode (fonctions de l'appli = celles de l'adaptateur)
      const code = decoderCode(encoderCode(g, i))!;
      const z =
        c.id === "64gen6"
          ? genererAvecCode(code, CATALOGUE_INEQUATIONS_64, genererInequation64, construireInequation64)
          : genererAvecCode(code, c.copie.catalogueVariantes, c.copie.genererInstance, c.copie.genererInstanceAvecVariante);
      if (json(z) !== json(x)) signaler(c.id, `?code= de la variante ${v.id}, graine ${g} : autre instance`);
    }
  }
}

// 5. 64gen1 : écrans
const fmt = (v: number) => (v < 0 ? `−${-v}` : `${v}`).replace(".", ",");
for (let g = 1; g <= N; g++) {
  const e: any = avecGraine(5000 + g, () => a1.genererInstance());
  const phases = DEFINITION_GRAPHE_RECIPROQUE.phases(e);
  if (phases.some((p: string) => p.startsWith("pente"))) signaler("64gen1", "écran « pente » encore présent");
  if (PHASES_GRAPHE.length !== 3) signaler("64gen1", "PHASES_GRAPHE ≠ 3");
  const [a, b] = pointA(e);
  // réponse recalculée : A′ = (b ; a)
  const j = diag1(e, "point", [fmt(b), fmt(a)]);
  if (j.some((s) => s !== "correct")) signaler("64gen1", `A′ juste jugé ${j}`);
  const f = diag1(e, "point", [fmt(a), fmt(b)]);
  if (a !== b && f.every((s) => s === "correct")) signaler("64gen1", "A non échangé jugé juste");
  if (diag1(e, "point", ["abc", "1"])[0] !== "parse_error") signaler("64gen1", "« abc » pas illisible");
  for (const [i, ch] of champs1(e, "point").entries()) {
    const ex = (ch.placeholder ?? "").replace(/^ex : /, "");
    const v = ["", ""];
    v[i] = ex;
    if (diag1(e, "point", v)[i] === "correct") signaler("64gen1", `exemple ${ex} juste`);
  }
  // domaine et image de f⁻¹ = image et domaine de f (recalculés depuis les nœuds : extrémités et sens de variation)
  const xs = e.noeuds.map((n: number[]) => n[0]);
  const ys = e.noeuds.map((n: number[]) => n[1]);
  const [ox0, ox1] = e.ouvert;
  const dom = `${ox0 ? "]" : "["}${Math.min(...xs)} ; ${Math.max(...xs)}${ox1 ? "[" : "]"}`;
  const yg = ys[0];
  const yd = ys[2];
  const [ybas, ohaut] = yg < yd ? [[yg, ox0], [yd, ox1]] : [[yd, ox1], [yg, ox0]];
  const im = `${ybas[1] ? "]" : "["}${ybas[0]} ; ${ohaut[0]}${ohaut[1] ? "[" : "]"}`;
  const de = diag1(e, "ensembles", [im, dom]);
  if (de.some((s) => s !== "correct")) signaler("64gen1", `ensembles justes jugés ${de} (${im} ; ${dom}) — domF=${JSON.stringify(domaineF(e))} imF=${JSON.stringify(imageF(e))}`);
  const dfaux = diag1(e, "ensembles", [dom, im]);
  if (json(domaineF(e)) !== json(imageF(e)) && dfaux.every((s) => s === "correct")) signaler("64gen1", "ensembles non échangés jugés justes");
  // graphe : la bonne lettre est celle du candidat « reciproque »
  const k = e.candidats.indexOf("reciproque");
  if (lettreReciproque(e) !== LETTRES_GRAPHES[k]) signaler("64gen1", "lettre de f⁻¹");
  if (diag1(e, "graphe", [LETTRES_GRAPHES[k]])[0] !== "correct") signaler("64gen1", "graphe juste refusé");
  if (diag1(e, "graphe", [LETTRES_GRAPHES[(k + 1) % 4]])[0] === "correct") signaler("64gen1", "graphe faux accepté");
  // papier : trois questions, aucune trace de pente
  const p = json(a1.enoncePapier!(e)) + json(a1.correctionDetaillee!(e)) + json(a1.bareme!(e));
  if (/pente|tangente/i.test(p)) signaler("64gen1", "pente / tangente encore dans le papier");
  if (a1.enoncePapier!(e).section.questions.length !== 3) signaler("64gen1", "papier ≠ 3 questions");
  const tot = a1.bareme!(e).criteres.reduce((s: number, c: any) => s + c.points, 0);
  if (tot !== 4) signaler("64gen1", `barème ${tot}`);
  // même instance que 6gen154 (graine identique) : seul l'écran pente disparaît
  const o = avecGraine(5000 + g, () => o1.genererInstance());
  if (json(o) !== json(e)) signaler("64gen1", "instance ≠ 6gen154");
  inc("64gen1 écrans");
}

console.log(JSON.stringify({ compte, niveaux, durees: Object.fromEntries(Object.entries(durees).map(([k, v]) => [k, { min: Math.min(...v), max: Math.max(...v), moy: +(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1) }])) }, null, 1));
console.log(anomalies.length ? anomalies.join("\n") : "0 anomalie");
process.exit(anomalies.length ? 1 : 0);
