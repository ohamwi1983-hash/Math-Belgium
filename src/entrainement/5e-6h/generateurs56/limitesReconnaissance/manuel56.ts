import type { AideEcran, DefinitionEcrans, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection, ProfilInstance } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { limL, pointC, polyL, polyV } from "../../../5e-4h/ui5e/ecrituresLimitesLotG";
import { lireLimite } from "../../../5e-4h/moteur5e/lectureLimitesLotG";
import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, entier, fracL, lireFonction56, melanger, memesFonctions56, POINTS56, statutLimite56, statutValeur56, st } from "../outilsLimites56";

/**
 * 56gen57, variante AJOUTÉE EN FIN de catalogue « Fonctions du manuel 5e (6h) » (chantier D1 « Limites et
 * asymptotes », 04/12/2026) : limite d'un polynôme ou d'une fonction rationnelle EN UN RÉEL (manuel :
 * synthèses 15 et 16, exploration 16, exercices 9 b, 17 série 2 et série 7 a). Cas : polynôme (f(a)) ;
 * rationnelle définie en a ; forme k ⁄ 0 (racine simple, double, ou 1 ⁄ (x − a)ⁿ, n pair ou impair) ; forme
 * 0 ⁄ 0 simple, double simplification ((x³ + 2x² − x − 2) ⁄ (x² + x − 2)), dénominateur (x − a)(x² + m)
 * (x³ − x² + x − 1). Écrans : remplacer x par a (numérateur, dénominateur) ; nature (choix jugé) ; fraction
 * simplifiée (0 ⁄ 0 seulement) ; limite (une valeur, ou à gauche et à droite pour k ⁄ 0).
 */

export type CasManuel = "polynome" | "reel" | "k0" | "puissance" | "zero" | "double" | "facteurCarre";
export type PhaseManuel = "substitution" | "nature" | "simplifiee" | "limite";
type Nature = "remplacer" | "k0" | "00" | "infini";

export interface ExerciceLimiteManuel {
  famille56: "limitesManuel";
  cas: CasManuel;
  /** Coefficients du plus haut degré au plus bas. */
  N: number[];
  D: number[];
  a: number;
  /** Écriture affichée de f(x) (parfois factorisée au dénominateur, comme dans le manuel). */
  fL: string;
  /** Fraction simplifiée (0 ⁄ 0) : numérateur, dénominateur. */
  sN?: number[];
  sD?: number[];
  /** Facteur commun (0 ⁄ 0) en LaTeX : « (x-1) » ou « (x-1)(x+2) ». */
  commun?: string;
  /** Écritures factorisées (0 ⁄ 0). */
  NfL?: string;
  DfL?: string;
  ordre: number[];
  /** Instance reprise telle quelle du manuel (exercice). */
  source?: string;
}

export const CATALOGUE_MANUEL = [{ id: "manuel", label: "Fonctions du manuel 5e (6h) : polynôme, k/0, 0/0 (double simplification)" }];

export function estLimiteManuel(x: unknown): x is ExerciceLimiteManuel {
  return !!x && (x as ExerciceLimiteManuel).famille56 === "limitesManuel";
}

// ============================================================================
// Polynômes (coefficients décroissants).
// ============================================================================

function mul(p: number[], q: number[]): number[] {
  const r = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (r[i + j] += a * b)));
  return r;
}
const lin = (a: number) => [1, -a];
/** « (x-2) », « (x+3) », « x ». */
const facL = (a: number) => (a === 0 ? "x" : `(x${a > 0 ? "-" : "+"}${Math.abs(a)})`);
const facNuL = (a: number) => (a === 0 ? "x" : `x${a > 0 ? "-" : "+"}${Math.abs(a)}`);
const nature = (e: ExerciceLimiteManuel): Nature => {
  if (e.cas === "polynome" || e.cas === "reel") return "remplacer";
  if (e.cas === "k0" || e.cas === "puissance") return "k0";
  return "00";
};
const estPoly = (e: ExerciceLimiteManuel) => e.cas === "polynome";

/** Profil de la variante « manuel » : cas particulier `polynome` (audit « exercices bidons », décision du professeur du 10/12/2026) — limite d'un polynôme, on remplace x
 * (corrigé d'une ligne). */
