import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { egalOuEnvironL, formeFractionPi, nbL, piBrutL, piL, qL } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceDR, ExerciceMemeAngle, ExercicePrincipale, Quadrant } from "../index";

/**
 * Couche C — textes de `56gen43` « Degrés, radians et mesure principale » : écritures, consignes,
 * options, aides à deux niveaux (propriété du cours, puis posée pour l'instance ; jamais la réponse),
 * réponses. Source unique de l'écran, du corrigé et du papier. Renvois « (cours, point 5) ».
 */

type E = ExerciceDR;
export type PhaseDR = "facteur" | "mesure" | "tours" | "principale" | "quadrant" | "difference" | "quotient" | "verdict";
type P = PhaseDR;

export const COURS = "(cours, point 5)";

export function phases(e: E): P[] {
  switch (e.variante) {
    case "versRadians":
    case "versDegres":
      return ["facteur", "mesure"];
    case "principale":
      return ["tours", "principale", "quadrant"];
    case "memeAngle":
      return ["difference", "quotient", "verdict"];
  }
}

export const estChoix = (_e: E, p: P): boolean => p === "facteur" || p === "quadrant" || p === "verdict";

/* --- écritures ------------------------------------------------------------------------------ */

export const degL = (d: number): string => `${nbL(d, 2)}^{\\circ}`;
/** Mesure donnée de `principale` : « \dfrac{17\pi}{6} » ou « -5{,}175 ». */
export const xL = (e: ExercicePrincipale): string => (e.exact ? piL(e.xQ) : nbL(e.xDec, 3));
export const alphaL = (e: ExercicePrincipale): string => (e.exact ? piL(e.alphaQ) : nbL(e.alpha, 4, true));
export const aL = (e: ExerciceMemeAngle): string => piBrutL(e.na, e.den);
export const bL = (e: ExerciceMemeAngle): string => piBrutL(e.nb, e.den);
/** Valeur de k écrite dans une somme : « + 2\cdot 2\pi », « - 3\cdot 2\pi ». */
export function toursL(k: number): string {
  return `${k > 0 ? "+" : "-"}${Math.abs(k) === 1 ? "" : `${Math.abs(k)}\\cdot `}2\\pi`;
}

const NOMS_QUADRANT: Record<Quadrant, string> = { 1: "Premier quadrant (en haut à droite)", 2: "Deuxième quadrant (en haut à gauche)", 3: "Troisième quadrant (en bas à gauche)", 4: "Quatrième quadrant (en bas à droite)" };
export const nomQuadrant = (k: Quadrant): string => NOMS_QUADRANT[k];
export const ordinal = (k: Quadrant): string => ({ 1: "premier", 2: "deuxième", 3: "troisième", 4: "quatrième" })[k];

/** Mesure en radians attendue de `versRadians`. */
export function radiansL(e: E): string {
  if (e.variante !== "versRadians") return "";
  return e.exact ? piL(e.radQ) : nbL(e.rad, 4, true);
}
/** Mesure en degrés attendue de `versDegres`. */
export function degresL(e: E): string {
  if (e.variante !== "versDegres") return "";
  return e.exact ? degL(e.degres) : `${nbL(e.degres, 2, true)}^{\\circ}`;
}
export const donneeDegresL = (e: E): string => (e.variante === "versRadians" ? degL(e.degres) : e.variante === "versDegres" ? (e.exact ? piL(e.radQ) : nbL(e.radDec, 3)) : "");

/* --- consignes ------------------------------------------------------------------------------ */

export function consigneGenerale(e: E): Frag[] {
  switch (e.variante) {
    case "versRadians":
      return [tx("Un angle mesure "), lx(degL(e.degres)), tx(".")];
    case "versDegres":
      return [tx("Un angle mesure "), lx(`${e.exact ? piL(e.radQ) : nbL(e.radDec, 3)}\\ \\text{rad}`), tx(".")];
    case "principale":
      return [tx("Un angle orienté a pour mesure "), lx(`x=${xL(e)}`), tx(" (en radians).")];
    case "memeAngle":
      return [tx("Deux angles orientés ont pour mesures "), lx(`a=${aL(e)}`), tx(" et "), lx(`b=${bL(e)}`), tx(" (en radians).")];
  }
}

