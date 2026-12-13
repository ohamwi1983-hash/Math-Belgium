import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { arrL, cosDeg, moins, nbL, norme2, parN, racine, radL } from "../communProduitScalaire";
import type { ExerciceAK } from "./index";
import { segmentDe } from "./index";
import type { PhaseAK } from "./format";
import { F1, F2, adj, angleL, carreExact, carreVrai, cosExactL, coteExactL, formuleL, phasesAK, produitForces, reponse, resultante, resultanteL, segL } from "./format";

/** Corrigé « comme au tableau » de `56gen149` : théorème d'Al Kashi (et sa démonstration par le carré scalaire, en
 * rappel), longueurs par les normes, résultante par le carré scalaire d'une somme. */

const t = texte;
type E = ExerciceAK;
const AL_KASHI = "Théorème d'Al Kashi (carré scalaire de BC⃗ = BA⃗ + AC⃗) : le carré d'un côté vaut la somme des carrés des deux autres, moins deux fois leur produit par le cosinus de l'angle qu'ils forment.";

function etape(e: E, p: PhaseAK, l: string): EtapeCorrection[] {
  const { k1, k2, k3, x, y, z } = adj(e);
  switch (p) {
    case "carre": {
      const lignes = [ligne(formuleL(e)), ligne(`=${nbL(x)}^{2}+${nbL(y)}^{2}-2\\cdot ${nbL(x)}\\cdot ${nbL(y)}\\cdot\\cos ${e.angle}^\\circ`)];
      if (e.exact) lignes.push(ligne(`=${x * x + y * y}${e.angle === 60 ? "-" : "+"}${x * y}`, `cos ${e.angle}° = ${e.angle === 60 ? "1/2" : "−1/2"}`), ligne(`=${carreExact(e)}`));
      else lignes.push(ligne(`\\approx ${arrL(carreVrai(e), 2)}`, "calculatrice en degrés"));
      return [utilise(l, [t(AL_KASHI)]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t("Le signe « − » devant 2bc·cos ; un cosinus négatif (angle obtus) rend le carré plus grand.")])];
    }
    case "cote":
      return [
        utilise(l, [t("Une longueur est positive : c'est la racine carrée de son carré.")]),
        calcul(l, [e.exact ? ligne(`${segL(k3)}=\\sqrt{${carreExact(e)}}=${coteExactL(e)}`) : ligne(`${segL(k3)}=\\sqrt{${arrL(z * z, 4)}}\\approx ${arrL(z, 2)}`, "sans arrondir le carré avant")]),
        resultat(l, reponse(e, p)),
      ];
    case "cos":
      return [
        utilise(l, [t(AL_KASHI + " On isole le cosinus.")]),
        calcul(l, [
          ligne(`\\cos ${angleL(e)}=\\dfrac{${segL(k1)}^{2}+${segL(k2)}^{2}-${segL(k3)}^{2}}{2\\cdot${segL(k1)}\\cdot${segL(k2)}}`, `[${segmentDe(k3)}] est le côté opposé à l'angle`),
          ligne(`=\\dfrac{${x * x}+${y * y}-${Math.round(z * z)}}{2\\cdot ${x}\\cdot ${y}}`),
          ligne(`=${cosExactL(e)}`),
        ]),
        resultat(l, reponse(e, p)),
      ];
    case "angle": {
      if (e.famille === "angle")
        return [utilise(l, [t("cos⁻¹ (calculatrice en degrés) donne l'angle entre 0° et 180°.")]), calcul(l, [ligne(`${angleL(e)}=\\cos^{-1}\\left(${cosExactL(e)}\\right)\\approx ${arrL(e.angle, 1)}^\\circ`)]), resultat(l, reponse(e, p))];
      const X2 = Math.round(x * x);
      const Y2 = Math.round(y * y);
      const Z2 = Math.round(z * z);
      return [
        utilise(l, [t(AL_KASHI + " On isole le cosinus, puis cos⁻¹.")]),
        calcul(l, [
          ligne(`\\cos ${angleL(e)}=\\dfrac{${segL(k1)}^{2}+${segL(k2)}^{2}-${segL(k3)}^{2}}{2\\cdot${segL(k1)}\\cdot${segL(k2)}}`, `[${segmentDe(k3)}] est le côté opposé à l'angle`),
          ligne(`=\\dfrac{${X2}+${Y2}-${Z2}}{2\\cdot${radL(racine(X2))}\\cdot${radL(racine(Y2))}}`),
          ligne(`\\approx ${nbL((X2 + Y2 - Z2) / (2 * x * y), 4)}`),
          ligne(`${angleL(e)}\\approx ${arrL(e.angle, 1)}^\\circ`, "cos⁻¹, en degrés"),
        ]),
        resultat(l, reponse(e, p)),
      ];
    }
    case "longueurs": {
      const P = e.points!;
      const L = (n1: "A" | "B" | "C", n2: "A" | "B" | "C") => {
        const w = moins(P[n2], P[n1]);
        return ligne(`|${n1}${n2}|=\\sqrt{${parN(w.x)}^{2}+${parN(w.y)}^{2}+${parN(w.z)}^{2}}=\\sqrt{${norme2(w)}}=${radL(racine(norme2(w)))}`);
      };
      return [utilise(l, [t("Longueur d'un segment : norme du vecteur, racine de la somme des carrés des composantes (repère orthonormé).")]), calcul(l, [L("A", "B"), L("A", "C"), L("B", "C")]), resultat(l, reponse(e, p))];
    }
    case "produit":
      return [
        utilise(l, [t("Définition du produit scalaire : produit des normes par le cosinus de l'angle entre les deux vecteurs.")]),
        calcul(l, [ligne(`${F1}\\bullet ${F2}=${e.f1}\\cdot ${e.f2}\\cdot\\cos ${e.angle}^\\circ`), ligne(`\\approx ${arrL(produitForces(e), 2)}`)]),
        resultat(l, reponse(e, p)),
      ];
    case "resultante":
      return [
        utilise(l, [t("Carré scalaire d'une somme (c'est le calcul de la démonstration d'Al Kashi) : ‖F⃗₁ + F⃗₂‖² = F₁² + F₂² + 2·F⃗₁ • F⃗₂.")]),
        calcul(l, [
          ligne(`${resultanteL}^{2}=${e.f1}^{2}+${e.f2}^{2}+2\\cdot ${e.f1}\\cdot ${e.f2}\\cdot\\cos ${e.angle}^\\circ`),
          ligne(`\\approx ${arrL(e.f1 ** 2 + e.f2 ** 2 + 2 * e.f1 * e.f2 * cosDeg(e.angle), 2)}`),
          ligne(`${resultanteL}\\approx ${arrL(resultante(e), 1)}\\text{ N}`, "racine carrée"),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Ici, le signe est « + » : l'angle donné est celui ENTRE les deux forces, pas l'angle du triangle des forces.")]),
      ];
  }
}

export function correctionDetailleeAK(e: E): EtapeCorrection[] {
  return phasesAK(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
