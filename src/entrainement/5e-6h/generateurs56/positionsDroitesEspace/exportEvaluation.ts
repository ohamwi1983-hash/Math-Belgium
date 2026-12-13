import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePD } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePD } from "./index";
import type { PhasePD } from "./format";
import { donneesFrag, reponse, reponseBreve } from "./format";
import { DEFINITION_PD } from "./definition";

/**
 * Adaptateur papier de `56gen126` « Deux droites de l'espace » (exploration 1, exercice 1). Énoncé papier = le solide
 * (figure) et les deux droites + UNE consigne (la même pour toutes les positions). Pas de regroupement : chaque
 * exercice a sa propre figure. Aucun cas particulier : la position et l'orthogonalité sont le verdict de l'élève.
 */

type E = ExercicePD;

const consignePapier = (): Frag[] => [
  tx("Précise la position relative de ces deux droites, puis dis si elles sont perpendiculaires, orthogonales sans être perpendiculaires, ou ni l'un ni l'autre. Justifie."),
];

const POIDS: Record<PhasePD, number> = { position: 2, qualification: 2 };

export const profilPositionsDroites = (e: E): ProfilInstance => ({ casParticulier: null, forme: e.scene.cube ? "cube" : "pave" });

export const adaptateurEvaluationPositionsDroites = adaptateurEcrans56<E, PhasePD>({
  def: DEFINITION_PD,
  titreDocument: "Deux droites de l'espace — Évaluation",
  nomFichierBase: "positions-droites-espace",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePD,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donneesFrag,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Droites gauches dites sécantes parce qu'elles semblent se croiser sur le dessin")], cout: "−1" },
    { description: [tx("Droites gauches orthogonales dites perpendiculaires")], cout: "−1" },
    { description: [tx("Orthogonalité affirmée sans justification (plan perpendiculaire, triangle ou parallèle menée)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute justification correcte : critère d'orthogonalité, parallèle menée par un point, triangle rectangle ou non.")]],
  // Piège constant (droites gauches qui semblent sécantes, « perpendiculaires » réservé aux sécantes) : le niveau imprimé
  // ne trahit jamais la position.
  criteres: () => ({ methode: 1, piege: 1, nombres: 0, sansCharge: true }),
  profil: profilPositionsDroites,
});
