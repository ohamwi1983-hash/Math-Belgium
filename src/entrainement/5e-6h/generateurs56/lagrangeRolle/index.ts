import { entre, parmi, polyL, polyVal } from "../communLimitesCalcul/outils";
import { fr56, latexF, subF, valF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";
import { pgcd } from "../../commun56/lecture56";
import { resoudre } from "../parametreContinuite";
import type { Solution } from "../parametreContinuite";
import { casesL } from "../communContinuite";

/**
 * `56gen104` — « Théorèmes de Lagrange et de Rolle » (5e (6h), « Dérivées et applications », point 7
 * `lagrange-croissance` ; manuel : synthèse 11, exploration 12, exercice 29 b ; théorèmes ADMIS comme le manuel).
 * Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 * Variantes :
 * - `hypotheses` : f sur [a ; b] ; le théorème s'applique ou non (tiré à parts égales AVANT les nombres) — polynôme,
 *   √(x − a) (dérivable seulement sur ]a ; b] : le théorème s'applique), |x − c| ou k ⁄ (x − c) avec c hors de
 *   l'intervalle (s'appliquent) ; |x − c| et ∛(x − c) avec c dans ]a ; b[ (continues, pas dérivables en c), k ⁄ (x − c)
 *   et une fonction définie par morceaux qui saute en c (pas continues) ;
 * - `trouverC` : polynôme du 2e degré (c = milieu), du 3e degré (deux valeurs de c, l'une parfois hors de ]a ; b[ — à
 *   rejeter ; toboggan de l'exercice 29), √x sur [p² ; q²] (c = ((p + q) ⁄ 2)²), k ⁄ x sur [a ; b] (c = √(ab)) : taux
 *   moyen, f′(x), valeurs de c ;
 * - `rolle` : f(a) = f(b) (trinôme, cubique p(x − a)(x − b)(x − r) + k, k sin x sur [0 ; π], k cos x sur [0 ; 2π]) :
 *   f(a) et f(b), f′(x), valeurs de c où f′(c) = 0 ;
 * - `contexte` : toboggan (pente moyenne), TGV (accélération moyenne), voiture (vitesse moyenne) : la moyenne, puis ce
 *   que permet d'affirmer le théorème.
 */

export type VarianteLagrange = "hypotheses" | "trouverC" | "rolle" | "contexte";

export const CATALOGUE_VARIANTES: { id: VarianteLagrange; label: string }[] = [
  { id: "hypotheses", label: "Le théorème s'applique-t-il ? (continue sur [a ; b], dérivable sur ]a ; b[)" },
  { id: "trouverC", label: "Trouver c : tangente parallèle à la sécante (Lagrange)" },
  { id: "rolle", label: "Rolle : f(a) = f(b), tangente horizontale" },
  { id: "contexte", label: "En contexte : toboggan, TGV, voiture" },
];

/** Forme de la fonction de la variante `hypotheses`. */
export type FormeHypothese = "polynome" | "racineBord" | "absHors" | "inverseHors" | "absDedans" | "cubiqueDedans" | "inverseDedans" | "saut";

export interface ExerciceLagrange {
  variante: VarianteLagrange;
  /** Intervalle [a ; b] (bornes entières, ou multiples de π pour `rolle` trigonométrique : `aL`, `bL`). */
  a: number;
  b: number;
  aL: string;
  bL: string;
  fL: string;
  /** f et f′ numériques (contrôles, cibles). */
  f: (x: number) => number;
  fp: (x: number) => number;
  /** f′(x) en KaTeX (trouverC, rolle). */
  fpL: string;
  /** hypotheses */
  forme: FormeHypothese | null;
  continue: boolean;
  derivable: boolean;
  /** Réel c où f est en défaut (hypotheses) ; NaN sinon. */
  c: number;
  /** trouverC, contexte : taux moyen exact (contexte : décimal). */
  taux: Fr56;
  /** trouverC, rolle : f(a), f(b) exacts. */
  fa: Fr56;
  fb: Fr56;
  /** Valeurs de c dans ]a ; b[ (exactes) ; et celles de l'équation hors de ]a ; b[ (rejetées). */
  solutions: Solution[];
  rejetees: Solution[];
  /** Équation f′(c) = taux réduite (KaTeX) et ses lignes de résolution. */
  equationL: string;
  /** Gabarit (forme de f) pour les textes. */
  gabarit: string;
  /** contexte */
  contexte: "toboggan" | "tgv" | "voiture" | null;
  donnees: number[];
}

const base = (): Omit<ExerciceLagrange, "variante" | "a" | "b" | "aL" | "bL" | "fL" | "f" | "fp" | "gabarit"> => ({
  fpL: "",
  forme: null,
  continue: true,
  derivable: true,
  c: Number.NaN,
  taux: fr56(0),
  fa: fr56(0),
  fb: fr56(0),
  solutions: [],
  rejetees: [],
  equationL: "",
  contexte: null,
  donnees: [],
});

const nz = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};
/** « x-3 », « x+2 », « x » */
const xMoins = (c: number) => (c === 0 ? "x" : c > 0 ? `x-${c}` : `x+${-c}`);
const polyFr = (c: number[], x: number): Fr56 => fr56(c.reduce((acc, k) => acc * x + k, 0));
const derivPoly = (c: number[]) => c.slice(0, -1).map((k, i) => k * (c.length - 1 - i));

