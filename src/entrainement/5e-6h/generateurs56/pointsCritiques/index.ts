import { entre, parmi, polyL } from "../communLimitesCalcul/outils";
import { fr56, latexF } from "../../commun56/fraction56";
import type { Dual } from "../communDerivees56";
import { add, cst, kmul, mul, polyD, powQ, sqrtD } from "../communDerivees56";

/**
 * `56gen105` — « Points critiques : extremum, inflexion ou point non dérivable » (5e (6h), « Dérivées et applications »,
 * point 9 `concavite-inflexion` ; manuel : synthèses 10, 12–14, exercices 11, 12, 21). Couche A : types et générateur
 * (`Math.random()` seul, pour `?code=`).
 * Variantes :
 * - `polynome` (ex. 21.1, 21.3) : cubique p(x³ … ) à deux extremums, p(3x⁴ − 4sx³) + t (inflexion à tangente
 *   horizontale en 0 et extremum en s), p(x⁴ − 2m²x²) + t (trois extremums), p(x − r)³ + t (inflexion à tangente
 *   horizontale — piège : f′(r) = 0 sans extremum), p(x − r)⁴ + t (extremum alors que f″(r) = 0) ;
 * - `rationnelle` (ex. 21.2, 21.4) : kx ⁄ (x² + m²), x² + 2c³ ⁄ x (0 hors du domaine), (x² + m²) ⁄ x ;
 * - `nonDerivable` (ex. 21.5, 21.6) : ∛((x² − m²)²) (rebroussements en ±m, maximum en 0), ∛(x³ − kx²) (rebroussement en
 *   0, tangente verticale en k, extremum en 2k ⁄ 3), √(x³ + kx²) (point anguleux en 0, maximum en −2k ⁄ 3 ; −k est une
 *   borne, pas un point intérieur) ;
 * - `concavite` : f″(x) et points d'inflexion — cubique (un), p(x⁴ − 6m²x²) + sx + t (deux), p(x − r)⁴ + sx + t (aucun :
 *   f″(r) = 0 sans changement de signe), kx ⁄ (x² + m²) (trois : 0 et ±m√3).
 * Écrans : f′(x), réels critiques (« Aucun / Au moins un » puis un champ par valeur), nature de chacun (boutons propres
 * au champ : selon que f′ s'annule ou n'existe pas) ; variante `concavite` : f′(x), f″(x), points d'inflexion.
 */

export type VariantePoints = "polynome" | "rationnelle" | "nonDerivable" | "concavite";
export type Nature = "max" | "min" | "inflexionH" | "anguleux" | "rebroussement" | "verticale";

export interface PointCritique {
  v: number;
  l: string;
  nature: Nature;
  /** f′(v) = 0 (sinon f′(v) n'existe pas). */
  nul: boolean;
}

export interface ExercicePoints {
  variante: VariantePoints;
  gabarit: string;
  params: number[];
  fL: string;
  fpL: string;
  /** Forme factorisée de f′ (corrigé, aides) ; vide si fpL suffit. */
  fpFactL: string;
  fsecL: string;
  /** Domaine (KaTeX) et sa description. */
  domL: string;
  f: (x: Dual) => Dual;
  fsec: (x: number) => number;
  points: PointCritique[];
  inflexions: { v: number; l: string }[];
  /** Réels à ne pas confondre avec des points critiques (hors domaine, borne). */
  pieges: { v: number; l: string; raison: "horsDomaine" | "borne" }[];
  /** Points où l'on compare les saisies (domaine, hors des points critiques). */
  echantillon: number[];
}

export const CATALOGUE_VARIANTES: { id: VariantePoints; label: string }[] = [
  { id: "polynome", label: "Polynômes : extremums et inflexion à tangente horizontale" },
  { id: "rationnelle", label: "Fonctions rationnelles : extremums, réels hors du domaine" },
  { id: "nonDerivable", label: "Points non dérivables : anguleux, rebroussement, tangente verticale" },
  { id: "concavite", label: "Concavité : f″ et points d'inflexion (0, 1, 2 ou 3)" },
];

const coef = (k: number) => (k === 1 ? "" : k === -1 ? "-" : `${k}`);
const xMoins = (r: number) => (r === 0 ? "x" : r > 0 ? `x-${r}` : `x+${-r}`);
const terme = (k: number) => (k === 0 ? "" : k > 0 ? `+${k}` : `-${-k}`);
const nz = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};
const P = (v: number, nature: Nature, nul = true, l = `${v}`): PointCritique => ({ v, l, nature, nul });

type Base = Omit<ExercicePoints, "variante" | "echantillon">;

