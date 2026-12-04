import { normaliserSigneMoins } from "../../../lib/normaliserSaisie";
import type { StatutVerification } from "../../5e-4h/moteur/statutVerification";
import { evaluerExpressionGenerale } from "../../5e-4h/moteur/expressionGenerale";
import { lireValeur } from "../../5e-4h/moteur5e/lectureValeurTrigo";
import { lireLimite, memeLimite } from "../../5e-4h/moteur5e/lectureLimitesLotG";
import type { Ensemble } from "../../5e-4h/moteur5e/ensemblesReels";
import { egaux as ensemblesEgaux, lireEnsemble } from "../../5e-4h/moteur5e/ensemblesReels";

/**
 * Outils communs des variantes 5e (6h) ajoutées aux copies 56gen51–56gen58 (chantier D1 « Limites et
 * asymptotes », 04/12/2026). Lecture APRÈS coup, jamais de filtre de frappe ; `parse_error` = illisible
 * (aucune tentative consommée). S'appuie sur les lecteurs partagés du 5e (4h) : `lireValeur` (entiers,
 * fractions, décimaux à virgule, racines, π), `lireLimite` (± ∞), `lireEnsemble` (intervalles, ℝ \ {…}).
 */

export const st = (ok: boolean): StatutVerification => (ok ? "correct" : "not_equivalent");

