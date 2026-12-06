import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { evaluerExpressionGenerale } from "../../../5e-4h/moteur/expressionGenerale";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lireNombre56 } from "../../commun56/lecture56";
import type { ExerciceParametre } from "./index";
import { evalPoly } from "./index";
import type { PhaseParametre } from "./format";
import { cL } from "./format";

/**
 * Vérification de `56gen76`. Expressions en a comparées en six valeurs (toute écriture équivalente) ; équation jugée
 * juste si (membre de gauche − membre de droite) est un multiple non nul de T(a) (membres échangés, tout ramené d'un
 * côté, coefficients multipliés…) ; valeurs de a : ensemble exact (ordre libre), √ et fractions acceptées, décimal
 * proche d'une solution irrationnelle refusé SANS tentative. Illisible → `parse_error`, sans tentative.
 */

type E = ExerciceParametre;
type P = PhaseParametre;

const POINTS = [-2.3, -0.7, 0.4, 1.9, 3.1, 5.3];

/** Expression en a : fonction de a, `null` si illisible ; `"x"` si l'élève a écrit x. */
export function lireExpressionA(brut: string): ((a: number) => number) | null | "x" {
  let s = normaliserSigneMoins(brut ?? "").trim();
  s = s.replace(/,/g, ".").replace(/[×·]/g, "*");
  if (s === "") return null;
  if (/(?<![a-z])x(?![a-z])/i.test(s)) return "x";
  try {
    for (const a of [1.3, -0.6]) {
      const v = evaluerExpressionGenerale(s, Number.NaN, { a });
      if (!Number.isFinite(v)) return null;
    }
  } catch {
    return null;
  }
  return (a: number) => evaluerExpressionGenerale(s, Number.NaN, { a });
}

const memes = (f: (a: number) => number, g: (a: number) => number) => POINTS.every((a) => Math.abs(f(a) - g(a)) <= 1e-7 * Math.max(1, Math.abs(g(a))));

/** Équation « … = … » : différence des membres, `null` si illisible. */
export function lireEquationA(brut: string): ((a: number) => number) | null | "x" {
  const morceaux = normaliserSigneMoins(brut ?? "").split("=");
  if (morceaux.length !== 2) return null;
  const g = lireExpressionA(morceaux[0]);
  const d = lireExpressionA(morceaux[1]);
  if (g === "x" || d === "x") return "x";
  if (!g || !d) return null;
  return (a: number) => g(a) - d(a);
}

/** D(a) est-il un multiple non nul de T(a) ? */
export function multipleDe(D: (a: number) => number, T: number[]): boolean {
  let k: number | null = null;
  for (const a of POINTS) {
    const t = evalPoly(T, a);
    const d = D(a);
    if (!Number.isFinite(d)) return false;
    if (Math.abs(t) < 1e-9) {
      if (Math.abs(d) > 1e-7) return false;
      continue;
    }
    const r = d / t;
    if (k === null) k = r;
    else if (Math.abs(r - k) > 1e-7 * Math.max(1, Math.abs(k))) return false;
  }
  return k !== null && Math.abs(k) > 1e-9;
}

/** Valeurs tapées (liste jointe par « ; ») ; `[]` pour « Aucune » ; `null` si un morceau est illisible. */
export function lireValeurs(brut: string): number[] | null {
  const s = (brut ?? "").trim();
  if (/^aucune?$/i.test(s)) return [];
  const m = s.split(";").map((x) => x.trim()).filter((x) => x !== "");
  if (m.length === 0) return null;
  const v = m.map((x) => lireNombre56(x.replace(/^a\s*(_?\{?\d\}?)?\s*=/i, "")));
  return v.some((x) => x === null) ? null : (v as number[]);
}

const proche = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

export function memeEnsemble(v: number[], att: number[]): boolean {
  const uniq = v.filter((x, i) => v.findIndex((y) => proche(x, y)) === i);
  return uniq.length === att.length && att.every((a) => uniq.some((x) => proche(x, a)));
}

export function diagnostiquer(e: E, p: P, v: string[]): StatutVerification[] {
  if (p === "limites") {
    return [e.imagePoly, e.droitePoly].map((poly, i) => {
      const f = lireExpressionA(v[i] ?? "");
      if (f === null) return "parse_error";
      if (f === "x") return "not_equivalent";
      return memes(f, (a) => evalPoly(poly, a)) ? "correct" : "not_equivalent";
    });
  }
  if (p === "equation") {
    const D = lireEquationA(v[0] ?? "");
    if (D === null) return ["parse_error"];
    if (D === "x") return ["not_equivalent"];
    return [multipleDe(D, e.T) ? "correct" : "not_equivalent"];
  }
  const vals = lireValeurs(v[0] ?? "");
  if (vals === null) return ["parse_error"];
  return [memeEnsemble(vals, e.solutions.map((s) => s.v)) ? "correct" : "not_equivalent"];
}

