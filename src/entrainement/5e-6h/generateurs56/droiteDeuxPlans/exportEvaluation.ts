import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceDP } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDP } from "./index";
import { DEFINITION_DP } from "./definition";
import { consignePapier, donnees, reponseBreve } from "./etapes";

/** Adaptateur papier de `56gen154` « Droite donnée par deux plans ». */
export const profilDroiteDeuxPlans = (e: ExerciceDP): ProfilInstance => ({ casParticulier: null, forme: e.famille });

export const adaptateurEvaluationDroiteDeuxPlans = adaptateurEcrans56<ExerciceDP, string>({
  def: DEFINITION_DP,
  titreDocument: "Droite donnée par deux plans — Évaluation",
  nomFichierBase: "droite-deux-plans",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceDP,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: p === "x" || p === "param" ? 2 : 1, critere: DEFINITION_DP.reponseAttendue(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Vecteur normal d'un plan pris pour un vecteur directeur de la droite")], cout: "−2" },
    { description: [tx("Erreur de signe en passant λ dans le second membre")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Tout point de la droite et tout multiple non nul du vecteur directeur ; toute écriture équivalente.")]],
  criteres: (e) => ({ methode: e.famille === "orthogonale" ? 1 : 1, piege: e.famille === "orthogonale" ? 0 : 1, nombres: 0 }),
  profil: profilDroiteDeuxPlans,
});
