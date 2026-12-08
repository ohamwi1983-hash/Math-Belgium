import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceFT } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceFT } from "./index";
import type { PhaseFT } from "./format";
import { donneesFrags, reponse } from "./format";
import { DEFINITION_FT } from "./definition";

/**
 * Adaptateur papier de `56gen122` « Formules trigonométriques » (exercice 5 A et B, synthèses 1 à 5). Énoncé papier = la
 * donnée + UNE consigne (valeur exacte sans calculatrice ; nombres trigonométriques avec les quadrants ; transformer en
 * produit ⁄ en somme). `valeurExacte` : `calcul: 'exacte'` (la Casio Graph Math+ peut afficher la valeur exacte de sin 15°
 * en mode Math : tirée seulement « calculatrice interdite »).
 */

type E = ExerciceFT;

function donneesPapier(e: E): Frag[] {
  if (e.variante === "quadrants") return [tx("On sait que "), ...donneesFrags(e), tx(".")];
  return [];
}
function consignePapier(e: E): Frag[] {
  if (e.variante === "valeurExacte") return [tx("Calcule la valeur exacte de "), lx(e.cibleL.replace(/=$/, "")), tx(" à l'aide d'une formule d'addition, sans calculatrice.")];
  if (e.variante === "quadrants") return [tx("Calcule la valeur exacte de "), lx(e.cibleL.replace(/=$/, "")), tx(".")];
  return e.sens === "sommeProduit" ? [tx("Transforme "), lx(e.expressionL), tx(" en produit.")] : [tx("Transforme "), lx(e.expressionL), tx(" en somme ou en différence.")];
}

function points(e: E, p: PhaseFT): number {
  if (e.variante === "produitSomme") return 2;
  if (e.variante === "quadrants" && !e.deuxAngles) return p === "valeur" ? 2.5 : 1.5;
  return p === "valeur" ? 2 : 1;
}

export const adaptateurEvaluationFormulesTrigo = adaptateurEcrans56<E, PhaseFT>({
  def: DEFINITION_FT,
  titreDocument: "Formules trigonométriques — Évaluation",
  nomFichierBase: "formules-trigonometriques",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceFT,
  genererVariante: construireAvecVarianteId,
  donneesPapier,
  consignePapier,
  reponseBreve: (e) => reponse(e, e.variante === "produitSomme" ? "arguments" : "valeur"),
  critere: (e, p) => ({ points: points(e, p), critere: reponse(e, p) }),
  erreursFrequentes: (e) =>
    e.variante === "produitSomme"
      ? [{ description: [tx("Formule confondue (sinus ⁄ cosinus, signe), angles non divisés par 2")], cout: "−1" }]
      : [
          { description: [tx("sin(a + b) écrit sin a + sin b")], cout: "−2" },
          { description: [tx(e.variante === "quadrants" ? "Signe de cos a ou de sin b qui ne tient pas compte du quadrant" : "Signe faux dans la formule du cosinus ou de la tangente")], cout: "−1" },
        ],
  reponsesAcceptees: () => [[tx("Toute écriture exacte équivalente (fractions, racines, dénominateur rendu rationnel ou non).")]],
  criteres: (e) => ({ methode: e.variante === "valeurExacte" ? 1 : 0, piege: e.variante === "quadrants" ? 1 : 0, nombres: 0, sansCharge: true }),
  profil: (e) => ({ casParticulier: null, forme: e.variante === "quadrants" ? (e.deuxAngles ? "deuxAngles" : "angleDouble") : e.variante === "produitSomme" ? e.sens : e.fn, ...(e.variante === "valeurExacte" ? { calcul: "exacte" as const } : {}) }),
});
