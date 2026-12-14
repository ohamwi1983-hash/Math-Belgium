import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceSS } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceSS } from "./index";
import { DEFINITION_SS } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen134` « Somme de vecteurs dans un parallélépipède » (copie 3D de gen27) : figure du solide. */
export const profilSommeSolide = (e: ExerciceSS): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationSommeSolide = adaptateurEcrans56<ExerciceSS, string>({
  def: DEFINITION_SS,
  titreDocument: "Somme de vecteurs dans un parallélépipède — Évaluation",
  nomFichierBase: "somme-vecteurs-solide",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceSS,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  figurePapier: (e) => e.svg,
  reponseBreve,
  critere: (e, p) => ({ points: p === "somme" ? (e.famille === "comparer" ? 2.5 : 2.5) : 1.5, critere: DEFINITION_SS.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Lettres reliées sans avoir enchaîné les vecteurs")], cout: "−2" },
    { description: [tx("Vecteur égal mal choisi (sens contraire)")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Tout vecteur égal au résultat, désigné par deux sommets du solide.")]],
  criteres: (e) => ({ methode: 1, piege: e.famille === "comparer" ? 1 : 0, nombres: 0 }),
  profil: profilSommeSolide,
});
