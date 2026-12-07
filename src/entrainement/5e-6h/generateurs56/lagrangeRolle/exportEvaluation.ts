import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceLagrange } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceLagrange } from "./index";
import type { PhaseLagrange } from "./format";
import { fermeL, grandeur, ouvertL, reponse, situation } from "./format";
import { DEFINITION_LAGRANGE } from "./definition";

/**
 * Adaptateur papier de `56gen104` « Théorèmes de Lagrange et de Rolle ». Énoncé papier = les données + UNE consigne sans
 * verdict (la même que le théorème s'applique ou non) ; regroupable (hypothèses, trouver c, Rolle).
 */

type E = ExerciceLagrange;

function donneesPapier(e: E): Frag[] {
  if (e.variante === "contexte") return situation(e);
  return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur l'intervalle "), lx(fermeL(e)), tx(".")];
}

function consignePapier(e: E): Frag[] {
  switch (e.variante) {
    case "hypotheses":
      return [tx("Peut-on appliquer le théorème de Lagrange à "), lx("f"), tx(" sur cet intervalle ? Justifie, et dis ce qu'il permet d'affirmer.")];
    case "trouverC":
      return [tx("Détermine tous les réels "), lx(`c\\in ${ouvertL(e)}`), tx(" où la tangente au graphique de "), lx("f"), tx(" est parallèle à la sécante passant par les points d'abscisses "), lx(e.aL), tx(" et "), lx(e.bL), tx(".")];
    case "rolle":
      return [tx("Vérifie que "), lx(`f(${e.aL})=f(${e.bL})`), tx(", puis détermine tous les réels "), lx(`c\\in ${ouvertL(e)}`), tx(" où la tangente au graphique de "), lx("f"), tx(" est horizontale.")];
    case "contexte": {
      const g = grandeur(e);
      return [tx(`Calcule ${g.nom === "la pente" ? "la pente moyenne" : g.nom === "l'accélération" ? "l'accélération moyenne" : "la vitesse moyenne"}. À l'aide du théorème de Lagrange, que peux-tu affirmer ? Justifie.`)];
    }
  }
}

const reponseBreve = (e: E): Frag[] => {
  const ph = DEFINITION_LAGRANGE.phases(e);
  return ph.slice(e.variante === "hypotheses" ? 2 : e.variante === "contexte" ? 0 : 2).flatMap((p, i) => (i === 0 ? reponse(e, p) : [tx(" ; "), ...reponse(e, p)]));
};

const POIDS: Record<PhaseLagrange, number> = { continuite: 1.5, derivabilite: 1.5, conclusion: 1, taux: 1, images: 1, deriveeF: 1, valeursC: 2, moyenne: 2, conclusionContexte: 2 };

export const adaptateurEvaluationLagrange = adaptateurEcrans56<E, PhaseLagrange>({
  def: DEFINITION_LAGRANGE,
  titreDocument: "Théorèmes de Lagrange et de Rolle — Évaluation",
  nomFichierBase: "lagrange-rolle",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceLagrange,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => {
    switch (e.variante) {
      case "hypotheses":
        return [
          { description: [tx("Dérivabilité exigée aux bornes de l'intervalle")], cout: "−1" },
          { description: [tx("« Exactement un réel c » ou « aucun réel c » au lieu de « au moins un » ⁄ « rien »")], cout: "−1" },
        ];
      case "contexte":
        return [{ description: [tx("Le point (ou l'instant) placé au milieu")], cout: "−1" }, { description: [tx("Signe ou sens de la division")], cout: "−1" }];
      default:
        return [
          { description: [tx("Solution hors de "), lx(ouvertL(e)), tx(" gardée")], cout: "−1" },
          { description: [tx("Taux moyen inversé ou erreur de dérivée")], cout: "−1" },
        ];
    }
  },
  reponsesAcceptees: (e) => (e.variante === "trouverC" || e.variante === "rolle" ? [[tx("Valeurs exactes (fraction, racine, π) ; toute écriture équivalente de "), lx("f'(x)")]] : [[tx("Toute justification équivalente")]]),
  // Hypothèses : choisir ce qu'il faut vérifier (méthode 1), piège dans les données (le réel c ou la borne a) ; les deux
  // verdicts ont les mêmes critères (`sansCharge`). Trouver c : une solution à rejeter = piège.
  criteres: (e) => {
    if (e.variante === "hypotheses") return { methode: 1, piege: 1, nombres: 0, sansCharge: true };
    if (e.variante === "contexte") return { methode: 1, piege: 0, nombres: 0, sansCharge: true };
    // Piège (une solution à rejeter) lu sur la FORME, jamais sur le nombre de solutions (verdict).
    return { methode: 0, piege: e.gabarit === "cubique" || e.gabarit === "inverse" ? 1 : 0, nombres: 0 };
  },
  profil: (e) => ({ casParticulier: null, forme: e.variante === "hypotheses" ? "hypotheses" : `${e.variante}|${e.gabarit}` }),
});