/** « n'existe pas », « impossible », « pas défini »… saisi dans un champ de valeur. */
export function nExistePas56(texte: string): boolean {
  return /n['’ ]?\s*existe\s+pas|impossible|pas\s+d[ée]fini|non\s+d[ée]fini|existe\s+pas|^\s*(∄|aucune?)\s*$/i.test(texte ?? "");
}

/** Valeur exacte (tolérance 1e-9) ; `n'existe pas` attendu : `cible = null`. */
export function statutValeur56(texte: string, cible: number | null, tol = 1e-9): StatutVerification {
  if (nExistePas56(texte)) return st(cible === null);
  const v = lireValeur(texte ?? "");
  if (v === null) return "parse_error";
  if (cible === null) return "not_equivalent";
  return st(Math.abs(v - cible) <= tol * Math.max(1, Math.abs(cible)) + 1e-12);
}

/** Valeur arrondie : tout nombre à `tol` près (au millième : tol = 0,0011 pour arrondi ou troncature). */
export function statutApproche56(texte: string, cible: number, tol: number): StatutVerification {
  const v = lireValeur(texte ?? "");
  if (v === null) return "parse_error";
  return st(Math.abs(v - cible) <= tol);
}

/** Limite : nombre exact ou ± ∞ ; `n'existe pas` attendu : `cible = null`. */
export function statutLimite56(texte: string, cible: number | null): StatutVerification {
  if (nExistePas56(texte)) return st(cible === null);
  const v = lireLimite(texte ?? "");
  if (v === null) return "parse_error";
  if (cible === null) return "not_equivalent";
  return st(memeLimite(v, cible));
}

/** Ensemble de réels ; une écriture « à l'envers » ou un crochet fermé sur ∞ est lue mais fausse. */
export function statutEnsemble56(texte: string, cible: Ensemble): StatutVerification {
  const l = lireEnsemble(texte ?? "");
  if (!l) return "parse_error";
  return st(l.defauts.length === 0 && ensemblesEgaux(l.ensemble, cible));
}

/** Liste de nombres « 2 ; −1/3 » (ordre libre, sans doublon) ; « aucune » = liste vide. */
export function lireListe56(texte: string): number[] | null {
  const s = normaliserSigneMoins(texte ?? "").trim().replace(/^.*=/, "").replace(/[{}]/g, "").trim();
  if (/^(aucune?|aucun|∅|vide|pas de racine|rien)$/i.test(s)) return [];
  if (s === "") return null;
  let morceaux: string[];
  if (s.includes(";")) morceaux = s.split(";");
  else if (/\bet\b/.test(s)) morceaux = s.split(/\bet\b/);
  else if (!/\d,\d/.test(s) && s.includes(",")) morceaux = s.split(",");
  else morceaux = [s];
  const res: number[] = [];
  for (const m of morceaux) {
    const v = lireValeur(m.trim());
    if (v === null) return null;
    res.push(v);
  }
  return res;
}

export function statutListe56(texte: string, cibles: number[]): StatutVerification {
  const l = lireListe56(texte);
  if (l === null) return "parse_error";
  const proche = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  const uniques = l.filter((v, i) => l.findIndex((w) => proche(v, w)) === i);
  return st(uniques.length === cibles.length && cibles.every((c) => uniques.some((v) => proche(v, c))));
}

/**
 * Fonction de x saisie (sin, cos, tan, racine, valeur absolue, puissances, π ; préfixe « u(x) = » ignoré).
 * L'évaluateur partagé lit sin, cos et tan en DEGRÉS : la cible est évaluée par le MÊME évaluateur
 * (`fonctionDepuisFormule`), la comparaison point par point reste donc exacte.
 */
export function lireFonction56(brut: string): ((x: number) => number) | null {
  let s = normaliserSigneMoins(brut ?? "").trim();
  s = s.replace(/^[a-zA-Z]\s*\(\s*[a-z]\s*\)\s*=/, "").replace(/^y\s*=/, "").trim().replace(/,/g, ".");
  s = s.replace(/²/g, "^2").replace(/³/g, "^3");
  if (s === "") return null;
  if (/[a-wyzA-WYZ]/.test(s.replace(/sqrt|abs|racine|sin|cos|tan|pi/g, ""))) return null;
  for (const x of [0.37, 1.3, 2.9, -0.7, 5.3, -1.9, -3.4, 8.1, -7.6, 11.3, -11.4]) {
    try {
      const v = evaluerExpressionGenerale(s, x);
      if (Number.isFinite(v)) return (t: number) => evaluerExpressionGenerale(s, t);
    } catch {
      return null;
    }
  }
  return null;
}

/** Cible écrite dans la syntaxe de l'évaluateur partagé (« tan(2*x-1) »). */
export function fonctionDepuisFormule(formule: string): (x: number) => number {
  return (t: number) => evaluerExpressionGenerale(formule, t);
}

/** Deux fonctions égales en au moins trois points où la cible existe (points où l'une seule existe : faux). */
export function memesFonctions56(f: (x: number) => number, g: (x: number) => number, points: number[]): boolean {
  let n = 0;
  for (const x of points) {
    const a = f(x);
    const b = g(x);
    if (!Number.isFinite(b)) continue;
    if (!Number.isFinite(a)) return false;
    if (Math.abs(a - b) > 1e-7 * Math.max(1, Math.abs(b))) return false;
    n++;
  }
  return n >= 3;
}

export const POINTS56 = [0.37, 0.81, 1.3, 1.77, 2.9, 3.6, 5.3, 6.7, 8.1, 9.4, 11.3, -0.7, -1.9, -3.4, -5.2, -7.6, -9.1, -11.4];

/** Nombre décimal à la virgule, sans zéros inutiles (« 0,516 »). */
export function decL(x: number, dec = 3): string {
  const r = Math.round(x * 10 ** dec) / 10 ** dec;
  const s = (Object.is(r, -0) ? 0 : r).toString();
  return s.replace(".", "{,}");
}
export function decT(x: number, dec = 3): string {
  return decL(x, dec).replace("{,}", ",").replace(/^-/, "−");
}

export function choisir<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)]!;
}
export function entier(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}
export function melanger<T>(t: T[]): T[] {
  const r = [...t];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}
export function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}
/** Fraction irréductible en LaTeX (signe devant). */
export function fracL(n: number, d: number): string {
  if (d < 0) [n, d] = [-n, -d];
  const g = pgcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return `${n}`;
  return `${n < 0 ? "-" : ""}\\dfrac{${Math.abs(n)}}{${d}}`;
}
