import { entre, melanger, parmi, q } from "../communTrigo56/outilsTrigo56";
import type { Q } from "../communTrigo56/outilsTrigo56";

/**
 * `56gen45` — « Angles associés » (5e (6h), « Fonctions trigonométriques », point 6 `sinus-cosinus`,
 * manuel exploration 7 g ; rappel « vu en 4e » en degrés). Couche A : types, règles du cours, générateur.
 * - `vraiFaux` : trois égalités (sin, cos, tan de −a, π − a, π + a ; sin, cos de π/2 ± a) ; verdict de
 *   CHAQUE égalité tiré à parts égales AVANT l'égalité ; fausses = signe changé ou fonction échangée
 *   (comme les items 3 et 7 du manuel).
 * - `valeurExacte` : sin, cos ou tan de π − a, π + a (ou a − π), −a (ou 2π − a), a ∈ {π/6, π/4, π/3} ;
 *   signe du résultat tiré à parts égales AVANT l'angle.
 * - `simplifier` : E = f₁(u₁) ± f₂(u₂) (sin, cos ; angles associés) → combinaison de sin a et cos a.
 * - `cercle` : M image de a (0,3 ≤ a ≤ 0,6) et les cinq points associés, nommés au hasard ; trois
 *   questions « quel point est l'image de … ? ».
 */

export type Assoc = "moins" | "piMoins" | "piPlus" | "demiPiMoins" | "demiPiPlus";
export type Fn = "sin" | "cos" | "tan";
export type VarianteAA = "vraiFaux" | "valeurExacte" | "simplifier" | "cercle";
export type IdVarianteAA = VarianteAA;

/** Terme ± f(a). */
export interface Terme {
  fn: Fn;
  signe: 1 | -1;
}

export const ASSOCS: Assoc[] = ["moins", "piMoins", "piPlus", "demiPiMoins", "demiPiPlus"];

/** Règle du cours : f(u) = ± g(a) ; `null` pour tan(π/2 ± a) (hors programme ici). */
export function regle(fn: Fn, assoc: Assoc): Terme | null {
  switch (assoc) {
    case "moins":
      return { fn, signe: fn === "cos" ? 1 : -1 };
    case "piMoins":
      return { fn, signe: fn === "sin" ? 1 : -1 };
    case "piPlus":
      return { fn, signe: fn === "tan" ? 1 : -1 };
    case "demiPiMoins":
      return fn === "tan" ? null : { fn: fn === "sin" ? "cos" : "sin", signe: 1 };
    case "demiPiPlus":
      return fn === "tan" ? null : fn === "sin" ? { fn: "cos", signe: 1 } : { fn: "sin", signe: -1 };
  }
}

/** Angle associé (en radians) à a. */
export function angleAssocie(assoc: Assoc, a: number): number {
  return { moins: -a, piMoins: Math.PI - a, piPlus: Math.PI + a, demiPiMoins: Math.PI / 2 - a, demiPiPlus: Math.PI / 2 + a }[assoc];
}

export const valeurFn = (fn: Fn, x: number): number => (fn === "sin" ? Math.sin(x) : fn === "cos" ? Math.cos(x) : Math.tan(x));

export interface ItemVF {
  fn: Fn;
  assoc: Assoc;
  droite: Terme;
  vrai: boolean;
}

export interface ExerciceVF {
  variante: "vraiFaux";
  items: ItemVF[];
  cleCollecteur: string;
}

/** Écriture de θ dans l'énoncé de `valeurExacte`. */
export type FormeTheta = "piMoins" | "piPlus" | "aMoinsPi" | "moins" | "deuxPiMoins";

export interface ExerciceValeur {
  variante: "valeurExacte";
  fn: Fn;
  /** θ = theta·π. */
  theta: Q;
  /** Angle de référence a = ref·π (1/6, 1/4 ou 1/3). */
  ref: Q;
  forme: FormeTheta;
  /** Angle associé du cours qui a le même point image que θ. */
  assoc: "piMoins" | "piPlus" | "moins";
  positif: boolean;
  valeur: number;
  cleCollecteur: string;
}

export interface TermeE {
  fn: "sin" | "cos";
  assoc: Assoc;
}

export interface ExerciceSimplifier {
  variante: "simplifier";
  t1: TermeE;
  t2: TermeE;
  /** E = f₁(u₁) + signe2·f₂(u₂). */
  signe2: 1 | -1;
  /** Résultat : cs·sin a + cc·cos a. */
  cs: number;
  cc: number;
  cleCollecteur: string;
}

export interface ExerciceCercle {
  variante: "cercle";
  a: number;
  lettres: Record<Assoc, string>;
  cibles: Assoc[];
  cleCollecteur: string;
}

export type ExerciceAA = ExerciceVF | ExerciceValeur | ExerciceSimplifier | ExerciceCercle;

/* ------------------------------------------------------------------------------------------- */

function itemFaux(fn: Fn, assoc: Assoc): Terme {
  const vrai = regle(fn, assoc)!;
  const flip: Terme = { fn: vrai.fn, signe: (-vrai.signe) as 1 | -1 };
  if (fn === "tan") return flip;
  const autre: Fn = vrai.fn === "sin" ? "cos" : "sin";
  if (assoc === "demiPiMoins" || assoc === "demiPiPlus") return Math.random() < 0.5 ? flip : { fn, signe: vrai.signe };
  return Math.random() < 0.75 ? flip : { fn: autre, signe: vrai.signe };
}

