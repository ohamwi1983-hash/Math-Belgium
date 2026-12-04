import type { Angle, Fr56, Valeur } from "../communLimitesCalcul/outils";
import { cosExact, entre, facteurL, fr56, infini, melanger, parmi, pileOuFace, PAS_DE_LIMITE, PLUS_INF, polyL, polyVal, sinExact, valEnt, valFr } from "../communLimitesCalcul/outils";

/**
 * `56gen71` — « Limite d'une fonction composée » (5e (6h), « Limites et asymptotes », point 7 `regles-calcul` ;
 * manuel : théorème 4.25, exercices 17 série 7 et 24). Couche A : types et générateur (`Math.random()` seul, pour
 * `?code=`).
 *
 * Variantes :
 * - `racine` : h(x) = √(R(x)) en +∞ ou −∞, R rationnelle (degrés égaux → u tend vers a/d ; ou numérateur de degré 3
 *   → u tend vers +∞) ;
 * - `trigo` : h(x) = sin(u) ou cos(u), u = (nπx + c)/(dx + e) → angle remarquable nπ/d, ou u = k/x, kπ/(x + b) → 0 ;
 * - `unCote` : h(x) = √(R(x)) ou k/√(R(x)), R = N(x)/((x − p)(x − q)), en p : R tend vers +∞ d'un côté et −∞ de
 *   l'autre — h n'est définie que d'un côté (exercice 17 série 7 j) ;
 * - `theoreme` : f et g données (g définie par morceaux), « peut-on appliquer le théorème ? » (exercice 24) — oui
 *   (g a une limite en β) une fois sur deux, AVANT le reste du tirage.
 */

export type VarianteComposee = "racine" | "trigo" | "unCote" | "theoreme";

/** Décomposition proposée dans le choix « h = g ∘ f » : f(x) et g(u) en KaTeX. */
export interface Decomposition {
  id: "bonne" | "inverse" | "morceau";
  f: string;
  g: string;
}

export interface ExerciceRacine {
  variante: "racine";
  /** x → +∞ ou −∞. */
  sens: 1 | -1;
  num: number[];
  den: number[];
  /** Limite de u = R(x) (fraction a/d, ou +∞). */
  limU: Valeur;
  limUFr: Fr56 | null;
  /** Limite de h = √u. */
  limH: Valeur;
  options: Decomposition[];
}

export interface ExerciceTrigo {
  variante: "trigo";
  sens: 1 | -1;
  fn: "sin" | "cos";
  /** u = (nπx + c)/(dx + e) (`angle`) ou u = k/x, u = kπ/(x + b) (`zero`). */
  forme: "angle" | "zeroX" | "zeroPi";
  n: number;
  c: number;
  d: number;
  e: number;
  k: number;
  b: number;
  theta: Angle;
  limH: Valeur;
  options: Decomposition[];
}

export interface ExerciceUnCote {
  variante: "unCote";
  p: number;
  q: number;
  num: number[];
  /** Côté où R > 0 (h définie) : +1 à droite de p, −1 à gauche. */
  cote: 1 | -1;
  /** h = √u (`racine`) ou k/√u (`inverse`). */
  exterieur: "racine" | "inverse";
  k: number;
  /** Limites de u en p⁻ et p⁺. */
  limUGauche: Valeur;
  limUDroite: Valeur;
  limH: Valeur;
}

export type FamilleF = "xSinus" | "inverse" | "trou" | "sinusSurX";
export type FamilleG = "deplace" | "saut" | "affine" | "trouG";

export interface ExerciceTheoreme {
  variante: "theoreme";
  familleF: FamilleF;
  familleG: FamilleG;
  /** Point α (nombre, ou +∞ / −∞ en `sens`). */
  alpha: number;
  sens: 0 | 1 | -1;
  /** f : k (inverse), a (trou). */
  k: number;
  a: number;
  beta: number;
  /** g : valeurs c, d (morceaux) ; m, n (affine). */
  c: number;
  dg: number;
  m: number;
  nAff: number;
  /** f prend la valeur β une infinité de fois près de α (x sin(1/x), sin x / x). */
  atteintBeta: boolean;
  applicable: boolean;
  limH: Valeur;
}

export type ExerciceComposee = ExerciceRacine | ExerciceTrigo | ExerciceUnCote | ExerciceTheoreme;

export const CATALOGUE_VARIANTES: { id: VarianteComposee; label: string }[] = [
  { id: "racine", label: "Racine d'une fonction rationnelle en +∞ ou −∞" },
  { id: "trigo", label: "Sinus ou cosinus d'une fonction qui tend vers un angle" },
  { id: "unCote", label: "Racine définie d'un seul côté (limite à gauche ou à droite)" },
  { id: "theoreme", label: "Peut-on appliquer le théorème ? (fonction définie par morceaux)" },
];

