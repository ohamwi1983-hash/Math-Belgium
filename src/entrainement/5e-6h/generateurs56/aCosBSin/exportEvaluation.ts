import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceACB } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceACB } from "./index";
import type { PhaseACB } from "./format";
import { reponse } from "./format";
import { DEFINITION_ACB } from "./definition";

/**
 * Adaptateur papier de `56gen124` « a·cos x + b·sin x = c » (synthèse 10, exercice 7 série 5). Énoncé papier = l'équation
 * + UNE consigne (la même avec ou sans solution ; regroupée a), b), c)). Les valeurs arrondies demandent la calculatrice
 * (`calcul: 'calculatrice'`) ; les angles remarquables se font sans.
 */

type E = ExerciceACB;

const donneesPapier = (e: E): Frag[] => [tx("On considère l'équation "), lx(e.equationL), tx(".")];
const consignePapier = (): Frag[] => [
  tx("Résous cette équation dans "),
  lx("\\mathbb{R}"),
  tx(" en écrivant son premier membre sous la forme "),
  lx("r\\sin(x+\\theta)"),
  tx(" (valeurs exactes si possible, sinon arrondies au centième)."),
];

const POIDS: Record<PhaseACB, number> = { r: 0.5, theta: 1, equation: 1, solutions: 1.5 };

export const adaptateurEvaluationACosBSin = adaptateurEcrans56<E, PhaseACB>({
  def: DEFINITION_ACB,
  titreDocument: "L'équation a cos x + b sin x = c — Évaluation",
  nomFichierBase: "a-cos-b-sin",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceACB,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve: (e) => reponse(e, "solutions"),
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Angle θ pris sur tan θ = a ⁄ b sans regarder le signe de cos θ")], cout: "−1" },
    { description: [tx("Deuxième série de solutions oubliée")], cout: "−1" },
    { description: [tx("Condition c² ⩽ a² + b² non vérifiée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente des séries (k entier) ; θ à 2π près.")]],
  criteres: (e) => ({ methode: 1, piege: 1, nombres: e.exact ? 0 : 1, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.exact ? "remarquable" : "approche", ...(e.exact ? {} : { calcul: "calculatrice" as const }) }),
});
