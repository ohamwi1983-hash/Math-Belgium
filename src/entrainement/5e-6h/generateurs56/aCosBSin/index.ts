import type { OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Fr56, Rad } from "../communEquationsTrigo";
import { addF, arcsinRemarquable, decL, divR, fr56, melanger, mulR, parmi, piL, radL, radN, radRacine, subF, valF, valR } from "../communEquationsTrigo";
import type { Serie } from "../communEquationsTrigo/series";

/**
 * `56gen124` — « a·cos x + b·sin x = c » (5e (6h), « Équations et inéquations trigonométriques », point 6 ; manuel :
 * exploration 5, synthèse 10, exercice 7 série 5). On écrit a cos x + b sin x = r sin(x + θ) avec r = √(a² + b²),
 * sin θ = a ⁄ r et cos θ = b ⁄ r (donc tan θ = a ⁄ b, θ dans le quadrant donné par les signes de a et b), puis on résout
 * sin(x + θ) = c ⁄ r — aucune solution si c² > a² + b².
 * Variantes : `remarquable` (θ et arcsin(c ⁄ r) remarquables, valeurs exactes), `approche` (a, b entiers, θ et les
 * solutions arrondis au centième), `aucune` (c² > a² + b², base de l'une ou l'autre). Tirage : `Math.random()` seul.
 */

export type VarianteACB = "remarquable" | "approche" | "aucune";

export const CATALOGUE_VARIANTES: { id: VarianteACB; label: string }[] = [
  { id: "remarquable", label: "Angles remarquables (valeurs exactes)" },
  { id: "approche", label: "Coefficients entiers (valeurs arrondies)" },
  { id: "aucune", label: "Aucune solution (c² > a² + b²)" },
];

export interface SerieACB extends Serie {
  /** KaTeX de la constante (exacte, ou « 2{,}34 » arrondie). */
  cL: string;
}

export interface ExerciceACB {
  variante: VarianteACB;
  /** θ et les solutions sont-ils exacts ? */
  exact: boolean;
  a: Rad;
  b: Rad;
  c: Rad;
  aV: number;
  bV: number;
  cV: number;
  /** Équation de l'énoncé (KaTeX), dans l'ordre tiré (cos d'abord, ou sin d'abord comme le manuel). */
  equationL: string;
  r: Rad;
  rV: number;
  rL: string;
  /** a² + b² (entier). */
  r2: number;
  /** θ exact (en unités de π) ou `null` ; valeur dans ]−π ; π]. */
  thetaQ: Fr56 | null;
  thetaV: number;
  /** « \dfrac{\pi}{6} » ou « 1{,}19 ». */
  thetaL: string;
  /** c ⁄ r (valeur) et son écriture. */
  sV: number;
  sL: string;
  aucune: boolean;
  /** α = arcsin(c ⁄ r) exact ou `null`. */
  alphaQ: Fr56 | null;
  alphaV: number;
  alphaL: string;
  series: SerieACB[];
  optionsEquation: OptionEcran[];
  /** Équation r sin(x + θ) = c (KaTeX). */
  equationRL: string;
}

const PI = Math.PI;
/** Ramène dans ]−π ; π]. */
export const normV = (x: number) => {
  let y = x % (2 * PI);
  if (y <= -PI) y += 2 * PI;
  if (y > PI) y -= 2 * PI;
  return y;
};
/** Ramène q (unités de π) dans ]−1 ; 1]. */
export function normQ(q: Fr56): Fr56 {
  let r = q;
  while (valF(r) > 1 + 1e-12) r = subF(r, fr56(2));
  while (valF(r) <= -1 + 1e-12) r = addF(r, fr56(2));
  return r;
}

