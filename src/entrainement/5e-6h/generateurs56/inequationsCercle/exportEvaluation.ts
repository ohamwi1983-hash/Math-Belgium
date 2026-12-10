import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceIC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIC } from "./index";
import type { PhaseIC } from "./format";
import { reponse, solutionsL } from "./format";
import { DEFINITION_IC } from "./definition";

/**
 * Adaptateur papier de `56gen125` « Inéquations sur le cercle » (synthèse 11, exercice 8). Énoncé papier = l'inéquation +
 * UNE consigne, la même quelle que soit la nature de l'ensemble des solutions (regroupée a), b), c)). Cas particulier
 * (raccourci) : inéquation toujours vraie, impossible ou réduite à un point (`special`).
 */

type E = ExerciceIC;

const donneesPapier = (e: E): Frag[] => [tx("On considère l'inéquation "), lx(e.inequationL), tx(".")];
const consignePapier = (): Frag[] => [tx("Résous cette inéquation dans "), lx("\\mathbb{R}"), tx(" à l'aide du cercle trigonométrique (valeurs exactes si possible, sinon arrondies au centième).")];

const POIDS: Record<PhaseIC, number> = { cas: 1, arc: 1.5, retour: 1, crochets: 0.5, point: 1.5, solutions: 1.5 };

const base = adaptateurEcrans56<E, PhaseIC>({
  def: DEFINITION_IC,
  titreDocument: "Inéquations sur le cercle — Évaluation",
  nomFichierBase: "inequations-cercle",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIC,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve: (e) => [lx(solutionsL(e))],
  critere: (e, p) => ({ points: e.cas === "tout" || e.cas === "aucun" ? 4 : POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Arc des points qui ne conviennent pas, ou extrémités dans le mauvais ordre")], cout: "−1" },
    { description: [tx("Période non divisée par le coefficient de x")], cout: "−1" },
    { description: [tx("Crochets faux (inégalité stricte ou large, asymptote de la tangente)")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente des bornes (k entier) ; inégalités écrites à la place des intervalles.")]],
  criteres: (e) => ({ methode: 1, piege: e.variante === "special" ? 1 : 0, nombres: e.exact ? 0 : 1, sansCharge: true }),
  // La variante « special » (« Toujours vraie, impossible ou un seul point ») porte le cas dans son NOM :
  // plus un cas particulier depuis le 10/12/2026 (« cas particulier facultatif partout »).
  profil: (e) => ({ casParticulier: null, forme: e.fn === "tan" ? "tan" : "sinCos", ...(e.exact ? {} : { calcul: "calculatrice" as const }) }),
});

/** Cas particulier : un, deux ou trois écrans selon la nature (toujours vraie, impossible, un seul point) — le niveau et la
 * durée imprimés sur la feuille ne doivent pas trahir la nature : critères FIXES (ceux du cas « un seul point »). */
export const adaptateurEvaluationInequationsCercle = {
  ...base,
  criteresDifficulte: (e: E) =>
    e.variante === "special" ? { etapesTransformation: 3, etapesLecture: 0, lettresSansCharge: [], methode: 1 as const, piege: 1 as const, nombres: 0 as const, sansCharge: true } : base.criteresDifficulte!(e),
};
