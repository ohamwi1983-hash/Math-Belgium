/* Tests purs des générateurs 64gen83–64gen89 (6e (4h), « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A
 * du chapitre 7, 15/12/2026). Lancé par `ch7-A-pur.mjs` (esbuild, alias @src). Même méthode que `ch6-A-pur.ts` :
 * 1. N tirages libres + N ⁄ 5 tirages par variante : seules les familles gardées sortent, toutes sortent ; même graine →
 *    même instance ; `?code=` d'une variante = la variante ; sorties papier calculées, KaTeX strict ; niveau et durée ;
 * 2. textes : 0 mot interdit (« hypergéométrique », « Bayes », « correction de continuité », « Tchebychev », « König »,
 *    « Poisson », « risqué »), 0 renvoi « (cours, point n) », 0 « Chapitre n » — sorties papier, textes d'écran et chaînes du
 *    code source des copies ;
 * 3. COPIE = ORIGINAL : même graine et même variante → même instance que le 6gen d'origine ; mêmes sorties papier à la
 *    normalisation près des retouches voulues (renvois au cours) ;
 * 4. réponses RECALCULÉES par `ch7-A-solveurs.ts` (fractions exactes, binomiale exacte, aires par trapèzes, primitives) :
 *    tapées de plusieurs façons et jugées justes ; valeur modifiée jugée fausse ; choix juste ⁄ faux ; « abc » =
 *    `parse_error` sur chaque champ ; exemple « ex : … » de chaque champ jamais juste, toujours lisible ;
 * 5. répartition des verdicts et des familles.
 * Usage : node scripts/verif-6e4h/ch7-A-pur.mjs [N]. */
import fs from "node:fs";
import path from "node:path";
import katex from "katex";
import { avecGraine, genererAvecCode, encoderCode, decoderCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { statutsAttentes } from "@src/entrainement/6e-6h/moteur6e/attentesCombinatoire";
import { avecExemples } from "@src/entrainement/6e-4h/commun64/exemplesCombinatoire64";
import { fr, plus, ecr, solveur83, solveur84, solveur85, solveur86, solveur87, solveur88, solveur89 } from "./ch7-A-solveurs";
import type { Reponses } from "./ch7-A-solveurs";

import { adaptateurEvaluationVariablesDiscretesEsperance as a83 } from "@src/entrainement/6e-4h/generateurs64/variablesDiscretes64/exportEvaluation";
import { adaptateurEvaluationVariablesDiscretesEsperance as o83 } from "@src/entrainement/6e-6h/generateurs6e/variablesDiscretesEsperance/exportEvaluation";
import { adaptateurEvaluation110 as a84 } from "@src/entrainement/6e-4h/generateurs64/varianceLoiDiscrete64/exportEvaluation";
import { adaptateurEvaluation110 as o84 } from "@src/entrainement/6e-6h/generateurs6e/varianceLoiDiscrete/exportEvaluation";
import { adaptateurEvaluationLoiBinomiale as a85 } from "@src/entrainement/6e-4h/generateurs64/loiBinomiale64/exportEvaluation";
import { adaptateurEvaluationLoiBinomiale as o85 } from "@src/entrainement/6e-6h/generateurs6e/loiBinomiale/exportEvaluation";
import { adaptateurEvaluation112 as a86 } from "@src/entrainement/6e-4h/generateurs64/fonctionRepartition64/exportEvaluation";
import { adaptateurEvaluation112 as o86 } from "@src/entrainement/6e-6h/generateurs6e/fonctionRepartition/exportEvaluation";
import { adaptateurEvaluation113 as a87 } from "@src/entrainement/6e-4h/generateurs64/densiteProbabilite64/exportEvaluation";
import { adaptateurEvaluation113 as o87 } from "@src/entrainement/6e-6h/generateurs6e/densiteProbabilite/exportEvaluation";
import { adaptateurEvaluation114 as a88 } from "@src/entrainement/6e-4h/generateurs64/discreteOuContinue64/exportEvaluation";
import { adaptateurEvaluation114 as o88 } from "@src/entrainement/6e-6h/generateurs6e/discreteOuContinue/exportEvaluation";
import { adaptateurEvaluation115 as a89 } from "@src/entrainement/6e-4h/generateurs64/loiUniformeContinue64/exportEvaluation";
import { adaptateurEvaluation115 as o89 } from "@src/entrainement/6e-6h/generateurs6e/loiUniformeContinue/exportEvaluation";

import { DEFINITION_6GEN49, attentesVariablesDiscretesEsperance } from "@src/entrainement/6e-4h/generateurs64/variablesDiscretes64/moteur/verificationVariablesDiscretesEsperance";
import { FORMAT_6GEN49 } from "@src/entrainement/6e-4h/generateurs64/variablesDiscretes64/ui/formatVariablesDiscretesEsperance";
import { DEFINITION_6GEN50, attentesLoiBinomiale } from "@src/entrainement/6e-4h/generateurs64/loiBinomiale64/moteur/verificationLoiBinomiale";
import { FORMAT_6GEN50 } from "@src/entrainement/6e-4h/generateurs64/loiBinomiale64/ui/formatLoiBinomiale";
import { DEFINITION_110 } from "@src/entrainement/6e-4h/generateurs64/varianceLoiDiscrete64/ui/definitionVarianceLoiDiscrete";
import { DEFINITION_112 } from "@src/entrainement/6e-4h/generateurs64/fonctionRepartition64/ui/definitionFonctionRepartition";
import { DEFINITION_113 } from "@src/entrainement/6e-4h/generateurs64/densiteProbabilite64/ui/definitionDensiteProbabilite";
import { DEFINITION_114 } from "@src/entrainement/6e-4h/generateurs64/discreteOuContinue64/ui/definitionDiscreteOuContinue";
import { DEFINITION_115 } from "@src/entrainement/6e-4h/generateurs64/loiUniformeContinue64/ui/definitionLoiUniformeContinue";

type A = AdaptateurFeuilleExercices<any>;
const N = Number(process.argv[2] ?? 500);
const RACINE = process.argv[3] ?? process.cwd();
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, m: string) {
  inc("anomalies");
  if (anomalies.length < 120) anomalies.push(`${id} : ${m}`);
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "function" ? undefined : typeof v === "bigint" ? v.toString() : typeof v === "number" && !Number.isFinite(v) ? String(v) : v));

