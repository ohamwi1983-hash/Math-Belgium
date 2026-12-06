import type { Intervalle } from "../../../5e-4h/moteur5e/ensemblesReels";
import { entre, parmi, pileOuFace } from "../communLimitesCalcul/outils";
import { fr56, latexF } from "../../commun56/fraction56";
import type { Fr56 } from "../../commun56/fraction56";
import type { VerdictContinuite } from "../communContinuite";

/**
 * `56gen77` — « La partie entière » (5e (6h), « Continuité », point 4 `partie-entiere` ; manuel : synthèse 4, déf. 5.4,
 * exercice 4 f). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 *
 * Quatre écrans : trois images E(x) (un décimal positif, un décimal négatif — le piège du manuel, E(−7,637) = −8 —,
 * un irrationnel : kπ ou ±√n) ; résoudre E(x) = k (variante `E`) ou E(px + q) = k (variante `D`) avec le constructeur
 * d'ensembles ; limites à gauche et à droite de E (variante `E`) ou de D(x) = x − E(x) (variante `D`) en un réel a ;
 * conclusion (continue ou non en a). Verdict (a entier ou non) tiré AVANT les nombres, à parts égales.
 */

export type VariantePartieEntiere = "E" | "D";

export interface ImageE {
  /** Écriture KaTeX du réel (« 5{,}432 », « -\sqrt{17} », « 2\pi »). */
  l: string;
  v: number;
  /** E(v). */
  e: number;
  /** Nature (aides, corrigé). */
  nature: "positif" | "negatif" | "pi" | "racine";
  /** Encadrement du corrigé (« 4<\sqrt{17}<5 »). */
  encadrement: string;
}

export interface ExercicePartieEntiere {
  variante: VariantePartieEntiere;
  images: [ImageE, ImageE, ImageE];
  /** Équation E(px + q) = k (p = 1, q = 0 pour la variante `E`). */
  p: number;
  q: number;
  k: number;
  /** Ensemble des solutions (un intervalle borné semi-ouvert). */
  solution: Intervalle;
  bornes: [Fr56, Fr56];
  /** Réel a = n + d/10 (d = 0 : a entier). */
  aN: number;
  aD: number;
  /** Limites à gauche / droite de la fonction étudiée (E ou D) en a, et sa valeur en a (fractions exactes). */
  gauche: Fr56;
  droite: Fr56;
  image: Fr56;
  verdict: VerdictContinuite;
}

export const CATALOGUE_VARIANTES: { id: VariantePartieEntiere; label: string }[] = [
  { id: "E", label: "E(x) = k et continuité de E en un réel" },
  { id: "D", label: "E(px + q) = k et continuité de D(x) = x − E(x)" },
];

/** Écriture KaTeX d'un décimal à virgule (« -7{,}637 »). */
export function decL(x: number, dec: number): string {
  const s = Math.abs(x).toFixed(dec).replace(/0+$/, "").replace(/\.$/, "").replace(".", "{,}");
  return `${x < 0 ? "-" : ""}${s}`;
}

function decimal(signe: 1 | -1): ImageE {
  const n = signe > 0 ? entre(0, 12) : entre(0, 9);
  const dec = parmi([1, 2, 3]);
  const frac = entre(1, 10 ** dec - 1);
  if (frac % 10 === 0 && dec > 1) return decimal(signe);
  const v = signe * (n + frac / 10 ** dec);
  const e = Math.floor(v + 1e-12);
  const l = decL(v, dec);
  return { l, v, e, nature: signe > 0 ? "positif" : "negatif", encadrement: `${e}\\leqslant ${l}<${e + 1}` };
}

function irrationnel(): ImageE {
  if (pileOuFace()) {
    const k = parmi([1, 2, 3, -1, -2]);
    const v = k * Math.PI;
    const e = Math.floor(v);
    const l = `${k === 1 ? "" : k === -1 ? "-" : k}\\pi`;
    return { l, v, e, nature: "pi", encadrement: `${e}<${l}<${e + 1}` };
  }
  let n: number;
  do n = entre(2, 50);
  while (Number.isInteger(Math.sqrt(n)));
  const s = pileOuFace() ? 1 : -1;
  const v = s * Math.sqrt(n);
  const e = Math.floor(v);
  const l = `${s < 0 ? "-" : ""}\\sqrt{${n}}`;
  const r = Math.floor(Math.sqrt(n));
  const enc = s > 0 ? `${r}=\\sqrt{${r * r}}<\\sqrt{${n}}<\\sqrt{${(r + 1) ** 2}}=${r + 1}` : `-${r + 1}<-\\sqrt{${n}}<-${r}`;
  return { l, v, e, nature: "racine", encadrement: enc };
}

function construire(variante: VariantePartieEntiere): ExercicePartieEntiere {
  const entier = pileOuFace();
  const images: [ImageE, ImageE, ImageE] = [decimal(1), decimal(-1), irrationnel()];
  const k = entre(-5, 8);
  const p = variante === "E" ? 1 : parmi([2, 3, -1, 2]);
  const q = variante === "E" ? 0 : parmi([-3, -2, -1, 1, 2, 3]);
  // k ⩽ px + q < k + 1.
  const b1 = fr56(k - q, p);
  const b2 = fr56(k + 1 - q, p);
  const solution: Intervalle = p > 0 ? { g: b1.n / b1.d, gF: true, d: b2.n / b2.d, dF: false } : { g: b2.n / b2.d, gF: false, d: b1.n / b1.d, dF: true };
  const bornes: [Fr56, Fr56] = p > 0 ? [b1, b2] : [b2, b1];
  const aN = entre(-3, 5);
  const aD = entier ? 0 : parmi([1, 2, 3, 5, 7, 9]);
  const a = fr56(aN * 10 + aD, 10);
  let gauche: Fr56;
  let droite: Fr56;
  let image: Fr56;
  if (variante === "E") {
    image = fr56(aN);
    gauche = entier ? fr56(aN - 1) : fr56(aN);
    droite = fr56(aN);
  } else {
    image = fr56(a.n - aN * a.d, a.d);
    gauche = entier ? fr56(1) : image;
    droite = image;
  }
  return { variante, images, p, q, k, solution, bornes, aN, aD, gauche, droite, image, verdict: entier ? "limite" : "continue" };
}

export function construireAvecVarianteId(id: string): ExercicePartieEntiere {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "E") as VariantePartieEntiere);
}

export function genererExercicePartieEntiere(): ExercicePartieEntiere {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

/** Le réel a en KaTeX (« 2 », « -1{,}3 »). */
export const aL = (e: ExercicePartieEntiere) => (e.aD === 0 ? `${e.aN}` : decL(e.aN + e.aD / 10, 1));
export const aVal = (e: ExercicePartieEntiere) => e.aN + e.aD / 10;
export const fracL = latexF;
