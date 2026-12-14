// Copie 6e (4h) de `5e-6h/generateurs56/coordonneesEspace/exportEvaluation.ts` (64gen28 ← 56gen131, chantier GÉNÉRATEURS A du chapitre 3 « Calcul vectoriel dans l'espace », 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceCE } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceCE } from "./index";
import { DEFINITION_CE } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/**
 * Adaptateur papier de `64gen28` (copie de celui de 56gen131) « Coordonnées d'un point de l'espace » : énoncé = données + figure du repère + UNE
 * consigne (sommet, milieu, distance) ; les trois écrans deviennent les étapes du corrigé. Pas de regroupement : chaque
 * exercice a sa figure.
 */
export const profilCoordonneesEspace64 = (e: ExerciceCE): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationCoordonneesEspace64 = adaptateurEcrans56<ExerciceCE, string>({
  def: DEFINITION_CE,
  titreDocument: "Coordonnées d'un point de l'espace — Évaluation",
  nomFichierBase: "coordonnees-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceCE,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: p === "distance" ? 1.5 : p === "milieu" ? 1 : 1.5, critere: DEFINITION_CE.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Abscisse et ordonnée échangées, ou cote oubliée")], cout: "−1" },
    { description: [tx("Milieu calculé par une différence, ou somme non divisée par 2")], cout: "−1" },
    { description: [tx("Distance sans la racine, ou avec deux carrés seulement")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (par exemple √45 pour 3√5, 2,5 pour 5/2).")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "decale" ? 1 : 0, nombres: 0 }),
  profil: profilCoordonneesEspace64,
});
