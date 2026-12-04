import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceSW, IdVarianteSW } from "./generateurs56/sandwich";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSW } from "./generateurs56/sandwich";
import { DEFINITION_SW } from "./generateurs56/sandwich/ui/definition";
import type { PhaseSW } from "./generateurs56/sandwich/ui/format";

/**
 * `56gen69` — « Théorème du sandwich » (5e (6h), « Limites et asymptotes », point 6, processus 2
 * APPLIQUER). Encadrer f à partir de −1 ≤ sin ≤ 1 (ou cos), calculer les limites des deux bornes, conclure
 * (sandwich, comparaison, ou pas de conclusion). Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` :
 * mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceSW, PhaseSW> = {
  id: "56gen69",
  titre: "Théorème du sandwich",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_SW,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSW,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteSW),
};

export function App56gen69() {
  return <AppEcransTrigo config={CONFIG} />;
}
