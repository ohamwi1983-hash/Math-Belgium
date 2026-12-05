import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceCT, IdVarianteCT } from "./generateurs56/caracteristiquesTrigo";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCT } from "./generateurs56/caracteristiquesTrigo";
import { DEFINITION_ECRAN_CT } from "./generateurs56/caracteristiquesTrigo/ui/definitionEcran";
import type { PhaseCT } from "./generateurs56/caracteristiquesTrigo/ui/format";

/**
 * `56gen46` — « Caractéristiques de sin, cos et tan » (5e (6h), « Fonctions trigonométriques », point 7,
 * processus 1 CONNAÎTRE ; manuel synthèses 5 à 7). Domaine, période, ensemble image, racines, amplitude,
 * asymptotes de sin, cos, tan, de A sin(ωx) + b, A cos(ωx) + b et de A tan(ωx). Socle d'écrans partagé
 * (`AppEcransTrigo`) ; écrans à la façon du professeur (`ui/definitionEcran.ts`, lot 4 de la saisie : séries
 * « … + k… » une par ligne, domaine « ℝ (tout) / ℝ (sauf) » + « x ≠ … », « AV : x = … », amplitude « N'existe pas /
 * Existe », ensemble image construit) ; `?code=` et papier : `DEFINITION_CT`, inchangée.
 */
const CONFIG: ConfigAppEcrans<ExerciceCT, PhaseCT> = {
  id: "56gen46",
  titre: "Caractéristiques de sin, cos et tan",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_ECRAN_CT,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCT,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteCT),
};

export function App56gen46() {
  return <AppEcransTrigo config={CONFIG} />;
}
