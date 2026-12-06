import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDicho } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDicho } from "./index";
import type { PhaseDicho } from "./format";
import { intervalleL, precisionL, reponse } from "./format";
import { DEFINITION_DICHO } from "./definition";

/**
 * Adaptateur papier de `56gen79` « Dichotomie » (ex. 8 du manuel). Énoncé papier = la fonction et l'intervalle + UNE
 * consigne, la même dans le cas impossible : « Si possible, détermine par dichotomie un zéro de f … à … près. Sinon,
 * justifie. » Calculatrice indispensable (Casio Graph Math+). Regroupable : la fonction et l'intervalle sont la ligne.
 */

type E = ExerciceDicho;

const donneesPapier = (e: E): Frag[] => [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur l'intervalle "), lx(intervalleL(e.a, e.b)), tx(e.variante === "trigo" ? " (angles en radians)." : ".")];
const consignePapier = (e: E): Frag[] => [tx("Si c'est possible, détermine par dichotomie un zéro de "), lx("f"), tx(" à "), lx(precisionL(e.precision)), tx(" près. Sinon, justifie.")];

const reponseBreve = (e: E): Frag[] => (e.impossible ? [...reponse(e, "commencer"), tx(" "), ...reponse(e, "zeros")] : [...reponse(e, "nombrePas"), tx(" ; "), ...reponse(e, "valeur")]);

const POIDS: Record<PhaseDicho, number> = { depart: 0.5, commencer: 0.5, pas1: 0.75, pas2: 0.75, nombrePas: 0.5, valeur: 1, zeros: 3 };

const base = adaptateurEcrans56<E, PhaseDicho>({
  def: DEFINITION_DICHO,
  titreDocument: "Dichotomie — Évaluation",
  nomFichierBase: "dichotomie",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDicho,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Dichotomie commencée sans vérifier les signes aux bornes")], cout: "−1" },
    { description: [tx("Moitié gardée où f ne change pas de signe")], cout: "−1" },
    { description: [tx("« Aucun zéro » conclu de f(a) · f(b) > 0 seulement")], cout: "−1" },
  ],
  reponsesAcceptees: (e) => [[tx("Toute valeur à moins de "), lx(precisionL(e.precision)), tx(" du zéro")]],
  // Méthode imposée (dichotomie) ; piège dans les données : le cas impossible. Calculatrice : f(m), valeur approchée.
  criteres: () => ({ methode: 1, piege: 1, nombres: 1, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.variante, calcul: "calculatrice" }),
  calculatriceIndispensable: true,
});

/** Niveau et durée identiques dans les deux verdicts (le cas impossible a trois écrans) : ceux des six écrans du cas
 * ordinaire — cinq étapes qui transforment (le nombre de pas se lit sur la formule de l'amplitude : une lecture),
 * `sansCharge` ; la feuille d'exercices imprime le niveau, il ne doit pas trahir le verdict. */
export const adaptateurEvaluationDicho: typeof base = {
  ...base,
  criteresDifficulte: () => ({ etapesTransformation: 5, etapesLecture: 1, lettresSansCharge: [], methode: 1, piege: 1, nombres: 1, sansCharge: true }),
};
