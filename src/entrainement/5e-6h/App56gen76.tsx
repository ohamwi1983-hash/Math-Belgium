import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceParametre } from "./generateurs56/parametreContinuite";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceParametre } from "./generateurs56/parametreContinuite";
import { DEFINITION_PARAMETRE } from "./generateurs56/parametreContinuite/definition";
import type { PhaseParametre } from "./generateurs56/parametreContinuite/format";

/**
 * `56gen76` — « Rendre f continue : le paramètre » (5e (6h), « Continuité », point 1, processus 2 APPLIQUER). Trois
 * écrans : f(c) et la limite à droite en fonction de a, l'équation de continuité, les valeurs de a (« Aucune valeur /
 * Au moins une valeur » puis un champ par valeur). Socle d'écrans partagé (`AppEcransTrigo`).
 */
const CONFIG: ConfigAppEcrans<ExerciceParametre, PhaseParametre> = {
  id: "56gen76",
  titre: "Rendre f continue : le paramètre",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Continuité",
  definition: DEFINITION_PARAMETRE,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceParametre,
  genererVariante: construireAvecVarianteId,
};

export function App56gen76() {
  return <AppEcransTrigo config={CONFIG} />;
}
