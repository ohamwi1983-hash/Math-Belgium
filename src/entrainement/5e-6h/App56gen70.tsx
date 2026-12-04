import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceOR, IdVarianteOR } from "./generateurs56/operationsRbarre";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOR } from "./generateurs56/operationsRbarre";
import { DEFINITION_OR } from "./generateurs56/operationsRbarre/ui/definition";
import type { PhaseOR } from "./generateurs56/operationsRbarre/ui/format";

/**
 * `56gen70` — « Opérations dans ℝ̄ et formes indéterminées » (5e (6h), « Limites et asymptotes », point 7,
 * processus 1 CONNAÎTRE). Limite d'une somme, d'un produit ou d'un quotient à partir des limites de f et
 * de g (calcul direct ou forme indéterminée) ; forme et technique pour une expression donnée.
 * Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceOR, PhaseOR> = {
  id: "56gen70",
  titre: "Opérations dans ℝ̄ et formes indéterminées",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_OR,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOR,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteOR),
};

export function App56gen70() {
  return <AppEcransTrigo config={CONFIG} />;
}
