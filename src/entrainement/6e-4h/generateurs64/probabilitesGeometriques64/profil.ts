// Copie 6e (4h) de `6e-6h/generateurs6e/probabilitesGeometriques/profil.ts` (64gen62 ← 6gen162, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { ExerciceProbaGeo } from "../../../6e-6h/core6e/probabilitesGeometriques";

/**
 * Profil d'instance (tirage équilibré, `AdaptateurFeuilleExercices.profilInstance`) sorti de
 * `exportEvaluation.ts` le 10/12/2026 : module LÉGER, importé aussi par l'appli du générateur (tirages neufs
 * sans cas particulier, `export/casParticulierFacultatif.ts`) sans y embarquer l'adaptateur papier.
 */

const SOUS_TYPE = (e: ExerciceProbaGeo): string => {
  switch (e.variante) {
    case "carreDisque":
    case "rectangleQuart":
      return e.hors ? "hors" : "dans";
    case "segment":
      return e.type;
    case "rendezVous":
      return e.rencontre ? "rencontre" : "pas";
    default:
      return "";
  }
};


export function profilProbaGeo(e: ExerciceProbaGeo): ProfilInstance {
  const st = SOUS_TYPE(e);
  return { casParticulier: e.variante === "cible" && e.r1 === 0 ? "disque-central" : null, forme: st ? `${e.variante}|${st}` : e.variante };
}
