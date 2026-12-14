/**
 * `56gen158` — « Traces d'un plan » (5e (6h), « Géométrie analytique de l'espace », représentation d'un plan par ses
 * traces ; manuel : synthèse 15 (fig. 21–22), exploration 6, exercices 3 et 4 c). NOUVEAU (l'espace seulement).
 * Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) le point où π coupe l'axe Ox a y = z = 0 : on remplace et on résout ax = d ; de même sur Oy et Oz ;
 *   un coefficient nul → le plan est parallèle à cet axe (aucun point d'intersection) ; (2) la trace de π sur un plan du
 *   repère (z = 0, par exemple) est la droite { z = 0 ; ax + by = d } ; (3) en sens inverse, le plan qui coupe les axes
 *   en (p ; 0 ; 0), (0 ; q ; 0), (0 ; 0 ; r) a pour équation x/p + y/q + z/r = 1 (ex. 3 b–c).
 * - Pièges : (1) diviser d par le mauvais coefficient, oublier le signe ; conclure à un point quand le coefficient est nul ;
 *   (2) une seule équation pour la trace (« ax + by = d » est un plan de l'espace) ; (3) oublier le « = 1 » ou inverser les
 *   fractions (p/x).
 * - Écrans : `axes` 4 (abscisse du point sur Ox — « N'existe pas ⁄ Existe », comme 5gen4 —, ordonnée sur Oy, cote sur Oz,
 *   équations de la trace sur un plan du repère) ; `depuisTraces` 2 (équation du plan, un point D appartient-il au plan ?).
 *   Le nombre d'écrans ne trahit pas le parallélisme (toujours trois écrans d'axes). Coefficients nuls : un sur quatre.
 * - Aides : 1) la règle (deux coordonnées nulles sur un axe) ; 2) l'équation réduite pour l'instance — jamais la valeur.
 * - Vérification : nombres exacts ou « N'existe pas » ; trace : deux plans qui contiennent la droite ; équation du plan à
 *   un facteur près. Figure des traces dans le corrigé (et dans l'énoncé de `depuisTraces`).
 */
import type { PlanE, V3 } from "../communAnalytique";
import { add, cross, dot, entNonNul, maxAbs, mul, parmi, pgcdN, primitif, selonPoids, v3 } from "../communAnalytique";

export type FamilleTP = "axes" | "depuisTraces";
export const CATALOGUE_VARIANTES: { id: FamilleTP; label: string }[] = [
  { id: "axes", label: "Points d'intersection avec les axes et trace du plan" },
  { id: "depuisTraces", label: "Équation d'un plan qui coupe les axes en trois points donnés" },
];

export interface ExerciceTP {
  famille: FamilleTP;
  plan: PlanE;
  /** Point d'intersection sur chaque axe (`null` : plan parallèle à l'axe). */
  inter: (number | null)[];
  /** Trace demandée : plan du repère x_k = 0 ; point et direction de la trace. */
  k: number;
  A: V3;
  u: V3;
  /** `depuisTraces` : point testé et verdict. */
  D: V3;
  dansPlan: boolean;
}

const ppcm = (a: number, b: number) => (a * b) / pgcdN(a, b);

function construire(famille: FamilleTP): ExerciceTP {
  // Verdict et nombre de coefficients nuls tirés AVANT la boucle de rejet (fréquences gardées).
  const verdictDans = Math.random() < 0.5;
  const zerosTires = famille === "depuisTraces" ? 0 : selonPoids([0, 1, 2], [70, 20, 10]);
  for (;;) {
    const zeros = zerosTires;
    // Sur Ox (qui vient vers nous), |p| ≤ 4 : un long demi-axe négatif traverserait le dessin des deux autres axes.
    const inter: (number | null)[] = [entNonNul(-4, 4), entNonNul(-6, 6), entNonNul(-6, 6)];
    // Mélange de Fisher-Yates (nombre de tirages fixe) : un tri à comparateur aléatoire consomme un nombre de tirages
    // propre au moteur JavaScript, et le même ?code= donnerait un autre exercice dans un autre navigateur.
    const ordre = [0, 1, 2];
    for (let j = 2; j > 0; j--) {
      const r = Math.floor(Math.random() * (j + 1));
      [ordre[j], ordre[r]] = [ordre[r], ordre[j]];
    }
    const idxZero = ordre.slice(0, zeros);
    for (const i of idxZero) inter[i] = null;
    const presents = inter.filter((x): x is number => x !== null).map(Math.abs);
    const M = presents.reduce(ppcm, 1);
    const n0 = inter.map((p) => (p === null ? 0 : M / p));
    const n = v3(n0[0], n0[1], n0[2]);
    if (maxAbs(n) > 12) continue;
    // Réduit (pgcd) : même plan.
    const g = [n.x, n.y, n.z, M].reduce((a, b) => pgcdN(a, Math.abs(b)), 0);
    const plan = { n: v3(n.x / g, n.y / g, n.z / g), d: M / g };
    if (famille === "depuisTraces") {
      if (presents.some((p) => p === 1) && Math.random() < 0.7) continue;
      const dansPlan = verdictDans;
      // D = combinaison des trois points d'intersection (somme des poids 1), entière.
      const P = [v3(inter[0]!, 0, 0), v3(0, inter[1]!, 0), v3(0, 0, inter[2]!)];
      const poids = parmi([
        [1, 1, -1],
        [2, -1, 0],
        [-1, 1, 1],
        [1, -1, 1],
        [0, 2, -1],
      ]);
      let D = add(add(mul(P[0], poids[0]), mul(P[1], poids[1])), mul(P[2], poids[2]));
      if (!dansPlan) D = add(D, [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][parmi([0, 1, 2])]);
      if ((Math.abs(dot(plan.n, D) - plan.d) < 1e-9) !== dansPlan || maxAbs(D) > 14) continue;
      return { famille, plan, inter, k: 2, A: P[0], u: v3(0, 0, 0), D, dansPlan };
    }
    // Trace sur un plan du repère x_k = 0 où elle existe (n non parallèle à e_k).
    const ks = [0, 1, 2].filter((k) => [0, 1, 2].some((i) => i !== k && n0[i] !== 0));
    const k = parmi(ks);
    const e = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][k];
    const u = primitif(cross(plan.n, e));
    const i = [0, 1, 2].find((x) => x !== k && inter[x] !== null)!;
    const c = [0, 0, 0];
    c[i] = inter[i]!;
    return { famille, plan, inter, k, A: v3(c[0], c[1], c[2]), u, D: v3(0, 0, 0), dansPlan: false };
  }
}

export function construireAvecVarianteId(id: string): ExerciceTP {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "axes") as FamilleTP);
}
export function genererExerciceTP(): ExerciceTP {
  return construire(selonPoids<FamilleTP>(["axes", "depuisTraces"], [65, 35]));
}
