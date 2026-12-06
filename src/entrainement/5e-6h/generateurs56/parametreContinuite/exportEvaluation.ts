import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceParametre } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceParametre } from "./index";
import type { PhaseParametre } from "./format";
import { cL, reponse } from "./format";
import { DEFINITION_PARAMETRE } from "./definition";

/**
 * Adaptateur papier de `56gen76` « Rendre f continue : le paramètre » (ex. 5 du manuel). Énoncé papier = la fonction +
 * UNE consigne (« Détermine la ou les valeurs du paramètre a pour que f soit continue en c. ») ; regroupable.
 */

type E = ExerciceParametre;

const donneesPapier = (e: E): Frag[] => [tx("Soit "), lx("a"), tx(" un nombre réel. On considère la fonction "), lx(`f(x)=${e.fL}`), tx(".")];
const consignePapier = (e: E): Frag[] => [tx("Détermine la ou les valeurs du paramètre "), lx("a"), tx(" pour lesquelles "), lx("f"), tx(" est continue en "), lx(cL(e)), tx(", s'il y en a.")];

const reponseBreve = (e: E): Frag[] => [...reponse(e, "equation"), tx(" ; "), ...reponse(e, "solutions")];

const POIDS: Record<PhaseParametre, number> = { limites: 1.5, equation: 1, solutions: 1.5 };

export const adaptateurEvaluationParametre = adaptateurEcrans56<E, PhaseParametre>({
  def: DEFINITION_PARAMETRE,
  titreDocument: "Rendre une fonction continue — Évaluation",
  nomFichierBase: "parametre-continuite",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceParametre,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx("Image calculée avec la ligne de droite")], cout: "−1" },
    ...(e.variante === "quadratique" ? [{ description: [lx("(ac)^{2}"), tx(" écrit "), lx("ac^{2}")], cout: "−1" }] : []),
    ...(e.variante === "sinus" ? [{ description: [tx("Limite de sin(nx) ⁄ x prise égale à 1")], cout: "−1" }] : []),
    { description: [tx("Une solution oubliée, ou « aucune valeur » non conclu")], cout: "−0,5" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture équivalente de l'équation ; solutions exactes (fraction, racine)")]],
  // Méthode imposée (continuité = limite égale à l'image) ; piège : la ligne fermée, le cas « aucune valeur ».
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
