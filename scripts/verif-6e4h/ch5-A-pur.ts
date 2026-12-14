/* Tests purs des générateurs 64gen57–64gen62 (6e (4h), « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026).
 * Lancé par `ch5-A-pur.mjs` (esbuild, alias @src). Pour chaque générateur :
 * 1. N tirages libres (adaptateur ET appli quand elles diffèrent) + N ⁄ 5 tirages par variante : seules les familles gardées
 *    sortent, toutes sortent ; même graine → même instance ; `?code=` d'une variante = la variante ; sorties papier (énoncé,
 *    papier, corrigé, barème, réponse brève, critères, profil) calculées, KaTeX strict ; niveau et durée ;
 * 2. textes : 0 mot interdit (« combinaison », « arrangement », « Bayes », « espérance », « variable aléatoire »,
 *    « binomiale », « C(n », « n! »), 0 renvoi « (cours, point n) » du chapitre 6h, 0 « Chapitre n » — dans les sorties
 *    papier ET dans les textes d'écran (toutes les fonctions exportées des modules de textes, appelées sur chaque écran) ;
 * 3. COPIE = ORIGINAL : même graine et même variante → même instance que le 6gen d'origine ; mêmes sorties papier à la
 *    normalisation près des retouches voulues (renvois au cours, « formule de A ou B », famille B de 64gen61 réécrite) ;
 * 4. réponses RECALCULÉES par `ch5-A-solveurs.ts` (fractions exactes depuis les données brutes) : tapées en fraction et en
 *    décimal quand il est exact, jugées justes ; fraction modifiée jugée fausse ; bouton juste ⁄ faux ; « abc » =
 *    `parse_error` sur chaque champ ; exemple « ex : … » de chaque champ jamais juste ;
 * 5. répartition des verdicts (64gen58, 64gen59, 64gen60) et des familles.
 * Usage : node scripts/verif-6e4h/ch5-A-pur.mjs [N]. */
import fs from "node:fs";
import path from "node:path";
import katex from "katex";
import { avecGraine, genererAvecCode, encoderCode, decoderCode } from "@src/entrainement/export/codeExercice";
import { niveauEtDuree } from "@src/entrainement/export/niveauDifficulte";
import type { AdaptateurFeuilleExercices } from "@src/entrainement/export/genererFeuilleExercices";
import { solveur57, solveur58, solveur59, solveur60, solveur61, solveur62, dec, fs as fstr } from "./ch5-A-solveurs";
import type { Reponses, Fr } from "./ch5-A-solveurs";

import { adaptateurEvaluationProbabilitesEnsembles as a57 } from "@src/entrainement/6e-4h/generateurs64/probabilitesEnsembles64/exportEvaluation";
import { adaptateurEvaluationProbabilitesEnsembles as o57 } from "@src/entrainement/6e-6h/generateurs6e/probabilitesEnsembles/exportEvaluation";
import { adaptateurEvaluationFrequenceProbabilite as a58 } from "@src/entrainement/6e-4h/generateurs64/frequenceProbabilite64/exportEvaluation";
import { adaptateurEvaluationFrequenceProbabilite as o58 } from "@src/entrainement/6e-6h/generateurs6e/frequenceProbabilite/exportEvaluation";
import { adaptateurEvaluationArbreTableauEffectifs as a59 } from "@src/entrainement/6e-4h/generateurs64/arbreTableauEffectifs64/exportEvaluation";
import { adaptateurEvaluationArbreTableauEffectifs as o59 } from "@src/entrainement/6e-6h/generateurs6e/arbreTableauEffectifs/exportEvaluation";
import { adaptateurEvaluation160 as a60 } from "@src/entrainement/6e-4h/generateurs64/independantsIncompatibles64/exportEvaluation";
import { adaptateurEvaluation160 as o60 } from "@src/entrainement/6e-6h/generateurs6e/independantsIncompatibles/exportEvaluation";
import { adaptateurEvaluationTiragesArbres as a61 } from "@src/entrainement/6e-4h/generateurs64/tiragesArbres64/exportEvaluation";
import { adaptateurEvaluationTiragesArbres as o61 } from "@src/entrainement/6e-6h/generateurs6e/tiragesArbres/exportEvaluation";
import { adaptateurEvaluationProbaGeo as a62 } from "@src/entrainement/6e-4h/generateurs64/probabilitesGeometriques64/exportEvaluation";
import { adaptateurEvaluationProbaGeo as o62 } from "@src/entrainement/6e-6h/generateurs6e/probabilitesGeometriques/exportEvaluation";

