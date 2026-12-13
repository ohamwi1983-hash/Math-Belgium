/**
 * `56gen136` — « Vecteurs colinéaires, points alignés » (5e (6h), « Géométrie vectorielle du plan et de l'espace »,
 * colinéarité ; manuel : 10.7, 10.8 (1), exercices 3 a et 20 a). COPIE 3D de 4e gen24 « Colinéarité » (deux vecteurs,
 * trois points alignés, paramètre) et de gen129 « Vecteurs directeurs » (vecteur directeur d'une droite AB) : vecteurs à
 * trois composantes. Chantier GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) composantes des vecteurs ; (2) chercher k tel que v = k·u : le MÊME rapport pour les TROIS
 *   composantes (10.7) — trois points A, B, C distincts sont alignés si AC = k·AB (10.8) ; (3) paramètre : k se lit sur
 *   deux composantes connues, puis l'inconnue sur la troisième.
 * - Pièges propres à l'espace : conclure sur deux composantes seulement (la troisième ne suit pas — cas tiré une fois
 *   sur deux quand les vecteurs ne sont pas colinéaires) ; rapport pris à l'envers (k = 1⁄k) ; signe ; un vecteur
 *   directeur « presque » colinéaire (la cote change).
 * - Écrans : `vecteurs` 3 (AB, CD, k ou « n'existe pas ») ; `alignes` 3 (AB, AC, k ou « n'existe pas ») ; `parametre` 3
 *   (CD, k, m) ; `directeur` 2 (AB, choix du vecteur directeur). L'existence de k se choisit par « N'existe pas ⁄
 *   Existe » (comme 5gen4) : le nombre d'écrans ne trahit pas le verdict, tiré une fois sur deux.
 * - Aides : 1) la définition ; 2) posée pour l'instance (premier rapport) — jamais le verdict.
 */
import type { V3 } from "../communVectorielle";
import { add, cross, egauxV, entNonNul, estNul, melanger, mul, parmi, pointAleatoire, selonPoids, sub, v3, vecteurAleatoire } from "../communVectorielle";

export type FamilleCO = "vecteurs" | "alignes" | "parametre" | "directeur";
export const CATALOGUE_VARIANTES: { id: FamilleCO; label: string }[] = [
  { id: "vecteurs", label: "Deux vecteurs sont-ils colinéaires ?" },
  { id: "alignes", label: "Trois points sont-ils alignés ?" },
  { id: "parametre", label: "Paramètre pour que deux vecteurs soient parallèles" },
  { id: "directeur", label: "Vecteur directeur d'une droite" },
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
  /** Directeur : options (vecteurs) et indice de la bonne. */
  options: V3[];
  bonne: number;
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
      return { famille, A, B: add(A, u), C, D: add(C, v), k, axe: 0, m: 0, options: [], bonne: 0 };
    }
    return { famille, A, B: add(A, u), C: add(A, v), D: A, k, axe: 0, m: 0, options: [], bonne: 0 };
  }
  if (famille === "parametre") {
    // AB = k·CD : deux composantes de AB connues, la troisième contient m (exercice 20 a : B(−3 ; m ; 1)).
    let { u: cd, k } = paire(true);
    if (cd.x === 0 || cd.z === 0 || cd.y === 0) cd = v3(cd.x || 1, cd.y || -2, cd.z || 3);
    const C = pointAleatoire(4);
    const D = add(C, cd);
    const ab = mul(cd, k!);
    const axe = parmi([0, 1, 2]);
    const B = add(A, ab);
    const m = [B.x, B.y, B.z][axe];
    return { famille, A, B, C, D, k, axe, m, options: [], bonne: 0 };
  }
  // directeur
  const u = vecteurAleatoire(3, 1);
  const B = add(A, u);
  const k = parmi([2, -2, 3, -1, -3]);
  const bon = mul(u, k);
  const leurres: V3[] = [];
  const t = [bon.x, bon.y, bon.z];
  const z = [...t];
  z[2] += parmi([1, -1, 2]);
  leurres.push(v3(z[0], z[1], z[2]));
  const ech = [...t];
  const [i, j] = parmi([[0, 1], [1, 2], [0, 2]]);
  [ech[i], ech[j]] = [ech[j], ech[i]];
  if (ech[i] !== t[i]) leurres.push(v3(ech[0], ech[1], ech[2]));
  const sig = [...t];
  const s = [0, 1, 2].find((q) => sig[q] !== 0)!;
  sig[s] = -sig[s];
  leurres.push(v3(sig[0], sig[1], sig[2]));
  const autre = [u.x, u.y, u.z].map((c, q) => (q === 0 ? c + 1 : c));
  leurres.push(v3(autre[0], autre[1], autre[2]));
  const valables = leurres.filter((w, q) => !estNul(cross(w, u)) && !estNul(w) && leurres.findIndex((x) => egauxV(x, w)) === q);
  const options = melanger([bon, ...valables.slice(0, 3)]);
  return { famille, A, B, C: A, D: A, k, axe: 0, m: 0, options, bonne: options.indexOf(bon) };
}

export function construireAvecVarianteId(id: string): ExerciceCO {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "vecteurs") as FamilleCO);
}
export function genererExerciceCO(): ExerciceCO {
  return construire(selonPoids<FamilleCO>(["vecteurs", "alignes", "parametre", "directeur"], [30, 30, 25, 15]));
}

export const AB = (e: ExerciceCO) => sub(e.B, e.A);
export const CD = (e: ExerciceCO) => sub(e.D, e.C);
export const AC = (e: ExerciceCO) => sub(e.C, e.A);