/** « 2\cos x », « -\sqrt{3}\sin x », « \cos x ». */
export function termeL(coef: Rad, fn: "\\cos" | "\\sin", premier: boolean): string {
  const l = radL(coef);
  const corps = l === "1" ? "" : l === "-1" ? "-" : l;
  const signe = premier || corps.startsWith("-") ? "" : "+";
  return `${signe}${corps}${fn} x`;
}
/** sin(x + θ) écrit proprement : « \sin\left(x+\dfrac{\pi}{6}\right) », « \sin\left(x-1{,}19\right) ». */
export function sinXPlusL(thetaL: string, moins = false): string {
  if (thetaL === "0") return "\\sin x";
  const neg = thetaL.startsWith("-");
  const abs = neg ? thetaL.slice(1) : thetaL;
  const op = neg !== moins ? "-" : "+";
  return `\\sin\\left(x${op}${abs}\\right)`;
}
const cosXPlusL = (thetaL: string) => sinXPlusL(thetaL).replace("\\sin", "\\cos");

const BASES_REMARQUABLES: { u: Rad; v: Rad; nom: string }[] = [
  { u: radN(1), v: radRacine(3), nom: "1-r3" },
  { u: radRacine(3), v: radN(1), nom: "r3-1" },
  { u: radN(1), v: radN(1), nom: "1-1" },
];
const BASES_ENTIERES: [number, number][] = [
  [5, 2],
  [3, 2],
  [2, 1],
  [3, 4],
  [4, 3],
  [1, 2],
  [2, 3],
  [3, 1],
  [2, 5],
  [1, 3],
  [5, 1],
  [4, 1],
];
const S_REMARQUABLES: Rad[] = [radN(1, 2), radN(-1, 2), radRacine(2, fr56(1, 2)), radRacine(2, fr56(-1, 2)), radRacine(3, fr56(1, 2)), radRacine(3, fr56(-1, 2)), radN(1), radN(-1)];

const signe = () => (Math.random() < 0.5 ? -1 : 1);

function base(variante: VarianteACB): { a: Rad; b: Rad; exact: boolean; lambda: number; nom: string } {
  const exact = variante === "remarquable" || (variante === "aucune" && Math.random() < 0.5);
  if (exact) {
    const bz = parmi(BASES_REMARQUABLES);
    const lambda = parmi([1, 2, 3]);
    return { a: mulR(bz.u, radN(signe() * lambda)), b: mulR(bz.v, radN(signe() * lambda)), exact, lambda, nom: bz.nom };
  }
  const [p, q] = parmi(BASES_ENTIERES);
  return { a: radN(signe() * p), b: radN(signe() * q), exact, lambda: 1, nom: "entier" };
}

