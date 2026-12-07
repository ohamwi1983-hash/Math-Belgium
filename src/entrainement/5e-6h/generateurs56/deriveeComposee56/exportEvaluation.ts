import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceComposee } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComposee } from "./index";
import type { PhaseComposee } from "./format";
import { reponse } from "./format";
import { DEFINITION_COMPOSEE } from "./definition";

/**
 * Adaptateur papier de `56gen103` « Dériver une composée ». Énoncé papier = la fonction + UNE consigne (« Calcule f′(x). ») ;
 * les quatre écrans deviennent les étapes du corrigé. Regroupable (une ligne « f(x) = … » par exercice).
 */

type E = ExerciceComposee;

const donneesPapier = (e: E): Frag[] => [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(".")];
const consignePapier = (e: E): Frag[] => [tx("Calcule "), lx("f'(x)"), tx(e.famille === "trigo" || e.famille === "melange" ? " (angles en radians)." : ".")];
const reponseBreve = (e: E): Frag[] => [lx(`f'(x)=${e.fpL}`)];

const POIDS: Record<PhaseComposee, number> = { decomposer: 1, deriveeU: 0.5, deriveeG: 0.5, derivee: 2 };

export const adaptateurEvaluationComposee = adaptateurEcrans56<E, PhaseComposee>({
  def: DEFINITION_COMPOSEE,
  titreDocument: "Dérivée d'une fonction composée — Évaluation",
  nomFichierBase: "derivee-composee",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceComposee,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Facteur "), lx("u'(x)"), tx(" oublié")], cout: "−1" },
    { description: [lx("g'(x)"), tx(" écrit à la place de "), lx("g'\\big(u(x)\\big)")], cout: "−1" },
    ...(e.exterieure === "cos" || e.gabarit === "T-cos3" || e.gabarit === "M-racineCos" ? [{ description: [tx("Signe « − » de la dérivée du cosinus oublié")], cout: "−0,5" }] : []),
  ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente de "), lx("f'(x)"), tx(", simplifiée ou non ; toute décomposition valable")]],
  // Méthode imposée (règle de la chaîne) ; pas de piège dans les données.
  criteres: () => ({ methode: 0, piege: 0, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: e.famille }),
});
