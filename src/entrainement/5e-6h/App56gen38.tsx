// Copie 5e (6h) de `5e-4h/App5gen54.tsx` (56gen38 ← 5gen54, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { useState } from "react";
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import type { ExercicePhiHorsExtremum } from "./generateurs56/phiHorsExtremum/core/phiHorsExtremum";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercice56gen38Libre, genererExercicePhiHorsExtremum } from "./generateurs56/phiHorsExtremum";
import type { IdVariantePhi } from "./generateurs56/phiHorsExtremum";
import { DEFINITION_PHI_HORS_EXTREMUM_ECRAN } from "./generateurs56/phiHorsExtremum/ui/definitionPhiHorsExtremum";
import { casParticulierFacultatif, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { profilPhiHorsExtremum } from "./generateurs56/phiHorsExtremum/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen38", profilPhiHorsExtremum);

/**
 * `56gen38` — « Choisir φ quand le départ n'est pas un extremum » (5e (6h), « Fonctions trigonométriques »,
 * point « Modéliser »). Cinq écrans : A, b et ω ; sin φ ; les deux candidats de ]−π ; π] ; le sens de
 * variation tranche (choix fermé, une tentative) ; premier maximum (vérification du modèle).
 * Copie enrichie de 5gen54 : variante « roue foraine » (diamètre, sommet, tours par heure, angle de départ en
 * degrés) AJOUTÉE EN FIN de catalogue, tirée une fois sur trois par l'appli (`genererExercice56gen38Libre`).
 * `?code=` : mêmes fonctions de génération que l'adaptateur papier (`genererExercicePhiHorsExtremum` pour un
 * code libre, catalogue complet pour un code de variante).
 */
const VARIANTE = (id: string) => construireAvecVarianteId(id as IdVariantePhi);

function premierExercice(): ExercicePhiHorsExtremum {
  const code = lireCodeDepuisUrl();
  return code ? genererAvecCode(code, CATALOGUE_VARIANTES, genererExercicePhiHorsExtremum, VARIANTE) : tirerSansCasParticulier(undefined, genererExercice56gen38Libre);
}

export function App56gen38() {
  const [premier] = useState(premierExercice);
  const config: ConfigAppEcrans<ExercicePhiHorsExtremum, string> = {
    id: "56gen38",
    titre: "Choisir φ quand le départ n'est pas un extremum",
    eyebrow: "5e (6h) — Entraînement",
    sousTitre: "Fonctions trigonométriques",
    definition: DEFINITION_PHI_HORS_EXTREMUM_ECRAN,
    catalogue: CATALOGUE_VARIANTES,
    genererLibre: genererExercice56gen38Libre,
    casParticulier: CAS,
    genererVariante: VARIANTE,
    premierExercice: premier,
  };
  return <AppEcransTrigo config={config} />;
}
