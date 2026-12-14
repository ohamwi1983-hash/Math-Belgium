/**
 * `56gen175` — « Détective d'erreurs : géométrie analytique de l'espace » (5e (6h), fin du chapitre, processus 3
 * TRANSFÉRER ; décision du professeur du 14/12/2026 : un détective par chapitre). NOUVEAU (chantier GÉNÉRATEURS B), sur la
 * mécanique des détectives 5e (6h) (56gen94, 56gen117) : copie d'élève numérotée, UNE ligne fausse (les suivantes en
 * découlent), l'élève la désigne, dit le type d'erreur, refait le calcul.
 *
 * DÉCOMPOSITION
 * - Raisonnement : 1) contrôler les lignes une à une (la règle employée est-elle juste ?) : la PREMIÈRE ligne fausse ;
 *   2) nommer l'erreur (règle du cours mal appliquée) ; 3) reprendre la résolution à partir de cette ligne.
 * - Erreurs couvertes (une par variante, les deux moitiés du chapitre) : vecteur normal pris pour un vecteur directeur
 *   du plan ; (a ; b ; c) d'un plan pris pour un point du plan ; élimination des paramètres qui reprend deux fois le même
 *   groupe d'équations (piège de la synthèse 7) ; distance point–plan sans valeur absolue ; sans la racine ; Sarrus avec
 *   les produits montants ajoutés ; cofacteurs sans (−1)^(i+j) ; Gauss : opération appliquée à la seule partie gauche ;
 *   « 0z = 0 » conclu impossible ; règle de Cramer appliquée alors que |A| = 0.
 * - Pièges : signaler une ligne qui DÉCOULE de l'erreur (son calcul est juste) ; corriger la ligne sans reprendre la suite.
 * - Écrans : 3 (ligne fausse — choix —, erreur — choix parmi quatre descriptions —, correction : nombre, triplet,
 *   équation de plan ou choix selon la variante).
 * - Aides : 1) méthode de contrôle ⁄ « refais la ligne sans regarder » ; 2) règle employée par chaque ligne ⁄ règle juste
 *   du cours ⁄ calcul posé.
 * - Vérification : choix (une tentative) ; correction exacte (rationnels), équation à un facteur près.
 * Niveau CONSTANT par variante (`sansCharge`), position de la ligne fausse (0 ou 1 ligne de données avant) tirée EN
 * DERNIER, jamais dans `forme`.
 */
import { ent, entNonNul, melanger, parmi } from "../communSystemes";

export type VarianteDA =
  | "normalDirecteur"
  | "pointNormal"
  | "elimination"
  | "distanceAbsolue"
  | "distanceRacine"
  | "sarrusSigne"
  | "cofacteurSigne"
  | "gaussIndependant"
  | "zeroImpossible"
  | "cramerNul";

export const CATALOGUE_VARIANTES: { id: VarianteDA; label: string }[] = [
  { id: "normalDirecteur", label: "Vecteur normal pris pour un vecteur directeur du plan" },
  { id: "pointNormal", label: "(a ; b ; c) pris pour un point du plan" },
  { id: "elimination", label: "Élimination : deux fois le même groupe d'équations" },
  { id: "distanceAbsolue", label: "Distance point–plan sans valeur absolue" },
  { id: "distanceRacine", label: "Distance point–plan sans la racine carrée" },
  { id: "sarrusSigne", label: "Sarrus : produits montants ajoutés" },
  { id: "cofacteurSigne", label: "Cofacteurs sans le signe (−1)^(i+j)" },
  { id: "gaussIndependant", label: "Gauss : terme indépendant oublié" },
  { id: "zeroImpossible", label: "« 0z = 0 » conclu impossible" },
  { id: "cramerNul", label: "Règle de Cramer appliquée avec |A| = 0" },
];

/** Normales à norme entière (a² + b² + c² carré parfait). */
export const NORMALES_ENTIERES: number[][] = [
  [1, 2, 2],
  [2, 3, 6],
  [1, 4, 8],
  [4, 4, 7],
  [2, 1, 2],
  [6, 2, 3],
  [8, 4, 1],
];

export interface ExerciceDA {
  variante: VarianteDA;
  /** Données numériques propres à la variante (voir `modele.ts`). */
  n: number[];
  P: number[];
  d: number;
  k: number;
  M: number[][];
  /** Une ligne de données correcte avant la ligne fausse (0 ou 1). */
  av: number;
  options: VarianteDA[];
  ordreCorrection: number[];
}

const signes = (v: number[]) => v.map((x) => (Math.random() < 0.5 ? -x : x));
const ligneAlea = (m = 4) => [entNonNul(-m, m), ent(-m, m), ent(-m, m)];

