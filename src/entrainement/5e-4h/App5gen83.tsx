import { AppEcransTrigo } from "./components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "./components5e/AppEcransTrigo";
import type { ExerciceOF, IdVarianteOF } from "./generateurs5e/operationsFonctions";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOF } from "./generateurs5e/operationsFonctions";
import { DEFINITION_OF } from "./generateurs5e/operationsFonctions/ui/definition";
import type { PhaseOF } from "./generateurs5e/operationsFonctions/ui/format";

/**
 * `5gen83` — « Somme, produit et quotient : domaine et zéros » (5e ch. 1, point 9 `operations-fonctions`,
 * processus 2 APPLIQUER). Copie adaptée de `56gen66` (5e (6h)) : domaine et zéros de f + g, f · g, f ⁄ g sans
 * les expressions, expression, domaine et zéros d'une combinaison, somme, produit et quotient lus sur deux
 * courbes. Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que
 * `generateurs5e/operationsFonctions/exportEvaluation.ts`.
 */
const CONFIG: ConfigAppEcrans<ExerciceOF, PhaseOF> = {
  id: "5gen83",
  titre: "Somme, produit et quotient : domaine et zéros",
  definition: DEFINITION_OF,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOF,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteOF),
  largeurFigure: 360,
  figureToujoursVisible: true,
  sousTitre: "Chapitre 1 — Fonctions : rappels et compléments",
};

export function App5gen83() {
  return <AppEcransTrigo config={CONFIG} />;
}
