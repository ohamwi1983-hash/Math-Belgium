import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePD } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePD } from "./index";
import type { PhasePD } from "./format";
import { angleL, psL, reponse, reponseBreve, uL, vL } from "./format";
import { DEFINITION_PD } from "./definition";
import { profilPsDefinition } from "./profil";

/**
 * Adaptateur papier de `56gen143` « Produit scalaire : la définition ». Énoncé papier = données (+ figure des deux
 * vecteurs quand l'angle est donné) + UNE consigne : le produit scalaire, ou l'angle (« s'il existe » pour la famille
 * Cauchy-Schwarz). Le signe et le cosinus sont des étapes du corrigé.
 */

type E = ExercicePD;

function consignePapier(e: E): Frag[] {
  switch (e.famille) {
    case "remarquable":
      return [tx("Calcule le produit scalaire "), lx(psL(e)), tx(" (valeur exacte).")];
    case "quelconque":
      return [tx("Calcule le produit scalaire "), lx(psL(e)), tx(" (arrondis au centième).")];
    case "angle":
      return [tx("Détermine l'angle "), lx(angleL(e)), tx(" entre "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" (arrondis au dixième de degré).")];
    case "cauchySchwarz":
      return [tx("Ces données sont-elles possibles ? Si oui, détermine l'angle "), lx(angleL(e)), tx(" entre "), lx(uL(e)), tx(" et "), lx(vL(e)), tx(" (arrondis au dixième de degré). Justifie.")];
  }
}

const POIDS: Record<PhasePD, number> = { signe: 1, produit: 3, cos: 2, theta: 2 };

export const adaptateurEvaluationPsDefinition = adaptateurEcrans56<E, PhasePD>({
  def: DEFINITION_PD,
  titreDocument: "Produit scalaire : la définition — Évaluation",
  nomFichierBase: "produit-scalaire-definition",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePD,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) =>
    e.famille === "remarquable" || e.famille === "quelconque"
      ? [
          { description: [tx("Signe oublié pour un angle obtus")], cout: "−1" },
          { description: [tx("Sinus au lieu du cosinus, ou calculatrice en radians")], cout: "−2" },
        ]
      : [
          { description: [tx("Cosinus non divisé par le produit des normes")], cout: "−2" },
          { description: [tx("Angle cherché alors que le cosinus n'est pas entre −1 et 1")], cout: "−2" },
        ],
  reponsesAcceptees: (e) => (e.famille === "remarquable" ? [[tx("Toute écriture exacte équivalente (par exemple 21√2/2 ou 10,5√2).")]] : [[tx("Arrondi demandé, ou plus précis.")]]),
  criteres: (e) => ({ methode: 0, piege: e.famille === "cauchySchwarz" || (e.theta !== null && e.theta > 90) ? 1 : 0, ...(e.famille === "remarquable" ? { nombres: 0 as const } : { nombres: 1 as const }), lectures: e.famille === "remarquable" || e.famille === "quelconque" ? ["signe"] : [] }),
  profil: profilPsDefinition,
  libelleCasParticulier: "Inclure un cas particulier (angle droit : produit scalaire nul)",
  calculatriceIndispensable: ["quelconque", "angle"],
});
