import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceED } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceED } from "./index";
import { DEFINITION_ED } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen153` « Équations d'une droite de l'espace » (copie 3D de gen42). Le verdict d'appartenance
 * n'entre ni dans la `forme` ni dans les critères : la série B ne recopie pas l'issue de la A. */
export const profilEquationsDroite3D = (e: ExerciceED): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationEquationsDroite3D = adaptateurEcrans56<ExerciceED, string>({
  def: DEFINITION_ED,
  titreDocument: "Équations d'une droite de l'espace — Évaluation",
  nomFichierBase: "equations-droite-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceED,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "cart" || p === "verdict" ? 2 : 1, critere: DEFINITION_ED.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "appartient"
      ? [{ description: [tx("Conclusion tirée de la première équation seulement")], cout: "−2" }]
      : [
          { description: [tx("Point et vecteur directeur échangés, ou erreur de signe")], cout: "−1" },
          { description: [tx("Division par une composante nulle, ou une seule équation cartésienne")], cout: "−2" },
        ],
  reponsesAcceptees: () => [[tx("Tout point de la droite et tout multiple non nul du vecteur directeur ; toute paire d'équations équivalente.")]],
  criteres: (e) => ({ methode: e.famille === "pointVecteur" ? 0 : 1, piege: e.famille === "composanteNulle" || e.famille === "appartient" ? 1 : 0, nombres: 0 }),
  profil: profilEquationsDroite3D,
});
