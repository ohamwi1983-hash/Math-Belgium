// Copie 6e (4h) de `5e-6h/generateurs56/equationsDroite3D/index.ts` (64gen43 ← 56gen153, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
/**
 * `64gen43` — « Équations d'une droite de l'espace » (6e (4h), « Géométrie analytique de l'espace », équations d'une droite ;
 * manuel 4h : synthèses 1 et 2 (vecteur directeur 4.1 ; équation vectorielle, équations paramétriques, équations
 * cartésiennes canoniques, cas d'une composante nulle), exercices 1 c, 2, 3 a–b, 10 séries 1 à 3). Copie de 56gen153
 * (5e (6h)). Paramètres du manuel : r pour une droite donnée par un point et un vecteur directeur, k pour la droite AB
 * définie par deux points (« AB ≡ x = x_A + k(x_B − x_A) … »), jamais λ (`commun64/parametresManuel64.ts` du chantier B pour r, `commun64/parametresDroiteK64.ts` pour k).
 *
 * Familles :
 * - `pointVecteur` GARDÉE (ex. 10 série 1 a, série 3 b) ; `deuxPoints` GARDÉE (ex. 2, 10 séries 2 et 3 c ; paramètre k) ;
 *   `composanteNulle` GARDÉE (ex. 1 c, 2 b, 10 série 1 c–e : droites parallèles à un axe) — tirages identiques à 56gen153 ;
 * - `droiteParallele` AJOUTÉE par petit ajustement de `pointVecteur` (ex. 10 série 1 b : « parallèle à la droite
 *   d′ ≡ (x − 1)/3 = (y + 2)/5 = z + 1 ») : le vecteur directeur se LIT sur les équations cartésiennes de d′ ;
 * - `pointDeDroite` AJUSTÉE à partir de `appartient` (RETIRÉE : « P appartient-il à d ? » n'est demandé par aucun exercice
 *   du manuel 4h) pour coller à l'ex. 3 a–b (« calculer les coordonnées du point de d d'abscisse −3 ») : même premier écran
 *   (la valeur du paramètre, lue sur une coordonnée), puis les coordonnées du point au lieu du verdict ; d donnée par des
 *   équations paramétriques (ex. 3 a) ou cartésiennes (ex. 3 b : la valeur commune des trois rapports est r).
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un vecteur directeur (donné, lu sur une droite parallèle, ou AB = B − A) ; (2) équation vectorielle
 *   AP = r·u, traduite composante par composante → système d'équations paramétriques x = x_A + r·x_u… ; (3) on élimine r :
 *   trois rapports égaux (x − x_A)/x_u = (y − y_A)/y_u = (z − z_A)/z_u — DEUX équations ; une composante nulle donne une
 *   coordonnée FIXE ; (4) point de coordonnée donnée : la valeur de r, puis les deux autres coordonnées.
 * - Pièges : (1) B − A pris à l'envers (accepté : c'est aussi un vecteur directeur) ; coordonnées du point de d′ prises pour
 *   un vecteur directeur ; (2) point et vecteur échangés, signes ; (3) division par une composante nulle, une seule équation
 *   pour une droite, dénominateurs dans le désordre ; (4) signe de r, rapport pris à l'envers.
 * - Écrans : `pointVecteur` 2 (paramétriques, cartésiennes) ; `deuxPoints` 3 (vecteur directeur, paramétriques,
 *   cartésiennes) ; `composanteNulle` 2 ; `droiteParallele` 3 (vecteur directeur, paramétriques, cartésiennes) ;
 *   `pointDeDroite` 2 (r, puis le point).
 * - Aides : 1) la règle du cours ; 2) posée pour l'instance — jamais l'équation ni le point attendus.
 * - Vérification : paramétriques justes pour N'IMPORTE QUEL point de la droite et N'IMPORTE QUEL multiple non nul du
 *   vecteur (paramètre r, k, t… au choix) ; cartésiennes : chaque équation est celle d'un plan qui contient la droite, les
 *   deux non proportionnelles ; vecteur directeur : tout multiple non nul.
 */
import type { DroiteE, V3 } from "../../../5e-6h/generateurs56/communAnalytique";
import { add, colineaires, mul, nbZeros, parmi, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../../../5e-6h/generateurs56/communAnalytique";

export type FamilleED64 = "pointVecteur" | "deuxPoints" | "composanteNulle" | "droiteParallele" | "pointDeDroite";
export const CATALOGUE_VARIANTES: { id: FamilleED64; label: string }[] = [
  { id: "pointVecteur", label: "Droite donnée par un point et un vecteur directeur" },
  { id: "deuxPoints", label: "Droite donnée par deux points" },
  { id: "composanteNulle", label: "Vecteur directeur avec une ou deux composantes nulles" },
  { id: "droiteParallele", label: "Droite parallèle à une droite donnée" },
  { id: "pointDeDroite", label: "Point d'une droite dont on connaît une coordonnée" },
];

export interface ExerciceED64 {
  famille: FamilleED64;
  dr: DroiteE;
  /** Second point (`deuxPoints`) ; point de la droite parallèle d′ (`droiteParallele`). */
  B: V3;
  /** `pointDeDroite` : point cherché P = A + r·u, valeur de r, coordonnée donnée (0 : x, 1 : y, 2 : z), forme de d. */
  P: V3;
  r: number;
  coordonnee: number;
  forme: "param" | "cart";
}

function construire(famille: FamilleED64): ExerciceED64 {
  const A = pointAleatoire(5);
  const vide = v3(0, 0, 0);
  const base = { B: vide, P: vide, r: 0, coordonnee: 0, forme: "param" as const };
  if (famille === "pointVecteur") return { ...base, famille, dr: { A, u: vecteurEntier(4, 0) } };
  if (famille === "deuxPoints") {
    for (;;) {
      const B = pointAleatoire(5);
      const u = sub(B, A);
      if (nbZeros(u) === 0 && Math.max(Math.abs(u.x), Math.abs(u.y), Math.abs(u.z)) <= 7) return { ...base, famille, dr: { A, u }, B };
    }
  }
  if (famille === "composanteNulle") {
    const deux = Math.random() < 1 / 3;
    return { ...base, famille, dr: { A, u: vecteurEntier(4, deux ? 2 : 1, deux ? 2 : 1) } };
  }
  if (famille === "droiteParallele") {
    // d′ : un autre point B (hors de d) et le même vecteur directeur, donnée par ses équations cartésiennes canoniques.
    const u = vecteurEntier(4, 0);
    for (;;) {
      const B = pointAleatoire(4);
      if (!colineaires(sub(B, A), u)) return { ...base, famille, dr: { A, u }, B };
    }
  }
  // pointDeDroite : P = A + r·u ; la coordonnée donnée se lit sur une composante non nulle (aucune ici).
  const u = vecteurEntier(4, 0);
  const r = parmi([-3, -2, -1, 2, 3]);
  const forme = Math.random() < 0.5 ? "param" : "cart";
  const coordonnee = parmi([0, 1, 2]);
  return { ...base, famille, dr: { A, u }, P: add(A, mul(u, r)), r, coordonnee, forme };
}

export function construireAvecVarianteId(id: string): ExerciceED64 {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointVecteur") as FamilleED64);
}
export function genererExerciceED64(): ExerciceED64 {
  return construire(selonPoids<FamilleED64>(["pointVecteur", "deuxPoints", "composanteNulle", "droiteParallele", "pointDeDroite"], [20, 25, 20, 15, 20]));
}
