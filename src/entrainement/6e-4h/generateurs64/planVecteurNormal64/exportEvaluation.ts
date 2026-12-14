// Copie 6e (4h) de `5e-6h/generateurs56/planVecteurNormal/exportEvaluation.ts` (64gen46 ← 56gen156, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceVN64 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceVN64 } from "./index";
import { DEFINITION_VN64 } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen46` « Plan et vecteur normal ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilPlanVecteurNormal64 = (e: ExerciceVN64): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationPlanVecteurNormal64 = adaptateurEcrans56<ExerciceVN64, string>({
  def: DEFINITION_VN64,
  titreDocument: "Plan et vecteur normal — Évaluation",
  nomFichierBase: "plan-vecteur-normal",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceVN64,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "cart" ? 2 : 1, critere: DEFINITION_VN64.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Coordonnées d'un point prises pour les composantes du vecteur normal")], cout: "−2" },
    { description: [tx("Signe du second membre (x − x_A mal développé)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Tout multiple non nul du vecteur normal ; toute équation proportionnelle.")]],
  criteres: (e) => ({ methode: e.famille === "pointNormal" ? 0 : 1, piege: e.famille === "pointNormal" ? 1 : 0, nombres: 0 }),
  profil: profilPlanVecteurNormal64,
});
