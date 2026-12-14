import type { AideEcran, ChampEcran, DefinitionEcrans, FormeEnsembleSolutions, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { decoderCases, FORME_VIDE, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { lettreEtape } from "../../../export/corrigeTableau";
import type { Q } from "./rationnel";
import { egalQ, estNulQ, fois, plus, q, qL, qT, Q0, valQ } from "./rationnel";
import type { Poly, Variable } from "./polynome";
import { coefficientsUneVariable, constanteDe, degre, differencePoly, formeAffine, LAMBDA, LIGNES, lirePoly, lireQ, MU, polyNul, produitPoly, constPoly, sommePoly, XYZ } from "./polynome";
import type { Mat } from "./matrices";
import { combinaisonL } from "./matrices";

/**
 * Socle des générateurs 56gen165–176 (5e (6h), « Géométrie analytique de l'espace », chantier GÉNÉRATEURS B du
 * 14/12/2026) : chaque exercice est une SUITE D'ÉTAPES décrites en données (`EtapeS`) — un écran par étape, sa consigne,
 * sa saisie (mode du socle d'écrans), sa vérification EXACTE (rationnels), ses deux aides, sa réponse et SON corrigé
 * « comme au tableau ». `definitionSysteme` en tire la `DefinitionEcrans` du socle (`AppEcransTrigo`) : écran, `?code=`,
 * papier (`commun56/adaptateurEcrans56.ts`) et corrigé lisent les MÊMES étapes (comme `communVectorielle/etapes.ts`).
 *
 * Saisies (façon du professeur, `.claude/rules/saisie-reponses.md`) — constructeurs de ce module :
 * - `saisieNombres` : un champ par nombre (« |A| = », « x = »…), fraction ⁄ décimal exacts, décimal proche d'une fraction
 *   refusé SANS tentative (A-1) ;
 * - `saisieChoix` : boutons, une tentative, jugé ✗ ⁄ ✓ (A-10) ;
 * - `saisieMatrice` : GRILLE de matrice, un champ par terme (mode `matrice`, `components/GrilleMatrice.tsx`) ;
 * - `saisieGauss` : opération « L₂ → … » tapée (aperçu KaTeX) + nouvelle ligne de la matrice (grille d'une ligne) ;
 * - `saisieEnsemble` : ensemble des solutions CONSTRUIT (mode `ensembleSolutions`), vérifié par SUBSTITUTION ;
 * - `saisieExpression` : expression en m (aperçu KaTeX), comparée exactement (polynômes) ;
 * - `saisieEquationPlan` : équation cartésienne tapée, juste à un facteur non nul près (aperçu KaTeX) ;
 * - `saisieListe` : « Aucune valeur ⁄ Au moins une valeur », un champ par valeur (A-8).
 */

export const FIN = " Cette saisie ne compte pas comme une tentative.";
export const ILLISIBLE_NOMBRE = `Nombre non reconnu : écris un nombre, par exemple −3, 13/7 ou 2,5.${FIN}`;

/** Ce que le socle lit d'une étape (mode, vérification, messages). */
export interface Saisie {
  mode: ModeEcran;
  diagnostiquer: (v: string[]) => StatutVerification[];
  piege?: (v: string[]) => string | null;
  illisible: string;
  approchee?: (v: string[]) => string | null;
  choix?: { bonne: string; explication: string };
}

export interface EtapeS extends Saisie {
  id: string;
  libelle: string;
  consigne: Frag[];
  consigneEcran?: Frag[];
  aide1: AideEcran;
  aide2: AideEcran | null;
  reponse: Frag[];
  recap: Frag[];
  /** Corrigé de l'étape (sans lettre : posée par `definitionSysteme`). */
  corrige: EtapeCorrection[];
}

/* ------------------------------------------------------------------------------------------------
 * Nombres
 * ---------------------------------------------------------------------------------------------- */

export interface ChampN {
  label: string;
  labelLatex: string;
  placeholder: string;
  attendu: Q | number;
  /** Erreurs typiques reconnues : valeur, message. */
  leurres?: [Q | number, string][];
}
const enQ = (x: Q | number): Q => (typeof x === "number" ? q(x) : x);

function estApprochee(texte: string, cible: Q): boolean {
  const t = (texte ?? "").trim().replace(/[−–—]/g, "-");
  if (!/^[-+]?\d+[.,]\d+$/.test(t) || cible.d === 1) return false;
  const v = Number(t.replace(",", "."));
  return Math.abs(v - valQ(cible)) < 0.05 * Math.max(1, Math.abs(valQ(cible))) && Math.abs(v - valQ(cible)) > 1e-12;
}

export function saisieNombres(champs: ChampN[], o: { enLigne?: boolean; illisible?: string } = {}): Saisie {
  return {
    mode: { type: "champs", champs: champs.map((c) => ({ label: c.label, labelLatex: c.labelLatex, placeholder: c.placeholder })), ...(o.enLigne ? { enLigne: true } : {}) },
    diagnostiquer: (v) =>
      champs.map((c, i) => {
        const x = lireQ(v[i] ?? "");
        if (!x) return "parse_error";
        return egalQ(x, enQ(c.attendu)) ? "correct" : "not_equivalent";
      }),
    piege: (v) => {
      for (let i = 0; i < champs.length; i++) {
        const x = lireQ(v[i] ?? "");
        if (!x || egalQ(x, enQ(champs[i].attendu))) continue;
        for (const [y, m] of champs[i].leurres ?? []) if (egalQ(x, enQ(y)) && !egalQ(enQ(y), enQ(champs[i].attendu))) return m;
        if (egalQ(x, q(-enQ(champs[i].attendu).n, enQ(champs[i].attendu).d))) return "Le signe est faux : refais attention aux produits de nombres négatifs.";
      }
      return null;
    },
    illisible: o.illisible ?? ILLISIBLE_NOMBRE,
    approchee: (v) => (champs.some((c, i) => estApprochee(v[i] ?? "", enQ(c.attendu))) ? `C'est une valeur approchée : on demande la valeur exacte (une fraction comme 7/3 si besoin).${FIN}` : null),
  };
}
export const champN = (labelLatex: string, attendu: Q | number, placeholder = "ex : 13/7", label?: string, leurres?: [Q | number, string][]): ChampN => ({
  label: label ?? labelLatex.replace(/[\\{}_^=]/g, "").trim(),
  labelLatex,
  placeholder,
  attendu,
  ...(leurres ? { leurres } : {}),
});

export const NEXISTE_PAS = "\u0003nexistepas";
/** « N'existe pas ⁄ Existe » puis le nombre (comme 5gen4) ; `attendu` null = n'existe pas. */
export function saisieExistence(c: Omit<ChampN, "attendu"> & { attendu: Q | number | null }, messageNon: string, messageOui: string): Saisie {
  return {
    mode: { type: "champs", champs: [{ label: c.label, labelLatex: c.labelLatex, placeholder: c.placeholder, saisie: { type: "existence", valeur: NEXISTE_PAS } }] },
    diagnostiquer: (v) => {
      if (v[0] === NEXISTE_PAS) return [c.attendu === null ? "correct" : "not_equivalent"];
      const x = lireQ(v[0] ?? "");
      if (!x) return ["parse_error"];
      return [c.attendu !== null && egalQ(x, enQ(c.attendu)) ? "correct" : "not_equivalent"];
    },
    piege: (v) => {
      if (v[0] === NEXISTE_PAS) return c.attendu === null ? null : messageNon;
      if (c.attendu === null) return messageOui;
      const x = lireQ(v[0] ?? "");
      if (!x) return null;
      for (const [y, m] of c.leurres ?? []) if (egalQ(x, enQ(y)) && !egalQ(enQ(y), enQ(c.attendu))) return m;
      return null;
    },
    illisible: `Nombre non reconnu : écris un nombre, par exemple −3, 13/7 ou 2,5, ou choisis « N'existe pas ».${FIN}`,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Choix
 * ---------------------------------------------------------------------------------------------- */

export function saisieChoix(options: OptionEcran[], bonne: string, explication: string, messages: Record<string, string> = {}): Saisie {
  return {
    mode: { type: "choix", options },
    diagnostiquer: (v) => [v[0] === bonne ? "correct" : "not_equivalent"],
    piege: (v) => (v[0] === bonne ? null : (messages[v[0]] ?? null)),
    illisible: "",
    choix: { bonne, explication },
  };
}
export const opt = (id: string, ...fragments: Frag[]): OptionEcran => ({ id, fragments });

/* ------------------------------------------------------------------------------------------------
 * Grille de matrice
 * ---------------------------------------------------------------------------------------------- */

export const AIDE_GRILLE = "Une case par nombre : un entier, une fraction comme 13/7 ou un décimal comme −2,5.";

export interface SpecMatrice {
  label: string;
  labelLatex?: string;
  attendu: (Q | number)[][];
  barre?: number;
  etiquettesLignes?: string[];
  nomsColonnes?: string[];
  /** Message ciblé d'après la grille lue (jamais sur une grille juste). */
  cible?: (lu: Q[][]) => string | null;
  illisible?: string;
}
export const ILLISIBLE_GRILLE = `Nombre non reconnu dans une case : écris un nombre dans chaque case, par exemple −3, 13/7 ou 2,5.${FIN}`;

export function lireGrille(texte: string, lignes: number, colonnes: number): Q[][] | null {
  const cases = decoderCases(texte);
  if (cases.length !== lignes * colonnes) return null;
  const v = cases.map((c) => lireQ(c));
  if (v.some((x) => x === null)) return null;
  return Array.from({ length: lignes }, (_, i) => v.slice(i * colonnes, (i + 1) * colonnes) as Q[]);
}
export function champMatrice(s: SpecMatrice): ChampEcran {
  const lignes = s.attendu.length;
  const colonnes = s.attendu[0].length;
  return {
    label: s.label,
    ...(s.labelLatex ? { labelLatex: s.labelLatex } : {}),
    placeholder: "",
    aideSaisie: AIDE_GRILLE,
    saisie: { type: "matrice", lignes, colonnes, ...(s.barre !== undefined ? { barre: s.barre } : {}), ...(s.etiquettesLignes ? { etiquettesLignes: s.etiquettesLignes } : {}), ...(s.nomsColonnes ? { nomsColonnes: s.nomsColonnes } : {}) },
  };
}
export const grilleEgale = (a: Q[][], b: (Q | number)[][]) => a.every((l, i) => l.every((x, j) => egalQ(x, enQ(b[i][j]))));
export function saisieMatrice(s: SpecMatrice): Saisie {
  const lignes = s.attendu.length;
  const colonnes = s.attendu[0].length;
  return {
    mode: { type: "champs", champs: [champMatrice(s)] },
    diagnostiquer: (v) => {
      const g = lireGrille(v[0] ?? "", lignes, colonnes);
      if (!g) return ["parse_error"];
      return [grilleEgale(g, s.attendu) ? "correct" : "not_equivalent"];
    },
    piege: (v) => {
      const g = lireGrille(v[0] ?? "", lignes, colonnes);
      if (!g || grilleEgale(g, s.attendu)) return null;
      const m = s.cible?.(g);
      if (m) return m;
      const fausses = g.flatMap((l, i) => l.map((x, j) => (egalQ(x, enQ(s.attendu[i][j])) ? null : [i, j]))).filter((x) => x !== null) as number[][];
      if (fausses.length === 1) return `Une seule case est fausse : celle de la ligne ${fausses[0][0] + 1}, colonne ${fausses[0][1] + 1}.`;
      return null;
    },
    illisible: s.illisible ?? ILLISIBLE_GRILLE,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Méthode de Gauss : opération + nouvelle ligne
 * ---------------------------------------------------------------------------------------------- */

export const NOMS_COLONNES_3 = ["coefficient de x", "coefficient de y", "coefficient de z", "terme indépendant"];
export const NOMS_COLONNES_2 = ["coefficient de x", "coefficient de y", "terme indépendant"];
const NOM_COL = (n: number, j: number) => (j === n ? "le terme indépendant" : `le coefficient de ${["x", "y", "z", "t"][j]}`);

export interface SpecGauss {
  /** Matrice AVANT l'opération (p × (n + 1)). */
  M: Mat;
  cible: number;
  partenaire: number;
  colonne: number;
  /** Exemple de l'opération (lisible et FAUX pour cette instance). */
  exempleOp: string;
}
export const ILLISIBLE_OPERATION = (ex: string) =>
  `Opération non reconnue : écris une combinaison des lignes, par exemple ${ex} (L2 pour L₂).${FIN}`;

/** Opération lue : coefficients de L1, L2, L3 (`null` : illisible). */
export function lireOperation(texte: string): Q[] | null {
  let t = (texte ?? "").trim();
  const k = Math.max(t.lastIndexOf("→"), t.lastIndexOf("←"), t.lastIndexOf("->") >= 0 ? t.lastIndexOf("->") + 1 : -1, t.lastIndexOf("<-") >= 0 ? t.lastIndexOf("<-") + 1 : -1, t.lastIndexOf("="));
  if (k >= 0) t = t.slice(k + 1);
  const p = lirePoly(t, LIGNES);
  if (!p) return null;
  const f = formeAffine(p, ["L1", "L2", "L3"]);
  if (!f || !estNulQ(f.constante)) return null;
  return f.coefs;
}
/** Nouvelle ligne pour l'opération lue (α·L_cible + β·L_partenaire, les autres coefficients sont nuls). */
export const ligneDeOperation = (M: Mat, c: Q[]): Q[] => M[0].map((_, j) => M.reduce((s, l, i) => plus(s, fois(c[i] ?? Q0, q(l[j]))), Q0));

export function etatOperation(s: SpecGauss, c: Q[]): "ok" | "alphaNul" | "autreLigne" | "nAnnulePas" {
  if (c.some((x, i) => i !== s.cible && i !== s.partenaire && !estNulQ(x))) return "autreLigne";
  if (estNulQ(c[s.cible])) return "alphaNul";
  const t = plus(fois(c[s.cible], q(s.M[s.cible][s.colonne])), fois(c[s.partenaire], q(s.M[s.partenaire][s.colonne])));
  return estNulQ(t) ? "ok" : "nAnnulePas";
}

export function saisieGauss(s: SpecGauss): Saisie {
  const n = s.M[0].length - 1;
  const L = (k: number) => `L_{${k + 1}}`;
  const LT = (k: number) => `L${"₁₂₃"[k]}`;
  const champs: ChampEcran[] = [
    {
      label: `Opération sur ${LT(s.cible)}`,
      labelLatex: `${L(s.cible)}\\leftarrow`,
      placeholder: `ex : ${s.exempleOp}`,
      aideSaisie: `Saisie : L2 pour L₂, par exemple 3L2 − 2L1 (le « ${LT(s.cible)} ← » est déjà écrit).`,
      apercuLatex: (t) => {
        const c = lireOperation(t);
        return c ? `${L(s.cible)}\\leftarrow ${combinaisonL(c, [0, 1, 2].map(L))}` : null;
      },
    },
    {
      label: `Nouvelle ligne ${LT(s.cible)}`,
      labelLatex: `\\text{nouvelle } ${L(s.cible)}\\,:`,
      placeholder: "",
      aideSaisie: AIDE_GRILLE,
      saisie: { type: "matrice", lignes: 1, colonnes: n + 1, barre: n, nomsColonnes: n === 3 ? NOMS_COLONNES_3 : NOMS_COLONNES_2 },
    },
  ];
  const diag = (v: string[]): StatutVerification[] => {
    const c = lireOperation(v[0] ?? "");
    const g = lireGrille(v[1] ?? "", 1, n + 1);
    if (!c || !g) return [c ? "correct" : "parse_error", g ? "correct" : "parse_error"];
    const okOp = etatOperation(s, c) === "ok";
    const attendu = ligneDeOperation(s.M, c);
    const okLigne = g[0].every((x, j) => egalQ(x, attendu[j]));
    return [okOp ? "correct" : "not_equivalent", okLigne ? "correct" : "not_equivalent"];
  };
  return {
    mode: { type: "champs", champs },
    diagnostiquer: diag,
    piege: (v) => {
      const c = lireOperation(v[0] ?? "");
      const g = lireGrille(v[1] ?? "", 1, n + 1);
      if (!c || !g) return null;
      const e = etatOperation(s, c);
      if (e === "autreLigne") return `Combine seulement ${LT(s.cible)} et ${LT(s.partenaire)}, comme demandé.`;
      if (e === "alphaNul") return `Le coefficient de ${LT(s.cible)} ne peut pas être 0 : on remplacerait ${LT(s.cible)} par un multiple de ${LT(s.partenaire)} et on perdrait une équation.`;
      const attendu = ligneDeOperation(s.M, c);
      if (e === "nAnnulePas") return `Avec cette opération, ${NOM_COL(n, s.colonne)} de la nouvelle ligne vaut ${qT(attendu[s.colonne])}, pas 0 : choisis les deux nombres pour que ce terme disparaisse.`;
      const fausses = g[0].map((x, j) => (egalQ(x, attendu[j]) ? -1 : j)).filter((j) => j >= 0);
      if (fausses.length === 1 && fausses[0] === n) return "L'opération est juste, mais le terme indépendant est faux : on applique aussi l'opération au membre de droite.";
      if (fausses.length >= 1) return `L'opération est juste, mais la nouvelle ligne ne lui correspond pas : refais le calcul pour ${NOM_COL(n, fausses[0])}${fausses.length > 1 ? " (et les autres cases fausses)" : ""}.`;
      return null;
    },
    illisible: ILLISIBLE_OPERATION(s.exempleOp),
  };
}

/** Exemple d'opération lisible et FAUX pour cette instance (« 5L2 − 7L1 », sinon « 4L2 + 9L1 »). */
export function exempleOperation(s: Omit<SpecGauss, "exempleOp">): string {
  const essais: [number, number][] = [
    [5, -7],
    [4, 9],
    [7, 11],
  ];
  for (const [a, b] of essais) {
    const c = [Q0, Q0, Q0];
    c[s.cible] = q(a);
    c[s.partenaire] = q(b);
    if (etatOperation({ ...s, exempleOp: "" }, c) !== "ok") return `${a}L${s.cible + 1} ${b < 0 ? "−" : "+"} ${Math.abs(b)}L${s.partenaire + 1}`;
  }
  return `2L${s.cible + 1} + 13L${s.partenaire + 1}`;
}

/* ------------------------------------------------------------------------------------------------
 * Ensemble des solutions (construit, vérifié par substitution)
 * ---------------------------------------------------------------------------------------------- */

export const AIDE_ENSEMBLE = "Saisie : λ peut s'écrire lambda (ou l), μ peut s'écrire mu ; par exemple 7 − 13lambda.";
export interface SpecEnsemble {
  A: Mat;
  b: number[];
  vars: string[];
  /** Nature attendue (« unique », « vide », « droite », « plan »). */
  nature: "unique" | "vide" | "droite" | "plan";
  formes?: FormeEnsembleSolutions[];
}

/** Affine en λ, μ → KaTeX (« 6\lambda-1 », « -\tfrac{2}{3}\lambda+\mu+2 »). */
export function affineL(p: Poly): string {
  const f = formeAffine(p, ["λ", "μ"]);
  if (!f) return "?";
  let s = "";
  for (const [c, v] of [
    [f.coefs[0], "\\lambda"],
    [f.coefs[1], "\\mu"],
    [f.constante, ""],
  ] as [Q, string][]) {
    if (estNulQ(c)) continue;
    const neg = c.n < 0;
    const abs = q(Math.abs(c.n), c.d);
    const coef = abs.n === 1 && abs.d === 1 && v !== "" ? "" : qL(abs, true);
    s += `${neg ? "-" : s === "" ? "" : "+"}${coef}${v}`;
  }
  return s === "" ? "0" : s;
}
export function ensembleL(forme: FormeEnsembleSolutions, p: Poly[]): string {
  if (forme === "vide") return "S=\\varnothing";
  const t = `\\left(${p.map(affineL).join("\\,;\\,")}\\right)`;
  if (forme === "unique") return `S=\\left\\{${t}\\right\\}`;
  return `S=\\left\\{${t}\\;\\middle|\\;${forme === "lambda" ? "\\lambda\\in\\mathbb{R}" : "\\lambda,\\mu\\in\\mathbb{R}"}\\right\\}`;
}
const varsForme = (f: FormeEnsembleSolutions): Variable[] => (f === "lambda" ? [LAMBDA] : f === "lambdaMu" ? [LAMBDA, MU] : []);
const FORMES: FormeEnsembleSolutions[] = ["unique", "vide", "lambda", "lambdaMu"];

/** Lecture de la chaîne transmise : forme et polynômes (`null` : illisible). */
export function lireEnsemble(texte: string, n: number): { forme: FormeEnsembleSolutions; p: Poly[] } | null {
  if (texte === FORME_VIDE) return { forme: "vide", p: [] };
  const [f, ...champs] = decoderCases(texte);
  if (!FORMES.includes(f as FormeEnsembleSolutions) || champs.length !== n) return null;
  const forme = f as FormeEnsembleSolutions;
  const p = champs.map((c) => lirePoly(c, varsForme(forme)));
  if (p.some((x) => !x || degre(x) > 1)) return null;
  return { forme, p: p as Poly[] };
}
/** Équations non vérifiées (indices) par la paramétrisation lue. */
export function equationsFausses(A: Mat, b: number[], p: Poly[]): number[] {
  return A.map((l, i) => {
    let s: Poly = constPoly(q(-b[i]));
    l.forEach((a, j) => (s = sommePoly(s, produitPoly(constPoly(q(a)), p[j]))));
    return polyNul(s) ? -1 : i;
  }).filter((i) => i >= 0);
}
/** Directions (coefficients de λ, de μ) d'une paramétrisation affine. */
export function directionsDe(p: Poly[]): Q[][] {
  return ["λ", "μ"].map((v) => p.map((x) => formeAffine(x, ["λ", "μ"])?.coefs[v === "λ" ? 0 : 1] ?? Q0));
}
const rangVecteurs = (u: Q[][]): number => {
  const non = u.filter((v) => v.some((x) => !estNulQ(x)));
  if (non.length === 0) return 0;
  if (non.length === 1) return 1;
  const [a, b] = non;
  // Colinéaires ⇔ tous les mineurs 2 × 2 nuls.
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (!estNulQ(differencePoly(constPoly(fois(a[i], b[j])), constPoly(fois(a[j], b[i]))).get("") ?? Q0)) return 2;
  return 1;
};

export type VerdictEnsemble = "juste" | "forme" | "equation" | "constante" | "degenere";
export function jugerEnsemble(s: SpecEnsemble, forme: FormeEnsembleSolutions, p: Poly[]): { verdict: VerdictEnsemble; eq?: number } {
  const attendue: FormeEnsembleSolutions = s.nature === "unique" ? "unique" : s.nature === "vide" ? "vide" : s.nature === "droite" ? "lambda" : "lambdaMu";
  if (forme !== attendue) return { verdict: "forme" };
  if (forme === "vide") return { verdict: "juste" };
  const f = equationsFausses(s.A, s.b, p);
  if (f.length) return { verdict: "equation", eq: f[0] };
  if (forme === "unique") return { verdict: "juste" };
  const r = rangVecteurs(forme === "lambda" ? [directionsDe(p)[0]] : directionsDe(p));
  if (r === 0) return { verdict: "constante" };
  if (forme === "lambdaMu" && r < 2) return { verdict: "degenere" };
  return { verdict: "juste" };
}

export function saisieEnsemble(s: SpecEnsemble): Saisie {
  const n = s.vars.length;
  const formes = s.formes ?? (n === 2 ? (["unique", "vide", "lambda"] as FormeEnsembleSolutions[]) : FORMES);
  const champ: ChampEcran = {
    label: "Ensemble des solutions",
    placeholder: "ex : 13/7",
    saisie: {
      type: "ensembleSolutions",
      inconnues: s.vars,
      formes,
      placeholders: { unique: "ex : 13/7", lambda: "ex : 7 − 13λ", lambdaMu: "ex : 7 − 13λ + μ" },
      apercu: (forme, champs) => {
        const p = champs.map((c) => lirePoly(c, varsForme(forme)));
        return p.some((x) => !x || degre(x) > 1) ? null : ensembleL(forme, p as Poly[]);
      },
      aideSaisie: AIDE_ENSEMBLE,
    },
  };
  return {
    mode: { type: "champs", champs: [champ] },
    diagnostiquer: (v) => {
      const e = lireEnsemble(v[0] ?? "", n);
      if (!e) return ["parse_error"];
      return [jugerEnsemble(s, e.forme, e.p).verdict === "juste" ? "correct" : "not_equivalent"];
    },
    piege: (v) => {
      const e = lireEnsemble(v[0] ?? "", n);
      if (!e) return null;
      const j = jugerEnsemble(s, e.forme, e.p);
      const triplet = n === 2 ? "couple" : "triplet";
      switch (j.verdict) {
        case "juste":
          return null;
        case "equation":
          return `Ta réponse ne vérifie pas l'équation n° ${(j.eq ?? 0) + 1} du système : remplace ${n === 2 ? "x et y" : "x, y et z"} dans cette équation pour le voir.`;
        case "constante":
          return "Tes expressions ne dépendent pas de λ : elles donnent un seul point, pas une infinité de solutions.";
        case "degenere":
          return "Avec ces expressions, λ et μ ne donnent qu'une droite : il faut deux inconnues libres indépendantes (pose par exemple y = λ et z = μ).";
        case "forme":
          if (s.nature === "vide") return "Regarde la matrice échelonnée : une ligne « 0 = un nombre non nul » est une équation impossible.";
          if (e.forme === "vide") return "Le système a des solutions : une ligne « 0 = 0 » est toujours vraie, elle ne rend pas le système impossible.";
          if (s.nature === "unique") return `Aucune inconnue n'est libre : chaque inconnue est fixée par une équation, il y a un seul ${triplet}.`;
          if (s.nature === "droite") return "Une équation a disparu (« 0 = 0 ») : une inconnue est libre, pose-la égale à λ.";
          return "Il ne reste qu'une équation utile : deux inconnues sont libres (λ et μ).";
        default:
          return null;
      }
    },
    illisible: `Expression non reconnue : écris un nombre${n === 2 ? "" : ""} ou une expression en λ (et μ) dans chaque case, par exemple 13/7 ou 7 − 13λ (λ s'écrit aussi lambda, μ s'écrit mu).${FIN}`,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Expression en m (polynôme), équation de plan, liste de valeurs
 * ---------------------------------------------------------------------------------------------- */

/** Polynôme en une lettre (coefficients du degré 0 au degré n) → KaTeX (« -2m^{2}+3m-1 »). */
export function polyUneL(c: Q[], lettre: string): string {
  let s = "";
  for (let d = c.length - 1; d >= 0; d--) {
    const a = c[d];
    if (!a || estNulQ(a)) continue;
    const neg = a.n < 0;
    const abs = q(Math.abs(a.n), a.d);
    const coef = d === 0 || !(abs.n === 1 && abs.d === 1) ? qL(abs, true) : "";
    const lit = d === 0 ? "" : d === 1 ? lettre : `${lettre}^{${d}}`;
    s += `${neg ? "-" : s === "" ? "" : "+"}${coef}${lit}`;
  }
  return s === "" ? "0" : s;
}

export function saisieExpressionM(labelLatex: string, label: string, attendu: Q[], placeholder: string, leurres: [Q[], string][] = []): Saisie {
  const lire = (t: string) => {
    const p = lirePoly(t, [{ nom: "m", alias: [] }]);
    return p ? coefficientsUneVariable(p, "m") : null;
  };
  const egal = (a: Q[], b: Q[]) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => egalQ(a[i] ?? Q0, b[i] ?? Q0)).every(Boolean);
  return {
    mode: { type: "champs", champs: [{ label, labelLatex, placeholder, apercuLatex: (t) => { const c = lire(t); return c ? `${labelLatex}${polyUneL(c, "m")}` : null; } }] },
    diagnostiquer: (v) => {
      const c = lire(v[0] ?? "");
      if (!c) return ["parse_error"];
      return [egal(c, attendu) ? "correct" : "not_equivalent"];
    },
    piege: (v) => {
      const c = lire(v[0] ?? "");
      if (!c || egal(c, attendu)) return null;
      for (const [l, m] of leurres) if (egal(c, l)) return m;
      if (egal(c, attendu.map((x) => q(-x.n, x.d)))) return "Le signe est faux : refais attention au « − » des produits montants (ou du cofacteur).";
      return null;
    },
    illisible: `Expression non reconnue : écris une expression en m, par exemple ${placeholder.replace(/^ex : /, "")} (^ pour une puissance).${FIN}`,
  };
}

/** Équation de plan lue : [a, b, c, d] de ax + by + cz = d (`null` : illisible). */
export function lireEquationPlan(texte: string): Q[] | null {
  const t = (texte ?? "").replace(/^\s*[a-zA-Zα-ωπ]+\s*(≡|:)\s*/, "");
  const morceaux = t.split("=");
  if (morceaux.length !== 2) return null;
  const g = lirePoly(morceaux[0], XYZ);
  const dr = lirePoly(morceaux[1], XYZ);
  if (!g || !dr) return null;
  const f = formeAffine(differencePoly(g, dr), ["x", "y", "z"]);
  if (!f) return null;
  return [...f.coefs, q(-f.constante.n, f.constante.d)];
}
export function proportionnels(a: Q[], b: Q[]): boolean {
  const k = a.findIndex((x) => !estNulQ(x));
  if (k < 0 || estNulQ(b[k])) return false;
  // a = r·b avec r = a_k ⁄ b_k.
  return a.every((x, i) => egalQ(fois(x, b[k]), fois(b[i], a[k])));
}
export function saisieEquationPlan(attendu: Q[], placeholder: string, leurres: [Q[], string][] = []): Saisie {
  return {
    mode: {
      type: "champs",
      champs: [
        {
          label: "Équation cartésienne du plan",
          labelLatex: "\\pi\\equiv",
          placeholder,
          apercuLatex: (t) => {
            const e = lireEquationPlan(t);
            return e ? `\\pi\\equiv ${combinaisonL(e.slice(0, 3), ["x", "y", "z"])}=${qL(e[3], true)}` : null;
          },
        },
      ],
    },
    diagnostiquer: (v) => {
      const e = lireEquationPlan(v[0] ?? "");
      if (!e || e.slice(0, 3).every((x) => estNulQ(x))) return ["parse_error"];
      return [proportionnels(e, attendu) ? "correct" : "not_equivalent"];
    },
    piege: (v) => {
      const e = lireEquationPlan(v[0] ?? "");
      if (!e || proportionnels(e, attendu)) return null;
      for (const [l, m] of leurres) if (proportionnels(e, l)) return m;
      if (proportionnels(e.slice(0, 3), attendu.slice(0, 3))) return "Les coefficients de x, y et z conviennent, mais le membre de droite est faux : remplace x, y, z par les coordonnées du point connu.";
      return null;
    },
    illisible: `Équation non reconnue : écris une équation en x, y et z avec un signe « = », par exemple ${placeholder.replace(/^ex : /, "")}.${FIN}`,
  };
}

export const AUCUNE = "\u0003aucune";
export function saisieListe(lettre: string, attendu: Q[], placeholder: string, leurres: [Q[], string][] = []): Saisie {
  const lire = (t: string) => {
    const m = t.split(";").map((x) => x.trim()).filter((x) => x !== "");
    if (!m.length) return null;
    const v = m.map((x) => lireQ(x));
    return v.some((x) => !x) ? null : (v as Q[]);
  };
  const memes = (a: Q[], b: Q[]) => a.length === b.length && a.every((x) => b.some((y) => egalQ(x, y))) && b.every((x) => a.some((y) => egalQ(x, y)));
  return {
    mode: {
      type: "champs",
      champs: [
        {
          label: `Valeurs de ${lettre}`,
          labelLatex: `${lettre}=`,
          placeholder,
          saisie: { type: "liste", ajouter: "+ Ajouter une valeur", etiquette: (i, n) => (n === 1 ? `${lettre}=` : `${lettre}_{${i + 1}}=`), aucune: { libelle: "Aucune valeur", auMoinsUne: "Au moins une valeur", valeur: AUCUNE } },
        },
      ],
    },
    diagnostiquer: (v) => {
      if (v[0] === AUCUNE) return [attendu.length === 0 ? "correct" : "not_equivalent"];
      const x = lire(v[0] ?? "");
      if (!x) return ["parse_error"];
      return [memes(x, attendu) ? "correct" : "not_equivalent"];
    },
    piege: (v) => {
      if (v[0] === AUCUNE) return null;
      const x = lire(v[0] ?? "");
      if (!x || memes(x, attendu)) return null;
      for (const [l, m] of leurres) if (memes(x, l)) return m;
      if (x.length < attendu.length && x.every((y) => attendu.some((z) => egalQ(y, z)))) return "Il manque une valeur : vérifie toutes les solutions de l'équation.";
      return null;
    },
    illisible: `Valeur non reconnue : écris chaque valeur de ${lettre} dans sa case, par exemple −3, 13/7 ou 2,5.${FIN}`,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Définition du socle d'écrans
 * ---------------------------------------------------------------------------------------------- */

export interface OptionsDefinitionS<E> {
  etapes: (e: E) => EtapeS[];
  consigneGenerale: (e: E) => Frag[];
  figure?: (e: E) => string | null;
  apercuEnonce?: (e: E) => Frag[];
}
const CACHE = new WeakMap<object, EtapeS[]>();

export function definitionSysteme<E extends object>(o: OptionsDefinitionS<E>): DefinitionEcrans<E, string> {
  const etapes = (e: E): EtapeS[] => {
    let r = CACHE.get(e);
    if (!r) {
      r = o.etapes(e);
      CACHE.set(e, r);
    }
    return r;
  };
  const et = (e: E, p: string): EtapeS => etapes(e).find((x) => x.id === p) ?? etapes(e)[0];
  return {
    phases: (e) => etapes(e).map((x) => x.id),
    estChoix: (e, p) => et(e, p).mode.type === "choix",
    mode: (e, p) => et(e, p).mode,
    libelle: (e, p) => et(e, p).libelle,
    consigneGenerale: o.consigneGenerale,
    figure: (e) => o.figure?.(e) ?? null,
    consigne: (e, p) => et(e, p).consigne,
    consigneEcran: (e, p) => et(e, p).consigneEcran ?? et(e, p).consigne,
    approchee: (e, p, v) => et(e, p).approchee?.(v) ?? null,
    aide1: (e, p) => et(e, p).aide1,
    aide2: (e, p) => et(e, p).aide2,
    aidesChoixDeuxNiveaux: true,
    diagnostiquer: (e, p, v) => et(e, p).diagnostiquer(v),
    piege: (e, p, v) => {
      const m = et(e, p).piege?.(v);
      return m ? [tx(m)] : null;
    },
    piegeChoixRevele: true,
    bonneOption: (e, p) => et(e, p).choix?.bonne ?? "",
    explicationChoix: (e, p) => et(e, p).choix?.explication ?? "",
    messageIllisible: (e, p) => et(e, p).illisible,
    reponseAttendue: (e, p) => et(e, p).reponse,
    recap: (e, p) => et(e, p).recap,
    correction: (e) => etapes(e).flatMap((x, i) => x.corrige.map((c) => ({ ...c, sousQuestion: lettreEtape(i) }))),
    ...(o.apercuEnonce ? { apercuEnonce: o.apercuEnonce } : {}),
  };
}

export { constanteDe, lireQ };
