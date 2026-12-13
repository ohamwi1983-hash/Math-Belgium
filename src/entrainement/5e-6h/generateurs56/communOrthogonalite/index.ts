import type { Solide3D } from "../../../4e/core/geometrieEspace.types";

/**
 * Module commun des générateurs 56gen126–56gen129 (5e (6h), « Orthogonalité dans l'espace », chantier GÉNÉRATEURS du
 * 13/12/2026) : un cube ou un parallélépipède rectangle ABCDEFGH (base ABCD, arêtes parallèles AE, BF, CG, DH, comme
 * les exercices du manuel), des points nommés en plus (centres, milieux), et la géométrie EXACTE des droites et des
 * plans désignés par des points nommés (coordonnées internes entières, jamais montrées à l'élève).
 *
 * Convention : x vers la droite (AB), y en profondeur (AD), z vers le haut (AE). Les dimensions sont des entiers
 * (multiples de 6 pour le cube de 56gen129 : milieux, centres et tiers restent entiers).
 */

export interface V3 {
  x: number;
  y: number;
  z: number;
}

export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const sub = (a: V3, b: V3): V3 => v3(a.x - b.x, a.y - b.y, a.z - b.z);
export const add = (a: V3, b: V3): V3 => v3(a.x + b.x, a.y + b.y, a.z + b.z);
export const mul = (a: V3, k: number): V3 => v3(a.x * k, a.y * k, a.z * k);
export const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: V3, b: V3): V3 => v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const norme2 = (a: V3) => dot(a, a);
export const estNul = (a: V3) => norme2(a) < 1e-9;
export const memePoint = (a: V3, b: V3) => estNul(sub(a, b));
export const comp = (a: V3, i: number) => (i === 0 ? a.x : i === 1 ? a.y : a.z);

export const SOMMETS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
export type Sommet = (typeof SOMMETS)[number];

/** Une droite désignée par deux points nommés ; un plan par trois (ou plus) points nommés. */
export type Droite = [string, string];
export type Plan = string[];

export interface Scene {
  /** Cube (toutes les arêtes égales) ou parallélépipède rectangle. */
  cube: boolean;
  /** Dimensions internes AB, AD, AE. */
  dims: [number, number, number];
  /** Sommets et points en plus (centres, milieux…), par nom. */
  points: Record<string, V3>;
  /** Noms des points en plus (dessinés et touchables, comme les sommets). */
  extras: string[];
}

export function creerScene(dims: [number, number, number], extras: Record<string, V3> = {}): Scene {
  const [L, W, H] = dims;
  const points: Record<string, V3> = {
    A: v3(0, 0, 0),
    B: v3(L, 0, 0),
    C: v3(L, W, 0),
    D: v3(0, W, 0),
    E: v3(0, 0, H),
    F: v3(L, 0, H),
    G: v3(L, W, H),
    H: v3(0, W, H),
    ...extras,
  };
  return { cube: L === W && W === H, dims, points, extras: Object.keys(extras) };
}

/** Le solide au format des croquis de la 4e (`4e/ui/solide3DSketch.ts`) : sommets seulement. */
export function solideDe(s: Scene): Solide3D {
  const sommets: Record<string, V3> = {};
  for (const n of SOMMETS) sommets[n] = s.points[n];
  return {
    id: s.cube ? "cube" : "parallelepipede",
    label: s.cube ? "Cube ABCDEFGH" : "Parallélépipède rectangle ABCDEFGH",
    sommets,
    faces: [
      ["A", "B", "C", "D"],
      ["E", "F", "G", "H"],
      ["A", "B", "F", "E"],
      ["D", "C", "G", "H"],
      ["A", "D", "H", "E"],
      ["B", "C", "G", "F"],
    ],
  };
}

export const P = (s: Scene, n: string): V3 => {
  const p = s.points[n];
  if (!p) throw new Error(`Point inconnu : ${n}`);
  return p;
};
export const dir = (s: Scene, d: Droite): V3 => sub(P(s, d[1]), P(s, d[0]));

export function normale(s: Scene, pl: Plan): V3 {
  const a = P(s, pl[0]);
  for (let i = 1; i < pl.length; i++)
    for (let j = i + 1; j < pl.length; j++) {
      const n = cross(sub(P(s, pl[i]), a), sub(P(s, pl[j]), a));
      if (!estNul(n)) return n;
    }
  return v3(0, 0, 0);
}

