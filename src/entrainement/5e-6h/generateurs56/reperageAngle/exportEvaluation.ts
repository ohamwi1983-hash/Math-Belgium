import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceRA, IdVarianteRA } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceRA } from "./index";
import { DEFINITION_RA } from "./ui/definition";
import type { PhaseRA } from "./ui/format";
import { reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `56gen44`. Énoncé papier = « Sur le cercle trigonométrique, repère les angles θ
 * dont le sinus vaut 0,7 : sin θ = 0,7. » + « Donne leurs deux mesures principales, arrondies au
 * centième. » (aucune figure dans l'énoncé : l'élève trace son cercle ; la figure attendue est dans le
 * corrigé). Regroupable (`REGROUPEMENTS["56gen44"]`, ligne = l'égalité).
 */

type E = ExerciceRA;
type P = PhaseRA;

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  switch (p) {
    case "droite":
      return { points: 1, critere: [tx("Droite tracée sur le cercle : "), ...reponse(e, p)] };
    case "quadrants":
      return { points: 0.5, critere: [tx("Deux points repérés : "), ...reponse(e, p)] };
    case "reference":
      return { points: 1, critere: [tx("Angle de la calculatrice (mode radian) : "), ...reponse(e, p)] };
    case "mesures":
      return { points: 1.5, critere: [tx("Seconde mesure par la symétrie du cours : "), ...reponse(e, p)] };
  }
}

/** Toutes les instances demandent la calculatrice (valeurs non remarquables) ; `forme` = variante,
 * jamais le signe de c. */
export function profilRA(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante, calcul: "calculatrice" };
}

export const adaptateurEvaluationRA = adaptateurEcrans56<E, P>({
  def: DEFINITION_RA,
  titreDocument: "Repérer un angle sur le cercle — Évaluation",
  nomFichierBase: "reperer-angle-cercle",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceRA,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteRA),
  consignePapier: () => [tx("Donne leurs deux mesures principales, arrondies au centième.")],
  reponseBreve,
  critere,
  erreursFrequentes: (e) => [
    { description: [tx(e.variante === "sinus" ? "Second angle pris égal à −α (symétrie du cosinus)" : e.variante === "cosinus" ? "Second angle pris égal à π − α (symétrie du sinus)" : "Second angle pris égal à −α ou π − α")], cout: "−1,5" },
    { description: [tx("Calculatrice en degrés")], cout: "−1" },
    { description: [tx("Mesure laissée hors de ]−π ; π]")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Mesures dans un ordre quelconque, à 0,01 près (seconde mesure calculée avec α arrondi)")]],
  // Droite et quadrants : lectures sur le cercle ; méthode imposée par le cours ; piège constant (la
  // seconde mesure demande toujours la symétrie) ; calculatrice → nombres 1.
  criteres: () => ({ methode: 0, piege: 1, nombres: 1, lectures: ["droite", "quadrants"], sansCharge: true }),
  profil: profilRA,
  calculatriceIndispensable: true,
});
