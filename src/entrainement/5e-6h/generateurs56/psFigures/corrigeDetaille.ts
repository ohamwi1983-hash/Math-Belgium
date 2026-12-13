import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { flecheL, radL } from "../communProduitScalaire";
import type { ExercicePF } from "./index";
import { coefficient, vecteur, ps3 } from "./index";
import type { PhasePF } from "./format";
import { cosGabarit, longueurRad, ordre, phasesPF, psL, reponse, valeurL } from "./format";

/** Corrigé « comme au tableau » de `56gen145` : angle (vecteurs ramenés à une même origine) ou projeté (justifié),
 * puis le calcul avec les longueurs exactes. */

const t = texte;
type E = ExercicePF;

function etape(e: E, p: PhasePF, l: string): EtapeCorrection[] {
  const G = e.gabarit;
  if (p === "angle") {
    const lignes = G.egal ? [ligne(`${flecheL(G.egal[0])}=${flecheL(G.egal[1])}`, "vecteurs égaux de la figure")] : [];
    lignes.push(ligne(`\\theta=${G.angle}^\\circ`, G.indice ?? "lu sur la figure"));
    return [utilise(l, [t("L'angle entre deux vecteurs se lit quand ils partent du même point ; on remplace au besoin un vecteur par un vecteur égal.")]), calcul(l, lignes), resultat(l, reponse(e, p)), piege(l, [t("Regarder le SENS des flèches : les vecteurs AB et BC ne font pas le même angle que les vecteurs BA et BC.")])];
  }
  if (p === "pied") {
    const z = G.v[1];
    return [
      utilise(l, [t("Le projeté orthogonal d'un point sur une droite est le pied de la perpendiculaire à la droite menée par ce point.")]),
      calcul(l, [ligne(`${z}${G.pied}\\perp ${G.u}`, G.raison ?? "")]),
      resultat(l, reponse(e, p)),
    ];
  }
  if (G.pied) {
    const h = G.u[0] + G.pied;
    const meme = ps3(vecteur(e.famille, G.u), vecteur(e.famille, h)) > 0;
    const [x, y] = ordre(e);
    void x;
    void y;
    return [
      utilise(l, [t("Produit scalaire et projection orthogonale : on remplace le second vecteur par sa projection sur la droite du premier ; puis produit des longueurs, avec « − » si les sens sont contraires.")]),
      calcul(l, [
        ligne(`${psL(e)}=${flecheL(G.u)}\\bullet ${flecheL(h)}`, `${G.pied} est le projeté de ${G.v[1]} sur la droite ${G.u}`),
        ligne(`=${meme ? "" : "-"}|${G.u}|\\cdot|${h}|`, meme ? "même sens" : "sens contraires"),
        ligne(`=${meme ? "" : "-"}${radL(longueurRad(e, G.u))}\\cdot ${radL(longueurRad(e, h))}`),
        ligne(`=${valeurL(e)}`),
      ]),
      resultat(l, reponse(e, p)),
    ];
  }
  const [x, y] = ordre(e);
  const [pp] = coefficient(e.famille, G);
  return [
    utilise(l, [t("Définition du produit scalaire : produit des normes par le cosinus de l'angle.")]),
    calcul(l, [
      ligne(`${psL(e)}=\\|${flecheL(x)}\\|\\cdot\\|${flecheL(y)}\\|\\cdot\\cos ${G.angle}^\\circ`),
      ligne(`=${radL(longueurRad(e, x))}\\cdot ${radL(longueurRad(e, y))}\\cdot\\left(${radL(cosGabarit(e))}\\right)`, "longueurs dans la figure, cosinus exact"),
      ligne(`=${valeurL(e)}`),
    ]),
    resultat(l, reponse(e, p)),
    piege(l, [t(pp === 0 ? "Deux vecteurs orthogonaux ont un produit scalaire nul : pas besoin des longueurs." : "Garder les valeurs exactes : a√2, a√3 ⁄ 2, cos 45° = √2 ⁄ 2…")]),
  ];
}

export function correctionDetailleePF(e: E): EtapeCorrection[] {
  return phasesPF(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
