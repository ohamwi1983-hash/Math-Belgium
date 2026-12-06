import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceTVI } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceTVI } from "./index";
import type { PhaseTVI } from "./format";
import { donnees, ouvertL, reponse } from "./format";
import { DEFINITION_TVI } from "./definition";

/**
 * Adaptateur papier de `56gen78` « Valeurs intermédiaires et Bolzano ». Énoncé papier = les données + UNE consigne
 * sans verdict (« Que permet d'affirmer le théorème de Bolzano sur … ? Justifie. ») ; regroupable par variante.
 */

type E = ExerciceTVI;

function consignePapier(e: E): Frag[] {
  if (e.variante === "valeurK") return [tx("À l'aide du théorème de Bolzano, que peux-tu affirmer sur les solutions de cette équation dans "), lx(ouvertL(e)), tx(" ? Justifie.")];
  if (e.variante === "intersection") return [tx("À l'aide du théorème de Bolzano, que peux-tu affirmer sur les points d'intersection de leurs graphiques d'abscisse comprise dans "), lx(ouvertL(e)), tx(" ? Justifie.")];
  return [tx("À l'aide du théorème de Bolzano, que peux-tu affirmer sur les zéros de "), lx("f"), tx(" dans "), lx(ouvertL(e)), tx(" ? Justifie.")];
}

const reponseBreve = (e: E): Frag[] => [...reponse(e, "images"), tx(" ; "), ...reponse(e, "hypothese"), tx(" "), ...reponse(e, "conclusion")];

const POIDS: Record<PhaseTVI, number> = { transformer: 0.5, images: 1, hypothese: 1, signe: 0.5, conclusion: 1 };

export const adaptateurEvaluationTVI = adaptateurEcrans56<E, PhaseTVI>({
  def: DEFINITION_TVI,
  titreDocument: "Valeurs intermédiaires et Bolzano — Évaluation",
  nomFichierBase: "valeurs-intermediaires",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceTVI,
  genererVariante: construireAvecVarianteId,
  donneesPapier: donnees,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: e.variante === "bolzano" && p === "conclusion" ? 1.5 : e.variante === "bolzano" && p === "signe" ? 0.5 : POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: () => [
    { description: [tx("Continuité sur l'intervalle fermé non vérifiée")], cout: "−1" },
    { description: [tx("« Exactement un zéro » affirmé par le théorème")], cout: "−0,5" },
    { description: [tx("« Aucun zéro » conclu quand une hypothèse manque")], cout: "−1" },
  ],
  // Méthode imposée par la consigne (théorème nommé) ; piège : le verdict (hypothèse qui manque) est dans les données.
  criteres: () => ({ methode: 0, piege: 1, nombres: 0, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.variante }),
});
