// Copie 6e (4h) de `6e-6h/App6gen146.tsx` (64gen2 ← 6gen146, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import { AppEcransTrigo } from "../5e-4h/components5e/AppEcransTrigo";
import type { ConfigAppEcrans } from "../5e-4h/components5e/AppEcransTrigo";
import type { ExercicePuissances } from "./generateurs64/puissancesSansCalculatrice/core/puissancesSansCalculatrice.types";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExercicePuissances } from "./generateurs64/puissancesSansCalculatrice";
import { DEFINITION_PUISSANCES } from "./generateurs64/puissancesSansCalculatrice/ui/definitionPuissancesSansCalculatrice";
import type { PhasePuissances } from "./generateurs64/puissancesSansCalculatrice/ui/formatPuissancesSansCalculatrice";

/**
 * `64gen2` (copie 6e (4h) de `6gen146`) — « Puissances à exposant réel sans calculatrice » (processus 1 CONNAÎTRE).
 * Simplifier (règles (1), (2), (4), base a² réécrite) puis valeur exacte ; bases 1/a, 0,5, a^j écrites comme une
 * puissance de a, puis valeur en x₀. La famille « comparer a^u et a^v » de 6gen146 est retirée (pas au manuel 4h).
 * Puissances exactes uniquement (décision de l'utilisateur : pas de logarithme au ch. 2).
 * `?code=` : mêmes fonctions que l'adaptateur papier.
 */
const CONFIG: ConfigAppEcrans<ExercicePuissances, PhasePuissances> = {
  id: "64gen2",
  titre: "Puissances à exposant réel sans calculatrice",
  definition: DEFINITION_PUISSANCES,
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePuissances,
  genererVariante: construireAvecVariante,
  eyebrow: "6e (4h) — Entraînement",
  sousTitre: "Fonctions exponentielles et logarithmes",
};

export function App64gen2() {
  return <AppEcransTrigo config={CONFIG} />;
}
