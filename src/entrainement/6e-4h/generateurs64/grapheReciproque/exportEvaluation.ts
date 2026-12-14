// Copie 6e (4h) de `6e-6h/generateurs6e/grapheReciproque/exportEvaluation.ts` (64gen1 ← 6gen154, chantier GÉNÉRATEURS A du 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { latex, texte } from "../../../export/corrigeTableau";
import type { ExerciceGrapheReciproque } from "./core/grapheReciproque.types";
import { consigne, consigneGenerale, PHASES_GRAPHE, questionsPapier, reponse } from "./ui/formatGrapheReciproque";
import { figureCandidats, figurePrincipale } from "./ui/figureGrapheReciproque";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceGrapheReciproque } from "./index";
import { correctionDetailleeGrapheReciproque } from "./corrigeDetaille";

/**
 * Adaptateur feuilles d'exercices / évaluations de `64gen1` (copie 6e (4h) de `6gen154`) « Graphe de la
 * réciproque ». Énoncé papier = la figure (f, A, quadrillage d'une unité, même échelle) + les quatre graphes
 * candidats + trois VRAIES questions (point A′, domaine et image, graphe), une par écran. La question des
 * pentes (dérivée de la réciproque) est retirée : le manuel 4h ne la fait pas. Lectures : a, b, c. Piège :
 * extrémité exclue ou f décroissante (bornes de l'image à remettre dans l'ordre).
 */

type E = ExerciceGrapheReciproque;
const t = texte;
const f = latex;
const fr = (x: unknown): FragmentConsigne[] => x as FragmentConsigne[];
const LETTRES = "abcd";

function enteteHtml(e: E): string {
  const style = 'style="display:block;margin:6px auto;max-width:100%;height:auto"';
  return [figurePrincipale(e, { tangente: false, largeur: 300 }), figureCandidats(e)].map((s) => s.replace("<svg ", `<svg ${style} `)).join("");
}

function construireEnonce(e: E): SectionExercice {
  return { enteteFragments: fr(consigneGenerale(e)), enteteHtml: enteteHtml(e), questions: PHASES_GRAPHE.map((p) => ({ consigne: fr(consigne(e, p)) })) };
}

function reponseBreve(e: E): FragmentConsigne[] {
  return PHASES_GRAPHE.flatMap((p, i) => [t(`${i > 0 ? " ; " : ""}${LETTRES[i]}) `), ...fr(reponse(e, p))]);
}

function enoncePapier(e: E): EnoncePapier {
  return {
    section: { enteteFragments: fr(consigneGenerale(e)), enteteHtml: enteteHtml(e), questions: questionsPapier().map((q) => ({ consigne: fr(q) })) },
    etapesParQuestion: [["a"], ["b"], ["c"]],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return [{ type: "paragraphe", fragments: reponseBreve(e) }];
}

function criteresDifficulte(e: E): CriteresDifficulte {
  const piege = e.variante === "decroissante" || e.ouvert[0] || e.ouvert[1] ? 1 : 0;
  return { ...etapesDuCorrige(correctionDetailleeGrapheReciproque(e), ["a", "b", "c"]), methode: 0, piege, nombres: 0 };
}

function bareme(e: E): BaremeExercice {
  return {
    reponseFinale: reponseBreve(e),
    criteres: [
      { sousQuestion: "a", critere: [t("Coordonnées échangées : "), ...fr(reponse(e, "point"))], points: 1 },
      { sousQuestion: "b", critere: [t("Domaine et image échangés, crochets justes : "), ...fr(reponse(e, "ensembles"))], points: 2 },
      { sousQuestion: "c", critere: [t("Graphe symétrique par rapport à "), f("y=x"), t(" : "), ...fr(reponse(e, "graphe"))], points: 1 },
    ],
    erreursFrequentes: [
      { description: [t("Domaine et image de "), f("f"), t(" recopiés sans les échanger")], cout: "0 pt sur le domaine et l'image" },
      { description: [t("Rond vide oublié (borne exclue devenue comprise)")], cout: "−0,5" },
      { description: [t("Coordonnées de "), f("A"), t(" gardées, ou changées de signe (symétrie par rapport à "), f("y=-x"), t(")")], cout: "0 pt sur le point" },
    ],
    reponsesAcceptees: [[t("Bornes sous toute forme exacte ("), f("\\dfrac{3}{2}=1{,}5"), t(")")]],
  };
}

export function profilGrapheReciproque(e: E): ProfilInstance {
  // Pas de `calcul` (revue des profils, 24/11/2026) : la calculatrice ne donne pas la réponse, tiré
  // que la calculatrice soit interdite ou autorisée.
  return { casParticulier: null, forme: e.variante };
}

export const adaptateurEvaluationGrapheReciproque: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Graphe de la réciproque — Évaluation",
  nomFichierBase: "graphe-reciproque",
  genererInstance: genererExerciceGrapheReciproque,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: construireAvecVariante,
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeGrapheReciproque,
  bareme,
  enoncePapier,
  profilInstance: profilGrapheReciproque,
};
