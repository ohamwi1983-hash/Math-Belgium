import { entre, parmi, polyL } from "../communLimitesCalcul/outils";
import { fr56 } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";
import type { Dual, FonctionD } from "../communDerivees56";
import { add, cbrtD, cosD, cst, kmul, mul, polyD, powQ, sinD, sqrtD, tanD, varX } from "../communDerivees56";

/**
 * `56gen103` — « Dériver une composée : racines, puissances et trigonométrie » (5e (6h), « Dérivées et applications »,
 * point 5 `derivee-composee` ; manuel : synthèse 9, exploration 10 c, exercice 16 séries 1–4). Couche A : types et
 * générateur (`Math.random()` seul, pour `?code=`).
 *
 * f = g ∘ u (lettres du cours : u la fonction intérieure, g l'extérieure ; théorème admis). Quatre écrans : décomposer
 * (u(x) et g(u)), u′(x), g′(u), f′(x) = g′(u(x))·u′(x). Toutes les dérivées (cibles des écrans) sont calculées par les
 * nombres duaux sur la fonction écrite UNE fois (`f`, `u`, `g`) ; les écritures KaTeX viennent des gabarits ci-dessous.
 * Familles : `puissance` ((ax + b)ⁿ, (ax² + bx + c)ⁿ, k ⁄ (ax + b)ⁿ), `racine` (√(ax² + bx + c), k√(ax + b), ∛(ax² + b),
 * √((p + x) ⁄ (p − x)), 1 ⁄ √(ax + b)), `trigo` (tan kx, cos(ax + b), sin(ax² + bx + c), sin²(ax + b), cos³ kx —
 * radians), `melange` (∛(m + sin(ax² + b)), k tan √x, √(m + cos x), (m + sin x)ⁿ).
 */

export type FamilleComposee = "puissance" | "racine" | "trigo" | "melange";
/** Nature de la fonction extérieure g (messages ciblés). */
export type Exterieure = "puissance" | "inverse" | "racine" | "racineCubique" | "sin" | "cos" | "tan";

export interface ExerciceComposee {
  famille: FamilleComposee;
  gabarit: string;
  fL: string;
  uL: string;
  gL: string;
  upL: string;
  gpL: string;
  /** g′(u(x))·u′(x), écrit tel quel (avant simplification). */
  brutL: string;
  fpL: string;
  exterieure: Exterieure;
  /** Paramètres tirés (contrôles indépendants). */
  params: number[];
  /** Points du domaine de dérivabilité où l'on compare les saisies. */
  points: number[];
  /** Fonctions intérieure et extérieure (nombres duaux ; jamais sérialisées). */
  u: (x: Dual) => Dual;
  g: (u: Dual) => Dual;
}

export const CATALOGUE_VARIANTES: { id: FamilleComposee; label: string }[] = [
  { id: "puissance", label: "Puissance d'une fonction : (ax + b)ⁿ, (ax² + bx + c)ⁿ, k ⁄ (ax + b)ⁿ" },
  { id: "racine", label: "Racines : √(u), k√(ax + b), ∛(u), 1 ⁄ √(ax + b)" },
  { id: "trigo", label: "Trigonométrie (radians) : tan kx, cos(ax + b), sin(u), sin² et cos³" },
  { id: "melange", label: "Mélanges : ∛(m + sin u), k tan √x, √(m + cos x), (m + sin x)ⁿ" },
];

/* ------------------------------------------------------------------------------------------------
 * Fonctions (une seule écriture : u, g ; f = g ∘ u)
 * ---------------------------------------------------------------------------------------------- */

type FonctionU = (x: Dual) => Dual;
type FonctionG = (u: Dual) => Dual;

interface Tirage {
  famille: FamilleComposee;
  gabarit: string;
  u: FonctionU;
  g: FonctionG;
  fL: string;
  uL: string;
  gL: string;
  upL: string;
  gpL: string;
  brutL: string;
  fpL: string;
  exterieure: Exterieure;
  params: number[];
  /** Domaine (en plus du caractère fini) : x admis ? */
  admis?: (x: number) => boolean;
}

