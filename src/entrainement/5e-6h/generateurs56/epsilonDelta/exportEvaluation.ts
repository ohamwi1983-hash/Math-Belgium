import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceED, IdVarianteED } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceED } from "./index";
import { DEFINITION_ED } from "./ui/definition";
import type { PhaseED } from "./ui/format";
import { fL, limiteL, margeL, nombreL, reponse, reponseBreve, seuilLettre } from "./ui/format";

/**
 * Adaptateur papier de `56gen68` (socle `adaptateurEcrans56` : mêmes consignes, réponses et corrigé que
 * l'écran). Énoncé papier = la fonction + UNE consigne : « Écris la définition de lim … = b. Pour ε = 0,01,
 * trouve un δ > 0 qui convient, puis donne δ en fonction de ε. » (B et r pour les limites infinies et à
 * l'infini) ; les écrans deviennent les étapes du corrigé. La marge numérique est dans la consigne : pas de
 * regroupement.
 */

type E = ExerciceED;
type P = PhaseED;

function consignePapier(e: E): Frag[] {
  const lettre = seuilLettre(e);
  const cond = e.variante === "infini" ? "r>0" : "\\delta>0";
  return [tx("Écris la définition de "), lx(limiteL(e)), tx(". Pour "), lx(`${margeL(e)}=${nombreL(e.marge)}`), tx(", trouve un nombre "), lx(cond), tx(" qui convient, puis donne "), lx(lettre), tx(" en fonction de "), lx(margeL(e)), tx(".")];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  switch (p) {
    case "definition":
      return { points: 1, critere: [tx("Définition : "), ...reponse(e, p)] };
    case "majorer":
      return { points: 1, critere: [tx("Écart écrit avec une constante : "), ...reponse(e, p)] };
    case "seuilNum":
      return { points: 1, critere: [tx("Valeur qui convient pour la marge donnée : "), ...reponse(e, p)] };
    case "seuilFormule":
      return { points: 1, critere: [tx("Formule générale : "), ...reponse(e, p)] };
  }
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  return [
    { description: [tx("Quantificateurs échangés dans la définition")], cout: "0 pt sur la définition" },
    { description: [tx(e.variante === "infini" ? "Fraction à l'envers (r = ε sur k)" : e.variante === "infinie" ? "Fraction à l'envers (δ = B sur k)" : "δ = ε, ou ε multiplié par k")], cout: "−1" },
    { description: [tx("Valeur absolue oubliée (k négatif)")], cout: "−0,5" },
  ];
}

/** `forme` = variante (et côté) ; aucun verdict ; aucun `calcul` (la démarche est évaluée). Cas particulier
 * `coefficient-1` (audit « exercices bidons », décision du professeur du 10/12/2026) : limite en l'infini de c ± 1 ⁄ x — r = 1 ⁄ ε sans division par k. */
export const LIBELLE_CAS_ED = "Inclure un cas particulier (f(x) = c ± 1/x en l'infini : pas de division par k)";

export function profilED(e: E): ProfilInstance {
  return { casParticulier: e.variante === "infini" && Math.abs(e.m) === 1 ? "coefficient-1" : null, forme: e.variante === "infinie" || e.variante === "infini" ? `${e.variante}|${e.cote > 0 ? "plus" : "moins"}` : e.variante };
}

export const adaptateurEvaluationED = adaptateurEcrans56<E, P>({
  def: DEFINITION_ED,
  titreDocument: "Définition ε–δ d'une limite — Évaluation",
  nomFichierBase: "definition-epsilon-delta",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceED,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteED),
  donneesPapier: (e) => [tx("On considère la fonction "), lx(`{f(x)=${fL(e)}}`), tx(".")],
  consignePapier,
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: (e) => [[tx(e.variante === "infini" ? "Tout r supérieur ou égal à la valeur trouvée (et toute formule plus grande)" : "Tout δ strictement positif inférieur ou égal à la valeur trouvée (et toute formule positive plus petite)")]],
  // Définition à restituer, écart, seuil numérique puis formule : méthode 1 (choisir la bonne majoration),
  // aucune donnée piège, aucun arrondi.
  criteres: () => ({ methode: 1, piege: 0, nombres: 0, sansCharge: true }),
  profil: profilED,
  libelleCasParticulier: LIBELLE_CAS_ED,
});
