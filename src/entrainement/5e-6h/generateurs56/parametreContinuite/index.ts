import { entre, parmi, polyL, polyVal } from "../communLimitesCalcul/outils";
import { fr56, latexF } from "../../commun56/fraction56";
import { pgcd } from "../../commun56/lecture56";
import { casesL, parN } from "../communContinuite";

/**
 * `56gen76` — « Rendre f continue : le paramètre » (5e (6h), « Continuité », point 1 `continuite-reel` ; manuel :
 * exercice 5). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 *
 * f est définie par morceaux autour de c ; la ligne de gauche contient c (« x ⩽ c »), donc f(c) = limite à gauche.
 * Continuité en c ⟺ f(c) = lim_{x→c⁺} f(x) : une équation en a, polynôme T(a) = 0 de degré 1 ou 2.
 * Variantes :
 * - `lineaire` : k·a·x + p (gauche), q·x + m·a (droite) → 0 solution (coefficients de a égaux) ou 1 solution ;
 * - `quadratique` (ex. 5 a) : (ax)² + u·a (gauche), v·a·x + w (droite) → 0, 1 (double), 2 solutions entières, ou
 *   2 solutions irrationnelles (comme le manuel : 4a² − 3a − 4 = 0) ;
 * - `sinus` (ex. 5 b) : a·x² + s·a² + t·a (gauche, x ⩽ 0), (a·x + m)·sin(nx) ⁄ x (droite, limite m·n) → 0, 1 ou 2.
 * Le nombre de solutions est tiré AVANT les nombres.
 */

export type VarianteParametre = "lineaire" | "quadratique" | "sinus";

/** Une solution : valeur et écriture exacte. */
export interface Solution {
  v: number;
  l: string;
}

export interface ExerciceParametre {
  variante: VarianteParametre;
  c: number;
  /** Morceaux (KaTeX) et définition complète. */
  gaucheL: string;
  droiteL: string;
  fL: string;
  /** f(c) et lim_{x→c⁺} f(x), polynômes en a (du plus haut degré au terme constant). */
  imagePoly: number[];
  droitePoly: number[];
  /** T(a) = f(c) − lim : l'équation réduite T(a) = 0 (coefficients entiers, degré 2 complété par 0 en tête si besoin). */
  T: number[];
  solutions: Solution[];
  /** Écritures du corrigé : f(c) avec x remplacé par c, la limite à droite. */
  substImage: string;
  substDroite: string;
  justifDroite: string;
  /** Pour `sinus` : m et n (limite m·n). */
  m: number;
  n: number;
  /** Valeur numérique de f pour un a donné (contrôles indépendants). */
  valeur: (a: number, x: number) => number;
}

export const CATALOGUE_VARIANTES: { id: VarianteParametre; label: string }[] = [
  { id: "lineaire", label: "Équation du premier degré en a (aucune ou une valeur)" },
  { id: "quadratique", label: "(ax)² d'un côté : équation du second degré en a (0, 1 ou 2 valeurs)" },
  { id: "sinus", label: "Limite avec sin(nx) ⁄ x : équation en a (0, 1 ou 2 valeurs)" },
];

const nonNul = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};

/** Nombre de solutions tiré avant les nombres. */
function tirerNombre(variante: VarianteParametre): 0 | 1 | 2 {
  const r = Math.random();
  if (variante === "lineaire") return r < 0.3 ? 0 : 1;
  return r < 0.25 ? 0 : r < 0.55 ? 1 : 2;
}

/* ------------------------------------------------------------------------------------------------
 * Résolution exacte de T(a) = 0 (degré ⩽ 2, coefficients entiers).
 * ---------------------------------------------------------------------------------------------- */

/** √N = k√m, m sans facteur carré. */
export function simplifierRacine(N: number): { k: number; m: number } {
  let k = 1;
  let m = N;
  for (let d = 2; d * d <= m; d++) {
    while (m % (d * d) === 0) {
      m /= d * d;
      k *= d;
    }
  }
  return { k, m };
}