function construire(variante: VarianteACB): ExerciceACB {
  for (let essai = 0; essai < 200; essai++) {
    const bz = base(variante);
    const { a, b, exact } = bz;
    const aV = valR(a);
    const bV = valR(b);
    const r2 = Math.round(aV * aV + bV * bV);
    const r = radRacine(r2);
    const rV = Math.sqrt(r2);
    // θ : sin θ = a/r, cos θ = b/r.
    const thetaV = Math.atan2(aV, bV);
    const thetaQ = exact ? fr56(Math.round((thetaV / PI) * 12), 12) : null;
    const thetaL = thetaQ ? piL(thetaQ) : decL(thetaV, 2);
    if (!exact && Math.abs(thetaV * 100 - Math.round(thetaV * 100)) > 0.4) continue;
    // c.
    let c: Rad;
    if (variante === "aucune") {
      const ent = Math.floor(rV) + parmi([1, 1, 2]);
      c = radN(signe() * ent);
    } else if (exact) {
      const s = parmi(S_REMARQUABLES);
      // (1 ; 1)·λ : r = λ√2 ; c = s·r doit rester simple (λ pair pour s = ±1/2 ou ±√3/2).
      if (bz.nom === "1-1" && bz.lambda !== 2 && Math.abs(Math.abs(valR(s)) - Math.SQRT2 / 2) > 1e-9 && Math.abs(Math.abs(valR(s)) - 1) > 1e-9) continue;
      c = mulR(s, r);
    } else {
      const ent = parmi([1, 2, 3, 4, 5].filter((k) => k < rV - 0.05));
      c = radN(signe() * ent);
      const s = Math.abs(valR(c) / rV);
      if ([0.5, Math.SQRT2 / 2, Math.sqrt(3) / 2].some((v) => Math.abs(s - v) < 1e-6)) continue;
    }
    const cV = valR(c);
    if (Math.abs(cV) < 1e-9) continue;
    const aucune = cV * cV > r2 + 1e-9;
    if ((variante === "aucune") !== aucune) continue;
    const sR = divR(c, r);
    const sV = cV / rV;
    const sL = radL(sR);
    // α et séries.
    let alphaQ: Fr56 | null = null;
    let alphaV = 0;
    let alphaL = "";
    const series: SerieACB[] = [];
    if (!aucune) {
      alphaQ = exact ? arcsinRemarquable(sV) : null;
      alphaV = Math.asin(sV);
      alphaL = alphaQ ? piL(alphaQ) : decL(alphaV, 2);
      if (!exact) {
        // Valeurs arrondies : α et les constantes doivent se lire sans ambiguïté au centième.
        if (Math.abs(alphaV * 100 - Math.round(alphaV * 100)) > 0.4) continue;
      }
      if (alphaQ && thetaQ) {
        const c1 = normQ(subF(alphaQ, thetaQ));
        series.push({ c: valF(c1) * PI, p: 2 * PI, cL: piL(c1) });
        if (Math.abs(Math.abs(sV) - 1) > 1e-9) {
          const c2 = normQ(subF(subF(fr56(1), alphaQ), thetaQ));
          series.push({ c: valF(c2) * PI, p: 2 * PI, cL: piL(c2) });
        }
      } else {
        const c1 = normV(alphaV - thetaV);
        const c2 = normV(PI - alphaV - thetaV);
        series.push({ c: c1, p: 2 * PI, cL: decL(c1, 2) });
        series.push({ c: c2, p: 2 * PI, cL: decL(c2, 2) });
        if (Math.abs(c1 - c2) < 0.1) continue;
      }
    }
    const cL = radL(c);
    const cosPremier = Math.random() < 0.5;
    const gauche = cosPremier ? `${termeL(a, "\\cos", true)}${termeL(b, "\\sin", false)}` : `${termeL(b, "\\sin", true)}${termeL(a, "\\cos", false)}`;
    const equationL = `${gauche}=${cL}`;
    const rL = radL(r);
    const rDevant = rL === "1" ? "" : rL;
    const equationRL = `${rDevant}${sinXPlusL(thetaL)}=${cL}`;
    const optionsEquation = melanger<OptionEcran>([
      { id: "juste", fragments: [lx(equationRL)] },
      { id: "moins", fragments: [lx(`${rDevant}${sinXPlusL(thetaL, true)}=${cL}`)] },
      { id: "cos", fragments: [lx(`${rDevant}${cosXPlusL(thetaL)}=${cL}`)] },
      { id: "carre", fragments: [lx(`${r2}${sinXPlusL(thetaL)}=${cL}`)] },
    ]);
    return {
      variante,
      exact,
      a,
      b,
      c,
      aV,
      bV,
      cV,
      equationL,
      r,
      rV,
      rL,
      r2,
      thetaQ,
      thetaV,
      thetaL,
      sV,
      sL,
      aucune,
      alphaQ,
      alphaV,
      alphaL,
      series,
      optionsEquation,
      equationRL,
    };
  }
  throw new Error("56gen124 : tirage impossible");
}

export function construireAvecVarianteId(id: string): ExerciceACB {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "remarquable") as VarianteACB);
}

/** Tirage libre : 45 % remarquable, 35 % approché, 20 % aucune solution. */
export function genererExerciceACB(): ExerciceACB {
  const u = Math.random();
  return construire(u < 0.45 ? "remarquable" : u < 0.8 ? "approche" : "aucune");
}