/* ------------------------------------------------------------------------------------------------
 * hypotheses
 * ---------------------------------------------------------------------------------------------- */

function tirerHypotheses(): ExerciceLagrange {
  const applique = Math.random() < 0.5;
  const forme: FormeHypothese = applique ? parmi(["polynome", "racineBord", "absHors", "inverseHors"]) : parmi(["absDedans", "cubiqueDedans", "inverseDedans", "saut"]);
  const a = entre(-3, 1);
  const b = a + parmi([3, 4, 5]);
  const cDedans = entre(a + 1, b - 1);
  const cHors = Math.random() < 0.5 ? a - entre(1, 3) : b + entre(1, 3);
  const k = nz(-4, 4);
  const commun = { ...base(), variante: "hypotheses" as const, a, b, aL: `${a}`, bL: `${b}`, forme, gabarit: forme };
  switch (forme) {
    case "polynome": {
      const co = [parmi([1, -1, 2]), entre(-4, 4), entre(-5, 5), entre(-6, 6)];
      return { ...commun, fL: polyL(co), f: (x) => polyVal(co, x), fp: (x) => polyVal(derivPoly(co), x) };
    }
    case "racineBord":
      return { ...commun, c: a, fL: `\\sqrt{${xMoins(a)}}`, f: (x) => Math.sqrt(x - a), fp: (x) => 1 / (2 * Math.sqrt(x - a)) };
    case "absHors":
    case "absDedans": {
      const c = forme === "absHors" ? cHors : cDedans;
      return { ...commun, c, continue: true, derivable: forme === "absHors", fL: `\\left|${xMoins(c)}\\right|`, f: (x) => Math.abs(x - c), fp: (x) => Math.sign(x - c) };
    }
    case "inverseHors":
    case "inverseDedans": {
      const c = forme === "inverseHors" ? cHors : cDedans;
      const d = forme === "inverseHors";
      return { ...commun, c, continue: d, derivable: d, fL: `${k < 0 ? "-" : ""}\\dfrac{${Math.abs(k)}}{${xMoins(c)}}`, f: (x) => k / (x - c), fp: (x) => -k / ((x - c) * (x - c)) };
    }
    case "cubiqueDedans": {
      const c = cDedans;
      return { ...commun, c, continue: true, derivable: false, fL: `\\sqrt[3]{${xMoins(c)}}`, f: (x) => Math.cbrt(x - c), fp: (x) => 1 / (3 * Math.cbrt((x - c) * (x - c))) };
    }
    case "saut": {
      const c = cDedans;
      const m = nz(-3, 3);
      const p = entre(-4, 4);
      const saut = nz(-3, 3);
      const gauche = polyL([m, p]);
      const droite = polyL([m, p + saut]);
      return {
        ...commun,
        c,
        continue: false,
        derivable: false,
        fL: casesL([[gauche, `x<${c}`], [droite, `x\\geqslant ${c}`]]),
        f: (x) => (x < c ? m * x + p : m * x + p + saut),
        fp: () => m,
      };
    }
  }
}

