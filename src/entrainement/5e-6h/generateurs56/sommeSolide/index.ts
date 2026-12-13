/**
 * `56gen134` — « Somme de vecteurs dans un parallélépipède » (5e (6h), « Géométrie vectorielle du plan et de l'espace »,
 * relation de Chasles ; manuel : synthèse 2 (10.3), exercices 1 et 2 a). COPIE 3D de 4e gen27 « Réduction vectorielle »
 * (réduire une somme sur une figure, résultat désigné par deux points de la figure) : la figure plane devient un cube ou
 * un parallélépipède rectangle en perspective. Chantier GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) remplacer chaque vecteur par un vecteur ÉGAL qui part de l'extrémité du précédent (deux vecteurs
 *   égaux : X Y Y′ X′ est un parallélogramme — ici une face ou un plan diagonal du solide) ; (2) relation de Chasles ;
 *   (3) comparer le résultat à un autre vecteur (égaux, opposés, ni l'un ni l'autre — exercice 1 b).
 * - Pièges : relier les lettres sans avoir enchaîné les vecteurs (première lettre du premier, dernière du dernier),
 *   vecteur opposé (sens inversé), oublier le dernier terme ; « parallèles » confondu avec « égaux ».
 * - Écrans : `somme` 2 (somme des deux premiers termes, puis des trois) ; `comparer` 2 (la somme, puis la comparaison,
 *   choix fermé). Le vecteur est DÉSIGNÉ en touchant son origine puis son extrémité sur la figure (mode `sommets`,
 *   nature « vecteur », ajout du 13/12/2026) ; tout représentant juste est accepté (AB = DC = EF = HG).
 * - Aides : 1) la méthode (vecteur égal + Chasles) ; 2) le premier remplacement posé — jamais le résultat.
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Scene } from "../communOrthogonalite";
import { DIMS_PAVES, P, SOMMETS, creerScene, estNul, memePoint, parmi, selonPoids, sub } from "../communOrthogonalite";
import { construireFigure } from "../communOrthogonalite/figure";
import type { V3 } from "../communVectorielle";
import { egauxV, mul } from "../communVectorielle";

export type FamilleSS = "somme" | "comparer";
export const CATALOGUE_VARIANTES: { id: FamilleSS; label: string }[] = [
  { id: "somme", label: "Réduire une somme de trois vecteurs" },
  { id: "comparer", label: "Réduire une somme, puis comparer à un vecteur" },
];

export type Verdict = "egaux" | "opposes" | "aucun";

export interface ExerciceSS {
  famille: FamilleSS;
  scene: Scene;
  /** Chemin P0 → P1 → P2 → P3 (sommets). */
  chemin: string[];
  /** Termes écrits dans l'expression (représentants), dans l'ordre. */
  termes: [string, string][];
  compare: [string, string] | null;
  verdict: Verdict | null;
  svg: string;
  touchable: FigureSommets;
  /** Exemple du champ de désignation (un vecteur lisible et faux). */
  exemple: string;
}

/** Tous les couples de sommets (X, Y) tels que Y − X = d. */
export function representants(s: Scene, d: V3): [string, string][] {
  const r: [string, string][] = [];
  for (const x of SOMMETS) for (const y of SOMMETS) if (x !== y && egauxV(sub(P(s, y), P(s, x)), d)) r.push([x, y]);
  return r;
}