import { genererExerciceProbabilitesEnsemblesLibre } from "@src/entrainement/6e-4h/generateurs64/probabilitesEnsembles64";
import { diagnostiquerEcran as diag57 } from "@src/entrainement/6e-4h/generateurs64/probabilitesEnsembles64/moteur/verificationProbabilitesEnsembles";
import { phasesPourExercice as phases57, estPhaseChoix as choix57 } from "@src/entrainement/6e-4h/generateurs64/probabilitesEnsembles64/moteur/typesProbabilitesEnsembles";
import * as ui57 from "@src/entrainement/6e-4h/generateurs64/probabilitesEnsembles64/ui/formatProbabilitesEnsembles";
import * as ui57c from "@src/entrainement/6e-4h/generateurs64/probabilitesEnsembles64/ui/formatVennTrois";
import { diagnostiquerEcran as diag58 } from "@src/entrainement/6e-4h/generateurs64/frequenceProbabilite64/moteur/verificationFrequenceProbabilite";
import { PHASES_FREQUENCE_PROBABILITE as phases58, estPhaseChoix as choix58 } from "@src/entrainement/6e-4h/generateurs64/frequenceProbabilite64/moteur/typesFrequenceProbabilite";
import * as ui58 from "@src/entrainement/6e-4h/generateurs64/frequenceProbabilite64/ui/formatFrequenceProbabilite";
import { diagnostiquerChamps as diag59 } from "@src/entrainement/6e-4h/generateurs64/arbreTableauEffectifs64/moteur/verificationArbreTableauEffectifs";
import { branchesInconnues, cellulesInconnues } from "@src/entrainement/6e-4h/generateurs64/arbreTableauEffectifs64/moteur/verificationArbreTableauEffectifs";
import { phasesPourExercice as phases59 } from "@src/entrainement/6e-4h/generateurs64/arbreTableauEffectifs64/moteur/typesArbreTableauEffectifs";
import * as ui59 from "@src/entrainement/6e-4h/generateurs64/arbreTableauEffectifs64/ui/formatArbreTableauEffectifs";
import { diagnostiquer as diag60 } from "@src/entrainement/6e-4h/generateurs64/independantsIncompatibles64/moteur/verification160";
import * as ui60 from "@src/entrainement/6e-4h/generateurs64/independantsIncompatibles64/ui/format160";
import { verdictCalcule } from "@src/entrainement/6e-4h/generateurs64/independantsIncompatibles64/core/independantsIncompatibles";
import { diagnostiquerEcran as diag61 } from "@src/entrainement/6e-6h/moteur6e/verificationTiragesArbres";
import { phasesPourExercice as phases61 } from "@src/entrainement/6e-6h/moteur6e/typesTiragesArbres";
import * as ui61 from "@src/entrainement/6e-4h/generateurs64/tiragesArbres64/ui/formatTiragesArbres";
import { diagnostiquer as diag62 } from "@src/entrainement/6e-6h/moteur6e/verificationProbabilitesGeometriques";
import { phasesProbaGeo as phases62 } from "@src/entrainement/6e-6h/core6e/probabilitesGeometriques";
import * as ui62 from "@src/entrainement/6e-4h/generateurs64/probabilitesGeometriques64/ui/formatProbabilitesGeometriques";

type A = AdaptateurFeuilleExercices<any>;
const N = Number(process.argv[2] ?? 500);
const RACINE = process.argv[3] ?? process.cwd();
const anomalies: string[] = [];
const compte: Record<string, number> = {};
const inc = (k: string, n = 1) => (compte[k] = (compte[k] ?? 0) + n);
function signaler(id: string, m: string) {
  inc("anomalies");
  if (anomalies.length < 100) anomalies.push(`${id} : ${m}`);
}
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "function" ? undefined : typeof v === "number" && !Number.isFinite(v) ? String(v) : v));