export function construire(variante: VarianteDA): ExerciceDA {
  const base: Omit<ExerciceDA, "av" | "options" | "ordreCorrection"> = { variante, n: [], P: [], d: 0, k: 0, M: [] };
  switch (variante) {
    case "normalDirecteur": {
      base.n = signes([entNonNul(1, 4), entNonNul(1, 4), entNonNul(1, 4)]);
      base.k = parmi([-2, 2, 3, -1]);
      base.d = ent(-9, 9);
      base.P = [ent(-4, 4), ent(-4, 4), ent(-4, 4)];
      break;
    }
    case "pointNormal":
    case "distanceAbsolue":
    case "distanceRacine": {
      for (;;) {
        const n = signes(parmi(NORMALES_ENTIERES));
        const P = [ent(-5, 5), ent(-5, 5), ent(-5, 5)];
        const d = ent(-12, 12);
        const num = n[0] * P[0] + n[1] * P[1] + n[2] * P[2] - d;
        if (num === 0) continue;
        if (variante === "distanceAbsolue" && num > 0) continue;
        if (variante === "pointNormal" && P.every((x, i) => x === n[i])) continue;
        Object.assign(base, { n, P, d });
        break;
      }
      break;
    }
    case "elimination": {
      for (;;) {
        const u = ligneAlea(3);
        const v = ligneAlea(3);
        const c = u[1] * v[0] - u[0] * v[1];
        const nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (c === 0 || nn.some((x) => x === 0) || u[1] === 0) continue;
        base.M = [u, v];
        base.P = [ent(-4, 4), ent(-4, 4), ent(-4, 4)];
        base.k = parmi([-1, 2, -2]);
        break;
      }
      break;
    }
    case "sarrusSigne":
    case "cofacteurSigne": {
      for (;;) {
        const M = [ligneAlea(5), ligneAlea(5), ligneAlea(5)].map((l) => l.map((x) => (x === 0 ? 1 : x)));
        const desc = M[0][0] * M[1][1] * M[2][2] + M[0][1] * M[1][2] * M[2][0] + M[0][2] * M[1][0] * M[2][1];
        const mont = M[2][0] * M[1][1] * M[0][2] + M[2][1] * M[1][2] * M[0][0] + M[2][2] * M[1][0] * M[0][1];
        const m12 = M[1][0] * M[2][2] - M[2][0] * M[1][2];
        if (mont === 0 || desc - mont === 0 || Math.abs(desc) > 120 || Math.abs(mont) > 120) continue;
        if (variante === "cofacteurSigne" && M[0][1] * m12 === 0) continue;
        base.M = M;
        break;
      }
      break;
    }
    case "gaussIndependant": {
      for (;;) {
        const s = [ent(-3, 3), ent(-3, 3), ent(-3, 3)];
        const A = [[entNonNul(1, 3), ent(-3, 3), ent(-3, 3)], [entNonNul(-4, 4), ent(-4, 4), ent(-4, 4)], [entNonNul(-4, 4), ent(-4, 4), ent(-4, 4)]];
        const b = A.map((l) => l.reduce((t, x, j) => t + x * s[j], 0));
        const M = A.map((l, i) => [...l, b[i]]);
        // Pivots non nuls, deux termes indépendants qui changent vraiment, nombres raisonnables.
        const g1 = M[0][0];
        const a2 = M[1][0];
        const L2 = M[1].map((x, j) => g1 * x - a2 * M[0][j]);
        const a3 = M[2][0];
        const L3 = M[2].map((x, j) => g1 * x - a3 * M[0][j]);
        if (L2[1] === 0 || L3[1] === 0 || M[0][3] === 0 || L2[3] === M[1][3]) continue;
        const L3b = L3.map((x, j) => L2[1] * x - L3[1] * L2[j]);
        if (L3b[2] === 0 || [...L2, ...L3, ...L3b].some((x) => Math.abs(x) > 80)) continue;
        base.M = M;
        base.P = s;
        break;
      }
      break;
    }
    case "zeroImpossible": {
      for (;;) {
        const L1 = [entNonNul(1, 3), ent(-3, 3), ent(-3, 3)];
        const L2 = [0, entNonNul(-4, 4), ent(-4, 4)];
        const b1 = ent(-8, 8);
        const b2 = ent(-8, 8);
        if (L2[2] === 0 && L1[2] === 0) continue;
        base.M = [
          [...L1, b1],
          [...L2, b2],
          [0, 0, 0, 0],
        ];
        break;
      }
      break;
    }
    case "cramerNul": {
      const a = [entNonNul(-5, 5), entNonNul(-5, 5)];
      const k = parmi([-3, -2, 2, 3]);
      const c = ent(-8, 8);
      base.M = [
        [a[0], a[1], c],
        [k * a[0], k * a[1], k * c],
      ];
      break;
    }
  }
  const leurres = melanger(CATALOGUE_VARIANTES.map((c) => c.id).filter((x) => x !== variante)).slice(0, 3);
  return { ...base, options: melanger([variante, ...leurres]), ordreCorrection: melanger([0, 1, 2, 3]), av: ent(0, 1) };
}

export const construireAvecVarianteId = (id: string): ExerciceDA => construire(CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? parmi(CATALOGUE_VARIANTES).id);
export const genererExerciceDA = (): ExerciceDA => construire(parmi(CATALOGUE_VARIANTES).id);
