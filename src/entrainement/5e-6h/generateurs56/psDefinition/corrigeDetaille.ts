import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { fracL } from "../../commun56/lecture56";
import { COS_REMARQUABLE, arrL, nbL, radL } from "../communProduitScalaire";
import type { ExercicePD } from "./index";
import type { PhasePD } from "./format";
import { angleL, nuL, nvL, phasesPD, psL, reponse, signeAttendu } from "./format";

/** Corrigé « comme au tableau » de `56gen143` : règle du signe, définition, cosinus isolé, arccos ou impossibilité. */

const t = texte;
type E = ExercicePD;

function etape(e: E, p: PhasePD, l: string): EtapeCorrection[] {
  const n = `${nbL(e.nu, 1)}\\cdot ${nbL(e.nv, 1)}`;
  switch (p) {
    case "signe": {
      const s = signeAttendu(e);
      return [
        utilise(l, [t("Les normes sont positives : le produit scalaire a le signe de cos θ — positif si l'angle est aigu, nul s'il est droit, négatif s'il est obtus.")]),
        calcul(l, [ligne(`${angleL(e)}=${e.theta}^\\circ`, s === "positif" ? "angle aigu (moins de 90°)" : s === "negatif" ? "angle obtus (plus de 90°)" : "angle droit")]),
        resultat(l, reponse(e, p)),
      ];
    }
    case "produit": {
      const lignes =
        e.famille === "remarquable"
          ? [
              ligne(`${psL(e)}=${nuL(e)}\\cdot ${nvL(e)}\\cdot\\cos ${angleL(e)}`, "définition du produit scalaire"),
              ligne(`=${n}\\cdot\\cos ${e.theta}^\\circ`),
              ligne(`=${nbL(e.nu * e.nv)}\\cdot\\left(${radL(COS_REMARQUABLE[e.theta!])}\\right)`, `valeur exacte de cos ${e.theta}°`),
              ligne(`=${radL(e.produitExact!)}`),
            ]
          : [
              ligne(`${psL(e)}=${nuL(e)}\\cdot ${nvL(e)}\\cdot\\cos ${angleL(e)}`, "définition du produit scalaire"),
              ligne(`=${n}\\cdot\\cos ${e.theta}^\\circ`),
              ligne(`\\approx ${arrL(e.produit, 2)}`, "calculatrice en degrés, arrondi au centième"),
            ];
      return [
        utilise(l, [t("Définition du produit scalaire : produit des normes par le cosinus de l'angle entre les deux vecteurs.")]),
        calcul(l, lignes),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.famille === "remarquable" ? "Garder la valeur exacte du cosinus (pas de valeur approchée) et son signe." : "Calculatrice en degrés ; arrondir seulement à la fin.")]),
      ];
    }
    case "cos":
      return [
        utilise(l, [t("On isole le cosinus dans la définition : cos θ = u⃗ • v⃗ ⁄ (‖u⃗‖ · ‖v⃗‖).")]),
        calcul(l, [ligne(`\\cos ${angleL(e)}=\\dfrac{${psL(e)}}{${nuL(e)}\\cdot ${nvL(e)}}`), ligne(`=\\dfrac{${nbL(e.produit)}}{${n}}`), ligne(`=${fracL(e.produit, e.nu * e.nv)}`)]),
        resultat(l, reponse(e, p)),
      ];
    case "theta":
      if (e.theta === null)
        return [
          utilise(l, [t("Un cosinus est toujours compris entre −1 et 1. C'est l'inégalité de Cauchy-Schwarz : |u⃗ • v⃗| ≤ ‖u⃗‖ · ‖v⃗‖.")]),
          calcul(l, [ligne(`|${psL(e)}|=${nbL(Math.abs(e.produit))}`), ligne(`${nuL(e)}\\cdot ${nvL(e)}=${nbL(e.nu * e.nv)}`, `${nbL(Math.abs(e.produit))} > ${nbL(e.nu * e.nv)}`)]),
          resultat(l, reponse(e, p)),
          piege(l, [t("La calculatrice affiche une erreur : ce n'est pas une faute de frappe, ces données sont impossibles.")]),
        ];
      return [
        utilise(l, [t("Le cosinus est compris entre −1 et 1 : l'angle existe, il est donné par la touche cos⁻¹ (calculatrice en degrés).")]),
        calcul(l, [ligne(`${angleL(e)}=\\arccos\\left(${fracL(e.produit, e.nu * e.nv)}\\right)`), ligne(`\\approx ${arrL(e.theta, 1)}^\\circ`, "arrondi au dixième")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Un cosinus négatif donne un angle obtus ; calculatrice en degrés, pas en radians.")]),
      ];
  }
}

export function correctionDetailleePD(e: E): EtapeCorrection[] {
  return phasesPD(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
