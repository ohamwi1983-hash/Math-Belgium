import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceFormeSinus } from "./generateurs56/formeSinus";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceFormeSinus } from "./generateurs56/formeSinus";
import { DEFINITION_FORME_SINUS_ECRAN } from "./generateurs56/formeSinus/ecran";
import { casParticulierFacultatif } from "../export/casParticulierFacultatif";
import { profilFormeSinus } from "./generateurs56/formeSinus/exportEvaluation";

/** Tirages NEUFS sans cas particulier (« cas particulier facultatif partout », 10/12/2026) ; un `?code=` rejoue sa graine telle quelle. */
const CAS = casParticulierFacultatif("56gen47", profilFormeSinus);

/**
 * `56gen47` — « Écrire une sinusoïde sous la forme A sin(ωx + φ) + b » (5e (6h), « Fonctions trigonométriques »,
 * point 8, processus 2 APPLIQUER). Quatre écrans : A et b, égalité des angles associés (choix fermé), ω et φ
 * ramené dans ]−π ; π], vérification en un point. Socle d'écrans partagé (`AppEcransTrigo`) ; `?code=` : mêmes
 * fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceFormeSinus, string> = {
  id: "56gen47",
  titre: "Écrire une sinusoïde sous la forme A sin(ωx + φ) + b",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_FORME_SINUS_ECRAN,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceFormeSinus,
  casParticulier: CAS,
  genererVariante: construireAvecVarianteId,
};

export function App56gen47() {
  return <AppEcransTrigo config={CONFIG} />;
}
