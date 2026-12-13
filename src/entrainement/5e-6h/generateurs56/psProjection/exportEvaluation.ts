import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePP } from "./index";
import type { PhasePP } from "./format";
import { psL, reponse, reponseBreve } from "./format";
import { DEFINITION_PP } from "./definition";
import { profilPsProjection } from "./profil";

/**
 * Adaptateur papier de `56gen144` « Produit scalaire par projection ». Énoncé papier = quadrillage + « Calcule AB⃗ • CD⃗
 * en projetant le vecteur oblique. » ; projection et sens sont des étapes du corrigé (figure annotée).
 */

type E = ExercicePP;
const consignePapier = (_e: E): Frag[] => [tx("Les mailles du quadrillage ont une unité de côté. Calcule le produit scalaire "), lx(psL()), tx(" à l'aide d'une projection orthogonale.")];
const POIDS: Record<PhasePP, number> = { projection: 1.5, sens: 1, produit: 1.5 };

export const adaptateurEvaluationPsProjection = adaptateurEcrans56<E, PhasePP>({
  def: DEFINITION_PP,
  titreDocument: "Produit scalaire par projection — Évaluation",
  nomFichierBase: "produit-scalaire-projection",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: () => [],
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Longueur du vecteur oblique au lieu de sa projection")], cout: "−2" },
    { description: [tx("Signe oublié (sens contraires)")], cout: "−1" },
  ],
  criteres: (e) => ({ methode: 1, piege: e.memeSens ? 0 : 1, nombres: 0, lectures: ["projection", "sens"] }),
  profil: profilPsProjection,
});
