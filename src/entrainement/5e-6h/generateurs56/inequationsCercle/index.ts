import type { OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Fr56, Mixte } from "../communEquationsTrigo";
import { addF, arcsinRemarquable, arctanRemarquable, decL, divF, divM, fr56, mixte, mixteL, mixteV, negF, parmi, piL, subF, subM, valF } from "../communEquationsTrigo";
import { serieL } from "../communEquationsTrigo/series";

/**
 * `56gen125` — « Inéquations sur le cercle » (5e (6h), « Équations et inéquations trigonométriques », point 7 ; manuel :
 * synthèse 11 — méthode du cercle en six étapes, sin 3x < 1 ⁄ 2 —, exercice 8). Inéquation trig(mx + p) ⋚ a résolue dans ℝ :
 * nature de l'ensemble des points du cercle (un arc, un seul point, tout le cercle, aucun point), extrémités de l'arc dans
 * le sens trigonométrique (u₁ < u₂), retour à x (x₁, x₂ et la période T), crochets. Cas « toujours vraie ⁄ jamais vraie ⁄
 * un seul point » (exercice 8 c et h : cos(2x − 7) > −3, sin(6x + 3) ⩽ −1).
 * Variantes : `remarquable` (sin, cos, valeur remarquable), `approche` (sin, cos, valeur décimale : arrondis au centième),
 * `tangente` (tan, remarquable ou non), `special` (|a| ⩾ 1 : toujours vraie, impossible ou un seul point).
 */

export type VarianteIC = "remarquable" | "approche" | "tangente" | "special";
export type FnIC = "sin" | "cos" | "tan";
export type SymboleIC = "<" | "≤" | ">" | "≥";
export type CasIC = "arc" | "point" | "tout" | "aucun";

export const CATALOGUE_VARIANTES: { id: VarianteIC; label: string }[] = [
  { id: "remarquable", label: "sin ou cos, valeur remarquable" },
  { id: "approche", label: "sin ou cos, valeur décimale (arrondis)" },
  { id: "tangente", label: "tan" },
  { id: "special", label: "Toujours vraie, impossible ou un seul point" },
];

/** Borne : exacte (Mixte, π-fraction + rationnel) ou approchée (nombre). */
export interface Borne {
  v: number;
  l: string;
}

export interface ExerciceIC {
  variante: VarianteIC;
  fn: FnIC;
  m: number;
  p: Mixte;
  symbole: SymboleIC;
  aV: number;
  aL: string;
  /** Écritures : u = mx + p, l'inéquation. */
  argL: string;
  inequationL: string;
  cas: CasIC;
  exact: boolean;
  /** Arc : extrémités u₁ < u₂ (canoniques), période du cercle (2π ou π), longueur. */
  u1: Borne;
  u2: Borne;
  periodeU: number;
  periodeUL: string;
  /** Retour à x : x₁, x₂, période T. */
  x1: Borne;
  x2: Borne;
  T: number;
  TL: string;
  /** Crochets justes (« ouvert ⁄ fermé » à gauche puis à droite). */
  gaucheFerme: boolean;
  droiteFerme: boolean;
  optionsCrochets: OptionEcran[];
  /** Cas « un seul point » : u₀ et la série de x. */
  u0: Borne;
  serieX: { c: number; p: number; cL: string; pL: string };
  /** Angle de référence (arcsin, arccos ou arctan de a) pour les aides et le corrigé. */
  refL: string;
}

const PI = Math.PI;
const SYMB_L: Record<SymboleIC, string> = { "<": "<", "≤": "\\leqslant", ">": ">", "≥": "\\geqslant" };
export const symboleL = (s: SymboleIC) => SYMB_L[s];
const strict = (s: SymboleIC) => s === "<" || s === ">";
const plusGrand = (s: SymboleIC) => s === ">" || s === "≥";

/** « 3x-\dfrac{\pi}{9} », « 5x+2 », « x ». */
function argumentL(m: number, p: Mixte): string {
  const mx = m === 1 ? "x" : `${m}x`;
  const pl = mixteL(p);
  if (pl === "0") return mx;
  return pl.startsWith("-") ? `${mx}${pl}` : `${mx}+${pl}`;
}

