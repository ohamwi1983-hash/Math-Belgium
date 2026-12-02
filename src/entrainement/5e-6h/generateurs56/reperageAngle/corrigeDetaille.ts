import type { EtapeCorrection, LigneCalcul } from "../../../export/genererFeuilleExercices";
import { calcul, latex, ligne, piege, resultat, texte, utilise, verification } from "../../../export/corrigeTableau";
import { nbL } from "../communTrigo56/outilsTrigo56";
import type { ExerciceRA } from "./index";
import { alphaL, cL, cT, COURS, figureEcran, fnL, invL, m1L, m2L, reponse } from "./ui/format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen44` (cours, point 5), une lettre par écran :
 * a) droite à tracer ; b) quadrants (figure : droite et points) ; c) angle de la calculatrice ;
 * d) les deux mesures principales par la symétrie du cours (figure finale).
 */

const t = texte;
const f = latex;

export function correctionDetailleeRA(e: ExerciceRA): EtapeCorrection[] {
  const c = cL(e);
  const coord = e.variante === "sinus" ? "ordonnée" : e.variante === "cosinus" ? "abscisse" : "tangente";
  const etapeA: EtapeCorrection[] = [
    utilise("a", [t(`Le point image de θ sur le cercle trigonométrique a pour coordonnées (cos θ ; sin θ) ; tan θ est l'ordonnée du point T où la droite (OM) coupe la tangente en A ${COURS}.`)]),
    calcul("a", [
      e.variante === "tangente" ? ligne(`\\tan\\theta=${c}`, `on place T(1 ; ${cT(e)}) sur la tangente en A`) : ligne(`${fnL(e)}\\theta=${c}`, `${coord} du point image`),
      e.variante === "sinus" ? ligne(`y=${c}`, "droite horizontale") : e.variante === "cosinus" ? ligne(`x=${c}`, "droite verticale") : ligne(`y=${c}\\,x`, `droite (OT), de pente ${cT(e)}`),
    ]),
    resultat("a", reponse(e, "droite")),
    piege("a", [t("Confondre sinus (ordonnée, droite horizontale) et cosinus (abscisse, droite verticale).")]),
  ];
  const signe = e.c > 0 ? ">" : "<";
  const lignesB: LigneCalcul[] =
    e.variante === "sinus"
      ? [ligne(`\\sin\\theta=${c}${signe}0`, e.c > 0 ? "les deux points sont en haut" : "les deux points sont en bas")]
      : e.variante === "cosinus"
        ? [ligne(`\\cos\\theta=${c}${signe}0`, e.c > 0 ? "les deux points sont à droite" : "les deux points sont à gauche")]
        : [ligne(`\\tan\\theta=${c}${signe}0`, e.c > 0 ? "sinus et cosinus de même signe" : "sinus et cosinus de signes contraires")];
  const etapeB: EtapeCorrection[] = [
    utilise("b", [t("Le signe de sin θ se lit en haut ou en bas, celui de cos θ à droite ou à gauche ; tan θ est positive quand ils ont le même signe.")]),
    calcul("b", lignesB),
    resultat("b", reponse(e, "quadrants")),
    piege("b", [t(e.variante === "tangente" ? "Chercher deux points du même côté d'un axe : (OT) passe par O, ses deux points sont opposés." : "Oublier le second point : la droite coupe le cercle deux fois.")]),
  ];
  const borne = e.variante === "cosinus" ? "0\\leq\\alpha\\leq\\pi" : "-\\dfrac{\\pi}{2}\\leq\\alpha\\leq\\dfrac{\\pi}{2}";
  const etapeC: EtapeCorrection[] = [
    utilise("c", [t("La calculatrice, en mode radian, donne un angle dont "), f(`${fnL(e)}`), t(e.variante === "cosinus" ? ` vaut ${cT(e)}, entre 0 et π.` : ` vaut ${cT(e)}, entre −π/2 et π/2.`)]),
    calcul("c", [ligne(`\\alpha=${invL(e)}(${c})\\approx ${alphaL(e)}`, "mode radian, au centième")]),
    resultat("c", reponse(e, "reference")),
    verification("c", [f(borne), t(" et "), f(`${fnL(e)}(${alphaL(e)})\\approx ${nbL(e.variante === "sinus" ? Math.sin(Number(e.alpha.toFixed(2))) : e.variante === "cosinus" ? Math.cos(Number(e.alpha.toFixed(2))) : Math.tan(Number(e.alpha.toFixed(2))), 2)}`), t(".")]),
    piege("c", [t("Laisser la calculatrice en degrés : on obtiendrait "), f(`${nbL((e.alpha * 180) / Math.PI, 2)}`), t(", qui n'est pas une mesure en radians.")]),
  ];
  const lignesD: LigneCalcul[] = [ligne(`\\theta_1=\\alpha\\approx ${m1L(e)}`, "le point M")];
  if (e.variante === "sinus") {
    if (e.c > 0) lignesD.push(ligne(`\\theta_2=\\pi-\\alpha\\approx ${m2L(e)}`, "symétrique par rapport à l'axe vertical"));
    else lignesD.push(ligne(`\\pi-\\alpha\\approx ${nbL(Math.PI - e.alpha, 2, true)}`, "symétrique par rapport à l'axe vertical"), ligne(`\\theta_2=\\pi-\\alpha-2\\pi=-\\pi-\\alpha\\approx ${m2L(e)}`, "ramené dans ]−π ; π]"));
  } else if (e.variante === "cosinus") lignesD.push(ligne(`\\theta_2=-\\alpha\\approx ${m2L(e)}`, "symétrique par rapport à l'axe horizontal"));
  else lignesD.push(ligne(`\\theta_2=\\alpha${e.c > 0 ? "-" : "+"}\\pi\\approx ${m2L(e)}`, "point diamétralement opposé, dans ]−π ; π]"));
  const etapeD: EtapeCorrection[] = [
    utilise("d", [t(e.variante === "sinus" ? "sin(π − α) = sin α" : e.variante === "cosinus" ? "cos(−α) = cos α" : "tan(α + π) = tan α"), t(` ${COURS} ; on garde les mesures de ]−π ; π].`)]),
    calcul("d", lignesD),
    { ...resultat("d", reponse(e, "mesures")), figureHtml: figureEcran(e, "fin") },
    verification("d", [f(`${fnL(e)}(${m2L(e)})\\approx ${nbL(e.variante === "sinus" ? Math.sin(e.m2) : e.variante === "cosinus" ? Math.cos(e.m2) : Math.tan(e.m2), 2)}`), t(` : on retrouve ${cT(e)}.`)]),
    piege("d", [t(e.variante === "sinus" ? "Prendre −α : il a le même cosinus que α, pas le même sinus." : e.variante === "cosinus" ? "Prendre π − α : il a le même sinus que α, pas le même cosinus." : "Prendre −α ou π − α : seul le point opposé par le centre a la même tangente.")]),
  ];
  return [...etapeA, ...etapeB, ...etapeC, ...etapeD];
}
