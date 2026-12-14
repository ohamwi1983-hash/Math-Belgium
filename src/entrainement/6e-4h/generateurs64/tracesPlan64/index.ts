// Copie 6e (4h) de `5e-6h/generateurs56/tracesPlan/index.ts` (64gen48 ← 56gen158, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen48` — « Traces d'un plan » (6e (4h), « Géométrie analytique de l'espace », représenter un plan par ses traces ;
 * manuel 4h : synthèse 4 (coefficients tous non nuls : le plan coupe les trois axes, il est représenté par ses traces ; un
 * ou deux coefficients nuls : parallèle à un axe ou à un plan du repère ; exemples 4x + 6y + 3z − 12 = 0 et 4x + 3z − 12 = 0),
 * exploration 4, exercices 6 (trace d'un plan ; vérifier que x + y/3 − z/2 = 1 est l'équation du plan qui coupe les axes en
 * A, B, C) et 13 (associer chaque équation au plan dessiné)). Copie de 56gen158 (5e (6h)). Plans du repère nommés comme le
 * manuel : xOy, yOz, xOz.
 *
 * Familles :
 * - `axes` GARDÉE (ex. 6 a) et `depuisTraces` GARDÉE (ex. 6 b) — tirages identiques à 56gen158 ;
 * - `associer` AJOUTÉE par petit ajustement (ex. 13 : « associer chaque équation au plan correspondant ») : la figure des
 *   traces de `depuisTraces` (graduations écrites) et un choix entre quatre équations, comme l'écran « figure » de 56gen157 ;
 *   leurres = les mêmes nombres sur d'autres axes, le plan symétrique (signes), les fractions à l'envers (px + qy + rz = 1).
 *   Points d'intersection positifs (1 à 4), un ou deux coefficients nuls une fois sur trois (fig. 43 et 45 du manuel).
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
 *    Le nombre d'écrans ne trahit pas le parallélisme (toujours trois écrans d'axes). Coefficients nuls : un sur quatre.
 *   `associer` 1 (l'équation du plan dessiné, choix parmi quatre).
 * - Aides : 1) la règle (deux coordonnées nulles sur un axe) ; 2) l'équation réduite pour l'instance — jamais la valeur.
 * - Vérification : nombres exacts ou « N'existe pas » ; trace : deux plans qui contiennent la droite ; équation du plan à
 *   un facteur près. Figure des traces dans le corrigé (et dans l'énoncé de `depuisTraces`).
 */
import type { PlanE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, cross, dot, entNonNul, maxAbs, melanger, mul, parmi, pgcdN, primitif, selonPoids, v3 } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleTP64 = "axes" | "depuisTraces" | "associer";
export const CATALOGUE_VARIANTES: { id: FamilleTP64; label: string }[] = [
  { id: "axes", label: "Points d'intersection avec les axes et trace du plan" },
  { id: "depuisTraces", label: "Équation d'un plan qui coupe les axes en trois points donnés" },
  { id: "associer", label: "Associer un plan dessiné et son équation" },
];

export interface ExerciceTP64 {
  famille: FamilleTP64;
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
  /** `associer` : équations proposées (la bonne est `plan`) et son indice. */
  options: PlanE[];
  bonne: number;
}

/** Plan réduit (coefficients entiers premiers entre eux) qui coupe les axes en `inter` (null : parallèle à l'axe). */
export function planDesIntersections(inter: (number | null)[]): PlanE {
  const presents = inter.filter((x): x is number => x !== null).map(Math.abs);
  const M = presents.reduce(ppcm, 1);
  const n0 = inter.map((p) => (p === null ? 0 : M / p));
  const g = [n0[0], n0[1], n0[2], M].reduce((a, b) => pgcdN(a, Math.abs(b)), 0);
  return { n: v3(n0[0] / g + 0, n0[1] / g + 0, n0[2] / g + 0), d: M / g };
}
export const memePlan = (a: PlanE, b: PlanE) => {
  const va = [a.n.x, a.n.y, a.n.z, a.d];
  const vb = [b.n.x, b.n.y, b.n.z, b.d];
  const i = vb.findIndex((x) => x !== 0);
  if (i < 0 || va[i] === 0) return false;
  const k = va[i] / vb[i];
  return va.every((x, j) => Math.abs(x - k * vb[j]) < 1e-9);
};

/** `associer` : la figure (intersections positives, au plus 4) et quatre équations différentes. */
function construireAssocier(zeros: number): ExerciceTP64 {
  for (;;) {
    const inter: (number | null)[] = [entNonNul(1, 4), entNonNul(1, 4), entNonNul(1, 4)];
    const ordre = [0, 1, 2];
    for (let j = 2; j > 0; j--) {
      const r = Math.floor(Math.random() * (j + 1));
      [ordre[j], ordre[r]] = [ordre[r], ordre[j]];
    }
    for (const i of ordre.slice(0, zeros)) inter[i] = null;
    const plan = planDesIntersections(inter);
    if (maxAbs(plan.n) > 12) continue;
    const perms = [
      [1, 0, 2],
      [2, 1, 0],
      [0, 2, 1],
      [1, 2, 0],
      [2, 0, 1],
    ].map((pm) => planDesIntersections(pm.map((k) => inter[k])));
    const oppose = { n: plan.n, d: -plan.d };
    const envers = { n: v3(inter[0] ?? 0, inter[1] ?? 0, inter[2] ?? 0), d: 1 };
    const candidats = melanger([...melanger(perms).slice(0, 2), oppose, envers, ...perms]);
    const options: PlanE[] = [plan];
    for (const c of candidats) if (options.length < 4 && !options.some((o) => memePlan(o, c))) options.push(c);
    if (options.length < 4) continue;
    const melange = melanger(options);
    const vide = v3(0, 0, 0);
    return { famille: "associer", plan, inter, k: 2, A: vide, u: vide, D: vide, dansPlan: false, options: melange, bonne: melange.findIndex((o) => memePlan(o, plan)) };
  }
}

const ppcm = (a: number, b: number) => (a * b) / pgcdN(a, b);

function construire(famille: FamilleTP64): ExerciceTP64 {
  // Verdict et nombre de coefficients nuls tirés AVANT la boucle de rejet (fréquences gardées).
  const verdictDans = Math.random() < 0.5;
  const zerosTires = famille === "depuisTraces" ? 0 : selonPoids([0, 1, 2], [70, 20, 10]);
  if (famille === "associer") return construireAssocier(selonPoids([0, 1, 2], [65, 25, 10]));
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
      return { famille, plan, inter, k: 2, A: P[0], u: v3(0, 0, 0), D, dansPlan, options: [], bonne: 0 };
    }
    // Trace sur un plan du repère x_k = 0 où elle existe (n non parallèle à e_k).
    const ks = [0, 1, 2].filter((k) => [0, 1, 2].some((i) => i !== k && n0[i] !== 0));
    const k = parmi(ks);
    const e = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)][k];
    const u = primitif(cross(plan.n, e));
    const i = [0, 1, 2].find((x) => x !== k && inter[x] !== null)!;
    const c = [0, 0, 0];
    c[i] = inter[i]!;
    return { famille, plan, inter, k, A: v3(c[0], c[1], c[2]), u, D: v3(0, 0, 0), dansPlan: false, options: [], bonne: 0 };
  }
}

export function construireAvecVarianteId(id: string): ExerciceTP64 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "axes") as FamilleTP64);
}
export function genererExerciceTP64(): ExerciceTP64 {
  return construire(selonPoids<FamilleTP64>(["axes", "depuisTraces", "associer"], [50, 25, 25]));
}
