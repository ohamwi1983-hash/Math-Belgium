import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceDR, IdVarianteDR } from "./generateurs56/degresRadians";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDR } from "./generateurs56/degresRadians";
import { DEFINITION_DR } from "./generateurs56/degresRadians/ui/definition";
import type { PhaseDR } from "./generateurs56/degresRadians/ui/format";

/**
 * `56gen43` — « Degrés, radians et mesure principale » (5e (6h), « Fonctions trigonométriques », point 5,
 * processus 1 CONNAÎTRE). Conversions degrés ↔ radians (facteur, puis mesure exacte ou arrondie), mesure
 * principale dans ]−π ; π] (k, α, quadrant), même angle orienté (b − a, quotient par 2π, verdict).
 * Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceDR, PhaseDR> = {
  id: "56gen43",
  titre: "Degrés, radians et mesure principale",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_DR,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDR,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteDR),
};

export function App56gen43() {
  return <AppEcransTrigo config={CONFIG} />;
}
