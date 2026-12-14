import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC } from "./index";
import { DEFINITION_DC } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen166` « Déterminant d'ordre 2, règle de Sarrus ». La calculatrice (Casio Graph Math+)
 * calcule un déterminant : profil `exacte` (sans calculatrice). */
export const profilDeterminantCalcul = (e: ExerciceDC): ProfilInstance => ({ casParticulier: null, forme: e.famille, calcul: "exacte" });

export const adaptateurEvaluationDeterminantCalcul = adaptateurEcrans56<ExerciceDC, string>({
  def: DEFINITION_DC,
  titreDocument: "Déterminant d'ordre 2, règle de Sarrus — Évaluation",
  nomFichierBase: "determinant-ordre-2-sarrus",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "ordre2" ? 4 : e.famille === "sens" ? 2 : p === "det" ? 1 : 1.5, critere: DEFINITION_DC.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "sens"
      ? [{ description: [tx("Déterminant « calculé » pour une matrice qui n'est pas carrée")], cout: "−2" }]
      : [
          { description: [tx(e.famille === "ordre2" ? "ad + cb au lieu de ad − cb" : "Somme montante ajoutée au lieu d'être soustraite")], cout: "−1" },
          { description: [tx("Erreur de signe dans un produit de facteurs négatifs")], cout: "−0,5" },
        ],
  reponsesAcceptees: () => [[tx("Valeur exacte (entier).")]],
  criteres: (e) => ({ methode: 0, piege: e.famille === "sens" ? 1 : 0, nombres: 0 }),
  profil: profilDeterminantCalcul,
});