export function profilLimiteManuel(e: ExerciceLimiteManuel): ProfilInstance {
  return { casParticulier: estPoly(e) ? "polynome" : null, forme: `manuel-${e.cas}` };
}
const NA = (e: ExerciceLimiteManuel) => polyV(e.N, e.a);
const DA = (e: ExerciceLimiteManuel) => polyV(e.D, e.a);
const f = (e: ExerciceLimiteManuel) => (x: number) => polyV(e.N, x) / polyV(e.D, x);

/** Limite (nature « remplacer » ou 0 ⁄ 0). */
function limite(e: ExerciceLimiteManuel): number {
  if (nature(e) === "remplacer") return NA(e) / DA(e);
  return polyV(e.sN!, e.a) / polyV(e.sD!, e.a);
}
function limiteFracL(e: ExerciceLimiteManuel): string {
  if (nature(e) === "remplacer") return fracL(NA(e), DA(e));
  return fracL(polyV(e.sN!, e.a), polyV(e.sD!, e.a));
}
/** Signes à gauche et à droite (forme k ⁄ 0) : par valeurs très proches. */
function cotes(e: ExerciceLimiteManuel): [number, number] {
  const h = 1e-3;
  return [Math.sign(f(e)(e.a - h)), Math.sign(f(e)(e.a + h))];
}

// ============================================================================
// Tirages.
// ============================================================================

function nonNul(a: number, b: number): number {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
}

