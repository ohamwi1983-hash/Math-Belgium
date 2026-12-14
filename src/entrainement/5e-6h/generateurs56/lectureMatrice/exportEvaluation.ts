import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceLM } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLM } from "./index";
import { DEFINITION_LM } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen165` « Lire et écrire une matrice ». */
export const profilLectureMatrice = (e: ExerciceLM): ProfilInstance => ({ casParticulier: null, forme: e.famille, calcul: "exacte" });

export const adaptateurEvaluationLectureMatrice = adaptateurEcrans56<ExerciceLM, string>({
  def: DEFINITION_LM,
  titreDocument: "Lire et écrire une matrice — Évaluation",
  nomFichierBase: "lire-ecrire-matrice",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLM,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.famille === "genre" ? (p === "genre" ? 1 : 1.5) : 4, critere: DEFINITION_LM.reponseAttendue(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "systeme"
      ? [
          { description: [tx("Signe d'un terme passé dans l'autre membre gardé")], cout: "−0,5 par ligne" },
          { description: [tx("Inconnue absente non remplacée par 0, ou colonnes dans le désordre")], cout: "−0,5 par ligne" },
        ]
      : [{ description: [tx("Ligne et colonne échangées (genre n × p, a_ji au lieu de a_ij)")], cout: "−1" }],
  reponsesAcceptees: () => [[tx("Décimaux ou fractions équivalents (3,5 ou 7/2).")]],
  criteres: (e) => ({ methode: 0, piege: e.famille === "systeme" ? 1 : 0, nombres: 0, ...(e.famille === "genre" ? { lectures: ["genre", "terme", "place"] } : {}) }),
  profil: profilLectureMatrice,
});