/** Coefficient devant une expression : « », « - », « 3 ». */
const coef = (k: number) => (k === 1 ? "" : k === -1 ? "-" : `${k}`);
/** Nombre en facteur après « \cdot » : entre parenthèses s'il est négatif. */
const parN = (k: number) => (k < 0 ? `(${k})` : `${k}`);
/** « (expr)^{n} », exposant 1 omis. */
const puissL = (expr: string, n: number) => (n === 1 ? `\\left(${expr}\\right)` : `\\left(${expr}\\right)^{${n}}`);
/** Fraction signée « -\dfrac{a}{b·reste} » : F = a ⁄ b réduit, reste au dénominateur. */
function fracDen(F: Fr56, numerateur: string, reste: string): string {
  const n = Math.abs(F.n);
  const num = numerateur === "" ? `${n}` : `${n === 1 ? "" : n}${numerateur}`;
  return `${F.n < 0 ? "-" : ""}\\dfrac{${num}}{${F.d === 1 ? "" : F.d}${reste}}`;
}
const nz = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};

function tirerPuissance(): Tirage {
  const gab = parmi(["affine", "affine", "trinome", "inverse"]);
  if (gab === "affine") {
    const a = parmi([2, 3, 4, 5, -2, -3]);
    const b = nz(-6, 6);
    const n = entre(2, 7);
    const uL = polyL([a, b]);
    return {
      famille: "puissance",
      gabarit: "P-affine",
      u: (x) => add(kmul(a, x), cst(b)),
      g: (u) => powQ(u, n),
      fL: puissL(uL, n),
      uL,
      gL: `u^{${n}}`,
      upL: `${a}`,
      gpL: n === 2 ? "2u" : `${n}u^{${n - 1}}`,
      brutL: `${n}${puissL(uL, n - 1)}\\cdot ${parN(a)}`,
      fpL: `${n * a}${puissL(uL, n - 1)}`,
      exterieure: "puissance",
      params: [a, b, n],
    };
  }
  if (gab === "trinome") {
    for (;;) {
      const a = parmi([1, 2, 3, -1]);
      const b = entre(-5, 5);
      const c = entre(-4, 4);
      if (b === 0 && c === 0) continue;
      const n = entre(3, 7);
      const uL = polyL([a, b, c]);
      const upL = polyL([2 * a, b]);
      const fpL = b === 0 ? `${coef(2 * a * n)}x${puissL(uL, n - 1)}` : `${n}\\left(${upL}\\right)${puissL(uL, n - 1)}`;
      return {
        famille: "puissance",
        gabarit: "P-trinome",
        u: (x) => polyD([a, b, c], x),
        g: (u) => powQ(u, n),
        fL: puissL(uL, n),
        uL,
        gL: `u^{${n}}`,
        upL,
        gpL: `${n}u^{${n - 1}}`,
        brutL: `${n}${puissL(uL, n - 1)}\\cdot\\left(${upL}\\right)`,
        fpL,
        exterieure: "puissance",
        params: [a, b, c, n],
      };
    }
  }
  const k = parmi([1, 2, 3, 5, -1, -4]);
  const a = parmi([2, 3, 4, -2, -3]);
  const b = nz(-6, 6);
  const n = parmi([2, 3]);
  const uL = polyL([a, b]);
  const signe = (v: number) => (v < 0 ? "-" : "");
  return {
    famille: "puissance",
    gabarit: "P-inverse",
    u: (x) => add(kmul(a, x), cst(b)),
    g: (u) => kmul(k, powQ(u, -n)),
    fL: `${signe(k)}\\dfrac{${Math.abs(k)}}{${puissL(uL, n)}}`,
    uL,
    gL: `${signe(k)}\\dfrac{${Math.abs(k)}}{u^{${n}}}`,
    upL: `${a}`,
    gpL: `${signe(-n * k)}\\dfrac{${Math.abs(n * k)}}{u^{${n + 1}}}`,
    brutL: `${signe(-n * k)}\\dfrac{${Math.abs(n * k)}}{${puissL(uL, n + 1)}}\\cdot ${parN(a)}`,
    fpL: `${signe(-n * k * a)}\\dfrac{${Math.abs(n * k * a)}}{${puissL(uL, n + 1)}}`,
    exterieure: "inverse",
    params: [k, a, b, n],
  };
}

