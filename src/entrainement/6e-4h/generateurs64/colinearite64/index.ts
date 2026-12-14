/**
 * `64gen38` — « Vecteurs colinéaires, points alignés » (6e (4h), « Calcul vectoriel dans l'espace » ; chantier GÉNÉRATEURS B
 * du 14/12/2026). COPIE SÉPARÉE de `56gen136` (5e (6h)) réduite aux familles du manuel 4h : synthèse 3 (3.4, vecteurs
 * colinéaires, points alignés), exercices 5 a (E, M, C alignés dans un cube) et 10 a (valeur de m pour que AB et CD soient
 * colinéaires, m dans une coordonnée de B).
 * - Gardées : `vecteurs`, `alignes`, `parametre` (libellé « colinéaires », comme le manuel, au lieu de « parallèles »).
 * - Retirée : `directeur` (vecteur directeur d'une droite) — le manuel 4h ne parle pas de vecteur directeur.
 * Les 56gen d'origine ne changent pas.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) composantes des vecteurs ; (2) chercher k tel que v = k·u : le MÊME rapport pour les TROIS
 *   composantes (3.4) — trois points A, B, C distincts sont alignés si AC = k·AB (3.4) ; (3) paramètre : k se lit sur
 *   deux composantes connues, puis l'inconnue sur la troisième.
 * - Pièges propres à l'espace : conclure sur deux composantes seulement (la troisième ne suit pas — cas tiré une fois
 *   sur deux quand les vecteurs ne sont pas colinéaires) ; rapport pris à l'envers (k = 1⁄k) ; signe ; un vecteur
 *   vecteur « presque » colinéaire (la cote change).
 * - Écrans : `vecteurs` 3 (AB, CD, k ou « n'existe pas ») ; `alignes` 3 (AB, AC, k ou « n'existe pas ») ; `parametre` 3
 *   (CD, k, m). L'existence de k se choisit par « N'existe pas ⁄
 *   Existe » (comme 5gen4) : le nombre d'écrans ne trahit pas le verdict, tiré une fois sur deux.
 * - Aides : 1) la définition ; 2) posée pour l'instance (premier rapport) — jamais le verdict.
 */
import type { V3 } from "../../../5e-6h/generateurs56/communVectorielle";
import { add, entNonNul, mul, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../../../5e-6h/generateurs56/communVectorielle";

export type FamilleCO = "vecteurs" | "alignes" | "parametre";
export const CATALOGUE_VARIANTES: { id: FamilleCO; label: string }[] = [
  { id: "vecteurs", label: "Deux vecteurs sont-ils colinéaires ?" },
  { id: "alignes", label: "Trois points sont-ils alignés ?" },
  { id: "parametre", label: "Paramètre pour que deux vecteurs soient colinéaires" },
];

export interface ExerciceCO {
  famille: FamilleCO;
  A: V3;
  B: V3;
  C: V3;
  D: V3;
  /** k attendu (`null` : pas colinéaires). */
  k: number | null;
  /** Paramètre : axe de l'inconnue (0, 1, 2) et valeur de m. */
  axe: number;
  m: number;
}

const K_ENTIERS = [2, 3, -1, -2, -3];
const K_DEMIS = [0.5, -0.5, 1.5, -1.5];

/** u (non nul, au plus une composante nulle) et v = k·u, ou v « presque » colinéaire (une composante décalée). */
function paire(colineaires: boolean): { u: V3; v: V3; k: number | null } {
  const demi = Math.random() < 0.35;
  const k = demi ? parmi(K_DEMIS) : parmi(K_ENTIERS);
  const u = demi ? mul(vecteurAleatoire(2, 1), 2) : vecteurAleatoire(3, 1);
  const v = mul(u, k);
  if (colineaires) return { u, v, k };
  // Piège : x et y proportionnels, la cote (z) ne suit pas — une fois sur deux ; sinon une autre composante.
  const i = Math.random() < 0.5 ? 2 : parmi([0, 1]);
  const t = [v.x, v.y, v.z];
  t[i] += entNonNul(-2, 2);
  return { u, v: v3(t[0], t[1], t[2]), k: null };
}

function construire(famille: FamilleCO): ExerciceCO {
  const A = pointAleatoire(4);
  if (famille === "vecteurs" || famille === "alignes") {
    const col = Math.random() < 0.5;
    const { u, v, k } = paire(col);
    if (famille === "vecteurs") {
      const C = pointAleatoire(4);
      return { famille, A, B: add(A, u), C, D: add(C, v), k, axe: 0, m: 0 };
    }
    return { famille, A, B: add(A, u), C: add(A, v), D: A, k, axe: 0, m: 0 };
  }
  {
    // parametre — AB = k·CD : deux composantes de AB connues, la troisième contient m (manuel 4h, ex. 10 a : B(−3 ; m ; 1)).
    let { u: cd, k } = paire(true);
    if (cd.x === 0 || cd.z === 0 || cd.y === 0) cd = v3(cd.x || 1, cd.y || -2, cd.z || 3);
    const C = pointAleatoire(4);
    const D = add(C, cd);
    const ab = mul(cd, k!);
    const axe = parmi([0, 1, 2]);
    const B = add(A, ab);
    const m = [B.x, B.y, B.z][axe];
    return { famille, A, B, C, D, k, axe, m };
  }
}

export function construireAvecVarianteId(id: string): ExerciceCO {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "vecteurs") as FamilleCO);
}
export function genererExerciceCO(): ExerciceCO {
  return construire(selonPoids<FamilleCO>(["vecteurs", "alignes", "parametre"], [35, 35, 30]));
}

export const AB = (e: ExerciceCO) => sub(e.B, e.A);
export const CD = (e: ExerciceCO) => sub(e.D, e.C);
export const AC = (e: ExerciceCO) => sub(e.C, e.A);
