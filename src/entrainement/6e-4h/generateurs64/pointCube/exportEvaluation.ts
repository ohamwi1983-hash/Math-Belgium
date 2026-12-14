// Copie 6e (4h) de `5e-6h/generateurs56/pointCube/exportEvaluation.ts` (64gen30 ← 56gen135, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExercicePC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./index";
import { DEFINITION_PC } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen30` « Placer un point dans un cube » (copie de celui de 56gen135 ; exercices 2 et 3 b du manuel 4h). */
export const profilPointCube64 = (e: ExercicePC): ProfilInstance => ({ casParticulier: null, forme: e.variante });

export const adaptateurEvaluationPointCube64 = adaptateurEcrans56<ExercicePC, string>({
  def: DEFINITION_PC,
  titreDocument: "Placer un point dans un cube — Évaluation",
  nomFichierBase: "point-cube",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_PC.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Vecteur laissé à sa place au lieu de partir du point de départ")], cout: "−2" },
    { description: [tx("Sens ou coefficient ½ oublié")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Le point nommé, avec la construction pas à pas.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: profilPointCube64,
});
