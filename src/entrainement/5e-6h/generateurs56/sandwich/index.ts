import { entre, melanger, nonNul, parmi } from "../communRbarre56";

/**
 * `56gen69` — « Théorème du sandwich » (5e (6h), « Limites et asymptotes », point 6 `sandwich-comparaison` ;
 * manuel synthèse 13 (th. 4.20, 4.21), exploration 13, exercices 8 et 17 série 6). Couche A : types et
 * générateur (`Math.random()` seul, pour `?code=`).
 * - `reel` : en un réel a, f(x) = b + k·F(x)·T(c ⁄ (x − a)) avec T = sin ou cos et F = (x − a)² ou x − a
 *   (sandwich concluant), ou f(x) = b + k·T(c ⁄ (x − a)) (les deux bornes ont des limites différentes :
 *   on ne peut pas conclure). Verdict tiré à parts égales AVANT les nombres.
 * - `infini` : en +∞ ou −∞, f(x) = b + k·T(px) ⁄ x (concluant) ou b + k·T(px) (pas de conclusion).
 * - `comparaison` : f(x) = mx + k·T(px) en ±∞ : une des deux bornes suffit (th. 4.21) → ±∞.
 * Écrans : encadrement obtenu depuis −1 ≤ T ≤ 1 (choix parmi quatre, trois erreurs de calcul), limites des
 * deux bornes, conclusion.
 */

export type VarianteSW = "reel" | "infini" | "comparaison";
export type IdVarianteSW = VarianteSW;
/** Facteur de la borne : (x − a)², |x − a|, 1 ⁄ x (en +∞), 1 ⁄ |x| (en −∞), x, 1. */
export type Facteur = "carre" | "abs" | "inverse" | "inverseAbs" | "x" | "un";

export interface Borne {
  /** Encadrement b − K·F ≤ f(x) ≤ b + K·F (comparaison : mx − K ≤ f(x) ≤ mx + K). */
  id: string;
  gauche: string;
  droite: string;
}

export interface ExerciceSW {
  variante: VarianteSW;
  concluant: boolean;
  trig: "sin" | "cos";
  /** Point : réel a, ou côté ±∞. */
  a: number;
  sens: 0 | 1 | -1;
  b: number;
  k: number;
  /** Numérateur c de l'argument c ⁄ (x − a) (reel), ou p de T(px) (infini, comparaison). */
  c: number;
  /** Puissance de (x − a) dans f (reel concluant : 1 ou 2 ; 0 sinon). */
  n: 0 | 1 | 2;
  /** Pente (comparaison). */
  m: number;
  /** Encadrements proposés (le premier tiré est mélangé : `ordre`) et l'id du bon. */
  options: Borne[];
  bonne: string;
  cleCollecteur: string;
}

/* --- écritures (partagées avec `ui/format.ts`) ------------------------------------------------- */

export const xMoinsA = (a: number): string => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
export function argumentL(e: Pick<ExerciceSW, "variante" | "a" | "c">): string {
  if (e.variante === "reel") return `\\dfrac{${e.c}}{${xMoinsA(e.a)}}`;
  return e.c === 1 ? "x" : `${e.c}x`;
}
export function trigL(e: Pick<ExerciceSW, "variante" | "a" | "c" | "trig">): string {
  const arg = argumentL(e);
  return e.variante === "reel" ? `\\${e.trig}\\left(${arg}\\right)` : e.c === 1 ? `\\${e.trig} x` : `\\${e.trig}(${arg})`;
}
/** Écriture du facteur F (borne). */
export function facteurL(fa: Facteur, a: number): string {
  switch (fa) {
    case "carre":
      return a === 0 ? "x^2" : `(${xMoinsA(a)})^2`;
    case "abs":
      return `|${xMoinsA(a)}|`;
    case "inverse":
      return "\\dfrac{1}{x}";
    case "inverseAbs":
      return "\\dfrac{1}{|x|}";
    case "x":
      return "x";
    case "un":
      return "1";
  }
}
/** Terme K·F : « 3(x-1)^2 », « \dfrac{2}{x} », « 4 ». */
export function kfL(K: number, fa: Facteur, a: number): string {
  if (fa === "un") return `${K}`;
  if (fa === "inverse") return `\\dfrac{${K}}{x}`;
  if (fa === "inverseAbs") return `\\dfrac{${K}}{|x|}`;
  return `${K === 1 ? "" : K}${facteurL(fa, a)}`;
}
/** « b − terme » / « b + terme » (b = 0 : « −terme » / « terme »). */
export const moinsTerme = (b: number, terme: string): string => (b === 0 ? `-${terme}` : `${b}-${terme}`);
export const plusTerme = (b: number, terme: string): string => (b === 0 ? terme : `${b}+${terme}`);
/** Base « mx » de la comparaison. */
export const mxL = (m: number): string => (m === 1 ? "x" : m === -1 ? "-x" : `${m}x`);

