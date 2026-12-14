import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { texte } from "../../../export/corrigeTableau";
import { fragmentsVersHtml } from "../../../export/genererFeuilleExercicesHtml";
import type { ExerciceDA } from "./index";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceDA } from "./index";
import { copie, descriptionFragments } from "./modele";
import { CONSIGNE_GLOBALE, correctionDetective, DEFINITION_DA_64 as DEFINITION_DA, numeroLigneFausse, PHASES, reponse } from "./definition";

/**
 * Adaptateur papier de `64gen55` (copie de celui de `56gen175`, quatre erreurs gardées) « Détective d'erreurs : géométrie analytique de l'espace » (mise en page des détectives
 * 5e (6h), 56gen117) : l'exercice de l'élève fictif, sa copie numérotée (marge rouge) et la consigne globale ; les trois
 * écrans (ligne, erreur, correction) deviennent les étapes a, b, c du corrigé. Groupe à verdict `groupe_erreur` (les quatre
 * variantes : le type d'erreur est la réponse de l'écran 2). Niveau et durée CONSTANTS (trois étapes, méthode 1, piège 0,
 * nombres 0, `sansCharge`). Position de la ligne fausse : tirée dans chaque série, jamais dans `forme`.
 */

type E = ExerciceDA;
const t = texte;
const fr = (x: unknown) => x as FragmentConsigne[];

function copieHtml(e: E): string {
  const items = copie(e)
    .lignes.map(
      (frs, i) =>
        `<div style="display:flex;align-items:baseline;margin:3px 0">` +
        `<span style="flex:0 0 2em;text-align:right;padding-right:0.6em;border-right:2px solid #c0392b;color:#555">${i + 1}</span>` +
        `<span style="flex:1 1 auto;min-width:0;padding-left:0.7em;overflow-x:auto;overflow-y:hidden">${fragmentsVersHtml(fr(frs))}</span></div>`,
    )
    .join("");
  return `<p class="paragraphe">Copie de l'élève :</p><div class="paragraphe copie-eleve">${items}</div>`;
}

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: fr([t("Un élève a résolu l'exercice suivant. "), ...fr(copie(e).enonce)]), enteteHtml: copieHtml(e), questions: PHASES.map((p) => ({ consigne: fr(DEFINITION_DA.consigne(e, p)) })) };
}
function reponseBreve(e: E): FragmentConsigne[] {
  return [t(`Ligne ${numeroLigneFausse(e)} fausse. `), ...fr(descriptionFragments(e.variante)), t(" Correction : "), ...fr(reponse(e, "correction"))];
}
function enoncePapier(e: E): EnoncePapier {
  return {
    section: { enteteFragments: [t("Voici la résolution d'un exercice rédigée par un élève. "), ...fr(copie(e).enonce)], enteteHtml: copieHtml(e), questions: [{ consigne: [t(CONSIGNE_GLOBALE)] }] },
    etapesParQuestion: [["a", "b", "c"]],
    reponseBreve: reponseBreve(e),
  };
}
function construireCorrection(e: E): BlocCorrection[] {
  return [{ type: "paragraphe", fragments: reponseBreve(e) }];
}
function criteresDifficulte(_e: E): CriteresDifficulte {
  return { etapesTransformation: 3, etapesLecture: 0, methode: 1, piege: 0, nombres: 0, sansCharge: true };
}
function bareme(e: E): BaremeExercice {
  return {
    reponseFinale: reponseBreve(e),
    criteres: [
      { sousQuestion: "a", critere: [t("Ligne fausse identifiée et justifiée : "), ...fr(reponse(e, "ligne"))], points: 1 },
      { sousQuestion: "b", critere: [t("Erreur nommée, règle juste du cours")], points: 1 },
      { sousQuestion: "c", critere: [t("Résolution reprise : "), ...fr(reponse(e, "correction"))], points: 2 },
    ],
    erreursFrequentes: [
      { description: [t("Ligne signalée = une conséquence de l'erreur au lieu de la ligne qui la cause")], cout: "0 pt sur la ligne" },
      { description: [t("Erreur seulement constatée (« c'est faux ») sans nommer la règle du cours")], cout: "moitié des points de l'explication" },
      { description: [t("Ligne fausse corrigée sans reprendre la suite de la résolution")], cout: "moitié des points de la correction" },
    ],
    reponsesAcceptees: [[t("Toute formulation équivalente de la règle ; toute équation proportionnelle.")]],
  };
}
/** `forme` = type d'erreur seul (jamais la ligne fausse : verdict tiré dans chaque série). */
export function profilDetectiveAnalytique64(e: E): ProfilInstance {
  return { casParticulier: null, forme: e.variante };
}

export const adaptateurEvaluationDetectiveAnalytique64: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Détective d'erreurs : géométrie analytique de l'espace — Évaluation",
  nomFichierBase: "detective-erreurs-analytique-espace",
  genererInstance: genererExerciceDA,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVarianteId,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetective,
  bareme,
  enoncePapier,
  profilInstance: profilDetectiveAnalytique64,
  groupesVerdict: [{ id: "groupe_erreur", label: "Copie d'élève (type d'erreur tiré au hasard)", variantes: CATALOGUE_VARIANTES.map((c) => c.id) }],
};
