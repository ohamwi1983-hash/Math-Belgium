import type { ExerciceProbabilitesEnsembles } from "../../core6e/probabilitesEnsembles.types";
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
  { id: "A-PAetB-incompatibilite", label: "A — P(A ∩ B) donnée — Incompatibles ou indépendants ?" },
  { id: "A-PAetB-comparaison", label: "A — P(A ∩ B) donnée — Comparer P(A | B) et P(A | B̄)" },
  { id: "A-PAouB-incompatibilite", label: "A — P(A ∪ B) donnée — Incompatibles ou indépendants ?" },
  { id: "A-PAouB-comparaison", label: "A — P(A ∪ B) donnée — Comparer P(A | B) et P(A | B̄)" },
  { id: "A-PniAniB-incompatibilite", label: "A — P(ni A ni B) donnée — Incompatibles ou indépendants ?" },
  { id: "A-PniAniB-comparaison", label: "A — P(ni A ni B) donnée — Comparer P(A | B) et P(A | B̄)" },
  { id: "B-cartes-intersection", label: "B — Cartes — Intersection" },
  { id: "B-cartes-union", label: "B — Cartes — Union" },
  { id: "B-des-intersection", label: "B — Dés — Intersection" },
  { id: "B-des-union", label: "B — Dés — Union" },
  // Famille C AJOUTÉE EN FIN de catalogue (les codes encodent l'indice de la variante).
  { id: "C-union", label: "C — Venn à trois ensembles — Union" },
  { id: "C-exactementUn", label: "C — Venn à trois ensembles — « Exactement un »" },
  { id: "C-auMoinsDeux", label: "C — Venn à trois ensembles — « Au moins deux »" },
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
