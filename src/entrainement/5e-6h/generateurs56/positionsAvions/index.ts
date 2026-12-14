/**
 * `56gen142` — « Avions et drone : vecteurs-positions » (5e (6h), « Géométrie vectorielle du plan et de l'espace »,
 * composantes et norme en contexte ; manuel : exploration 4 — deux avions repérés depuis la tour de contrôle — et
 * exploration 8 e). COPIE 3D de 4e gen86 « Déplacements successifs » (somme de déplacements, distance au départ). Chantier
 * GÉNÉRATEURS A du 13/12/2026.
 *
 * DÉCOMPOSITION
 * - Raisonnement : un repère orthonormé lié au sol (x vers l'est, y vers le nord, z = altitude), une même unité pour les
 *   trois axes ; position = vecteur-position (composantes) ; vecteur d'un avion à l'autre = différence des positions ;
 *   déplacements successifs = somme des vecteurs ; distance = norme.
 * - Pièges propres au contexte : altitude en mètres mélangée aux kilomètres (700 m = 0,7 km), ouest ⁄ sud = composante
 *   négative, vecteur pris dans le mauvais sens (du second au premier), descente oubliée, distance « à plat » (sans la
 *   différence d'altitude).
 * - Écrans : `avions` 3 (position du premier avion en km, vecteur du premier au second, distance arrondie au mètre — en
 *   km avec trois décimales) ; `drone` 2 (position finale, distance à la base au mètre près).
 * - Aides : 1) la règle ; 2) posée pour l'instance.
 * - Vérification : composantes exactes (décimaux) ; distance arrondie : écart toléré d'une demi-unité du dernier chiffre.
 */
import type { V3 } from "../communVectorielle";
import { add, ent, entNonNul, parmi, selonPoids, v3 } from "../communVectorielle";

export type FamilleAV = "avions" | "drone";
export const CATALOGUE_VARIANTES: { id: FamilleAV; label: string }[] = [
  { id: "avions", label: "Deux avions repérés depuis la tour de contrôle" },
  { id: "drone", label: "Les déplacements successifs d'un drone" },
];

/** Un déplacement du drone (en m) : direction et longueur. */
export interface Deplacement {
  dir: "est" | "ouest" | "nord" | "sud" | "monte" | "descend";
  longueur: number;
}

export interface ExerciceAV {
  famille: FamilleAV;
  /** Avions : positions en km (x est, y nord, z altitude). */
  P1: V3;
  P2: V3;
  /** Drone : déplacements (m) et position finale. */
  deplacements: Deplacement[];
  fin: V3;
}

export const vecteurDeplacement = (d: Deplacement): V3 => {
  switch (d.dir) {
    case "est":
      return v3(d.longueur, 0, 0);
    case "ouest":
      return v3(-d.longueur, 0, 0);
    case "nord":
      return v3(0, d.longueur, 0);
    case "sud":
      return v3(0, -d.longueur, 0);
    case "monte":
      return v3(0, 0, d.longueur);
    case "descend":
      return v3(0, 0, -d.longueur);
  }
};

function construire(famille: FamilleAV): ExerciceAV {
  if (famille === "avions") {
    // Altitudes en centaines de mètres (700 m = 0,7 km), positions horizontales en km (signes variés).
    for (;;) {
      const P1 = v3(entNonNul(-8, 8), entNonNul(-8, 8), ent(3, 60) / 10);
      const P2 = v3(entNonNul(-8, 8), entNonNul(-8, 8), ent(3, 80) / 10);
      if (P1.z === P2.z || (P1.x === P2.x && P1.y === P2.y)) continue;
      return { famille, P1, P2, deplacements: [], fin: v3(0, 0, 0) };
    }
  }
  for (;;) {
    const deplacements: Deplacement[] = [{ dir: "monte", longueur: ent(5, 15) * 10 }];
    const horizontaux = [parmi<Deplacement["dir"]>(["est", "ouest"]), parmi<Deplacement["dir"]>(["nord", "sud"])];
    for (const d of horizontaux) deplacements.push({ dir: d, longueur: ent(2, 9) * 50 });
    deplacements.push({ dir: "descend", longueur: ent(1, 4) * 10 });
    deplacements.push({ dir: parmi<Deplacement["dir"]>(["est", "ouest", "nord", "sud"]), longueur: ent(1, 6) * 50 });
    const fin = deplacements.reduce((s, d) => add(s, vecteurDeplacement(d)), v3(0, 0, 0));
    if (fin.z <= 0 || (fin.x === 0 && fin.y === 0)) continue;
    return { famille, P1: v3(0, 0, 0), P2: v3(0, 0, 0), deplacements, fin };
  }
}

export function construireAvecVarianteId(id: string): ExerciceAV {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "avions") as FamilleAV);
}
export function genererExerciceAV(): ExerciceAV {
  return construire(selonPoids<FamilleAV>(["avions", "drone"], [55, 45]));
}
