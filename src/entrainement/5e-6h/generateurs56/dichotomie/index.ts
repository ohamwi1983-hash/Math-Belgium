import { entre, parmi, polyL, polyVal } from "../communLimitesCalcul/outils";

/**
 * `56gen79` — « Dichotomie » (5e (6h), « Continuité », point 5 `valeurs-intermediaires` ; manuel : exploration 3,
 * exercice 8). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 *
 * Variantes : `polynome` (x⁵ + x³ + c, x³ + x + c, x³ + 2x + c, x⁷ + x + c : strictement croissantes, un seul zéro dans
 * [n ; n + 1] ; l'exploration 3 du manuel : x⁵ + x³ + 1 sur [−1 ; 0]) et `trigo` (cos x − x, 3 − tan x, 2 sin x − x,
 * cos x − x², x + sin x − 1, cos x − 2x : angles en radians). Dans chaque variante, une fois sur cinq (tirée AVANT), le
 * cas « impossible » de l'ex. 8 d : f(x) > 0 pour tout réel x (x⁴ + x² + c, x² + 1 + ∛(x²), 2 + sin x, 3 + cos x) — la
 * dichotomie ne peut pas commencer et f n'a aucun zéro.
 * Écrans : f(a) et f(b), la dichotomie peut-elle commencer ?, deux pas (milieu, signe de f(m), nouvel intervalle), nombre
 * de pas pour une amplitude < 10⁻ᵖ, valeur approchée du zéro ; cas impossible : f(a) et f(b), « commencer ? », zéros de f.
 */

export type VarianteDicho = "polynome" | "trigo";

export interface PasDicho {
  g: number;
  d: number;
  m: number;
  fm: number;
  /** Le zéro est dans [g ; m] (true) ou [m ; d] (false). */
  gauche: boolean;
}

export interface ExerciceDicho {
  variante: VarianteDicho;
  impossible: boolean;
  fL: string;
  a: number;
  b: number;
  fa: number;
  fb: number;
  /** Valeurs exactes aux bornes (polynôme à bornes entières) ou approchées (trigo). */
  exactes: boolean;
  /** Raison de la continuité (corrigé). */
  continuite: string;
  /** Cas impossible : minoration (KaTeX, « x^{4}+x^{2}+2\geqslant 2>0 »). */
  minoration: string;
  pas: PasDicho[];
  precision: 2 | 3 | 4;
  nombrePas: number;
  zero: number;
  /** Intervalle après `nombrePas` pas. */
  final: [number, number];
  f: (x: number) => number;
}

export const CATALOGUE_VARIANTES: { id: VarianteDicho; label: string }[] = [
  { id: "polynome", label: "Polynôme (comme l'exploration 3)" },
  { id: "trigo", label: "Fonction trigonométrique (angles en radians)" },
];

const cbrt = (x: number) => Math.sign(x) * Math.abs(x) ** (1 / 3);

interface Modele {
  fL: string;
  f: (x: number) => number;
  a: number;
  b: number;
  continuite: string;
  minoration?: string;
}

function polynomeNormal(): Modele {
  for (;;) {
    const forme = parmi([
      [1, 0, 1, 0, 0, 0],
      [1, 0, 1, 0],
      [1, 0, 2, 0],
      [1, 0, 0, 0, 0, 0, 1, 0],
    ]);
    const c = [...forme];
    c[c.length - 1] = parmi([1, 2, 3, 4, 5, -1, -2, -3, -4, -5, 7, -7]);
    const f = (x: number) => polyVal(c, x);
    // Fonction croissante : le zéro est l'unique racine ; on prend [n ; n + 1].
    let g = -10;
    let d = 10;
    for (let i = 0; i < 80; i++) {
      const m = (g + d) / 2;
      if (f(m) < 0) g = m;
      else d = m;
    }
    const r = (g + d) / 2;
    const a = Math.floor(r);
    if (Math.abs(r - Math.round(r)) < 0.05) continue;
    return { fL: polyL(c), f, a, b: a + 1, continuite: "polynôme" };
  }
}

