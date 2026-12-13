import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDP } from "./index";
import type { PhaseDP } from "./format";
import { donneesFrag, reponse, reponseBreve } from "./format";
import { DEFINITION_DP } from "./definition";

/**
 * Adaptateur papier de `56gen127` « Droite perpendiculaire à un plan ? » (synthèse 2, exercice 6). Énoncé papier = figure,
 * droite et plan + UNE consigne, la même pour les deux verdicts (« Justifie en nommant… »). Pas de regroupement (une
 * figure par exercice), pas de cas particulier (le verdict est la question).
 */

type E = ExerciceDP;

const consignePapier = (): Frag[] => [tx("La droite d est-elle perpendiculaire au plan α ? Justifie à l'aide du critère, en nommant les droites du plan que tu utilises.")];

const POIDS: Record<PhaseDP, number> = { verdict: 1, justification: 3 };

export const profilDroitePlan = (e: E): ProfilInstance => ({ casParticulier: null, forme: e.scene.cube ? "cube" : "pave" });

export const adaptateurEvaluationDroitePlan = adaptateurEcrans56<E, PhaseDP>({
  def: DEFINITION_DP,
  titreDocument: "Droite perpendiculaire à un plan — Évaluation",
  nomFichierBase: "droite-perpendiculaire-plan",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donneesFrag,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Une seule droite du plan orthogonale à d, ou deux droites parallèles")], cout: "−1" },
    { description: [tx("Droite choisie qui n'est pas dans le plan")], cout: "−1" },
    { description: [tx("Orthogonalité affirmée sans justification")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute paire de droites sécantes du plan orthogonales à d (ou toute droite du plan non orthogonale à d), justifiée.")]],
  // Méthode 2 : l'élève choisit lui-même les droites du critère ; piège constant (verdict à décider, AG et BDE vrai dans
  // le cube et faux dans un parallélépipède) : le niveau ne trahit pas le verdict.
  criteres: () => ({ methode: 2, piege: 1, nombres: 0, lectures: ["verdict"] }),
  profil: profilDroitePlan,
});
