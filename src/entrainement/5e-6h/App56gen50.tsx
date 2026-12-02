import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExerciceOscillogramme } from "./generateurs56/oscillogramme";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOscillogramme } from "./generateurs56/oscillogramme";
import { DEFINITION_OSCILLO } from "./generateurs56/oscillogramme/definition";
import type { PhaseOscillo } from "./generateurs56/oscillogramme/format";

/**
 * `56gen50` — « Tension et courant alternatifs : lire un oscillogramme » (5e (6h), « Fonctions trigonométriques »,
 * point 11, processus 3 TRANSFÉRER). Oscillogramme (sensibilités en ms et V par division) : a, T et f, ω exacte, φ
 * par l'abscisse d'un maximum ; courant i(t) = I_max sin(100πt + φ) : T, f, I_max, φ et i(0). Socle d'écrans
 * partagé ; `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExerciceOscillogramme, PhaseOscillo> = {
  id: "56gen50",
  titre: "Tension et courant alternatifs : lire un oscillogramme",
  eyebrow: "5e (6h) — Entraînement",
  sousTitre: "Fonctions trigonométriques",
  definition: DEFINITION_OSCILLO,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOscillogramme,
  genererVariante: construireAvecVarianteId,
  largeurFigure: 520,
  figureToujoursVisible: true,
};

export function App56gen50() {
  return <AppEcransTrigo config={CONFIG} />;
}
