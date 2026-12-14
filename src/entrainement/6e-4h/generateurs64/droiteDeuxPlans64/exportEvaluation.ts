// Copie 6e (4h) de `5e-6h/generateurs56/droiteDeuxPlans/exportEvaluation.ts` (64gen44 ← 56gen154, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceDP64 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDP64 } from "./index";
import { DEFINITION_DP64 } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen44` « Droite donnée par deux plans ». */
export const profilDroiteDeuxPlans64 = (e: ExerciceDP64): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDroiteDeuxPlans64 = adaptateurEcrans56<ExerciceDP64, string>({
  def: DEFINITION_DP64,
  titreDocument: "Droite donnée par deux plans — Évaluation",
  nomFichierBase: "droite-deux-plans",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDP64,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "pointsConnus" ? (p === "pointA" ? 2 : 1) : p === "x" || p === "param" ? 2 : 1, critere: DEFINITION_DP64.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "pointsConnus"
      ? [
          { description: [tx("Point qui ne vérifie qu'une des deux équations")], cout: "−1" },
          { description: [tx("Coordonnées échangées")], cout: "−0,5" },
        ]
      : [
          { description: [tx("Vecteur normal d'un plan pris pour un vecteur directeur de la droite")], cout: "−2" },
          { description: [tx("Erreur de signe en passant r dans le second membre")], cout: "−1" },
        ],
  reponsesAcceptees: (e) => (e.famille === "pointsConnus" ? [[tx("Fractions ou décimaux exacts équivalents.")]] : [[tx("Tout point de la droite et tout multiple non nul du vecteur directeur ; toute écriture équivalente.")]]),
  criteres: (e) => ({ methode: 1, piege: e.famille === "orthogonale" || e.famille === "pointsConnus" ? 0 : 1, nombres: 0 }),
  profil: profilDroiteDeuxPlans64,
});
