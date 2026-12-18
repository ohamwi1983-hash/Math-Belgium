// Copie 5e (6h) de `5e-4h/App5gen71.tsx` (56gen97 ← 5gen71, chantier D2 « Dérivées et applications » du 07/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import type { ExerciceOptimisationDistance } from "./generateurs56/optimisationDistance/core/optimisationDistance";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExercice56gen97Libre, genererExerciceOptimisationDistance } from "./generateurs56/optimisationDistance";
import { DEFINITION_OPTIMISATION_DISTANCE } from "./generateurs56/optimisationDistance/ui/definitionOptimisationDistance";
import type { PhaseOptimisationDistance } from "./generateurs56/optimisationDistance/ui/formatOptimisationDistance";

/**
 * `56gen97` — « Optimisation : distance et temps minimaux » (5e (6h), « Dérivées et applications », point
 * « Optimisation »). Point d'une courbe le plus proche d'un point (on minimise AM²), sauveteur (course puis nage), câble
 * passant par la rive. Cinq écrans : modèle, dérivée, zéro, signe sur le domaine réaliste (choix fermé, une tentative),
 * optimum. Copie enrichie de 5gen71 : « station d'épuration » du manuel (longueur minimale c√r) AJOUTÉE EN FIN de
 * catalogue, sur les écrans du câble, tirée une fois sur cinq par l'appli (`genererExercice56gen97Libre`). `?code=` :
 * mêmes fonctions que l'adaptateur papier.
 */
function premierExercice(): ExerciceOptimisationDistance {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceOptimisationDistance, construireAvecVariante) : tirerSansCasParticulier(undefined, genererExercice56gen97Libre);
}

export function App56gen97() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExerciceOptimisationDistance, PhaseOptimisationDistance> = {
    id: "56gen97",
    eyebrow: "5e (6h) — Entraînement",
    titre: "Optimisation : distance et temps minimaux",
    definition: DEFINITION_OPTIMISATION_DISTANCE,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen97Libre,
    genererVariante: construireAvecVariante,
    largeurFigure: 340,
    sousTitre: "Dérivées et applications",
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
