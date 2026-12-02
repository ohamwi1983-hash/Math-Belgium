import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import type { ExerciceOscillogramme } from "./index";
import { frequence, omegaSurPi } from "./index";
import type { PhaseOscillo } from "./format";
import { COURS_11, figureOscillo, i0L, omegaL, omegaTM, phasesOscillo, reponse, TsL, tMsL } from "./format";
import { nombreL, piL, sinExact, sinExactL } from "../communOndes/outilsOndes";

/**
 * Corrigé détaillé « comme au tableau » de `56gen50` (cours, point 11), une lettre par écran. Oscillogramme :
 * amplitude (divisions × sensibilité), période et fréquence, pulsation, déphasage par le maximum M. Courant :
 * période et fréquence depuis ω = 100π, intensité maximale, déphasage, i(0). Figure du signal sous le dernier
 * résultat.
 */

const t = texte;
const f = latex;
type E = ExerciceOscillogramme;
const LETTRES = "abcd";

function etape(e: E, phase: PhaseOscillo, s: string, dernier: boolean): EtapeCorrection[] {
  const tension = e.variante === "oscillogramme";
  const nDiv = Math.round(e.a / e.pasY);
  switch (phase) {
    case "amplitude":
      return [
        utilise(s, [t(tension ? `L'amplitude est la hauteur d'un maximum : divisions × sensibilité verticale ${COURS_11}.` : "L'intensité maximale est la hauteur d'un maximum.")]),
        calcul(s, [ligne(tension ? `a=${nDiv}\\times ${nombreL(e.pasY)}\\ \\text{V}=${nombreL(e.a)}\\ \\text{V}` : `I_{\\max}=${nDiv}\\times ${nombreL(e.pasY)}\\ \\text{A}=${nombreL(e.a)}\\ \\text{A}`, `${nDiv} ${tension ? "divisions" : "carreaux"} au-dessus de l'axe`)]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Prendre l'écart entre le maximum et le minimum (le double de l'amplitude).")]),
      ];
    case "periode": {
      const lignes: LigneCalcul[] = tension
        ? [ligne(`T=${e.n}\\times ${nombreL(e.pasT)}\\ \\text{ms}=${nombreL(e.Tms)}\\ \\text{ms}=${TsL(e)}\\ \\text{s}`, `${e.n} divisions entre deux maximums`), ligne(`f=\\dfrac{1}{${TsL(e)}}=${nombreL(frequence(e))}\\ \\text{Hz}`, "inverse de la période")]
        : [ligne(`T=\\dfrac{2\\pi}{100\\pi}=${TsL(e)}\\ \\text{s}`, "période"), ligne(`f=\\dfrac{1}{${TsL(e)}}=${nombreL(frequence(e))}\\ \\text{Hz}`, "fréquence du réseau électrique")];
      return [
        utilise(s, tension ? [t("Période = écart entre deux maximums qui se suivent ; "), f("f=\\dfrac{1}{T}"), t(".")] : [f("T=\\dfrac{2\\pi}{\\omega}"), t(" et "), f("f=\\dfrac{1}{T}"), t(".")]),
        calcul(s, lignes),
        resultat(s, reponse(e, phase)),
        ...(tension ? [] : [verification(s, [t("Sur le graphique, deux maximums qui se suivent sont à 8 carreaux de 0,0025 s, soit 0,02 s.")])]),
        piege(s, [t("Garder la période en millisecondes pour calculer la fréquence.")]),
      ];
    }
    case "pulsation":
      return [
        utilise(s, [f("\\omega=\\dfrac{2\\pi}{T}"), t(", avec T en secondes.")]),
        calcul(s, [ligne(`\\omega=\\dfrac{2\\pi}{${TsL(e)}}=${omegaL(e)}\\ \\text{rad/s}`, [t("car "), f(`\\dfrac{2}{${TsL(e)}}=${nombreL(omegaSurPi(e))}`)])]),
        resultat(s, reponse(e, phase)),
        piege(s, [t("Oublier le facteur 2, ou utiliser la période en millisecondes.")]),
      ];
    case "phase": {
      const brut = e.phiBrut;
      const lignes: LigneCalcul[] = [
        ligne(`t_M=${tension ? `${e.j}\\times ${nombreL(e.pasT)}\\ \\text{ms}=` : `${e.j}\\times ${nombreL(e.pasT)}=`}${tMsL(e)}\\ \\text{s}`, "abscisse du maximum M"),
        ligne(`${omegaL(e)}\\cdot ${tMsL(e)}+\\varphi=\\dfrac{\\pi}{2}`, "au maximum, le sinus vaut 1"),
        ligne(`\\varphi=\\dfrac{\\pi}{2}-${piL(omegaTM(e))}=${piL(brut)}`, "on isole φ"),
      ];
      if (brut.n * e.phi.d !== e.phi.n * brut.d) lignes.push(ligne(`\\varphi=${piL(brut)}+2\\pi=${piL(e.phi)}`, "on ramène dans ]−π ; π]"));
      return [
        utilise(s, [t("Au maximum M, "), f("\\sin(\\omega t_M+\\varphi)=1"), t(", donc "), f("\\omega t_M+\\varphi=\\dfrac{\\pi}{2}"), t(" (à un tour près).")]),
        calcul(s, lignes),
        { ...resultat(s, reponse(e, phase)), ...(dernier ? { figureHtml: figureOscillo(e) } : {}) },
        piege(s, [t("Écrire "), f("\\varphi=\\omega t_M-\\dfrac{\\pi}{2}"), t(" (signe inversé), ou prendre "), f("t_M"), t(" en millisecondes.")]),
      ];
    }
    case "valeur0": {
      const sx = sinExact(e.phi);
      return [
        utilise(s, [t("On remplace t par 0 : "), f("i(0)=I_{\\max}\\sin\\varphi"), t(".")]),
        calcul(s, [ligne(`i(0)=${nombreL(e.a)}\\sin\\left(${piL(e.phi)}\\right)=${nombreL(e.a)}\\cdot\\left(${sinExactL(sx)}\\right)=${i0L(e)}`, "valeur remarquable")]),
        { ...resultat(s, reponse(e, phase)), ...(dernier ? { figureHtml: figureOscillo(e) } : {}) },
        verification(s, [t("Sur le graphique, la courbe coupe l'axe vertical à cette hauteur.")]),
        piege(s, [t("Calculer un cosinus au lieu d'un sinus.")]),
      ];
    }
  }
}

export function correctionDetailleeOscillo(e: E): EtapeCorrection[] {
  const ph = phasesOscillo(e);
  return ph.flatMap((p, i) => etape(e, p, LETTRES[i], i === ph.length - 1));
}