function borne(id: string, b: string, K: number, fa: Facteur, a: number, bNum: number | null): Borne {
  const t = kfL(K, fa, a);
  if (bNum === null) return { id, gauche: `${b}-${t}`, droite: `${b}+${t}` };
  if (fa === "un") return { id, gauche: `${bNum - K}`, droite: `${bNum + K}` };
  return { id, gauche: moinsTerme(bNum, t), droite: plusTerme(bNum, t) };
}

/** Expression de f. */
export function fL(e: ExerciceSW): string {
  const T = trigL(e);
  const K = Math.abs(e.k);
  const sk = e.k < 0 ? "-" : "+";
  const coef = K === 1 ? "" : `${K}`;
  if (e.variante === "comparaison") return `${mxL(e.m)}${sk}${coef}${T}`;
  let terme: string;
  if (e.variante === "reel") {
    terme = e.n === 2 ? `${coef}${facteurL("carre", e.a)}\\,${T}` : e.n === 1 ? `${coef}(${xMoinsA(e.a)})\\,${T}` : `${coef}${T}`;
  } else {
    terme = e.concluant ? `\\dfrac{${coef}${T}}{x}` : `${coef}${T}`;
  }
  return e.b === 0 ? `${e.k < 0 ? "-" : ""}${terme}` : `${e.b}${sk}${terme}`;
}

/** Facteur de la BONNE borne. */
export function facteurBon(e: ExerciceSW): Facteur {
  if (e.variante === "comparaison" || !e.concluant) return "un";
  if (e.variante === "reel") return e.n === 2 ? "carre" : "abs";
  return e.sens > 0 ? "inverse" : "inverseAbs";
}

/* --- tirage ----------------------------------------------------------------------------------- */

function optionsDe(e: Omit<ExerciceSW, "options" | "bonne" | "cleCollecteur">): { options: Borne[]; bonne: string } {
  const K = Math.abs(e.k);
  const a = e.a;
  const cands: Borne[] = [];
  if (e.variante === "comparaison") {
    const mx = mxL(e.m);
    cands.push(borne("bonne", mx, K, "un", a, null));
    cands.push({ id: "sansMx", gauche: `-${K}`, droite: `${K}` });
    cands.push(K === 1 ? { id: "sansK", gauche: `${mx}-2`, droite: `${mx}+2` } : borne("sansK", mx, 1, "un", a, null));
    cands.push({ id: "foisX", gauche: `${e.m - K === 1 ? "" : e.m - K === -1 ? "-" : e.m - K}x`, droite: `${e.m + K === 1 ? "" : e.m + K === -1 ? "-" : e.m + K}x` });
    const opts = cands.filter((o, i) => cands.findIndex((p) => p.gauche === o.gauche && p.droite === o.droite) === i);
    return { options: melanger(opts), bonne: "bonne" };
  }
  const bon = facteurBon(e as ExerciceSW);
  cands.push(borne("bonne", "", K, bon, a, e.b));
  if (e.variante === "reel") {
    if (bon === "carre") cands.push(borne("sansCarre", "", K, "abs", a, e.b), borne("sansFacteur", "", K, "un", a, e.b));
    else if (bon === "abs") cands.push({ id: "sansAbs", gauche: moinsTerme(e.b, `${K === 1 ? "" : K}(${xMoinsA(a)})`), droite: plusTerme(e.b, `${K === 1 ? "" : K}(${xMoinsA(a)})`) }, borne("sansFacteur", "", K, "un", a, e.b));
    else cands.push(borne("facteurInvente", "", K, "carre", a, e.b), borne("facteurAbs", "", K, "abs", a, e.b));
  } else {
    if (bon === "inverse") cands.push(borne("foisX", "", K, "x", a, e.b), borne("sansFacteur", "", K, "un", a, e.b));
    else if (bon === "inverseAbs") cands.push(borne("sansAbsInv", "", K, "inverse", a, e.b), borne("sansFacteur", "", K, "un", a, e.b));
    else cands.push(borne("facteurInvente", "", K, e.sens > 0 ? "inverse" : "inverseAbs", a, e.b), borne("foisX", "", K, "x", a, e.b));
  }
  // Quatrième : b oublié (si b ≠ 0), sinon k oublié (si |k| ≠ 1), sinon une seule moitié.
  if (e.b !== 0) cands.push(borne("sansB", "", K, bon, a, 0));
  else if (K !== 1) cands.push(borne("sansK", "", 1, bon, a, e.b));
  else cands.push({ id: "moitie", gauche: "0", droite: kfL(K, bon, a) });
  const opts = cands.filter((o, i) => cands.findIndex((p) => p.gauche === o.gauche && p.droite === o.droite) === i);
  return { options: melanger(opts), bonne: "bonne" };
}

