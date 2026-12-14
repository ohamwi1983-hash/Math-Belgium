// Copie 6e (4h) de `5e-6h/generateurs56/coordonneesEspace/index.ts` (64gen28 ← 56gen131, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen28` — « Coordonnées d'un point de l'espace » (6e (4h), « Calcul vectoriel dans l'espace », repère orthonormé de
 * l'espace, distance d'un point à l'origine, milieu, distance de deux points ; manuel 4h : synthèses 1, 2, 4 (milieu) et 5,
 * exercices 1 (placer des points, 1 d : distance à l'origine), 6 a et 6 b (sommets et centres de faces d'un cube construit
 * sur les axes, fig. 17) et 12 (cube placé dans le repère, un sommet connu)). Copie de 56gen131 (5e (6h)) ; les DEUX
 * familles sont gardées : le manuel 4h fait les deux (fig. 17 : solide construit sur les axes ; ex. 12 : A donné, on en
 * déduit les autres sommets). Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) LIRE les coordonnées d'un sommet d'un parallélépipède rectangle dont les arêtes sont parallèles
 *   aux axes (synthèse 1 : un point dont les trois coordonnées sont non nulles est le sommet d'un parallélépipède
 *   construit sur ses coordonnées) ; (2) le MILIEU d'un segment, coordonnée par coordonnée ; (3) une DISTANCE,
 *   √((xB − xA)² + (yB − yA)² + (zB − zA)²).
 * - Pièges propres à l'espace : oublier la cote z (prendre 0), échanger x et y (l'axe Ox vient vers nous sur le dessin),
 *   oublier le décalage quand le solide n'est pas à l'origine, prendre une longueur d'arête pour une coordonnée ;
 *   milieu = demi-différence ou somme non divisée ; distance au carré, ou sans la troisième composante (diagonale d'une
 *   face au lieu de la diagonale du solide).
 * - Écrans : TROIS — coordonnées d'un sommet (trois champs), milieu d'un segment (trois champs), distance (valeur exacte).
 * - Aides : 1) la règle (lecture sur les arêtes, formule du milieu, formule de la distance) ; 2) posée pour l'instance
 *   (la première coordonnée calculée, l'autre laissée) — jamais la réponse entière.
 * - Vérification : chaque coordonnée exacte (fraction, virgule) ; distance exacte (√, « 3√5 », « sqrt(45) ») ; décimal
 *   proche = « valeur approchée » sans tentative.
 * - Variantes : `origine` (pavé OABCDEFG, O à l'origine, A sur Ox, C sur Oy, D sur Oz — fig. 17 du manuel 4h ;
 *   distance demandée : celle du sommet à l'origine, synthèse 2, ex. 1 d) ; `decale` (pavé ABCDEFGH ailleurs dans le repère,
 *   un sommet connu et les trois longueurs — exercice 12).
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, ent, parmi, selonPoids, sub, v3 } from "../../../5e-6h/generateurs56/communVectorielle";
import type { PaveRepere } from "../../../5e-6h/generateurs56/communVectorielle/repere";
import { figureRepere, sommetPave } from "../../../5e-6h/generateurs56/communVectorielle/repere";

export type FamilleCE = "origine" | "decale";
export const CATALOGUE_VARIANTES: { id: FamilleCE; label: string }[] = [
  { id: "origine", label: "Parallélépipède construit sur les axes" },
  { id: "decale", label: "Parallélépipède placé ailleurs dans le repère" },
];

/** Noms des sommets (clé « ijk » : petit ⁄ grand x, y, z). */
const NOMS_ORIGINE: Record<string, string> = { "000": "O", "100": "A", "110": "B", "010": "C", "001": "D", "101": "E", "111": "F", "011": "G" };
const NOMS_DECALE: Record<string, string> = { "100": "A", "110": "B", "010": "C", "000": "D", "101": "E", "111": "F", "011": "G", "001": "H" };

export interface ExerciceCE {
  famille: FamilleCE;
  pave: PaveRepere;
  /** Sommet donné (variante `decale`). */
  donne: string | null;
  /** Sommet dont on demande les coordonnées. */
  cible: string;
  /** Segment dont on demande le milieu (clés), nom du milieu. */
  segment: [string, string];
  /** Distance demandée (clés). */
  distance: [string, string];
  svg: string;
}

export const P = (e: ExerciceCE, cle: string): V3 => sommetPave(e.pave, cle);
export const N = (e: ExerciceCE, cle: string) => e.pave.noms[cle];

/** Segments dont le milieu est demandé : diagonales de faces ou du solide (jamais une arête posée sur un axe). */
const DIAGONALES: [string, string][] = [
  ["100", "011"],
  ["000", "111"],
  ["110", "001"],
  ["010", "101"],
  ["101", "011"],
  ["100", "111"],
  ["110", "011"],
  ["001", "111"],
  ["100", "010"],
  ["000", "101"],
];

function construire(famille: FamilleCE): ExerciceCE {
  const dims: [number, number, number] = [ent(2, 5), ent(2, 6), ent(2, 5)];
  if (dims[0] === dims[1]) dims[1] = dims[1] === 6 ? 3 : dims[1] + 1;
  const coin = famille === "origine" ? v3(0, 0, 0) : v3(ent(-3, 3), ent(-3, 3), ent(-2, 3));
  if (famille === "decale" && coin.x === 0 && coin.y === 0 && coin.z === 0) coin.z = 2;
  const pave: PaveRepere = { coin, dims, noms: famille === "origine" ? NOMS_ORIGINE : NOMS_DECALE };
  let donne: string | null = null;
  let cible: string;
  if (famille === "origine") cible = parmi(["110", "101", "111", "011"]);
  else {
    donne = parmi(["100", "000", "110", "001"]);
    // Le sommet demandé diffère du sommet donné sur au moins deux axes.
    const possibles = ["000", "100", "110", "010", "001", "101", "111", "011"].filter((c) => [0, 1, 2].filter((i) => c[i] !== donne![i]).length >= 2);
    cible = parmi(possibles);
  }
  const segment = parmi(DIAGONALES.filter(([a, b]) => a !== cible && b !== cible));
  const distance: [string, string] =
    famille === "origine" ? ["000", cible] : (selonPoids([[donne!, cible], segment], [60, 40]) as [string, string]);
  const ex: ExerciceCE = { famille, pave, donne, cible, segment, distance, svg: "" };
  ex.svg = figureRepere({ axes: famille === "origine", pave });
  return ex;
}

export function construireAvecVarianteId(id: string): ExerciceCE {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "origine") as FamilleCE);
}
export function genererExerciceCE(): ExerciceCE {
  return construire(selonPoids<FamilleCE>(["origine", "decale"], [50, 50]));
}

export const milieuSegment = (e: ExerciceCE) => {
  const a = P(e, e.segment[0]);
  const b = P(e, e.segment[1]);
  return v3((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
};
export const vecteurDistance = (e: ExerciceCE) => sub(P(e, e.distance[1]), P(e, e.distance[0]));
export const carreDistance = (e: ExerciceCE) => {
  const u = vecteurDistance(e);
  return u.x * u.x + u.y * u.y + u.z * u.z;
};
void add;
