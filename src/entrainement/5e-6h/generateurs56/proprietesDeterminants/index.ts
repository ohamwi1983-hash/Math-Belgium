/**
 * `56gen168` — « Propriétés des déterminants : calculer vite » (5e (6h), « Géométrie analytique de l'espace » ; manuel :
 * synthèse 10 a–d, exercice 9 a–b). NOUVEAU (chantier GÉNÉRATEURS B, 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) avant de calculer, regarder les rangées : une rangée nulle, deux rangées proportionnelles (ou
 *   égales), une rangée combinaison des autres ⇒ |A| = 0 ; sinon on calcule ; 2) transformations : permuter deux lignes
 *   (colonnes) change le signe ; multiplier UNE rangée par r multiplie |A| par r (toute la matrice d'ordre 3 : r³) ;
 *   ajouter à une rangée un multiple d'une autre ne change rien.
 * - Pièges : 1) voir une proportionnalité qui n'en est pas une (rangées « presque » proportionnelles) ; conclure
 *   « 0 » sans propriété ; 2) r au lieu de r³ pour toute la matrice ; signe oublié après une permutation ; croire qu'une
 *   combinaison change |A| ; effets de deux transformations mal enchaînés.
 * - Écrans : `sansCalcul` 2 (propriété — choix —, |A|) ; `transformation` 2 (|B|, |C| : deux matrices obtenues à partir
 *   de A, dont |A| est donné).
 * - Aides : 1) la liste des propriétés ; 2) la rangée à regarder ⁄ la transformation subie, nommée, jamais l'effet chiffré.
 * - Vérification : entiers exacts ; propriété : la bonne seule (une seule s'applique, par construction).
 */
import type { Mat } from "../communSystemes";
import { det, ent, entNonNul, parmi, selonPoids, transposee } from "../communSystemes";

export type FamillePD = "sansCalcul" | "transformation";
export const CATALOGUE_VARIANTES: { id: FamillePD; label: string }[] = [
  { id: "sansCalcul", label: "Déterminant nul sans calcul ?" },
  { id: "transformation", label: "Effet d'une transformation sur le déterminant" },
];

export type Propriete = "nulle" | "proportionnelles" | "combinaison" | "aucune";
export type Transfo =
  | { type: "permutation"; a: number; b: number; colonnes: boolean }
  | { type: "multiplier"; a: number; r: number; colonnes: boolean }
  | { type: "toute"; r: number }
  | { type: "ajouter"; a: number; b: number; r: number; colonnes: boolean };

export interface ExercicePD {
  famille: FamillePD;
  A: Mat;
  propriete: Propriete;
  /** Rangée(s) concernée(s) (aide, corrigé). */
  rangees: { colonnes: boolean; k: number[] };
  /** transformation : deux matrices, chacune obtenue par une ou deux transformations. */
  transfos: Transfo[][];
}

const alea3 = (m: number): Mat => Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => entNonNul(-m, m)));
const proportionnelles = (u: number[], v: number[]) => u[0] * v[1] === u[1] * v[0] && u[0] * v[2] === u[2] * v[0] && u[1] * v[2] === u[2] * v[1];
/** Ni ligne nulle ni deux lignes proportionnelles (lignes de M seulement). */
const aucuneDans = (M: Mat) => {
  if (M.some((l) => l.every((x) => x === 0))) return false;
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (proportionnelles(M[i], M[j])) return false;
  return true;
};
const aucuneEvidente = (A: Mat) => aucuneDans(A) && aucuneDans(transposee(A));

export function appliquerTransfo(A: Mat, t: Transfo): Mat {
  if (t.type === "toute") return A.map((l) => l.map((x) => t.r * x));
  const M = t.colonnes ? transposee(A) : A.map((l) => [...l]);
  let R: Mat;
  if (t.type === "permutation") {
    R = M.map((l) => [...l]);
    [R[t.a], R[t.b]] = [R[t.b], R[t.a]];
  } else if (t.type === "multiplier") R = M.map((l, i) => (i === t.a ? l.map((x) => t.r * x) : [...l]));
  else R = M.map((l, i) => (i === t.a ? l.map((x, j) => x + t.r * M[t.b][j]) : [...l]));
  return t.colonnes ? transposee(R) : R;
}
export const facteurTransfo = (t: Transfo) => (t.type === "permutation" ? -1 : t.type === "multiplier" ? t.r : t.type === "toute" ? t.r ** 3 : 1);

