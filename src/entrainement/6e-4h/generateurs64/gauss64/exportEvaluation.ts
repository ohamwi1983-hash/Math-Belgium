import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceGL } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceGL } from "./index";
import { DEFINITION_GL_64 as DEFINITION_GL } from "./definition";
import { fragsManuel } from "../../commun64/parametresManuel64";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `64gen52` « Méthode de Gauss, ligne par ligne » (copie de celui de `56gen170`, systèmes 3 × 3 seulement ;
 * r, s pour les inconnues libres). Le NOMBRE d'opérations dépend de la variante (double : deux), jamais du verdict d'une
 * variante tirée. Groupe à verdict : les quatre systèmes
 * 3 × 3 (`groupe_systeme_3x3`) — le nom de la variante dit l'issue. La calculatrice (Casio, application Équations) résout
 * un système 3 × 3 : la démarche est évaluée (pas de profil `exacte`). */
export const profilGauss64 = (_e: ExerciceGL): ProfilInstance => ({ casParticulier: null, forme: "systeme3x3" });

const base = adaptateurEcrans56<ExerciceGL, string>({
  def: DEFINITION_GL,
  titreDocument: "Méthode de Gauss — Évaluation",
  nomFichierBase: "methode-gauss-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceGL,
  genererVariante: construireAvecVarianteId,
  donneesPapier: (e) => fragsManuel(donnees(e)),
  consignePapier: (e) => fragsManuel(consignePapier(e)),
  reponseBreve: (e) => fragsManuel(reponseBreve(e)),
  critere: (e, p) => ({ points: p === "solution" ? 1 : p === "interpretation" ? 0.5 : 2.5 / Math.max(1, DEFINITION_GL.phases(e).length - 2), critere: DEFINITION_GL.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Opération appliquée à la seule partie gauche (terme indépendant oublié)")], cout: "−1" },
    { description: [tx("« 0 = 0 » conclu impossible, ou « 0 = k » (k ≠ 0) conclu indéterminé")], cout: "−1" },
    { description: [tx("Aucune solution interprété comme « trois plans parallèles »")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Toute suite d'opérations valables (αL_i + βL_j, α ≠ 0) ; toute paramétrisation juste de S.")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "unique" ? 0 : 1, nombres: 0, lectures: ["interpretation"] }),
  profil: profilGauss64,
});

export const adaptateurEvaluationGauss64 = {
  ...base,
  groupesVerdict: [{ id: "groupe_systeme_3x3", label: "Trois équations, trois inconnues (issue tirée au hasard)", variantes: ["unique", "simple", "double", "impossible"] }],
};
