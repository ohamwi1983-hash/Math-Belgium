import { parmi, polyL } from "../communLimitesCalcul/outils";

/**
 * `56gen107` — « Méthode de Newton-Raphson » (5e (6h), « Dérivées et applications », point 13 `approximation-newton` ;
 * manuel : exercice 20, avec la formule CORRIGÉE x₂ = x₁ − f(x₁) ⁄ f′(x₁) — le manuel écrit f′ ⁄ f). Couche A : types et
 * générateur (`Math.random()` seul, pour `?code=`).
 *
 * Variantes : `polynome` (x³ + px + q à un seul zéro réel — dont les trois fonctions de l'exercice 20 : x³ − 2x − 5,
 * x³ − x − 1, x³ + 3x + 1 —, départ entier proche du zéro), `trigo` (x − cos x, cos x − 2x, 2 sin x − x, x + sin x − 1,
 * x − 2 cos x, cos x − x², 3 sin x − x : radians), `cycle` (la mise en garde de l'exercice 20 : f(x) = u³ − 2t²u + 2t³ avec
 * u = x − s, partie de s ou de s + t, la suite tourne en rond s → s + t → s ; x³ − 2x + 2 depuis 0 pour t = 1, s = 0).
 * Tirage libre : polynôme 2 ⁄ 5, trigo 2 ⁄ 5, cycle 1 ⁄ 5.
 * Écrans : f′(x), formule de l'itération (choix), x₂, x₃ (au millionième), puis le zéro à 10⁻⁴ près ou, pour le cycle,
 * la conclusion (choix). Cinq écrans dans tous les cas.
 */

export type VarianteNewton = "polynome" | "trigo" | "cycle";

export interface ExerciceNewton {
  variante: VarianteNewton;
  fL: string;
  fpL: string;
  trig: boolean;
  f: (x: number) => number;
  fp: (x: number) => number;
  x1: number;
  x2: number;
  /** x₃ calculé depuis x₂ exact, et depuis x₂ arrondi au millionième (les deux acceptés). */
  x3: number;
  x3Arrondi: number;
  /** Suite x₁, x₂, x₃, … jusqu'à deux valeurs aux mêmes quatre décimales (vide au-delà de x₃ pour le cycle). */
  suite: number[];
  /** Zéro vers lequel la suite s'approche (cycle : le seul zéro réel, que la méthode ne trouve pas). */
  zero: number;
  cycle: boolean;
  /** Points où comparer la dérivée tapée. */
  points: number[];
}

export const CATALOGUE_VARIANTES: { id: VarianteNewton; label: string }[] = [
  { id: "polynome", label: "Polynôme du troisième degré (comme l'exercice 20)" },
  { id: "trigo", label: "Fonction trigonométrique (radians)" },
  { id: "cycle", label: "Quand la méthode tourne en rond" },
];

const pas = (f: (x: number) => number, fp: (x: number) => number, x: number) => x - f(x) / fp(x);
const arrondi6 = (x: number) => Math.round(x * 1e6) / 1e6;
const arrondi4 = (x: number) => Math.round(x * 1e4) / 1e4;
const POINTS = [0.37, 1.61, -0.83, 2.29, -1.47, 0.91];

/** Suite de Newton jusqu'à deux valeurs successives aux mêmes quatre décimales (au moins x₁, x₂, x₃) ; `null` si elle
 * ne converge pas en huit pas ou passe par une tangente presque horizontale. */
function suiteNewton(f: (x: number) => number, fp: (x: number) => number, x1: number): number[] | null {
  const s = [x1];
  for (let k = 0; k < 8; k++) {
    const x = s[s.length - 1];
    if (Math.abs(fp(x)) < 0.3) return null;
    s.push(pas(f, fp, x));
    const n = s.length;
    if (n >= 4 && arrondi4(s[n - 1]) === arrondi4(s[n - 2]) && Math.abs(s[n - 1] - s[n - 2]) < 2e-5) return s;
  }
  return null;
}

function limiteSuite(f: (x: number) => number, fp: (x: number) => number, x: number): number {
  let y = x;
  for (let k = 0; k < 60; k++) y = pas(f, fp, y);
  return y;
}

interface Base {
  fL: string;
  fpL: string;
  f: (x: number) => number;
  fp: (x: number) => number;
  x1: number;
  trig: boolean;
}

function finir(variante: VarianteNewton, b: Base, cycle: boolean, zero: number, suite: number[]): ExerciceNewton {
  const x2 = pas(b.f, b.fp, b.x1);
  const x3 = pas(b.f, b.fp, x2);
  const x3Arrondi = pas(b.f, b.fp, arrondi6(x2));
  return { variante, ...b, x2, x3, x3Arrondi, suite, zero, cycle, points: POINTS };
}

/** Exercice 20 du manuel, puis x³ + px + q tirés (un seul zéro réel, loin d'un entier). */
const MANUEL: [number, number, number[]][] = [
  [-2, -5, [2, 3]],
  [-1, -1, [1, 2]],
  [3, 1, [0, -1]],
];

