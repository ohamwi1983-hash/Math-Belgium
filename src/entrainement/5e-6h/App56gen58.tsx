// Copie 5e (6h) de `5e-4h/App5gen67.tsx` (56gen58 ← 5gen67, chantier D1 « Limites et asymptotes » du 04/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDetectiveLimites } from "./generateurs56/detectiveLimites/core/detectiveLimites.types";
import { useState } from "react";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExercice56gen58Libre, genererExerciceDetectiveLimites } from "./generateurs56/detectiveLimites";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { DEFINITION_DETECTIVE_LIMITES } from "./generateurs56/detectiveLimites/ui/definitionDetectiveLimites";
import type { PhaseDetectiveLimites } from "./generateurs56/detectiveLimites/ui/formatDetectiveLimites";

/**
 * `5gen67` — « Détective d'erreurs : limites » (5e ch. 4, §§ 1–5, processus 3 TRANSFÉRER). Copie
 * numérotée d'un élève fictif, une ligne fausse : la ligne (choix fermé), l'erreur (4 descriptions,
 * choix fermé), la correction (limite(s) ou équation d'asymptote ; 3 tentatives). `?code=` : mêmes
 * fonctions que `generateurs5e/detectiveLimites/exportEvaluation.ts`.
 * 5e (6h) : quatre supports ajoutés EN FIN de catalogue (« 0 · ∞ = 0 », « limite = f(p) » en un pôle, sin u ⁄ u
 * en 0, signe de xⁿ en −∞) ; l'appli en tire un une fois sur trois. Un `?code=` libre rejoue le tirage
 * d'origine (celui de l'adaptateur papier).
 */
const CONFIG: ConfigAppEcrans<ExerciceDetectiveLimites, PhaseDetectiveLimites> = {
  id: "56gen58",
  titre: "Détective d'erreurs : limites",
  definition: DEFINITION_DETECTIVE_LIMITES,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercice56gen58Libre,
  genererVariante: construireAvecVariante,
  sousTitre: "Limites et asymptotes",
  eyebrow: "5e (6h) — Entraînement",
};

export function App56gen58() {
  const [premier] = useState(() => {
    const code = lireCodeDepuisUrl();
    return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceDetectiveLimites, construireAvecVariante) : tirerSansCasParticulier(undefined, genererExercice56gen58Libre);
  });
  return <AppEcransTrigo config={{ ...CONFIG, premierExercice: premier }} />;
}
