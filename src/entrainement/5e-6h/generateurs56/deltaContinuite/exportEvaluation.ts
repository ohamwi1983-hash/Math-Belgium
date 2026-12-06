import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDC } from "./index";
import { DEFINITION_DC } from "./definition";
import type { PhaseDC } from "./format";
import { fL, nombreL, reponse, reponseBreve } from "./format";

/**
 * Adaptateur papier de `56gen80` « Trouver δ pour ε » (copie adaptée de l'adaptateur de 56gen68). Énoncé papier = la
 * fonction et le réel + UNE consigne : « Écris le critère de continuité de f en a. Pour ε = 0,01, trouve un δ > 0 qui
 * convient, puis donne δ en fonction de ε. » La marge est dans la consigne : pas de regroupement.
 */

type E = ExerciceDC;
type P = PhaseDC;

function consignePapier(e: E): Frag[] {
  return [tx("Écris le critère de continuité de "), lx("f"), tx(" en "), lx(`${e.a}`), tx(". Pour "), lx(`\\varepsilon=${nombreL(e.marge)}`), tx(", trouve un nombre "), lx("\\delta>0"), tx(" qui convient, puis donne "), lx("\\delta"), tx(" en fonction de "), lx("\\varepsilon"), tx(".")];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  const titre = { definition: "Critère : ", majorer: "Écart écrit avec une constante : ", seuilNum: "Valeur qui convient pour la marge donnée : ", seuilFormule: "Formule générale : " }[p];
  return { points: 1, critere: [tx(titre), ...reponse(e, p)] };
}

export const adaptateurEvaluationDC = adaptateurEcrans56<E, P>({
  def: DEFINITION_DC,
  titreDocument: "Critère ε–δ de continuité — Évaluation",
  nomFichierBase: "critere-epsilon-delta",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDC,
  genererVariante: construireAvecVarianteId,
  donneesPapier: (e) => [tx("On considère la fonction "), lx(`{f(x)=${fL(e)}}`), tx(".")],
  consignePapier,
  reponseBreve,
  critere,
  erreursFrequentes: (e) => [
    { description: [tx("Quantificateurs échangés dans le critère")], cout: "0 pt sur le critère" },
    { description: [tx(e.variante === "carre" ? "« min » oublié (δ = ε ⁄ k seul)" : "δ = ε, ou ε multiplié par k")], cout: "−1" },
    { description: [tx("Valeur absolue oubliée (k négatif)")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Tout δ strictement positif inférieur ou égal à la valeur trouvée (et toute formule positive plus petite)")]],
  // Critère à restituer, écart, seuil numérique puis formule : méthode 1, aucune donnée piège, aucun arrondi.
  criteres: () => ({ methode: 1, piege: 0, nombres: 0, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
