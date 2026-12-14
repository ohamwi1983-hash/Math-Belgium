// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/graphiqueDeriveeLogarithme/index.ts` (64gen10, « Fonctions exponentielles et logarithmes »).
/**
 * 64gen10 « Graphique de la fonction dérivée » — côté LOGARITHMES (copie de 6gen20), deux familles sur trois.
 *
 * Décomposition — ex. 28 du manuel 4h :
 * - `log-A` f(x) = k·log_a(x)/x (écrans de 6gen20 : f′ calculée, puis graphique de f′ choisi parmi quatre) — f₂ = ln x / x ;
 * - `log-C` f(x) = k·x·ln(x) (mêmes écrans) — f₄ = 2x·ln x.
 * Retirée : B (k·eˣ·ln x) — l'ex. 28 ne la propose pas (sa dérivée est calculée à l'ex. 25, générateur « Domaine et
 * dérivée » du chantier A).
 * Identifiants préfixés « log- » : le catalogue du générateur réunit les deux côtés (ids uniques).
 */
import type { ExerciceGraphiqueDeriveeLogarithme, FamilleGraphiqueDeriveeLogarithme } from "../../core6e/graphiqueDeriveeLogarithme.types";
import { construireA } from "./familles/A";
import { construireC } from "./familles/C";
import { marquerB } from "../../../../commun64/cote";

export type IdFamilleDeriveeLog64 = "log-A" | "log-C";

export const CATALOGUE_FAMILLES: { id: IdFamilleDeriveeLog64; label: string }[] = [
  { id: "log-A", label: "Logarithme — dérivée de k·log_a(x)/x" },
  { id: "log-C", label: "Logarithme — dérivée de k·x·ln(x)" },
];

const CONSTRUCTEURS: Record<IdFamilleDeriveeLog64, () => ExerciceGraphiqueDeriveeLogarithme> = {
  "log-A": construireA,
  "log-C": construireC,
};

/** Accepte aussi la lettre seule (« A », « C ») des familles d'origine gardées. */
export function construireAvecFamilleId(familleId: IdFamilleDeriveeLog64 | FamilleGraphiqueDeriveeLogarithme): ExerciceGraphiqueDeriveeLogarithme {
  const id = (familleId.startsWith("log-") ? familleId : `log-${familleId}`) as IdFamilleDeriveeLog64;
  // Marque du côté logarithmes (appli et papier mixtes de 64gen10).
  return marquerB((CONSTRUCTEURS[id] ?? construireA)());
}

/** Tirage ÉQUIPROBABLE parmi les deux familles gardées. */
export function tirerFamilleEquiprobable(): IdFamilleDeriveeLog64 {
  return CATALOGUE_FAMILLES[Math.floor(Math.random() * CATALOGUE_FAMILLES.length)].id;
}

export function genererExerciceGraphiqueDeriveeLogarithme(): ExerciceGraphiqueDeriveeLogarithme {
  return construireAvecFamilleId(tirerFamilleEquiprobable());
}
