import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceEF } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceEF } from "./index";
import type { PhaseEF } from "./format";
import { F, reponse, reponseBreve } from "./format";
import { DEFINITION_EF } from "./definition";
import { profilEquilibreEspace } from "./profil";

/** Adaptateur papier de `56gen151` « Équilibre de forces dans l'espace » : situation + « Détermine les composantes et
 * l'intensité de F⃗₃ ». */

type E = ExerciceEF;
const consignePapier = (_e: E): Frag[] => [tx("Détermine les composantes de la force "), lx(F(3)), tx(", puis son intensité (arrondie au dixième de newton).")];
const POIDS: Record<PhaseEF, number> = { composantes: 2.5, intensite: 1.5 };

export const adaptateurEvaluationEquilibreEspace = adaptateurEcrans56<E, PhaseEF>({
  def: DEFINITION_EF,
  titreDocument: "Équilibre de forces dans l'espace — Évaluation",
  nomFichierBase: "equilibre-forces-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceEF,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("F⃗₃ = F⃗₁ + F⃗₂ (signe « − » oublié)")], cout: "−2" },
    { description: [tx("Intensités additionnées, ou racine oubliée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Arrondi au dixième, ou plus précis ; l'unité N est facultative.")]],
  criteres: () => ({ methode: 1, piege: 0, nombres: 1 }),
  profil: profilEquilibreEspace,
  calculatriceIndispensable: true,
});
