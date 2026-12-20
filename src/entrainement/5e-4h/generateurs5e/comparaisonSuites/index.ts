import type { ExerciceComparaisonSuites, FamilleComparaisonSuites } from "../../core5e/comparaisonSuites.types";
import { construireEpargneCroissance } from "./epargneCroissance";
import { construireStockDemande } from "./stockDemande";
import { construireVillesCroissance } from "./villesCroissance";

export const CATALOGUE_FAMILLES: { id: FamilleComparaisonSuites; label: string }[] = [
  { id: "villesCroissance", label: "Suite arithmétique et suite géométrique" },
  { id: "stockDemande", label: "Deux suites arithmétiques" },
  { id: "epargneCroissance", label: "Deux suites géométriques" },
];

export function construireAvecFamilleId(familleId: FamilleComparaisonSuites): ExerciceComparaisonSuites {
  switch (familleId) {
    case "villesCroissance":
      return construireVillesCroissance();
    case "stockDemande":
      return construireStockDemande();
    case "epargneCroissance":
      return construireEpargneCroissance();
  }
}

export function genererExerciceComparaisonSuites(): ExerciceComparaisonSuites {
  const familles = CATALOGUE_FAMILLES.map((f) => f.id);
  const id = familles[Math.floor(Math.random() * familles.length)];
  return construireAvecFamilleId(id);
}
