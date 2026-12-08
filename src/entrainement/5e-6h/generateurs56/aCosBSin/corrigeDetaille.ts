import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { radL } from "../communEquationsTrigo";
import { serieL } from "../communEquationsTrigo/series";
import type { ExerciceACB } from "./index";
import type { PhaseACB } from "./format";
import { COURS_6, aL, bL, phasesACB, reponse, solutionsL } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen124`, une lettre par écran : r, θ (signes de sin θ et cos θ),
 * l'équation r sin(x + θ) = c, les solutions (ou « aucune » si c² > a² + b²).
 */

const t = texte;
type E = ExerciceACB;
const car = (l: string) => (l.includes("\\sqrt") || l.startsWith("-") ? `\\left(${l}\\right)^{2}` : `${l}^{2}`);
/** « x+\dfrac{\pi}{6} », « x-1{,}19 », « x » : l'argument x + θ. */
const xThetaL = (thetaL: string) => (thetaL === "0" ? "x" : thetaL.startsWith("-") ? `x${thetaL}` : `x+${thetaL}`);
const moinsL = (l: string) => (l.startsWith("-") ? `\\left(${l}\\right)` : l);

function etape(e: E, p: PhaseACB, l: string): EtapeCorrection[] {
  const egal = e.exact ? "=" : "\\approx";
  switch (p) {
    case "r":
      return [
        utilise(l, [t(`On écrit a cos x + b sin x = r sin(x + θ) ${COURS_6}, avec r l'hypoténuse du triangle de côtés a et b.`)]),
        calcul(l, [
          ligne(`r=\\sqrt{${car(aL(e))}+${car(bL(e))}}`, "a et b : coefficients de cos x et de sin x"),
          ligne(`=\\sqrt{${e.r2}}`),
          ...(e.rL !== `\\sqrt{${e.r2}}` ? [ligne(`=${e.rL}`, "on simplifie la racine")] : []),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Oublier la racine carrée, ou additionner les coefficients sans les élever au carré.")]),
      ];
    case "theta":
      return [
        utilise(l, [t("r sin(x + θ) = r sin x cos θ + r cos x sin θ : on identifie avec a cos x + b sin x.")]),
        calcul(l, [
          ligne(`\\sin\\theta=\\dfrac{a}{r}=\\dfrac{${aL(e)}}{${e.rL}}`, e.aV > 0 ? "positif" : "négatif"),
          ligne(`\\cos\\theta=\\dfrac{b}{r}=\\dfrac{${bL(e)}}{${e.rL}}`, e.bV > 0 ? "positif" : "négatif"),
          ligne(`\\tan\\theta=\\dfrac{a}{b}=\\dfrac{${aL(e)}}{${bL(e)}}`, "le quadrant est donné par les deux signes"),
          ligne(`\\theta${egal}${e.thetaL}`, e.exact ? "angle remarquable" : "calculatrice (mode Radian), au centième"),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Prendre l'angle donné par tan θ = a ⁄ b sans regarder le signe de cos θ : on peut se tromper de π.")]),
      ];
    case "equation":
      return [
        utilise(l, [t("Le premier membre vaut r sin(x + θ) ; le second membre ne change pas.")]),
        calcul(l, [ligne(e.equationL, "équation de départ"), ligne(e.equationRL, "on remplace r et θ par leurs valeurs")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Écrire r² devant le sinus, ou x − θ au lieu de x + θ.")]),
      ];
    case "solutions": {
      const sL = `\\sin\\left(${xThetaL(e.thetaL)}\\right)=\\dfrac{${radL(e.c)}}{${e.rL}}`;
      if (e.aucune)
        return [
          utilise(l, [t("Un sinus est toujours compris entre −1 et 1 : il faut c² ⩽ a² + b².")]),
          calcul(l, [ligne(sL, "on divise par r"), ligne(`c^{2}=${car(radL(e.c))}=${Math.round(e.cV * e.cV)}>${e.r2}=a^{2}+b^{2}`, "donc c ⁄ r n'est pas entre −1 et 1")]),
          resultat(l, reponse(e, p)),
          piege(l, [t("Chercher des solutions sans comparer c² et a² + b².")]),
        ];
      const X = xThetaL(e.thetaL);
      const lignesSeries =
        e.series.length === 1
          ? [ligne(`${X}${egal}${e.alphaL}+2k\\pi`, "une seule série car sin X = ±1")]
          : [ligne(`${X}${egal}${e.alphaL}+2k\\pi\\quad\\text{ou}\\quad ${X}${egal}\\pi-${moinsL(e.alphaL)}+2k\\pi`, "solutions de sin X = s")];
      return [
        utilise(l, [t("On divise par r, puis on résout sin X = s : X = α + 2kπ ou X = π − α + 2kπ (une seule série si s = ±1).")]),
        calcul(l, [
          ligne(sL, "on divise par r"),
          ligne(`\\alpha${egal}${e.alphaL}`, e.exact ? "angle remarquable" : "arcsin, au centième"),
          ...lignesSeries,
          ligne(`x${egal}${e.series.map((s) => serieL(s.cL, "2\\pi")).join(`\\quad\\text{ou}\\quad x${egal}`)}`, "on retranche θ"),
        ]),
        resultat(l, [latex(e.exact ? solutionsL(e) : solutionsL(e).replace("S=", "S\\approx"))]),
        piege(l, [t("Oublier la deuxième série, ou donner les valeurs de x + θ au lieu de celles de x.")]),
      ];
    }
  }
}

export function correctionDetailleeACB(e: E): EtapeCorrection[] {
  return phasesACB(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
