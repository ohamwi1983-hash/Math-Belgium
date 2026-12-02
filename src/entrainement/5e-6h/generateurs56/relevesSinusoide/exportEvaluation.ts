// Copie 5e (6h) de `5e-4h/generateurs5e/relevesSinusoide/exportEvaluation.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { AdaptateurFeuilleExercices, BaremeExercice, BlocCorrection, CriteresDifficulte, EnoncePapier, FragmentConsigne, ProfilInstance, SectionExercice } from "../../../export/genererFeuilleExercices";
import { etapesDuCorrige } from "../../../export/niveauDifficulte";
import { latex, texte } from "../../../export/corrigeTableau";
import type { ExerciceRelevesSinusoide } from "./core/relevesSinusoide";
import { consigne, consigneGenerale, phasesReleves, questionEcart, reponse, situation, tableau } from "./ui/formatRelevesSinusoide";
import { tableauHtml } from "../../../5e-4h/ui5e/definitionRelevesSinusoide";
import { CATALOGUE_VARIANTES, construireAvecVarianteId, genererExerciceRelevesSinusoide } from "./index";
import type { IdVarianteReleves } from "./index";
import { correctionDetailleeRelevesSinusoide } from "./corrigeDetaille";

/**
 * Adaptateur papier de `56gen41` « Modéliser des relevés réels par une sinusoïde ». VRAIES questions :
 * a) construire le modèle (étapes a, b, c : lecture, A b ω, φ) ; b) la prévision (étape d) ; c) pour Uccle et la
 * marée des douzièmes, l'écart avec le tableau (étape e). Tableau des relevés dans l'énoncé (absent pour Juneau et
 * les températures d'une journée : les données sont dans le texte). La question « durée au-dessus d'un seuil » de
 * 5gen57 (une inéquation) est retirée.
 */

type E = ExerciceRelevesSinusoide;
const t = texte;
const f = latex;
const LETTRES = "abcde";

function tableauPapier(e: E): string | undefined {
  const tb = tableau(e);
  return tb ? tableauHtml(tb) : undefined;
}

function construireEnonce(e: E): SectionExercice {
  const html = tableauPapier(e);
  return { enteteFragments: consigneGenerale(e), ...(html ? { enteteHtml: html } : {}), questions: phasesReleves(e).map((p) => ({ consigne: consigne(e, p) })) };
}

function modeleBref(e: E): FragmentConsigne[] {
  const r = reponse(e, "phase");
  return r.slice(r.length - 1);
}

function reponseBreve(e: E): FragmentConsigne[] {
  const r: FragmentConsigne[] = [t("a) "), ...modeleBref(e), t(" ; b) "), ...reponse(e, "prevision")];
  if (e.ecart) r.push(t(" ; c) "), ...reponse(e, "ecart"));
  r.push(t("."));
  return r;
}

function enoncePapier(e: E): EnoncePapier {
  const html = tableauPapier(e);
  const questions = [
    { consigne: [t("Détermine "), f("A"), t(", "), f("b"), t(", "), f("\\omega"), t(" et "), f("\\varphi"), t(e.variante === "temp24h" ? " à partir de ces données (justifie chaque paramètre ; " : " à partir des relevés (justifie chaque paramètre ; "), f("\\varphi"), t(" dans "), f("]-\\pi\\,;\\pi]"), t(", au centième).")] },
    { consigne: consigne(e, "prevision") },
  ];
  if (e.ecart) questions.push({ consigne: [t(questionEcart(e))] });
  return {
    section: { enteteFragments: situation(e), ...(html ? { enteteHtml: html } : {}), questions },
    etapesParQuestion: e.ecart ? [["a", "b", "c"], ["d"], ["e"]] : [["a", "b", "c"], ["d"]],
    reponseBreve: reponseBreve(e),
  };
}

function construireCorrection(e: E): BlocCorrection[] {
  return phasesReleves(e).map((p, i) => ({ type: "paragraphe", fragments: [t(`${LETTRES[i]}) `), ...reponse(e, p)] }));
}

