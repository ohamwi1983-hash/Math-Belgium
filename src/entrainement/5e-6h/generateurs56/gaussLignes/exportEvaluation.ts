import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceGL } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceGL } from "./index";
import { DEFINITION_GL } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen170` « Méthode de Gauss, ligne par ligne ». Le NOMBRE d'opérations dépend de la variante
 * (double : deux ; rectangulaire : une), jamais du verdict d'une variante tirée. Groupe à verdict : les quatre systèmes
 * 3 × 3 (`groupe_systeme_3x3`) — le nom de la variante dit l'issue. La calculatrice (Casio, application Équations) résout
 * un système 3 × 3 : la démarche est évaluée (pas de profil `exacte`). */
export const profilGauss = (e: ExerciceGL): ProfilInstance => ({ casParticulier: null, forme: e.famille === "rectangulaire" || e.famille === "troisDroites" ? e.famille : "systeme3x3" });

const base = adaptateurEcrans56<ExerciceGL, string>({
  def: DEFINITION_GL,
  titreDocument: "Méthode de Gauss — Évaluation",
  nomFichierBase: "methode-gauss",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceGL,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "solution" ? 1 : p === "interpretation" ? 0.5 : 2.5 / Math.max(1, DEFINITION_GL.phases(e).length - 2), critere: DEFINITION_GL.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Opération appliquée à la seule partie gauche (terme indépendant oublié)")], cout: "−1" },
    { description: [tx("« 0 = 0 » conclu impossible, ou « 0 = k » (k ≠ 0) conclu indéterminé")], cout: "−1" },
    { description: [tx("Aucune solution interprété comme « trois plans parallèles »")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Toute suite d'opérations valables (αL_i + βL_j, α ≠ 0) ; toute paramétrisation juste de S.")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "unique" ? 0 : 1, nombres: 0, lectures: ["interpretation"] }),
  profil: profilGauss,
});

export const adaptateurEvaluationGauss = {
  ...base,
  groupesVerdict: [{ id: "groupe_systeme_3x3", label: "Trois équations, trois inconnues (issue tirée au hasard)", variantes: ["unique", "simple", "double", "impossible"] }],
};
