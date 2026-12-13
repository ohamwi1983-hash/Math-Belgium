import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC } from "./index";
import type { PhaseDC } from "./format";
import { consigne, donneesFrag, reponse, reponseBreve } from "./format";
import { DEFINITION_DC } from "./definition";

/**
 * Adaptateur papier de `56gen129` « Distances dans un cube » (synthèse 6). Énoncé papier = cube (figure, points nommés) +
 * UNE consigne : la distance demandée, en justifiant la position du pied (ou de la perpendiculaire commune). Pas de
 * regroupement : chaque exercice a sa figure.
 */

type E = ExerciceDC;

const consignePapier = (e: E): Frag[] => [...consigne(e, "distance"), tx(e.gabarit.pied ? " Justifie la position du pied de la perpendiculaire." : " Justifie le choix de la perpendiculaire commune.")];

const POIDS: Record<PhaseDC, number> = { designation: 2, distance: 2 };

export const profilDistancesCube = (e: E): ProfilInstance => ({ casParticulier: null, forme: e.arete === null ? "litterale" : "numerique" });

export const adaptateurEvaluationDistancesCube = adaptateurEcrans56<E, PhaseDC>({
  def: DEFINITION_DC,
  titreDocument: "Distances dans un cube — Évaluation",
  nomFichierBase: "distances-cube",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donneesFrag,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Pied (ou perpendiculaire commune) mal placé : segment oblique")], cout: "−2" },
    { description: [tx("Racine carrée oubliée, ou valeur approchée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (par exemple 4/√3 pour 4√3/3).")]],
  criteres: (e) => ({ methode: e.gabarit.famille === "pointDroite" && e.gabarit.id !== "A-BH" ? 1 : 2, piege: 1, nombres: 0 }),
  profil: profilDistancesCube,
});
