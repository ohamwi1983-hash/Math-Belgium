// Copie 6e (4h) de `5e-6h/generateurs56/milieuGravite/exportEvaluation.ts` (64gen34 ← 56gen139, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceMG } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceMG } from "./index";
import { DEFINITION_MG } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen34` « Milieu d'un segment » (copie de celui de 56gen139, sans le centre de gravité). */
export const profilMilieuSegment64 = (e: ExerciceMG): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationMilieuSegment64 = adaptateurEcrans56<ExerciceMG, string>({
  def: DEFINITION_MG,
  titreDocument: "Milieu d'un segment — Évaluation",
  nomFichierBase: "milieu-segment",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceMG,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "milieu" ? 4 : 2, critere: DEFINITION_MG.reponseAttendue(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx(e.famille === "extremite" ? "Facteur 2 oublié (B = A + AM au lieu de A + 2·AM), ou vecteur opposé" : "Différence au lieu de la somme, ou somme non divisée par 2")], cout: "−1" },
    { description: [tx("Cote z oubliée ou mal calculée")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Fractions ou décimaux exacts équivalents (5/2 ou 2,5).")]],
  criteres: (e) => ({ methode: e.famille === "milieu" ? 0 : 1, piege: e.famille === "extremite" ? 1 : 0, nombres: 0 }),
  profil: profilMilieuSegment64,
});
