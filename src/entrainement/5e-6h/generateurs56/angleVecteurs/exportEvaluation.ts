import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceAV } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceAV } from "./index";
import type { PhaseAV } from "./format";
import { angleL, reponse, reponseBreve, uL, vL } from "./format";
import { DEFINITION_AV } from "./definition";
import { profilAngleVecteurs } from "./profil";

/** Adaptateur papier de `56gen147` « Angle entre deux vecteurs » : données + « Calcule l'angle … (arrondis au dixième
 * de degré). » ; produit et normes sont des étapes du corrigé. */

type E = ExerciceAV;
const consignePapier = (e: E): Frag[] =>
  e.famille === "triangle"
    ? [tx(`Calcule l'amplitude de l'angle `), lx(angleL(e)), tx(" du triangle ABC (arrondis au dixième de degré).")]
    : [tx("Calcule l'angle θ entre "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" (arrondis au dixième de degré).")];
const POIDS: Record<PhaseAV, number> = { produit: 1.5, normes: 1, angle: 1.5 };

export const adaptateurEvaluationAngleVecteurs = adaptateurEcrans56<E, PhaseAV>({
  def: DEFINITION_AV,
  titreDocument: "Angle entre deux vecteurs — Évaluation",
  nomFichierBase: "angle-deux-vecteurs",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceAV,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Calculatrice en radians, ou cos⁻¹ du produit scalaire sans diviser par les normes")], cout: "−1" },
    { description: [tx(e.famille === "triangle" ? "Vecteurs qui ne partent pas du sommet de l'angle (angle supplémentaire)" : "Troisième composante oubliée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Arrondi au dixième, ou plus précis.")]],
  criteres: (e) => ({ methode: e.famille === "triangle" ? 1 : 0, piege: 0, nombres: 1 }),
  profil: profilAngleVecteurs,
  calculatriceIndispensable: true,
});
