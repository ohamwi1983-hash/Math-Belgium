import { entre, melanger, parmi, polyL, polyVal } from "../communLimitesCalcul/outils";
import { casesL, substPoly } from "../communContinuite";

/**
 * `56gen78` — « Valeurs intermédiaires et Bolzano » (5e (6h), « Continuité », point 5 `valeurs-intermediaires` ; manuel :
 * synthèse 5, th. 5.5 et 5.6, fig. 3, exercices 9 et 10, exploration 3). Couche A : types et générateur.
 *
 * Variantes :
 * - `bolzano` : f sur [a ; b]. Verdict tiré AVANT les nombres : f polynôme et f(a)·f(b) < 0 (½), polynôme et même signe
 *   (¼), f NON continue sur [a ; b] et f(a)·f(b) < 0 (¼ : m + k ⁄ (x − d) ou saut d'une fonction par morceaux, sans zéro
 *   dans ]a ; b[ — le contre-exemple de la fig. 3).
 * - `valeurK` (ex. 10 b) : f(x) = k ⟺ g(x) = f(x) − k = 0 ; g(a)·g(b) < 0 (¾) ou même signe (¼).
 * - `intersection` (ex. 9) : f(x) = g(x) ⟺ h(x) = f(x) − g(x) = 0 ; h(a)·h(b) < 0 (¾) ou même signe (¼).
 * Écrans : (transformer, pour valeurK et intersection), images aux bornes, hypothèse de continuité, signe du produit,
 * conclusion.
 */

export type VarianteTVI = "bolzano" | "valeurK" | "intersection";
export type FormeDiscontinue = "quotient" | "saut";

export interface ExerciceTVI {
  variante: VarianteTVI;
  a: number;
  b: number;
  /** Expression de f (KaTeX, sans « f(x) = »). */
  fL: string;
  /** intersection : expression de g. */
  gL: string;
  /** valeurK : la valeur k. */
  k: number;
  /** Fonction étudiée par le théorème : f (bolzano), g = f − k (valeurK), h = f − g (intersection). */
  nom: "f" | "g" | "h";
  /** Expression réduite de la fonction étudiée (polynôme), pour le corrigé. */
  hL: string;
  /** Coefficients du polynôme étudié (vide si f n'est pas un polynôme). */
  hPoly: number[];
  ha: number;
  hb: number;
  /** Substitutions écrites (« 2\cdot 1^{3}-1 »). */
  calculA: string;
  calculB: string;
  continue: boolean;
  forme: FormeDiscontinue | null;
  /** Point de discontinuité (forme non continue). */
  d: number;
  /** Ordre des options du choix « transformer ». */
  ordreTransfo: string[];
  valeur: (x: number) => number;
}

export const CATALOGUE_VARIANTES: { id: VarianteTVI; label: string }[] = [
  { id: "bolzano", label: "Théorème de Bolzano : un zéro dans ]a ; b[ ?" },
  { id: "valeurK", label: "f(x) = k : on étudie g(x) = f(x) − k" },
  { id: "intersection", label: "Intersection de deux graphiques : h = f − g" },
];

const nonNul = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};

/** Polynôme de degré 3 à 6 avec trois ou quatre termes, coefficients petits. */
function polyHasard(): number[] {
  const deg = parmi([3, 4, 5, 6, 7]);
  const c = Array(deg + 1).fill(0);
  c[0] = parmi([1, 2, 3, 4]);
  const autres = melanger(Array.from({ length: deg - 1 }, (_, i) => i + 1)).slice(0, parmi([1, 2]));
  for (const i of autres) c[i] = nonNul(-5, 5);
  c[deg] = nonNul(-6, 6);
  return c;
}

function intervalle(): [number, number] {
  const a = entre(-2, 1);
  return [a, a + parmi([1, 1, 2])];
}

function polyOk(c: number[], a: number, b: number, opposes: boolean) {
  const fa = polyVal(c, a);
  const fb = polyVal(c, b);
  if (fa === 0 || fb === 0 || Math.abs(fa) > 400 || Math.abs(fb) > 400) return false;
  return opposes ? fa * fb < 0 : fa * fb > 0;
}

function sub(p: number[], q: number[]): number[] {
  const n = Math.max(p.length, q.length);
  const P = [...Array(n - p.length).fill(0), ...p];
  const Q = [...Array(n - q.length).fill(0), ...q];
  const r = P.map((x, i) => x - Q[i]);
  while (r.length > 1 && r[0] === 0) r.shift();
  return r;
}

/** « 2-1 », « -1+3 », « 2 » : x − d avec x remplacé par un nombre. */
const moinsD = (x: number, d: number) => (d === 0 ? `${x}` : `${x}${d > 0 ? "-" : "+"}${Math.abs(d)}`);

