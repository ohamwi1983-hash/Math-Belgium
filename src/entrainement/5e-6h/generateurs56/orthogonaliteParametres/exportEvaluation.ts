import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceOP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOP } from "./index";
import type { PhaseOP } from "./format";
import { reponse, reponseBreve, uL, vL } from "./format";
import { DEFINITION_OP } from "./definition";
import { profilOrthogonaliteParametres } from "./profil";

/** Adaptateur papier de `56gen148` « Vecteurs orthogonaux et paramètres » : données + UNE consigne (orthogonaux ?, valeur(s)
 * du paramètre, triangle rectangle ?). */

type E = ExerciceOP;
function consignePapier(e: E): Frag[] {
  if (e.famille === "test") return [tx("Les vecteurs "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" sont-ils orthogonaux ? Justifie par un calcul.")];
  if (e.famille === "triangle") return [tx("Le triangle ABC est-il rectangle ? Si oui, en quel sommet ? Justifie par des calculs.")];
  if (e.famille === "parametre1") return [tx("Détermine la valeur de "), lx(e.lettre), tx(" pour laquelle les vecteurs "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" sont orthogonaux.")];
  return [tx("Détermine toutes les valeurs de "), lx("k"), tx(" pour lesquelles les vecteurs "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" sont orthogonaux.")];
}
const POIDS: Record<PhaseOP, number> = { produit: 2, verdict: 2, expression: 2, solution: 2, valeurs: 2, produits: 3, verdictTriangle: 1 };

export const adaptateurEvaluationOrthogonaliteParametres = adaptateurEcrans56<E, PhaseOP>({
  def: DEFINITION_OP,
  titreDocument: "Vecteurs orthogonaux et paramètres — Évaluation",
  nomFichierBase: "vecteurs-orthogonaux-parametres",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOP,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Troisième composante oubliée")], cout: "−1" },
    { description: [tx(e.famille === "parametre2" ? "Une solution oubliée, ou Δ < 0 non vu" : e.famille === "triangle" ? "Vecteurs qui ne partent pas du sommet" : "Orthogonalité confondue avec la colinéarité")], cout: "−2" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente.")]],
  criteres: (e) => ({ methode: e.famille === "test" && !e.points ? 0 : e.famille === "parametre1" && !e.points ? 0 : 1, piege: 0, nombres: 0, lectures: e.famille === "test" ? ["verdict"] : e.famille === "triangle" ? ["verdictTriangle"] : [] }),
  profil: profilOrthogonaliteParametres,
});