export function resoudre(T: number[]): Solution[] {
  const [A, B, C] = T.length === 3 ? T : [0, ...T];
  if (A === 0) {
    if (B === 0) return [];
    const f = fr56(-C, B);
    return [{ v: f.n / f.d, l: latexF(f) }];
  }
  const D = B * B - 4 * A * C;
  if (D < 0) return [];
  if (D === 0) {
    const f = fr56(-B, 2 * A);
    return [{ v: f.n / f.d, l: latexF(f) }];
  }
  const { k, m } = simplifierRacine(D);
  if (m === 1) {
    const r = [fr56(-B - k, 2 * A), fr56(-B + k, 2 * A)];
    const uniq = D === 0 ? [r[0]] : r;
    return uniq.map((f) => ({ v: f.n / f.d, l: latexF(f) })).sort((x, y) => x.v - y.v);
  }
  // (−B ± k√m) ⁄ (2A), simplifié.
  let p = -B;
  let q = k;
  let d = 2 * A;
  const g = pgcd(pgcd(Math.abs(p), q), Math.abs(d));
  p /= g;
  q /= g;
  d /= g;
  if (d < 0) {
    p = -p;
    d = -d;
  }
  const rac = `${q === 1 ? "" : q}\\sqrt{${m}}`;
  const ecrire = (s: 1 | -1) => {
    const num = p === 0 ? `${s < 0 ? "-" : ""}${rac}` : `${p}${s < 0 ? "-" : "+"}${rac}`;
    return d === 1 ? num : `\\dfrac{${num}}{${d}}`;
  };
  return [-1, 1].map((s) => ({ v: (p + (s * q * Math.sqrt(m))) / d, l: ecrire(s as 1 | -1) })).sort((x, y) => x.v - y.v);
}

/** Les solutions sont-elles irrationnelles ? */
export const irrationnelles = (e: ExerciceParametre) => e.solutions.some((s) => s.l.includes("sqrt"));

/* ------------------------------------------------------------------------------------------------
 * Écritures
 * ---------------------------------------------------------------------------------------------- */

/** « 2ax », « ax », « -ax » : coefficient k devant « ax ». */
const kax = (k: number) => `${k === 1 ? "" : k === -1 ? "-" : k}ax`;
/** Terme signé « +3 », « -2a », « +a » d'une somme. */
const terme = (k: number, lettre = "") => (k === 0 ? "" : `${k < 0 ? "-" : "+"}${Math.abs(k) === 1 && lettre ? "" : Math.abs(k)}${lettre}`);

/* ------------------------------------------------------------------------------------------------
 * Familles
 * ---------------------------------------------------------------------------------------------- */

function construireLineaire(): ExerciceParametre {
  const nb = tirerNombre("lineaire");
  for (;;) {
    const c = parmi([-2, -1, 1, 2, 3]);
    const k1 = parmi([1, 1, 2]);
    const m2 = nb === 0 ? k1 * c : parmi([-2, -1, 1, 2]);
    if (Math.abs(m2) > 3) continue;
    const q = nonNul(-4, 4);
    const p = entre(-6, 6);
    if (nb === 1 && k1 * c === m2) continue;
    if (nb === 0 && p === q * c) continue;
    const gaucheL = `${kax(k1)}${terme(p)}`;
    const droiteL = `${polyL([q, 0])}${terme(m2, "a")}`;
    const imagePoly = [k1 * c, p];
    const droitePoly = [m2, q * c];
    const T = [0, k1 * c - m2, p - q * c];
    return {
      variante: "lineaire",
      c,
      gaucheL,
      droiteL,
      fL: casesL([[gaucheL, `x\\leqslant ${c}`], [droiteL, `x>${c}`]]),
      imagePoly,
      droitePoly,
      T,
      solutions: resoudre(T),
      substImage: `${k1 === 1 ? "" : `${k1}\\cdot `}a\\cdot ${parN(c)}${terme(p)}`,
      substDroite: `${q}\\cdot ${parN(c)}${terme(m2, "a")}`,
      justifDroite: "à droite, polynôme en x : on remplace x par c",
      m: 0,
      n: 0,
      valeur: (a, x) => (x <= c ? k1 * a * x + p : q * x + m2 * a),
    };
  }
}

