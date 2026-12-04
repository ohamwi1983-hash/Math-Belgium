import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceST, IdVarianteST } from "./generateurs56/suitesTableaux";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceST } from "./generateurs56/suitesTableaux";
import { DEFINITION_ST } from "./generateurs56/suitesTableaux/ui/definition";
import type { PhaseST } from "./generateurs56/suitesTableaux/ui/format";

/**
 * `56gen67` — « Limite en un réel : suites et tableaux » (5e (6h), « Limites et asymptotes », point 3,
 * processus 1 CONNAÎTRE). Tableau d'images de a ∓ 10⁻ⁿ (ou de ±10ⁿ), image manquante, limites à gauche et
 * à droite, existence ; deux suites qui donnent deux résultats (x + cos(π ⁄ x)).
 * Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceST, PhaseST> = {
  id: "56gen67",
  titre: "Limite en un réel : suites et tableaux",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_ST,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceST,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteST),
};

export function App56gen67() {
  return <AppEcransTrigo config={CONFIG} />;
}
