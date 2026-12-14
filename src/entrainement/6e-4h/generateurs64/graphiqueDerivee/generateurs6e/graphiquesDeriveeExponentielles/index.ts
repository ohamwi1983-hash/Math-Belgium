// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/graphiquesDeriveeExponentielles/index.ts` (64gen10, « Fonctions exponentielles et logarithmes »).
/**
 * 64gen10 « Graphique de la fonction dérivée » — côté EXPONENTIELLES (copie de 6gen8), deux familles sur quatre.
 * Le générateur réunit deux copies (voir `App64gen10.tsx`) : ce côté-ci (6gen8) et le côté logarithmes (6gen20).
 *
 * Décomposition — ex. 28 du manuel 4h (associer f = x·eˣ, (eˣ + e^{−x})/2, ln x / x, 2x·ln x au graphique de f′) :
 * - `exp-A` f(x) = a·x·eˣ (un écran : choisir le graphique de f′ = a·eˣ(1 + x) parmi quatre — signe inversé, extremum
 *   déplacé, version monotone) — f₁ de l'ex. 28 ;
 * - `exp-C` f(x) = (e^{kx} + e^{−kx})/2 (un écran : f′ = k(e^{kx} − e^{−kx})/2, impaire, non bornée, par (0 ; 0) —
 *   distracteurs paire, bornée, mauvais facteur) — f₃ de l'ex. 28.
 * Retirées (aucun exercice du manuel 4h) : B (quotient logistique aˣ/(aˣ + 1), deux écrans) et D (1/(e^{kx} − 1), point
 * exclu, deux écrans).
 * Identifiants préfixés « exp- » : le catalogue du générateur réunit les deux côtés (ids uniques).
 */
import type { ExerciceGraphiqueDeriveeExponentielle, FamilleGraphiqueDeriveeExponentielle } from "../../../../../6e-6h/core6e/graphiquesDeriveeExponentielles.types";
import { construireA } from "./familles/A";
import { construireC } from "./familles/C";

export type IdFamilleDeriveeExp64 = "exp-A" | "exp-C";

export const CATALOGUE_FAMILLES: { id: IdFamilleDeriveeExp64; label: string }[] = [
  { id: "exp-A", label: "Exponentielle — dérivée de a·x·eˣ" },
  { id: "exp-C", label: "Exponentielle — dérivée de (e^(kx) + e^(−kx))/2" },
];

const CONSTRUCTEURS: Record<IdFamilleDeriveeExp64, () => ExerciceGraphiqueDeriveeExponentielle> = {
  "exp-A": construireA,
  "exp-C": construireC,
};

/** Accepte aussi la lettre seule (« A », « C ») des familles d'origine gardées. */
export function construireAvecFamilleId(familleId: IdFamilleDeriveeExp64 | FamilleGraphiqueDeriveeExponentielle): ExerciceGraphiqueDeriveeExponentielle {
  const id = (familleId.startsWith("exp-") ? familleId : `exp-${familleId}`) as IdFamilleDeriveeExp64;
  return (CONSTRUCTEURS[id] ?? construireA)();
}

/** Tirage ÉQUIPROBABLE parmi les deux familles gardées. */
export function tirerFamilleEquiprobable(): IdFamilleDeriveeExp64 {
  return CATALOGUE_FAMILLES[Math.floor(Math.random() * CATALOGUE_FAMILLES.length)].id;
}

export function genererExerciceGraphiqueDeriveeExponentielle(): ExerciceGraphiqueDeriveeExponentielle {
  return construireAvecFamilleId(tirerFamilleEquiprobable());
}
