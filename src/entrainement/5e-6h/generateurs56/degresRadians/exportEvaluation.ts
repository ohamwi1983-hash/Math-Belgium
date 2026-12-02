import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDR, IdVarianteDR } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDR } from "./index";
import { DEFINITION_DR } from "./ui/definition";
import type { PhaseDR } from "./ui/format";
import { reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `56gen43` (socle `adaptateurEcrans56` : mêmes consignes, réponses et corrigé
 * que l'écran). Énoncé papier = la mesure donnée + UNE consigne (« Donne sa mesure en radians, sous la
 * forme d'une fraction de π irréductible. », « Détermine sa mesure principale… », « … même angle
 * orienté ? Justifie. ») ; les écrans deviennent les étapes du corrigé. Regroupable (une consigne par
 * variante et par précision, `REGROUPEMENTS["56gen43"]`).
 */

type E = ExerciceDR;
type P = PhaseDR;

function consignePapier(e: E): Frag[] {
  switch (e.variante) {
    case "versRadians":
      return e.exact ? [tx("Donne sa mesure en radians, sous la forme d'une fraction de "), lx("\\pi"), tx(" irréductible.")] : [tx("Donne sa mesure en radians, arrondie à "), lx("10^{-4}"), tx(".")];
    case "versDegres":
      return e.exact ? [tx("Donne sa mesure en degrés.")] : [tx("Donne sa mesure en degrés, arrondie au centième.")];
    case "principale":
      return e.exact
        ? [tx("Détermine sa mesure principale (valeur exacte) et le quadrant de son point image.")]
        : [tx("Détermine sa mesure principale, arrondie à "), lx("10^{-4}"), tx(", et le quadrant de son point image.")];
    case "memeAngle":
      return [tx("Ces deux mesures sont-elles celles d'un même angle orienté ? Justifie.")];
  }
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  switch (p) {
    case "facteur":
      return { points: 1, critere: [tx("Facteur de conversion : "), ...reponse(e, p)] };
    case "mesure":
      return { points: 3, critere: [tx(e.variante === "versRadians" && e.exact ? "Calcul et fraction irréductible : " : "Calcul et arrondi : "), ...reponse(e, p)] };
    case "tours":
      return { points: 1.5, critere: [tx("Nombre de tours : "), ...reponse(e, p)] };
    case "principale":
      return { points: 1.5, critere: [tx("Mesure principale dans ]−π ; π] : "), ...reponse(e, p)] };
    case "quadrant":
      return { points: 1, critere: [tx("Quadrant : "), ...reponse(e, p)] };
    case "difference":
      return { points: 1.5, critere: [tx("Différence : "), ...reponse(e, p)] };
    case "quotient":
      return { points: 1.5, critere: [tx("Quotient par 2π : "), ...reponse(e, p)] };
    case "verdict":
      return { points: 1, critere: [tx("Conclusion justifiée : "), ...reponse(e, p)] };
  }
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  switch (e.variante) {
    case "versRadians":
    case "versDegres":
      return [
        { description: [tx("Facteur inversé (π/180 et 180/π échangés)")], cout: "0 pt sur le calcul" },
        { description: [tx(e.exact ? "Fraction non simplifiée" : "Arrondi faux ou trop court")], cout: "−1" },
        { description: [tx("Signe d'un angle négatif oublié")], cout: "−1" },
      ];
    case "principale":
      return [
        { description: [tx("Mesure laissée dans [0 ; 2π[ au lieu de ]−π ; π]")], cout: "−1" },
        { description: [tx("Erreur de signe sur le nombre de tours")], cout: "−1" },
      ];
    case "memeAngle":
      return [
        { description: [tx("Division par π au lieu de 2π (un demi-tour pris pour un tour)")], cout: "−1,5" },
        { description: [tx("Conclusion sans justification")], cout: "−1" },
      ];
  }
}

/** `forme` = variante + exact / décimal (structure reproduite d'une série à l'autre), jamais le verdict
 * de `memeAngle` ni le quadrant. `calcul` (Casio Graph Math+ : le menu Angle convertit directement) :
 * conversion exacte `exacte`, décimale `calculatriceDirecte` ; mesure principale décimale `calculatrice`
 * (exacte : démarche évaluée, tirée dans les deux cas) ; même angle : rien. */
export function profilDR(e: E): ProfilInstance {
  switch (e.variante) {
    case "versRadians":
    case "versDegres":
      return { casParticulier: null, forme: `${e.variante}|${e.exact ? "exact" : "decimal"}`, calcul: e.exact ? "exacte" : "calculatriceDirecte" };
    case "principale":
      return { casParticulier: null, forme: `principale|${e.exact ? "exact" : "decimal"}`, ...(e.exact ? {} : { calcul: "calculatrice" as const }) };
    case "memeAngle":
      return { casParticulier: null, forme: "memeAngle" };
  }
}

export const adaptateurEvaluationDR = adaptateurEcrans56<E, P>({
  def: DEFINITION_DR,
  titreDocument: "Degrés, radians et mesure principale — Évaluation",
  nomFichierBase: "degres-radians-mesure-principale",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDR,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteDR),
  consignePapier,
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: (e) =>
    e.variante === "memeAngle"
      ? [[tx("Toute justification par b − a = 2kπ (ou son absence), y compris a − b")]]
      : e.variante === "principale"
        ? [[tx("Toute écriture équivalente de α, pourvu qu'elle soit dans ]−π ; π]")]]
        : [[tx("Toute écriture équivalente (fraction irréductible de π, degrés avec ou sans « ° »)")]],
  // Conversions : facteur imposé (méthode 0), aucun piège dans les données. Mesure principale : écran
  // « quadrant » de lecture. Même angle : critère du cours à choisir (méthode 1), piège constant (le
  // verdict n'apparaît jamais dans les critères).
  criteres: (e) =>
    e.variante === "principale"
      ? { methode: 0, piege: 0, nombres: e.exact ? 0 : 1, lectures: ["quadrant"], sansCharge: true }
      : e.variante === "memeAngle"
        ? { methode: 1, piege: 0, nombres: 0, sansCharge: true }
        : { methode: 0, piege: 0, nombres: e.exact ? 0 : 1, sansCharge: true },
  profil: profilDR,
});