export const alignes = (a: V3, b: V3, c: V3) => estNul(cross(sub(b, a), sub(c, a)));
export const pointDansPlan = (s: Scene, q: V3, pl: Plan) => Math.abs(dot(normale(s, pl), sub(q, P(s, pl[0])))) < 1e-9;
export const droiteDansPlan = (s: Scene, d: Droite, pl: Plan) => pointDansPlan(s, P(s, d[0]), pl) && pointDansPlan(s, P(s, d[1]), pl);
export const pointSurDroite = (s: Scene, q: V3, d: Droite) => alignes(P(s, d[0]), P(s, d[1]), q);

export const paralleles = (s: Scene, d1: Droite, d2: Droite) => estNul(cross(dir(s, d1), dir(s, d2)));
export const memeDroite = (s: Scene, d1: Droite, d2: Droite) => paralleles(s, d1, d2) && pointSurDroite(s, P(s, d2[0]), d1);
export const coplanaires = (s: Scene, d1: Droite, d2: Droite) => Math.abs(dot(cross(dir(s, d1), dir(s, d2)), sub(P(s, d2[0]), P(s, d1[0])))) < 1e-9;
export const orthogonales = (s: Scene, d1: Droite, d2: Droite) => Math.abs(dot(dir(s, d1), dir(s, d2))) < 1e-9;
export const perpPlan = (s: Scene, d: Droite, pl: Plan) => estNul(cross(dir(s, d), normale(s, pl)));
export const plansPerp = (s: Scene, a: Plan, b: Plan) => Math.abs(dot(normale(s, a), normale(s, b))) < 1e-9;
export const plansParalleles = (s: Scene, a: Plan, b: Plan) => estNul(cross(normale(s, a), normale(s, b)));
export const memePlan = (s: Scene, a: Plan, b: Plan) => b.every((n) => pointDansPlan(s, P(s, n), a));

export type Position = "secantes" | "paralleles" | "gauches" | "confondues";
export function position(s: Scene, d1: Droite, d2: Droite): Position {
  if (memeDroite(s, d1, d2)) return "confondues";
  if (paralleles(s, d1, d2)) return "paralleles";
  return coplanaires(s, d1, d2) ? "secantes" : "gauches";
}

/** Point d'intersection de deux droites sécantes. */
export function intersection(s: Scene, d1: Droite, d2: Droite): V3 | null {
  if (position(s, d1, d2) !== "secantes") return null;
  const a = P(s, d1[0]);
  const u = dir(s, d1);
  const b = P(s, d2[0]);
  const v = dir(s, d2);
  const w = cross(u, v);
  const t = dot(cross(sub(b, a), v), w) / norme2(w);
  return add(a, mul(u, t));
}

/** Nom du point nommé situé en `q` (sommet ou point en plus), sinon `null`. */
export function nomEn(s: Scene, q: V3): string | null {
  for (const [n, p] of Object.entries(s.points)) if (memePoint(p, q)) return n;
  return null;
}

/** Axes (0 = AB, 1 = AD, 2 = AE) où deux sommets diffèrent : 1 axe = arête, 2 = diagonale de face, 3 = diagonale du solide. */
export function axesDiff(s: Scene, d: Droite): number[] {
  const u = dir(s, d);
  return [0, 1, 2].filter((i) => Math.abs(comp(u, i)) > 1e-9);
}
export type TypeDroite = "arete" | "diagFace" | "diagSolide";
export function typeDroite(s: Scene, d: Droite): TypeDroite {
  const n = axesDiff(s, d).length;
  return n === 1 ? "arete" : n === 2 ? "diagFace" : "diagSolide";
}

/* ------------------------------------------------------------------------------------------------
 * Plans passant par des sommets
 * ---------------------------------------------------------------------------------------------- */

/** Sommets d'un plan, dans l'ordre du polygone (section du solide), en commençant par le plus petit nom. */
export function sommetsDuPlan(s: Scene, pl: Plan): string[] {
  const dans = SOMMETS.filter((n) => pointDansPlan(s, P(s, n), pl));
  return ordonnerPolygone(s, dans);
}

export function ordonnerPolygone(s: Scene, noms: string[]): string[] {
  if (noms.length <= 3) return [...noms].sort();
  const pts = noms.map((n) => P(s, n));
  const c = mul(pts.reduce((acc, p) => add(acc, p), v3(0, 0, 0)), 1 / pts.length);
  const n = normale(s, noms);
  const e1 = sub(pts[0], c);
  const e2 = cross(n, e1);
  const angle = (p: V3) => Math.atan2(dot(sub(p, c), e2), dot(sub(p, c), e1));
  const tries = noms.map((nom, i) => ({ nom, a: angle(pts[i]) })).sort((x, y) => x.a - y.a).map((x) => x.nom);
  const k = tries.indexOf([...noms].sort()[0]);
  const tourne = [...tries.slice(k), ...tries.slice(0, k)];
  // Sens : le deuxième sommet est le plus petit des deux voisins (ABFE plutôt que AEFB).
  if (tourne.length > 2 && tourne[tourne.length - 1] < tourne[1]) return [tourne[0], ...tourne.slice(1).reverse()];
  return tourne;
}

