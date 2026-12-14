import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceAK } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAK } from "./index";
import type { PhaseAK } from "./format";
import { F1, F2, adj, angleL, reponse, reponseBreve, segL } from "./format";
import { DEFINITION_AK } from "./definition";
import { profilAlKashi } from "./profil";

/** Adaptateur papier de `56gen149` « Théorème d'Al Kashi » : données (+ figure des forces) + UNE consigne. */

type E = ExerciceAK;
function consignePapier(e: E): Frag[] {
  if (e.famille === "cote") return [tx("Calcule la longueur "), lx(segL(adj(e).k3)), tx(e.exact ? " (valeur exacte)." : " (arrondis au centième).")];
  if (e.famille === "resultante") return [tx("Calcule l'intensité de la résultante "), lx(`${F1}+${F2}`), tx(" (arrondis au dixième de newton).")];
  return [tx("Calcule l'amplitude de l'angle "), lx(angleL(e)), tx(" du triangle ABC (arrondis au dixième de degré).")];
}
const POIDS: Record<PhaseAK, number> = { carre: 2.5, cote: 1.5, cos: 2.5, angle: 1.5, longueurs: 2.5, produit: 1.5, resultante: 2.5 };

export const adaptateurEvaluationAlKashi = adaptateurEcrans56<E, PhaseAK>({
  def: DEFINITION_AK,
  titreDocument: "Théorème d'Al Kashi — Évaluation",
  nomFichierBase: "theoreme-al-kashi",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAK,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx(e.famille === "resultante" ? "Signe « − » au lieu de « + » (angle entre les forces)" : "Signe « + » devant 2bc·cos, ou côté opposé mal choisi")], cout: "−2" },
    { description: [tx("Racine oubliée, ou calculatrice en radians")], cout: "−1" },
  ],
  reponsesAcceptees: (e) => [[tx(e.famille === "cote" && e.exact ? "Toute écriture exacte équivalente (√ ou sqrt)." : "Arrondi demandé, ou plus précis.")]],
  criteres: (e) => ({ methode: e.famille === "coordonnees" || e.famille === "resultante" ? 2 : 1, piege: 0, nombres: e.famille === "cote" && e.exact ? 0 : 1 }),
  profil: profilAlKashi,
  calculatriceIndispensable: ["angle", "coordonnees", "resultante"],
});