function polynome(): ExerciceNewton {
  for (;;) {
    let p: number;
    let q: number;
    let departs: number[];
    if (Math.random() < 0.3) {
      [p, q, departs] = parmi(MANUEL);
    } else {
      p = parmi([-3, -2, -1, 1, 2, 3, 4, 5]);
      q = parmi([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]);
      if (-4 * p ** 3 - 27 * q * q >= 0) continue;
      departs = [];
    }
    const f = (x: number) => x ** 3 + p * x + q;
    const fp = (x: number) => 3 * x * x + p;
    let g = -10;
    let d = 10;
    for (let i = 0; i < 80; i++) {
      const m = (g + d) / 2;
      if (f(m) < 0) g = m;
      else d = m;
    }
    const r = (g + d) / 2;
    if (Math.abs(r - Math.round(r)) < 0.08 || Math.abs(r) > 3.5) continue;
    if (departs.length === 0) departs = [Math.floor(r) - 1, Math.floor(r), Math.ceil(r), Math.ceil(r) + 1].filter((x) => Math.abs(x - r) <= 1.6);
    const x1 = parmi(departs);
    const suite = suiteNewton(f, fp, x1);
    if (!suite || Math.abs(suite[suite.length - 1] - r) > 1e-6) continue;
    if (Math.abs(suite[1] - x1) < 0.01) continue;
    return finir("polynome", { fL: polyL([1, 0, p, q]), fpL: polyL([3, 0, p]), f, fp, x1, trig: false }, false, r, suite);
  }
}

const TRIGO: { fL: string; fpL: string; f: (x: number) => number; fp: (x: number) => number; departs: number[] }[] = [
  { fL: "x-\\cos x", fpL: "1+\\sin x", f: (x) => x - Math.cos(x), fp: (x) => 1 + Math.sin(x), departs: [0, 1] },
  { fL: "\\cos x-2x", fpL: "-\\sin x-2", f: (x) => Math.cos(x) - 2 * x, fp: (x) => -Math.sin(x) - 2, departs: [0, 1] },
  { fL: "2\\sin x-x", fpL: "2\\cos x-1", f: (x) => 2 * Math.sin(x) - x, fp: (x) => 2 * Math.cos(x) - 1, departs: [2, 3] },
  { fL: "x+\\sin x-1", fpL: "1+\\cos x", f: (x) => x + Math.sin(x) - 1, fp: (x) => 1 + Math.cos(x), departs: [0, 1] },
  { fL: "x-2\\cos x", fpL: "1+2\\sin x", f: (x) => x - 2 * Math.cos(x), fp: (x) => 1 + 2 * Math.sin(x), departs: [0, 1, 2] },
  { fL: "\\cos x-x^{2}", fpL: "-\\sin x-2x", f: (x) => Math.cos(x) - x * x, fp: (x) => -Math.sin(x) - 2 * x, departs: [1, 2] },
  { fL: "3\\sin x-x", fpL: "3\\cos x-1", f: (x) => 3 * Math.sin(x) - x, fp: (x) => 3 * Math.cos(x) - 1, departs: [2, 3] },
];

function trigo(): ExerciceNewton {
  for (;;) {
    const m = parmi(TRIGO);
    const x1 = parmi(m.departs);
    const suite = suiteNewton(m.f, m.fp, x1);
    if (!suite) continue;
    const r = limiteSuite(m.f, m.fp, suite[suite.length - 1]);
    if (Math.abs(r) < 0.05 || Math.abs(m.f(r)) > 1e-12) continue;
    return finir("trigo", { fL: m.fL, fpL: m.fpL, f: m.f, fp: m.fp, x1, trig: true }, false, r, suite);
  }
}

/** f(x) = u³ − 2t²u + 2t³, u = x − s : depuis s (ou s + t), la suite alterne s, s + t, s… */
function cycle(): ExerciceNewton {
  for (;;) {
    const t = parmi([1, 2, -1, -2]);
    const s = parmi([-1, 0, 1, 2]);
    const c = [1, -3 * s, 3 * s * s - 2 * t * t, -(s ** 3) + 2 * t * t * s + 2 * t ** 3];
    if (c.some((k) => Math.abs(k) > 40)) continue;
    const f = (x: number) => c.reduce((a, k) => a * x + k, 0);
    const fp = (x: number) => 3 * x * x + 2 * c[1] * x + c[2];
    const x1 = parmi([s, s + t]);
    const x2 = pas(f, fp, x1);
    if (Math.abs(pas(f, fp, x2) - x1) > 1e-12) continue;
    let g = -20;
    let d = 20;
    for (let i = 0; i < 90; i++) {
      const m = (g + d) / 2;
      if (f(g) * f(m) <= 0) d = m;
      else g = m;
    }
    return finir("cycle", { fL: polyL(c), fpL: polyL([3, 2 * c[1], c[2]]), f, fp, x1, trig: false }, true, (g + d) / 2, [x1, x2, x1]);
  }
}

function construire(variante: VarianteNewton): ExerciceNewton {
  if (variante === "trigo") return trigo();
  if (variante === "cycle") return cycle();
  return polynome();
}

export function construireAvecVarianteId(id: string): ExerciceNewton {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "polynome") as VarianteNewton);
}

/** Tirage libre : la méthode qui tourne en rond une fois sur cinq. */
export function genererExerciceNewton(): ExerciceNewton {
  const u = Math.random();
  return construire(u < 0.4 ? "polynome" : u < 0.8 ? "trigo" : "cycle");
}