/** Nom d'un plan : ses sommets dans l'ordre du polygone (« ABFE », « ACGE », « BDE »). */
export const nomPlan = (s: Scene, pl: Plan) => sommetsDuPlan(s, pl).join("");

/** Tous les plans qui passent par au moins trois sommets (faces, plans diagonaux, plans de triangles), sans doublon. */
export function plansDesSommets(s: Scene): Plan[] {
  const vus = new Set<string>();
  const res: Plan[] = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++)
      for (let k = j + 1; k < 8; k++) {
        const pl = [SOMMETS[i], SOMMETS[j], SOMMETS[k]];
        if (alignes(P(s, pl[0]), P(s, pl[1]), P(s, pl[2]))) continue;
        const som = sommetsDuPlan(s, pl);
        const cle = [...som].sort().join("");
        if (vus.has(cle)) continue;
        vus.add(cle);
        res.push(som);
      }
  return res;
}

/** Les 28 droites qui joignent deux sommets. */
export function droitesDesSommets(): Droite[] {
  const res: Droite[] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) res.push([SOMMETS[i], SOMMETS[j]]);
  return res;
}

/** Droites joignant deux sommets d'un plan (incluses dans ce plan). */
export function droitesDuPlan(s: Scene, pl: Plan): Droite[] {
  const som = sommetsDuPlan(s, pl);
  const res: Droite[] = [];
  for (let i = 0; i < som.length; i++) for (let j = i + 1; j < som.length; j++) res.push([som[i], som[j]].sort() as Droite);
  return res;
}

export const nomDroite = (d: Droite) => `${d[0]}${d[1]}`;

/* ------------------------------------------------------------------------------------------------
 * Tirage
 * ---------------------------------------------------------------------------------------------- */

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
/** Tirage pondéré : `poids` dans l'ordre des valeurs. */
export function selonPoids<T>(valeurs: readonly T[], poids: readonly number[]): T {
  const total = poids.reduce((a, b) => a + b, 0);
  let u = Math.random() * total;
  for (let i = 0; i < valeurs.length; i++) {
    u -= poids[i];
    if (u <= 0) return valeurs[i];
  }
  return valeurs[valeurs.length - 1];
}

/** Dimensions (en cm) des parallélépipèdes : jamais deux plans diagonaux carrés (AE² ≠ AB² + AD²…). */
export const DIMS_PAVES: [number, number, number][] = [
  [6, 4, 3],
  [6, 3, 4],
  [6, 4, 4],
  [5, 3, 3],
  [7, 4, 3],
  [6, 2, 3],
  [4, 2, 3],
  [6, 3, 3],
];
export const COTES_CUBE = [3, 4, 5, 6];

export function sceneAleatoire(cube: boolean): Scene {
  if (cube) {
    const c = parmi(COTES_CUBE);
    return creerScene([c, c, c]);
  }
  return creerScene(parmi(DIMS_PAVES));
}

/** Les faces carrées (noms) d'une scène. */
export function facesCarrees(s: Scene): string[] {
  const [L, W, H] = s.dims;
  const res: string[] = [];
  if (L === W) res.push("ABCD", "EFGH");
  if (L === H) res.push("ABFE", "DCGH");
  if (W === H) res.push("ADHE", "BCGF");
  return res;
}

/** Description du solide pour l'énoncé : « un cube ABCDEFGH » ou « un parallélépipède rectangle ABCDEFGH tel que
 * |AB| = 6 cm, |AD| = 4 cm et |AE| = 3 cm » — une formule par longueur (pas de coupure au milieu d'une égalité). */
export function descriptionSolideL(s: Scene): { texte: string; latex: string | null; fragments: ({ type: "texte"; valeur: string } | { type: "latex"; valeur: string })[] } {
  if (s.cube) return { texte: "un cube ABCDEFGH", latex: null, fragments: [] };
  const [L, W, H] = s.dims;
  return {
    texte: "un parallélépipède rectangle ABCDEFGH tel que ",
    latex: `|AB|=${L}\\text{ cm},\\ |AD|=${W}\\text{ cm},\\ |AE|=${H}\\text{ cm}`,
    fragments: [
      { type: "latex", valeur: `|AB|=${L}\\text{ cm}` },
      { type: "texte", valeur: ", " },
      { type: "latex", valeur: `|AD|=${W}\\text{ cm}` },
      { type: "texte", valeur: " et " },
      { type: "latex", valeur: `|AE|=${H}\\text{ cm}` },
    ],
  };
}