function tirerCas(cas: CasManuel): ExerciceLimiteManuel {
  const ordre = melanger([0, 1, 2, 3]);
  const base = { famille56: "limitesManuel" as const, ordre };
  for (;;) {
    switch (cas) {
      case "polynome": {
        // 7x³ − 5x + 2 (synthèse 15) ou un polynôme du troisième degré tiré.
        if (Math.random() < 0.25) {
          const a = choisir([-2, -1, 1, 2]);
          return { ...base, cas, N: [7, 0, -5, 2], D: [1], a, fL: "7x^3-5x+2", source: "synthèse 15" };
        }
        const N = [choisir([1, 2, -1, -2, 3]), entier(-4, 4), entier(-5, 5), entier(-6, 6)];
        const a = nonNul(-3, 3);
        return { ...base, cas, N, D: [1], a, fL: polyL(N) };
      }
      case "reel": {
        if (Math.random() < 0.25) return { ...base, cas, N: [1, 0, -5], D: [1, -2], a: 4, fL: "\\dfrac{x^2-5}{x-2}", source: "synthèse 16" };
        const N = [1, entier(-5, 5), entier(-6, 6)];
        const d = nonNul(-4, 4);
        const a = nonNul(-3, 3);
        if (a === d || polyV(N, a) === 0) continue;
        const D = lin(d);
        return { ...base, cas, N, D, a, fL: `\\dfrac{${polyL(N)}}{${polyL(D)}}` };
      }
      case "k0": {
        if (Math.random() < 0.25) return { ...base, cas, N: [3, 7, 5], D: [1, -2, -3], a: -1, fL: "\\dfrac{3x^2+7x+5}{x^2-2x-3}", source: "exercice 9 b" };
        const a = nonNul(-3, 3);
        const e2 = nonNul(-4, 4);
        const N = [choisir([1, 2, 3, -1, -2]), entier(-5, 5), entier(-6, 6)];
        if (polyV(N, a) === 0) continue;
        const double = Math.random() < 0.4;
        const D = double ? mul(lin(a), lin(a)) : mul(lin(a), lin(e2));
        if (!double && (e2 === a || polyV(N, e2) === 0)) continue;
        return { ...base, cas, N, D, a, fL: `\\dfrac{${polyL(N)}}{${polyL(D)}}` };
      }
      case "puissance": {
        const a = nonNul(-3, 3);
        const n = choisir([1, 2, 3, 4]);
        const k = choisir([1, 2, 3, 5, -1, -2, -3]);
        let D = [1];
        for (let i = 0; i < n; i++) D = mul(D, lin(a));
        return { ...base, cas, N: [k], D, a, fL: `\\dfrac{${k}}{${n > 1 ? `${facL(a)}^{${n}}` : facNuL(a)}}` };
      }
      case "zero": {
        if (Math.random() < 0.25) {
          return Math.random() < 0.5
            ? { ...base, cas, N: [3, -5, -2], D: [1, -5, 6], a: 2, fL: "\\dfrac{3x^2-5x-2}{x^2-5x+6}", sN: [3, 1], sD: [1, -3], commun: "(x-2)", NfL: "(x-2)(3x+1)", DfL: "(x-2)(x-3)", source: "exercice 9 b" }
            : { ...base, cas, N: [1, 0, -9], D: [1, 3], a: -3, fL: "\\dfrac{x^2-9}{x+3}", sN: [1, -3], sD: [1], commun: "(x+3)", NfL: "(x+3)(x-3)", DfL: "(x+3)", source: "synthèse 16" };
        }
        const a = nonNul(-3, 3);
        const p = choisir([1, 2, 3, -1, -2]);
        const q = entier(-5, 5);
        const e2 = nonNul(-4, 4);
        if (e2 === a || p * a + q === 0 || p * e2 + q === 0) continue;
        const sN = [p, q];
        const sD = lin(e2);
        return { ...base, cas, N: mul(lin(a), sN), D: mul(lin(a), sD), a, fL: `\\dfrac{${polyL(mul(lin(a), sN))}}{${polyL(mul(lin(a), sD))}}`, sN, sD, commun: facL(a), NfL: `${facL(a)}(${polyL(sN)})`, DfL: `${facL(a)}(${polyL(sD)})` };
      }
      case "double": {
        // (x³ + 2x² − x − 2) ⁄ (x² + x − 2) = (x − 1)(x + 1)(x + 2) ⁄ ((x − 1)(x + 2)) (exercice 17, série 7 a).
        if (Math.random() < 0.3) {
          const a = choisir([1, -2]);
          return { ...base, cas, N: [1, 2, -1, -2], D: [1, 1, -2], a, fL: "\\dfrac{x^3+2x^2-x-2}{x^2+x-2}", sN: [1, 1], sD: [1], commun: "(x-1)(x+2)", NfL: "(x-1)(x+2)(x+1)", DfL: "(x-1)(x+2)", source: "exercice 17, série 7" };
        }
        const r1 = nonNul(-3, 3);
        const r2 = nonNul(-3, 3);
        const c = entier(-4, 4);
        if (r1 === r2 || -c === r1 || -c === r2) continue;
        const a = choisir([r1, r2]);
        const sN = [1, c];
        const commun = mul(lin(r1), lin(r2));
        return { ...base, cas, N: mul(commun, sN), D: commun, a, fL: `\\dfrac{${polyL(mul(commun, sN))}}{${polyL(commun)}}`, sN, sD: [1], commun: `${facL(r1)}${facL(r2)}`, NfL: `${facL(r1)}${facL(r2)}(${polyL(sN)})`, DfL: `${facL(r1)}${facL(r2)}` };
      }
      case "facteurCarre": {
        // (x² + x − 2) ⁄ (x³ − x² + x − 1) = (x − 1)(x + 2) ⁄ ((x − 1)(x² + 1)) (exercice 9 b).
        if (Math.random() < 0.3) return { ...base, cas, N: [1, 1, -2], D: [1, -1, 1, -1], a: 1, fL: "\\dfrac{x^2+x-2}{x^3-x^2+x-1}", sN: [1, 2], sD: [1, 0, 1], commun: "(x-1)", NfL: "(x-1)(x+2)", DfL: "(x-1)(x^2+1)", source: "exercice 9 b" };
        const a = nonNul(-2, 3);
        const m = choisir([1, 2, 3, 4]);
        const c = entier(-4, 4);
        if (a + c === 0) continue;
        const sN = [1, c];
        const sD = [1, 0, m];
        return { ...base, cas, N: mul(lin(a), sN), D: mul(lin(a), sD), a, fL: `\\dfrac{${polyL(mul(lin(a), sN))}}{${polyL(mul(lin(a), sD))}}`, sN, sD, commun: facL(a), NfL: `${facL(a)}(${polyL(sN)})`, DfL: `${facL(a)}(${polyL(sD)})` };
      }
    }
  }
}

