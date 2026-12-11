import type { ProfilInstance } from "../../../export/genererFeuilleExercices";
import type { Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import type { ExerciceIrrationnelle } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceIrrationnelle } from "./index";
import type { PhaseIrrationnelle } from "./format";
import { bilanAsymptotes, donnees, phasesIrrationnelle, reponse } from "./format";
import { DEFINITION_IRRATIONNELLE } from "./definition";

/**
 * Adaptateur papier de `56gen74` « Asymptotes d'une fonction irrationnelle ». Énoncé papier = la fonction + UNE
 * consigne (domaine et toutes les asymptotes, +∞ et −∞ distingués) ; les écrans vont au corrigé. Regroupable : la
 * fonction est la ligne.
 */

type E = ExerciceIrrationnelle;

const consignePapier = (): Frag[] => [tx("Détermine le domaine de "), lx("f"), tx(", puis les équations de toutes ses asymptotes, en distinguant "), lx("+\\infty"), tx(" et "), lx("-\\infty"), tx(".")];

function poids(e: E, p: PhaseIrrationnelle): number {
  if (p === "domaine") return 0.5;
  if (e.variante === "quotientRacine") return p === "verticales" ? 1.5 : 2;
  if (p === "limites") return 1.5;
  return phasesIrrationnelle(e).length === 4 ? 1 : 2;
}

/** Cas particulier `radicande-sans-constante` (audit « exercices bidons », décision du professeur du 10/12/2026, cohérent avec 5gen1) : αx + β + √(c²x² + dx) — le
 * domaine se trouve par une mise en évidence (x = 0 se lit) au lieu de Δ. */
export function profilIrrationnelle(e: E): ProfilInstance {
  if (e.variante !== "affineRacine") return { casParticulier: null, forme: `quotientRacine|${e.forme}` };
  return { casParticulier: e.e === 0 ? "radicande-sans-constante" : null, forme: `affineRacine|${e.plus.m !== 0 && e.moins.m !== 0 ? "deuxAO" : "ahAo"}|${e.racines ? "racines" : "R"}` };
}

export const LIBELLE_CAS_IRRATIONNELLE = "Inclure un cas particulier (radicande sans terme constant)";

export const adaptateurEvaluationIrrationnelle = adaptateurEcrans56<E, PhaseIrrationnelle>({
  def: DEFINITION_IRRATIONNELLE,
  titreDocument: "Asymptotes d'une fonction irrationnelle — Évaluation",
  nomFichierBase: "asymptotes-irrationnelles",
  catalogue: CATALOGUE_VARIANTES,
  genererLibre: genererExerciceIrrationnelle,
  genererVariante: construireAvecVarianteId,
  consignePapier,
  donneesPapier: donnees,
  reponseBreve: (e) => [...reponse(e, "domaine"), tx(" ; "), ...bilanAsymptotes(e)],
  critere: (e, p) => ({ points: poids(e, p), critere: reponse(e, p) }),
  erreursFrequentes: (e) =>
    e.variante === "affineRacine"
      ? [
          { description: [tx("Même limite (ou même asymptote) en +∞ et en −∞ : "), lx("|x|=-x"), tx(" oublié")], cout: "−1" },
          { description: [tx("p calculé sans l'expression conjuguée")], cout: "−0,5" },
          { description: [tx("Domaine « x ⩾ 0 »")], cout: "0 pt sur l'étape 1" },
        ]
      : [
          { description: [tx("Forme 0 ⁄ 0 annoncée en ±k alors que le numérateur ne s'annule pas")], cout: "−0,5" },
          { description: [tx("Même asymptote horizontale des deux côtés")], cout: "−1" },
          { description: [tx("Bornes ±k gardées dans le domaine")], cout: "0 pt sur l'étape 1" },
        ],
  reponsesAcceptees: () => [[tx("Asymptotes notées AV ≡ x = a, AH ≡ y = b, AO ≡ y = mx + p")]],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0 }),
  profil: profilIrrationnelle,
  libelleCasParticulier: LIBELLE_CAS_IRRATIONNELLE,
});
