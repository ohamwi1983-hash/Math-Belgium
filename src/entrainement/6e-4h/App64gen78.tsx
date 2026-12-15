// Copie 6e (4h) de `src/entrainement/6e-6h/App6gen102.tsx` (64gen78, « Analyse combinatoire », chantier GÉNÉRATEURS B du 14/12/2026).
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { Exercice102, Phase102 } from "./generateurs64/trianglePascal64/core6e/trianglePascal";
import { CATALOGUE_102, construireAvecVariante102, genererExercice102 } from "./generateurs64/trianglePascal64/generateurs6e/trianglePascal";
import { DEFINITION_102 } from "./generateurs64/trianglePascal64/ui6e/definitionTrianglePascal";

/**
 * `64gen78` — « Triangle de Pascal et propriétés » (6e (4h), « Analyse combinatoire », point « triangle de Pascal »,
 * processus 1 CONNAÎTRE), copie de `6gen102` : compléter une ligne, symétrie et relation de Pascal sur des valeurs
 * données, identité vraie ou fausse (ex. 29 A–B ; somme d'une ligne = nombre de chemins de la planche de Galton, ex. 30 d).
 * « Nombre de parties d'un ensemble » retirée (pas au manuel 4h). Socle d'écrans partagé
 * (`AppEcransTrigo`) ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<Exercice102, Phase102> = {
  id: "64gen78",
  titre: "Triangle de Pascal et propriétés",
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Analyse combinatoire",
  definition: DEFINITION_102,
  catalogue: CATALOGUE_102,
  genererLibre: genererExercice102,
  genererVariante: construireAvecVariante102,
  largeurFigure: 420,
};

export function App64gen78() {
  return <AppEcransTrigo config={CONFIG} />;
}
