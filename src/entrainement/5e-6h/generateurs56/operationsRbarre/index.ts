import { entre, infini, limVal, nonNul, parmi, reel, signeLim, zero } from "../communRbarre56";
import type { Lim } from "../communRbarre56";
import { fr56 } from "../../commun56/fraction56";

/**
 * `56gen70` — « Opérations dans ℝ̄ et formes indéterminées » (5e (6h), « Limites et asymptotes », point 7
 * `regles-calcul` ; manuel synthèse 14, tableaux 10–12, exploration 14). Couche A : types et générateur
 * (`Math.random()` seul, pour `?code=`).
 * - `somme`, `produit`, `quotient` : lim f et lim g données (réel non nul, 0, 0⁺, 0⁻, ±∞) ; la limite de
 *   f + g (f · g, f ⁄ g) se calcule directement ou c'est une forme indéterminée. Verdict tiré à parts
 *   égales AVANT les limites. Écrans : nature (choix), puis la limite (champ) ou « que peut-on dire ? »
 *   (choix : jamais 0, 1 ni « n'existe pas » d'office).
 * - `technique` : une expression donnée ; forme (∞ − ∞, 0 · ∞, ∞ ⁄ ∞, 0 ⁄ 0 ou aucune), technique
 *   (calcul direct, factoriser, terme de plus haut degré, expression conjuguée), puis la limite.
 */

export type Operation = "somme" | "produit" | "quotient";
export type VarianteOR = Operation | "technique";
export type IdVarianteOR = VarianteOR;
export type FormeFI = "infMoinsInf" | "zeroFoisInf" | "infSurInf" | "zeroSurZero";
export type Forme = FormeFI | "aucune";
export type Technique = "direct" | "factoriser" | "dominant" | "conjugue";

/** Résultat d'une opération : forme indéterminée, ou limite connue. `null` : cas exclu (k ⁄ 0 sans signe). */
export type Resultat = { fi: true; forme: FormeFI } | { fi: false; lim: Lim } | null;

export interface ExerciceOperation {
  variante: Operation;
  /** Point où l'on calcule la limite (LaTeX : « 2 », « +\infty », « 3^+ »). */
  pointL: string;
  f: Lim;
  g: Lim;
  resultat: { fi: true; forme: FormeFI } | { fi: false; lim: Lim };
  cleCollecteur: string;
}

export type Gabarit = "differenceCarres" | "deuxFacteurs" | "dominantQuotient" | "dominantZero" | "polynome" | "conjugueRacine" | "conjugueX" | "zeroFoisInfini" | "directQuotient" | "directPole";

export interface ExerciceTechnique {
  variante: "technique";
  gabarit: Gabarit;
  /** Coefficients du gabarit (sens propre à chacun, voir `format.ts::expressionL`). */
  c: number[];
  /** Point : réel `a`, ou ±∞ (`sens`). */
  a: number;
  sens: 0 | 1 | -1;
  forme: Forme;
  technique: Technique;
  limite: Lim;
  cleCollecteur: string;
}

export type ExerciceOR = ExerciceOperation | ExerciceTechnique;

/* --- règles des tableaux du cours (somme, produit, quotient dans ℝ̄) -------------------------------- */

const signe = (x: number): -1 | 1 => (x < 0 ? -1 : 1);

export function operer(op: Operation, a: Lim, b: Lim): Resultat {
  if (op === "somme") {
    if (a.t === "inf" && b.t === "inf") return a.s === b.s ? { fi: false, lim: infini(a.s) } : { fi: true, forme: "infMoinsInf" };
    if (a.t === "inf") return { fi: false, lim: a };
    if (b.t === "inf") return { fi: false, lim: b };
    const v = limVal(a) + limVal(b);
    if (Math.abs(v) > 1e-12) {
      const fa = a.t === "r" ? a.v : fr56(0);
      const fb = b.t === "r" ? b.v : fr56(0);
      return { fi: false, lim: reel(fa.n * fb.d + fb.n * fa.d, fa.d * fb.d) };
    }
    const s = a.t === "0" && b.t === "0" && a.s === b.s ? a.s : 0;
    return { fi: false, lim: zero(s) };
  }
  if (op === "produit") {
    if ((a.t === "0" && b.t === "inf") || (a.t === "inf" && b.t === "0")) return { fi: true, forme: "zeroFoisInf" };
    if (a.t === "inf" || b.t === "inf") {
      const s = signeLim(a) * signeLim(b);
      return { fi: false, lim: infini(signe(s)) };
    }
    if (a.t === "0" || b.t === "0") {
      const s = signeLim(a) * signeLim(b);
      return { fi: false, lim: zero(s as -1 | 0 | 1) };
    }
    return { fi: false, lim: reel(a.v.n * b.v.n, a.v.d * b.v.d) };
  }
  // quotient a ⁄ b
  if (b.t === "inf") {
    if (a.t === "inf") return { fi: true, forme: "infSurInf" };
    return { fi: false, lim: zero(0) };
  }
  if (b.t === "0") {
    if (a.t === "0") return { fi: true, forme: "zeroSurZero" };
    if (b.s === 0) return null;
    return { fi: false, lim: infini(signe(signeLim(a) * b.s)) };
  }
  if (a.t === "inf") return { fi: false, lim: infini(signe(a.s * signeLim(b))) };
  if (a.t === "0") return { fi: false, lim: zero(0) };
  return { fi: false, lim: reel(a.v.n * b.v.d, a.v.d * b.v.n) };
}