/* ------------------------------------------------------------------------------------------------
 * trouverC et rolle : résolution exacte de f′(c) = t
 * ---------------------------------------------------------------------------------------------- */

/** Résout A·x² + B·x + C = 0 (coefficients rationnels) ; solutions séparées en dedans ⁄ dehors de ]a ; b[. */
function solutionsDans(A: Fr56, B: Fr56, C: Fr56, a: number, b: number): { dedans: Solution[]; dehors: Solution[]; T: number[] } {
  const den = (A.d * B.d * C.d) / pgcd(pgcd(A.d, B.d), C.d);
  const mul = (F: Fr56) => (F.n * den) / F.d;
  let T = [mul(A), mul(B), mul(C)].map((x) => Math.round(x));
  const g = T.filter((x) => x !== 0).reduce((s, x) => pgcd(s, Math.abs(x)), 0) || 1;
  T = T.map((x) => x / g);
  if (T[0] < 0 || (T[0] === 0 && T[1] < 0)) T = T.map((x) => -x);
  const sols = resoudre(T);
  return { dedans: sols.filter((s) => s.v > a + 1e-9 && s.v < b - 1e-9), dehors: sols.filter((s) => !(s.v > a + 1e-9 && s.v < b - 1e-9)), T };
}

function tirerTrouverC(): ExerciceLagrange {
  const gab = parmi(["quadratique", "cubique", "cubique", "racine", "inverse"]);
  if (gab === "quadratique") {
    const a = entre(-3, 2);
    const b = a + parmi([2, 4, 6]);
    const co = [parmi([1, -1, 2, 3, -2]), entre(-5, 5), entre(-6, 6)];
    const fa = polyFr(co, a);
    const fb = polyFr(co, b);
    const taux = fr56(fb.n - fa.n, b - a);
    const pr = derivPoly(co);
    // f′(c) = t : 2αc + β − t = 0 (premier degré).
    const lin = solutionsDans(fr56(0), fr56(pr[0]), subF(fr56(pr[1]), taux), a, b);
    return { ...base(), variante: "trouverC", a, b, aL: `${a}`, bL: `${b}`, fL: polyL(co), f: (x) => polyVal(co, x), fp: (x) => polyVal(pr, x), fpL: polyL(pr), taux, fa, fb, solutions: lin.dedans, rejetees: lin.dehors, equationL: `${polyL(pr)}=${latexF(taux)}`, gabarit: "quadratique" };
  }
  if (gab === "cubique") {
    for (;;) {
      const a = entre(-2, 1);
      const w = parmi([2, 3, 4, 6]);
      const b = a + w;
      const p = parmi([1, -1]);
      const D = Math.random() < 0.5 ? 0 : parmi([-4, -2, 2, 4]);
      const S = a + b + D;
      if (S % 2 !== 0) continue;
      const q = (-3 * p * S) / 2;
      const s = entre(-6, 6);
      const t = entre(-5, 5);
      const co = [p, q, s, t];
      if (Math.abs(q) > 12) continue;
      const fa = polyFr(co, a);
      const fb = polyFr(co, b);
      const taux = fr56(fb.n - fa.n, w);
      const pr = derivPoly(co);
      const r = solutionsDans(fr56(pr[0]), fr56(pr[1]), subF(fr56(pr[2]), taux), a, b);
      if (r.dedans.length === 0) continue;
      return { ...base(), variante: "trouverC", a, b, aL: `${a}`, bL: `${b}`, fL: polyL(co), f: (x) => polyVal(co, x), fp: (x) => polyVal(pr, x), fpL: polyL(pr), taux, fa, fb, solutions: r.dedans, rejetees: r.dehors, equationL: `${polyL(r.T)}=0`, gabarit: "cubique" };
    }
  }
  if (gab === "racine") {
    for (;;) {
      const p = entre(0, 3);
      const q = p + entre(1, 3);
      if ((p + q) % 2 !== 0 && Math.random() < 0.3) continue;
      const a = p * p;
      const b = q * q;
      const taux = fr56(1, p + q);
      const c = fr56((p + q) * (p + q), 4);
      return {
        ...base(),
        variante: "trouverC",
        a,
        b,
        aL: `${a}`,
        bL: `${b}`,
        fL: "\\sqrt{x}",
        f: Math.sqrt,
        fp: (x) => 1 / (2 * Math.sqrt(x)),
        fpL: "\\dfrac{1}{2\\sqrt{x}}",
        taux,
        fa: fr56(p),
        fb: fr56(q),
        solutions: [{ v: valF(c), l: latexF(c) }],
        rejetees: [],
        equationL: `\\dfrac{1}{2\\sqrt{c}}=${latexF(taux)}`,
        gabarit: "racine",
        donnees: [p, q],
      };
    }
  }
  // inverse : k ⁄ x sur [a ; b], ab carré parfait.
  const [a, b] = parmi([[1, 4], [1, 9], [2, 8], [4, 9], [1, 16], [4, 16], [2, 18], [3, 12]] as const);
  const k = parmi([1, 2, 3, 6, -2, 4]);
  const fa = fr56(k, a);
  const fb = fr56(k, b);
  const taux = fr56(-k, a * b);
  const c = Math.round(Math.sqrt(a * b));
  return {
    ...base(),
    variante: "trouverC",
    a,
    b,
    aL: `${a}`,
    bL: `${b}`,
    fL: `${k < 0 ? "-" : ""}\\dfrac{${Math.abs(k)}}{x}`,
    f: (x) => k / x,
    fp: (x) => -k / (x * x),
    fpL: `${-k < 0 ? "-" : ""}\\dfrac{${Math.abs(k)}}{x^{2}}`,
    taux,
    fa,
    fb,
    solutions: [{ v: c, l: `${c}` }],
    rejetees: [{ v: -c, l: `${-c}` }],
    equationL: `c^{2}=${a * b}`,
    gabarit: "inverse",
    donnees: [k],
  };
}