function construireQuadratique(): ExerciceParametre {
  const nb = tirerNombre("quadratique");
  const irr = nb === 2 && Math.random() < 0.3;
  for (;;) {
    const c = parmi([-2, -1, 1, 2]);
    const c2 = c * c;
    const v = nonNul(-3, 3);
    let u: number;
    let w: number;
    if (nb === 2 && !irr) {
      const r1 = nonNul(-4, 4);
      const r2 = nonNul(-4, 4);
      if (r1 === r2) continue;
      u = v * c - c2 * (r1 + r2);
      w = -c2 * r1 * r2;
    } else if (nb === 1) {
      const r = nonNul(-3, 3);
      u = v * c - 2 * c2 * r;
      w = -c2 * r * r;
    } else if (nb === 0) {
      u = entre(-5, 5);
      const B = u - v * c;
      w = -Math.floor((B * B) / (4 * c2)) - entre(1, 4);
    } else {
      u = nonNul(-5, 5);
      w = nonNul(-6, 6);
      const B = u - v * c;
      const D = B * B + 4 * c2 * w;
      if (D <= 0 || simplifierRacine(D).m === 1) continue;
    }
    if (u === 0 || Math.abs(u) > 12 || Math.abs(w) > 40) continue;
    const T = [c2, u - v * c, -w];
    const sols = resoudre(T);
    if (sols.length !== nb) continue;
    const gaucheL = `(ax)^{2}${terme(u, "a")}`;
    const droiteL = `${kax(v)}${terme(w)}`;
    return {
      variante: "quadratique",
      c,
      gaucheL,
      droiteL,
      fL: casesL([[gaucheL, `x\\leqslant ${c}`], [droiteL, `x>${c}`]]),
      imagePoly: [c2, u, 0],
      droitePoly: [v * c, w],
      T,
      solutions: sols,
      substImage: `(a\\cdot ${parN(c)})^{2}${terme(u, "a")}`,
      substDroite: `${v === 1 ? "" : v === -1 ? "-" : `${v}\\cdot `}a\\cdot ${parN(c)}${terme(w)}`,
      justifDroite: "à droite, polynôme en x : on remplace x par c",
      m: 0,
      n: 0,
      valeur: (a, x) => (x <= c ? (a * x) ** 2 + u * a : v * a * x + w),
    };
  }
}

function construireSinus(): ExerciceParametre {
  const nb = tirerNombre("sinus");
  for (;;) {
    const n = parmi([1, 2, 3]);
    let s = 1;
    let t: number;
    let mn: number;
    if (nb === 1 && Math.random() < 0.6) {
      s = 0;
      t = parmi([-3, -2, -1, 1, 2, 3]);
      mn = n * nonNul(-4, 4);
    } else if (nb === 1) {
      const r = nonNul(-3, 3);
      t = -2 * r;
      mn = -r * r;
    } else if (nb === 2) {
      const r1 = nonNul(-4, 4);
      const r2 = nonNul(-4, 4);
      if (r1 === r2) continue;
      t = -(r1 + r2);
      mn = -r1 * r2;
    } else {
      t = entre(-3, 3);
      mn = -Math.floor((t * t) / 4) - entre(1, 4);
    }
    if (mn % n !== 0) continue;
    const m = mn / n;
    if (m === 0 || Math.abs(m) > 9) continue;
    const T = [s, t, -mn];
    const sols = resoudre(T);
    if (sols.length !== nb) continue;
    const gaucheL = `ax^{2}${s ? "+a^{2}" : ""}${terme(t, "a")}`;
    const sinL = n === 1 ? "\\sin x" : `\\sin(${n}x)`;
    const droiteL = `\\dfrac{(ax${terme(m)})${sinL}}{x}`;
    return {
      variante: "sinus",
      c: 0,
      gaucheL,
      droiteL,
      fL: casesL([[gaucheL, "x\\leqslant 0"], [droiteL, "x>0"]]),
      imagePoly: [s, t, 0],
      droitePoly: [mn],
      T,
      solutions: sols,
      substImage: `a\\cdot 0^{2}${s ? "+a^{2}" : ""}${terme(t, "a")}`,
      substDroite: `\\lim\\limits_{x\\to 0^{+}}(ax${terme(m)})\\cdot\\lim\\limits_{x\\to 0^{+}}\\dfrac{${sinL}}{x}=${parN(m)}\\cdot ${n}`,
      justifDroite: n === 1 ? "sin x ⁄ x tend vers 1" : `sin(${n}x) ⁄ x = ${n} · sin(${n}x) ⁄ (${n}x) tend vers ${n}`,
      m,
      n,
      valeur: (a, x) => (x <= 0 ? a * x * x + s * a * a + t * a : ((a * x + m) * Math.sin(n * x)) / x),
    };
  }
}

function construire(v: VarianteParametre): ExerciceParametre {
  return v === "lineaire" ? construireLineaire() : v === "quadratique" ? construireQuadratique() : construireSinus();
}

export function construireAvecVarianteId(id: string): ExerciceParametre {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "lineaire") as VarianteParametre);
}

export function genererExerciceParametre(): ExerciceParametre {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Polynôme en a (KaTeX). */
export const polyA = (c: number[]) => polyL(c, "a");
export const evalPoly = polyVal;
