import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceNewton } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceNewton } from "./index";
import type { PhaseNewton } from "./format";
import { n4, n6, reponse } from "./format";
import { DEFINITION_NEWTON } from "./definition";

/**
 * Adaptateur papier de `56gen107` « Méthode de Newton-Raphson » (exercice 20 du manuel). Énoncé papier = la fonction et
 * le départ + UNE consigne, la même quand la suite tourne en rond. Calculatrice indispensable (Casio Graph Math+).
 * Regroupable : la fonction et le départ sont la ligne.
 */

type E = ExerciceNewton;

const donneesPapier = (e: E): Frag[] => [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" et le départ "), lx(`x_{1}=${n6(e.x1)}`), tx(e.trig ? " (angles en radians)." : ".")];
const consignePapier = (): Frag[] => [
  tx("Applique la méthode de Newton-Raphson : calcule "),
  lx("x_{2}"),
  tx(" et "),
  lx("x_{3}"),
  tx(" (arrondis au millionième). Si la suite s'approche d'un zéro de "),
  lx("f"),
  tx(", donne ce zéro à "),
  lx("10^{-4}"),
  tx(" près ; sinon, explique ce qui se passe."),
];

const reponseBreve = (e: E): Frag[] => [...reponse(e, "x2"), tx(" ; "), ...reponse(e, "x3"), tx(" ; "), ...(e.cycle ? reponse(e, "conclusion") : [lx(`x\\approx ${n4(e.zero)}`)])];

const POIDS: Record<PhaseNewton, number> = { derivee: 0.5, formule: 0.5, x2: 1, x3: 1, zero: 1, conclusion: 1 };

const base = adaptateurEcrans56<E, PhaseNewton>({
  def: DEFINITION_NEWTON,
  titreDocument: "Méthode de Newton-Raphson — Évaluation",
  nomFichierBase: "newton-raphson",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceNewton,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Formule inversée : f′ ⁄ f au lieu de f ⁄ f′")], cout: "−1" },
    { description: [tx("Calculatrice en degrés")], cout: "−1" },
    { description: [tx("Arrêt avant que quatre décimales soient stables")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("x₂ et x₃ à "), lx("10^{-6}"), tx(" près ; le zéro à "), lx("10^{-4}"), tx(" près.")]],
  criteres: () => ({ methode: 0, piege: 1, nombres: 1, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.variante === "cycle" ? "polynome" : e.variante, calcul: "calculatrice" }),
  calculatriceIndispensable: true,
});

/** Niveau et durée identiques quand la suite tourne en rond : quatre étapes qui transforment (dérivée, x₂, x₃, suite) et
 * une de connaissance (la formule, comptée comme une lecture), méthode 0 (imposée), piège 1 (le cycle est dans les
 * données), nombres 1 (calculatrice), `sansCharge`. */
export const adaptateurEvaluationNewton: typeof base = {
  ...base,
  criteresDifficulte: () => ({ etapesTransformation: 4, etapesLecture: 1, lettresSansCharge: [], methode: 0, piege: 1, nombres: 1, sansCharge: true }),
};
