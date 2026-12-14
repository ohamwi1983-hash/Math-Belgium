// Copie 6e (4h) de `5e-6h/generateurs56/sommeSolide/index.ts` (64gen29 ← 56gen134, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen29` — « Somme de vecteurs dans un parallélépipède » (6e (4h), « Calcul vectoriel dans l'espace », vecteurs égaux,
 * somme, relation de Chasles ; manuel 4h : synthèse 3 (3.3 vecteurs égaux, somme), exercices 3 a (« compléter
 * AB + BF = …, EF − BF = … » dans un cube) et 4 (« u + v + t », « u + v − t » dans un parallélépipède rectangle)).
 * Copie de 56gen134 (5e (6h)), lui-même copie 3D de 4e gen27 « Réduction vectorielle ». Chantier GÉNÉRATEURS A du
 * 14/12/2026.
 *
 * Familles : `somme` GARDÉE (somme de trois vecteurs, ex. 3 a 1–3 et 4 a) ; `comparer` RETIRÉE (égaux ⁄ opposés ⁄ ni l'un
 * ni l'autre : le manuel 4h ne le demande dans aucun exercice) ; `difference` = la famille `somme` avec UN terme
 * SOUSTRAIT (petit ajustement de la copie, pour les différences du manuel : ex. 3 a 4–6 « EF − BF », « AC − HD », et
 * ex. 4 d « u + v − t ») — mêmes écrans, même désignation, même corrigé, plus la ligne « −XY = YX » (vecteur opposé).
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un terme soustrait devient l'OPPOSÉ : −XY = YX (on échange origine et extrémité) ; (2) remplacer
 *   chaque vecteur par un vecteur ÉGAL qui part de l'extrémité du précédent (deux vecteurs égaux : X Y Y′ X′ est un
 *   parallélogramme — ici une face ou un plan diagonal du solide) ; (3) relation de Chasles.
 * - Pièges : relier les lettres sans avoir enchaîné les vecteurs (première lettre du premier, dernière du dernier),
 *   vecteur opposé (sens inversé), oublier le dernier terme ; soustraire sans retourner le vecteur (traiter « − » comme
 *   « + »).
 * - Écrans : DEUX (somme ⁄ différence des deux premiers termes, puis des trois). Le vecteur est DÉSIGNÉ en touchant son
 *   origine puis son extrémité sur la figure (mode `sommets`, nature « vecteur ») ; tout représentant juste est accepté
 *   (AB = DC = EF = HG).
 * - Aides : 1) la méthode (opposé, vecteur égal, Chasles) ; 2) le premier remplacement posé — jamais le résultat.
 */
import type { FigureSommets } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Scene } from "../../../5e-6h/generateurs56/communOrthogonalite";
import { DIMS_PAVES, P, SOMMETS, creerScene, memePoint, parmi, selonPoids, sub } from "../../../5e-6h/generateurs56/communOrthogonalite";
import { construireFigure } from "../../../5e-6h/generateurs56/communOrthogonalite/figure";
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { egauxV, mul } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleSS = "somme" | "difference";
export const CATALOGUE_VARIANTES: { id: FamilleSS; label: string }[] = [
  { id: "somme", label: "Réduire une somme de trois vecteurs" },
  { id: "difference", label: "Réduire une somme où un vecteur est soustrait" },
];

export interface ExerciceSS {
  famille: FamilleSS;
  scene: Scene;
  /** Chemin P0 → P1 → P2 → P3 (sommets). */
  chemin: string[];
  /** Termes écrits dans l'expression (représentants), dans l'ordre. Un terme SOUSTRAIT est écrit avec un représentant de
   * l'opposé du pas du chemin (−XY = pas, donc XY = −pas). */
  termes: [string, string][];
  /** Signe de chaque terme dans l'expression (famille `difference` : un seul −1, au deuxième ou au troisième terme). */
  signes: (1 | -1)[];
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
    // Famille `difference` : le deuxième ou le troisième terme est soustrait (ex. 3 a 4–6 : deux termes ; ex. 4 d : le
    // troisième).
    const signes: (1 | -1)[] = [1, 1, 1];
    if (famille === "difference") signes[parmi([1, 2])] = -1;
    const termes: [string, string][] = pas.map((u, i) => {
      if (i === 0) return [chemin[0], chemin[1]];
      // Terme soustrait : un représentant de l'opposé du pas (−XY = pas), n'importe où sur le solide.
      if (signes[i] === -1) return parmi(representants(scene, mul(u, -1)));
      const autres = representants(scene, u).filter(([x]) => x !== chemin[i]);
      return autres.length > 0 ? parmi(autres) : [chemin[i], chemin[i + 1]];
    });
    // Au moins un terme à remplacer après le premier (un terme soustrait l'est toujours : −XY = YX).
    if (termes.slice(1).every((tm, i) => signes[i + 1] === 1 && tm[0] === chemin[i + 1])) continue;
    const R = sub(P(scene, p3), P(scene, p0));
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
    return { famille, scene, chemin, termes, signes, svg, touchable, exemple };
  }
}

export function construireAvecVarianteId(id: string): ExerciceSS {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "somme") as FamilleSS);
}
export function genererExerciceSS(): ExerciceSS {
  return construire(selonPoids<FamilleSS>(["somme", "difference"], [55, 45]));
}

export const resultatSS = (e: ExerciceSS) => sub(P(e.scene, e.chemin[3]), P(e.scene, e.chemin[0]));
export const partielleSS = (e: ExerciceSS) => sub(P(e.scene, e.chemin[2]), P(e.scene, e.chemin[0]));
