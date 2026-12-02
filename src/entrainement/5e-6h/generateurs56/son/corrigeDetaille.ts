import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceSon } from "./index";
import { frequenceDe, lambdaDe } from "./index";
import type { PhaseSon } from "./format";
import { COURS_11, fL, lambdaL, phasesSon, reponse, TsL } from "./format";
import { nombreL } from "../communOndes/outilsOndes";
import { nombreFigure } from "../communOndes/figureOndes";

/**
 * Corrigé détaillé « comme au tableau » de `56gen48` (cours, point 11), une lettre par écran : période (lue ou
 * calculée), fréquence f = 1/T, longueur d'onde λ = 344·T, pulsation ω = 2πf, comparaison (le plus aigu a la plus
 * grande fréquence ; la plus grande longueur d'onde va avec la plus petite fréquence).
 */

const t = texte;
const f = latex;
type E = ExerciceSon;
const LETTRES = "abcd";

const carreaux = (e: E, Tms: number) => Math.round(Tms / e.pasMs);

function etape(e: E, phase: PhaseSon, s: string): EtapeCorrection[] {
  const g = e.sons;
  const T1 = g[0].Tms;
  switch (phase) {
    case "periode": {
      if (e.variante === "lireCourbe")
        return [
          utilise(s, [t(`La période est la durée d'un motif complet, entre deux maximums qui se suivent ${COURS_11}.`)]),
          calcul(s, [ligne(`T=${carreaux(e, T1)}\\times ${nombreL(e.pasMs)}\\ \\text{ms}=${nombreL(T1)}\\ \\text{ms}`, `${carreaux(e, T1)} carreaux de ${nombreFigure(e.pasMs)} ms`), ligne(`T=${TsL(T1)}\\ \\text{s}`, "1 ms = 0,001 s")]),
          resultat(s, reponse(e, phase)),
          piege(s, [t("Lire une demi-période (d'un maximum au minimum suivant), ou oublier de convertir en secondes.")]),
        ];
      if (e.variante === "frequence")
        return [
          utilise(s, [t(`La période est l'inverse de la fréquence ${COURS_11} : `), f("T=\\dfrac{1}{f}"), t(".")]),
          calcul(s, [ligne(`T=\\dfrac{1}{${nombreL(frequenceDe(T1))}}=${TsL(T1)}\\ \\text{s}`, "période en secondes")]),
          resultat(s, reponse(e, phase)),
          piege(s, [t("Confondre période et fréquence.")]),
        ];
      return [
        utilise(s, [t(`La longueur d'onde est la distance parcourue pendant une période ${COURS_11} : `), f("\\lambda=v\\cdot T"), t(".")]),
        calcul(s, [ligne(`T=\\dfrac{\\lambda}{v}=\\dfrac{${nombreL(lambdaDe(T1))}}{344}=${TsL(T1)}\\ \\text{s}`, "on isole T")]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Multiplier λ par la vitesse au lieu de diviser.")]),
      ];
    }
    case "periodes":
      return [
        utilise(s, [t(`Pour chaque courbe, la période est l'écart entre deux maximums qui se suivent ${COURS_11}.`)]),
        calcul(s, [
          ligne(`T_A=${carreaux(e, g[0].Tms)}\\times ${nombreL(e.pasMs)}\\ \\text{ms}=${nombreL(g[0].Tms)}\\ \\text{ms}=${TsL(g[0].Tms)}\\ \\text{s}`, "son A, trait plein"),
          ligne(`T_B=${carreaux(e, g[1].Tms)}\\times ${nombreL(e.pasMs)}\\ \\text{ms}=${nombreL(g[1].Tms)}\\ \\text{ms}=${TsL(g[1].Tms)}\\ \\text{s}`, "son B, pointillés"),
        ]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Mesurer la hauteur des courbes (l'amplitude) au lieu de leur période.")]),
      ];
    case "frequence":
      return [
        utilise(s, [t("Fréquence = nombre de périodes par seconde : "), f("f=\\dfrac{1}{T}"), t(", avec T en secondes.")]),
        calcul(s, [ligne(`f=\\dfrac{1}{${TsL(T1)}}${fL(T1)}\\ \\text{Hz}`, "inverse de la période")]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Diviser par la période en millisecondes : on trouverait 1 000 fois moins.")]),
      ];
    case "frequences":
      return [
        utilise(s, [f("f=\\dfrac{1}{T}"), t(", avec T en secondes.")]),
        calcul(s, [ligne(`f_A=\\dfrac{1}{${TsL(g[0].Tms)}}${fL(g[0].Tms)}\\ \\text{Hz}`, "son A"), ligne(`f_B=\\dfrac{1}{${TsL(g[1].Tms)}}${fL(g[1].Tms)}\\ \\text{Hz}`, "son B")]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Garder les périodes en millisecondes.")]),
      ];
    case "longueur":
      return [
        utilise(s, [t("Distance parcourue pendant une période : "), f("\\lambda=v\\cdot T"), t(", avec v = 344 m/s.")]),
        calcul(s, [ligne(`\\lambda=344\\cdot ${TsL(T1)}${lambdaL(T1)}\\ \\text{m}`, "vitesse × période")]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Multiplier la vitesse par la fréquence au lieu de la période.")]),
      ];
    case "longueurs":
      return [
        utilise(s, [f("\\lambda=v\\cdot T"), t(", avec v = 344 m/s.")]),
        calcul(s, [ligne(`\\lambda_A=344\\cdot ${TsL(g[0].Tms)}${lambdaL(g[0].Tms)}\\ \\text{m}`, "son A"), ligne(`\\lambda_B=344\\cdot ${TsL(g[1].Tms)}${lambdaL(g[1].Tms)}\\ \\text{m}`, "son B")]),
        resultat(s, reponse(e, phase)),
        verification(s, [t("Le son le plus aigu a la longueur d'onde la plus courte.")]),
        piege(s, [t("Utiliser la période en millisecondes.")]),
      ];
    case "expression":
    case "pulsation": {
      const lignes = [ligne(`\\omega=2\\pi f=2\\pi\\cdot ${nombreL(frequenceDe(T1))}=${nombreL(2 * frequenceDe(T1))}\\pi\\ \\text{rad/s}`, "pulsation")];
      if (phase === "expression") lignes.unshift(ligne(`A=${nombreL(g[0].A)}\\ \\text{Pa}`, [t("hauteur d'un maximum, carreaux de "), f(`${nombreL(e.pasPa)}\\ \\text{Pa}`)]));
      return [
        utilise(s, [t("Un son pur s'écrit "), f("p(t)=A\\sin(\\omega t)"), t(", avec "), f("\\omega=\\dfrac{2\\pi}{T}=2\\pi f"), t(".")]),
        calcul(s, lignes),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Oublier le facteur 2 ou le facteur π.")]),
      ];
    }
    case "aigu":
      return [
        utilise(s, [t("La hauteur d'un son dépend de sa fréquence : plus elle est grande, plus le son est aigu. L'amplitude donne seulement l'intensité.")]),
        calcul(s, [ligne(`f_${e.aigu === 0 ? "A" : "B"}${fL(g[e.aigu].Tms)}\\ \\text{Hz}>f_${e.aigu === 0 ? "B" : "A"}${fL(g[1 - e.aigu].Tms)}\\ \\text{Hz}`, "fréquences de l'étape précédente")]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Choisir le son de plus grande amplitude : il est plus fort, pas plus aigu.")]),
      ];
    case "comparer": {
      const T2 = e.second!.Tms;
      if (e.variante === "frequence")
        return [
          utilise(s, [t("Le son le plus aigu a la fréquence la plus grande, donc la période la plus courte.")]),
          calcul(s, [ligne(`T_1=${TsL(T1)}\\ \\text{s}\\qquad T_2=${nombreL(T2)}\\ \\text{ms}=${TsL(T2)}\\ \\text{s}`, "même unité"), ligne(`T_${T1 < T2 ? 1 : 2}<T_${T1 < T2 ? 2 : 1}`, "période la plus courte")]),
          resultat(s, reponse(e, phase)),
          piege(s, [t("Comparer des secondes à des millisecondes.")]),
        ];
      return [
        utilise(s, [f("\\lambda=\\dfrac{v}{f}"), t(" : la plus grande longueur d'onde va avec la plus petite fréquence.")]),
        calcul(s, [ligne(`f_1${fL(T1)}\\ \\text{Hz}\\qquad f_2=${nombreL(frequenceDe(T2))}\\ \\text{Hz}`, "fréquences"), ligne(`\\lambda_2=\\dfrac{344}{${nombreL(frequenceDe(T2))}}${lambdaL(T2)}\\ \\text{m}\\qquad\\lambda_1=${nombreL(lambdaDe(T1), 4)}\\ \\text{m}`, "vérification par le calcul")]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Croire que la plus grande fréquence donne la plus grande longueur d'onde.")]),
      ];
    }
  }
}

export function correctionDetailleeSon(e: E): EtapeCorrection[] {
  return phasesSon(e).flatMap((p, i) => etape(e, p, LETTRES[i]));
}
