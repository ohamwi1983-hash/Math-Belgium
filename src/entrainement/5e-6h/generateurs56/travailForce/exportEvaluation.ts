import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceTF } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTF } from "./index";
import type { PhaseTF } from "./format";
import { reponse, reponseBreve } from "./format";
import { DEFINITION_TF } from "./definition";
import { profilTravailForce } from "./profil";

/** Adaptateur papier de `56gen150` « Travail d'une force » : situation (+ figure) + UNE consigne (le travail, et s'il
 * est moteur, résistant ou nul). */

type E = ExerciceTF;
function consignePapier(e: E): Frag[] {
  if (e.famille === "composantes") return [tx("Calcule le travail "), lx("W=\\vec{F}\\bullet\\vec{d}"), tx(" de la force. Est-il moteur, résistant ou nul ?")];
  const qui = e.famille === "angle" ? (e.contexte === "freins" ? "de la force de freinage" : "de la force") : "du poids";
  return [tx(`Calcule le travail ${qui} (en joules, arrondi à l'unité). Est-il moteur, résistant ou nul ?`)];
}
const POIDS: Record<PhaseTF, number> = { nature: 1, travail: 3, poids: 1, angle: 1, travailComp: 3, natureComp: 1 };

export const adaptateurEvaluationTravailForce = adaptateurEcrans56<E, PhaseTF>({
  def: DEFINITION_TF,
  titreDocument: "Travail d'une force — Évaluation",
  nomFichierBase: "travail-force",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTF,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Signe du travail résistant oublié")], cout: "−1" },
    { description: [tx(e.famille === "pente" ? "Angle de la pente pris pour l'angle entre le poids et le déplacement" : e.famille === "poids" ? "Masse au lieu du poids (g oublié)" : "Cosinus oublié, ou calculatrice en radians")], cout: "−2" },
  ],
  reponsesAcceptees: () => [[tx("Arrondi à l'unité, ou plus précis ; l'unité J est facultative.")]],
  criteres: (e) => ({ methode: e.famille === "pente" ? 2 : e.famille === "poids" ? 1 : 0, piege: e.famille === "angle" && e.theta >= 90 ? 1 : 0, nombres: e.famille === "composantes" ? 0 : 1, lectures: e.famille === "angle" ? ["nature"] : e.famille === "composantes" ? ["natureComp"] : [] }),
  profil: profilTravailForce,
});