function polynome(): Base {
  const gab = parmi(["deuxExtremums", "inflexionExtremum", "troisExtremums", "cube", "quartique"]);
  const t = entre(-5, 5);
  const p = parmi([1, -1]);
  if (gab === "deuxExtremums") {
    for (;;) {
      const r1 = entre(-4, 2);
      const r2 = r1 + parmi([2, 4]);
      const pp = parmi([1, -1, 2]);
      const co = [pp, (-3 * pp * (r1 + r2)) / 2, 3 * pp * r1 * r2, t];
      if (!Number.isInteger(co[1])) continue;
      return { gabarit: gab, params: [pp, r1, r2, t], fL: polyL(co), fpL: polyL([3 * pp, -3 * pp * (r1 + r2), 3 * pp * r1 * r2]), fpFactL: `${3 * pp}(${xMoins(r1)})(${xMoins(r2)})`, fsecL: "", domL: "\\mathbb{R}", f: (x) => polyD(co, x), fsec: () => 0, points: [P(r1, pp > 0 ? "max" : "min"), P(r2, pp > 0 ? "min" : "max")], inflexions: [], pieges: [] };
    }
  }
  if (gab === "inflexionExtremum") {
    const s = parmi([1, 2, 3, -1, -2, -3]);
    const co = [3 * p, -4 * p * s, 0, 0, t];
    const pts = [P(0, "inflexionH"), P(s, p > 0 ? "min" : "max")].sort((a, b) => a.v - b.v);
    return { gabarit: gab, params: [p, s, t], fL: polyL(co), fpL: polyL([12 * p, -12 * p * s, 0, 0]), fpFactL: `${12 * p}x^{2}(${xMoins(s)})`, fsecL: "", domL: "\\mathbb{R}", f: (x) => polyD(co, x), fsec: () => 0, points: pts, inflexions: [], pieges: [] };
  }
  if (gab === "troisExtremums") {
    const m = parmi([1, 2, 3]);
    const co = [p, 0, -2 * p * m * m, 0, t];
    const ext = p > 0 ? "min" : "max";
    return { gabarit: gab, params: [p, m, t], fL: polyL(co), fpL: polyL([4 * p, 0, -4 * p * m * m, 0]), fpFactL: `${4 * p}x(${xMoins(m)})(${xMoins(-m)})`, fsecL: "", domL: "\\mathbb{R}", f: (x) => polyD(co, x), fsec: () => 0, points: [P(-m, ext), P(0, p > 0 ? "max" : "min"), P(m, ext)], inflexions: [], pieges: [] };
  }
  const r = nz(-3, 3);
  const n = gab === "cube" ? 3 : 4;
  const pp = parmi([1, -1, 2, -2]);
  return {
    gabarit: gab,
    params: [pp, r, t],
    fL: `${coef(pp)}\\left(${xMoins(r)}\\right)^{${n}}${terme(t)}`,
    fpL: `${n * pp}\\left(${xMoins(r)}\\right)^{${n - 1}}`,
    fpFactL: "",
    fsecL: "",
    domL: "\\mathbb{R}",
    f: (x) => add(kmul(pp, powQ(add(x, cst(-r)), n)), cst(t)),
    fsec: () => 0,
    points: [P(r, n === 3 ? "inflexionH" : pp > 0 ? "min" : "max")],
    inflexions: [],
    pieges: [],
  };
}