const REMARQUABLES_SC: { v: number; l: string }[] = [
  { v: 0.5, l: "\\dfrac{1}{2}" },
  { v: -0.5, l: "-\\dfrac{1}{2}" },
  { v: Math.SQRT2 / 2, l: "\\dfrac{\\sqrt{2}}{2}" },
  { v: -Math.SQRT2 / 2, l: "-\\dfrac{\\sqrt{2}}{2}" },
  { v: Math.sqrt(3) / 2, l: "\\dfrac{\\sqrt{3}}{2}" },
  { v: -Math.sqrt(3) / 2, l: "-\\dfrac{\\sqrt{3}}{2}" },
  { v: 0, l: "0" },
];
const DECIMAUX_SC = [0.15, -0.3, 0.6, 0.8, -0.45, 0.25, -0.7, 0.4, -0.85, 0.35];
const REMARQUABLES_TAN: { v: number; l: string }[] = [
  { v: 0, l: "0" },
  { v: 1, l: "1" },
  { v: -1, l: "-1" },
  { v: Math.sqrt(3), l: "\\sqrt{3}" },
  { v: -Math.sqrt(3), l: "-\\sqrt{3}" },
  { v: Math.sqrt(3) / 3, l: "\\dfrac{\\sqrt{3}}{3}" },
  { v: -Math.sqrt(3) / 3, l: "-\\dfrac{\\sqrt{3}}{3}" },
];
const DECIMAUX_TAN = [7, -3, 2, 0.5, -1.5, 4, -2, 0.3];

/** Déphasages : 0, ±π/k ou un entier (comme le manuel : cos(3x − 4), tan(5x − 3)). */
function tirerP(): Mixte {
  const u = Math.random();
  if (u < 0.2) return mixte(fr56(0));
  if (u < 0.6) return mixte(fr56(parmi([1, -1]), parmi([2, 3, 4, 5, 6, 9])));
  return mixte(fr56(0), fr56(parmi([1, 2, 3, 4, 5, 7]) * parmi([1, -1])));
}

const nombreL = (v: number) => (Number.isInteger(v) ? `${v}` : decL(v, 2));

const borneExacte = (q: Fr56): Borne => ({ v: valF(q) * PI, l: piL(q) });
const borneMixte = (m: Mixte): Borne => ({ v: mixteV(m), l: mixteL(m) });
const borneApprochee = (v: number): Borne => ({ v, l: decL(v, 2) });

/** Intervalle avec ses crochets (KaTeX) : « \left]\,a\,;\,b\,\right[ ». */
export function intervalleL(gaucheFerme: boolean, a: string, b: string, droiteFerme: boolean): string {
  return `\\left${gaucheFerme ? "[" : "]"}\\,${a}\\,;\\,${b}\\,\\right${droiteFerme ? "]" : "["}`;
}
export function ensembleL(e: { x1: Borne; x2: Borne; TL: string }, gf: boolean, df: boolean, approx: boolean): string {
  return `S${approx ? "\\approx" : "="}\\bigcup_{k\\in\\mathbb{Z}}${intervalleL(gf, serieL(e.x1.l, e.TL), serieL(e.x2.l, e.TL), df)}`;
}

