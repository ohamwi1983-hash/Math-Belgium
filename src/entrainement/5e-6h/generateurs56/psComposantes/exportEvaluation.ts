import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { nbL, pointL } from "../communProduitScalaire";
import type { ExercicePC } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExercicePC } from "./index";
import type { PhasePC } from "./format";
import { AB, CD, consigneGenerale, reponse, reponseBreve, uL, vL } from "./format";
import { DEFINITION_PC } from "./definition";
import { profilPsComposantes } from "./profil";

/** Adaptateur papier de `56gen146` « Produit scalaire par les composantes » : données + UNE consigne (produit et normes ;
 * produit AB⃗ • CD⃗ ; coordonnées de E). Les composantes, le carré scalaire et t sont des étapes du corrigé. */

type E = ExercicePC;
function donneesPapier(e: E): Frag[] {
  if (e.famille !== "pointDroite") return consigneGenerale(e);
  return [tx("Dans un repère orthonormé de l'espace, on donne les points "), lx(pointL("A", e.A, 3)), tx(" et "), lx(pointL("B", e.B, 3)), tx(".")];
}
function consignePapier(e: E): Frag[] {
  if (e.famille === "plan" || e.famille === "espace") return [tx("Calcule le produit scalaire "), lx(`${uL}\\bullet ${vL}`), tx(", puis les normes "), lx(`\\|${uL}\\|`), tx(" et "), lx(`\\|${vL}\\|`), tx(" (valeurs exactes).")];
  if (e.famille === "points") return [tx("Calcule le produit scalaire "), lx(`${AB}\\bullet ${CD}`), tx(".")];
  return [tx("Détermine les coordonnées du point E de la droite AB tel que "), lx(`{\\overrightarrow{AE}\\bullet ${AB}=${nbL(e.k)}}`), tx(".")];
}
const POIDS: Record<PhasePC, number> = { produit: 2, normes: 2, compAB: 1, compCD: 1, produitPoints: 2, carre: 1, t: 1.5, pointE: 1.5 };

export const adaptateurEvaluationPsComposantes = adaptateurEcrans56<E, PhasePC>({
  def: DEFINITION_PC,
  titreDocument: "Produit scalaire par les composantes — Évaluation",
  nomFichierBase: "produit-scalaire-composantes",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExercicePC,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: reponse(e, p) }),
  erreursFrequentes: (e) => [
    { description: [tx(e.dim === 3 ? "Troisième composante oubliée" : "Erreur de signe dans un produit")], cout: "−1" },
    { description: [tx(e.famille === "pointDroite" ? "Composantes de AE⃗ données pour les coordonnées de E" : "Composantes calculées « départ moins arrivée », ou racine oubliée")], cout: "−1" },
  ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (√ ou sqrt, fractions).")]],
  criteres: (e) => ({ methode: e.famille === "pointDroite" ? 2 : 0, piege: 0, nombres: 0 }),
  profil: profilPsComposantes,
});