function construireVF(): ExerciceVF {
  const verdicts = [0, 1, 2].map(() => Math.random() < 0.5); // tirés AVANT les égalités
  const paires = melanger(ASSOCS.flatMap((assoc) => (["sin", "cos", "tan"] as Fn[]).filter((fn) => regle(fn, assoc) !== null).map((fn) => ({ fn, assoc }))));
  const items: ItemVF[] = paires.slice(0, 3).map((p, i) => ({ ...p, vrai: verdicts[i], droite: verdicts[i] ? regle(p.fn, p.assoc)! : itemFaux(p.fn, p.assoc) }));
  return { variante: "vraiFaux", items, cleCollecteur: `vraiFaux/${verdicts.filter(Boolean).length}vrais` };
}

const REFS: Q[] = [q(1, 6), q(1, 4), q(1, 3)];

function signeDe(fn: Fn, quadrant: number): boolean {
  if (fn === "sin") return quadrant <= 2;
  if (fn === "cos") return quadrant === 1 || quadrant === 4;
  return quadrant === 1 || quadrant === 3;
}

function construireValeur(): ExerciceValeur {
  const positif = Math.random() < 0.5; // tiré AVANT l'angle
  const combos = (["sin", "cos", "tan"] as Fn[]).flatMap((fn) => [2, 3, 4].filter((qd) => signeDe(fn, qd) === positif).map((qd) => ({ fn, qd })));
  const { fn, qd } = parmi(combos);
  const ref = parmi(REFS);
  let forme: FormeTheta;
  let theta: Q;
  if (qd === 2) {
    forme = "piMoins";
    theta = q(ref.d - ref.n, ref.d);
  } else if (qd === 3) {
    forme = Math.random() < 0.7 ? "piPlus" : "aMoinsPi";
    theta = forme === "piPlus" ? q(ref.d + ref.n, ref.d) : q(ref.n - ref.d, ref.d);
  } else {
    forme = Math.random() < 0.6 ? "moins" : "deuxPiMoins";
    theta = forme === "moins" ? q(-ref.n, ref.d) : q(2 * ref.d - ref.n, ref.d);
  }
  const assoc = qd === 2 ? "piMoins" : qd === 3 ? "piPlus" : "moins";
  const valeur = valeurFn(fn, (theta.n / theta.d) * Math.PI);
  return { variante: "valeurExacte", fn, theta, ref, forme, assoc, positif, valeur, cleCollecteur: `valeurExacte/${fn}/${forme}/${positif ? "pos" : "neg"}` };
}

function construireSimplifier(): ExerciceSimplifier {
  for (;;) {
    const t1: TermeE = { fn: parmi(["sin", "cos"] as const), assoc: parmi(ASSOCS) };
    const t2: TermeE = { fn: parmi(["sin", "cos"] as const), assoc: parmi(ASSOCS) };
    if (t1.fn === t2.fn && t1.assoc === t2.assoc) continue;
    const signe2: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const r1 = regle(t1.fn, t1.assoc)!;
    const r2 = regle(t2.fn, t2.assoc)!;
    let cs = 0;
    let cc = 0;
    if (r1.fn === "sin") cs += r1.signe;
    else cc += r1.signe;
    if (r2.fn === "sin") cs += signe2 * r2.signe;
    else cc += signe2 * r2.signe;
    // Résultat nul : une fois sur cinq au plus (sinon trop fréquent).
    if (cs === 0 && cc === 0 && Math.random() < 0.6) continue;
    return { variante: "simplifier", t1, t2, signe2, cs, cc, cleCollecteur: `simplifier/${cs === 0 && cc === 0 ? "nul" : cs !== 0 && cc !== 0 ? "mixte" : "double"}` };
  }
}

const LETTRES = ["N", "P", "Q", "R", "S"];

function construireCercle(): ExerciceCercle {
  const a = entre(30, 60) / 100;
  const noms = melanger(LETTRES);
  const lettres = Object.fromEntries(ASSOCS.map((as, i) => [as, noms[i]])) as Record<Assoc, string>;
  const cibles = melanger(ASSOCS).slice(0, 3);
  return { variante: "cercle", a, lettres, cibles, cleCollecteur: `cercle/${cibles.join("-")}` };
}

export const CATALOGUE_VARIANTES: { id: IdVarianteAA; label: string }[] = [
  { id: "vraiFaux", label: "Vrai ou faux : égalités d'angles associés" },
  { id: "valeurExacte", label: "Valeur exacte par un angle associé" },
  { id: "simplifier", label: "Simplifier une expression" },
  { id: "cercle", label: "Repérer les points associés sur le cercle" },
];

export function construireAvecVarianteId(id: IdVarianteAA): ExerciceAA {
  switch (id) {
    case "vraiFaux":
      return construireVF();
    case "valeurExacte":
      return construireValeur();
    case "simplifier":
      return construireSimplifier();
    case "cercle":
      return construireCercle();
  }
}

export function genererExerciceAA(): ExerciceAA {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}
