import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { arrL, colL, nbL, norme2, scal, sommeCarresL, sommeProduitsL } from "../communProduitScalaire";
import type { ExerciceAV } from "./index";
import type { PhaseAV } from "./format";
import { angleL, normeL, phasesAV, psL, reponse, uL, vL } from "./format";

/** Corrigé « comme au tableau » de `56gen147` : produit, normes, cosinus puis arccos. */

const t = texte;
type E = ExerciceAV;

function etape(e: E, p: PhaseAV, l: string): EtapeCorrection[] {
  if (p === "produit") {
    const lignes = e.famille === "triangle" ? [ligne(`${uL(e)}=${colL(e.u, 3)},\\quad ${vL(e)}=${colL(e.v, 3)}`, "arrivée moins départ")] : [];
    lignes.push(ligne(`${psL(e)}=${sommeProduitsL(e.u, e.v, e.dim)}`), ligne(`=${scal(e.u, e.v)}`));
    return [utilise(l, [t(e.famille === "triangle" ? `L'angle au sommet ${e.sommet} est l'angle entre les deux vecteurs qui partent de ${e.sommet}. Produit scalaire dans un repère orthonormé : somme des produits des composantes.` : "Produit scalaire dans un repère orthonormé : somme des produits des composantes.")]), calcul(l, lignes), resultat(l, reponse(e, p))];
  }
  if (p === "normes")
    return [
      utilise(l, [t("Norme dans un repère orthonormé : racine carrée de la somme des carrés des composantes.")]),
      calcul(l, [ligne(`\\|${uL(e)}\\|=\\sqrt{${sommeCarresL(e.u, e.dim)}}=\\sqrt{${norme2(e.u)}}=${normeL(e.u)}`), ligne(`\\|${vL(e)}\\|=\\sqrt{${sommeCarresL(e.v, e.dim)}}=\\sqrt{${norme2(e.v)}}=${normeL(e.v)}`)]),
      resultat(l, reponse(e, p)),
    ];
  const c = scal(e.u, e.v) / Math.sqrt(norme2(e.u) * norme2(e.v));
  return [
    utilise(l, [t("Cosinus de l'angle entre deux vecteurs non nuls : produit scalaire divisé par le produit des normes ; puis cos⁻¹ (calculatrice en degrés).")]),
    calcul(l, [
      ligne(`\\cos ${angleL(e)}=\\dfrac{${psL(e)}}{\\|${uL(e)}\\|\\cdot\\|${vL(e)}\\|}=\\dfrac{${scal(e.u, e.v)}}{${normeL(e.u)}\\cdot ${normeL(e.v)}}`),
      ligne(`\\approx ${nbL(c, 4)}`),
      ligne(`${angleL(e)}\\approx ${arrL(e.theta, 1)}^\\circ`, "cos⁻¹, arrondi au dixième"),
    ]),
    resultat(l, reponse(e, p)),
    piege(l, [t(scal(e.u, e.v) < 0 ? "Produit scalaire négatif : l'angle est obtus (plus de 90°)." : "Calculatrice en degrés ; arrondir seulement à la fin.")]),
  ];
}

export function correctionDetailleeAV(e: E): EtapeCorrection[] {
  return phasesAV(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