function tirerRolle(): ExerciceLagrange {
  const gab = parmi(["trinome", "cubique", "cubique", "trigo"]);
  if (gab === "trigo") {
    const k = parmi([1, 2, 3, -1, -2]);
    const sinus = Math.random() < 0.5;
    const kL = k === 1 ? "" : k === -1 ? "-" : `${k}`;
    return {
      ...base(),
      variante: "rolle",
      a: 0,
      b: sinus ? Math.PI : 2 * Math.PI,
      aL: "0",
      bL: sinus ? "\\pi" : "2\\pi",
      fL: `${kL}\\${sinus ? "sin" : "cos"} x`,
      f: (x) => k * (sinus ? Math.sin(x) : Math.cos(x)),
      fp: (x) => (sinus ? k * Math.cos(x) : -k * Math.sin(x)),
      fpL: sinus ? `${kL}\\cos x` : `${k === 1 ? "-" : k === -1 ? "" : -k}\\sin x`,
      fa: fr56(sinus ? 0 : k),
      fb: fr56(sinus ? 0 : k),
      solutions: [{ v: sinus ? Math.PI / 2 : Math.PI, l: sinus ? "\\dfrac{\\pi}{2}" : "\\pi" }],
      rejetees: [],
      equationL: sinus ? "\\cos c=0" : "\\sin c=0",
      gabarit: sinus ? "sin" : "cos",
      donnees: [k],
    };
  }
  for (;;) {
    const a = entre(-3, 1);
    const b = a + parmi([2, 3, 4]);
    const k = entre(-5, 5);
    let co: number[];
    if (gab === "trinome") {
      const al = parmi([1, -1, 2, -2, 3]);
      // α(x − a)(x − b) + k
      co = [al, -al * (a + b), al * a * b + k];
    } else {
      const p = parmi([1, -1]);
      const r = parmi([a - 1, a - 2, b + 1, b + 2, entre(a + 1, b - 1)]);
      // p(x − a)(x − b)(x − r) + k
      const s1 = a + b + r;
      const s2 = a * b + a * r + b * r;
      const s3 = a * b * r;
      co = [p, -p * s1, p * s2, -p * s3 + k];
    }
    if (co.some((x) => Math.abs(x) > 40)) continue;
    const pr = derivPoly(co);
    const r = pr.length === 2 ? solutionsDans(fr56(0), fr56(pr[0]), fr56(pr[1]), a, b) : solutionsDans(fr56(pr[0]), fr56(pr[1]), fr56(pr[2]), a, b);
    if (r.dedans.length === 0) continue;
    const fa = polyFr(co, a);
    return { ...base(), variante: "rolle", a, b, aL: `${a}`, bL: `${b}`, fL: polyL(co), f: (x) => polyVal(co, x), fp: (x) => polyVal(pr, x), fpL: polyL(pr), fa, fb: polyFr(co, b), solutions: r.dedans, rejetees: r.dehors, equationL: `${polyL(r.T)}=0`, gabarit: gab };
  }
}