function tirerRacine(): Tirage {
  const gab = parmi(["trinome", "affine", "cubique", "quotient", "inverse"]);
  if (gab === "trinome") {
    const a = parmi([1, 2, -1]);
    const b = nz(-6, 6);
    const c = entre(-4, 6);
    const uL = polyL([a, b, c]);
    const upL = polyL([2 * a, b]);
    const pair = b % 2 === 0;
    return {
      famille: "racine",
      gabarit: "R-trinome",
      u: (x) => polyD([a, b, c], x),
      g: (u) => sqrtD(u),
      fL: `\\sqrt{${uL}}`,
      uL,
      gL: "\\sqrt{u}",
      upL,
      gpL: "\\dfrac{1}{2\\sqrt{u}}",
      brutL: `\\dfrac{1}{2\\sqrt{${uL}}}\\cdot\\left(${upL}\\right)`,
      fpL: pair ? `\\dfrac{${polyL([a, b / 2])}}{\\sqrt{${uL}}}` : `\\dfrac{${upL}}{2\\sqrt{${uL}}}`,
      exterieure: "racine",
      params: [a, b, c],
      admis: (x) => a * x * x + b * x + c > 0.05,
    };
  }
  if (gab === "affine") {
    const k = parmi([2, 3, 4, 6, -1, -2]);
    const a = parmi([2, 3, 5, -1, -2]);
    const b = nz(-6, 6);
    const uL = polyL([a, b]);
    const G = fr56(k, 2);
    return {
      famille: "racine",
      gabarit: "R-affine",
      u: (x) => add(kmul(a, x), cst(b)),
      g: (u) => kmul(k, sqrtD(u)),
      fL: `${coef(k)}\\sqrt{${uL}}`,
      uL,
      gL: `${coef(k)}\\sqrt{u}`,
      upL: `${a}`,
      gpL: fracDen(G, "", "\\sqrt{u}"),
      brutL: `${fracDen(G, "", `\\sqrt{${uL}}`)}\\cdot ${parN(a)}`,
      fpL: fracDen(fr56(k * a, 2), "", `\\sqrt{${uL}}`),
      exterieure: "racine",
      params: [k, a, b],
      admis: (x) => a * x + b > 0.05,
    };
  }
  if (gab === "cubique") {
    const a = parmi([1, 2, -1, 4]);
    const b = nz(-8, 8);
    const uL = polyL([a, 0, b]);
    const F = fr56(2 * a, 3);
    return {
      famille: "racine",
      gabarit: "R-cubique",
      u: (x) => polyD([a, 0, b], x),
      g: (u) => cbrtD(u),
      fL: `\\sqrt[3]{${uL}}`,
      uL,
      gL: "\\sqrt[3]{u}",
      upL: `${coef(2 * a)}x`,
      gpL: "\\dfrac{1}{3\\sqrt[3]{u^{2}}}",
      brutL: `\\dfrac{1}{3\\sqrt[3]{${puissL(uL, 2)}}}\\cdot ${2 * a < 0 ? `(${coef(2 * a)}x)` : `${coef(2 * a)}x`}`,
      fpL: fracDen(F, "x", `\\sqrt[3]{${puissL(uL, 2)}}`),
      exterieure: "racineCubique",
      params: [a, b],
      admis: (x) => Math.abs(a * x * x + b) > 0.05,
    };
  }
  if (gab === "quotient") {
    const p = parmi([1, 2, 3, 4]);
    const uL = `\\dfrac{${p}+x}{${p}-x}`;
    return {
      famille: "racine",
      gabarit: "R-quotient",
      u: (x) => mul(add(cst(p), x), powQ(add(cst(p), kmul(-1, x)), -1)),
      g: (u) => sqrtD(u),
      fL: `\\sqrt{${uL}}`,
      uL,
      gL: "\\sqrt{u}",
      upL: `\\dfrac{${2 * p}}{\\left(${p}-x\\right)^{2}}`,
      gpL: "\\dfrac{1}{2\\sqrt{u}}",
      brutL: `\\dfrac{1}{2\\sqrt{${uL}}}\\cdot\\dfrac{${2 * p}}{\\left(${p}-x\\right)^{2}}`,
      fpL: `\\dfrac{${p}}{\\left(${p}-x\\right)^{2}\\sqrt{${uL}}}`,
      exterieure: "racine",
      params: [p],
      admis: (x) => x > -p + 0.05 && x < p - 0.05,
    };
  }
  const a = parmi([2, 3, 4, -1, -2]);
  const b = nz(-6, 6);
  const uL = polyL([a, b]);
  return {
    famille: "racine",
    gabarit: "R-inverse",
    u: (x) => add(kmul(a, x), cst(b)),
    g: (u) => powQ(u, -1, 2),
    fL: `\\dfrac{1}{\\sqrt{${uL}}}`,
    uL,
    gL: "\\dfrac{1}{\\sqrt{u}}",
    upL: `${a}`,
    gpL: "-\\dfrac{1}{2u\\sqrt{u}}",
    brutL: `-\\dfrac{1}{2\\left(${uL}\\right)\\sqrt{${uL}}}\\cdot ${parN(a)}`,
    fpL: fracDen(fr56(-a, 2), "", `\\left(${uL}\\right)\\sqrt{${uL}}`),
    exterieure: "inverse",
    params: [a, b],
    admis: (x) => a * x + b > 0.05,
  };
}

