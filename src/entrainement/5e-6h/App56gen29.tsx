// Copie 5e (6h) de `5e-4h/App5gen56.tsx` (56gen29 ← 5gen56, chantier D1 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceArchimedePi } from "./generateurs56/archimedePi/core/archimedePi";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceArchimedePi } from "./generateurs56/archimedePi";
import type { IdVarianteArchimede } from "./generateurs56/archimedePi";
import { DEFINITION_ARCHIMEDE_PI } from "./generateurs56/archimedePi/ui/definitionArchimedePi";
import type { PhaseArchimede } from "./generateurs56/archimedePi/ui/formatArchimedePi";

/**
 * `5gen56` — « Encadrer π comme Archimède » (5e ch. 2, § 1, processus 2 APPLIQUER, calculatrice
 * indispensable). Cinq écrans : α = 180°/n, côtés 2r sin α et 2r tan α, encadrement n sin α ≤ π ≤
 * n tan α, doublement, nombre de côtés pour une largeur sous un seuil. Figure du cours (polygones
 * inscrit et circonscrit). `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceArchimedePi, PhaseArchimede> = {
  id: "56gen29",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  titre: "Encadrer π comme Archimède",
  definition: DEFINITION_ARCHIMEDE_PI,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceArchimedePi,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteArchimede),
  largeurFigure: 320,
};

export function App56gen29() {
  return <AppEcransTrigo config={CONFIG} />;
}
