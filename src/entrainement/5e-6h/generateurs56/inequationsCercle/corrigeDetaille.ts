import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { serieL } from "../communEquationsTrigo/series";
import type { ExerciceIC } from "./index";
import { symboleL } from "./index";
import type { PhaseIC } from "./format";
import { COURS_7, phasesIC, reponse, solutionsL } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen125`, une lettre par écran (méthode du cercle du cours, six étapes) :
 * nature, arc u₁ < u₂, encadrement de x (on retranche le déphasage, on divise par m — la période aussi), crochets ; ou
 * point u₀ et série ; ou conclusion directe.
 */

const t = texte;
type E = ExerciceIC;

/** « u₁ < u < u₂ » avec les symboles des crochets (large : ⩽). */
const encadreL = (e: E, g: string, milieu: string, d: string) => `${g}${e.gaucheFerme ? "\\leqslant " : "<"}${milieu}${e.droiteFerme ? "\\leqslant " : "<"}${d}`;

function etape(e: E, p: PhaseIC, l: string): EtapeCorrection[] {
  const sym = symboleL(e.symbole);
  const enU = `\\${e.fn} u${sym}${e.aL}`;
  switch (p) {
    case "cas": {
      const lignes =
        e.fn === "tan"
          ? [ligne(`u=${e.argL}`, "on pose"), ligne(`${enU}`, "la tangente prend toutes les valeurs réelles")]
          : [
              ligne(`u=${e.argL}`, "on pose"),
              ligne(`-1\\leqslant \\${e.fn} u\\leqslant 1`, "pour tout réel u"),
              ligne(enU, e.cas === "arc" ? "valeur visée strictement entre −1 et 1" : e.cas === "point" ? "possible seulement si l'égalité a lieu" : e.cas === "tout" ? "toujours vrai" : "jamais vrai"),
            ];
      return [
        utilise(l, [t(`Méthode du cercle ${COURS_7} : on place la graduation de la valeur visée sur l'axe ; un sinus et un cosinus restent entre −1 et 1.`)]),
        calcul(l, lignes),
        resultat(l, e.cas === "tout" || e.cas === "aucun" ? [...reponse(e, p), t(" Donc "), latex(solutionsL(e)), t(".")] : reponse(e, p)),
        piege(l, [t(e.cas === "tout" || e.cas === "aucun" ? "Chercher un arc alors que la valeur visée n'est pas entre −1 et 1." : "Oublier de comparer la valeur visée à −1 et à 1.")]),
      ];
    }
    case "arc": {
      const egal1 = e.u1.l.includes("{,}") ? "\\approx" : "=";
      const egal2 = e.u2.l.includes("{,}") ? "\\approx" : "=";
      return [
        utilise(l, [t("On repère les points du cercle qui conviennent ; l'arc est parcouru dans le sens trigonométrique, de u₁ à u₂ (u₁ < u₂).")]),
        calcul(l, [ligne(e.refL, "angle de référence"), ligne(`u_1${egal1}${e.u1.l}\\quad\\text{et}\\quad u_2${egal2}${e.u2.l}`, "extrémités de l'arc"), ligne(encadreL(e, `${e.u1.l}+k\\cdot ${e.periodeUL}`, "u", `${e.u2.l}+k\\cdot ${e.periodeUL}`), "à une période près, k entier")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Donner l'arc des points qui ne conviennent pas, ou des extrémités dans le mauvais ordre.")]),
      ];
    }
    case "retour": {
      const eg = e.exact ? "=" : "\\approx";
      return [
        utilise(l, [t("On isole x dans l'encadrement : on retranche le déphasage, puis on divise par le coefficient de x (la période aussi).")]),
        calcul(l, [
          ligne(encadreL(e, `${e.u1.l}+k\\cdot ${e.periodeUL}`, e.argL, `${e.u2.l}+k\\cdot ${e.periodeUL}`), "encadrement de u"),
          ligne(`x_1${eg}${e.x1.l}\\quad\\text{et}\\quad x_2${eg}${e.x2.l}`, e.m === 1 ? "on retranche le déphasage" : `on retranche le déphasage, puis on divise par ${e.m}`),
          ligne(`T=\\dfrac{${e.periodeUL}}{${e.m}}=${e.TL}`, "la période est divisée aussi"),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Oublier de diviser la période par le coefficient de x.")]),
      ];
    }
    case "crochets":
      return [
        utilise(l, [t(e.fn === "tan" ? "Inégalité large : crochet fermé ; mais la tangente n'existe pas en π ⁄ 2 + kπ, ce côté reste ouvert." : "Inégalité stricte : crochets ouverts ; inégalité large : crochets fermés.")]),
        calcul(l, [ligne(`${e.inequationL}`, e.symbole === "<" || e.symbole === ">" ? "inégalité stricte" : "inégalité large")]),
        resultat(l, [latex(solutionsL(e))]),
        piege(l, [t("Fermer un crochet en un point où la tangente n'existe pas, ou se tromper de crochet pour une inégalité stricte.")]),
      ];
    case "point":
      return [
        utilise(l, [t("Un sinus ou un cosinus ne dépasse pas 1 en valeur absolue : l'inéquation se réduit à l'égalité.")]),
        calcul(l, [ligne(`\\${e.fn} u=${e.aL}`, "seule possibilité"), ligne(`u_0=${e.u0.l}`, e.fn === "sin" ? (e.aV > 0 ? "haut du cercle" : "bas du cercle") : e.aV > 0 ? "droite du cercle" : "gauche du cercle")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Chercher un arc alors qu'un seul point du cercle convient.")]),
      ];
    case "solutions":
      return [
        utilise(l, [t("On écrit la série de u, puis on isole x : on divise aussi la période.")]),
        calcul(l, [ligne(`${e.argL}=${e.u0.l}+2k\\pi`, "série de u"), ligne(`x=${serieL(e.serieX.cL, e.serieX.pL)}`, e.m === 1 ? "on retranche le déphasage" : `on retranche le déphasage, puis on divise par ${e.m}`)]),
        resultat(l, [latex(solutionsL(e))]),
        piege(l, [t("Oublier de diviser 2kπ par le coefficient de x.")]),
      ];
  }
}

export function correctionDetailleeIC(e: E): EtapeCorrection[] {
  return phasesIC(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
