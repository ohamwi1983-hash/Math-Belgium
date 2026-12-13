import type { ChampEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { evaluerExpressionGenerale } from "../../../5e-4h/moteur/expressionGenerale";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import { lireNombre56, nbL, nbT, nettoyer56, pgcd } from "../../commun56/lecture56";

/**
 * Module commun des générateurs 56gen143–56gen151 (5e (6h), « Géométrie vectorielle du plan et de l'espace », chantier
 * GÉNÉRATEURS B du 13/12/2026 : produit scalaire, Al Kashi, travail d'une force). Vecteurs du plan ou de l'espace,
 * valeurs EXACTES de la forme (p ⁄ q)·√m (cosinus des angles remarquables, normes), lecture des saisies (unités °, J, N
 * retirées, jamais de blocage de frappe), arrondis demandés, écritures KaTeX à la française.
 */

/* ------------------------------------------------------------------------------------------------
 * Vecteurs
 * ---------------------------------------------------------------------------------------------- */

/** Vecteur du plan (z = 0, `dim` 2) ou de l'espace (`dim` 3). */
export interface Vec {
  x: number;
  y: number;
  z: number;
}
export const vec = (x: number, y: number, z = 0): Vec => ({ x, y, z });
export const plus = (a: Vec, b: Vec): Vec => vec(a.x + b.x, a.y + b.y, a.z + b.z);
export const moins = (a: Vec, b: Vec): Vec => vec(a.x - b.x, a.y - b.y, a.z - b.z);
export const fois = (a: Vec, k: number): Vec => vec(a.x * k, a.y * k, a.z * k);
export const scal = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
export const norme2 = (a: Vec) => scal(a, a);
export const norme = (a: Vec) => Math.sqrt(norme2(a));
export const composantes = (a: Vec, dim: 2 | 3) => (dim === 2 ? [a.x, a.y] : [a.x, a.y, a.z]);

/** Composante entre parenthèses quand elle est négative (dans un produit : « 2\cdot(-3) »). */
export const parN = (x: number) => (x < 0 ? `(${nbL(x)})` : nbL(x));

/** Vecteur en colonne : « \begin{pmatrix}2\\-1\\3\end{pmatrix} ». */
export function colL(a: Vec, dim: 2 | 3): string {
  return `\\begin{pmatrix}${composantes(a, dim).map((c) => nbL(c)).join("\\\\")}\\end{pmatrix}`;
}
/** « \vec{u}\begin{pmatrix}…\end{pmatrix} » (notation du manuel). */
export const vecColL = (nom: string, a: Vec, dim: 2 | 3) => `${flecheL(nom)}${colL(a, dim)}`;
/** « \vec{u} » ou « \overrightarrow{AB} ». */
export const flecheL = (nom: string) => (nom.length === 1 ? `\\vec{${nom}}` : `\\overrightarrow{${nom}}`);
/** Point « A(1\,;\,-2\,;\,3) ». */
export function pointL(nom: string, p: Vec, dim: 2 | 3): string {
  return `${nom}(${composantes(p, dim).map((c) => nbL(c)).join("\\,;\\,")})`;
}
/** Somme des produits des composantes : « 2\cdot 3+(-1)\cdot 4+5\cdot(-2) ». */
export function sommeProduitsL(a: Vec, b: Vec, dim: 2 | 3): string {
  const ca = composantes(a, dim);
  const cb = composantes(b, dim);
  return ca.map((x, i) => `${parN(x)}\\cdot ${parN(cb[i])}`).join("+");
}
/** Somme des carrés : « 2^{2}+(-1)^{2}+5^{2} ». */
export function sommeCarresL(a: Vec, dim: 2 | 3): string {
  return composantes(a, dim)
    .map((x) => `${parN(x)}^{2}`)
    .join("+");
}

/* ------------------------------------------------------------------------------------------------
 * Valeurs exactes (p ⁄ q)·√m
 * ---------------------------------------------------------------------------------------------- */

/** Nombre exact (p ⁄ q)·√m, m sans facteur carré (m = 1 : rationnel), q > 0. */
export interface Rad {
  p: number;
  q: number;
  m: number;
}

export function rad(p: number, q = 1, m = 1): Rad {
  // √m = k√m' (m' sans facteur carré)
  let k = 1;
  let r = m;
  for (let d = 2; d * d <= r; d++)
    while (r % (d * d) === 0) {
      r /= d * d;
      k *= d;
    }
  let pp = p * k;
  let qq = q;
  if (qq < 0) [pp, qq] = [-pp, -qq];
  const g = pgcd(pp, qq);
  pp /= g;
  qq /= g;
  return pp === 0 ? { p: 0, q: 1, m: 1 } : { p: pp, q: qq, m: r };
}
export const radValeur = (r: Rad) => (r.p / r.q) * Math.sqrt(r.m);
export const radProduit = (a: Rad, b: Rad): Rad => rad(a.p * b.p, a.q * b.q, a.m * b.m);
/** √n exact. */
export const racine = (n: number): Rad => rad(1, 1, n);

/** Écriture KaTeX : « \dfrac{3\sqrt{2}}{2} », « -\dfrac{9}{2} », « 4\sqrt{3} », « 0 ». */
export function radL(r: Rad): string {
  if (r.p === 0) return "0";
  const s = r.p < 0 ? "-" : "";
  const a = Math.abs(r.p);
  const rac = r.m === 1 ? "" : `\\sqrt{${r.m}}`;
  const haut = r.m === 1 ? `${a}` : `${a === 1 ? "" : a}${rac}`;
  return r.q === 1 ? `${s}${haut}` : `${s}\\dfrac{${haut}}{${r.q}}`;
}
/** Écriture tapable : « 3√2/2 », « −9/2 » (pour les messages et les tests). */
export function radTape(r: Rad): string {
  if (r.p === 0) return "0";
  const s = r.p < 0 ? "-" : "";
  const a = Math.abs(r.p);
  const haut = r.m === 1 ? `${a}` : `${a === 1 ? "" : a}√${r.m}`;
  return r.q === 1 ? `${s}${haut}` : `${s}${haut}/${r.q}`;
}

/** Angles remarquables (degrés) et leur cosinus exact. */
export const COS_REMARQUABLE: Record<number, Rad> = {
  0: rad(1),
  30: rad(1, 2, 3),
  45: rad(1, 2, 2),
  60: rad(1, 2),
  90: rad(0),
  120: rad(-1, 2),
  135: rad(-1, 2, 2),
  150: rad(-1, 2, 3),
  180: rad(-1),
};
export const cosDeg = (d: number) => Math.cos((d * Math.PI) / 180);
export const degDeCos = (c: number) => (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;

/* ------------------------------------------------------------------------------------------------
 * Lecture des saisies
 * ---------------------------------------------------------------------------------------------- */

/** Unités retirées en fin de saisie (en plus de celles de `nettoyer56`) : degrés, joules, newtons. */
const UNITES_VECT = /\s*(°|degrés?|deg|joules?|J|kJ|newtons?|N|N\/kg)\s*$/i;

/** Nombre lu (exact ou décimal, √, fraction) ; `null` = illisible. « 37,9° », « −500 J », « 1 800 N » acceptés. */
export function lireNombreV(texte: string): number | null {
  let t = (texte ?? "").trim();
  const i = Math.max(t.lastIndexOf("="), t.lastIndexOf("≈"));
  if (i >= 0) t = t.slice(i + 1);
  t = t.replace(UNITES_VECT, "").replace(UNITES_VECT, "");
  if (t.trim() === "") return null;
  return lireNombre56(t);
}

export const proche = (x: number, y: number, tol = 1e-9) => Math.abs(x - y) <= tol * Math.max(1, Math.abs(y));

/** Valeur EXACTE attendue (à 10⁻⁹ près relatif). */
export function statutExact(texte: string, cible: number): StatutVerification {
  const v = lireNombreV(texte);
  if (v === null) return "parse_error";
  return proche(v, cible) ? "correct" : "not_equivalent";
}

/** Valeur ARRONDIE demandée à `dec` décimales : juste si l'écart à la valeur vraie ne dépasse pas une demi-unité du
 * dernier rang demandé (l'arrondi exact et toute valeur plus précise sont acceptés). */
export function statutArrondi(texte: string, vraie: number, dec: number): StatutVerification {
  const v = lireNombreV(texte);
  if (v === null) return "parse_error";
  return Math.abs(v - vraie) <= 0.5 * 10 ** -dec + 1e-9 ? "correct" : "not_equivalent";
}

/** Saisie DÉCIMALE (chiffres seulement) proche d'une valeur exacte qui ne l'est pas : à refuser sans tentative quand la
 * valeur exacte est demandée. */
export function estApprochee(texte: string, cible: number): boolean {
  let t = nettoyer56(texte ?? "");
  t = t.replace(UNITES_VECT, "");
  if (!/^[-+]?\d+[.,]\d+$/.test(t)) return false;
  const v = Number(t.replace(",", "."));
  return !proche(v, cible) && Math.abs(v - cible) <= 0.01 * Math.max(1, Math.abs(cible));
}

/** Arrondi à `dec` décimales, écrit en KaTeX (virgule). */
export const arrL = (x: number, dec: number) => nbL(Number(x.toFixed(dec)), dec);
export const arrT = (x: number, dec: number) => nbT(Number(x.toFixed(dec)), dec);

/** Expression en une lettre (k, m, a…) évaluée en trois valeurs ; `null` = illisible (autre lettre, syntaxe). */
export function lireExpression(texte: string, lettre: string, points = [1.3, 2.7, -0.6]): number[] | null {
  // Pas de `nettoyer56` ici : il retirerait un « m » final pris pour l'unité (expression en m).
  let t = (texte ?? "").trim();
  const i = Math.max(t.lastIndexOf("="), t.lastIndexOf("≈"));
  if (i >= 0) t = t.slice(i + 1);
  t = t.replace(/[−–—]/g, "-").replace(/(\d)[\s  ]+(?=\d)/g, "$1").trim();
  if (t === "") return null;
  const sansFonctions = t.replace(/sqrt|racine|rac|√/gi, "");
  const autres = new RegExp(`[a-zA-Z]`, "g");
  const lettres = (sansFonctions.match(autres) ?? []).filter((c) => c.toLowerCase() !== lettre);
  if (lettres.length) return null;
  try {
    const v = points.map((x) => evaluerExpressionGenerale(t.replace(/,/g, ".").replace(new RegExp(lettre.toUpperCase(), "g"), lettre), 0, { [lettre]: x }));
    return v.every((x) => Number.isFinite(x)) ? v : null;
  } catch {
    return null;
  }
}

/** Polynôme (coefficients du degré 0 au degré n) en une lettre, écrit en KaTeX : « 6k^{2}-5k+3 ». */
export function polyL(c: number[], lettre: string): string {
  let s = "";
  for (let d = c.length - 1; d >= 0; d--) {
    const a = c[d];
    if (a === 0) continue;
    const abs = Math.abs(a);
    const signe = a < 0 ? "-" : s === "" ? "" : "+";
    const coef = d === 0 ? nbL(abs) : abs === 1 ? "" : nbL(abs);
    const lit = d === 0 ? "" : d === 1 ? lettre : `${lettre}^{${d}}`;
    s += `${signe}${coef}${lit}`;
  }
  return s === "" ? "0" : s;
}
export const polyValeur = (c: number[], x: number) => c.reduce((acc, a, d) => acc + a * x ** d, 0);

export { nbL, nbT, pgcd };

/* ------------------------------------------------------------------------------------------------
 * Tirage
 * ---------------------------------------------------------------------------------------------- */

export function entier(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}
export function entierNonNul(min: number, max: number): number {
  for (;;) {
    const x = entier(min, max);
    if (x !== 0) return x;
  }
}
export function parmi<T>(t: readonly T[]): T {
  return t[Math.floor(Math.random() * t.length)];
}
export function melanger<T>(t: readonly T[]): T[] {
  const c = [...t];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}
export function selonPoids<T>(valeurs: readonly T[], poids: readonly number[]): T {
  const total = poids.reduce((a, b) => a + b, 0);
  let u = Math.random() * total;
  for (let i = 0; i < valeurs.length; i++) {
    u -= poids[i];
    if (u <= 0) return valeurs[i];
  }
  return valeurs[valeurs.length - 1];
}

/** Fin de tous les messages d'illisible (gabarit du professeur). */
export const FIN = " Cette saisie ne compte pas comme une tentative.";

/* ------------------------------------------------------------------------------------------------
 * Composantes et coordonnées : un champ par composante (« x_{\overrightarrow{AB}} = », comme la 4e,
 * `4e/components/DeuxChampsVecteurs.tsx` ; saisie-reponses.md A-7)
 * ---------------------------------------------------------------------------------------------- */


/** Trois (ou deux) champs : `indice` = « \overrightarrow{AB} » (composantes) ou « E » (coordonnées d'un point). */
export function champsComposantes(indice: string, dim: 2 | 3, placeholder: string, libelle = "Composante"): ChampEcran[] {
  return (["x", "y", "z"] as const).slice(0, dim).map((c) => ({ label: `${libelle} ${c}`, labelLatex: `${c}_{${indice}}=`, placeholder }));
}

/** Statut de chaque composante (valeur exacte). */
export function statutsComposantes(valeurs: string[], attendu: Vec, dim: 2 | 3): StatutVerification[] {
  return composantes(attendu, dim).map((c, i) => statutExact(valeurs[i] ?? "", c));
}
