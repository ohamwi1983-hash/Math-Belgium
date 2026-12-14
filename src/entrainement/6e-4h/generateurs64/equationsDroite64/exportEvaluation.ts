// Copie 6e (4h) de `5e-6h/generateurs56/equationsDroite3D/exportEvaluation.ts` (64gen43 ← 56gen153, chantier GÉNÉRATEURS A du chapitre 4 « Géométrie analytique de l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceED64 } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceED64 } from "./index";
import { DEFINITION_ED64 } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen43` « Équations d'une droite de l'espace ». La coordonnée donnée et la forme de d
 * (`pointDeDroite`) n'entrent ni dans la `forme` ni dans les critères. */
export const profilEquationsDroite64 = (e: ExerciceED64): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationEquationsDroite64 = adaptateurEcrans56<ExerciceED64, string>({
  def: DEFINITION_ED64,
  titreDocument: "Équations d'une droite de l'espace — Évaluation",
  nomFichierBase: "equations-droite-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceED64,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "cart" || p === "point" ? 2 : 1, critere: DEFINITION_ED64.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "pointDeDroite"
      ? [
          { description: [tx("Erreur de signe sur r, ou rapport pris à l'envers")], cout: "−1" },
          { description: [tx("Point et vecteur directeur échangés")], cout: "−1" },
        ]
      : [
          { description: [tx("Point et vecteur directeur échangés, ou erreur de signe")], cout: "−1" },
          { description: [tx("Division par une composante nulle, ou une seule équation cartésienne")], cout: "−2" },
        ],
  reponsesAcceptees: (e) =>
    e.famille === "pointDeDroite" ? [[tx("Fractions ou décimaux exacts équivalents.")]] : [[tx("Tout point de la droite et tout multiple non nul du vecteur directeur ; toute paire d'équations équivalente.")]],
  criteres: (e) => ({ methode: e.famille === "pointVecteur" ? 0 : 1, piege: e.famille === "composanteNulle" || e.famille === "droiteParallele" ? 1 : 0, nombres: 0 }),
  profil: profilEquationsDroite64,
});