function construireBolzano(): ExerciceTVI {
  const r = Math.random();
  const cas = r < 0.5 ? "existe" : r < 0.75 ? "memeSigne" : "discontinue";
  if (cas !== "discontinue") {
    for (;;) {
      const c = polyHasard();
      const [a, b] = intervalle();
      if (!polyOk(c, a, b, cas === "existe")) continue;
      return poly("bolzano", c, a, b, polyL(c));
    }
  }
  const a = entre(-2, 1);
  const b = a + 2;
  const d = a + 1;
  if (Math.random() < 0.5) {
    const k = nonNul(-6, 6);
    const m = entre(-(Math.abs(k) - 1), Math.abs(k) - 1);
    const den = d === 0 ? "x" : `x${d > 0 ? "-" : "+"}${Math.abs(d)}`;
    const fL = `${m === 0 ? "" : m}${m === 0 ? (k < 0 ? "-" : "") : k < 0 ? "-" : "+"}\\dfrac{${Math.abs(k)}}{${den}}`;
    const val = (x: number) => m + k / (x - d);
    const sA = `${m === 0 ? "" : m}${m === 0 ? (k < 0 ? "-" : "") : k < 0 ? "-" : "+"}\\dfrac{${Math.abs(k)}}{${moinsD(a, d)}}`;
    const sB = `${m === 0 ? "" : m}${m === 0 ? (k < 0 ? "-" : "") : k < 0 ? "-" : "+"}\\dfrac{${Math.abs(k)}}{${moinsD(b, d)}}`;
    return { variante: "bolzano", a, b, fL, gL: "", k: 0, nom: "f", hL: fL, hPoly: [], ha: val(a), hb: val(b), calculA: sA, calculB: sB, continue: false, forme: "quotient", d, ordreTransfo: [], valeur: val };
  }
  const s1 = parmi([1, 2]);
  const s2 = parmi([1, 2]);
  const u = -d - s1;
  const w = -d + s2;
  const sgn = Math.random() < 0.5 ? 1 : -1;
  const morceau = (c: number) => (sgn > 0 ? polyL([1, c]) : polyL([-1, -c]));
  const fL = casesL([[morceau(u), `x<${d}`], [morceau(w), `x\\geqslant ${d}`]]);
  const val = (x: number) => sgn * (x < d ? x + u : x + w);
  return {
    variante: "bolzano",
    a,
    b,
    fL,
    gL: "",
    k: 0,
    nom: "f",
    hL: fL,
    hPoly: [],
    ha: val(a),
    hb: val(b),
    calculA: substPoly(sgn > 0 ? [1, u] : [-1, -u], a),
    calculB: substPoly(sgn > 0 ? [1, w] : [-1, -w], b),
    continue: false,
    forme: "saut",
    d,
    ordreTransfo: [],
    valeur: val,
  };
}

function poly(variante: VarianteTVI, c: number[], a: number, b: number, fL: string, extra: Partial<ExerciceTVI> = {}): ExerciceTVI {
  return {
    variante,
    a,
    b,
    fL,
    gL: "",
    k: 0,
    nom: "f",
    hL: polyL(c),
    hPoly: c,
    ha: polyVal(c, a),
    hb: polyVal(c, b),
    calculA: substPoly(c, a),
    calculB: substPoly(c, b),
    continue: true,
    forme: null,
    d: 0,
    ordreTransfo: [],
    valeur: (x) => polyVal(c, x),
    ...extra,
  };
}

function construireValeurK(): ExerciceTVI {
  const opposes = Math.random() < 0.75;
  for (;;) {
    const f = polyHasard();
    const [a, b] = intervalle();
    const k = nonNul(-8, 8);
    const g = sub(f, [k]);
    if (!polyOk(g, a, b, opposes)) continue;
    return poly("valeurK", g, a, b, polyL(f), { k, nom: "g", ordreTransfo: melanger(["bonne", "zero", "plus", "image"]) });
  }
}

function construireIntersection(): ExerciceTVI {
  const opposes = Math.random() < 0.75;
  for (;;) {
    const f = polyHasard();
    const g = polyHasard();
    const h = sub(f, g);
    if (h.length < 3) continue;
    const [a, b] = intervalle();
    if (!polyOk(h, a, b, opposes)) continue;
    return poly("intersection", h, a, b, polyL(f), { gL: polyL(g), nom: "h", ordreTransfo: melanger(["bonne", "produit", "somme", "deux"]) });
  }
}

function construire(v: VarianteTVI): ExerciceTVI {
  return v === "bolzano" ? construireBolzano() : v === "valeurK" ? construireValeurK() : construireIntersection();
}

export function construireAvecVarianteId(id: string): ExerciceTVI {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "bolzano") as VarianteTVI);
}

export function genererExerciceTVI(): ExerciceTVI {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Verdict : le théorème permet-il d'affirmer l'existence d'un c ? */
export const existe = (e: ExerciceTVI) => e.continue && e.ha * e.hb < 0;