function tirerTrigo(): Tirage {
  const gab = parmi(["tan", "cos", "sin", "sin2", "cos3"]);
  if (gab === "tan") {
    const k = parmi([2, 3, 4, 5, -2]);
    return {
      famille: "trigo",
      gabarit: "T-tan",
      u: (x) => kmul(k, x),
      g: (u) => tanD(u),
      fL: `\\tan(${k}x)`,
      uL: `${k}x`,
      gL: "\\tan u",
      upL: `${k}`,
      gpL: "\\dfrac{1}{\\cos^{2}u}",
      brutL: `\\dfrac{1}{\\cos^{2}(${k}x)}\\cdot ${parN(k)}`,
      fpL: `${k < 0 ? "-" : ""}\\dfrac{${Math.abs(k)}}{\\cos^{2}(${k}x)}`,
      exterieure: "tan",
      params: [k],
      admis: (x) => Math.abs(Math.cos(k * x)) > 0.15,
    };
  }
  if (gab === "cos" || gab === "sin") {
    const a = parmi([2, 3, 4, 5, -2, -3]);
    const b = nz(-5, 5);
    const quad = gab === "sin";
    const c = quad ? entre(-4, 4) : 0;
    const coefs = quad ? [a, b, c] : [a, b];
    const uL = polyL(coefs);
    const upL = quad ? polyL([2 * a, b]) : `${a}`;
    return {
      famille: "trigo",
      gabarit: quad ? "T-sin" : "T-cos",
      u: (x) => polyD(coefs, x),
      g: (u) => (quad ? sinD(u) : cosD(u)),
      fL: `\\${gab}\\left(${uL}\\right)`,
      uL,
      gL: `\\${gab} u`,
      upL,
      gpL: quad ? "\\cos u" : "-\\sin u",
      brutL: quad ? `\\cos\\left(${uL}\\right)\\cdot\\left(${upL}\\right)` : `-\\sin\\left(${uL}\\right)\\cdot ${parN(a)}`,
      fpL: quad ? `\\left(${upL}\\right)\\cos\\left(${uL}\\right)` : `${coef(-a)}\\sin\\left(${uL}\\right)`,
      exterieure: quad ? "sin" : "cos",
      params: coefs,
    };
  }
  if (gab === "sin2") {
    const a = parmi([2, 3, 4, -2, 5]);
    const b = nz(-4, 4);
    const v = polyL([a, b]);
    return {
      famille: "trigo",
      gabarit: "T-sin2",
      u: (x) => sinD(add(kmul(a, x), cst(b))),
      g: (u) => powQ(u, 2),
      fL: `\\sin^{2}\\left(${v}\\right)`,
      uL: `\\sin\\left(${v}\\right)`,
      gL: "u^{2}",
      upL: `${coef(a)}\\cos\\left(${v}\\right)`,
      gpL: "2u",
      brutL: `2\\sin\\left(${v}\\right)\\cdot ${a < 0 ? `\\left(${coef(a)}\\cos\\left(${v}\\right)\\right)` : `${coef(a)}\\cos\\left(${v}\\right)`}`,
      fpL: `${2 * a}\\sin\\left(${v}\\right)\\cos\\left(${v}\\right)`,
      exterieure: "puissance",
      params: [a, b],
    };
  }
  const k = parmi([2, 3, 4]);
  return {
    famille: "trigo",
    gabarit: "T-cos3",
    u: (x) => cosD(kmul(k, x)),
    g: (u) => powQ(u, 3),
    fL: `\\cos^{3}(${k}x)`,
    uL: `\\cos(${k}x)`,
    gL: "u^{3}",
    upL: `-${k}\\sin(${k}x)`,
    gpL: "3u^{2}",
    brutL: `3\\cos^{2}(${k}x)\\cdot\\left(-${k}\\sin(${k}x)\\right)`,
    fpL: `-${3 * k}\\cos^{2}(${k}x)\\sin(${k}x)`,
    exterieure: "puissance",
    params: [k],
  };
}