function tirerContexte(): ExerciceLagrange {
  const ctx = parmi(["toboggan", "tgv", "voiture"] as const);
  const commun = { ...base(), variante: "contexte" as const, fL: "", f: (x: number) => x, fp: () => 1, contexte: ctx, gabarit: ctx };
  if (ctx === "toboggan") {
    const [H, L] = parmi([[2, 4], [3, 6], [2, 5], [3, 4], [1.5, 6], [2, 8], [3, 5]] as const);
    const taux = fr56(-Math.round(H * 10), Math.round(L * 10));
    return { ...commun, a: 0, b: L, aL: "0", bL: decL(L), taux, donnees: [H, L] };
  }
  if (ctx === "tgv") {
    for (;;) {
      const t1 = parmi([100, 200, 300]);
      const t2 = t1 + parmi([200, 400, 500, 600]);
      const v1 = parmi([30, 40, 45, 50]);
      const v2 = v1 + parmi([20, 30, 25, 35, 40]);
      const taux = fr56(v2 - v1, t2 - t1);
      // décimal exact (dénominateur 2ᵃ5ᵇ) : on écrit la moyenne en m ⁄ s².
      let d = taux.d;
      while (d % 2 === 0) d /= 2;
      while (d % 5 === 0) d /= 5;
      if (d !== 1) continue;
      return { ...commun, a: t1, b: t2, aL: `${t1}`, bL: `${t2}`, taux, donnees: [t1, t2, v1, v2] };
    }
  }
  const [d, T] = parmi([[150, 1.5], [180, 2], [135, 1.5], [90, 1.5], [210, 2.5], [120, 1.5]] as const);
  return { ...commun, a: 0, b: T, aL: "0", bL: decL(T), taux: fr56(Math.round(d * 10), Math.round(T * 10)), donnees: [d, T] };
}

function construire(v: VarianteLagrange): ExerciceLagrange {
  switch (v) {
    case "hypotheses":
      return tirerHypotheses();
    case "trouverC":
      return tirerTrouverC();
    case "rolle":
      return tirerRolle();
    case "contexte":
      return tirerContexte();
  }
}

export function construireAvecVarianteId(id: string): ExerciceLagrange {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "hypotheses") as VarianteLagrange);
}

export function genererExerciceLagrange(): ExerciceLagrange {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Le théorème de Lagrange s'applique-t-il (hypotheses) ? */
export const sApplique = (e: ExerciceLagrange) => e.continue && e.derivable;
/** Nombre décimal (texte brut) : « 0,5 », « −0,05 ». */
export const decT = (x: number) => String(Math.round(x * 1e6) / 1e6).replace("-", "−").replace(".", ",");
/** Nombre décimal (KaTeX) : « 0{,}5 ». */
export const decL = (x: number) => String(Math.round(x * 1e6) / 1e6).replace(".", "{,}");