function rationnelle(): Base {
  const gab = parmi(["kxSurCarre", "carrePlusInverse", "quotient"]);
  if (gab === "kxSurCarre") {
    const k = parmi([1, 2, 3, 4, -2, -1]);
    const m = parmi([1, 2, 3]);
    const m2 = m * m;
    return {
      gabarit: gab,
      params: [k, m],
      fL: `\\dfrac{${coef(k)}x}{x^{2}+${m2}}`,
      fpL: `\\dfrac{${polyL([-k, 0, k * m2])}}{\\left(x^{2}+${m2}\\right)^{2}}`,
      fpFactL: "",
      fsecL: "",
      domL: "\\mathbb{R}",
      f: (x) => mul(kmul(k, x), powQ(add(mul(x, x), cst(m2)), -1)),
      fsec: () => 0,
      points: [P(-m, k > 0 ? "min" : "max"), P(m, k > 0 ? "max" : "min")],
      inflexions: [],
      pieges: [],
    };
  }
  if (gab === "carrePlusInverse") {
    const c = parmi([1, 2, -1, -2, 3]);
    const K = 2 * c * c * c;
    return {
      gabarit: gab,
      params: [c],
      fL: `x^{2}${K < 0 ? "-" : "+"}\\dfrac{${Math.abs(K)}}{x}`,
      fpL: `2x${K < 0 ? "+" : "-"}\\dfrac{${Math.abs(K)}}{x^{2}}`,
      fpFactL: `\\dfrac{2\\left(${polyL([1, 0, 0, -c * c * c])}\\right)}{x^{2}}`,
      fsecL: "",
      domL: "\\mathbb{R}_{0}",
      f: (x) => add(mul(x, x), kmul(K, powQ(x, -1))),
      fsec: () => 0,
      points: [P(c, "min")],
      inflexions: [],
      pieges: [{ v: 0, l: "0", raison: "horsDomaine" }],
    };
  }
  const m = parmi([1, 2, 3]);
  const m2 = m * m;
  return {
    gabarit: gab,
    params: [m],
    fL: `\\dfrac{x^{2}+${m2}}{x}`,
    fpL: `\\dfrac{x^{2}-${m2}}{x^{2}}`,
    fpFactL: "",
    fsecL: "",
    domL: "\\mathbb{R}_{0}",
    f: (x) => mul(add(mul(x, x), cst(m2)), powQ(x, -1)),
    fsec: () => 0,
    points: [P(-m, "max"), P(m, "min")],
    inflexions: [],
    pieges: [{ v: 0, l: "0", raison: "horsDomaine" }],
  };
}

function nonDerivable(): Base {
  const gab = parmi(["cbrtCarre", "cbrtCubique", "racineCubique"]);
  if (gab === "cbrtCarre") {
    const m = parmi([1, 2, 3]);
    const m2 = m * m;
    return {
      gabarit: gab,
      params: [m],
      fL: `\\sqrt[3]{\\left(x^{2}-${m2}\\right)^{2}}`,
      fpL: `\\dfrac{4x}{3\\sqrt[3]{x^{2}-${m2}}}`,
      fpFactL: "",
      fsecL: "",
      domL: "\\mathbb{R}",
      f: (x) => powQ(add(mul(x, x), cst(-m2)), 2, 3),
      fsec: () => 0,
      points: [P(-m, "rebroussement", false), P(0, "max"), P(m, "rebroussement", false)],
      inflexions: [],
      pieges: [],
    };
  }
  if (gab === "cbrtCubique") {
    const k = parmi([1, 2, 3, -1, -2, -3]);
    const g = polyL([1, -k, 0, 0]);
    const F = fr56(2 * k, 3);
    const pts = [P(0, "rebroussement", false), P(k, "verticale", false), P(F.n / F.d, k > 0 ? "min" : "max", true, latexF(F))].sort((a, b) => a.v - b.v);
    return {
      gabarit: gab,
      params: [k],
      fL: `\\sqrt[3]{${g}}`,
      fpL: `\\dfrac{${polyL([3, -2 * k, 0])}}{3\\sqrt[3]{\\left(${g}\\right)^{2}}}`,
      fpFactL: "",
      fsecL: "",
      domL: "\\mathbb{R}",
      f: (x) => powQ(polyD([1, -k, 0, 0], x), 1, 3),
      fsec: () => 0,
      points: pts,
      inflexions: [],
      pieges: [],
    };
  }
  const k = parmi([1, 2, 3, 4]);
  const g = polyL([1, k, 0, 0]);
  const F = fr56(-2 * k, 3);
  return {
    gabarit: gab,
    params: [k],
    fL: `\\sqrt{${g}}`,
    fpL: `\\dfrac{${polyL([3, 2 * k, 0])}}{2\\sqrt{${g}}}`,
    fpFactL: "",
    fsecL: "",
    domL: `\\left[${-k}\\,;+\\infty\\right[`,
    f: (x) => sqrtD(polyD([1, k, 0, 0], x)),
    fsec: () => 0,
    points: [P(F.n / F.d, "max", true, latexF(F)), P(0, "anguleux", false)],
    inflexions: [],
    pieges: [{ v: -k, l: `${-k}`, raison: "borne" }],
  };
}

