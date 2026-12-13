import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExercicePC } from "./index";

/** Profil de `56gen146` : pas de cas particulier (produit jamais nul) ; la Casio Graph Math+ ne fait pas de produit
 * scalaire en mode de base : aucun `calcul` (tiré « interdite » et « autorisée »). */
export const profilPsComposantes = (_e: ExercicePC): ProfilInstance => ({ casParticulier: null });