const TRIGO: Modele[] = [
  { fL: "\\cos x-x", f: (x) => Math.cos(x) - x, a: 0, b: 1, continuite: "cos" },
  { fL: "3-\\tan x", f: (x) => 3 - Math.tan(x), a: 1, b: 1.5, continuite: "tan" },
  { fL: "2\\sin x-x", f: (x) => 2 * Math.sin(x) - x, a: 1, b: 2, continuite: "sin" },
  { fL: "\\cos x-x^{2}", f: (x) => Math.cos(x) - x * x, a: 0, b: 1, continuite: "cos" },
  { fL: "x+\\sin x-1", f: (x) => x + Math.sin(x) - 1, a: 0, b: 1, continuite: "sin" },
  { fL: "\\cos x-2x", f: (x) => Math.cos(x) - 2 * x, a: 0, b: 1, continuite: "cos" },
];

function impossible(variante: VarianteDicho): Modele {
  if (variante === "trigo") {
    const k = parmi([2, 3]);
    const T = parmi(["sin", "cos"] as const);
    const a = parmi([0, 1, 2]);
    return { fL: `${k}+\\${T} x`, f: (x) => k + (T === "sin" ? Math.sin(x) : Math.cos(x)), a, b: a + 1, continuite: T, minoration: `${k}+\\${T} x\\geqslant ${k}-1=${k - 1}>0` };
  }
  if (Math.random() < 0.3) {
    const a = parmi([-1, 0]);
    return { fL: "x^{2}+1+\\sqrt[3]{x^{2}}", f: (x) => x * x + 1 + cbrt(x * x), a, b: a + 1, continuite: "racine", minoration: "x^{2}+1+\\sqrt[3]{x^{2}}\\geqslant 0+1+0=1>0" };
  }
  const c = entre(1, 4);
  const p = parmi([[1, 0, 1, 0, c], [1, 0, 0, 0, 3, 0, c], [2, 0, 1, 0, c]]);
  const a = entre(-2, 1);
  const fL = polyL(p);
  return { fL, f: (x) => polyVal(p, x), a, b: a + 1, continuite: "polynôme", minoration: `${fL}\\geqslant ${c}>0` };
}

/** Arrondi d'affichage : entier si exact, sinon 4 décimales. */
const arrondi = (x: number) => Math.round(x * 1e4) / 1e4;

function construire(variante: VarianteDicho): ExerciceDicho {
  const imp = Math.random() < 0.2;
  for (;;) {
    const mo = imp ? impossible(variante) : variante === "polynome" ? polynomeNormal() : parmi(TRIGO);
    const { f, a, b } = mo;
    const pas: PasDicho[] = [];
    let g = a;
    let d = b;
    let ok = true;
    let n = 0;
    const precision = parmi([2, 3, 4] as const);
    const cible = 10 ** -precision;
    let nombrePas = 0;
    while ((d - g) >= cible || pas.length < 2) {
      const m = (g + d) / 2;
      const fm = f(m);
      if (!imp && Math.abs(fm) < 1e-4) ok = false;
      const gauche = f(g) * fm < 0;
      if (pas.length < 2) pas.push({ g, d, m, fm, gauche });
      if (gauche) d = m;
      else g = m;
      n++;
      if ((d - g) < cible && nombrePas === 0) nombrePas = n;
      if (n > 40) break;
    }
    if (!ok) continue;
    // Intervalle après nombrePas pas (recalcul).
    let G = a;
    let D = b;
    for (let i = 0; i < nombrePas; i++) {
      const m = (G + D) / 2;
      if (f(G) * f(m) < 0) D = m;
      else G = m;
    }
    let zero = Number.NaN;
    if (!imp) {
      let u = a;
      let v = b;
      for (let i = 0; i < 80; i++) {
        const m = (u + v) / 2;
        if (f(u) * f(m) <= 0) v = m;
        else u = m;
      }
      zero = (u + v) / 2;
    }
    const exactes = Number.isInteger(arrondi(f(a))) && Number.isInteger(arrondi(f(b))) && variante === "polynome";
    return { variante, impossible: imp, fL: mo.fL, a, b, fa: f(a), fb: f(b), exactes, continuite: mo.continuite, minoration: mo.minoration ?? "", pas, precision, nombrePas, zero, final: [G, D], f };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDicho {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "polynome") as VarianteDicho);
}

export function genererExerciceDicho(): ExerciceDicho {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
