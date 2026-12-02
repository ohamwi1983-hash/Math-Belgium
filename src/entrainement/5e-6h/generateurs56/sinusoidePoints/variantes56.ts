import { add, rat, type Rat } from "../../../5e-4h/moteur5e/trigExact";
import { choisir, entier } from "../../../5e-4h/moteur5e/trigExact";
import { Phi, pointCle, quart, type ExerciceSinusoidePoints, type PointCle } from "../../../5e-4h/moteur5e/modeleSinusoidePoints";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceSinusoidePoints } from "./index";

/**
 * 56gen35, variantes AJOUTÉES EN FIN de catalogue (voie 1 : elles se coulent dans les écrans de la copie) :
 * - « cosinus » : f(x) = A cos(ωx + φ) + b, construit avec la même méthode. En interne, la courbe est celle
 *   de A sin(ωx + φ + π/2) + b (φ interne = φ + π/2, dans ]−π/4 ; 3π/2]) ; l'élève, lui, travaille avec Φ = −φ/ω du
 *   cosinus (abscisse d'un maximum si A > 0, d'un minimum si A < 0) : la période affichée part de ce point
 *   (points clés j = 1…5 de la forme sinus), les points reportés sont j = −2, −1, 0, 6 ;
 * - « unites » : ω = π/2, π/6 ou π/12 (T = 4, 12 ou 24 : axe gradué en unités, comme une durée en heures).
 * Le tirage libre de l'adaptateur (`genererExerciceSinusoidePoints`) et les indices des variantes d'origine
 * sont inchangés (mêmes `?code=`).
 */

export type ExerciceSinusoidePoints56 = ExerciceSinusoidePoints & {
  /** φ du cosinus (coefficient de π) : présent ⇔ variante « cosinus ». */
  cos56?: Rat;
  unites56?: boolean;
};

export const CATALOGUE_VARIANTES_56 = [
  ...CATALOGUE_VARIANTES,
  { id: "cosinus", label: "Cosinus : A cos(ωx + φ) + b" },
  { id: "unites", label: "Période en unités (T = 4, 12 ou 24)" },
];

export const estCos56 = (e: ExerciceSinusoidePoints): boolean => !!(e as ExerciceSinusoidePoints56).cos56;

const PHIS = [-3, -2, -1, 1, 2, 3, 4].map((k) => rat(k, 4));

export function genererCosinus(): ExerciceSinusoidePoints56 {
  const A = (Math.random() < 0.5 ? 1 : -1) * entier(1, 3);
  const phiCos = choisir(PHIS.filter((p) => !(p.n === -1 && p.d === 2)));
  // φ interne = φ du cosinus + π/2, NON ramené dans ]−π ; π] : ainsi Φ (sinus) + T/4 = −φ/ω du cosinus
  // exactement (pas à une période près), et 0 reste dans la fenêtre [Φ − T/2 ; Φ + 3T/2].
  const phi = add(phiCos, rat(1, 2));
  return { variante: A > 0 ? "positif" : "negatif", A, omega: choisir([rat(1), rat(2), rat(3), rat(1, 2)]), phi, b: entier(-2, 2), enPi: true, cos56: phiCos };
}

export function genererUnites(): ExerciceSinusoidePoints56 {
  const A = (Math.random() < 0.5 ? 1 : -1) * entier(1, 3);
  return { variante: "sansPi", A, omega: choisir([rat(1, 2), rat(1, 6), rat(1, 12)]), phi: choisir(PHIS), b: entier(-2, 2), enPi: false, unites56: true };
}

export function construireAvecVariante56(id: string): ExerciceSinusoidePoints56 {
  if (id === "cosinus") return genererCosinus();
  if (id === "unites") return genererUnites();
  return construireAvecVariante(id);
}

/** Tirage de l'appli : une variante ajoutée une fois sur trois, sinon le tirage d'origine. */
export function genererExercice56gen35Libre(): ExerciceSinusoidePoints56 {
  const x = Math.random();
  return x < 1 / 6 ? genererCosinus() : x < 1 / 3 ? genererUnites() : genererExerciceSinusoidePoints();
}

/** Décalage horizontal affiché à l'élève : Φ de la forme sinus, ou Φ = −φ/ω du cosinus (= Φ + T/4). */
export function PhiAffiche(e: ExerciceSinusoidePoints): Rat {
  return estCos56(e) ? add(Phi(e), quart(e)) : Phi(e);
}

/** Indices (forme sinus) des cinq points de la période demandée et des quatre points à reporter. */
export const indicesPeriode56 = (e: ExerciceSinusoidePoints): number[] => (estCos56(e) ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]);
export const indicesReport56 = (e: ExerciceSinusoidePoints): number[] => (estCos56(e) ? [-2, -1, 0, 6] : [-2, -1, 5, 6]);
export const pointsPeriode56 = (e: ExerciceSinusoidePoints): PointCle[] => indicesPeriode56(e).map((j) => pointCle(e, j));
export const pointsReport56 = (e: ExerciceSinusoidePoints): PointCle[] => indicesReport56(e).map((j) => pointCle(e, j));

/** Écart (en quarts de période) d'un point de report au premier point de la période : « Φ − T/2 »… */
export function decalageQuarts(e: ExerciceSinusoidePoints, j: number): number {
  return j - indicesPeriode56(e)[0]!;
}