function construire(famille: FamilleSS): ExerciceSS {
  const cube = Math.random() < 0.5;
  const scene = cube ? (() => {
    const c = parmi([3, 4, 5, 6]);
    return creerScene([c, c, c]);
  })() : creerScene(parmi(DIMS_PAVES));
  for (;;) {
    const chemin = [parmi(SOMMETS)];
    while (chemin.length < 4) {
      const prec = chemin[chemin.length - 1];
      const suivants = SOMMETS.filter((y) => {
        if (y === prec) return false;
        const n = [0, 1, 2].filter((i) => Math.abs([sub(P(scene, y), P(scene, prec)).x, sub(P(scene, y), P(scene, prec)).y, sub(P(scene, y), P(scene, prec)).z][i]) > 1e-9).length;
        return n <= 2;
      });
      const aretes = suivants.filter((y) => [0, 1, 2].filter((i) => Math.abs([sub(P(scene, y), P(scene, prec)).x, sub(P(scene, y), P(scene, prec)).y, sub(P(scene, y), P(scene, prec)).z][i]) > 1e-9).length === 1);
      chemin.push(Math.random() < 0.7 ? parmi(aretes) : parmi(suivants));
    }
    const [p0, , p2, p3] = chemin;
    if (memePoint(P(scene, p3), P(scene, p0)) || memePoint(P(scene, p2), P(scene, p0))) continue;
    // Pas deux pas opposés de suite, ni le même pas deux fois (sinon la somme se lit trop vite).
    const pas = [0, 1, 2].map((i) => sub(P(scene, chemin[i + 1]), P(scene, chemin[i])));
    if (pas.some((u, i) => pas.some((w, j) => j > i && (egauxV(u, w) || egauxV(u, mul(w, -1)))))) continue;
    const termes: [string, string][] = pas.map((u, i) => {
      if (i === 0) return [chemin[0], chemin[1]];
      const autres = representants(scene, u).filter(([x]) => x !== chemin[i]);
      return autres.length > 0 ? parmi(autres) : [chemin[i], chemin[i + 1]];
    });
    // Au moins un terme à remplacer après le premier.
    if (termes.slice(1).every((tm, i) => tm[0] === chemin[i + 1])) continue;
    const R = sub(P(scene, p3), P(scene, p0));
    let compare: [string, string] | null = null;
    let verdict: Verdict | null = null;
    if (famille === "comparer") {
      verdict = parmi<Verdict>(["egaux", "opposes", "aucun"]);
      if (verdict === "egaux") {
        const reps = representants(scene, R).filter(([x, y]) => !(x === p0 && y === p3));
        compare = parmi(reps.length > 0 ? reps : representants(scene, R));
      } else if (verdict === "opposes") compare = parmi(representants(scene, mul(R, -1)));
      else {
        const autres: [string, string][] = [];
        for (const x of SOMMETS)
          for (const y of SOMMETS) {
            if (x === y) continue;
            const d = sub(P(scene, y), P(scene, x));
            const c = { x: R.y * d.z - R.z * d.y, y: R.z * d.x - R.x * d.z, z: R.x * d.y - R.y * d.x };
            if (!estNul(c)) autres.push([x, y]);
          }
        compare = parmi(autres);
      }
    }
    const { svg, touchable } = construireFigure(scene);
    // Exemple : un vecteur qui n'est égal ni au résultat ni à la somme partielle.
    const S1 = sub(P(scene, p2), P(scene, p0));
    const candidatsExemple: string[] = [];
    for (const x of SOMMETS)
      for (const y of SOMMETS) {
        if (x === y) continue;
        const d = sub(P(scene, y), P(scene, x));
        if (!egauxV(d, R) && !egauxV(d, S1) && !egauxV(d, mul(R, -1)) && !egauxV(d, mul(S1, -1))) candidatsExemple.push(`${x}${y}`);
      }
    const exemple = candidatsExemple[0] ?? "AB";
    return { famille, scene, chemin, termes, compare, verdict, svg, touchable, exemple };
  }
}

export function construireAvecVarianteId(id: string): ExerciceSS {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "somme") as FamilleSS);
}
export function genererExerciceSS(): ExerciceSS {
  return construire(selonPoids<FamilleSS>(["somme", "comparer"], [55, 45]));
}

export const resultatSS = (e: ExerciceSS) => sub(P(e.scene, e.chemin[3]), P(e.scene, e.chemin[0]));
export const partielleSS = (e: ExerciceSS) => sub(P(e.scene, e.chemin[2]), P(e.scene, e.chemin[0]));
