import { entre, nonNul, parmi } from "../communRbarre56";

/**
 * `56gen67` — « Limite en un réel : suites et tableaux » (5e (6h), « Limites et asymptotes », point 3
 * `limite-reel` ; manuel explorations 4, 6, 7, 10, synthèses 6–8, exercice 3). Couche A : types et
 * générateur (`Math.random()` seul, pour `?code=`).
 * - `reel` : f en un réel a, images de a ∓ 10⁻ⁿ (n = 1, 2, 3) dans un tableau, une case à compléter ;
 *   limite à gauche, à droite, existence. Verdict (la limite existe ou non) tiré à parts égales AVANT la
 *   fonction : même signe (p x + q) ⁄ (x − a)² → ±∞, point vide (x − a)(x + b) ⁄ (x − a) → a + b ; ou signes
 *   opposés (p x + q) ⁄ (x − a), saut (fonction définie par morceaux). Images EXACTES (décimales finies).
 * - `infini` : images de ±10ⁿ ; limites en +∞ et −∞ ; asymptote horizontale (une, deux différentes, aucune).
 * - `deuxSuites` : f(x) = b + m x + cos(π ⁄ x) (exploration 10) ; deux suites qui tendent vers 0
 *   (10⁻ⁿ et 3·10⁻ⁿ) donnent deux résultats : la limite en 0 n'existe pas.
 */

export type VarianteST = "reel" | "infini" | "deuxSuites";
export type IdVarianteST = VarianteST;
export type FamilleReel = "memeSigne" | "pointVide" | "signesOpposes" | "saut";
export type FamilleInfini = "egal" | "zero" | "absolu" | "infini";

export interface ExerciceST {
  variante: VarianteST;
  famille: FamilleReel | FamilleInfini | "cosinus";
  /** reel : point a ; deuxSuites : 0. */
  a: number;
  /** Coefficients (sens propre à chaque famille, voir `evaluer` et `format.ts::fL`). */
  p: number;
  q: number;
  r: number;
  existe: boolean;
  cleCollecteur: string;
}

/* --- valeurs exactes --------------------------------------------------------------------------- */

/** f(x) en un réel quelconque (contrôles, figures). */
export function evaluer(e: ExerciceST, x: number): number {
  const { a, p, q, r } = e;
  switch (e.famille) {
    case "memeSigne":
      return (p * x + q) / (x - a) ** 2;
    case "pointVide":
      return (x * x + (p - a) * x - a * p) / (x - a);
    case "signesOpposes":
      return (p * x + q) / (x - a);
    case "saut":
      return x < a ? x + p : x + q;
    case "egal":
      return (p * x + q) / (x + r);
    case "zero":
      return (p * x + q) / (x * x + r);
    case "absolu":
      return (p * x + q) / (Math.abs(x) + r);
    case "infini":
      return (x * x + q) / (x + r);
    case "cosinus":
      return p + q * x + Math.cos(Math.PI / x);
  }
}

/** Image EXACTE de a + s·10⁻ⁿ (variante `reel`) — formules sans perte de précision. */
export function imageReel(e: ExerciceST, s: -1 | 1, n: number): number {
  const { a, p, q } = e;
  const h = 10 ** n;
  switch (e.famille) {
    case "memeSigne":
      return (p * a + q) * h * h + p * s * h;
    case "signesOpposes":
      return (p * a + q) * s * h + p;
    case "pointVide":
      return Math.round((a + p + s / h) * h) / h;
    case "saut":
      return Math.round((a + s / h + (s < 0 ? p : q)) * h) / h;
    default:
      return Number.NaN;
  }
}

/** Image de la suite (deuxSuites) : suite 1 en x = 10⁻ⁿ, suite 2 en x = 3·10⁻ⁿ — exactes. */
export function imageSuite(e: ExerciceST, suite: 1 | 2, n: number): number {
  const h = 10 ** n;
  const x = suite === 1 ? 1 / h : 3 / h;
  const c = suite === 1 ? 1 : -0.5;
  return Math.round((e.p + e.q * x + c) * h * 10) / (h * 10);
}

/** Limites à gauche et à droite (reel), en +∞ et −∞ (infini), des deux suites (deuxSuites). */
export function limites(e: ExerciceST): [number, number] {
  const { a, p, q, r } = e;
  switch (e.famille) {
    case "memeSigne": {
      const s = Math.sign(p * a + q) * Infinity;
      return [s, s];
    }
    case "pointVide":
      return [a + p, a + p];
    case "signesOpposes": {
      const s = Math.sign(p * a + q);
      return [-s * Infinity, s * Infinity];
    }
    case "saut":
      return [a + p, a + q];
    case "egal":
      return [p, p];
    case "zero":
      return [0, 0];
    case "absolu":
      return [p, -p];
    case "infini":
      return [Infinity, -Infinity];
    case "cosinus":
      return [p + 1, p - 0.5];
  }
  void r;
}

/* --- tirage ----------------------------------------------------------------------------------- */

function construireReel(): ExerciceST {
  const existe = Math.random() < 0.5; // verdict tiré AVANT la fonction
  const famille: FamilleReel = existe ? parmi<FamilleReel>(["memeSigne", "pointVide"]) : parmi<FamilleReel>(["signesOpposes", "saut"]);
  for (;;) {
    const a = entre(-4, 4);
    let p = nonNul(5);
    let q = entre(-9, 9);
    if (famille === "memeSigne" || famille === "signesOpposes") {
      if (p * a + q === 0 || Math.abs(p * a + q) > 9) continue;
    } else if (famille === "pointVide") {
      p = nonNul(6); // f = (x − a)(x + p) ⁄ (x − a)
      if (p === -a) continue;
      q = 0;
    } else {
      p = entre(-5, 5);
      q = entre(-5, 5);
      if (p === q) continue;
    }
    return { variante: "reel", famille, a, p, q, r: 0, existe, cleCollecteur: `reel/${existe ? "oui" : "non"}/${famille}` };
  }
}

function construireInfini(): ExerciceST {
  const famille = parmi<FamilleInfini>(["egal", "egal", "zero", "absolu", "infini"]);
  for (;;) {
    const p = nonNul(5);
    const q = nonNul(9);
    const r = famille === "zero" || famille === "absolu" ? entre(1, 6) : nonNul(6);
    if (famille === "egal" && q === p * r) continue;
    if (famille === "infini" && q === -r * r) continue;
    if (famille === "absolu" && (q === p * r || q === -p * r)) continue; // f constante d'un côté
    return { variante: "infini", famille, a: 0, p, q, r, existe: famille !== "infini", cleCollecteur: `infini/${famille}` };
  }
}

function construireDeuxSuites(): ExerciceST {
  return { variante: "deuxSuites", famille: "cosinus", a: 0, p: entre(-3, 3), q: parmi([0, 0, 1, 2, -1]), r: 0, existe: false, cleCollecteur: "deuxSuites/cosinus" };
}

export const CATALOGUE_VARIANTES: { id: IdVarianteST; label: string }[] = [
  { id: "reel", label: "En un réel a : tableaux à gauche et à droite" },
  { id: "infini", label: "En +∞ et en −∞ : tableaux de puissances de 10" },
  { id: "deuxSuites", label: "Deux suites, deux résultats : x + cos(π ⁄ x)" },
];

export function construireAvecVarianteId(id: IdVarianteST): ExerciceST {
  return id === "reel" ? construireReel() : id === "infini" ? construireInfini() : construireDeuxSuites();
}

export function genererExerciceST(): ExerciceST {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}
