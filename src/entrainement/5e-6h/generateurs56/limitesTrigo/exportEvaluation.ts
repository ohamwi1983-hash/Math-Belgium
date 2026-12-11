import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceTrigoLim } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTrigoLim } from "./index";
import type { PhaseTrigoLim } from "./format";
import { fonctionL, limL, phasesTrigoLim, pointL, reponse } from "./format";
import { DEFINITION_TRIGO_LIM } from "./definition";

/**
 * Adaptateur papier de `56gen73` « sin x ⁄ x et limites trigonométriques ». Énoncé papier = la limite (ou la fonction
 * et le point) + UNE consigne ; les écrans vont au corrigé. Regroupable : la limite, ou « f(x) = …, près de x = a »,
 * est la ligne.
 */

type E = ExerciceTrigoLim;

function donneesPapier(e: E): Frag[] {
  if (e.variante === "cotes") return [tx("On considère la fonction "), lx(`f(x)=${fonctionL(e)}`), tx(", près de "), lx(`x=${pointL(e)}`), tx(".")];
  return [tx("On considère la limite "), lx(limL(e, fonctionL(e))), tx(".")];
}
function consignePapier(e: E): Frag[] {
  if (e.variante === "cotes") return [tx("Calcule les limites de "), lx("f"), tx(" à gauche et à droite de ce nombre (angles en radians).")];
  return [tx("Calcule cette limite (angles en radians).")];
}

const reponseBreve = (e: E): Frag[] => reponse(e, e.variante === "cotes" ? "limites" : "conclure");

function poids(e: E, p: PhaseTrigoLim): number {
  const ph = phasesTrigoLim(e);
  if (ph.length === 2) return p === "methode" ? 1.5 : 2.5;
  return ph.indexOf(p) === 2 ? 2 : 1;
}

/** Cas particulier `a-egal-1` (audit « exercices bidons », décision du professeur du 10/12/2026) : quotient et (1 − cos)/… avec a = 1 — le facteur a (ou a²) du
 * changement de variable u = ax disparaît. */
export function profilLimitesTrigo(e: E): ProfilInstance {
  return { casParticulier: (e.variante === "quotient" || e.variante === "unMoinsCos") && e.a === 1 ? "a-egal-1" : null, forme: `${e.variante}|${e.forme}` };
}

export const LIBELLE_CAS_LIMITES_TRIGO = "Inclure un cas particulier (argument x : a = 1, pas de changement de variable)";

export const adaptateurEvaluationTrigoLim = adaptateurEcrans56<E, PhaseTrigoLim>({
  def: DEFINITION_TRIGO_LIM,
  titreDocument: "sin x ⁄ x et limites trigonométriques — Évaluation",
  nomFichierBase: "limites-trigonometriques",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTrigoLim,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  donneesPapier,
  reponseBreve,
  critere: (e, p) => ({ points: poids(e, p), critere: reponse(e, p) }),
  erreursFrequentes: (e) => {
    switch (e.variante) {
      case "quotient":
        return [
          { description: [lx("\\sin(ax)=a\\sin x"), tx(" ou constante inversée")], cout: "0 pt sur l'étape 1" },
          { description: [tx("Calcul en degrés")], cout: "−1" },
        ];
      case "unMoinsCos":
        return [
          { description: [tx("Relation fondamentale mal utilisée ("), lx("1-\\cos^{2}=\\cos^{2}"), tx(")")], cout: "0 pt sur l'étape 1" },
          { description: [tx("Facteur "), lx("\\dfrac{1}{1+\\cos}"), tx(" oublié")], cout: "−1" },
        ];
      case "cotes":
        return [
          { description: [tx("Signes du dénominateur à gauche et à droite inversés")], cout: "−1" },
          { description: [tx("Une seule limite donnée (sans distinguer les côtés)")], cout: "−1" },
        ];
      case "infini":
        return [
          { description: [tx("Limite remarquable utilisée en l'infini")], cout: "0 pt sur l'étape 1" },
          { description: [tx("« Pas de limite » parce que sin ou cos oscille")], cout: "0 pt sur l'étape 2" },
        ];
    }
  },
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente")]],
  criteres: (e) => ({ methode: 1, piege: e.variante === "cotes" || (e.variante === "infini" && e.forme === "sinSurX") ? 1 : 0, nombres: 0 }),
  profil: profilLimitesTrigo,
  libelleCasParticulier: LIBELLE_CAS_LIMITES_TRIGO,
});
