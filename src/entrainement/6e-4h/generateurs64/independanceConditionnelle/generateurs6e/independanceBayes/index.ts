// Copie 6e (4h) de `src/entrainement/6e-6h/generateurs6e/independanceBayes/index.ts` (64gen63, « Probabilité », chantier GÉNÉRATEURS B du 14/12/2026).
import type { ExerciceIndependanceBayes } from "../../../../../6e-6h/core6e/independanceBayes.types";
import { construireFamilleAPannes, construireFamilleAUnion, genererFamilleA } from "../../../../../6e-6h/generateurs6e/independanceBayes/familleA";
import { construireFamilleBReconstruire, construireFamilleBTableauDonne, construireFamilleBTestIndependance, genererFamilleB } from "../../../../../6e-6h/generateurs6e/independanceBayes/familleB";
import { construireFamilleC, genererFamilleC } from "../../../../../6e-6h/generateurs6e/independanceBayes/familleC";

/**
 * 64gen63 « Indépendance et probabilité conditionnelle » (6e (4h), « Probabilité ») — copie séparée de 6gen32, TOUTES les
 * familles gardées (chacune est faite par le manuel 4h), textes réécrits sans « Bayes » ni « probabilités totales » :
 * - A pannes (deux éléments indépendants : les deux, aucun, au moins un, exactement un) — ex. 17 a–b, 18, 29 ;
 *   A union (P(A) et P(A ∪ B) donnés, A et B indépendants : P(B), conditionnelles) — ex. 21 ;
 * - B test d'indépendance sur un tableau (P(A ∩ B) comparé à P(A)·P(B), ou P(A|B) comparé à P(A)) — ex. 20 c, 12 c ;
 *   B lecture d'un tableau donné (jointe, marginale, conditionnelle) — ex. 20 b, 23, 26 b, 27 a ;
 *   B reconstruire un tableau depuis des pourcentages — ex. 12 a, 26 a, 27 ;
 * - C arbre conditionnel : branches, P(E) (somme des chemins qui mènent à E), puis P(c₁|E) ou P(c₁|Ē) par la définition
 *   P(A|B) = P(A ∩ B) ⁄ P(B) (synthèse 10, arbres « conditionnels ») — ex. 25, 34.
 * Tirages et catalogue identiques à 6gen32 (même instance à graine et variante égales) ; seuls les libellés changent.
 *
 * Couche A (6e) — point d'entrée pour `6gen32`. Tirage ÉQUIPROBABLE de la famille (A/B/C, spec),
 * chaque famille tirant ensuite son propre sous-type/contexte en interne (voir `familleA.ts`/
 * `familleB.ts`/`familleC.ts`).
 */

function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

export function genererExerciceIndependanceBayes(): ExerciceIndependanceBayes {
  const famille = tirerParmi(["A", "B", "C"] as const);
  if (famille === "A") return genererFamilleA();
  if (famille === "B") return genererFamilleB();
  return genererFamilleC();
}

/** Identifiants de variante forcée — granularité "ce qui change la structure de la question" (même
 * principe que `6gen30`), jamais un identifiant par tirage numérique individuel. */
export type IdVarianteIndependanceBayes = "A-pannes-lesDeux" | "A-pannes-aucun" | "A-pannes-auMoinsUn" | "A-pannes-exactementUn" | "A-union" | "B-independance-produit" | "B-independance-conditionnelle" | "B-tableauDonne" | "B-reconstruire" | "C-causeSachantEffet" | "C-causeSachantPasEffet";

export const CATALOGUE_VARIANTES: { id: IdVarianteIndependanceBayes; label: string }[] = [
  { id: "A-pannes-lesDeux", label: "A — pannes, écran 2 : les deux se produisent" },
  { id: "A-pannes-aucun", label: "A — pannes, écran 2 : aucun ne se produit" },
  { id: "A-pannes-auMoinsUn", label: "A — pannes, écran 2 : au moins un se produit" },
  { id: "A-pannes-exactementUn", label: "A — pannes, écran 2 : exactement un (double indépendance)" },
  { id: "A-union", label: "A — P(A) et P(A ∪ B) donnés, indépendance" },
  { id: "B-independance-produit", label: "B — tableau : indépendance, P(A ∩ B) comparé à P(A)·P(B)" },
  { id: "B-independance-conditionnelle", label: "B — tableau : indépendance, P(A | B) comparé à P(A)" },
  { id: "B-tableauDonne", label: "B — grand tableau donné (lecture)" },
  { id: "B-reconstruire", label: "B — reconstruire un tableau depuis des %" },
  { id: "C-causeSachantEffet", label: "C — Arbre conditionnel, P(c₁ | E)" },
  { id: "C-causeSachantPasEffet", label: "C — Arbre conditionnel, P(c₁ | Ē)" },
];

export function construireAvecVarianteId(id: IdVarianteIndependanceBayes): ExerciceIndependanceBayes {
  switch (id) {
    case "A-pannes-lesDeux":
      return construireFamilleAPannes("lesDeux");
    case "A-pannes-aucun":
      return construireFamilleAPannes("aucun");
    case "A-pannes-auMoinsUn":
      return construireFamilleAPannes("auMoinsUn");
    case "A-pannes-exactementUn":
      return construireFamilleAPannes("exactementUn");
    case "A-union":
      return construireFamilleAUnion();
    case "B-independance-produit":
      return construireFamilleBTestIndependance("produit");
    case "B-independance-conditionnelle":
      return construireFamilleBTestIndependance("conditionnelle");
    case "B-tableauDonne":
      return construireFamilleBTableauDonne(tirerParmi(["jointe", "margLigne", "margColonne", "condLigneSachantColonne", "condColonneSachantLigne"] as const));
    case "B-reconstruire":
      return construireFamilleBReconstruire(tirerParmi(["jointe", "margLigne", "margColonne", "condLigneSachantColonne", "condColonneSachantLigne"] as const));
    case "C-causeSachantEffet":
      return construireFamilleC("cause1SachantEffet");
    case "C-causeSachantPasEffet":
      return construireFamilleC("cause1SachantPasEffet");
  }
}