function construire(variante: VarianteSW): ExerciceSW {
  const concluant = variante === "comparaison" ? true : Math.random() < 0.5; // verdict tiré AVANT les nombres
  const trig = Math.random() < 0.5 ? "sin" : "cos";
  const k = nonNul(5);
  let base: Omit<ExerciceSW, "options" | "bonne" | "cleCollecteur">;
  if (variante === "reel") {
    const n: 0 | 1 | 2 = concluant ? (Math.random() < 0.5 ? 1 : 2) : 0;
    base = { variante, concluant, trig, a: entre(-4, 4), sens: 0, b: entre(-5, 5), k, c: parmi([1, 1, 2, 3]), n, m: 0 };
  } else if (variante === "infini") {
    base = { variante, concluant, trig, a: 0, sens: Math.random() < 0.5 ? 1 : -1, b: entre(-5, 5), k, c: parmi([1, 1, 2, 3]), n: 0, m: 0 };
  } else {
    let m = nonNul(4);
    if (Math.abs(m) === Math.abs(k)) m = m > 0 ? m + 1 : m - 1;
    base = { variante, concluant, trig, a: 0, sens: Math.random() < 0.5 ? 1 : -1, b: 0, k, c: parmi([1, 1, 2, 3]), n: 0, m };
  }
  const { options, bonne } = optionsDe(base);
  const cle = variante === "comparaison" ? `comparaison/${base.m * base.sens > 0 ? "plus" : "moins"}` : `${variante}/${concluant ? "concluant" : "non"}${variante === "reel" ? `/n${base.n}` : `/${base.sens > 0 ? "plus" : "moins"}`}`;
  return { ...base, options, bonne, cleCollecteur: cle };
}

export const CATALOGUE_VARIANTES: { id: IdVarianteSW; label: string }[] = [
  { id: "reel", label: "En un réel a : facteur qui tend vers 0 fois sinus ou cosinus" },
  { id: "infini", label: "En +∞ ou −∞ : sinus ou cosinus divisé par x" },
  { id: "comparaison", label: "Comparaison : mx + k sin(px) en ±∞" },
];

export function construireAvecVarianteId(id: IdVarianteSW): ExerciceSW {
  return construire(id);
}

export function genererExerciceSW(): ExerciceSW {
  return construireAvecVarianteId(parmi(CATALOGUE_VARIANTES).id);
}

/* --- valeurs (contrôles, corrigé) ------------------------------------------------------------- */

/** Limites des deux bornes (g à gauche, h à droite). */
export function limitesBornes(e: ExerciceSW): [number, number] {
  const K = Math.abs(e.k);
  if (e.variante === "comparaison") {
    const s = e.m * e.sens > 0 ? Infinity : -Infinity;
    return [s, s];
  }
  return e.concluant ? [e.b, e.b] : [e.b - K, e.b + K];
}

export function evaluerF(e: ExerciceSW, x: number): number {
  const T = e.trig === "sin" ? Math.sin : Math.cos;
  if (e.variante === "comparaison") return e.m * x + e.k * T(e.c * x);
  if (e.variante === "reel") {
    const d = x - e.a;
    return e.b + e.k * d ** e.n * T(e.c / d);
  }
  return e.b + (e.k * T(e.c * x)) / (e.concluant ? x : 1);
}
