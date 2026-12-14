/**
 * `56gen153` — « Équations d'une droite de l'espace » (5e (6h), « Géométrie analytique de l'espace », droites ; manuel :
 * synthèses 1 à 3, exploration 2 e, exercice 7 série 1). COPIE 3D de 4e gen42 « Équation d'une droite » (donnée → formes
 * de l'équation) : un point et un vecteur directeur à TROIS composantes, équations paramétriques et cartésiennes de
 * l'espace. Chantier GÉNÉRATEURS A du 14/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : (1) un vecteur directeur (donné, ou AB = B − A) ; (2) équation vectorielle AP = λ·u, traduite
 *   composante par composante → système d'équations paramétriques x = x_A + λx_u… ; (3) on élimine λ : trois rapports
 *   égaux (x − x_A)/x_u = (y − y_A)/y_u = (z − z_A)/z_u — DEUX équations ; une composante nulle donne une coordonnée
 *   FIXE (synth. 3, cas 2 et 3) ; (4) appartenance d'un point : une valeur de λ qui convienne aux TROIS équations.
 * - Pièges (rattachés à leur étape) : (1) B − A pris à l'envers (accepté : c'est aussi un vecteur directeur — seul le
 *   vecteur nul ou un vecteur non colinéaire est refusé) ; (2) point et vecteur échangés, signes ; (3) division par une
 *   composante nulle, une seule équation pour une droite, dénominateurs dans le désordre ; (4) conclure sur la première
 *   équation seulement (le λ trouvé doit vérifier les deux autres — non-appartenance tirée une fois sur deux).
 * - Écrans = sous-compétences : `pointVecteur` 2 (paramétriques, cartésiennes) ; `deuxPoints` 3 (vecteur directeur,
 *   paramétriques, cartésiennes) ; `composanteNulle` 2 (une ou deux composantes nulles, ex. 7 c–d) ; `appartient` 2 (λ par
 *   la première équation, puis verdict — un choix).
 * - Aides : 1) la règle du cours (formule générale) ; 2) posée pour l'instance (point et vecteur, forme du cas) — jamais
 *   l'équation attendue.
 * - Vérification : paramétriques justes pour N'IMPORTE QUEL point de la droite et N'IMPORTE QUEL multiple non nul du
 *   vecteur ; cartésiennes : chaque équation est celle d'un plan qui contient la droite, les deux non proportionnelles ;
 *   vecteur directeur : tout multiple non nul de AB.
 */
import type { DroiteE, V3 } from "../communAnalytique";
import { add, entNonNul, mul, nbZeros, parmi, pointAleatoire, selonPoids, sub, v3, vecteurEntier } from "../communAnalytique";

export type FamilleED = "pointVecteur" | "deuxPoints" | "composanteNulle" | "appartient";
export const CATALOGUE_VARIANTES: { id: FamilleED; label: string }[] = [
  { id: "pointVecteur", label: "Droite donnée par un point et un vecteur directeur" },
  { id: "deuxPoints", label: "Droite donnée par deux points" },
  { id: "composanteNulle", label: "Vecteur directeur avec une ou deux composantes nulles" },
  { id: "appartient", label: "Un point appartient-il à la droite ?" },
];

export interface ExerciceED {
  famille: FamilleED;
  dr: DroiteE;
  /** Second point (famille `deuxPoints`). */
  B: V3;
  /** Point à tester (famille `appartient`), λ de la première équation, verdict. */
  P: V3;
  lambda: number;
  appartient: boolean;
}

function construire(famille: FamilleED): ExerciceED {
  const A = pointAleatoire(5);
  const vide = v3(0, 0, 0);
  if (famille === "pointVecteur") return { famille, dr: { A, u: vecteurEntier(4, 0) }, B: vide, P: vide, lambda: 0, appartient: false };
  if (famille === "deuxPoints") {
    for (;;) {
      const B = pointAleatoire(5);
      const u = sub(B, A);
      if (nbZeros(u) === 0 && Math.max(Math.abs(u.x), Math.abs(u.y), Math.abs(u.z)) <= 7) return { famille, dr: { A, u }, B, P: vide, lambda: 0, appartient: false };
    }
  }
  if (famille === "composanteNulle") {
    const deux = Math.random() < 1 / 3;
    return { famille, dr: { A, u: vecteurEntier(4, deux ? 2 : 1, deux ? 2 : 1) }, B: vide, P: vide, lambda: 0, appartient: false };
  }
  // appartient : P = A + λ₀u (une fois sur deux), sinon une coordonnée autre que x décalée — λ se lit toujours sur x.
  const u = vecteurEntier(4, 0);
  const lambda = parmi([-3, -2, -1, 2, 3]);
  const appartient = Math.random() < 0.5;
  let P = add(A, mul(u, lambda));
  if (!appartient) {
    const d = entNonNul(-3, 3);
    P = Math.random() < 0.5 ? add(P, v3(0, d, 0)) : add(P, v3(0, 0, d));
  }
  return { famille, dr: { A, u }, B: vide, P, lambda, appartient };
}

export function construireAvecVarianteId(id: string): ExerciceED {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "pointVecteur") as FamilleED);
}
export function genererExerciceED(): ExerciceED {
  return construire(selonPoids<FamilleED>(["pointVecteur", "deuxPoints", "composanteNulle", "appartient"], [25, 30, 25, 20]));
}