function tirerMelange(): Tirage {
  const gab = parmi(["cbrtSin", "tanRacine", "racineCos", "puissSin"]);
  if (gab === "cbrtSin") {
    const m = parmi([2, 3]);
    const a = parmi([1, 2, -1]);
    const b = nz(-3, 3);
    const p = polyL([a, 0, b]);
    return {
      famille: "melange",
      gabarit: "M-cbrtSin",
      u: (x) => add(cst(m), sinD(polyD([a, 0, b], x))),
      g: (u) => cbrtD(u),
      fL: `\\sqrt[3]{${m}+\\sin\\left(${p}\\right)}`,
      uL: `${m}+\\sin\\left(${p}\\right)`,
      gL: "\\sqrt[3]{u}",
      upL: `${coef(2 * a)}x\\cos\\left(${p}\\right)`,
      gpL: "\\dfrac{1}{3\\sqrt[3]{u^{2}}}",
      brutL: `\\dfrac{1}{3\\sqrt[3]{\\left(${m}+\\sin\\left(${p}\\right)\\right)^{2}}}\\cdot ${a < 0 ? `\\left(${coef(2 * a)}x\\cos\\left(${p}\\right)\\right)` : `${coef(2 * a)}x\\cos\\left(${p}\\right)`}`,
      fpL: `${a < 0 ? "-" : ""}\\dfrac{${Math.abs(2 * a)}x\\cos\\left(${p}\\right)}{3\\sqrt[3]{\\left(${m}+\\sin\\left(${p}\\right)\\right)^{2}}}`,
      exterieure: "racineCubique",
      params: [m, a, b],
    };
  }
  if (gab === "tanRacine") {
    const k = parmi([1, 2, 3]);
    return {
      famille: "melange",
      gabarit: "M-tanRacine",
      u: (x) => sqrtD(x),
      g: (u) => kmul(k, tanD(u)),
      fL: `${coef(k)}\\tan\\sqrt{x}`,
      uL: "\\sqrt{x}",
      gL: `${coef(k)}\\tan u`,
      upL: "\\dfrac{1}{2\\sqrt{x}}",
      gpL: `\\dfrac{${k}}{\\cos^{2}u}`,
      brutL: `\\dfrac{${k}}{\\cos^{2}\\sqrt{x}}\\cdot\\dfrac{1}{2\\sqrt{x}}`,
      fpL: fracDen(fr56(k, 2), "", "\\sqrt{x}\\,\\cos^{2}\\sqrt{x}"),
      exterieure: "tan",
      params: [k],
      admis: (x) => x > 0.05 && Math.abs(Math.cos(Math.sqrt(x))) > 0.15,
    };
  }
  if (gab === "racineCos") {
    const m = parmi([2, 3, 5]);
    return {
      famille: "melange",
      gabarit: "M-racineCos",
      u: (x) => add(cst(m), cosD(x)),
      g: (u) => sqrtD(u),
      fL: `\\sqrt{${m}+\\cos x}`,
      uL: `${m}+\\cos x`,
      gL: "\\sqrt{u}",
      upL: "-\\sin x",
      gpL: "\\dfrac{1}{2\\sqrt{u}}",
      brutL: `\\dfrac{1}{2\\sqrt{${m}+\\cos x}}\\cdot(-\\sin x)`,
      fpL: `-\\dfrac{\\sin x}{2\\sqrt{${m}+\\cos x}}`,
      exterieure: "racine",
      params: [m],
    };
  }
  const m = parmi([2, 3]);
  const n = parmi([3, 4, 5]);
  return {
    famille: "melange",
    gabarit: "M-puissSin",
    u: (x) => add(cst(m), sinD(x)),
    g: (u) => powQ(u, n),
    fL: puissL(`${m}+\\sin x`, n),
    uL: `${m}+\\sin x`,
    gL: `u^{${n}}`,
    upL: "\\cos x",
    gpL: `${n}u^{${n - 1}}`,
    brutL: `${n}${puissL(`${m}+\\sin x`, n - 1)}\\cdot\\cos x`,
    fpL: `${n}\\cos x${puissL(`${m}+\\sin x`, n - 1)}`,
    exterieure: "puissance",
    params: [m, n],
  };
}

