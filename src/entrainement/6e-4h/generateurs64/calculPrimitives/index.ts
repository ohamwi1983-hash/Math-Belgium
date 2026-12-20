// Copie 6e (4h) de `6e-6h/generateurs6e/calculPrimitives/index.ts` (64gen16 ← 6gen23, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceCalculPrimitives } from "../../../6e-6h/core6e/calculPrimitives.types";
import { construireFamilleA, construireFamilleADirecte, construireFamilleADiviserFraction, construireFamilleADiviserProduit } from "./familles/A";
import { construireFamilleB } from "./familles/B";
import { construireFamilleD1, construireFamilleD2, construireFamilleD3, construireFamilleD4, construireFamilleD5 } from "./familles/D";
import { construireFamilleC1, construireFamilleC4 } from "../../../6e-6h/generateurs6e/calculPrimitives/familles/C";
import { construireFamilleFTan } from "../../../6e-6h/generateurs6e/calculPrimitives/familles/F";
import { tirerParmi } from "../../../6e-6h/generateurs6e/calculPrimitives/aleatoire";

export { construireFamilleA, construireFamilleADirecte, construireFamilleADiviserFraction, construireFamilleADiviserProduit, construireFamilleB, construireFamilleC1, construireFamilleC4 };

/**
 * `64gen16` « Calcul de primitives » — copie 6e (4h) de `6gen23`, réduite aux familles que le manuel 4h demande
 * (synthèses 6 et 7, ex. 10, 12, 13, 14, 15, 17). Écrans, aides, saisie, corrigé, « Je bloque » et export : ceux de
 * 6gen23 (moteur, vérification et textes partagés, importés de `6e-6h/`).
 *
 * Décomposition (familles GARDÉES) :
 * - A « primitives immédiates » (ex. 12, 17 série 1 a, c, d, g) : directe (somme de 3 ou 4 termes pris dans le tableau du
 *   manuel : k, xⁿ, 1/x, eˣ, aˣ, cos x — les termes arctan ⁄ arcsin de 6gen23 sont retirés, `familles/A.ts`), diviser
 *   d'abord une fraction (ex. 12 l, n), diviser d'abord x·√x (ex. 12 c, i) ;
 * - B « fonction composée, ajustement numérique » (ex. 13, 17 série 1 b, h, i, l, o) : g(u) = uⁿ, 1/u, eᵘ, cos u, sin u —
 *   1/(1+u²) et 1/√(1−u²) (arctan, arcsin) retirées (`familles/B.ts`) ;
 * - C « substitution ⁄ changement de variable » : C1 x·√(ax+b) (ex. 14 i, 15 a, 15 f, 17 série 3 f), C4 eˣ/√(eˣ+1)
 *   (u = eˣ + 1, ex. 13 j, 17 série 2 i) ;
 * - D « intégration par parties » : D1 polynôme × trigonométrique (ex. 14 c, 17 série 2 a, f), D2 polynôme du second
 *   degré × exponentielle, deux intégrations par parties (ex. 17 série 3 c, série 2 o), D3 ln x seul (ex. 14 f, 17 série
 *   2 l ; arctan x retiré), D4 eᵏˣ·sin x ou eᵏˣ·cos x, intégration par parties « cyclique » (ex. 14 e, 17 série 3 d),
 *   D5 piège aᵏ·eˣ = (ae)ˣ, aucune intégration par parties (primitive de aˣ du tableau, simplifier d'abord comme à
 *   l'ex. 17 série 1 m) ;
 * - F « tan x » seule (ex. 13 p : ∫ tan x dx = −ln|cos x| + k).
 *
 * Familles RETIRÉES (absentes du manuel 4h) : C2 (u = arctan ⁄ arcsin), C3 (u = √x, primitive en arctan), E (substitutions
 * trigonométriques x = a·sin θ, x = a·tan θ), F angle double, factorisation « pythagoricienne », puissances impaires de
 * sin ⁄ cos, G (décomposition en éléments simples : G1, G3, G4 hors programme ; G2 « fraction impropre » fait la division
 * euclidienne du manuel, ex. 17 série 1 e, n, MAIS passe ensuite par deux écrans « décomposition en éléments simples » et
 * « coefficient A » que le manuel 4h ne fait pas — non reprise, voir le rapport du chantier). Leur code reste dans les
 * fichiers partagés de 6e-6h (branches jamais atteintes ici).
 *
 * Tirage libre à deux niveaux comme 6gen23 : famille d'abord, puis sous-type équiprobable dans la famille. Poids des
 * familles : A, B, C, D deux parts chacune, F (une seule forme, tan x) une part — sinon k·tan x sortirait une fois sur
 * cinq. Seul `Math.random()` sert : le `?code=` rouvre le même exercice (appli et adaptateur papier).
 */