function concavite(): Base {
  const gab = parmi(["cubique", "quartiqueDeux", "quartiqueAucun", "rationnelle"]);
  const t = entre(-5, 5);
  const s = entre(-4, 4);
  if (gab === "cubique") {
    const p = parmi([1, -1, 2]);
    const i = nz(-3, 3);
    const co = [p, -3 * p * i, s, t];
    return { gabarit: gab, params: [p, i, s, t], fL: polyL(co), fpL: polyL([3 * p, -6 * p * i, s]), fpFactL: "", fsecL: polyL([6 * p, -6 * p * i]), domL: "\\mathbb{R}", f: (x) => polyD(co, x), fsec: (x) => 6 * p * x - 6 * p * i, points: [], inflexions: [{ v: i, l: `${i}` }], pieges: [] };
  }
  if (gab === "quartiqueDeux") {
    const p = parmi([1, -1]);
    const m = parmi([1, 2]);
    const co = [p, 0, -6 * p * m * m, s, t];
    return { gabarit: gab, params: [p, m, s, t], fL: polyL(co), fpL: polyL([4 * p, 0, -12 * p * m * m, s]), fpFactL: "", fsecL: polyL([12 * p, 0, -12 * p * m * m]), domL: "\\mathbb{R}", f: (x) => polyD(co, x), fsec: (x) => 12 * p * (x * x - m * m), points: [], inflexions: [{ v: -m, l: `${-m}` }, { v: m, l: `${m}` }], pieges: [] };
  }
  if (gab === "quartiqueAucun") {
    const p = parmi([1, -1, 2]);
    const r = nz(-2, 2);
    return {
      gabarit: gab,
      params: [p, r, s, t],
      fL: `${coef(p)}\\left(${xMoins(r)}\\right)^{4}${s === 0 ? "" : s === 1 ? "+x" : s === -1 ? "-x" : `${terme(s)}x`}${terme(t)}`,
      fpL: `${4 * p}\\left(${xMoins(r)}\\right)^{3}${terme(s)}`,
      fpFactL: "",
      fsecL: `${12 * p}\\left(${xMoins(r)}\\right)^{2}`,
      domL: "\\mathbb{R}",
      f: (x) => add(kmul(p, powQ(add(x, cst(-r)), 4)), kmul(s, x), cst(t)),
      fsec: (x) => 12 * p * (x - r) * (x - r),
      points: [],
      inflexions: [],
      pieges: [],
    };
  }
  const k = parmi([1, 2, 3, -1, -2]);
  const m = parmi([1, 2, 3]);
  const m2 = m * m;
  const racL = (sg: number) => `${sg < 0 ? "-" : ""}${m === 1 ? "" : m}\\sqrt{3}`;
  return {
    gabarit: gab,
    params: [k, m],
    fL: `\\dfrac{${coef(k)}x}{x^{2}+${m2}}`,
    fpL: `\\dfrac{${polyL([-k, 0, k * m2])}}{\\left(x^{2}+${m2}\\right)^{2}}`,
    fpFactL: "",
    fsecL: `\\dfrac{${coef(2 * k)}x\\left(x^{2}-${3 * m2}\\right)}{\\left(x^{2}+${m2}\\right)^{3}}`,
    domL: "\\mathbb{R}",
    f: (x) => mul(kmul(k, x), powQ(add(mul(x, x), cst(m2)), -1)),
    fsec: (x) => (2 * k * x * (x * x - 3 * m2)) / Math.pow(x * x + m2, 3),
    points: [],
    inflexions: [
      { v: -m * Math.sqrt(3), l: racL(-1) },
      { v: 0, l: "0" },
      { v: m * Math.sqrt(3), l: racL(1) },
    ],
    pieges: [],
  };
}

const CANDIDATS = [0.37, -0.83, 1.21, 0.62, -1.37, 1.74, -0.21, 2.33, 0.11, -2.6, 2.9, 3.4, -3.1, 1.48, -0.55, 4.1];

function construire(v: VariantePoints): ExercicePoints {
  const b = v === "polynome" ? polynome() : v === "rationnelle" ? rationnelle() : v === "nonDerivable" ? nonDerivable() : concavite();
  const borneInf = b.gabarit === "racineCubique" ? -b.params[0] : -Infinity;
  const exclus = [...b.points.map((p) => p.v), ...b.pieges.map((p) => p.v)];
  const echantillon = CANDIDATS.filter((x) => x > borneInf + 0.05 && exclus.every((c) => Math.abs(x - c) > 0.05)).filter((x) => {
    const r = b.f({ v: x, d: 1 });
    return Number.isFinite(r.v) && Number.isFinite(r.d) && Math.abs(r.d) < 1e5;
  });
  return { ...b, variante: v, echantillon: echantillon.slice(0, 8) };
}

export function construireAvecVarianteId(id: string): ExercicePoints {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "polynome") as VariantePoints);
}

export function genererExercicePoints(): ExercicePoints {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Valeurs de f′ (nombre dual) et de f. */
export const fp = (e: ExercicePoints, x: number) => e.f({ v: x, d: 1 }).d;
export const fv = (e: ExercicePoints, x: number) => e.f({ v: x, d: 0 }).v;
