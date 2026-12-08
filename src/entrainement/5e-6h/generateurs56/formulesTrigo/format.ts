import type { AideEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { aideSaisie, lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { FIN, coursPoint, radL } from "../communEquationsTrigo";
import type { ExerciceFT } from "./index";

/**
 * Couche C — textes de `56gen122` « Formules trigonométriques » (cours, points 1 à 3). Source unique de l'écran, des aides,
 * du corrigé et du papier.
 */

type E = ExerciceFT;
export type PhaseFT = "decomposition" | "formule" | "valeur" | "autreA" | "autreB" | "simpson" | "arguments";
export const COURS_1 = coursPoint(1);
export const COURS_2 = coursPoint(2);
export const COURS_3 = coursPoint(3);

export function phasesFT(e: E): PhaseFT[] {
  if (e.variante === "valeurExacte") return ["decomposition", "formule", "valeur"];
  if (e.variante === "quadrants") return e.deuxAngles ? ["autreA", "autreB", "valeur"] : ["autreA", "valeur"];
  return ["simpson", "arguments"];
}

const nomCible = (e: E) => e.cibleL.replace(/=$/, "");
/** Données des quadrants en formules courtes (une formule par donnée : elles se coupent entre deux formules). */
export const donneesFrags = (e: E): Frag[] => [
  lx(e.autreA.donneL),
  tx(", avec "),
  lx(e.autreA.quadrantL),
  ...(e.deuxAngles ? [tx(", et "), lx(e.autreB.donneL), tx(", avec "), lx(e.autreB.quadrantL)] : []),
];

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "valeurExacte") return [tx("On veut la valeur exacte de "), lx(nomCible(e)), tx(" sans calculatrice.")];
  if (e.variante === "quadrants") return [tx("On sait que "), ...donneesFrags(e), tx(". On cherche "), lx(nomCible(e)), tx(".")];
  return e.sens === "sommeProduit"
    ? [tx("On veut écrire "), lx(e.expressionL), tx(" sous la forme d'un produit.")]
    : [tx("On veut écrire "), lx(e.expressionL), tx(" sous la forme d'une somme ou d'une différence.")];
}

export function libelle(_e: E, p: PhaseFT): string {
  return { decomposition: "La décomposition", formule: "La formule", valeur: "La valeur exacte", autreA: "L'autre nombre de a", autreB: "L'autre nombre de b", simpson: "La formule", arguments: "Les angles" }[p];
}

export function consigne(e: E, p: PhaseFT): Frag[] {
  switch (p) {
    case "decomposition":
      return [tx("Écris "), lx(e.angleL), tx(" comme une somme ou une différence de deux angles remarquables. Choisis ta réponse.")];
    case "formule":
      return [tx("Quelle formule utilises-tu ? Choisis ta réponse.")];
    case "valeur":
      return [tx("Calcule "), lx(nomCible(e)), tx(" (valeur exacte, simplifiée).")];
    case "autreA":
      return [tx("Calcule "), lx(e.autreA.nomL), tx(" (valeur exacte) : son signe dépend du quadrant de "), lx("a"), tx(".")];
    case "autreB":
      return [tx("Calcule "), lx(e.autreB.nomL), tx(" (valeur exacte) : son signe dépend du quadrant de "), lx("b"), tx(".")];
    case "simpson":
      return e.sens === "sommeProduit"
        ? [tx("Quelle formule de Simpson transforme "), lx(e.formuleSimpsonL.split("=")[0]), tx(" ? Choisis le second membre.")]
        : [tx("Quelle formule transforme "), lx(e.formuleSimpsonL.split("=")[0]), tx(" ? Choisis le second membre.")];
    case "arguments":
      return e.sens === "sommeProduit"
        ? [tx("Complète la formule : calcule "), lx("\\dfrac{p+q}{2}"), tx(" et "), lx("\\dfrac{p-q}{2}"), tx(" (expressions en "), lx("x"), tx(").")]
        : [tx("Complète la formule : calcule "), lx("a-b"), tx(" et "), lx("a+b"), tx(" (expressions en "), lx("x"), tx(").")];
  }
}

