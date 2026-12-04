import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceSW, IdVarianteSW } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSW } from "./index";
import { DEFINITION_SW } from "./ui/definition";
import type { PhaseSW } from "./ui/format";
import { reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `56gen69` (socle `adaptateurEcrans56` : mêmes consignes, réponses et corrigé que
 * l'écran). Énoncé papier = la limite cherchée et f + UNE consigne sans verdict (« … à l'aide du théorème
 * du sandwich, si c'est possible. Justifie. ») ; les écrans deviennent les étapes du corrigé.
 * Regroupable (`REGROUPEMENTS["56gen69"]`).
 */

type E = ExerciceSW;
type P = PhaseSW;

function consignePapier(e: E): Frag[] {
  if (e.variante === "comparaison") return [tx("Détermine cette limite à l'aide d'un encadrement de f(x). Justifie.")];
  return [tx("Détermine cette limite à l'aide du théorème du sandwich, si c'est possible. Justifie.")];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  switch (p) {
    case "encadrement":
      return { points: 1.5, critere: [tx("Encadrement justifié : "), ...reponse(e, p)] };
    case "limites":
      return { points: 1, critere: [tx("Limites des bornes : "), ...reponse(e, p)] };
    case "conclusion":
      return { points: 1.5, critere: [tx("Conclusion avec le théorème : "), ...reponse(e, p)] };
  }
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  return [
    { description: [tx("Multiplication par un facteur qui peut être négatif (valeur absolue oubliée)")], cout: "−1" },
    { description: [tx(e.variante === "comparaison" ? "« f oscille, donc pas de limite »" : "Conclusion avec des bornes de limites différentes, ou « f oscille, donc pas de limite »")], cout: "0 pt sur la conclusion" },
    { description: [tx("Théorème non cité")], cout: "−0,5" },
  ];
}

/** `forme` = variante (+ côté de l'infini), jamais le verdict (sandwich concluant ou non) ; aucun `calcul`. */
export function profilSW(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante === "reel" ? "reel" : `${e.variante}|${e.sens > 0 ? "plus" : "moins"}` };
}

export const adaptateurEvaluationSW = adaptateurEcrans56<E, P>({
  def: DEFINITION_SW,
  titreDocument: "Théorème du sandwich — Évaluation",
  nomFichierBase: "theoreme-sandwich",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSW,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteSW),
  consignePapier,
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: () => [[tx("Tout encadrement correct de f(x) par deux fonctions de même limite (ou une seule borne qui tend vers l'infini, pour la comparaison)")]],
  // Théorème à choisir et encadrement à construire (méthode 1) ; le verdict (concluant ou non) ne change ni
  // les écrans ni les critères : niveau constant dans les deux verdicts.
  criteres: () => ({ methode: 1, piege: 0, nombres: 0, sansCharge: true }),
  profil: profilSW,
});
