/**
 * `64gen35` — « Décomposer un vecteur dans un parallélépipède » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier
 * GÉNÉRATEURS B du 14/12/2026). COPIE SÉPARÉE de `56gen140` (5e (6h)), les deux familles gardées : c'est la lecture
 * inverse de l'exercice 4 du manuel 4h (parallélépipède rectangle ABCDEFGH, u = AB, v = AD, t = AE : « construire
 * u + v + ½t ») et des exercices 2 et 3 b (points définis par une relation), avec la relation de Chasles de la
 * justification 3.8 (« passer par A », exercice 14 b « exprimer DE en fonction de SB »). Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) aller de A au point par un chemin parallèle aux arêtes (Chasles) ; chaque morceau est un multiple
 *   de AB, AD ou AE (milieu : ½) ; (2) pour IJ, passer par A : IJ = AJ − AI.
 * - Pièges : coefficients dans le mauvais ordre (AD pris pour AB), ½ oublié (milieu, centre de face), signe de AI dans
 *   IJ = AJ − AI, chemin qui ne part pas de A.
 * - Écrans : `depuisA` 1 (AM = a·AB + b·AD + c·AE) ; `deuxPoints` 3 (AI, AJ, IJ). Trois champs « a = », « b = »,
 *   « c = » côte à côte.
 * - Aides : 1) la méthode (chemin le long des arêtes) ; 2) le chemin posé pour l'instance (premier morceau).
 */
import type { Scene } from "../../../5e-6h/generateurs56/communOrthogonalite";
import { SOMMETS, creerScene, melanger, parmi, selonPoids } from "../../../5e-6h/generateurs56/communOrthogonalite";
import { construireFigure } from "../../../5e-6h/generateurs56/communOrthogonalite/figure";
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { egauxV, v3 } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleDC3 = "depuisA" | "deuxPoints";
export const CATALOGUE_VARIANTES: { id: FamilleDC3; label: string }[] = [
  { id: "depuisA", label: "Décomposer un vecteur issu de A" },
  { id: "deuxPoints", label: "Décomposer le vecteur qui joint deux points" },
];

const DIMS: [number, number, number][] = [
  [6, 6, 6],
  [8, 4, 6],
  [6, 4, 4],
  [8, 6, 4],
  [6, 4, 8],
];

export interface ExerciceDC3 {
  famille: FamilleDC3;
  scene: Scene;
  /** Noms des points dont on décompose les vecteurs (depuisA : [M] ; deuxPoints : [I, J]). */
  cibles: string[];
  svg: string;
}

/** Coefficients (a, b, c) de AP dans (AB, AD, AE). */
export const coefficients = (s: Scene, nom: string): V3 => {
  const p = s.points[nom];
  return v3(p.x / s.dims[0], p.y / s.dims[1], p.z / s.dims[2]);
};

function construire(famille: FamilleDC3): ExerciceDC3 {
  const dims = parmi(DIMS);
  for (;;) {
    // Trois ou quatre points en plus, à coordonnées 0, ½ ou 1 (en fractions des arêtes), pas des sommets.
    const pts: V3[] = [];
    while (pts.length < 4) {
      const f = [0, 1, 2].map(() => parmi([0, 0.5, 1]));
      if (!f.includes(0.5)) continue;
      const p = v3(f[0] * dims[0], f[1] * dims[1], f[2] * dims[2]);
      if (pts.some((q) => egauxV(q, p))) continue;
      pts.push(p);
    }
    const noms = melanger(["I", "J", "K", "L", "N"]).slice(0, pts.length).sort();
    const extras: Record<string, V3> = {};
    pts.forEach((p, i) => (extras[noms[i]] = p));
    const scene = creerScene(dims, extras);
    const nonNuls = (n: string) => [coefficients(scene, n).x, coefficients(scene, n).y, coefficients(scene, n).z].filter((c) => c !== 0).length;
    let cibles: string[];
    if (famille === "depuisA") {
      const ok = noms.filter((n) => nonNuls(n) >= 2);
      if (ok.length === 0) continue;
      cibles = [parmi(ok)];
    } else {
      const [i, j] = melanger(noms).slice(0, 2).sort();
      const d = [0, 1, 2].map((k) => [coefficients(scene, j).x, coefficients(scene, j).y, coefficients(scene, j).z][k] - [coefficients(scene, i).x, coefficients(scene, i).y, coefficients(scene, i).z][k]);
      if (d.filter((c) => c !== 0).length < 2) continue;
      cibles = [i, j];
    }
    const { svg } = construireFigure(scene);
    return { famille, scene, cibles, svg };
  }
}

export function construireAvecVarianteId(id: string): ExerciceDC3 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "depuisA") as FamilleDC3);
}
export function genererExerciceDC3(): ExerciceDC3 {
  return construire(selonPoids<FamilleDC3>(["depuisA", "deuxPoints"], [45, 55]));
}

/** Description d'un point en plus (milieu d'arête, centre de face, centre du solide). */
export function description(s: Scene, nom: string): string {
  const p = s.points[nom];
  const f = [p.x / s.dims[0], p.y / s.dims[1], p.z / s.dims[2]];
  const demis = f.map((c) => c === 0.5);
  const n = demis.filter(Boolean).length;
  const sommetEn = (q: number[]) => SOMMETS.find((x) => egauxV(s.points[x], v3(q[0] * s.dims[0], q[1] * s.dims[1], q[2] * s.dims[2])))!;
  if (n === 3) return `le centre du ${s.cube ? "cube" : "parallélépipède"}`;
  if (n === 1) {
    const i = demis.indexOf(true);
    const a = f.map((c, k) => (k === i ? 0 : c));
    const b = f.map((c, k) => (k === i ? 1 : c));
    return `le milieu de [${[sommetEn(a), sommetEn(b)].sort().join("")}]`;
  }
  const i = demis.indexOf(false);
  const face = SOMMETS.filter((x) => [s.points[x].x / s.dims[0], s.points[x].y / s.dims[1], s.points[x].z / s.dims[2]][i] === f[i]);
  const ordre = [[...face].sort()[0]];
  while (ordre.length < 4) {
    const der = s.points[ordre[ordre.length - 1]];
    const voisins = face.filter((x) => !ordre.includes(x) && [0, 1, 2].filter((k) => [s.points[x].x, s.points[x].y, s.points[x].z][k] !== [der.x, der.y, der.z][k]).length === 1).sort();
    ordre.push(voisins[0]);
  }
  return `le centre de la face ${ordre.join("")}`;
}