export function approchee(e: E, p: P, v: string[]): string | null {
  if (p !== "solutions") return null;
  const brut = v[0] ?? "";
  const morceaux = brut.split(";").map((x) => x.trim());
  const irr = e.solutions.filter((s) => !Number.isInteger(s.v * 1e6));
  const approx = morceaux.some((m) => /^[-−]?\d+[.,]\d+$/.test(m) && irr.some((s) => !proche(Number(m.replace(",", ".").replace("−", "-")), s.v) && Math.abs(Number(m.replace(",", ".").replace("−", "-")) - s.v) < 0.01));
  return approx ? "C'est une valeur approchée : on demande la valeur exacte (une fraction ou une racine, comme (1 + √5)/2). Cette saisie ne compte pas comme une tentative." : null;
}

export function piege(e: E, p: P, v: string[]): Frag[] | null {
  const d = diagnostiquer(e, p, v);
  if (d.every((s) => s === "correct")) return null;
  if (p === "limites") {
    if (v.some((x) => lireExpressionA(x) === "x")) return [tx("Le résultat ne dépend plus de "), lx("x"), tx(" : remplace "), lx("x"), tx(" par "), lx(cL(e)), tx(". Seule la lettre "), lx("a"), tx(" reste.")];
    const f0 = lireExpressionA(v[0] ?? "");
    const f1 = lireExpressionA(v[1] ?? "");
    if (typeof f0 === "function" && typeof f1 === "function" && memes(f0, (a) => evalPoly(e.droitePoly, a)) && memes(f1, (a) => evalPoly(e.imagePoly, a))) return [tx("Tu as échangé les deux lignes : "), lx(`f(${cL(e)})`), tx(" se calcule avec la ligne « "), lx(`x\\leqslant ${cL(e)}`), tx(" ».")];
    if (e.variante === "quadratique" && typeof f0 === "function" && memes(f0, (a) => e.c * a * a + e.imagePoly[1] * a)) return [tx("Attention : "), lx(`(a\\cdot ${e.c < 0 ? `(${e.c})` : e.c})^{2}=${e.c * e.c === 1 ? "" : e.c * e.c}a^{2}`), tx(" : le carré porte sur "), lx("a"), tx(" et sur le nombre.")];
    if (e.variante === "sinus" && typeof f1 === "function" && memes(f1, () => e.m)) return [tx("N'oublie pas la limite de "), lx(e.n === 1 ? "\\dfrac{\\sin x}{x}" : `\\dfrac{\\sin(${e.n}x)}{x}`), tx(" : elle vaut "), lx(`${e.n}`), tx(", pas 1 à chaque fois.")];
    if (e.variante === "sinus" && typeof f1 === "function" && memes(f1, () => 0)) return [tx("C'est une forme 0 ⁄ 0 : utilise la limite remarquable "), lx("\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1"), tx(".")];
    return null;
  }
  if (p === "equation") {
    if (lireEquationA(v[0] ?? "") === "x") return [tx("L'équation ne contient que la lettre "), lx("a"), tx(" : "), lx("x"), tx(" a été remplacé par "), lx(cL(e)), tx(".")];
    return [tx("Écris « "), lx(`f(${cL(e)})`), tx(" = limite à droite » avec les expressions obtenues à l'écran précédent.")];
  }
  const vals = lireValeurs(v[0] ?? "");
  if (vals === null) return null;
  if (vals.length === 0 && e.solutions.length > 0) return [tx("L'équation a des solutions : vérifie ton calcul (discriminant ou premier degré).")];
  if (vals.length > 0 && e.solutions.length === 0) return [tx("Remplace ta valeur dans l'équation : l'égalité est-elle vraie ?")];
  if (e.solutions.length === 2 && vals.length === 1 && e.solutions.some((s) => proche(s.v, vals[0]))) return [tx("Il manque une valeur : une équation du second degré peut avoir deux solutions.")];
  if (vals.some((x) => e.solutions.some((s) => proche(-x, s.v))) && !vals.some((x) => e.solutions.some((s) => proche(x, s.v)))) return [tx("Attention aux signes : vérifie en remplaçant "), lx("a"), tx(" par ta valeur.")];
  return null;
}
