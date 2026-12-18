// Copie 5e (6h) de `5e-4h/App5gen68.tsx` (56gen95 ← 5gen68, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceApproximationAffine } from "./generateurs56/approximationAffine/core/approximationAffine";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen95Libre, genererExerciceApproximationAffine } from "./generateurs56/approximationAffine";
import { DEFINITION_APPROXIMATION_AFFINE } from "./generateurs56/approximationAffine/ui/definitionApproximationAffine";
import type { PhaseApproximationAffine } from "./generateurs56/approximationAffine/ui/formatApproximationAffine";

/**
 * `56gen95` — « Approximation affine » (5e (6h), « Dérivées et applications », point « Approximation affine et méthode de
 * Newton-Raphson ») : f(a + h) ≈ f(a) + f′(a)·h — choix de a et h, f′(x), f(a) et f′(a), approximation, erreur commise.
 * Copie enrichie de 5gen68 : variante « fonctions du manuel » (√(x + c), 1 ⁄ (x² + 1), polynôme) AJOUTÉE EN FIN de
 * catalogue, tirée une fois sur quatre par l'appli (`genererExercice56gen95Libre`), sur les mêmes écrans. `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
function premierExercice(): ExerciceApproximationAffine {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceApproximationAffine, construireAvecVarianteId) : tirerSansCasParticulier(undefined, genererExercice56gen95Libre);
}

export function App56gen95() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceApproximationAffine, PhaseApproximationAffine> = {
    id: "56gen95",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Approximation affine",
    definition: DEFINITION_APPROXIMATION_AFFINE,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen95Libre,
    genererVariante: construireAvecVarianteId,
    sousTitre: "Dérivées et applications",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
