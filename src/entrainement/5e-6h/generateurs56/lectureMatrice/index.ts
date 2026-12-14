/**
 * `56gen165` — « Lire et écrire une matrice » (5e (6h), « Géométrie analytique de l'espace » ; manuel : synthèse 8
 * (11.3), exploration 9 (étape 1), synthèse 22 « construire la matrice du système »). NOUVEAU (chantier GÉNÉRATEURS B,
 * 14/12/2026).
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) une matrice de genre p × n a p LIGNES et n COLONNES ; 2) a_ij est le terme de la ligne i et de la
 *   colonne j (premier indice = ligne) ; 3) terme général : on remplace i et j par le numéro de ligne et de colonne de
 *   chaque case ; 4) matrice d'un système : on écrit chaque équation sous la forme ax + by + cz = d (termes en x, y, z à
 *   gauche, dans cet ordre ; terme indépendant à droite, signe changé s'il change de membre ; coefficient 0 pour une
 *   inconnue absente), puis une ligne de la matrice par équation.
 * - Pièges (rattachés à l'étape) : 1) genre écrit n × p (colonnes d'abord) ; 2) a_ji lu au lieu de a_ij ; 3) i et j
 *   échangés dans la formule (grille « transposée ») ; 4) signe d'un terme passé dans l'autre membre gardé, inconnue
 *   absente non remplacée par 0, colonnes dans l'ordre d'écriture de l'équation au lieu de x, y, z.
 * - Écrans : `genre` 3 (genre p × n ; un terme a_ij ; la place i, j d'un nombre) ; `termeGeneral` 1 (grille p × n) ;
 *   `systeme` 1 (grille 3 × 4 avec barre).
 * - Aides (jamais la réponse) : 1) la règle (« p lignes, n colonnes », « ligne puis colonne ») ; 2) la règle posée sur
 *   l'instance (compter les lignes ; « a_{2,1} : 2ᵉ ligne, 1ʳᵉ colonne » pour un AUTRE terme ; la première case calculée ;
 *   la première équation remise en forme).
 * - Vérification : nombres exacts (fractions, décimaux), grille case par case ; message ciblé (genre inversé, indices
 *   échangés, transposée, signe ⁄ zéro ⁄ ordre des colonnes de la matrice d'un système).
 */
import type { Mat } from "../communSystemes";
import { ent, entNonNul, melanger, parmi, selonPoids } from "../communSystemes";

export type FamilleLM = "genre" | "termeGeneral" | "systeme";
export const CATALOGUE_VARIANTES: { id: FamilleLM; label: string }[] = [
  { id: "genre", label: "Genre d'une matrice, terme a_ij, place d'un terme" },
  { id: "termeGeneral", label: "Écrire une matrice à partir de son terme général" },
  { id: "systeme", label: "Matrice d'un système d'équations" },
];

/** Terme d'une case : entier ou décimal (dixièmes ⁄ quarts), écrit en texte « 3,5 ». */
export interface Formule {
  /** a_ij = alpha·i + beta·j + gamma, ou produit i·j + gamma. */
  genre: "affine" | "produit";
  alpha: number;
  beta: number;
  gamma: number;
}
/** Équation écrite « en désordre » : place de chaque terme (gauche ⁄ droite) et ordre d'écriture. */
export interface TermePlace {
  /** 0, 1, 2 = x, y, z ; 3 = constante. */
  k: number;
  gauche: boolean;
}

export interface ExerciceLM {
  famille: FamilleLM;
  /** genre : matrice affichée (nombres en dixièmes : 35 = 3,5) ; termeGeneral : dimensions et formule. */
  M: Mat;
  i: number;
  j: number;
  /** Position (i, j) du nombre dont on demande la place (genre). */
  pi: number;
  pj: number;
  formule: Formule;
  /** systeme : coefficients canoniques et écriture. */
  A: Mat;
  b: number[];
  ecriture: TermePlace[][];
}

const vide = { M: [], i: 0, j: 0, pi: 0, pj: 0, formule: { genre: "affine", alpha: 0, beta: 0, gamma: 0 } as Formule, A: [], b: [], ecriture: [] };

