import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceFT } from "./generateurs56/formulesTrigo";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceFT } from "./generateurs56/formulesTrigo";
import { DEFINITION_FT } from "./generateurs56/formulesTrigo/definition";
import type { PhaseFT } from "./generateurs56/formulesTrigo/format";

/**
 * `56gen122` — « Formules trigonométriques » (5e (6h), « Équations et inéquations trigonométriques », points 1 à 3 ; manuel :
 * synthèses 1 à 5, exercice 5). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur.
 */
const CONFIG: ConfigAppEcrans<ExerciceFT, PhaseFT> = {
  id: "56gen122",
  titre: "Formules trigonométriques",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Équations et inéquations trigonométriques",
  definition: DEFINITION_FT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceFT,
  genererVariante: construireAvecVarianteId,
};

export function App56gen122() {
  return <AppEcransTrigo config={CONFIG} />;
}
