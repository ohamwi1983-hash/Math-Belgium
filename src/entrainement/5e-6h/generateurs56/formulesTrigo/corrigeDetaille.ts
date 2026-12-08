import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, latex, lettreEtape, ligne, piege, resultat, texte, utilise } from "../../../export/corrigeTableau";
import { radL } from "../communEquationsTrigo";
import type { ExerciceFT } from "./index";
import type { PhaseFT } from "./format";
import { COURS_1, COURS_2, COURS_3, phasesFT, reponse } from "./format";

/**
 * Corrigé détaillé « comme au tableau » de `56gen122`, une lettre par écran : décomposition, formule, valeur exacte ; ou
 * l'autre nombre de a (et de b) avec son signe, puis la formule ; ou la formule de Simpson et ses angles.
 */

const t = texte;
type E = ExerciceFT;
const car = (l: string) => `\\left(${l}\\right)^{2}`;

function autre(x: ExerciceFT["autreA"], l: string, lettre: "a" | "b"): EtapeCorrection[] {
  const donne = x.donneL.split("=")[1];
  const nomDonne = x.donneL.split("=")[0];
  return [
    utilise(l, [t(`Formule fondamentale sin² ${lettre} + cos² ${lettre} = 1, puis le signe donné par le quadrant.`)]),
    calcul(l, [
      ligne(`${x.nomL.replace(" " + lettre, `^{2}${lettre}`)}=1-${car(donne)}`, `on part de ${nomDonne.includes("sin") ? "sin" : "cos"}² ${lettre}`),
      ligne(`${x.nomL}=${x.signe > 0 ? "" : "-"}\\sqrt{1-${car(donne)}}`, `${x.signe > 0 ? "positif" : "négatif"} : quadrant donné`),
      ligne(`${x.nomL}=${radL(x.valeur)}`, "on calcule"),
    ]),
    resultat(l, [latex(`${x.nomL}=${radL(x.valeur)}`)]),
    piege(l, [t("Oublier le signe : la racine carrée donne la valeur positive, le quadrant décide du signe.")]),
  ];
}

function etape(e: E, p: PhaseFT, l: string): EtapeCorrection[] {
  switch (p) {
    case "decomposition":
      return [
        utilise(l, [t(`On cherche deux angles remarquables (multiples de 30° ou de 45°) ${COURS_1}.`)]),
        calcul(l, [ligne(e.decompositionL, "deux angles remarquables")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Choisir un angle dont on ne connaît pas la valeur exacte.")]),
      ];
    case "formule":
      return [
        utilise(l, [t(`Formules d'addition ${COURS_1}.`)]),
        calcul(l, [ligne(e.formuleL, "formule d'addition")]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.fn === "tan" ? "Écrire tan(a + b) = tan a + tan b, ou se tromper de signe au dénominateur." : "Écrire sin(a + b) = sin a + sin b, ou se tromper de signe dans la formule du cosinus.")]),
      ];
    case "valeur":
      return [
        utilise(l, [t(e.variante === "valeurExacte" ? "On remplace par les valeurs exactes des angles remarquables, puis on réduit." : e.deuxAngles ? `Formule d'addition ${COURS_1} avec les valeurs trouvées.` : `Formule de l'angle double ${COURS_2} avec les valeurs trouvées.`)]),
        calcul(l, e.lignesValeur.map(([a, b]) => ligne(a, b))),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.variante === "valeurExacte" ? "Ne pas simplifier, ou laisser une racine au dénominateur sans la rendre rationnelle." : "Oublier le signe d'un des nombres trigonométriques.")]),
      ];
    case "autreA":
      return autre(e.autreA, l, "a");
    case "autreB":
      return autre(e.autreB, l, "b");
    case "simpson":
      return [
        utilise(l, [t(e.sens === "sommeProduit" ? `Formules de Simpson ${COURS_3}.` : `Formules qui transforment un produit en somme ${COURS_3}.`)]),
        calcul(l, [ligne(e.formuleSimpsonL, "la formule qui convient")]),
        resultat(l, reponse(e, p)),
        piege(l, [t("Confondre les formules : sin + sin et cos + cos ne donnent pas le même produit.")]),
      ];
    case "arguments":
      return [
        utilise(l, [t(e.sens === "sommeProduit" ? "On remplace p et q par les deux angles, puis on calcule la demi-somme et la demi-différence." : "On remplace a et b par les deux angles.")]),
        calcul(l, [
          ligne(`${e.etiquette1}${e.arg1 === 1 ? "x" : e.arg1 === -1 ? "-x" : `${e.arg1}x`}`, e.sens === "sommeProduit" ? "demi-somme" : "différence"),
          ligne(`${e.etiquette2}${e.arg2 === 1 ? "x" : e.arg2 === -1 ? "-x" : `${e.arg2}x`}`, e.sens === "sommeProduit" ? "demi-différence" : "somme"),
          ligne(e.resultatL, "on complète la formule"),
        ]),
        resultat(l, reponse(e, p)),
        piege(l, [t(e.sens === "sommeProduit" ? "Oublier de diviser par 2." : "Oublier le facteur 1 ⁄ 2.")]),
      ];
  }
}

export function correctionDetailleeFT(e: E): EtapeCorrection[] {
  return phasesFT(e).flatMap((p, i) => etape(e, p, lettreEtape(i)));
}