/* --- tirage des variantes « opération » ----------------------------------------------------------- */

type Sorte = "r+" | "r-" | "0" | "0+" | "0-" | "+inf" | "-inf";
const SORTES: Sorte[] = ["r+", "r-", "0", "0+", "0-", "+inf", "-inf"];

function reelTire(positif: boolean): Lim {
  const fraction = Math.random() < 0.2;
  const n = fraction ? parmi([1, 3, 5, 7]) : entre(1, 9);
  const d = fraction ? 2 : 1;
  return reel(positif ? n : -n, d);
}
function tirerSorte(s: Sorte): Lim {
  switch (s) {
    case "r+":
      return reelTire(true);
    case "r-":
      return reelTire(false);
    case "0":
      return zero(0);
    case "0+":
      return zero(1);
    case "0-":
      return zero(-1);
    case "+inf":
      return infini(1);
    case "-inf":
      return infini(-1);
  }
}

const POINTS = ["2", "-1", "0", "3", "+\\infty", "-\\infty", "1^+", "4^-", "-2^+", "0^-"];

function construireOperation(op: Operation): ExerciceOperation {
  const fi = Math.random() < 0.5; // verdict tiré AVANT les limites
  const paires: [Sorte, Sorte][] = [];
  for (const a of SORTES)
    for (const b of SORTES) {
      const r = operer(op, tirerSorte(a), tirerSorte(b));
      if (r && r.fi === fi) paires.push([a, b]);
    }
  for (;;) {
    const [sa, sb] = parmi(paires);
    const f = tirerSorte(sa);
    const g = tirerSorte(sb);
    const r = operer(op, f, g);
    if (!r || r.fi !== fi) continue;
    return { variante: op, pointL: parmi(POINTS), f, g, resultat: r, cleCollecteur: `${op}/${fi ? "fi" : "directe"}/${sa}|${sb}` };
  }
}

/* --- variante « technique » --------------------------------------------------------------------- */