export function mode(e: E, p: PhaseFT): ModeEcran {
  switch (p) {
    case "decomposition":
      return { type: "choix", options: e.optionsDecomposition };
    case "formule":
      return { type: "choix", options: e.optionsFormule };
    case "simpson":
      return { type: "choix", options: e.optionsSimpson };
    case "valeur":
      return { type: "champs", champs: [{ label: "Valeur exacte", labelLatex: e.cibleL, placeholder: "ex : (√7 − 1)/5", aideSaisie: aideSaisie({ racine: true }) }] };
    case "autreA":
      return { type: "champs", champs: [{ label: "Valeur", labelLatex: `${e.autreA.nomL}=`, placeholder: "ex : −√7/4", aideSaisie: aideSaisie({ racine: true }) }] };
    case "autreB":
      return { type: "champs", champs: [{ label: "Valeur", labelLatex: `${e.autreB.nomL}=`, placeholder: "ex : −√7/4", aideSaisie: aideSaisie({ racine: true }) }] };
    case "arguments":
      return {
        type: "champs",
        champs: [
          { label: "Premier angle", labelLatex: e.etiquette1, placeholder: e.sens === "sommeProduit" ? "ex : 9x/4" : "ex : 11x/3", apercu: true },
          { label: "Second angle", labelLatex: e.etiquette2, placeholder: e.sens === "sommeProduit" ? "ex : 5x/4" : "ex : 13x/3", apercu: true },
        ],
      };
  }
}

export const bonneOption = (_e: E, _p: PhaseFT) => "juste";

export function explicationChoix(e: E, p: PhaseFT): string {
  if (p === "decomposition") return "Il faut deux angles dont on connaît le sinus, le cosinus et la tangente (multiples de 30° ou de 45°, de π ⁄ 6 ou de π ⁄ 4).";
  if (p === "formule") return "sin(a ± b) = sin a cos b ± cos a sin b ; cos(a ± b) = cos a cos b ∓ sin a sin b ; tan(a ± b) = (tan a ± tan b) ⁄ (1 ∓ tan a tan b).";
  return e.sens === "sommeProduit" ? "Formules de Simpson : sin + sin donne 2 sin cos, sin − sin donne 2 cos sin, cos + cos donne 2 cos cos, cos − cos donne −2 sin sin." : "sin a cos b = ½(sin(a − b) + sin(a + b)), cos a cos b = ½(cos(a − b) + cos(a + b)), sin a sin b = ½(cos(a − b) − cos(a + b)).";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseFT): AideEcran {
  switch (p) {
    case "decomposition":
      return { texte: [tx(`On connaît les valeurs exactes des angles remarquables : 30°, 45°, 60° et leurs associés (π ⁄ 6, π ⁄ 4, π ⁄ 3…) ${COURS_1}.`)] };
    case "formule":
      return { texte: [tx(`Formules d'addition ${COURS_1} :`)], latex: "\\sin(a\\pm b)=\\sin a\\cos b\\pm\\cos a\\sin b\\qquad\\cos(a\\pm b)=\\cos a\\cos b\\mp\\sin a\\sin b" };
    case "valeur":
      return e.variante === "valeurExacte"
        ? { texte: [tx("Remplace chaque nombre trigonométrique par sa valeur exacte, puis réduis au même dénominateur."), ...(e.fn === "tan" ? [tx(" Pour un quotient avec une racine au dénominateur, multiplie par la quantité conjuguée.")] : [])] }
        : { texte: [tx(e.deuxAngles ? `Formules d'addition ${COURS_1} :` : `Formules de l'angle double ${COURS_2} :`)], latex: e.deuxAngles ? "\\sin(a\\pm b)=\\sin a\\cos b\\pm\\cos a\\sin b\\qquad\\cos(a\\pm b)=\\cos a\\cos b\\mp\\sin a\\sin b" : "\\sin 2a=2\\sin a\\cos a\\qquad\\cos 2a=1-2\\sin^{2}a\\qquad\\tan 2a=\\dfrac{\\sin 2a}{\\cos 2a}" };
    case "autreA":
    case "autreB":
      return { texte: [tx("Formule fondamentale, puis le signe donné par le quadrant :")], latex: "\\sin^{2}x+\\cos^{2}x=1" };
    case "simpson":
      return e.sens === "sommeProduit"
        ? { texte: [tx(`Formules de Simpson ${COURS_3} : une somme de deux sinus (ou cosinus) devient un produit.`)] }
        : { texte: [tx(`Formules qui transforment un produit en somme ${COURS_3} : elles viennent des formules d'addition de a − b et de a + b.`)] };
    case "arguments":
      return e.sens === "sommeProduit" ? { texte: [tx("p est le premier angle, q le second :")], latex: "\\dfrac{p+q}{2}\\quad\\text{et}\\quad\\dfrac{p-q}{2}" } : { texte: [tx("a est l'angle du premier facteur, b celui du second.")] };
  }
}

