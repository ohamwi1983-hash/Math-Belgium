import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceHospital } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceHospital } from "./index";
import type { PhaseHospital } from "./format";
import { limiteEnonceL, phasesHospital, reponse } from "./format";
import { DEFINITION_HOSPITAL } from "./definition";

/**
 * Adaptateur papier de `56gen106` « Règle de L'Hospital » (synthèse 15, exercice 22 du manuel). Énoncé papier = la
 * limite + UNE consigne, la même que la forme soit indéterminée ou non (le piège de l'ex. 22 j) : « Calcule cette limite,
 * à l'aide de la règle de L'Hospital s'il y a lieu. » Regroupable : la limite est la ligne.
 */

type E = ExerciceHospital;

const donneesPapier = (e: E): Frag[] => [tx("On considère la limite "), lx(limiteEnonceL(e)), tx(e.trig ? " (angles en radians)." : ".")];
const consignePapier = (): Frag[] => [tx("Calcule cette limite, à l'aide de la règle de L'Hospital s'il y a lieu.")];

function reponseBreve(e: E): Frag[] {
  const fin = phasesHospital(e)[phasesHospital(e).length - 1];
  return e.piege ? [...reponse(e, fin), tx(" (pas de forme indéterminée : calcul direct)")] : reponse(e, fin);
}

/** Poids par écran (somme 4). */
function poids(e: E, p: PhaseHospital): number {
  const n = phasesHospital(e).length;
  if (n === 4) return 1;
  if (p === "forme") return 1;
  return 1.5;
}

const base = adaptateurEcrans56<E, PhaseHospital>({
  def: DEFINITION_HOSPITAL,
  titreDocument: "Règle de L'Hospital — Évaluation",
  nomFichierBase: "regle-hospital",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceHospital,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: poids(e, p), critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Règle appliquée sans forme indéterminée")], cout: "−2" },
    { description: [tx("Dérivée du quotient au lieu des dérivées du numérateur et du dénominateur")], cout: "−1" },
    { description: [tx("Signe du dénominateur oublié à gauche ou à droite")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute méthode juste (factorisation, limite remarquable) donne le même résultat.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});

/** Niveau et durée identiques que la forme soit indéterminée ou non (le piège a trois écrans) : trois étapes qui
 * transforment (quatre quand la règle est appliquée deux fois), méthode 1 (choisir la règle ou le calcul direct),
 * piège 1 (le cas qui n'en est pas un est dans les données), `sansCharge`. */
export const adaptateurEvaluationHospital: typeof base = {
  ...base,
  criteresDifficulte: (e) => ({ etapesTransformation: e.variante === "deuxFois" ? 4 : 3, etapesLecture: 0, lettresSansCharge: [], methode: 1, piege: 1, nombres: 0, sansCharge: true }),
};