const CAS: CasManuel[] = ["polynome", "reel", "k0", "puissance", "zero", "double", "facteurCarre"];
export function genererLimiteManuel(): ExerciceLimiteManuel {
  return tirerCas(choisir(CAS));
}

// ============================================================================
// Écrans.
// ============================================================================

const t = tx;
const l = lx;
const L = (e: ExerciceLimiteManuel, cote?: "+" | "-") => limL(pointC(e.a, cote));
const infS = (s: number) => (s > 0 ? "+\\infty" : "-\\infty");

const NATURES: { id: Nature; frag: Frag[] }[] = [
  { id: "remplacer", frag: [t("La fonction est définie en a : on remplace x par a, la limite est "), l("f(a)"), t(".")] },
  { id: "k0", frag: [t("Forme "), l("\\dfrac{k}{0}"), t(" (k ≠ 0) : limite infinie, on étudie le signe à gauche et à droite.")] },
  { id: "00", frag: [t("Forme "), l("\\dfrac{0}{0}"), t(" : on factorise, on simplifie, puis on remplace x par a.")] },
  { id: "infini", frag: [t("Forme "), l("\\dfrac{\\infty}{\\infty}"), t(" : on met en évidence le terme de plus haut degré.")] },
];
const options = (e: ExerciceLimiteManuel): OptionEcran[] => e.ordre.map((i) => ({ id: NATURES[i]!.id, fragments: NATURES[i]!.frag }));

function phases(e: ExerciceLimiteManuel): PhaseManuel[] {
  if (estPoly(e)) return ["nature", "limite"];
  if (nature(e) === "00") return ["substitution", "nature", "simplifiee", "limite"];
  return ["substitution", "nature", "limite"];
}

function consigneGenerale(e: ExerciceLimiteManuel): Frag[] {
  return [t("On cherche la limite de "), l(`f(x)=${e.fL}`), t(" quand x tend vers "), l(`${e.a}`), t(".")];
}

function consigne(e: ExerciceLimiteManuel, p: PhaseManuel): Frag[] {
  if (p === "substitution") return [t("Remplace x par "), l(`${e.a}`), t(" dans le numérateur et dans le dénominateur.")];
  if (p === "nature") return [t("Quelle est la situation en "), l(`x=${e.a}`), t(" ? Choisis la méthode.")];
  if (p === "simplifiee") return [t("Factorise le numérateur et le dénominateur par "), l(e.commun!), t(", puis écris la fraction simplifiée.")];
  if (nature(e) === "k0") return [t("Donne la limite à gauche et la limite à droite de "), l(`${e.a}`), t(".")];
  return [t("Donne la valeur exacte de "), l(`${L(e)}f(x)`), t(".")];
}

function mode(e: ExerciceLimiteManuel, p: PhaseManuel): ModeEcran {
  if (p === "nature") return { type: "choix", options: options(e) };
  if (p === "substitution")
    return {
      type: "champs",
      champs: [
        { label: "Numérateur en a", labelLatex: `N(${e.a})=`, placeholder: "ex : 3" },
        { label: "Dénominateur en a", labelLatex: `D(${e.a})=`, placeholder: "ex : 0" },
      ],
    };
  if (p === "simplifiee") return { type: "champs", champs: [{ label: "Fraction simplifiée", labelLatex: "f(x)=", placeholder: "ex : (3x+1)/(x-3)", apercu: true }] };
  if (nature(e) === "k0")
    return {
      type: "champs",
      champs: [
        { label: "Limite à gauche", labelLatex: `${L(e, "-")}f(x)=`, placeholder: "ex : 13/7" },
        { label: "Limite à droite", labelLatex: `${L(e, "+")}f(x)=`, placeholder: "ex : 13/7" },
      ],
    };
  return { type: "champs", champs: [{ label: "Limite", labelLatex: `${L(e)}f(x)=`, placeholder: "ex : 13/7" }] };
}

