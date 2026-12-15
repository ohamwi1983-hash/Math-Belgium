// Copie 6e (4h) de `6e-6h/core6e/varianceLoiDiscrete.ts` (64gen84 ← 6gen110, « Variables aléatoires et lois de probabilités », chantier GÉNÉRATEURS A du chapitre 7, 15/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * Couche A — modèle de `6gen110` « Variance et écart-type d'une loi discrète » (6e ch. 8, § 1).
 * Probabilités en CENTIÈMES (entiers, multiples de 5) : E(X), E(X²) et V(X) sont des décimaux EXACTS
 * calculés en entiers (S₁ = Σ xᵢpᵢ, S₂ = Σ xᵢ²pᵢ ; E = S₁/100, E(X²) = S₂/100,
 * V = (100·S₂ − S₁²)/10 000). Variante `calcul` : la loi est choisie pour que σ(X) soit un décimal
 * exact (au plus deux décimales) — l'écart-type se donne sans racine approchée. (6e (4h) : la variante
 * `risque` de 6gen110 est retirée.)
 */

export type Variante110 = "calcul";
export type Contexte110 = "gain" | "pannes" | "buts";
export type Phase110 = "esperance" | "carres" | "variance" | "ecartType";

export interface Loi110 {
  valeurs: number[];
  /** Probabilités en centièmes (somme 100). */
  probas: number[];
}

export interface Exercice110 {
  variante: Variante110;
  contexte: Contexte110;
  loi: Loi110;
}

export const s1 = (l: Loi110) => l.valeurs.reduce((a, x, i) => a + x * l.probas[i]!, 0);
export const s2 = (l: Loi110) => l.valeurs.reduce((a, x, i) => a + x * x * l.probas[i]!, 0);
/** 10 000 × V(X), entier. */
export const v10000 = (l: Loi110) => 100 * s2(l) - s1(l) ** 2;

export const esperance = (l: Loi110) => s1(l) / 100;
export const esperanceCarres = (l: Loi110) => s2(l) / 100;
export const variance = (l: Loi110) => v10000(l) / 10000;
export const ecartType = (l: Loi110) => Math.sqrt(v10000(l)) / 100;

export function phases110(_e: Exercice110): Phase110[] {
  return ["esperance", "carres", "variance", "ecartType"];
}

const entier = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const parmi = <T,>(t: readonly T[]): T => t[Math.floor(Math.random() * t.length)]!;

/** n probabilités multiples de 5 (centièmes), chacune ≥ `min`, de somme 100. */
function probas(n: number, min = 5): number[] {
  for (;;) {
    const p = Array.from({ length: n }, () => min + 5 * entier(0, Math.floor((100 - n * min) / 5)));
    const reste = 100 - p.slice(0, n - 1).reduce((a, b) => a + b, 0);
    if (reste >= min && reste % 5 === 0) {
      p[n - 1] = reste;
      return p;
    }
  }
}

function valeursDistinctes(n: number, a: number, b: number): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(entier(a, b));
  return [...s].sort((x, y) => x - y);
}

const carreParfait = (n: number) => n > 0 && Number.isInteger(Math.sqrt(n));

function loiCalcul(contexte: Contexte110): Loi110 {
  for (;;) {
    let valeurs: number[];
    if (contexte === "gain") {
      valeurs = valeursDistinctes(4, -5, 10);
      if (valeurs[0]! >= 0) continue;
    } else if (contexte === "pannes") {
      valeurs = entier(0, 1) ? [0, 1, 2, 3] : [0, 1, 2, 3, 4];
    } else valeurs = [0, 1, 2, 3, 4];
    const l = { valeurs, probas: probas(valeurs.length) };
    const v = v10000(l);
    // σ décimal exact à au plus deux décimales, différent de V (le piège σ = V reste visible) et de 1.
    if (carreParfait(v) && v !== 10000 && Math.sqrt(v) / 100 !== v / 10000) return l;
  }
}

// 6e (4h) : la variante `risque` de 6gen110 (deux jeux de même espérance : lequel a la plus grande variance ?) est retirée
// — aucun exercice du manuel 4h — avec ses tirages (`loiJeu`, `paireRisque`).

export function tirer110(variante: Variante110): Exercice110 {
  const contexte = parmi<Contexte110>(["gain", "pannes", "buts"]);
  return { variante, contexte, loi: loiCalcul(contexte) };
}