export function libelle(_e: E, p: P): string {
  return {
    facteur: "Facteur de conversion",
    mesure: "Mesure convertie",
    tours: "Nombre de tours",
    principale: "Mesure principale",
    quadrant: "Quadrant du point image",
    difference: "Différence b − a",
    quotient: "Nombre de tours de b − a",
    verdict: "Même angle orienté ?",
  }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "facteur":
      return [tx(`Degrés et radians sont proportionnels. Par quel nombre multiplies-tu la mesure en ${e.variante === "versRadians" ? "degrés pour obtenir des radians" : "radians pour obtenir des degrés"} ?`)];
    case "mesure":
      if (e.variante === "versRadians") return e.exact ? [tx("Donne la mesure en radians, sous la forme d'une fraction de "), lx("\\pi"), tx(" irréductible.")] : [tx("Donne la mesure en radians, arrondie à "), lx("10^{-4}"), tx(" (quatre décimales).")];
      return e.variante === "versDegres" && e.exact ? [tx("Donne la mesure en degrés (valeur exacte).")] : [tx("Donne la mesure en degrés, arrondie au centième.")];
    case "tours":
      return [tx("On écrit "), lx("x=\\alpha+k\\cdot 2\\pi"), tx(", avec "), lx("\\alpha"), tx(" dans "), lx("\\mathopen{]}-\\pi\\,;\\pi\\mathclose{]}"), tx(" et "), lx("k"), tx(" entier. Combien vaut "), lx("k"), tx(" ?")];
    case "principale":
      return e.variante === "principale" && e.exact
        ? [tx("Donne la mesure principale "), lx("\\alpha"), tx(", sous la forme d'une fraction de "), lx("\\pi"), tx(".")]
        : [tx("Donne la mesure principale "), lx("\\alpha"), tx(", arrondie à "), lx("10^{-4}"), tx(".")];
    case "quadrant":
      return [tx("Dans quel quadrant du cercle trigonométrique se trouve le point image de "), lx("x"), tx(" ?")];
    case "difference":
      return [tx("Calcule la différence "), lx("b-a"), tx(".")];
    case "quotient":
      return [tx("Divise cette différence par "), lx("2\\pi"), tx(" : combien de tours complets représente-t-elle ?")];
    case "verdict":
      return [tx("Les mesures "), lx("a"), tx(" et "), lx("b"), tx(" sont-elles celles d'un même angle orienté ?")];
  }
}

/* --- modes ---------------------------------------------------------------------------------- */

export const OPTIONS_FACTEUR: OptionEcran[] = [
  { id: "pi180", fragments: [lx("\\dfrac{\\pi}{180}")] },
  { id: "180pi", fragments: [lx("\\dfrac{180}{\\pi}")] },
  { id: "pi360", fragments: [lx("\\dfrac{\\pi}{360}")] },
  { id: "360pi", fragments: [lx("\\dfrac{360}{\\pi}")] },
];
const OPTIONS_QUADRANT: OptionEcran[] = ([1, 2, 3, 4] as Quadrant[]).map((k) => ({ id: `q${k}`, fragments: [tx(NOMS_QUADRANT[k])] }));
const OPTIONS_VERDICT: OptionEcran[] = [
  { id: "oui", fragments: [tx("Oui, c'est le même angle orienté.")] },
  { id: "non", fragments: [tx("Non, ce sont deux angles orientés différents.")] },
];

const RACCOURCI_PI = [{ libelle: "π", texte: "π" }];
/** Aperçu KaTeX d'une fraction de π tapée (« 43π/36 » → 43π sur 36). */
export function apercuPi(texte: string): string | null {
  const f = formeFractionPi(texte);
  return f ? piBrutL(f.n, f.d) : null;
}

function champMesure(e: E, p: P): ChampEcran {
  if (p === "mesure" && e.variante === "versDegres") return { label: "Mesure en degrés", labelLatex: "\\text{mesure}=", unite: "°", placeholder: e.exact ? "ex. : 135" : "ex. : 45,84" };
  if (p === "mesure") return e.variante === "versRadians" && e.exact ? { label: "Mesure en radians", labelLatex: "\\text{mesure}=", unite: "rad", placeholder: "ex. : 5π/6", apercuLatex: apercuPi, raccourcis: RACCOURCI_PI } : { label: "Mesure en radians", labelLatex: "\\text{mesure}\\approx", unite: "rad", placeholder: "ex. : 2,0944" };
  if (p === "tours") return { label: "k", labelLatex: "k=", placeholder: "ex. : −2" };
  if (p === "principale") return e.variante === "principale" && e.exact ? { label: "Mesure principale", labelLatex: "\\alpha=", placeholder: "ex. : −3π/4", apercuLatex: apercuPi, raccourcis: RACCOURCI_PI } : { label: "Mesure principale", labelLatex: "\\alpha\\approx", placeholder: "ex. : −2,3562" };
  if (p === "difference") return { label: "b − a", labelLatex: "b-a=", placeholder: "ex. : 4π/3", apercuLatex: apercuPi, raccourcis: RACCOURCI_PI };
  return { label: "(b − a) / 2π", labelLatex: "\\dfrac{b-a}{2\\pi}=", placeholder: "ex. : 3/2" };
}

