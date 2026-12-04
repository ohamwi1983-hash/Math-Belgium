import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceOF, IdVarianteOF } from "./generateurs56/operationsFonctions";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOF } from "./generateurs56/operationsFonctions";
import { DEFINITION_OF } from "./generateurs56/operationsFonctions/ui/definition";
import type { PhaseOF } from "./generateurs56/operationsFonctions/ui/format";

/**
 * `56gen66` — « Opérations sur les fonctions : domaine et zéros » (5e (6h), « Limites et asymptotes »,
 * point 1, processus 2 APPLIQUER). Domaine et zéros de f + g, f · g, f ⁄ g sans les expressions (manuel
 * ex. 1), expression, domaine et zéros d'une combinaison (ex. 15), somme, produit et quotient lus sur deux
 * courbes. Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceOF, PhaseOF> = {
  id: "56gen66",
  titre: "Opérations sur les fonctions : domaine et zéros",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Limites et asymptotes",
  definition: DEFINITION_OF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOF,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteOF),
  largeurFigure: 360,
  figureToujoursVisible: true,
};

export function App56gen66() {
  return <AppEcransTrigo config={CONFIG} />;
}
