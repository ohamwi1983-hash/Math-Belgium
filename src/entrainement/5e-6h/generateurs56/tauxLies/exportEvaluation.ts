import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceTL } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTL } from "./index";
import type { PhaseTL } from "./format";
import { reponse } from "./format";
import { DEFINITION_TL } from "./definition";

/**
 * Adaptateur papier de `56gen108` « Taux liés » (exercices 28, 35 b, 36 du manuel). Énoncé papier = la situation et sa
 * question + UNE consigne sans méthode imposée au-delà de l'idée des taux liés. Contexte propre à chaque instance : pas de
 * regroupement. Aucun `calcul` : la valeur exacte est acceptée (tirée « interdite » et « autorisée »).
 */

type E = ExerciceTL;

const donneesPapier = (e: E): Frag[] => [...e.situation, tx(" "), ...e.question];
const consignePapier = (): Frag[] => [tx("Réponds en dérivant par rapport au temps une relation entre les grandeurs (valeur exacte, ou arrondie au millième).")];

const POIDS: Record<PhaseTL, number> = { relation: 1.5, derivee: 1, valeur: 1.5 };

export const adaptateurEvaluationTL = adaptateurEcrans56<E, PhaseTL>({
  def: DEFINITION_TL,
  titreDocument: "Taux liés — Évaluation",
  nomFichierBase: "taux-lies",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTL,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve: (e) => reponse(e, "valeur"),
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Valeur de l'instant remplacée avant de dériver")], cout: "−1" },
    { description: [tx("Règle de la chaîne oubliée (x′, h′, r′ absents)")], cout: "−1" },
    { description: [tx("Signe de la vitesse qui ne correspond pas au sens")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Valeur exacte, ou décimale arrondie au millième.")]],
  criteres: (e) => ({ methode: e.methode, piege: 0, nombres: 1 }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
