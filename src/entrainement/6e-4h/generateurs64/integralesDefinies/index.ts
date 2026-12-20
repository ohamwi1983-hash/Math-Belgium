// Copie 6e (4h) de `6e-6h/generateurs6e/integralesDefinies/index.ts` (64gen19 ← 6gen25, chantier GÉNÉRATEURS A du chapitre 2, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceCalculPrimitives } from "../../../6e-6h/core6e/calculPrimitives.types";
import type { ExerciceIntegraleMoyenne, ExerciceIntegraleSimple, ExerciceIntegralesDefinies } from "../../../6e-6h/core6e/integralesDefinies.types";
import { construireFamilleA, construireFamilleADirecte, construireFamilleADiviserFraction, construireFamilleADiviserProduit, construireFamilleB, construireFamilleC1, construireFamilleC4 } from "../calculPrimitives";
import { choisirBornesValides } from "./bornes";
import { tirerParmi } from "../../../6e-6h/generateurs6e/calculPrimitives/aleatoire";

/**
 * `64gen19` « Intégrales définies et valeur moyenne » — copie 6e (4h) de `6gen25` (« Intégrales définies, paramètre et
 * valeur moyenne »), réduite à ce que demande le manuel 4h :
 * - scénario « simple » (ex. 18 séries 1 et 2 : ∫ₐᵇ f(x) dx = F(b) − F(a), synthèse 5) avec les primitives A (directe,
 *   diviser d'abord une fraction, diviser d'abord x·√x — tableau du manuel 4h seulement, constructeurs restreints de
 *   64gen16), B (fonction composée, sans arctan ⁄ arcsin) et C1, C4 (intégrale définie par changement de variable,
 *   synthèse 8 : point du cours sans exercice au manuel, gardé pour que ce point ait un entraînement) ;
 * - scénario « valeur moyenne » (ex. 30 : μ = 1/(b − a)·∫ₐᵇ f(x) dx) avec A et B.
 * RETIRÉS : le scénario « paramètre » (retrouver m tel que ∫ = valeur donnée : le manuel 4h ne le fait pas), les
 * primitives C2, C3 (arctan, arcsin) et G (éléments simples), C1 ⁄ C4 en valeur moyenne (aucun exercice du manuel).
 * Écrans, vérification, corrigé, figure et papier : ceux de 6gen25 (le code du scénario « paramètre » reste dans les
 * fichiers copiés, jamais atteint).
 *
 * Tirage libre : scénario « simple » ou « valeur moyenne » (une chance sur deux), puis la famille de primitive,
 * équiprobable (simple : A, B, C ; moyenne : A, B), puis le sous-type dans la famille. Seul `Math.random()` sert :
 * le `?code=` rouvre le même exercice (appli et adaptateur papier).
 */

function tirerC(): ExerciceCalculPrimitives {
  return tirerParmi([construireFamilleC1, construireFamilleC4] as const)();
}

export function construireIntegraleSimple(primitive: ExerciceCalculPrimitives = tirerParmi([construireFamilleA, construireFamilleB, tirerC] as const)()): ExerciceIntegraleSimple {
  const [a, b] = choisirBornesValides(primitive);
  return { scenario: "simple", primitive, a, b };
}

export function construireIntegraleMoyenne(primitive: ExerciceCalculPrimitives = tirerParmi([construireFamilleA, construireFamilleB] as const)()): ExerciceIntegraleMoyenne {
  const [a, b] = choisirBornesValides(primitive, { eviterLargeurUn: true });
  return { scenario: "moyenne", primitive, a, b };
}

export function genererExerciceIntegralesDefinies(): ExerciceIntegralesDefinies {
  return Math.random() < 0.5 ? construireIntegraleSimple() : construireIntegraleMoyenne();
}

type IdSousTypeSimple = "A_direct" | "A_diviserFraction" | "A_diviserProduit" | "B" | "C1" | "C4";
type IdSousTypeMoyenne = "A_direct" | "A_diviserFraction" | "A_diviserProduit" | "B";

const CONSTRUCTEURS_SOUS_TYPE: Record<IdSousTypeSimple, () => ExerciceCalculPrimitives> = {
  A_direct: construireFamilleADirecte,
  A_diviserFraction: construireFamilleADiviserFraction,
  A_diviserProduit: construireFamilleADiviserProduit,
  B: construireFamilleB,
  C1: construireFamilleC1,
  C4: construireFamilleC4,
};

const LABELS_SOUS_TYPE: Record<IdSousTypeSimple, string> = {
  A_direct: "A — Primitive directe",
  A_diviserFraction: "A — Diviser d'abord une fraction",
  A_diviserProduit: "A — Diviser d'abord, avec x·√x",
  B: "B — Fonction composée",
  C1: "C — Changement de variable x·√(ax + b)",
  C4: "C — Substitution u = eˣ + 1",
};

export type IdVarianteIntegralesDefinies = `simple_${IdSousTypeSimple}` | `moyenne_${IdSousTypeMoyenne}`;

const SOUS_TYPES_SIMPLE: IdSousTypeSimple[] = ["A_direct", "A_diviserFraction", "A_diviserProduit", "B", "C1", "C4"];
const SOUS_TYPES_MOYENNE: IdSousTypeMoyenne[] = ["A_direct", "A_diviserFraction", "A_diviserProduit", "B"];

export const CATALOGUE_VARIANTES: { id: IdVarianteIntegralesDefinies; label: string }[] = [
  ...SOUS_TYPES_SIMPLE.map((id) => ({ id: `simple_${id}` as IdVarianteIntegralesDefinies, label: `Intégrale — ${LABELS_SOUS_TYPE[id]}` })),
  ...SOUS_TYPES_MOYENNE.map((id) => ({ id: `moyenne_${id}` as IdVarianteIntegralesDefinies, label: `Valeur moyenne — ${LABELS_SOUS_TYPE[id]}` })),
];

export function construireAvecVarianteId(id: IdVarianteIntegralesDefinies): ExerciceIntegralesDefinies {
  if (id.startsWith("simple_")) return construireIntegraleSimple(CONSTRUCTEURS_SOUS_TYPE[id.slice("simple_".length) as IdSousTypeSimple]());
  return construireIntegraleMoyenne(CONSTRUCTEURS_SOUS_TYPE[id.slice("moyenne_".length) as IdSousTypeMoyenne]());
}