function construire(variante: VarianteIC): ExerciceIC {
  for (let essai = 0; essai < 500; essai++) {
    const fn: FnIC = variante === "tangente" ? "tan" : parmi(["sin", "cos"] as const);
    const m = parmi([1, 2, 3, 4, 5, 6]);
    const p = tirerP();
    let symbole: SymboleIC = parmi(["<", "≤", ">", "≥"] as const);
    let aV: number;
    let aL: string;
    let exact: boolean;
    if (variante === "remarquable") {
      ({ v: aV, l: aL } = parmi(REMARQUABLES_SC));
      exact = true;
    } else if (variante === "approche") {
      aV = parmi(DECIMAUX_SC);
      aL = nombreL(aV);
      exact = false;
    } else if (variante === "tangente") {
      exact = Math.random() < 0.55;
      if (exact) ({ v: aV, l: aL } = parmi(REMARQUABLES_TAN));
      else {
        aV = parmi(DECIMAUX_TAN);
        aL = nombreL(aV);
      }
    } else {
      aV = parmi([1, -1, 1, -1, 2, -2, 3, -3, 1.5, -1.5, 1.2, -1.2]);
      exact = true;
      // Un tiers de cas « un seul point » (exercice 8 h : sin(6x + 3) ⩽ −1).
      if (Math.random() < 0.3) {
        aV = parmi([1, -1]);
        symbole = aV > 0 ? "≥" : "≤";
      }
      aL = nombreL(aV);
    }
    if (p.r.n !== 0 && variante === "remarquable" && Math.random() < 0.5) continue; // déphasages entiers surtout avec des arrondis
    // Cas.
    let cas: CasIC = "arc";
    if (fn !== "tan" && Math.abs(aV) >= 1) {
      const borneHaute = aV >= 1;
      if (aV > 1) cas = plusGrand(symbole) ? "aucun" : "tout";
      else if (aV < -1) cas = plusGrand(symbole) ? "tout" : "aucun";
      else if (borneHaute) cas = symbole === ">" ? "aucun" : symbole === "≥" ? "point" : symbole === "≤" ? "tout" : "arc";
      else cas = symbole === "<" ? "aucun" : symbole === "≤" ? "point" : symbole === "≥" ? "tout" : "arc";
      if (cas === "arc") continue; // « tout sauf un point » : écarté
    }
    const argL = argumentL(m, p);
    const inequationL = `\\${fn}\\left(${argL}\\right)${SYMB_L[symbole]}${aL}`;
    const periodeU = fn === "tan" ? PI : 2 * PI;
    const periodeUQ = fr56(fn === "tan" ? 1 : 2);
    const TQ = divF(periodeUQ, fr56(m));
    const T = valF(TQ) * PI;
    const TL = piL(TQ);
    const vide: Borne = { v: 0, l: "0" };
    let u1 = vide;
    let u2 = vide;
    let x1 = vide;
    let x2 = vide;
    let u0 = vide;
    let gaucheFerme = false;
    let droiteFerme = false;
    let serieX = { c: 0, p: T, cL: "0", pL: TL };
    let refL = "";
    if (cas === "arc") {
      // Extrémités en unités de π (exact) ou en radians.
      let q1: Fr56 | null = null;
      let q2: Fr56 | null = null;
      let v1: number;
      let v2: number;
      if (fn === "sin") {
        const al = exact ? arcsinRemarquable(aV) : null;
        const av = Math.asin(aV);
        refL = al ? `\\arcsin\\left(${aL}\\right)=${piL(al)}` : `\\arcsin\\left(${aL}\\right)\\approx ${decL(av, 2)}`;
        if (plusGrand(symbole)) {
          [v1, v2] = [av, PI - av];
          if (al) [q1, q2] = [al, subF(fr56(1), al)];
        } else {
          [v1, v2] = [PI - av, 2 * PI + av];
          if (al) [q1, q2] = [subF(fr56(1), al), addF(fr56(2), al)];
        }
      } else if (fn === "cos") {
        const be = exact ? subF(fr56(1, 2), arcsinRemarquable(aV)!) : null;
        const bv = Math.acos(aV);
        refL = be ? `\\arccos\\left(${aL}\\right)=${piL(be)}` : `\\arccos\\left(${aL}\\right)\\approx ${decL(bv, 2)}`;
        if (plusGrand(symbole)) {
          [v1, v2] = [-bv, bv];
          if (be) [q1, q2] = [negF(be), be];
        } else {
          [v1, v2] = [bv, 2 * PI - bv];
          if (be) [q1, q2] = [be, subF(fr56(2), be)];
        }
      } else {
        const t = exact ? arctanRemarquable(aV) : null;
        const tv = Math.atan(aV);
        refL = t ? `\\arctan\\left(${aL}\\right)=${piL(t)}` : `\\arctan\\left(${aL}\\right)\\approx ${decL(tv, 2)}`;
        if (plusGrand(symbole)) {
          [v1, v2] = [tv, PI / 2];
          if (t) [q1, q2] = [t, fr56(1, 2)];
        } else {
          [v1, v2] = [-PI / 2, tv];
          if (t) [q1, q2] = [fr56(-1, 2), t];
        }
      }
      if (!exact) {
        // Valeur arrondie lisible sans ambiguïté au centième.
        const refV = fn === "sin" ? Math.asin(aV) : fn === "cos" ? Math.acos(aV) : Math.atan(aV);
        if (Math.abs(refV * 100 - Math.round(refV * 100)) > 0.4) continue;
      }
      if (q1 && q2) {
        u1 = borneExacte(q1);
        u2 = borneExacte(q2);
        x1 = borneMixte(divM(subM(mixte(q1), p), fr56(m)));
        x2 = borneMixte(divM(subM(mixte(q2), p), fr56(m)));
      } else {
        // tan : la borne π/2 reste exacte, l'autre est arrondie.
        u1 = fn === "tan" && !plusGrand(symbole) ? borneExacte(fr56(-1, 2)) : borneApprochee(v1);
        u2 = fn === "tan" && plusGrand(symbole) ? borneExacte(fr56(1, 2)) : borneApprochee(v2);
        const xv1 = (v1 - mixteV(p)) / m;
        const xv2 = (v2 - mixteV(p)) / m;
        x1 = borneApprochee(xv1);
        x2 = borneApprochee(xv2);
        if (Math.abs(xv1 * 100 - Math.round(xv1 * 100)) > 0.4 || Math.abs(xv2 * 100 - Math.round(xv2 * 100)) > 0.4) continue;
      }
      if (fn === "tan") {
        gaucheFerme = plusGrand(symbole) ? !strict(symbole) : false;
        droiteFerme = plusGrand(symbole) ? false : !strict(symbole);
      } else {
        gaucheFerme = !strict(symbole);
        droiteFerme = !strict(symbole);
      }
    } else if (cas === "point") {
      const q0 = fn === "sin" ? fr56(aV > 0 ? 1 : -1, 2) : fr56(aV > 0 ? 0 : 1);
      u0 = borneExacte(q0);
      const c = divM(subM(mixte(q0), p), fr56(m));
      serieX = { c: mixteV(c), p: T, cL: mixteL(c), pL: TL };
      refL = "";
    }
    const approx = !exact;
    const combos: [boolean, boolean][] = [
      [false, false],
      [true, true],
      [true, false],
      [false, true],
    ];
    const ex = { x1, x2, TL };
    const optionsCrochets: OptionEcran[] =
      cas === "arc"
        ? combos.map(([g, d]) => ({ id: `${g ? "f" : "o"}${d ? "f" : "o"}`, fragments: [lx(ensembleL(ex, g, d, approx))] }))
        : [];
    return { variante, fn, m, p, symbole, aV, aL, argL, inequationL, cas, exact, u1, u2, periodeU, periodeUL: piL(periodeUQ), x1, x2, T, TL, gaucheFerme, droiteFerme, optionsCrochets, u0, serieX, refL };
  }
  throw new Error("56gen125 : tirage impossible");
}

export const idCrochets = (e: ExerciceIC) => `${e.gaucheFerme ? "f" : "o"}${e.droiteFerme ? "f" : "o"}`;

export function construireAvecVarianteId(id: string): ExerciceIC {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "remarquable") as VarianteIC);
}

/** Tirage libre : 35 % remarquable, 25 % approché, 25 % tangente, 15 % cas particulier. */
export function genererExerciceIC(): ExerciceIC {
  const u = Math.random();
  return construire(u < 0.35 ? "remarquable" : u < 0.6 ? "approche" : u < 0.85 ? "tangente" : "special");
}