export function mode(e: E, p: P): ModeEcran {
  if (p === "facteur") return { type: "choix", options: OPTIONS_FACTEUR };
  if (p === "quadrant") return { type: "choix", options: OPTIONS_QUADRANT };
  if (p === "verdict") return { type: "choix", options: OPTIONS_VERDICT };
  return { type: "champs", champs: [champMesure(e, p)] };
}

export function bonneOption(e: E, p: P): string {
  if (p === "facteur") return e.variante === "versRadians" ? "pi180" : "180pi";
  if (p === "quadrant" && e.variante === "principale") return `q${e.quadrant}`;
  if (p === "verdict" && e.variante === "memeAngle") return e.oui ? "oui" : "non";
  return "";
}

/* --- aides ---------------------------------------------------------------------------------- */

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "facteur":
      return { texte: [tx(`Un tour complet mesure 360° ou 2π radians ${COURS} : un demi-tour mesure donc`)], latex: "180^{\\circ}\\ \\longleftrightarrow\\ \\pi\\ \\text{rad}" };
    case "mesure":
      return e.variante === "versRadians"
        ? { texte: [tx(`Multiplie la mesure en degrés par π puis divise par 180 ${COURS}.${e.exact ? " Simplifie ensuite la fraction." : ""}`)] }
        : { texte: [tx(`Multiplie la mesure en radians par 180 puis divise par π ${COURS}.`)] };
    case "tours":
      return { texte: [tx(`Deux mesures d'un même angle orienté diffèrent d'un nombre entier de tours de 2π ${COURS}. Retire (ou ajoute) des tours jusqu'à tomber entre −π et π.`)] };
    case "principale":
      return { texte: [tx("Calcule "), lx("\\alpha=x-k\\cdot 2\\pi"), tx(" avec le k trouvé. Vérifie que "), lx("-\\pi<\\alpha\\leq\\pi"), tx(".")] };
    case "quadrant":
      return { texte: [tx("Place la mesure principale α sur le cercle : entre 0 et "), lx("\\dfrac{\\pi}{2}"), tx(", c'est le premier quadrant ; entre "), lx("\\dfrac{\\pi}{2}"), tx(" et "), lx("\\pi"), tx(", le deuxième ; les mesures négatives sont en bas.")] };
    case "difference":
      return { texte: [tx("Les deux fractions ont le même dénominateur : soustrais les numérateurs.")] };
    case "quotient":
      return { texte: [tx("Diviser par "), lx("2\\pi"), tx(", c'est diviser le coefficient de "), lx("\\pi"), tx(" par 2.")] };
    case "verdict":
      return { texte: [tx(`a et b mesurent le même angle orienté exactement quand b − a est un multiple entier de 2π ${COURS}.`)] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "facteur":
      return { texte: [tx(e.variante === "versRadians" ? "Pour passer de 180 (degrés) à π (radians), on multiplie par un quotient : lequel ?" : "Pour passer de π (radians) à 180 (degrés), on multiplie par un quotient : lequel ?")] };
    case "mesure":
      if (e.variante === "versRadians") return { texte: [tx("Ici : "), lx(`${nbL(e.degres, 2)}\\times\\dfrac{\\pi}{180}=\\dfrac{${nbL(e.degres, 2)}\\,\\pi}{180}`), tx(e.exact ? " ; simplifie par le plus grand diviseur commun." : " ; utilise la touche π de la calculatrice.")] };
      if (e.variante === "versDegres") return e.exact ? { texte: [tx("Ici : "), lx(`${piL(e.radQ)}\\times\\dfrac{180}{\\pi}`), tx(" ; les π se simplifient.")] } : { texte: [tx("Ici : "), lx(`${nbL(e.radDec, 3)}\\times\\dfrac{180}{\\pi}`), tx(" à la calculatrice.")] };
      return null;
    case "tours":
      if (e.variante !== "principale") return null;
      return { texte: [tx("Ici, "), lx(`\\dfrac{x}{2\\pi}\\approx ${nbL(valeurXLocale(e) / (2 * Math.PI), 2)}`), tx(" : k est l'entier le plus proche de ce nombre.")] };
    case "principale":
      if (e.variante !== "principale") return null;
      return { texte: [tx("Ici, calcule "), lx(`${xL(e)}${toursL(-e.k)}`), tx(".")] };
    case "quadrant":
      return null;
    case "difference":
      if (e.variante !== "memeAngle") return null;
      return { texte: [tx("Ici : "), lx(`b-a=\\dfrac{${e.nb}\\pi-${e.na < 0 ? `(${e.na})` : e.na}\\pi}{${e.den}}`), tx(".")] };
    case "quotient":
      return { texte: [tx("Si "), lx("b-a=m\\pi"), tx(", alors "), lx("\\dfrac{b-a}{2\\pi}=\\dfrac{m}{2}"), tx(".")] };
    case "verdict":
      return { texte: [tx("Regarde le nombre trouvé à l'écran précédent : est-ce un entier ?")] };
  }
}

