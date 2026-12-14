import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { flecheL, nbL } from "../communProduitScalaire";
import type { ExercicePP } from "./index";
import { figureCorrige, noms } from "./index";
import type { PhasePP } from "./format";
import { phasesPP, projL, psL, reponse } from "./format";

/** Corrigé « comme au tableau » de `56gen144` : projection lue sur le quadrillage (figure annotée), sens, produit. */

const t = texte;
type E = ExercicePP;

function etape(e: E, p: PhasePP, l: string): EtapeCorrection[] {
  const { ref, obl, p1, p2 } = noms(e);
  if (p === "projection") {
    const c = calcul(l, [ligne(`|${projL(e)}|=${e.lProj}`, `${e.lProj} carreau${e.lProj > 1 ? "x" : ""} ${e.famille === "horizontal" ? "horizontaux" : "verticaux"} entre ${obl[0]} et ${obl[1]}`)], [t(`Les perpendiculaires à la droite ${ref} passant par ${obl[0]} et ${obl[1]} suivent le quadrillage ; elles coupent la droite ${ref} en ${p1} et ${p2}.`)]);
    return [utilise(l, [t("Projeté orthogonal d'un point sur une droite : le pied de la perpendiculaire à la droite menée par ce point.")]), { ...c, figureHtml: figureCorrige(e) }, resultat(l, reponse(e, p))];
  }
  if (p === "sens")
    return [
      utilise(l, [t("Deux vecteurs de même direction sont de même sens si leurs flèches vont du même côté.")]),
      resultat(l, reponse(e, p)),
    ];
  const signe = e.memeSens ? "" : "-";
  const egal = ref === "AB" ? `${psL()}=${flecheL("AB")}\\bullet\\overrightarrow{${projL(e)}}` : `${psL()}=\\overrightarrow{${projL(e)}}\\bullet ${flecheL("CD")}`;
  return [
    utilise(l, [t("Produit scalaire et projection orthogonale : on remplace le vecteur oblique par sa projection sur la droite de l'autre ; le produit vaut alors le produit des longueurs, précédé de « − » si les sens sont contraires.")]),
    calcul(l, [
      ligne(egal, "projection orthogonale"),
      ligne(`=${signe}|${ref}|\\cdot|${projL(e)}|`, e.memeSens ? "même sens" : "sens contraires"),
      ligne(`=${signe}${e.lRef}\\cdot ${e.lProj}`),
      ligne(`=${nbL(e.produit)}`),
    ]),
    resultat(l, reponse(e, p)),
    piege(l, [t("On projette le vecteur oblique, jamais celui qui suit le quadrillage ; et le signe « − » quand les sens sont contraires.")]),
  ];
}

export function correctionDetailleePP(e: E): EtapeCorrection[] {
  return phasesPP(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
