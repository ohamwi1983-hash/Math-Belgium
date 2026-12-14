// Copie 6e (4h) de `6e-6h/generateurs6e/probabilitesEnsembles/index.ts` (64gen57 ← 6gen30, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
/*
 * 6e (4h), `64gen57` « Probabilités et ensembles » (copie de `6gen30`, manuel 4h : ex. 2, 3, 8, 12, 14, 20, 24 b, 28).
 * Toutes les familles gardées (le manuel 4h fait tout ce qu'elles demandent) : A (tableau à double entrée à partir de
 * P(A), P(B) et P(A et B) ⁄ P(A ou B) ⁄ P(ni A ni B) — ex. 12, 14 —, puis lecture, conditionnelle, relation
 * incompatibles ⁄ indépendants ou comparaison de deux conditionnelles), B (52 cartes ou deux dés : événements écrits en
 * ensembles, A et B, A ou B, conditionnelle, indépendance — ex. 2, 3, 20, 24 b), C (Venn à trois ensembles — ex. 8, 28).
 * Retouches 4h : « formule de « A ou B » » au lieu de « inclusion-exclusion », « catégorie d'épreuves Ω », renvois au cours
 * par notion (`commun64/coursPointsProba64.ts`).
 */
import type { ExerciceProbabilitesEnsembles } from "./core/probabilitesEnsembles.types";
import { construireFamilleA, genererFamilleA } from "./familleA";
import { construireFamilleB, genererFamilleB } from "./familleB";
import { construireFamilleC, genererFamilleC } from "./familleC";

/**
 * Couche A (6e) — point d'entrée pour `6gen30`. Tirage ÉQUIPROBABLE de la famille (A/B, spec),
 * chaque famille tirant ensuite son propre contexte/sous-type en interne (voir `familleA.ts`/
 * `familleB.ts`).
 */

function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

export function genererExerciceProbabilitesEnsembles(): ExerciceProbabilitesEnsembles {
  return tirerParmi(["A", "B"] as const) === "A" ? genererFamilleA() : genererFamilleB();
}

/** Tirage libre de L'APPLI : la famille C (Venn à trois ensembles) une fois sur quatre, A et B à
 * parts égales sinon. Le tirage libre de l'adaptateur et des codes `?code=` reste
 * `genererExerciceProbabilitesEnsembles` (A ou B) : les codes déjà imprimés rouvrent le même
 * exercice ; la famille C s'imprime par ses variantes (fin de catalogue). */
export function genererExerciceProbabilitesEnsemblesLibre(): ExerciceProbabilitesEnsembles {
  return Math.random() < 0.25 ? genererFamilleC() : genererExerciceProbabilitesEnsembles();
}

/** Identifiants de variante forcée — granularité "ce qui change la structure de la question",
 * jamais un identifiant par tirage numérique individuel (les effectifs/le contexte restent
 * aléatoires même une fois la variante forcée). Famille A : croise `troisiemeDonnee` (3 valeurs) et
 * `sousTypeEcran3` (2 valeurs) = 6 entrées. Famille B : croise `sousType` (cartes/dés) et
 * `demandeEcran2` (intersection/union) = 4 entrées.
 * Les identifiants `A-*-incompatibilite` sont CONSERVÉS tels quels (stables : plans d'évaluation
 * enregistrés) mais désignent désormais le sous-type « relation » (incompatibles / indépendants / ni
 * l'un ni l'autre, audit 6e ch. 6, décision C) ; l'ordre du catalogue est inchangé (les codes
 * `?code=` encodent l'INDEX de la variante). */
export type IdVarianteProbabilitesEnsembles = "A-PAetB-incompatibilite" | "A-PAetB-comparaison" | "A-PAouB-incompatibilite" | "A-PAouB-comparaison" | "A-PniAniB-incompatibilite" | "A-PniAniB-comparaison" | "B-cartes-intersection" | "B-cartes-union" | "B-des-intersection" | "B-des-union" | "C-union" | "C-exactementUn" | "C-auMoinsDeux";

export const CATALOGUE_VARIANTES: { id: IdVarianteProbabilitesEnsembles; label: string }[] = [
  { id: "A-PAetB-incompatibilite", label: "A — donnée P(A∩B), écran 3 incompatibles / indépendants / ni l'un ni l'autre" },
  { id: "A-PAetB-comparaison", label: "A — donnée P(A∩B), écran 3 comparaison conditionnelle" },
  { id: "A-PAouB-incompatibilite", label: "A — donnée P(A∪B), écran 3 incompatibles / indépendants / ni l'un ni l'autre" },
  { id: "A-PAouB-comparaison", label: "A — donnée P(A∪B), écran 3 comparaison conditionnelle" },
  { id: "A-PniAniB-incompatibilite", label: "A — donnée P(ni A ni B), écran 3 incompatibles / indépendants / ni l'un ni l'autre" },
  { id: "A-PniAniB-comparaison", label: "A — donnée P(ni A ni B), écran 3 comparaison conditionnelle" },
  { id: "B-cartes-intersection", label: "B — cartes, écran 2 intersection" },
  { id: "B-cartes-union", label: "B — cartes, écran 2 union" },
  { id: "B-des-intersection", label: "B — dés, écran 2 intersection" },
  { id: "B-des-union", label: "B — dés, écran 2 union" },
  // Famille C AJOUTÉE EN FIN de catalogue (les codes encodent l'indice de la variante).
  { id: "C-union", label: "C — Venn à trois ensembles, P(A∪B∪C)" },
  { id: "C-exactementUn", label: "C — Venn à trois ensembles, « exactement un »" },
  { id: "C-auMoinsDeux", label: "C — Venn à trois ensembles, « au moins deux »" },
];

export function construireAvecVarianteId(id: IdVarianteProbabilitesEnsembles): ExerciceProbabilitesEnsembles {
  switch (id) {
    case "A-PAetB-incompatibilite":
      return construireFamilleA("PAetB", "relation");
    case "A-PAetB-comparaison":
      return construireFamilleA("PAetB", "comparaisonConditionnelle");
    case "A-PAouB-incompatibilite":
      return construireFamilleA("PAouB", "relation");
    case "A-PAouB-comparaison":
      return construireFamilleA("PAouB", "comparaisonConditionnelle");
    case "A-PniAniB-incompatibilite":
      return construireFamilleA("PniAniB", "relation");
    case "A-PniAniB-comparaison":
      return construireFamilleA("PniAniB", "comparaisonConditionnelle");
    case "B-cartes-intersection":
      return construireFamilleB("cartes", "intersection");
    case "B-cartes-union":
      return construireFamilleB("cartes", "union");
    case "B-des-intersection":
      return construireFamilleB("des", "intersection");
    case "B-des-union":
      return construireFamilleB("des", "union");
    case "C-union":
      return construireFamilleC("union");
    case "C-exactementUn":
      return construireFamilleC("exactementUn");
    case "C-auMoinsDeux":
      return construireFamilleC("auMoinsDeux");
  }
}