function latexDe(x: unknown, acc: string[] = []): string[] {
  if (Array.isArray(x)) x.forEach((y) => latexDe(y, acc));
  else if (x && typeof x === "object") {
    const o = x as Record<string, unknown>;
    if (o.type === "latex" && typeof o.valeur === "string") acc.push(o.valeur);
    for (const [k, v] of Object.entries(o)) {
      if ((k === "calcul" || k === "latex" || k === "expression" || k === "labelLatex") && typeof v === "string") acc.push(v);
      else if (typeof v === "object") latexDe(v, acc);
    }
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
/** Mots interdits dans ce que voit l'élève ou le professeur (brief du chapitre). */
const INTERDITS: RegExp[] = [/combinaison/i, /arrangement/i, /bayes/i, /espérance/i, /variable aléatoire/i, /binomial/i, /C\(n/, /\d!|n!|\}!/, /\(cours, point/, /\(cours, §/, /Chapitre \d/, /inclusion-exclusion/i, /dénombrement/i];
function interdits(id: string, texte: string, ou: string) {
  // HTML déjà rendu par KaTeX (figures) réduit à son texte ; « != » de code exclu.
  const t = texte.replace(/<[^<>]*>/g, " ");
  for (const r of INTERDITS) if (r.test(t)) signaler(id, `${ou} : « ${r.source} » (${t.slice(Math.max(0, t.search(r) - 60), t.search(r) + 60)})`);
}
/** Fonctions de TEXTES d'un module (liste explicite), appelées sur l'écran : ce que voit l'élève. */
type Textes = [Record<string, unknown>, string[]];
function textesEcran([mod, noms]: Textes, x: any, phase: string): string {
  const out: unknown[] = [];
  for (const nom of noms) {
    const f = mod[nom];
    if (f === undefined) throw new Error(`fonction de textes absente : ${nom}`);
    if (typeof f !== "function") {
      out.push(f);
      continue;
    }
    try {
      out.push((f as (...a: unknown[]) => unknown)(x, phase));
    } catch {
      /* écran d'une autre famille */
    }
  }
  return json(out);
}

/** Statut d'un champ (les diagnostics rendent un statut d'écran ou un statut par champ). */
const statutChamp = (r: unknown, i: number) => (Array.isArray(r) ? r[i] : r);
const ecranJuste = (r: unknown) => (Array.isArray(r) ? r.every((s) => s === "correct") : r === "correct");

interface Ecrans {
  phases: (x: any) => string[];
  choix: (x: any, p: string) => boolean;
  diag: (x: any, p: string, v: string[]) => unknown;
  champs: (x: any, p: string) => { placeholder?: string }[];
  solveur: (x: any, p: string) => Reponses;
  textes: Textes[];
}
function controlerEcrans(id: string, x: any, E: Ecrans, fam: string) {
  for (const p of E.phases(x)) {
    const ec = `${id} ${fam} ${p}`;
    for (const mod of E.textes) {
      const t = textesEcran(mod, x, p);
      interdits(id, t, `écran ${p}`);
      verifierKatex(ec, JSON.parse(t));
    }
    const r = E.solveur(x, p);
    if (E.choix(x, p)) {
      if (!r.choix) {
        signaler(ec, "choix sans réponse recalculée");
        continue;
      }
      if (!ecranJuste(E.diag(x, p, [r.choix]))) signaler(ec, `choix recalculé « ${r.choix} » jugé faux`);
      if (ecranJuste(E.diag(x, p, ["__autre__"]))) signaler(ec, "un choix quelconque jugé juste");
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
    if (!ecranJuste(s)) signaler(ec, `réponses recalculées [${rep.join(" | ")}] jugées ${json(s)}`);
    inc("réponses recalculées");
    // Écriture décimale quand elle est exacte.
    if (r.exactes && r.exactes.length === rep.length) {
      const decs = r.exactes.map((f: Fr) => dec(f));
      if (decs.every((d) => d !== null) && decs.some((d, i) => d !== rep[i])) {
        const sd = E.diag(x, p, decs as string[]);
        if (!ecranJuste(sd)) signaler(ec, `décimaux exacts [${decs.join(" | ")}] jugés ${json(sd)}`);
        else inc("écritures décimales acceptées");
      }
      // Fraction modifiée : fausse.
      for (let i = 0; i < rep.length; i++) {
        const f = r.exactes[i];
        const w = [...rep];
        w[i] = fstr([f[0] * 97 + f[1], f[1] * 97]);
        if (statutChamp(E.diag(x, p, w), i) === "correct" || ecranJuste(E.diag(x, p, w))) signaler(ec, `champ ${i} : « ${w[i]} » (faux) jugé juste`);
      }
    } else {
      for (let i = 0; i < rep.length; i++) {
        const w = [...rep];
        w[i] = /^-?\d+$/.test(rep[i]) ? String(Number(rep[i]) + 3) : `${rep[i]}+1`;
        if (ecranJuste(E.diag(x, p, w))) signaler(ec, `champ ${i} : « ${w[i]} » (faux) jugé juste`);
      }
    }
    for (let i = 0; i < champs.length; i++) {
      const v = [...rep];
      v[i] = "abc";
      const st = statutChamp(E.diag(x, p, v), i);
      if (st !== "parse_error") signaler(ec, `« abc » dans le champ ${i} jugé ${st}`);
      const ph = champs[i].placeholder ?? "";
      if (/^ex\./.test(ph)) signaler(ec, `placeholder « ${ph} » (forme « ex. »)`);
      const m = /^ex : (.+)$/.exec(ph);
      if (!m) continue;
      for (const exemple of m[1].split(/ ou | \(ou /).map((s) => s.replace(/\)$/, "").trim())) {
        const w = [...rep];
        w[i] = exemple;
        if (statutChamp(E.diag(x, p, w), i) === "correct" && (Array.isArray(E.diag(x, p, w)) || champs.length === 1)) signaler(ec, `exemple « ${exemple} » jugé juste`);
        inc("exemples contrôlés");
      }
    }
  }
}

interface Cas {
  id: string;
  copie: A;
  original: A;
  famille: (x: any) => string;
  gardees: string[];
  /** Tirages libres supplémentaires (appli). */
  libres?: (() => any)[];
  ecrans: Ecrans;
  /** Variantes dont les textes ont été réécrits (instance comparée, pas les sorties). */
  textesReecrits?: string[];
  verdict?: (x: any) => string;
  dossier: string;
  appli: string;
}
const fam57 = (e: any) => (e.famille === "A" ? `A-${e.troisiemeDonnee}-${e.sousTypeEcran3}` : e.famille === "B" ? `B-${e.sousType}-${e.demandeEcran2}` : `C-${e.demandeEcran3}`);
const fam61 = (e: any) => (e.famille === "A" ? `A-${e.avecRemise ? "avec" : "sans"}-k${e.k}` : e.famille === "B" ? `B-n${e.n}` : e.famille === "C" ? `C-${e.sousType}` : `D-${e.avecRemise ? "avec" : "sans"}`);
const CAS: Cas[] = [
  {
    id: "64gen57",
    copie: a57,
    original: o57,
    famille: fam57,
    gardees: ["PAetB", "PAouB", "PniAniB"].flatMap((d) => ["relation", "comparaisonConditionnelle"].map((s) => `A-${d}-${s}`)).concat(["cartes", "des"].flatMap((s) => ["intersection", "union"].map((d) => `B-${s}-${d}`)), ["C-union", "C-exactementUn", "C-auMoinsDeux"]),
    libres: [genererExerciceProbabilitesEnsemblesLibre],
    ecrans: { phases: phases57 as any, choix: (_x, p) => choix57(p as any), diag: diag57 as any, champs: ui57.champsEcran as any, solveur: solveur57, textes: [[ui57, ["consigneGenerale", "blocDonnees", "consigneEcran", "etatActuel", "champsEcran", "choixEcran", "aideNiveau1", "aideNiveau2", "libelleChoixCorrect", "formatReponseAttenduePhaseLatex", "tableauEcran", "LIBELLE_PHASE"]], [ui57c, ["vennEcranHtml"]]] },
    // Famille C : vérification du corrigé réécrite (les huit zones redonnent le total, au lieu de la formule à trois ensembles).
    textesReecrits: ["C-union", "C-exactementUn", "C-auMoinsDeux"],
    dossier: "probabilitesEnsembles64",
    appli: "App64gen57.tsx",
  },
  {
    id: "64gen58",
    copie: a58,
    original: o58,
    famille: (e) => `${e.famille}-${e.famille === "C" ? "" : e.truque ? "truque" : "equilibre"}`,
    gardees: ["A-equilibre", "A-truque", "B-equilibre", "B-truque", "C-"],
    ecrans: { phases: () => phases58 as any, choix: choix58 as any, diag: diag58 as any, champs: (x, p) => [ui58.champEcran(x, p as any)], solveur: solveur58, textes: [[ui58, ["consigneGenerale", "tableauEffectifs", "tableauRegle", "consigneEcran", "champEcran", "optionsChoix", "aideNiveau1", "aideNiveau2", "reponseAttendueFragments", "conclusionTexte", "texteRegleDecision", "LIBELLE_PHASE"]]] },
    verdict: (x) => solveur58(x, "ecran3").choix!,
    dossier: "frequenceProbabilite64",
    appli: "App64gen58.tsx",
  },
  {
    id: "64gen59",
    copie: a59,
    original: o59,
    famille: (e) => `${e.mode}${e.independant ? "-indep" : ""}`,
    gardees: ["pourcentages", "arbrePartiel", "tableauPartiel", "pourcentages-indep", "arbrePartiel-indep", "tableauPartiel-indep"],
    ecrans: {
      phases: phases59 as any,
      choix: (_x, p) => p === "independance",
      diag: diag59 as any,
      champs: ui59.champsEcran as any,
      solveur: (x, p) => solveur59(x, p, p === "arbre" ? branchesInconnues(x) : p === "tableau" ? cellulesInconnues(x) : []),
      textes: [[ui59, ["introductionEtEvenements", "phrasesPourcentages", "consigneGenerale", "consigneEcran", "champsEcran", "aideNiveau1", "aideNiveau2", "formatReponseAttenduePhaseLatex", "verdictIndependanceTexte", "arbreEcran", "tableauEcran", "OPTIONS_INDEPENDANCE", "LIBELLE_PHASE"]]],
    },
    verdict: (x) => solveur59(x, "independance", []).choix!,
    dossier: "arbreTableauEffectifs64",
    appli: "App64gen59.tsx",
  },
  {
    id: "64gen60",
    copie: a60,
    original: o60,
    famille: (e) => (e.variante === "valeurs" ? `valeurs-${e.donnee}` : e.variante),
    gardees: ["venn", "tableau", "valeurs-inter", "valeurs-union", "contexte"],
    ecrans: { phases: ui60.phases160 as any, choix: (_x, p) => p === "verdict", diag: diag60 as any, champs: ui60.champs as any, solveur: solveur60, textes: [[ui60, ["consigneGenerale", "figure160", "consignePapier", "libelle", "consigne", "champs", "options", "reponse", "messageIllisible", "aide1", "aide2", "explicationChoix", "syntheseVerdict"]]] },
    verdict: (x) => solveur60(x, "verdict").choix!,
    dossier: "independantsIncompatibles64",
    appli: "App64gen60.tsx",
  },
  {
    id: "64gen61",
    copie: a61,
    original: o61,
    famille: fam61,
    gardees: ["A-avec-k2", "A-avec-k3", "A-sans-k2", "A-sans-k3", "B-n3", "C-special", "C-parite", "D-avec", "D-sans"],
    ecrans: { phases: phases61 as any, choix: () => false, diag: diag61 as any, champs: ui61.champsEcran as any, solveur: solveur61, textes: [[ui61, ["consigneGenerale", "blocDonnees", "consigneEcran", "champsEcran", "aideNiveau1", "aideNiveau2", "formatReponseAttenduePhaseLatex", "LIBELLE_PHASE", "LIBELLE_FAMILLE"]]] },
    textesReecrits: ["B-n3-une"],
    dossier: "tiragesArbres64",
    appli: "App64gen61.tsx",
  },
  {
    id: "64gen62",
    copie: a62,
    original: o62,
    famille: (e) => (e.variante === "cible" ? (e.r1 === 0 ? "cible-disque" : "cible-couronne") : e.variante),
    gardees: ["cible-disque", "cible-couronne"],
    ecrans: { phases: phases62 as any, choix: () => false, diag: diag62 as any, champs: ui62.champs as any, solveur: solveur62, textes: [[ui62, ["situation", "consigneGlobale", "consigneGenerale", "libelle", "consigne", "champs", "reponse", "messageIllisible", "aide1", "aide2"]]] },
    dossier: "probabilitesGeometriques64",
    appli: "App64gen62.tsx",
  },
];

/** Retouches voulues de la copie, ramenées à l'original avant de comparer. */
function normaliser(t: string): string {
  return t
    .replace(/\(cours[^)]*\)/g, "(cours)")
    .replace(/la formule de « A ou B »|la relation d'inclusion-exclusion/g, "IE")
    .replace(/Probabilité de « A ou B » : |Relation d'inclusion-exclusion /g, "IE ")
    .replace(/probabilité de « A ou B »|inclusion-exclusion/g, "ie")
    .replace(/Formule d'addition|Probabilité de « A ou B »|Formule de « A ou B »|Inclusion-exclusion/g, "FA")
    .replace(/de la catégorie d'épreuves Ω|de l'univers/g, "OMEGA")
    .replace(/en comptant directement les issues|par dénombrement direct/g, "DENOMBRER")
    .replace(/Compte directement les issues de A ou B|Dénombre directement les issues communes/g, "DENOMBRER");
}

// Textes du code source des copies : aucun mot interdit hors commentaires.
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
  // Source.
  const fichiers = [path.join(RACINE, "src/entrainement/6e-4h", c.appli), ...lister(path.join(RACINE, "src/entrainement/6e-4h/generateurs64", c.dossier))];
  for (const f of fichiers) {
    const s = sourceSansCommentaires(f).replace(/!==?|!\(|!\w|!\[/g, "");
    for (const r of [/combinaison/i, /arrangement/i, /bayes/i, /espérance/i, /variable aléatoire/i, /binomial/i, /\(cours, point/, /Chapitre \d/, /inclusion-exclusion/i]) {
      // Identifiants de code (compterArrangements…) tolérés ; seuls les textes entre guillemets comptent.
      for (const m of s.matchAll(/"([^"\n]*)"|`([^`]*)`/g)) if (r.test((m[1] ?? m[2] ?? "").replace(/\$\{[^}]*\}/g, ""))) signaler(c.id, `${path.basename(f)} : texte « ${(m[1] ?? m[2]).slice(0, 90)} » (${r.source})`);
    }
  }
  const app = fs.readFileSync(path.join(RACINE, "src/entrainement/6e-4h", c.appli), "utf8");
  if (!/6e \(4h\) — Entraînement/.test(app) || !/>Probabilité<|"Probabilité"/.test(app)) signaler(c.id, "en-tête de l'appli");
  const vus: Record<string, number> = {};
  repartition[c.id] = {};
  niveaux[c.id] = {};
  const traiter = (x: any, quoi: string) => {
    const f = c.famille(x);
    vus[f] = (vus[f] ?? 0) + 1;
    if (!c.gardees.includes(f)) signaler(c.id, `${quoi} : famille retirée tirée : ${f}`);
    if (c.verdict) {
      const v = c.verdict(x);
      repartition[c.id][v] = (repartition[c.id][v] ?? 0) + 1;
    }
    if (c.id === "64gen60" && x.verdict !== verdictCalcule(x)) signaler(c.id, "verdict annoncé ≠ verdict recalculé");
    let s: Record<string, unknown>;
    try {
      s = sorties(c.copie, x);
    } catch (e) {
      return signaler(c.id, `${quoi} ${f} : exception ${(e as Error).message}`);
    }
    verifierKatex(c.id, s);
    interdits(c.id, json(s), `papier ${f}`);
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
    // ?code= libre.
    const z = genererAvecCode(decoderCode(encoderCode(1000 + g, null))!, c.copie.catalogueVariantes, c.copie.genererInstance, c.copie.genererInstanceAvecVariante);
    if (json(z) !== json(avecGraine(1000 + g, () => c.copie.genererInstance()))) inc("?code= libre ≠ graine directe (normal si le code mélange)");
    for (const l of c.libres ?? []) traiter(avecGraine(5000 + g, l), "libre appli");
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
      if (json(x) !== json(xo)) {
        signaler(c.id, `variante ${v.id}, graine ${g} : instance ≠ original`);
        continue;
      }
      inc("instances = original");
      if (c.textesReecrits?.includes(v.id)) continue;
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