function criteresDifficulte(e: E): CriteresDifficulte {
  // L'élève construit lui-même le modèle à partir des relevés (méthode 2) ; écran a = lecture (Juneau : une
  // conversion en heures décimales, qui transforme) ; calculatrice indispensable ; piège seulement quand l'instant
  // du maximum se déduit d'un autre instant (températures d'une journée).
  const piege = e.variante === "temp24h" ? 1 : 0;
  return { ...etapesDuCorrige(correctionDetailleeRelevesSinusoide(e), e.variante === "juneau" ? [] : ["a"]), methode: 2, piege, nombres: 1 };
}

function bareme(e: E): BaremeExercice {
  const criteres = e.ecart
    ? [
        { sousQuestion: "a", critere: [t("Maximum, minimum et période : "), ...reponse(e, "lecture")], points: 0.5 },
        { sousQuestion: "b", critere: [t("Amplitude, décalage vertical, pulsation : "), ...reponse(e, "parametres")], points: 1 },
        { sousQuestion: "c", critere: [t("Phase par le maximum : "), ...reponse(e, "phase")], points: 1 },
        { sousQuestion: "d", critere: [t("Prévision : "), ...reponse(e, "prevision")], points: 0.75 },
        { sousQuestion: "e", critere: [t("Écart avec le tableau : "), ...reponse(e, "ecart")], points: 0.75 },
      ]
    : [
        { sousQuestion: "a", critere: [t("Maximum, minimum et période : "), ...reponse(e, "lecture")], points: 0.75 },
        { sousQuestion: "b", critere: [t("Amplitude, décalage vertical, pulsation : "), ...reponse(e, "parametres")], points: 1 },
        { sousQuestion: "c", critere: [t("Phase par le maximum : "), ...reponse(e, "phase")], points: 1.25 },
        { sousQuestion: "d", critere: [t("Prévision : "), ...reponse(e, "prevision")], points: 1 },
      ];
  return {
    reponseFinale: reponseBreve(e),
    criteres,
    erreursFrequentes: [
      ...(e.variante === "maree" || e.variante === "maree12" ? [{ description: [t(e.variante === "maree" ? "Période prise entre une pleine et une basse mer (demi-période)" : "Période prise égale à la durée de la marée montante (demi-période)")], cout: "−0,5, suite notée sans double pénalité" }] : []),
      ...(e.variante === "juneau" ? [{ description: [t("Minutes et secondes écrites comme des décimales (18,16 pour 18 h 16 min)")], cout: "−0,25, suite notée sans double pénalité" }] : []),
      ...(e.variante === "temp24h" ? [{ description: [t("Heure du maximum mal déduite (6 h au lieu de 12 h après le minimum, ou l'inverse)")], cout: "−0,5, suite notée sans double pénalité" }] : []),
      { description: [t("Signe de "), f("\\varphi"), t(" inversé")], cout: "−0,5, suite notée sans double pénalité" },
      { description: [t("Calculatrice en mode degré")], cout: "−0,5" },
      ...(e.ecart ? [{ description: [t("Soustraction faite dans l'autre sens")], cout: "−0,25" }] : []),
    ],
    reponsesAcceptees: [[t("Toute valeur de "), f("\\varphi"), t(" égale à 2π près, ou obtenue par le minimum")], [t("Écart d'une unité sur le dernier chiffre dû aux arrondis intermédiaires")]],
  };
}

export function profilRelevesSinusoide(_e: E): ProfilInstance {
  return { casParticulier: null, calcul: "calculatrice" };
}

export const adaptateurEvaluationRelevesSinusoide: AdaptateurFeuilleExercices<E> = {
  titreDocument: "Modéliser des relevés réels — Évaluation",
  nomFichierBase: "releves-reels-sinusoide",
  genererInstance: genererExerciceRelevesSinusoide,
  catalogueVariantes: CATALOGUE_VARIANTES,
  genererInstanceAvecVariante: (id) => construireAvecVarianteId(id as IdVarianteReleves),
  construireEnonce,
  construireCorrection,
  criteresDifficulte,
  reponseBreve,
  correctionDetaillee: correctionDetailleeRelevesSinusoide,
  bareme,
  enoncePapier,
  profilInstance: profilRelevesSinusoide,
  calculatriceIndispensable: true,
};
