import { normaliserSigneMoins } from "../../../../lib/normaliserSaisie";
import { evaluerExpressionExponentielle } from "../../../6e-6h/moteur6e/expressionExponentielle";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";

/**
 * Outils communs aux générateurs 56gen106–56gen108 (5e (6h), « Dérivées et applications », chantier E2 du 07/12/2026) :
 * renvois au cours (points 12, 13 et 16 du chapitre `derivees-et-applications`), lecture d'une expression en x tapée par
 * l'élève (trigonométrie en RADIANS — l'évaluateur du 5e lit sin / cos en degrés —, √, ∛, π, puissances, « sin²x »,
 * « sin^2(x) », « cos(x)^2 »), comparée en plusieurs points : toute écriture équivalente est acceptée. Jamais de blocage
 * de frappe : on lit ce qui est tapé, `null` = illisible (refusé SANS tentative).
 */

/** « (cours, point 12) » — jamais de numéro de chapitre. */
export const coursPoint = (n: 12 | 13 | 16) => `(cours, point ${n})`;

export const FIN = " Cette saisie ne compte pas comme une tentative.";

/** Message d'une expression illisible (gabarit du professeur, A-3 de `saisie-reponses.md`). */
export const MESSAGE_EXPRESSION =
  "Expression non reconnue : écris une expression en x, par exemple 5x^4 − 3cos(2x) ; vérifie les parenthèses, les signes et la place de x." + FIN;

/** Rappel de syntaxe sous un champ d'expression. */
export const AIDE_SAISIE_EXPRESSION = "Saisie : ^ pour une puissance, sqrt(…) pour √, pi pour π ; sin, cos et tan en radians.";

/** Argument d'une fonction écrite sans parenthèses après sa puissance (« sin²x », « cos^2 3x ») : un nombre facultatif
 * suivi de x ou de π, ou un groupe entre parenthèses. Rend [argument, reste]. */
function decouperArgument(s: string): [string, string] {
  const t = s.replace(/^\s+/, "");
  if (t.startsWith("(")) {
    let p = 0;
    for (let i = 0; i < t.length; i++) {
      if (t[i] === "(") p++;
      else if (t[i] === ")") {
        p--;
        if (p === 0) return [t.slice(0, i + 1), t.slice(i + 1)];
      }
    }
    return [t, ""];
  }
  const m = /^([0-9.,]*\s*(?:pi|π)?\s*x?)/.exec(t);
  const a = m ? m[1] : "";
  return a.trim() === "" ? ["", t] : [`(${a})`, t.slice(a.length)];
}

/** « sin²x », « sin^2(3x) », « tan⁴x » → « (sin(x))^2 », « (sin(3x))^2 », « (tan(x))^4 » (l'évaluateur ne lit pas une
 * puissance collée au nom de la fonction). */
export function normaliserPuissancesTrig(brut: string): string {
  let s = brut.replace(/⁴/g, "^4");
  const re = /(sin|cos|tan)\s*(?:\^\s*\(?\s*(\d+)\s*\)?|([²³]))/;
  for (let k = 0; k < 12; k++) {
    const m = re.exec(s);
    if (!m) break;
    const n = m[2] ?? (m[3] === "²" ? "2" : "3");
    const [arg, reste] = decouperArgument(s.slice(m.index + m[0].length));
    if (arg === "") break;
    s = `${s.slice(0, m.index)}(${m[1]}${arg})^${n}${reste}`;
  }
  return s;
}

/** Texte de l'élève prêt pour l'évaluateur : préfixe « f′(x) = » retiré, signes moins normalisés, virgule décimale. */
export function preparerExpression(brut: string): string {
  let s = normaliserSigneMoins(brut ?? "").trim();
  const i = s.lastIndexOf("=");
  if (i >= 0) s = s.slice(i + 1);
  s = s.replace(/(\d),(\d)/g, "$1.$2");
  return normaliserPuissancesTrig(s).trim();
}

/** Expression en x lue comme une fonction (trigonométrie en radians) ; `null` si sa SYNTAXE est illisible (une valeur
 * hors du domaine en un point n'est pas illisible : c'est une réponse à juger). */
export function lireFonctionX(brut: string): ((x: number) => number) | null {
  const s = preparerExpression(brut);
  if (s === "") return null;
  try {
    for (const x of [0.37, 1.61, -0.83]) evaluerExpressionExponentielle(s, { x });
    return (x: number) => {
      try {
        return evaluerExpressionExponentielle(s, { x });
      } catch {
        return Number.NaN;
      }
    };
  } catch {
    return null;
  }
}

/** Même fonction aux points donnés (au moins 4 points où la cible existe ; écart relatif 1e-7). */
export function memesFonctions(f: (x: number) => number, cible: (x: number) => number, points: number[]): boolean {
  let n = 0;
  for (const x of points) {
    const b = cible(x);
    if (!Number.isFinite(b)) continue;
    const a = f(x);
    if (!Number.isFinite(a) || Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(b))) return false;
    n++;
  }
  return n >= 4;
}

/** Statut d'une expression tapée face à la fonction attendue. */
export function statutFonction(brut: string, cible: (x: number) => number, points: number[]): StatutVerification {
  const f = lireFonctionX(brut);
  if (f === null) return "parse_error";
  return memesFonctions(f, cible, points) ? "correct" : "not_equivalent";
}

/** La saisie (lisible) vaut-elle `cible` aux points donnés ? */
export function vaut(brut: string, cible: (x: number) => number, points: number[]): boolean {
  const f = lireFonctionX(brut);
  return f !== null && memesFonctions(f, cible, points);
}

/** Nombre de décimales écrites (« 2,1272 » → 4 ; « 59/25 » → 99 : une fraction est exacte). */
export function decimalesEcrites(brut: string): number {
  const s = normaliserSigneMoins(brut ?? "").replace(/^.*[=≈]/, "").trim();
  if (/[/√π]|sqrt|pi/i.test(s)) return 99;
  const m = /[.,](\d+)\s*$/.exec(s);
  return m ? m[1].length : 0;
}

/** Entier entre parenthèses s'il est négatif (produit, puissance). */
export const parN = (k: number): string => (k < 0 ? `(${k})` : `${k}`);