export type IdVarianteCalculPrimitives64 = "A_direct" | "A_diviserFraction" | "A_diviserProduit" | "B" | "C1" | "C4" | "D1" | "D2" | "D3" | "D4" | "D5" | "F_tan";

export const CATALOGUE_VARIANTES: { id: IdVarianteCalculPrimitives64; label: string }[] = [
  { id: "A_direct", label: "A — Primitive directe, somme de termes" },
  { id: "A_diviserFraction", label: "A — Diviser d'abord une fraction" },
  { id: "A_diviserProduit", label: "A — Diviser d'abord, avec x·√x" },
  { id: "B", label: "B — Fonction composée, ajustement numérique" },
  { id: "C1", label: "C — Changement de variable : x·√(ax + b)" },
  { id: "C4", label: "C — Substitution : u = eˣ + 1" },
  { id: "D1", label: "D — Par parties : polynôme × sin ou cos" },
  { id: "D2", label: "D — Par parties deux fois : polynôme × exponentielle" },
  { id: "D3", label: "D — Par parties : ln(x) seul" },
  { id: "D4", label: "D — Par parties « cyclique » : eᵏˣ × sin ou cos" },
  { id: "D5", label: "D — Piège : aucune intégration par parties" },
  { id: "F_tan", label: "F — Primitive de tan(x)" },
];

const CONSTRUCTEURS: Record<IdVarianteCalculPrimitives64, () => ExerciceCalculPrimitives> = {
  A_direct: construireFamilleADirecte,
  A_diviserFraction: construireFamilleADiviserFraction,
  A_diviserProduit: construireFamilleADiviserProduit,
  B: construireFamilleB,
  C1: construireFamilleC1,
  C4: construireFamilleC4,
  D1: construireFamilleD1,
  D2: construireFamilleD2,
  D3: construireFamilleD3,
  D4: construireFamilleD4,
  D5: construireFamilleD5,
  F_tan: construireFamilleFTan,
};

export function construireAvecVarianteId(id: IdVarianteCalculPrimitives64): ExerciceCalculPrimitives {
  return CONSTRUCTEURS[id]();
}

/** C gardée en 6e (4h) : C1 ou C4, équiprobables. */
export function construireFamilleC64(): ExerciceCalculPrimitives {
  return tirerParmi([construireFamilleC1, construireFamilleC4] as const)();
}

/** D gardée en 6e (4h) : D1 à D5, équiprobables (D3 : ln seul). */
function construireFamilleD64(): ExerciceCalculPrimitives {
  return tirerParmi([construireFamilleD1, construireFamilleD2, construireFamilleD3, construireFamilleD4, construireFamilleD5] as const)();
}

/** Familles pondérées (voir l'en-tête) : A, B, C, D deux fois, F une fois. */
const FAMILLES_PONDEREES: (() => ExerciceCalculPrimitives)[] = [
  construireFamilleA,
  construireFamilleA,
  construireFamilleB,
  construireFamilleB,
  construireFamilleC64,
  construireFamilleC64,
  construireFamilleD64,
  construireFamilleD64,
  construireFamilleFTan,
];

export function genererExerciceCalculPrimitives(): ExerciceCalculPrimitives {
  return FAMILLES_PONDEREES[Math.floor(Math.random() * FAMILLES_PONDEREES.length)]();
}