/** Points candidats (dans l'ordre) ; on garde ceux du domaine où f, u, f′ sont finis. */
const CANDIDATS = [0.37, -0.83, 1.21, 0.62, -1.37, 1.74, -0.21, 2.33, 0.11, -2.6, 2.9, 3.4, -3.1, 1.48, 0.86];

function construire(f: FamilleComposee): ExerciceComposee {
  for (;;) {
    const t = f === "puissance" ? tirerPuissance() : f === "racine" ? tirerRacine() : f === "trigo" ? tirerTrigo() : tirerMelange();
    const points = CANDIDATS.filter((x) => {
      if (t.admis && !t.admis(x)) return false;
      const ux = t.u(varX(x));
      const fx = t.g(ux);
      const gp = t.g(varX(ux.v));
      return [ux.v, ux.d, fx.v, fx.d, gp.d].every((y) => Number.isFinite(y) && Math.abs(y) < 1e5);
    });
    if (points.length < 6) continue;
    const { admis: _a, ...reste } = t;
    void _a;
    return { ...reste, points: points.slice(0, 8) };
  }
}

/** f = g ∘ u (nombres duaux). */
export function fonctionsDe(e: ExerciceComposee): { u: FonctionU; g: FonctionG; f: FonctionD } {
  return { u: e.u, g: e.g, f: (x) => e.g(e.u(x)) };
}

export function construireAvecVarianteId(id: string): ExerciceComposee {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "puissance") as FamilleComposee);
}

export function genererExerciceComposee(): ExerciceComposee {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}