function transfoAleatoire(): Transfo {
  const colonnes = Math.random() < 0.4;
  const [a, b] = parmi([
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 0],
    [2, 0],
    [2, 1],
  ]);
  const type = parmi(["permutation", "multiplier", "toute", "ajouter"] as const);
  if (type === "permutation") return { type, a: Math.min(a, b), b: Math.max(a, b), colonnes };
  if (type === "multiplier") return { type, a, r: parmi([-3, -2, 2, 3, 4, 5]), colonnes };
  if (type === "toute") return { type, r: parmi([-2, 2, 3]) };
  return { type, a, b, r: parmi([-3, -2, -1, 1, 2, 3]), colonnes };
}

function construire(f: FamillePD): ExercicePD {
  if (f === "sansCalcul") {
    const propriete = selonPoids<Propriete>(["nulle", "proportionnelles", "combinaison", "aucune"], [22, 28, 25, 25]);
    for (;;) {
      let A = alea3(6);
      const colonnes = Math.random() < 0.45;
      let k: number[] = [];
      if (propriete === "nulle") {
        k = [ent(0, 2)];
        A[k[0]] = [0, 0, 0];
      } else if (propriete === "proportionnelles") {
        const [a, b] = parmi([
          [0, 1],
          [0, 2],
          [1, 2],
        ]);
        const r = parmi([-3, -2, -1, 1, 2, 3]);
        A[b] = A[a].map((x) => r * x);
        if (A[b].some((x) => Math.abs(x) > 12)) continue;
        k = [a, b];
      } else if (propriete === "combinaison") {
        const p = parmi([-2, -1, 1, 2]);
        const q = parmi([-2, -1, 1, 2]);
        const c = ent(0, 2);
        const [a, b] = [0, 1, 2].filter((x) => x !== c);
        A[c] = A[a].map((x, j) => p * x + q * A[b][j]);
        if (A[c].some((x) => Math.abs(x) > 14 || x === 0)) continue;
        k = [c, a, b];
      }
      if (colonnes) A = transposee(A);
      // Une seule propriété : hors « nulle », aucune rangée nulle ; hors « proportionnelles », aucune paire.
      const sansNulle = A.flat().filter((x) => x === 0).length;
      if (propriete !== "nulle" && sansNulle > 0) continue;
      if ((propriete === "combinaison" || propriete === "aucune") && !aucuneEvidente(A)) continue;
      if (propriete === "proportionnelles" || propriete === "nulle") {
        // Lignes (ou colonnes) : seule la paire tirée est proportionnelle ; l'autre orientation n'a rien.
        const M = colonnes ? transposee(A) : A;
        const autres = [0, 1, 2].filter((x) => !k.includes(x));
        if (propriete === "proportionnelles" && k.some((x) => proportionnelles(M[x], M[autres[0]]))) continue;
        if (!aucuneDans(colonnes ? A : transposee(A))) continue;
      }
      if (propriete === "aucune" && (det(A) === 0 || Math.abs(det(A)) > 300)) continue;
      return { famille: f, A, propriete, rangees: { colonnes, k }, transfos: [] };
    }
  }
  for (;;) {
    const A = alea3(5);
    const d = det(A);
    if (d === 0 || Math.abs(d) > 60 || !aucuneEvidente(A)) continue;
    const t1 = [transfoAleatoire()];
    let t2 = [transfoAleatoire(), transfoAleatoire()];
    // Deux matrices de natures différentes ; la seconde enchaîne deux transformations de types différents.
    if (t2[0].type === t2[1].type || t2[0].type === t1[0].type) t2 = [transfoAleatoire(), transfoAleatoire()];
    if (t2[0].type === t2[1].type) continue;
    const B = appliquerTransfo(A, t1[0]);
    const C = appliquerTransfo(appliquerTransfo(A, t2[0]), t2[1]);
    if ([...B.flat(), ...C.flat()].some((x) => Math.abs(x) > 30)) continue;
    return { famille: f, A, propriete: "aucune", rangees: { colonnes: false, k: [] }, transfos: [t1, t2] };
  }
}

export const construireAvecVarianteId = (id: string): ExercicePD => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "sansCalcul") as FamillePD);
export const genererExercicePD = (): ExercicePD => construire(selonPoids<FamillePD>(["sansCalcul", "transformation"], [50, 50]));
