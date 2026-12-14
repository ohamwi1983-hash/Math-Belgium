// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/volumesRevolution/index.ts` (64gen24, « Intégrales et primitives »).
/**
 * 64gen24 — « Volumes de révolution » (6e (4h), « Intégrales et primitives ») : copie de 6gen27, mêmes écrans (carré
 * développé, primitive, volume ; pour D : volume du paraboloïde, du cylindre, rapport), mêmes aides, même corrigé, même
 * papier. Familles gardées (synthèse 11 du manuel 4h : V = π∫ₐᵇ f(x)² dx) :
 * - A polynomiale — rotation d'une droite y = ax + b (cône, tronc de cône, cylindre) : ex. 24 a et c, ex. 34 ;
 * - A exponentielle — rotation de y = a·eˣ + b : ex. 38 b (terre-plein, y = 3e^{−0,95x}) ;
 * - D — paraboloïde y = k√x comparé à son cylindre : ex. 25 b (y = 1,5√x sur [0 ; 9]).
 * Retirées : A trigonométrique (cos²x linéarisé : pas au manuel 4h), B (parabole tournée entre ses racines : aucun
 * exercice) et C (rondelles entre deux courbes : la synthèse 11 ne fait que π∫f²). Leur code reste dans les fichiers
 * partagés de la 6e (6h) (non tirés ici).
 */
import type { ExerciceVolumesRevolution, FamilleVolumesRevolution } from "../../../../../6e-6h/core6e/volumesRevolution.types";
import { construireFamilleVolumeA, construireFamilleVolumeA_Exponentielle, construireFamilleVolumeA_Polynomiale, construireFamilleVolumeA_Trigonometrique } from "../../../../../6e-6h/generateurs6e/volumesRevolution/familleA";
import { construireFamilleVolumeB } from "../../../../../6e-6h/generateurs6e/volumesRevolution/familleB";
import { construireFamilleVolumeC } from "../../../../../6e-6h/generateurs6e/volumesRevolution/familleC";
import { construireFamilleVolumeD } from "../../../../../6e-6h/generateurs6e/volumesRevolution/familleD";

/**
 * Couche A (6e) — point d'entrée `6gen27` ("Volumes de révolution", chapitre 4). Tirage
 * ÉQUIPROBABLE de la famille (A à D) — voir en-tête de chaque `familleX.ts` pour la construction
 * détaillée et le contrat de réutilisation de 6gen23/6gen26.
 */

export { construireFamilleVolumeA, construireFamilleVolumeA_Exponentielle, construireFamilleVolumeA_Polynomiale, construireFamilleVolumeA_Trigonometrique, construireFamilleVolumeB, construireFamilleVolumeC, construireFamilleVolumeD };

export type IdVarianteVolumesRevolution = "A_polynomiale" | "A_exponentielle" | "A_trigonometrique" | "B" | "C" | "D";

/** Catalogue de variantes `{id,label}` + `construireAvecVarianteId` — convention permanente
 * (CLAUDE.md). Les familles B/C/D n'ont qu'un seul constructeur (pas de sous-type interne). */
export const CATALOGUE_VARIANTES: { id: IdVarianteVolumesRevolution; label: string }[] = [
  { id: "A_polynomiale", label: "A — Volume par rotation, polynomiale" },
  { id: "A_exponentielle", label: "A — Volume par rotation, exponentielle" },
  { id: "D", label: "D — Comparaison à un cylindre englobant" },
];

export function construireAvecVarianteId(id: IdVarianteVolumesRevolution): ExerciceVolumesRevolution {
  switch (id) {
    case "A_polynomiale":
      return construireFamilleVolumeA_Polynomiale();
    case "A_exponentielle":
      return construireFamilleVolumeA_Exponentielle();
    case "A_trigonometrique":
      return construireFamilleVolumeA_Trigonometrique();
    case "B":
      return construireFamilleVolumeB();
    case "C":
      return construireFamilleVolumeC();
    case "D":
      return construireFamilleVolumeD();
  }
}

/** 6e (4h) : familles A (polynomiale ou exponentielle, une chance sur deux) et D seulement. */
const FAMILLES: FamilleVolumesRevolution[] = ["A", "D"];

const CONSTRUCTEURS_PAR_FAMILLE: Partial<Record<FamilleVolumesRevolution, () => ExerciceVolumesRevolution>> = {
  A: () => (Math.random() < 0.5 ? construireFamilleVolumeA_Polynomiale() : construireFamilleVolumeA_Exponentielle()),
  D: construireFamilleVolumeD,
};

/** Tirage à 1 niveau pour la famille (équiprobable), 2 niveaux pour A (`construireFamilleVolumeA`
 * tire son propre type de courbe équiprobable) — jamais un tirage uniforme direct parmi les 6
 * entrées de `CATALOGUE_VARIANTES` (biaiserait A, qui a 3 sous-types, contre B/C/D qui n'en ont
 * aucun). */
export function genererExerciceVolumesRevolution(): ExerciceVolumesRevolution {
  const famille = FAMILLES[Math.floor(Math.random() * FAMILLES.length)];
  return CONSTRUCTEURS_PAR_FAMILLE[famille]!();
}