function latexDe(x: unknown, acc: string[] = []): string[] {
  if (Array.isArray(x)) x.forEach((y) => latexDe(y, acc));
  else if (x && typeof x === "object") {
    const o = x as Record<string, unknown>;
    if (o.type === "latex" && typeof o.valeur === "string") acc.push(o.valeur);
    for (const [k, v] of Object.entries(o)) {
      if ((k === "calcul" || k === "latex" || k === "expression" || k === "labelLatex") && typeof v === "string") acc.push(v);
      else if (typeof v === "object") latexDe(v, acc);
    }
  } else if (typeof x === "string") {
    // Formules entre $…$ des textes du socle combinatoire (labels, aides, explications).
    for (const m of x.matchAll(/\$([^$]+)\$/g)) acc.push(m[1]);
  }
  return acc;
}
function verifierKatex(id: string, s: unknown) {
  for (const l of latexDe(s)) {
    inc("formules KaTeX");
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
/** Mots interdits dans ce que voit l'élève ou le professeur (brief du chapitre) et notions retirées. */
const INTERDITS: RegExp[] = [
  /hyperg[ée]om[ée]trique/i,
  /Bayes/i,
  /correction de continuit[ée]/i,
  /Tchebychev|Bienaym[ée]/i,
  /K[öo]nig/i,
  /Poisson/i,
  /risqu[ée]/i,
  /\(cours, point/,
  /\(cours, §/,
  /Chapitre \d/,
  /nK\/N|\\dfrac\{nK\}/,
];
function interdits(id: string, texte: string, ou: string) {
  const t = texte.replace(/<[^<>]*>/g, " ");
  for (const r of INTERDITS) if (r.test(t)) signaler(id, `${ou} : « ${r.source} » (${t.slice(Math.max(0, t.search(r) - 60), t.search(r) + 60)})`);
}

type Statuts = string[];
interface Ecrans {
  phases: (x: any) => string[];
  choix: (x: any, p: string) => boolean;
  options: (x: any, p: string) => string[];
  diag: (x: any, p: string, v: string[]) => Statuts;
  champs: (x: any, p: string) => { placeholder?: string }[];
  solveur: (x: any, p: string) => Reponses;
  /** Textes de l'écran (toutes les fonctions de textes). */
  textes: (x: any, p: string) => unknown;
  /** Saisie « à reprendre » (sans tentative) ? */
  aReprendre?: (x: any, p: string, v: string[]) => unknown;
}
const juste = (s: Statuts) => s.every((x) => x === "correct");

function controlerEcrans(id: string, x: any, E: Ecrans, fam: string) {
  for (const p of E.phases(x)) {
    const ec = `${id} ${fam} ${p}`;
    const t = json(E.textes(x, p));
    interdits(id, t, `écran ${p}`);
    verifierKatex(ec, JSON.parse(t));
    const r = E.solveur(x, p);
    if (E.choix(x, p)) {
      if (!r.choix) {
        signaler(ec, "choix sans réponse recalculée");
        continue;
      }
      const opts = E.options(x, p);
      if (!opts.includes(r.choix)) signaler(ec, `choix recalculé « ${r.choix} » absent des options [${opts.join(", ")}]`);
      if (!juste(E.diag(x, p, [r.choix]))) signaler(ec, `choix recalculé « ${r.choix} » jugé faux`);
      for (const o of opts) if (o !== r.choix && juste(E.diag(x, p, [o]))) signaler(ec, `option « ${o} » (fausse) jugée juste`);
      inc("choix recalculés");
      continue;
    }
    const champs = E.champs(x, p);
    const rep = r.champs ?? [];
    if (rep.length !== champs.length) {
      signaler(ec, `${rep.length} réponses recalculées pour ${champs.length} champs`);
      continue;
    }
    const s = E.diag(x, p, rep);
    if (!juste(s)) signaler(ec, `réponses recalculées [${rep.join(" | ")}] jugées ${json(s)}`);
    inc("réponses recalculées");
    // Autres écritures justes, champ par champ.
    (r.autres ?? []).forEach((alts, i) => {
      for (const a of alts) {
        const w = [...rep];
        w[i] = a;
        const sw = E.diag(x, p, w);
        if (!juste(sw)) signaler(ec, `écriture « ${a} » (champ ${i}) jugée ${json(sw)}`);
        else inc("autres écritures acceptées");
      }
    });
    // Valeur modifiée : fausse.
    for (let i = 0; i < rep.length; i++) {
      const w = [...rep];
      w[i] = r.faux?.[i] ?? (r.fractions?.[i] ? ecr(plus(r.fractions[i], fr(1, 7))) : `${rep[i]}1`);
      if (juste(E.diag(x, p, w))) signaler(ec, `champ ${i} : « ${w[i]} » (faux) jugé juste`);
    }
    for (let i = 0; i < champs.length; i++) {
      const v = [...rep];
      v[i] = "abc";
      const st = E.diag(x, p, v)[Math.min(i, E.diag(x, p, v).length - 1)];
      if (st !== "parse_error") signaler(ec, `« abc » dans le champ ${i} jugé ${st}`);
      else inc("illisibles refusés");
      const ph = champs[i].placeholder ?? "";
      if (!ph) signaler(ec, `champ ${i} sans placeholder`);
      if (/^ex\./.test(ph)) signaler(ec, `placeholder « ${ph} » (forme « ex. »)`);
      const m = /^ex : (.+)$/.exec(ph);
      if (!m) continue;
      for (const exemple of m[1].split(/ ou | \(ou /).map((s, k, t) => (t.length > 1 && / \(ou /.test(m[1]) && k > 0 ? s.replace(/\)$/, "") : s).trim())) {
        const w = [...rep];
        w[i] = exemple;
        const sw = E.diag(x, p, w);
        if ((sw[i] ?? sw[0]) === "correct" && (sw.length > 1 || champs.length === 1)) signaler(ec, `exemple « ${exemple} » jugé juste`);
        if ((sw[i] ?? sw[0]) === "parse_error") signaler(ec, `exemple « ${exemple} » illisible`);
        inc("exemples contrôlés");
      }
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Écrans des deux socles
// ---------------------------------------------------------------------------------------------------------------------
/** Socle `AppCombinatoire64` (64gen70, 64gen75) : statuts par champ (`statutsAttentes`), champs avec exemples. */
function ecransCombinatoire(def: any, attentes: any, fmt: any, solveur: Ecrans["solveur"]): Ecrans {
  return {
    phases: def.phases,
    choix: def.estChoix,
    options: (x, p) => (fmt.champs(x, p)[0].options ?? []).map((o: any) => o.valeur),
    diag: (x, p, v) => statutsAttentes(attentes(x, p), v),
    champs: (x, p) => avecExemples(fmt.champs(x, p)),
    solveur,
    textes: (x, p) => [fmt.consigneGenerale(x), fmt.donnees(x), fmt.consigneEcran(x, p), avecExemples(fmt.champs(x, p)), fmt.aides(x, p), fmt.reponseAttendue(x, p), fmt.explication(x, p), fmt.libellePhase(x, p), fmt.messageCible(x, p, ["0"]), fmt.messageCible(x, p, ["1"])],
  };
}
/** Socle `AppEcransTrigo` (64gen71–74). */
function ecransTrigo(def: any, solveur: Ecrans["solveur"]): Ecrans {
  return {
    phases: def.phases,
    choix: def.estChoix,
    options: (x, p) => (def.mode(x, p).options ?? []).map((o: any) => o.id),
    diag: def.diagnostiquer,
    champs: (x, p) => def.mode(x, p).champs ?? [],
    solveur,
    aReprendre: def.aReprendre,
    textes: (x, p) => {
      const r = solveur(x, p);
      const faux = r.fractions ? r.fractions.map((v) => ecr(plus(v, fr(1, 7)))) : ["0"];
      return [
        def.consigneGenerale(x),
        def.consigne(x, p),
        def.consigneEcran?.(x, p),
        def.mode(x, p),
        def.libelle(x, p),
        def.aide1(x, p),
        def.aide2(x, p),
        def.reponseAttendue(x, p),
        def.recap?.(x, p),
        def.messageIllisible?.(x, p),
        def.piege?.(x, p, faux),
        def.piege?.(x, p, r.choix ? ["__"] : ["1"]),
        def.explicationChoix?.(x, p),
        def.correction?.(x),
      ];
    },
  };
}

interface Cas {
  id: string;
  copie: A;
  original: A;
  famille: (x: any) => string;
  gardees: string[];
  ecrans: Ecrans;
  /** Variantes dont les textes papier ont été réécrits (instance comparée, pas les sorties). */
  textesReecrits?: string[] | "toutes";
  /** Champs de l'instance comparés à l'original (défaut : tous). */
  instance?: (x: any) => unknown;
  verdict?: (x: any) => string;
  dossier: string;
  appli: string;
}

const ecrans88 = (() => {
  const e = ecransTrigo(DEFINITION_114, () => ({}));
  const latexOpt = (x: any, p: string) => (DEFINITION_114.mode(x, p as any) as any).options.map((o: any) => ({ id: o.id, latex: o.fragments.map((f: any) => f.valeur ?? "").join("") }));
  e.solveur = (x, p) => solveur88(x, p, json(DEFINITION_114.consigneGenerale(x)), latexOpt(x, p));
  return e;
})();
const CAS: Cas[] = [
  {
    id: "64gen83",
    copie: a83,
    original: o83,
    famille: (e) => (e.famille === "A" ? "A" : `${e.famille}-${e.sousType}`),
    gardees: ["A", "B-contexteDirect", "B-hypergeometrique", "C-verifier", "C-imposer"],
    ecrans: ecransCombinatoire(DEFINITION_6GEN49, attentesVariablesDiscretesEsperance, FORMAT_6GEN49, solveur83),
    textesReecrits: ["B_hypergeometrique"],
    verdict: (x) => (x.famille === "A" ? `A:${x.contraires ? "contraires" : "non"}` : x.famille === "C" ? `C:${x.statut}` : x.famille),
    dossier: "variablesDiscretes64",
    appli: "App64gen83.tsx",
  },
  {
    id: "64gen84",
    copie: a84,
    original: o84,
    famille: (e) => e.variante,
    gardees: ["calcul"],
    ecrans: ecransTrigo(DEFINITION_110, solveur84),
    textesReecrits: "toutes",
    verdict: (x) => x.contexte,
    dossier: "varianceLoiDiscrete64",
    appli: "App64gen84.tsx",
  },
  {
    id: "64gen85",
    copie: a85,
    original: o85,
    famille: (e) => e.famille,
    gardees: ["A", "B", "C"],
    ecrans: ecransCombinatoire(DEFINITION_6GEN50, attentesLoiBinomiale, FORMAT_6GEN50, solveur85),
    verdict: (x) => (x.famille === "A" ? `A:${x.binomiale ? "binomiale" : x.condition}` : x.famille),
    dossier: "loiBinomiale64",
    appli: "App64gen85.tsx",
  },
  {
    id: "64gen86",
    copie: a86,
    original: o86,
    famille: (e) => e.variante,
    gardees: ["escalier", "continue"],
    ecrans: ecransTrigo(DEFINITION_112, solveur86),
    verdict: (x) => (x.variante === "continue" ? `continue:${x.numeroValide}` : "escalier"),
    dossier: "fonctionRepartition64",
    appli: "App64gen86.tsx",
  },
  {
    id: "64gen87",
    copie: a87,
    original: o87,
    famille: (e) => e.variante,
    gardees: ["trace", "formule"],
    ecrans: ecransTrigo(DEFINITION_113, solveur87),
    verdict: (x) => (x.variante === "trace" ? `trace:${x.forme}` : `formule:${x.g}`),
    dossier: "densiteProbabilite64",
    appli: "App64gen87.tsx",
  },
  {
    id: "64gen88",
    copie: a88,
    original: o88,
    famille: (e) => e.nature,
    gardees: ["discrete", "continue"],
    ecrans: ecrans88,
    verdict: (x) => x.nature,
    dossier: "discreteOuContinue64",
    appli: "App64gen88.tsx",
  },
  {
    id: "64gen89",
    copie: a89,
    original: o89,
    famille: (e) => e.variante,
    gardees: ["direct"],
    ecrans: ecransTrigo(DEFINITION_115, solveur89),
    verdict: (x) => x.evenement?.type,
    dossier: "loiUniformeContinue64",
    appli: "App64gen89.tsx",
  },
];

/** Retouches voulues de la copie, ramenées à l'original avant de comparer. */
function normaliser(t: string): string {
  return t.replace(/\(cours[^)]*\)/g, "(cours)");
}

function sourceSansCommentaires(f: string): string {
  return fs
    .readFileSync(f, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/([^:"'`])\/\/.*$/gm, "$1");
}
function lister(d: string): string[] {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lister(path.join(d, e.name)) : [path.join(d, e.name)]));
}

const repartition: Record<string, Record<string, number>> = {};
const niveaux: Record<string, Record<string, number>> = {};
for (const c of CAS) {
  const fichiers = [path.join(RACINE, "src/entrainement/6e-4h", c.appli), ...lister(path.join(RACINE, "src/entrainement/6e-4h/generateurs64", c.dossier))];
  for (const f of fichiers) {
    const s = sourceSansCommentaires(f);
    for (const m of s.matchAll(/"([^"\n]*)"|`([^`]*)`/g)) {
      const txt = (m[1] ?? m[2] ?? "").replace(/\$\{[^}]*\}/g, "");
      if (/^[A-Za-z_]+$/.test(txt)) continue; // identifiant (variante, sous-type), jamais affiché
      for (const r of INTERDITS) if (r.test(txt)) signaler(c.id, `${path.basename(f)} : texte « ${txt.slice(0, 90)} » (${r.source})`);
    }
  }
  const app = fs.readFileSync(path.join(RACINE, "src/entrainement/6e-4h", c.appli), "utf8");
  const enTete = (/AppCombinatoire64/.test(app) || /"6e \(4h\) — Entraînement"/.test(app)) && /sousTitre: "Variables aléatoires et lois de probabilités"/.test(app);
  if (!enTete) signaler(c.id, "en-tête de l'appli");
  const vus: Record<string, number> = {};
  repartition[c.id] = {};
  niveaux[c.id] = {};
  const traiter = (x: any, quoi: string) => {
    const f = c.famille(x);
    vus[f] = (vus[f] ?? 0) + 1;
    if (!c.gardees.includes(f)) signaler(c.id, `${quoi} : famille retirée tirée : ${f}`);
    if (c.verdict) repartition[c.id][c.verdict(x)] = (repartition[c.id][c.verdict(x)] ?? 0) + 1;
    let s: Record<string, unknown>;
    try {
      s = sorties(c.copie, x);
    } catch (e) {
      return signaler(c.id, `${quoi} ${f} : exception ${(e as Error).message}`);
    }
    verifierKatex(c.id, s);
    interdits(c.id, json(s), `papier ${f}`);
    const b = s.bareme as any;
    if (b) {
      const total = (b.criteres as any[]).reduce((a, k) => a + k.points, 0);
      if (Math.abs(total - 4) > 1e-9) signaler(c.id, `${f} : barème total ${total} ≠ 4`);
    }
    const nd = niveauEtDuree(c.copie, x);
    if (!nd) signaler(c.id, "niveau absent");
    else niveaux[c.id][`${nd.niveau}·${nd.dureeMinutes}`] = (niveaux[c.id][`${nd.niveau}·${nd.dureeMinutes}`] ?? 0) + 1;
    try {
      controlerEcrans(c.id, x, c.ecrans, f);
    } catch (e) {
      signaler(c.id, `${quoi} ${f} : écrans, exception ${(e as Error).message} ${(e as Error).stack?.split("\n")[1]}`);
    }
    inc("tirages");
  };
  for (let g = 1; g <= N; g++) {
    const x = avecGraine(1000 + g, () => c.copie.genererInstance());
    const y = avecGraine(1000 + g, () => c.copie.genererInstance());
    if (json(x) !== json(y)) signaler(c.id, `graine ${1000 + g} : deux tirages différents`);
    traiter(x, "libre");
    const z = genererAvecCode(decoderCode(encoderCode(1000 + g, null))!, c.copie.catalogueVariantes, c.copie.genererInstance, c.copie.genererInstanceAvecVariante);
    const z2 = genererAvecCode(decoderCode(encoderCode(1000 + g, null))!, c.copie.catalogueVariantes, c.copie.genererInstance, c.copie.genererInstanceAvecVariante);
    if (json(z) !== json(z2)) signaler(c.id, `?code= libre ${1000 + g} : deux instances`);
    else inc("?code= libres reproductibles");
  }
  for (const [i, v] of (c.copie.catalogueVariantes ?? []).entries()) {
    if (!(c.original.catalogueVariantes ?? []).some((w) => w.id === v.id)) signaler(c.id, `variante ${v.id} absente de l'original`);
    for (let g = 1; g <= Math.ceil(N / 5); g++) {
      const x = avecGraine(g, () => c.copie.genererInstanceAvecVariante!(v.id));
      traiter(x, `variante ${v.id}`);
      const code = decoderCode(encoderCode(g, i))!;
      const z = genererAvecCode(code, c.copie.catalogueVariantes, c.copie.genererInstance, c.copie.genererInstanceAvecVariante);
      if (json(z) !== json(x)) signaler(c.id, `?code= de la variante ${v.id}, graine ${g} : autre instance`);
      inc("?code= rejoués");
      const xo = avecGraine(g, () => c.original.genererInstanceAvecVariante!(v.id));
      const ic = c.instance ?? ((u: any) => u);
      if (json(ic(x)) !== json(ic(xo))) {
        signaler(c.id, `variante ${v.id}, graine ${g} : instance ≠ original`);
        continue;
      }
      inc("instances = original");
      if (c.textesReecrits === "toutes" || c.textesReecrits?.includes(v.id)) continue;
      const sc = normaliser(json(sorties(c.copie, x)));
      const so = normaliser(json(sorties(c.original, xo)));
      if (sc !== so) {
        let k = 0;
        while (k < sc.length && sc[k] === so[k]) k++;
        signaler(c.id, `variante ${v.id}, graine ${g} : sorties ≠ original … ${sc.slice(Math.max(0, k - 60), k + 80)} ⁄ ${so.slice(Math.max(0, k - 60), k + 80)}`);
      } else inc("sorties papier = original");
    }
  }
  for (const f of c.gardees) if (!vus[f]) signaler(c.id, `famille gardée jamais tirée : ${f}`);
  compte[`${c.id} familles vues`] = Object.keys(vus).length;
}

console.log(JSON.stringify({ compte, repartition, niveaux }, null, 1));
console.log(anomalies.length ? anomalies.join("\n") : "0 anomalie");
process.exit(anomalies.length ? 1 : 0);
