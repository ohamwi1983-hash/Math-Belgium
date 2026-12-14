import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExercicePC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./index";
import { DEFINITION_PC } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen135` « Placer un point dans un cube » (copie 3D de gen23 ; exercice 2 b du manuel). */
export const profilPointCube = (e: ExercicePC): ProfilInstance => ({ casParticulier: null, forme: e.variante });

export const adaptateurEvaluationPointCube = adaptateurEcrans56<ExercicePC, string>({
  def: DEFINITION_PC,
  titreDocument: "Placer un point dans un cube — Évaluation",
  nomFichierBase: "point-cube",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: 2, critere: DEFINITION_PC.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Vecteur laissé à sa place au lieu de partir du point de départ")], cout: "−2" },
    { description: [tx("Sens ou coefficient ½ oublié")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Le point nommé, avec la construction pas à pas.")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: profilPointCube,
});