function diagnostiquer(e: ExerciceLimiteManuel, p: PhaseManuel, v: string[]): StatutVerification[] {
  if (p === "nature") return [st(v[0] === nature(e))];
  if (p === "substitution") return [statutValeur56(v[0] ?? "", NA(e)), statutValeur56(v[1] ?? "", DA(e))];
  if (p === "simplifiee") {
    const g = lireFonction56(v[0] ?? "");
    if (!g) return ["parse_error"];
    const cible = (x: number) => polyV(e.sN!, x) / polyV(e.sD!, x);
    return [st(memesFonctions56(g, cible, POINTS56))];
  }
  if (nature(e) === "k0") {
    const [g, d] = cotes(e);
    return [statutLimite56(v[0] ?? "", g * Infinity), statutLimite56(v[1] ?? "", d * Infinity)];
  }
  return [statutLimite56(v[0] ?? "", limite(e))];
}

function approchee(e: ExerciceLimiteManuel, p: PhaseManuel, v: string[]): string | null {
  if (p !== "limite" || nature(e) === "k0") return null;
  const x = lireLimite(v[0] ?? "");
  const c = limite(e);
  if (x === null || !Number.isFinite(x) || Number.isInteger(c)) return null;
  if (/\d[.,]\d/.test(v[0] ?? "") && !/\//.test(v[0] ?? "") && Math.abs(x - c) < 0.006 && Math.abs(x - c) > 1e-9) return "C'est une valeur approchée : donne la valeur exacte (une fraction, par exemple 3/2). Cette saisie ne compte pas comme une tentative.";
  return null;
}

function piegeManuel(e: ExerciceLimiteManuel, p: PhaseManuel, v: string[]): Frag[] | null {
  if (p === "nature") {
    if (v[0] === "infini") return [t("x tend vers un réel, pas vers l'infini : la forme "), l("\\dfrac{\\infty}{\\infty}"), t(" n'a pas lieu ici.")];
    if (v[0] === "remplacer" && nature(e) !== "remplacer") return [t("Le dénominateur vaut 0 en "), l(`x=${e.a}`), t(" : on ne peut pas remplacer x par a dans f.")];
    if (v[0] === "k0" && nature(e) === "00") return [t("Le numérateur vaut aussi 0 : c'est la forme "), l("\\dfrac{0}{0}"), t(", pas "), l("\\dfrac{k}{0}"), t(".")];
    if (v[0] === "00" && nature(e) === "k0") return [t("Le numérateur ne vaut pas 0 : c'est la forme "), l("\\dfrac{k}{0}"), t(".")];
    return null;
  }
  if (p === "limite" && nature(e) === "k0") {
    const [g, d] = cotes(e);
    const a = lireLimite(v[0] ?? "");
    const b = lireLimite(v[1] ?? "");
    if (a !== null && b !== null && a === d * Infinity && b === g * Infinity && g !== d) return [t("Les deux limites sont échangées : la première est la limite à gauche ("), l(`x<${e.a}`), t(").")];
    if (a !== null && b !== null && Number.isFinite(a) && a === 0) return [t("Un nombre non nul divisé par un nombre proche de 0 devient très grand : la limite est infinie.")];
    return null;
  }
  if (p === "limite" && nature(e) === "00") {
    const x = lireValeur(v[0] ?? "");
    if (x !== null && x === 0) return [t("La forme "), l("\\dfrac{0}{0}"), t(" ne vaut pas 0 : simplifie d'abord la fraction.")];
  }
  return null;
}

function reponseAttendue(e: ExerciceLimiteManuel, p: PhaseManuel): Frag[] {
  if (p === "substitution") return [l(`N(${e.a})=${NA(e)}`), t(" ; "), l(`D(${e.a})=${DA(e)}`)];
  if (p === "nature") return NATURES.find((n) => n.id === nature(e))!.frag;
  if (p === "simplifiee") return [l(`f(x)=\\dfrac{${polyL(e.sN!)}}{${polyL(e.sD!)}}`.replace(/\\dfrac\{([^{}]*)\}\{1\}/, "$1"))];
  if (nature(e) === "k0") {
    const [g, d] = cotes(e);
    return [l(`${L(e, "-")}f(x)=${infS(g)}`), t(" ; "), l(`${L(e, "+")}f(x)=${infS(d)}`)];
  }
  return [l(`${L(e)}f(x)=${limiteFracL(e)}`)];
}

function aide1(e: ExerciceLimiteManuel, p: PhaseManuel): AideEcran {
  if (p === "substitution") return { texte: [t("Calcule séparément la valeur du numérateur et celle du dénominateur pour "), l(`x=${e.a}`), t(".")] };
  if (p === "nature") return estPoly(e) ? { texte: [t("Un polynôme est défini partout : sa limite en a est sa valeur en a (cours, point 8).")] } : { texte: [t("Regarde les deux valeurs de l'écran précédent : le dénominateur est-il nul ? Le numérateur aussi ? (cours, point 8)")] };
  if (p === "simplifiee") return { texte: [l(`x=${e.a}`), t(" annule le numérateur et le dénominateur : "), l(facNuL(e.a)), t(" est un facteur commun. Divise chaque polynôme par lui.")] };
  if (nature(e) === "k0") return { texte: [t("Le numérateur garde son signe près de a. Étudie le signe du dénominateur juste avant et juste après a.")] };
  return { texte: [t(nature(e) === "00" ? "Remplace x par a dans la fraction simplifiée." : "Remplace x par a dans f.")] };
}

function aide2(e: ExerciceLimiteManuel, p: PhaseManuel): AideEcran | null {
  if (p === "substitution") return { texte: [t("Numérateur : "), l(`${polyL(e.N)}`), t(" avec x = "), l(`${e.a}`), t(".")] };
  if (p === "nature") return { texte: [t(estPoly(e) ? "Ici, f est un polynôme." : `Ici, N(${e.a}) = ${NA(e)} et D(${e.a}) = ${DA(e)}.`)] };
  if (p === "simplifiee") return { texte: [t("Factorisations : "), l(`${e.NfL}`), t(" et "), l(`${e.DfL}`), t(".")] };
  if (nature(e) === "k0") return { texte: [t("Essaie avec "), l(`x=${e.a}-0{,}01`), t(" et "), l(`x=${e.a}+0{,}01`), t(" : quel est le signe de f(x) ?")] };
  return null;
}

function correction(e: ExerciceLimiteManuel): EtapeCorrection[] {
  const ph = phases(e);
  const lettre = (p: PhaseManuel) => String.fromCharCode(97 + ph.indexOf(p));
  const out: EtapeCorrection[] = [];
  const nat = nature(e);
  if (ph.includes("substitution")) {
    out.push(utilise(lettre("substitution"), [t("On remplace x par "), l(`${e.a}`), t(" en haut et en bas.")]));
    out.push(calcul(lettre("substitution"), [ligne(`N(${e.a})=${NA(e)}`), ligne(`D(${e.a})=${DA(e)}`)]));
  }
  out.push(utilise(lettre("nature"), estPoly(e) ? [t("La limite d'un polynôme en a est sa valeur en a (cours, point 8).")] : [t("Dénominateur non nul : on remplace. Forme k ⁄ 0 : limite infinie. Forme 0 ⁄ 0 : on factorise (cours, point 8).")]));
  out.push(resultat(lettre("nature"), reponseAttendue(e, "nature")));
  if (nat === "00") {
    out.push(utilise(lettre("simplifiee"), [l(facNuL(e.a)), t(" est un facteur commun : on factorise puis on simplifie (pour x ≠ a).")]));
    out.push(calcul(lettre("simplifiee"), [ligne(`f(x)=\\dfrac{${e.NfL}}{${e.DfL}}`, "factorisations"), ligne(`=${reponseAttendue(e, "simplifiee")[0]!.valeur.replace("f(x)=", "")}`, [t("on simplifie par "), l(e.commun!)])]));
  }
  const lt = lettre("limite");
  if (nat === "k0") {
    const [g, d] = cotes(e);
    out.push(utilise(lt, [t("Nombre non nul divisé par "), l("0^{+}"), t(" ou "), l("0^{-}"), t(" : un infini, de signe donné par la règle des signes (cours, point 8).")]));
    out.push(calcul(lt, [ligne(`${L(e, "-")}f(x)=${infS(g)}`, `x < ${e.a}`), ligne(`${L(e, "+")}f(x)=${infS(d)}`, `x > ${e.a}`)]));
    out.push(
      resultat(
        lt,
        g === d
          ? [t("Les deux limites sont égales : "), l(`${L(e)}f(x)=${infS(g)}`), t(". La droite "), l(`x=${e.a}`), t(" est asymptote verticale.")]
          : [t("Les deux limites sont différentes : la limite en "), l(`${e.a}`), t(" n'existe pas. La droite "), l(`x=${e.a}`), t(" est asymptote verticale.")],
      ),
    );
    out.push(piege(lt, [t("Croire que les deux côtés ont toujours des signes opposés : avec une puissance paire de "), l(facNuL(e.a)), t(", ils sont égaux.")]));
  } else {
    const src = nat === "00" ? reponseAttendue(e, "simplifiee")[0]!.valeur.replace("f(x)=", "") : e.fL;
    out.push(calcul(lt, [ligne(`${L(e)}f(x)=${limiteFracL(e)}`, nat === "00" ? "on remplace x par a dans la fraction simplifiée" : "on remplace x par a")], [l(`f(x)=${src}`)]));
    out.push(resultat(lt, reponseAttendue(e, "limite")));
    if (nat === "00") out.push(piege(lt, [t("Écrire "), l("\\dfrac{0}{0}=0"), t(" ou "), l("=1"), t(" : c'est une forme indéterminée.")]));
  }
  return out;
}

export const DEFINITION_LIMITE_MANUEL: DefinitionEcrans<ExerciceLimiteManuel, PhaseManuel> = {
  phases,
  estChoix: (_e, p) => p === "nature",
  mode,
  libelle: (_e, p) => ({ substitution: "Remplacer x par a", nature: "Situation en a", simplifiee: "Fraction simplifiée", limite: "Limite" })[p],
  consigneGenerale,
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeManuel,
  messageIllisible: (_e, p) =>
    p === "simplifiee"
      ? "Expression non reconnue : écris une fraction comme (3x+1)/(x-3). Cette saisie ne compte pas comme une tentative."
      : p === "substitution"
        ? "Écris un nombre (entier ou fraction). Cette saisie ne compte pas comme une tentative."
        : "Limite non reconnue : écris un nombre exact (3/2, −1) ou un infini (+∞, −∞, « inf »). Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: reponseAttendue,
  aidesChoixDeuxNiveaux: true,
  piegeChoixRevele: true,
  bonneOption: (e) => nature(e),
  correction,
};

export const adaptateurLimiteManuel = adaptateurEcrans56<ExerciceLimiteManuel, PhaseManuel>({
  def: DEFINITION_LIMITE_MANUEL,
  titreDocument: "Limites, reconnaissance et calcul — Évaluation",
  nomFichierBase: "limites-reconnaissance-manuel",
  catalogue: CATALOGUE_MANUEL,
  genererLibre: genererLimiteManuel,
  genererVariante: () => genererLimiteManuel(),
  consignePapier: (e) => (nature(e) === "k0" ? [t("Détermine la limite à gauche et la limite à droite de "), l(`${e.a}`), t(", en justifiant. La limite en "), l(`${e.a}`), t(" existe-t-elle ?")] : [t("Détermine cette limite en justifiant ta démarche.")]),
  reponseBreve: (e) => reponseAttendue(e, "limite"),
  critere: (e, p) =>
    p === "substitution"
      ? { points: 0.5, critere: [t("Valeurs en a : "), ...reponseAttendue(e, "substitution")] }
      : p === "nature"
        ? { points: estPoly(e) ? 1 : 1, critere: [t("Situation reconnue et méthode choisie")] }
        : p === "simplifiee"
          ? { points: 1, critere: [t("Factorisation et simplification : "), ...reponseAttendue(e, "simplifiee")] }
          : { points: estPoly(e) ? 3 : nature(e) === "00" ? 1.5 : 2.5, critere: [t("Limite : "), ...reponseAttendue(e, "limite")] },
  erreursFrequentes: () => [
    { description: [t("Forme "), lx("\\dfrac{0}{0}"), t(" conclue « = 0 » ou « = 1 » sans simplifier")], cout: "0 pt sur la limite" },
    { description: [t("Forme "), lx("\\dfrac{k}{0}"), t(" : un seul côté étudié, ou signes à gauche et à droite supposés opposés")], cout: "moitié des points de la limite" },
  ],
  criteres: (e) => ({ methode: nature(e) === "remplacer" ? 0 : 1, piege: 0, nombres: 0 }),
  profil: profilLimiteManuel,
});
