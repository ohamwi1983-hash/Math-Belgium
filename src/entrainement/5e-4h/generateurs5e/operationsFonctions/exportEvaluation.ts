import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { lx, tx } from "../../ui5e/ecransTrigo.types";
import type { Frag } from "../../ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../../5e-6h/commun56/adaptateurEcrans56";
import type { ExerciceOF, IdVarianteOF } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOF } from "./index";
import { DEFINITION_OF } from "./ui/definition";
import type { PhaseOF } from "./ui/format";
import { appelL, COMB_L, figureGraphes, OP_L, reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `5gen83` (5e (4h), copie adaptée de `56gen66` ; socle `adaptateurEcrans56` : mêmes consignes, réponses et corrigé que
 * l'écran). Énoncé papier = les données (domaines et zéros, expressions, ou les deux courbes en figure) + UNE
 * consigne (« Détermine le domaine et les zéros de f · g. Justifie. », « Calcule (f + g)(1), (f · g)(−2) et
 * (f ⁄ g)(3), s'ils existent. ») ; les écrans deviennent les étapes du corrigé. Données propres à
 * l'instance : pas de regroupement.
 */

type E = ExerciceOF;
type P = PhaseOF;

function consignePapier(e: E): Frag[] {
  if (e.variante === "domaines") {
    if (e.op === "somme") return [tx("Détermine le domaine de "), lx(OP_L.somme), tx(". Que peut-on dire de ses zéros ? Justifie.")];
    return [tx("Détermine le domaine et les zéros de "), lx(OP_L[e.op]), tx(". Justifie.")];
  }
  if (e.variante === "expressions") return [tx("Écris l'expression de "), lx(appelL(COMB_L[e.combinaison])), tx(", puis détermine son domaine et ses zéros.")];
  return [tx("Calcule "), lx(appelL("f+g", `${e.xSomme}`)), tx(", "), lx(appelL("f\\cdot g", `${e.xProduit}`)), tx(" et "), lx(appelL("\\dfrac{f}{g}", `${e.xQuotient}`)), tx(", s'ils existent.")];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  const noms: Record<P, string> = { domaine: "Domaine : ", zeros: "Zéros : ", expression: "Expression : ", somme: "Somme : ", produit: "Produit : ", quotient: "Quotient : " };
  const pts: Record<P, number> = e.variante === "domaines" ? { domaine: 2, zeros: 2, expression: 0, somme: 0, produit: 0, quotient: 0 } : e.variante === "expressions" ? { domaine: 1.5, zeros: 1.5, expression: 1, somme: 0, produit: 0, quotient: 0 } : { domaine: 0, zeros: 0, expression: 0, somme: 1, produit: 1, quotient: 2 };
  return { points: pts[p], critere: [tx(noms[p]), ...reponse(e, p)] };
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  if (e.variante === "graphes")
    return [
      { description: [tx("Valeur lue sur la mauvaise courbe")], cout: "−0,5" },
      { description: [tx("Division par 0 (quotient donné alors que g s'annule)")], cout: "0 pt sur le quotient" },
    ];
  return [
    { description: [tx("Réunion des domaines au lieu de leur intersection")], cout: "−1" },
    { description: [tx("Zéros du dénominateur gardés dans le domaine d'un quotient")], cout: "−1" },
    { description: [tx(e.variante === "domaines" ? "« Les zéros de f + g sont ceux de f et ceux de g »" : "Zéro hors du domaine gardé")], cout: "−1" },
  ];
}

/** `forme` = variante (+ opération ou combinaison) ; jamais l'existence du quotient (graphes) ni la présence
 * d'un zéro commun. Aucun `calcul` (pas de calculatrice nécessaire). */
export function profilOF4h(e: E): ProfilInstance {
  if (e.variante === "domaines") return { casParticulier: null, forme: `domaines|${e.op}` };
  if (e.variante === "expressions") return { casParticulier: null, forme: `expressions|${e.combinaison}` };
  return { casParticulier: null, forme: "graphes" };
}

export const adaptateurEvaluationOF4h = adaptateurEcrans56<E, P>({
  def: DEFINITION_OF,
  titreDocument: "Somme, produit et quotient de deux fonctions — Évaluation",
  nomFichierBase: "somme-produit-quotient-domaine-zeros",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOF,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteOF),
  consignePapier,
  figurePapier: (e) => (e.variante === "graphes" ? figureGraphes(e) : null),
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: (e) => [[tx(e.variante === "graphes" ? "Le quotient sous forme de fraction ou de décimal exact" : "Toute écriture équivalente du domaine (ℝ ∖ {0}, ℝ₀, réunion d'intervalles) et de l'expression")]],
  // Domaines : définitions du cours à choisir (méthode 1) ; expressions : idem ; graphes : lecture puis
  // opération (méthode 0). Aucune donnée piège au sens de la grille : niveau constant dans chaque verdict.
  criteres: (e) => (e.variante === "graphes" ? { methode: 0, piege: 0, nombres: 0, sansCharge: true } : { methode: 1, piege: 0, nombres: 0, sansCharge: true }),
  profil: profilOF4h,
});