function genre(): ExerciceLM {
  for (;;) {
    const [p, n] = parmi([
      [2, 3],
      [3, 2],
      [3, 4],
      [4, 3],
      [2, 4],
      [4, 2],
      [3, 3],
    ]);
    // Dixièmes : surtout des entiers, quelques décimaux (comme l'exemple du manuel).
    const M = Array.from({ length: p }, () => Array.from({ length: n }, () => (Math.random() < 0.2 ? entNonNul(-49, 49) : 10 * ent(-9, 9))));
    const vals = M.flat();
    if (new Set(vals).size < vals.length - 1) continue;
    // a_ij avec i ≠ j et a_ji existant et différent (le piège des indices échangés se voit).
    const cand: [number, number][] = [];
    for (let i = 0; i < p; i++) for (let j = 0; j < n; j++) if (i !== j && j < p && i < n && M[i][j] !== M[j][i]) cand.push([i, j]);
    if (!cand.length) continue;
    const [i, j] = parmi(cand);
    // Nombre à placer : unique dans la matrice, en position non symétrique lisible.
    const uniques: [number, number][] = [];
    for (let a = 0; a < p; a++) for (let c = 0; c < n; c++) if (a !== c && vals.filter((v) => v === M[a][c]).length === 1 && !(a === i && c === j)) uniques.push([a, c]);
    if (!uniques.length) continue;
    const [pi, pj] = parmi(uniques);
    return { ...vide, famille: "genre", M, i, j, pi, pj };
  }
}

export const valeurFormule = (f: Formule, i: number, j: number) => (f.genre === "affine" ? f.alpha * i + f.beta * j + f.gamma : i * j + f.gamma);

function termeGeneral(): ExerciceLM {
  for (;;) {
    const [p, n] = parmi([
      [2, 3],
      [3, 2],
      [3, 3],
      [2, 4],
      [3, 4],
    ]);
    const f: Formule = Math.random() < 0.75 ? { genre: "affine", alpha: entNonNul(-3, 3), beta: entNonNul(-3, 3), gamma: ent(-4, 4) } : { genre: "produit", alpha: 1, beta: 1, gamma: ent(-5, 3) };
    if (f.genre === "affine" && f.alpha === f.beta) continue;
    const M = Array.from({ length: p }, (_, i) => Array.from({ length: n }, (_, j) => valeurFormule(f, i + 1, j + 1)));
    return { ...vide, famille: "termeGeneral", M, formule: f };
  }
}

function systeme(): ExerciceLM {
  for (;;) {
    const A = Array.from({ length: 3 }, () => [ent(-6, 6), ent(-6, 6), ent(-6, 6)]);
    const b = [ent(-12, 12), ent(-12, 12), ent(-12, 12)];
    if (A.some((l) => l.filter((x) => x !== 0).length < 2)) continue;
    if (A.flat().filter((x) => x === 0).length !== 1 && A.flat().filter((x) => x === 0).length !== 2) continue;
    if (b.filter((x) => x === 0).length > 1) continue;
    // Écriture : au moins deux équations « en désordre » (un terme passé à droite ou la constante à gauche, ordre mélangé).
    const ecriture: TermePlace[][] = A.map((l, i) => {
      const termes = [0, 1, 2, 3].filter((k) => (k < 3 ? l[k] !== 0 : b[i] !== 0));
      const desordre = i < 2 || Math.random() < 0.5;
      if (!desordre) return termes.map((k) => ({ k, gauche: k < 3 }));
      for (;;) {
        const places = melanger(termes).map((k) => ({ k, gauche: Math.random() < 0.55 }));
        const canonique = places.every((x) => x.gauche === x.k < 3) && places.filter((x) => x.k < 3).every((x, m, t) => m === 0 || t[m - 1].k < x.k);
        if (!canonique && places.some((x) => x.gauche) && places.some((x) => !x.gauche)) return places;
      }
    });
    return { ...vide, famille: "systeme", A, b, ecriture };
  }
}

export function construire(f: FamilleLM): ExerciceLM {
  return f === "genre" ? genre() : f === "termeGeneral" ? termeGeneral() : systeme();
}
export const construireAvecVarianteId = (id: string): ExerciceLM => construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "genre") as FamilleLM);
export const genererExerciceLM = (): ExerciceLM => construire(selonPoids<FamilleLM>(["genre", "termeGeneral", "systeme"], [30, 30, 40]));