function construireTechnique(): ExerciceTechnique {
  const gabarit = parmi<Gabarit>(["differenceCarres", "deuxFacteurs", "dominantQuotient", "dominantZero", "polynome", "conjugueRacine", "conjugueX", "zeroFoisInfini", "directQuotient", "directPole"]);
  const base = { variante: "technique" as const, gabarit, cleCollecteur: `technique/${gabarit}` };
  for (;;) {
    switch (gabarit) {
      case "differenceCarres": {
        // (x² − a²) ⁄ (x − a) en a → 2a
        const a = nonNul(6);
        return { ...base, c: [a], a, sens: 0, forme: "zeroSurZero", technique: "factoriser", limite: reel(2 * a) };
      }
      case "deuxFacteurs": {
        // (x − a)(x + b) ⁄ ((x − a)(x + c)) développés, en a → (a + b) ⁄ (a + c)
        const a = nonNul(4);
        const b = nonNul(5);
        const c = nonNul(5);
        if (b === c || a + c === 0 || a + b === 0 || b === -a || c === -a) continue;
        return { ...base, c: [a, b, c], a, sens: 0, forme: "zeroSurZero", technique: "factoriser", limite: reel(a + b, a + c) };
      }
      case "dominantQuotient": {
        // (p x² + q x + r) ⁄ (s x² + t) en ±∞ → p ⁄ s
        const p = nonNul(6);
        const s = nonNul(5);
        const q = nonNul(9);
        const r = nonNul(9);
        const t = nonNul(9);
        if (Math.abs(p) === Math.abs(s)) continue;
        return { ...base, c: [p, q, r, s, t], a: 0, sens: Math.random() < 0.5 ? 1 : -1, forme: "infSurInf", technique: "dominant", limite: reel(p, s) };
      }
      case "dominantZero": {
        // (p x + q) ⁄ (s x² + t) en ±∞ → 0
        const p = nonNul(8);
        const q = nonNul(9);
        const s = nonNul(5);
        const t = nonNul(9);
        return { ...base, c: [p, q, s, t], a: 0, sens: Math.random() < 0.5 ? 1 : -1, forme: "infSurInf", technique: "dominant", limite: zero(0) };
      }
      case "polynome": {
        // p xⁿ + q xᵐ (n > m ≥ 1), termes de limites opposées en ±∞ → signe de p xⁿ
        const n = entre(2, 4);
        const m = entre(1, n - 1);
        const sens = Math.random() < 0.5 ? 1 : -1;
        const p = nonNul(6);
        const signeN = Math.sign(p) * sens ** n;
        const q = -signeN * sens ** m * entre(1, 9);
        return { ...base, c: [p, n, q, m], a: 0, sens: sens as 1 | -1, forme: "infMoinsInf", technique: "dominant", limite: infini(signeN as 1 | -1) };
      }
      case "conjugueRacine": {
        // √(x + c) − √x en +∞ → 0
        const c = entre(1, 9);
        return { ...base, c: [c], a: 0, sens: 1, forme: "infMoinsInf", technique: "conjugue", limite: zero(0) };
      }
      case "conjugueX": {
        // √(x² + c x) − x en +∞ → c ⁄ 2
        const c = nonNul(9);
        return { ...base, c: [c], a: 0, sens: 1, forme: "infMoinsInf", technique: "conjugue", limite: reel(c, 2) };
      }
      case "zeroFoisInfini": {
        // (x − a) · p ⁄ (x² − a²) en a → p ⁄ (2a)
        const a = nonNul(5);
        const p = nonNul(9);
        return { ...base, c: [a, p], a, sens: 0, forme: "zeroFoisInf", technique: "factoriser", limite: reel(p, 2 * a) };
      }
      case "directQuotient": {
        // (p x + q) ⁄ (x + c) en b, b + c ≠ 0 → (p b + q) ⁄ (b + c)
        const p = nonNul(5);
        const q = nonNul(9);
        const c = nonNul(6);
        const b = entre(-4, 4);
        if (b + c === 0 || p * b + q === 0 || p * c === q) continue;
        return { ...base, c: [p, q, c], a: b, sens: 0, forme: "aucune", technique: "direct", limite: reel(p * b + q, b + c) };
      }
      case "directPole": {
        // k ⁄ (x − a)² en a → ±∞ selon le signe de k (forme « k ⁄ 0⁺ »)
        const a = nonNul(5);
        const k = nonNul(9);
        return { ...base, c: [a, k], a, sens: 0, forme: "aucune", technique: "direct", limite: infini(k > 0 ? 1 : -1) };
      }
    }
  }
}

export const CATALOGUE_VARIANTES: { id: IdVarianteOR; label: string }[] = [
  { id: "somme", label: "Limite d'une somme f + g" },
  { id: "produit", label: "Limite d'un produit f · g" },
  { id: "quotient", label: "Limite d'un quotient f ⁄ g" },
  { id: "technique", label: "Forme indéterminée : quelle technique ?" },
];

export function construireAvecVarianteId(id: IdVarianteOR): ExerciceOR {
  return id === "technique" ? construireTechnique() : construireOperation(id);
}

export function genererExerciceOR(): ExerciceOR {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeur numérique de l'expression de la variante « technique » (contrôles indépendants). */
export function evaluerTechnique(e: ExerciceTechnique, x: number): number {
  const c = e.c;
  switch (e.gabarit) {
    case "differenceCarres":
      return (x * x - c[0] * c[0]) / (x - c[0]);
    case "deuxFacteurs": {
      const [a, b, cc] = c;
      return (x * x + (b - a) * x - a * b) / (x * x + (cc - a) * x - a * cc);
    }
    case "dominantQuotient":
      return (c[0] * x * x + c[1] * x + c[2]) / (c[3] * x * x + c[4]);
    case "dominantZero":
      return (c[0] * x + c[1]) / (c[2] * x * x + c[3]);
    case "polynome":
      return c[0] * x ** c[1] + c[2] * x ** c[3];
    case "conjugueRacine":
      return Math.sqrt(x + c[0]) - Math.sqrt(x);
    case "conjugueX":
      return Math.sqrt(x * x + c[0] * x) - x;
    case "zeroFoisInfini":
      return ((x - c[0]) * c[1]) / (x * x - c[0] * c[0]);
    case "directQuotient":
      return (c[0] * x + c[1]) / (x + c[2]);
    case "directPole":
      return c[1] / (x - c[0]) ** 2;
  }
}
