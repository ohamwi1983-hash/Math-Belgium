import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceOR, IdVarianteOR } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceOR } from "./index";
import { DEFINITION_OR } from "./ui/definition";
import type { PhaseOR } from "./ui/format";
import { limOperationL, reponse, reponseBreve } from "./ui/format";

/**
 * Adaptateur papier de `56gen70` (socle `adaptateurEcrans56` : mêmes consignes, réponses et corrigé que
 * l'écran). Énoncé papier = les limites de f et g (ou l'expression) + UNE consigne sans verdict (« Détermine …
 * si les règles du cours le permettent ; sinon, nomme la forme indéterminée obtenue. ») ; les écrans
 * deviennent les étapes du corrigé. Regroupable (`REGROUPEMENTS["56gen70"]`).
 */

type E = ExerciceOR;
type P = PhaseOR;

function consignePapier(e: E): Frag[] {
  if (e.variante === "technique") return [tx("Détermine cette limite. Précise la forme obtenue et la technique utilisée.")];
  return [tx("Détermine "), lx(limOperationL(e)), tx(" si les règles du cours le permettent ; sinon, nomme la forme indéterminée obtenue.")];
}

function critere(e: E, p: P): { points: number; critere: Frag[] } {
  switch (p) {
    case "nature":
      return { points: 1.5, critere: [tx("Forme obtenue et décision : "), ...reponse(e, p)] };
    case "resultat":
      return { points: 2.5, critere: [tx(e.variante !== "technique" && e.resultat.fi ? "Conclusion : " : "Limite : "), ...reponse(e, p)] };
    case "forme":
      return { points: 1, critere: [tx("Forme : "), ...reponse(e, p)] };
    case "technique":
      return { points: 1, critere: [tx("Technique : "), ...reponse(e, p)] };
    case "limite":
      return { points: 2, critere: [tx("Calcul et limite : "), ...reponse(e, p)] };
  }
}

function erreursFrequentes(e: E): { description: Frag[]; cout: string }[] {
  if (e.variante === "technique")
    return [
      { description: [tx("Forme mal identifiée (morceau simplifié avant de regarder la forme)")], cout: "−1" },
      { description: [tx("Technique inadaptée (factoriser à l'infini, mettre en évidence en un réel)")], cout: "−1" },
      { description: [tx("Erreur de signe dans la limite")], cout: "−1" },
    ];
  return [
    { description: [tx("« ∞ − ∞ = 0 », « 0 · ∞ = 0 » ou « ∞ sur ∞ = 1 »")], cout: "0 pt sur la conclusion" },
    { description: [tx("Cas du tableau pris pour une forme indéterminée")], cout: "−1,5" },
    { description: [tx("Signe d'un infini faux (règle des signes)")], cout: "−1" },
  ];
}

/** `forme` = la variante (opération) ou « technique|réel / infini » : jamais le verdict (directe ou
 * indéterminée), jamais la forme. Aucun `calcul` (règles du cours, pas de calculatrice). */
export function profilOR(e: E): ProfilInstance {
  if (e.variante === "technique") return { casParticulier: null, forme: `technique|${e.sens === 0 ? "reel" : "infini"}` };
  return { casParticulier: null, forme: e.variante };
}

export const adaptateurEvaluationOR = adaptateurEcrans56<E, P>({
  def: DEFINITION_OR,
  titreDocument: "Opérations dans ℝ̄ et formes indéterminées — Évaluation",
  nomFichierBase: "operations-rbarre-formes-indeterminees",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceOR,
  genererVariante: (id) => construireAvecVarianteId(id as IdVarianteOR),
  consignePapier,
  reponseBreve,
  critere,
  erreursFrequentes,
  reponsesAcceptees: (e) =>
    e.variante === "technique"
      ? [[tx("Toute technique correcte qui mène à la bonne limite (par exemple une factorisation au lieu d'une mise en évidence)")]]
      : [[tx("« 0 », « 0⁺ » ou « 0⁻ » pour une limite nulle ; la forme indéterminée nommée en mots ou en symboles")]],
  // Opérations : règle du tableau à choisir (méthode 1), aucune donnée piège, deux étapes sans charge.
  // Technique : forme, technique (méthode 1), calcul.
  criteres: (e) => (e.variante === "technique" ? { methode: 1, piege: 0, nombres: 0 } : { methode: 1, piege: 0, nombres: 0, sansCharge: true }),
  profil: profilOR,
});
