// Copie 6e (4h) de `5e-6h/generateurs56/equationsPlan/exportEvaluation.ts` (64gen45 ← 56gen155, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceEP64 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEP64 } from "./index";
import { DEFINITION_EP64 } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen45` « Équations d'un plan ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilEquationsPlan64 = (e: ExerciceEP64): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationEquationsPlan64 = adaptateurEcrans56<ExerciceEP64, string>({
  def: DEFINITION_EP64,
  titreDocument: "Équations d'un plan — Évaluation",
  nomFichierBase: "equations-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEP64,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "cart" || p === "pointA" ? 2 : 1, critere: DEFINITION_EP64.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "pointsDuPlan"
      ? [
          { description: [tx("Signe oublié en changeant un terme de membre")], cout: "−1" },
          { description: [tx("Coefficient de l'inconnue oublié (pas de division)")], cout: "−1" },
        ]
      : [
          { description: [tx("Vecteur directeur pris pour un vecteur normal")], cout: "−2" },
          { description: [tx("Second membre de l'équation faux (point non vérifié)")], cout: "−1" },
        ],
  reponsesAcceptees: (e) =>
    e.famille === "pointsDuPlan" ? [[tx("Fractions ou décimaux exacts équivalents.")]] : [[tx("Toute équation proportionnelle ; tout point du plan et tout couple de vecteurs directeurs non parallèles.")]],
  criteres: (e) => ({ methode: e.famille === "pointsDuPlan" ? 0 : 1, piege: e.famille === "parametriquesVersCart" ? 1 : 0, nombres: 0 }),
  profil: profilEquationsPlan64,
});
