import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePF } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePF } from "./index";
import type { PhasePF } from "./format";
import { psL, reponse, reponseBreve } from "./format";
import { DEFINITION_PF } from "./definition";
import { profilPsFigures } from "./profil";

/** Adaptateur papier de `56gen145` « Produit scalaire dans une figure » : figure (vecteurs en couleur) + « Calcule …
 * (valeur exacte). Justifie. » ; l'angle ou le projeté est l'étape a du corrigé. */

type E = ExercicePF;
const consignePapier = (e: E): Frag[] => [tx("Calcule le produit scalaire "), lx(psL(e)), tx(" (valeur exacte). Justifie.")];
const POIDS: Record<PhasePF, number> = { angle: 2, pied: 2, valeur: 2 };

export const adaptateurEvaluationPsFigures = adaptateurEcrans56<E, PhasePF>({
  def: DEFINITION_PF,
  titreDocument: "Produit scalaire dans une figure — Évaluation",
  nomFichierBase: "produit-scalaire-figure",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePF,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Angle lu sans ramener les vecteurs à la même origine (signe faux)")], cout: "−2" },
    { description: [tx("Arête non élevée au carré, ou valeur approchée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (par exemple 9/2 ou 4,5).")]],
  criteres: (e) => ({ methode: e.gabarit.pied ? 2 : 1, piege: e.gabarit.angle !== undefined && e.gabarit.angle > 90 ? 1 : 0, nombres: 0 }),
  profil: profilPsFigures,
});
