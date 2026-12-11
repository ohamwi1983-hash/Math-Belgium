import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceEF } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { reponse, solutionsL } from "./format";
import { DEFINITION_EF } from "./definition";

/**
 * Adaptateur papier de `56gen123` « Équations avec formules » (synthèses 7, 8, 9 ; exercice 7). Énoncé papier = l'équation
 * + UNE consigne sans méthode (la formule à utiliser n'est pas dite ; regroupée a), b), c)). Racines arctan non
 * remarquables (homogène) : calculatrice.
 */

type E = ExerciceEF;

const donneesPapier = (e: E): Frag[] => [tx("On considère l'équation "), lx(e.equationL), tx(".")];
const consignePapier = (): Frag[] => [tx("Résous cette équation dans "), lx("\\mathbb{R}"), tx(" (valeurs exactes si possible, sinon arrondies au centième).")];

const POIDS: Record<PhaseEF, number> = { transformation: 1.5, facteurs: 1, cosNul: 0.5, poser: 1, racines: 1, solutions: 1.5 };
/** Somme 4 : second degré 1,5 + 1 + 1,5 ; homogène 0,5 + 1 + 1 + 1,5. */
const poids = (e: E, p: PhaseEF) => (e.variante === "secondDegre" && p === "poser" ? 1.5 : POIDS[p]);

/** Cas particuliers (audit « exercices bidons », décision du professeur du 10/12/2026) — équation homogène : `homogene-incomplete` (c = 0, racine t = tan x = 0 : mise
 * en évidence de sin x, x = kπ se voit, ni division par cos² x ni trinôme) et `homogene-premier-degre` (a = 0 : cos x = 0
 * donne des solutions et l'équation en t est du premier degré — cas douteux, retiré par défaut). */
export function profilEquationsFormules(e: E): ProfilInstance {
  const cas = e.variante !== "homogene" ? null : e.aHomogene === 0 ? "homogene-premier-degre" : e.racines.some((r) => r.v === 0) ? "homogene-incomplete" : null;
  return { casParticulier: cas, forme: e.variante, ...(e.exact ? {} : { calcul: "calculatrice" as const }) };
}

export const LIBELLE_CAS_EQUATIONS_FORMULES = "Inclure un cas particulier (équation homogène incomplète : sans terme en cos² x, ou sans terme en sin² x — cos x = 0 donne des solutions)";

export const adaptateurEvaluationEquationsFormules = adaptateurEcrans56<E, PhaseEF>({
  def: DEFINITION_EF,
  titreDocument: "Équations avec formules — Évaluation",
  nomFichierBase: "equations-formules",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEF,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve: (e) => [lx(solutionsL(e))],
  critere: (e, p) => ({ points: poids(e, p), critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx(e.variante === "duplication" ? "Division par sin x ou cos x (solutions perdues)" : e.variante === "homogene" ? "Division par cos² x sans vérifier cos x = 0" : e.variante === "simpson" ? "Formule de Simpson mal appliquée" : "Valeur de t hors de [−1 ; 1] gardée")], cout: "−1" },
    { description: [tx("Une série de solutions oubliée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente des séries de solutions (k entier).")]],
  criteres: (e) => ({ methode: 1, piege: e.variante === "secondDegre" || e.variante === "homogene" ? 1 : 0, nombres: e.exact ? 0 : 1, sansCharge: true }),
  profil: profilEquationsFormules,
  libelleCasParticulier: LIBELLE_CAS_EQUATIONS_FORMULES,
});
