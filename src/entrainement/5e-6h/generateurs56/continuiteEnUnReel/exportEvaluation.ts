import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceContinuite } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceContinuite } from "./index";
import type { PhaseContinuite } from "./format";
import { aL, reponse } from "./format";
import { DEFINITION_CONTINUITE } from "./definition";

/**
 * Adaptateur papier de `56gen75` « Continue en a ? ». Énoncé papier = la fonction et le réel + UNE consigne
 * (« … est-elle continue en a ? Justifie à l'aide de la définition. ») ; les écrans vont au corrigé. Regroupable : la
 * fonction et le réel sont la ligne.
 */

type E = ExerciceContinuite;

const donneesPapier = (e: E): Frag[] => [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" et le réel "), lx(`a=${aL(e)}`), tx(".")];
const consignePapier = (): Frag[] => [tx("La fonction "), lx("f"), tx(" est-elle continue en "), lx("a"), tx(" ? Justifie à l'aide de la définition.")];

const reponseBreve = (e: E): Frag[] => [...reponse(e, "image"), tx(" ; "), ...reponse(e, "limites"), tx(" ; "), ...reponse(e, "conclusion")];

const POIDS: Record<PhaseContinuite, number> = { image: 1, limites: 2, conclusion: 1 };

export const adaptateurEvaluationContinuite = adaptateurEcrans56<E, PhaseContinuite>({
  def: DEFINITION_CONTINUITE,
  titreDocument: "Continuité en un réel — Évaluation",
  nomFichierBase: "continuite-en-un-reel",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceContinuite,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Image calculée avec la mauvaise ligne de la définition")], cout: "0 pt sur l'étape 1" },
    { description: [tx("Limite confondue avec l'image")], cout: "−1" },
    { description: [tx("Conclusion « continue » sans comparer la limite à "), lx(`f(${aL(e)})`)], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute justification par les deux critères de la définition (a dans le domaine, limite égale à l'image)")]],
  // Méthode imposée (la définition) ; piège dans les données pour toutes les variantes : ligne fermée, valeur isolée,
  // ou limite qui existe alors que f(a) n'existe pas — niveau identique partout (la feuille ne trahit pas le verdict).
  criteres: () => ({ methode: 0, piege: 1, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