function valeurXLocale(e: ExercicePrincipale): number {
  return e.exact ? (e.xQ.n / e.xQ.d) * Math.PI : e.xDec;
}

export function messageIllisible(e: E, p: P): string {
  if (p === "mesure" && e.variante === "versDegres") return "Écris une mesure en degrés : un nombre, avec une virgule si besoin (par exemple 67,5). Cette saisie ne compte pas comme une tentative.";
  if (p === "facteur" || p === "quadrant" || p === "verdict") return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
  if (p === "tours") return "Écris un nombre entier, par exemple 2 ou −3. Cette saisie ne compte pas comme une tentative.";
  if (p === "mesure") return "Écris un nombre : une fraction de π (5π/6), un entier ou un décimal à virgule. Cette saisie ne compte pas comme une tentative.";
  if (p === "quotient") return "Écris un nombre, par exemple 3, −2 ou 11/12. Cette saisie ne compte pas comme une tentative.";
  return "Écris une mesure avec π (par exemple −3π/4) ou un décimal à virgule. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses ------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  switch (p) {
    case "facteur":
      return e.variante === "versRadians" ? [tx("On multiplie par "), lx("\\dfrac{\\pi}{180}"), tx(".")] : [tx("On multiplie par "), lx("\\dfrac{180}{\\pi}"), tx(".")];
    case "mesure":
      if (e.variante === "versRadians") return [lx(`${degL(e.degres)}${e.exact ? "=" : "\\approx"}${radiansL(e)}\\ \\text{rad}`)];
      if (e.variante === "versDegres") return e.exact ? [lx(`${piL(e.radQ)}\\ \\text{rad}=${degresL(e)}`)] : [lx(`${nbL(e.radDec, 3)}\\ \\text{rad}\\approx${degresL(e)}`)];
      return [];
    case "tours":
      return e.variante === "principale" ? [lx(`k=${e.k}`)] : [];
    case "principale":
      return e.variante === "principale" ? [lx(`\\alpha${e.exact ? "=" : "\\approx"}${alphaL(e)}`)] : [];
    case "quadrant":
      return e.variante === "principale" ? [tx(`Le ${ordinal(e.quadrant)} quadrant.`)] : [];
    case "difference":
      return e.variante === "memeAngle" ? [lx(`b-a=${piL(e.diffQ)}`)] : [];
    case "quotient":
      return e.variante === "memeAngle" ? [lx(`\\dfrac{b-a}{2\\pi}=${qL(e.quotientQ)}`)] : [];
    case "verdict":
      return e.variante === "memeAngle" ? [tx(e.oui ? "Oui : c'est le même angle orienté." : "Non : ce sont deux angles orientés différents.")] : [];
  }
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  if (p === "facteur") return e.variante === "versRadians" ? "180° correspondent à π rad : on multiplie par π/180." : "π rad correspondent à 180° : on multiplie par 180/π.";
  if (p === "quadrant") return "Le signe du cosinus (gauche ou droite) et celui du sinus (haut ou bas) donnent le quadrant.";
  return "Même angle orienté ⟺ b − a est un multiple entier de 2π.";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  switch (e.variante) {
    case "versRadians":
    case "versDegres":
      return reponse(e, "mesure");
    case "principale":
      return [lx(`\\alpha${e.exact ? "=" : "\\approx"}${alphaL(e)}`), tx(` (k = ${e.k}) ; point image dans le ${ordinal(e.quadrant)} quadrant.`.replace("-", "−"))];
    case "memeAngle":
      return [lx(`b-a=${piL(e.diffQ)}`), tx(" ; "), lx(`\\dfrac{b-a}{2\\pi}=${qL(e.quotientQ)}`), tx(e.oui ? " est entier : même angle orienté." : " n'est pas entier : angles différents.")];
  }
}

/** Mesure en degrés écrite pour le corrigé (« 576^\circ », « \approx 78{,}50^\circ »). */
export const degresCorrigeL = (e: E): string => (e.variante === "versDegres" ? (e.exact ? `=${degL(e.degres)}` : `${egalOuEnvironL(e.degres, 2)}^{\\circ}`) : "");