export function aide2(e: E, p: PhaseFT): AideEcran | null {
  switch (p) {
    case "decomposition":
      return { texte: [tx("Ici, cherche deux angles remarquables dont la somme ou la différence donne "), lx(e.angleL), tx(".")] };
    case "formule":
      return { texte: [tx("Ici, c'est la formule de "), lx(e.formuleL.split("=")[0]), tx(" : attention au signe.")] };
    case "valeur":
      return e.variante === "valeurExacte"
        ? { texte: [tx("Ici, "), lx(e.lignesValeur[2][0].replace(/^=/, `${nomCible(e)}=`))] }
        : { texte: [tx("Ici, "), lx(e.formuleL), tx(". Remplace par les valeurs trouvées (avec leur signe).")] };
    case "autreA":
    case "autreB": {
      const x = p === "autreA" ? e.autreA : e.autreB;
      return { texte: [tx("Ici, "), lx(x.quadrantL), tx(" : "), lx(x.nomL), tx(x.signe > 0 ? " est positif." : " est négatif.")] };
    }
    case "simpson":
      return { texte: [tx("Ici, "), lx(e.expressionL), tx(e.sens === "sommeProduit" ? " : regarde la fonction (sinus ou cosinus) et le signe entre les deux termes." : " : regarde les deux fonctions du produit.")] };
    case "arguments":
      return e.sens === "sommeProduit"
        ? { texte: [tx("Ici, p et q sont les deux angles de "), lx(e.expressionL), tx(" : additionne-les (ou soustrais-les), puis divise par 2.")] }
        : { texte: [tx("Ici, a et b sont les deux angles de "), lx(e.expressionL), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhaseFT): string {
  if (p === "valeur" || p === "autreA" || p === "autreB") return "Nombre non reconnu : écris une valeur exacte, par exemple −√3/2 (ou -sqrt(3)/2), (√6 + √2)/4 ou 2 + √3." + FIN;
  if (p === "arguments") return "Expression non reconnue : écris un multiple de x, par exemple 3x ou 5x/2 ; vérifie les parenthèses et les signes." + FIN;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseFT): Frag[] {
  switch (p) {
    case "decomposition":
      return [lx(e.decompositionL)];
    case "formule":
      return [lx(e.formuleL)];
    case "valeur":
      return [lx(`${e.cibleL}${e.valeurL}`)];
    case "autreA":
      return [lx(`${e.autreA.nomL}=${radL(e.autreA.valeur)}`)];
    case "autreB":
      return [lx(`${e.autreB.nomL}=${radL(e.autreB.valeur)}`)];
    case "simpson":
      return [lx(e.formuleSimpsonL)];
    case "arguments":
      return [lx(e.resultatL)];
  }
}
export const recap = reponse;