/* ------------------------------------------------------------------------------------------------
 * racine
 * ---------------------------------------------------------------------------------------------- */

/** a/d (réduit) et √(a/d) exacte. */
const RAPPORTS: { a: number; d: number; racine: Valeur }[] = [
  { a: 4, d: 1, racine: valEnt(2) },
  { a: 9, d: 1, racine: valEnt(3) },
  { a: 1, d: 4, racine: valFr(fr56(1, 2)) },
  { a: 9, d: 4, racine: valFr(fr56(3, 2)) },
  { a: 4, d: 9, racine: valFr(fr56(2, 3)) },
  { a: 1, d: 9, racine: valFr(fr56(1, 3)) },
  { a: 16, d: 9, racine: valFr(fr56(4, 3)) },
  { a: 2, d: 1, racine: { v: Math.SQRT2, l: "\\sqrt{2}" } },
  { a: 3, d: 1, racine: { v: Math.sqrt(3), l: "\\sqrt{3}" } },
  { a: 5, d: 1, racine: { v: Math.sqrt(5), l: "\\sqrt{5}" } },
  { a: 1, d: 2, racine: { v: Math.SQRT2 / 2, l: "\\dfrac{\\sqrt{2}}{2}" } },
  { a: 1, d: 3, racine: { v: Math.sqrt(3) / 3, l: "\\dfrac{\\sqrt{3}}{3}" } },
];

const nonNul = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};

function construireRacine(): ExerciceRacine {
  const sens: 1 | -1 = pileOuFace() ? 1 : -1;
  if (Math.random() < 0.3) {
    // Numérateur de degré 3 : u tend vers +∞ (signe de a choisi pour cela), donc h aussi.
    const d = entre(1, 3);
    const a = sens * entre(1, 3);
    const num = [a, 0, nonNul(-6, 6), entre(-9, 9)];
    const den = [d, 0, entre(1, 9)];
    return { variante: "racine", sens, num, den, limU: PLUS_INF, limUFr: null, limH: PLUS_INF, options: [] };
  }
  const r = parmi(RAPPORTS);
  const k = r.a * r.d <= 9 ? entre(1, 3) : 1;
  const num = [k * r.a, entre(-6, 6), entre(-9, 9)];
  const den = [k * r.d, 0, entre(1, 9)];
  if (num[1] === 0 && num[2] === 0) num[2] = entre(1, 5);
  return { variante: "racine", sens, num, den, limU: valFr(fr56(r.a, r.d)), limUFr: fr56(r.a, r.d), limH: r.racine, options: [] };
}

/* ------------------------------------------------------------------------------------------------
 * trigo
 * ---------------------------------------------------------------------------------------------- */

const ANGLES: Angle[] = [
  { n: 1, d: 6 },
  { n: 1, d: 4 },
  { n: 1, d: 3 },
  { n: 1, d: 2 },
  { n: 2, d: 3 },
  { n: 3, d: 4 },
  { n: 5, d: 6 },
  { n: 1, d: 1 },
];

function construireTrigo(): ExerciceTrigo {
  const sens: 1 | -1 = pileOuFace() ? 1 : -1;
  const fn = pileOuFace() ? "sin" : "cos";
  const t = Math.random();
  if (t < 0.65) {
    const theta = parmi(ANGLES);
    const mult = theta.d <= 3 && pileOuFace() ? 2 : 1;
    const n = theta.n * mult;
    const d = theta.d * mult;
    const c = nonNul(-5, 5);
    const e = nonNul(-5, 5);
    const val = fn === "sin" ? sinExact(theta) : cosExact(theta);
    return { variante: "trigo", sens, fn, forme: "angle", n, c, d, e, k: 0, b: 0, theta, limH: val, options: [] };
  }
  const forme = pileOuFace() ? "zeroX" : "zeroPi";
  const k = parmi([1, 2, 3, 5, -1, -2, -3]);
  const b = forme === "zeroPi" ? nonNul(-4, 4) : 0;
  const theta = { n: 0, d: 1 };
  const val = fn === "sin" ? sinExact(theta) : cosExact(theta);
  return { variante: "trigo", sens, fn, forme, n: 0, c: 0, d: 1, e: 0, k, b, theta, limH: val, options: [] };
}

/* ------------------------------------------------------------------------------------------------
 * unCote
 * ---------------------------------------------------------------------------------------------- */

