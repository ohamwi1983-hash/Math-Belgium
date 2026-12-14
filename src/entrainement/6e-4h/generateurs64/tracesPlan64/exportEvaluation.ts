// Copie 6e (4h) de `5e-6h/generateurs56/tracesPlan/exportEvaluation.ts` (64gen48 ← 56gen158, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceTP64 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTP64 } from "./index";
import { DEFINITION_TP64 } from "./definition";
import { consignePapier, donnees, figurePapier, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen48` « Traces d'un plan ». Les verdicts tirés n'entrent ni dans la `forme` ni dans les critères. */
export const profilTracesPlan64 = (e: ExerciceTP64): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationTracesPlan64 = adaptateurEcrans56<ExerciceTP64, string>({
  def: DEFINITION_TP64,
  titreDocument: "Traces d'un plan — Évaluation",
  nomFichierBase: "traces-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTP64,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  figurePapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "associer" ? 4 : p === "trace" || p === "cart" ? 2 : 1, critere: DEFINITION_TP64.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "associer"
      ? [
          { description: [tx("Nombres lus sur les axes pris pour les coefficients de x, y et z")], cout: "−2" },
          { description: [tx("Axes confondus (x, y et z lus sur le mauvais axe)")], cout: "−2" },
        ]
      : [
          { description: [tx("Second membre multiplié au lieu d'être divisé, ou signe oublié")], cout: "−1" },
          { description: [tx("Point d'intersection donné pour un axe parallèle au plan")], cout: "−1" },
        ],
  reponsesAcceptees: () => [[tx("Toute équation équivalente (de la trace : deux plans qui la contiennent).")]],
  criteres: (e) => ({ methode: e.famille === "axes" ? 0 : 1, piege: 1, nombres: 0, ...(e.famille === "associer" ? { lectures: ["equation"] } : {}) }),
  profil: profilTracesPlan64,
});
