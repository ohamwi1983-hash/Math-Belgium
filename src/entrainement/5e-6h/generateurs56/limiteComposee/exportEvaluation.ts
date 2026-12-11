import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceComposee } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceComposee } from "./index";
import type { PhaseComposee } from "./format";
import { donnees, hL, reponse, versL } from "./format";
import { DEFINITION_COMPOSEE } from "./definition";
import { limL } from "../communLimitesCalcul/outils";

/**
 * Adaptateur papier de `56gen71` « Limite d'une fonction composée ». Énoncé papier = données + UNE consigne ; les
 * trois écrans vont au corrigé (« Étape n »). Regroupable : racine et trigo (la limite est la ligne), unCote (la
 * fonction et le point sont la ligne) ; theoreme : énoncé propre (deux fonctions définies par morceaux).
 */

type E = ExerciceComposee;

function donneesPapier(e: E): Frag[] {
  if (e.variante === "racine" || e.variante === "trigo") return [tx("On considère la limite "), lx(limL(versL(e), hL(e))), tx(".")];
  if (e.variante === "unCote") return [tx("On considère la fonction "), lx(`h(x)=${hL(e)}`), tx(", près de "), lx(`x=${e.p}`), tx(".")];
  return donnees(e);
}

function consignePapier(e: E): Frag[] {
  if (e.variante === "racine" || e.variante === "trigo") return [tx("Calcule cette limite en écrivant la fonction comme une composée "), lx("g\\circ f"), tx(".")];
  if (e.variante === "unCote") return [tx("De quel côté de ce nombre la fonction "), lx("h"), tx(" est-elle définie ? Calcule sa limite de ce côté.")];
  return [tx("Peut-on appliquer le théorème de la limite d'une fonction composée pour calculer "), lx(limL(versL(e), "(g\\circ f)(x)")), tx(" ? Justifie, puis calcule cette limite si elle existe.")];
}

function reponseBreve(e: E): Frag[] {
  if (e.variante === "unCote") return [...reponse(e, "cote"), tx(" ; "), ...reponse(e, "limiteH")];
  if (e.variante === "theoreme") return [tx(e.applicable ? "Oui, le théorème s'applique ; " : "Non, g n'a pas de limite en β ; "), ...reponse(e, "limiteH")];
  return reponse(e, "limiteH");
}

const POIDS: Record<PhaseComposee, number> = { decomposer: 1, limiteU: 1.5, limiteH: 1.5, limitesU: 1.5, cote: 1, limiteF: 1, hypothese: 1.5 };
const LIBELLE_CRITERE: Record<PhaseComposee, string> = {
  decomposer: "Décomposition h = g ∘ f : ",
  limiteU: "Limite de la fonction intérieure : ",
  limiteH: "Limite cherchée : ",
  limitesU: "Limites de u à gauche et à droite : ",
  cote: "Côté où h est définie : ",
  limiteF: "Limite de f : ",
  hypothese: "Hypothèses du théorème vérifiées ou non, justifiées : ",
};

/** Cas particulier `angle-nul` (audit « exercices bidons », décision du professeur du 10/12/2026) : variante « trigo » dont l'angle limite vaut 0 — sin → 0, cos → 1 sans
 * calcul d'angle. */
export function profilComposee(e: E): ProfilInstance {
  const sous = e.variante === "racine" ? (e.limUFr ? "fini" : "infini") : e.variante === "trigo" ? e.forme : e.variante === "unCote" ? e.exterieur : "";
  return { casParticulier: e.variante === "trigo" && e.theta.n === 0 ? "angle-nul" : null, forme: sous ? `${e.variante}|${sous}` : e.variante };
}

export const LIBELLE_CAS_LIMITE_COMPOSEE = "Inclure un cas particulier (angle limite nul : sin → 0, cos → 1)";

export const adaptateurEvaluationComposee = adaptateurEcrans56<E, PhaseComposee>({
  def: DEFINITION_COMPOSEE,
  titreDocument: "Limite d'une fonction composée — Évaluation",
  nomFichierBase: "limite-composee",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceComposee,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  donneesPapier,
  reponseBreve,
  critere: (e, p) => ({ points: POIDS[p], critere: [tx(LIBELLE_CRITERE[p]), ...(p === "hypothese" ? [tx(e.variante === "theoreme" && e.applicable ? "oui" : "non")] : reponse(e, p))] }),
  erreursFrequentes: (e) => {
    if (e.variante === "theoreme")
      return [
        { description: [tx("Théorème appliqué sans vérifier que g a une limite en β")], cout: "0 pt sur l'étape 2" },
        { description: [tx("« Le théorème ne s'applique pas, donc la limite n'existe pas » sans regarder la composée")], cout: "0 pt sur l'étape 3" },
      ];
    if (e.variante === "unCote")
      return [
        { description: [tx("Signes de u échangés à gauche et à droite")], cout: "−0,5" },
        { description: [tx("Limite donnée des deux côtés alors que h n'existe que d'un côté")], cout: "0 pt sur l'étape 2" },
      ];
    return [
      { description: [tx("Ordre de la composition inversé (« g après f »)")], cout: "0 pt sur l'étape 1, suite notée sans double pénalité" },
      { description: [tx("Limite de u donnée comme limite de h (g oublié)")], cout: "−1" },
      ...(e.variante === "trigo" ? [{ description: [tx("Calculatrice en degrés")], cout: "−0,5" }] : []),
    ];
  },
  reponsesAcceptees: (e) => (e.variante === "theoreme" ? [[tx("« La limite n'existe pas » ou « pas de limite »")]] : [[tx("Toute écriture exacte équivalente")]]),
  criteres: (e) => ({ methode: e.variante === "racine" || e.variante === "trigo" ? 0 : 1, piege: e.variante === "unCote" || e.variante === "theoreme" ? 1 : 0, nombres: 0 }),
  profil: profilComposee,
  libelleCasParticulier: LIBELLE_CAS_LIMITE_COMPOSEE,
});