function construireUnCote(): ExerciceUnCote {
  for (;;) {
    const cote: 1 | -1 = pileOuFace() ? 1 : -1;
    const p = entre(-4, 5);
    const q = entre(-4, 5);
    if (q === p) continue;
    const num = [entre(1, 3), entre(-6, 6), entre(-9, 9)];
    const Np = polyVal(num, p);
    const Nq = polyVal(num, q);
    if (Np === 0 || Nq === 0) continue;
    // Signe de R juste à droite de p : signe(N(p)) · signe(p − q) ; on veut R > 0 du côté `cote`.
    const droite = Math.sign(Np) * Math.sign(p - q);
    if (droite * cote <= 0) continue;
    const exterieur = Math.random() < 0.6 ? "racine" : "inverse";
    const k = exterieur === "inverse" ? entre(1, 3) : 1;
    const limUDroite = infini(droite);
    const limUGauche = infini(-droite);
    return { variante: "unCote", p, q, num, cote, exterieur, k, limUGauche, limUDroite, limH: exterieur === "racine" ? PLUS_INF : valEnt(0) };
  }
}

/* ------------------------------------------------------------------------------------------------
 * theoreme (exercice 24)
 * ---------------------------------------------------------------------------------------------- */

function construireTheoreme(): ExerciceTheoreme {
  // Verdict tiré AVANT le reste (et gardé si un tirage est refait) : oui ⁄ non à parts égales.
  const applicable = pileOuFace();
  for (;;) {
    const familleF = parmi<FamilleF>(["xSinus", "inverse", "trou", "sinusSurX"]);
    let alpha = 0;
    let sens: 0 | 1 | -1 = 0;
    let k = 0;
    let a = 0;
    let beta = 0;
    let atteintBeta = false;
    if (familleF === "xSinus") atteintBeta = true;
    else if (familleF === "inverse") {
      sens = pileOuFace() ? 1 : -1;
      k = parmi([1, 2, 3, -1, -2]);
    } else if (familleF === "trou") {
      a = nonNul(-3, 3);
      alpha = a;
      beta = 2 * a;
    } else {
      sens = 1;
      atteintBeta = true;
    }
    let familleG: FamilleG;
    if (applicable) familleG = familleF === "trou" || familleF === "inverse" ? parmi<FamilleG>(["affine", "trouG"]) : "affine";
    else familleG = pileOuFace() ? "deplace" : "saut";
    const c = entre(-3, 4);
    let dg = entre(-3, 4);
    if (dg === c) dg = c + entre(1, 3);
    const m = nonNul(-3, 3);
    const nAff = entre(-4, 5);
    let limH: Valeur;
    if (familleG === "affine") limH = valEnt(m * beta + nAff);
    else if (familleG === "trouG") limH = valEnt(2 * beta);
    else if (familleG === "deplace") limH = atteintBeta ? PAS_DE_LIMITE : valEnt(c);
    else {
      // Saut : g vaut c à gauche de β, d à droite (et en β). f = k/x en ±∞ reste d'un seul côté de 0.
      if (familleF === "inverse") limH = valEnt(k * sens > 0 ? dg : c);
      else limH = PAS_DE_LIMITE;
    }
    if (familleG === "trouG" && beta === 0) continue;
    return { variante: "theoreme", familleF, familleG, alpha, sens, k, a, beta, c, dg, m, nAff, atteintBeta, applicable, limH };
  }
}

/* ------------------------------------------------------------------------------------------------ */

function construire(variante: VarianteComposee): ExerciceComposee {
  switch (variante) {
    case "racine": {
      const e = construireRacine();
      e.options = melanger(decompositionsRacine(e));
      return e;
    }
    case "trigo": {
      const e = construireTrigo();
      e.options = melanger(decompositionsTrigo(e));
      return e;
    }
    case "unCote":
      return construireUnCote();
    case "theoreme":
      return construireTheoreme();
  }
}

export function construireAvecVarianteId(id: string): ExerciceComposee {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "racine") as VarianteComposee);
}

export function genererExerciceComposee(): ExerciceComposee {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/* ------------------------------------------------------------------------------------------------
 * Écritures partagées (énoncé, options, corrigé)
 * ---------------------------------------------------------------------------------------------- */

export const fractionL = (num: number[], den: number[], v = "x") => `\\dfrac{${polyL(num, v)}}{${polyL(den, v)}}`;

/** Argument u(x) de `trigo`, écrit avec la variable v. */
export function argTrigoL(e: ExerciceTrigo, v = "x"): string {
  if (e.forme === "angle") {
    const nPi = e.n === 1 ? "\\pi" : `${e.n}\\pi`;
    const c = e.c > 0 ? `+${e.c}` : `-${-e.c}`;
    const dv = e.d === 1 ? v : `${e.d}${v}`;
    const ee = e.e > 0 ? `+${e.e}` : `-${-e.e}`;
    return `\\dfrac{${nPi} ${v}${c}}{${dv}${ee}}`;
  }
  if (e.forme === "zeroX") return e.k < 0 ? `-\\dfrac{${-e.k}}{${v}}` : `\\dfrac{${e.k}}{${v}}`;
  const kPi = Math.abs(e.k) === 1 ? "\\pi" : `${Math.abs(e.k)}\\pi`;
  return `${e.k < 0 ? "-" : ""}\\dfrac{${kPi}}{${facteurL(-e.b, v)}}`;
}

export const hTrigoL = (e: ExerciceTrigo) => `\\${e.fn}\\left(${argTrigoL(e)}\\right)`;
export const hRacineL = (e: ExerciceRacine) => `\\sqrt{${fractionL(e.num, e.den)}}`;

function decompositionsRacine(e: ExerciceRacine): Decomposition[] {
  return [
    { id: "bonne", f: fractionL(e.num, e.den), g: "\\sqrt{u}" },
    { id: "inverse", f: "\\sqrt{x}", g: fractionL(e.num, e.den, "u") },
    { id: "morceau", f: polyL(e.num), g: `\\dfrac{\\sqrt{u}}{${polyL(e.den)}}` },
  ];
}

function decompositionsTrigo(e: ExerciceTrigo): Decomposition[] {
  // « morceau » : angle → g dépend encore de x (ce n'est pas une fonction de u seul) ; formes en 0 → l'expression
  // intérieure est écrite deux fois (g(f(x)) redonne sin x ou sin(x − b), jamais h).
  const morceau = e.forme === "angle" ? `${e.n === 1 ? "" : e.n}\\pi x${e.c > 0 ? `+${e.c}` : `-${-e.c}`}` : argTrigoL(e);
  const gMorceau = e.forme === "angle" ? `\\${e.fn}\\left(\\dfrac{u}{${e.d === 1 ? "x" : `${e.d}x`}${e.e > 0 ? `+${e.e}` : `-${-e.e}`}}\\right)` : `\\${e.fn}\\left(${argTrigoL(e, "u")}\\right)`;
  return [
    { id: "bonne", f: argTrigoL(e), g: `\\${e.fn} u` },
    { id: "inverse", f: `\\${e.fn} x`, g: argTrigoL(e, "u") },
    { id: "morceau", f: morceau, g: gMorceau },
  ];
}

export const DENOMINATEUR_UN_COTE = (e: ExerciceUnCote) => [1, -(e.p + e.q), e.p * e.q];
export const radicandeL = (e: ExerciceUnCote) => fractionL(e.num, DENOMINATEUR_UN_COTE(e));
export function hUnCoteL(e: ExerciceUnCote): string {
  const r = `\\sqrt{${radicandeL(e)}}`;
  return e.exterieur === "racine" ? r : `\\dfrac{${e.k}}{${r}}`;
}

/** Valeur de h (contrôles indépendants). */
export function valeurH(e: ExerciceComposee, x: number): number {
  switch (e.variante) {
    case "racine":
      return Math.sqrt(polyVal(e.num, x) / polyVal(e.den, x));
    case "trigo": {
      const u = e.forme === "angle" ? (e.n * Math.PI * x + e.c) / (e.d * x + e.e) : e.forme === "zeroX" ? e.k / x : (e.k * Math.PI) / (x - e.b);
      return e.fn === "sin" ? Math.sin(u) : Math.cos(u);
    }
    case "unCote": {
      const u = polyVal(e.num, x) / polyVal(DENOMINATEUR_UN_COTE(e), x);
      return e.exterieur === "racine" ? Math.sqrt(u) : e.k / Math.sqrt(u);
    }
    case "theoreme": {
      const f = valeurF(e, x);
      return valeurG(e, f);
    }
  }
}

export function valeurF(e: ExerciceTheoreme, x: number): number {
  switch (e.familleF) {
    case "xSinus":
      return x === 0 ? 0 : x * Math.sin(1 / x);
    case "inverse":
      return e.k / x;
    case "trou":
      return (x * x - e.a * e.a) / (x - e.a);
    case "sinusSurX":
      return Math.sin(x) / x;
  }
}
export function valeurG(e: ExerciceTheoreme, y: number): number {
  switch (e.familleG) {
    case "deplace":
      return y === e.beta ? e.dg : e.c;
    case "saut":
      return y < e.beta ? e.c : e.dg;
    case "affine":
      return e.m * y + e.nAff;
    case "trouG":
      return (y * y - e.beta * e.beta) / (y - e.beta);
  }
}
