import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran, TableauDonnees } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { nbL, nbT } from "../../../commun56/lecture56";
import { polyL } from "../../communRbarre56/ecriture";
import type { ExerciceST } from "../index";
import { evaluer, imageReel, imageSuite, limites } from "../index";

/**
 * Couche C — textes de `56gen67` « Limite en un réel : suites et tableaux » : fonction, tableau de valeurs
 * (texte : « − », virgule, espaces des milliers), consignes, aides à deux niveaux (méthode du cours, puis
 * posée pour l'instance ; jamais la réponse), réponses. Source unique de l'écran, du corrigé et du papier.
 * Renvois « (cours, point 3) ».
 */

type E = ExerciceST;
export type PhaseST = "image" | "gauche" | "droite" | "existe" | "plusInfini" | "moinsInfini" | "asymptote" | "suite1" | "suite2";
type P = PhaseST;

export const COURS = "(cours, point 3)";

export function phases(e: E): P[] {
  if (e.variante === "reel") return ["image", "gauche", "droite", "existe"];
  if (e.variante === "infini") return ["image", "plusInfini", "moinsInfini", "asymptote"];
  return ["suite1", "suite2", "existe"];
}
export const estChoix = (_e: E, p: P): boolean => p === "existe" || p === "asymptote";

/* --- écritures ------------------------------------------------------------------------------- */

const xMoinsA = (a: number) => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
const xPlusR = (r: number) => (r > 0 ? `x+${r}` : `x-${-r}`);

export function fL(e: E): string {
  const { a, p, q, r } = e;
  switch (e.famille) {
    case "memeSigne":
      return `\\dfrac{${polyL([p, q])}}{(${xMoinsA(a)})^2}`;
    case "pointVide":
      return `\\dfrac{${polyL([1, p - a, -a * p])}}{${xMoinsA(a)}}`;
    case "signesOpposes":
      return `\\dfrac{${polyL([p, q])}}{${xMoinsA(a)}}`;
    case "saut":
      return `\\begin{cases}${polyL([1, p])} & \\text{si } x<${a}\\\\ ${polyL([1, q])} & \\text{si } x>${a}\\end{cases}`;
    case "egal":
      return `\\dfrac{${polyL([p, q])}}{${xPlusR(r)}}`;
    case "zero":
      return `\\dfrac{${polyL([p, q])}}{x^2+${r}}`;
    case "absolu":
      return `\\dfrac{${polyL([p, q])}}{|x|+${r}}`;
    case "infini":
      return `\\dfrac{${polyL([1, 0, q])}}{${xPlusR(r)}}`;
    case "cosinus":
      return `${p === 0 ? "" : `${p}`}${q === 0 ? "" : `${p === 0 ? (q < 0 ? "-" : "") : q < 0 ? "-" : "+"}${Math.abs(q) === 1 ? "" : Math.abs(q)}x`}${p === 0 && q === 0 ? "" : "+"}\\cos\\left(\\dfrac{\\pi}{x}\\right)`;
  }
}
export const valL = (v: number): string => (v === Infinity ? "+\\infty" : v === -Infinity ? "-\\infty" : nbL(v, 4));
/** Abscisse a + s·10⁻ⁿ en LaTeX et en texte. */
export const xReelL = (e: E, s: number, n: number): string => nbL(e.a + s * 10 ** -n, n);
export const xReelT = (e: E, s: number, n: number): string => nbT(e.a + s * 10 ** -n, n);
/** Image manquante : f(a − 0,001) (reel) ou f(1 000) (infini). */
export function imageAttendue(e: E): number {
  return e.variante === "reel" ? imageReel(e, -1, 3) : evaluer(e, 1000);
}
export const xImageL = (e: E): string => (e.variante === "reel" ? xReelL(e, -1, 3) : "1\\,000");
/** Image arrondie (infini) : quatre décimales, zéros gardés (texte et LaTeX). */
export const arrondiT = (v: number): string => (v < -0.00005 ? "−" : "") + Math.abs(v).toFixed(4).replace(".", ",");
export const arrondiL = (v: number): string => (v < -0.00005 ? "-" : "") + Math.abs(v).toFixed(4).replace(".", "{,}");
/** Abscisse ±10ⁿ (texte « −1 000 », LaTeX « -1\,000 »). */
export const puissanceT = (x: number): string => (x < 0 ? "−" : "") + String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
export const puissanceL = (x: number): string => (x < 0 ? "-" : "") + String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");

/* --- tableau --------------------------------------------------------------------------------- */

export function tableau(e: E): TableauDonnees {
  if (e.variante === "reel") {
    const lignes: string[][] = [];
    for (const n of [1, 2, 3]) lignes.push([xReelT(e, -1, n), n === 3 ? "?" : nbT(imageReel(e, -1, n), n)]);
    for (const n of [3, 2, 1]) lignes.push([xReelT(e, 1, n), nbT(imageReel(e, 1, n), n)]);
    return { entetes: [[lx("x")], [lx("f(x)")]], lignes };
  }
  if (e.variante === "infini") {
    const lignes: string[][] = [];
    for (const x of [-1000, -100, -10, 10, 100, 1000]) lignes.push([puissanceT(x), x === 1000 ? "?" : arrondiT(evaluer(e, x))]);
    return { entetes: [[lx("x")], [lx("f(x)"), tx(" (arrondi)")]], lignes };
  }
  const lignes: string[][] = [];
  for (const n of [1, 2, 3, 4]) lignes.push([nbT(10 ** -n, n), nbT(imageSuite(e, 1, n), n + 1), nbT(3 * 10 ** -n, n), nbT(imageSuite(e, 2, n), n + 1)]);
  return { entetes: [[lx("x_n")], [lx("f(x_n)")], [lx("y_n")], [lx("f(y_n)")]], lignes };
}

/* --- consignes ------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "reel") return [tx("On étudie "), lx(`{f(x)=${fL(e)}}`), tx(" près de "), lx(`${e.a}`), tx(". Le tableau donne des images de nombres de plus en plus proches de "), lx(`${e.a}`), tx(".")];
  if (e.variante === "infini") return [tx("On étudie "), lx(`{f(x)=${fL(e)}}`), tx(" quand x devient très grand en valeur absolue. Le tableau donne des images arrondies à "), lx("10^{-4}"), tx(".")];
  return [tx("On étudie "), lx(`{f(x)=${fL(e)}}`), tx(" près de 0 (x en radians). Le tableau donne les images de deux suites qui tendent vers 0 : "), lx("x_n=10^{-n}"), tx(" et "), lx("y_n=3\\cdot 10^{-n}"), tx(".")];
}

export function libelle(_e: E, p: P): string {
  return {
    image: "Image manquante",
    gauche: "Limite à gauche",
    droite: "Limite à droite",
    existe: "La limite existe-t-elle ?",
    plusInfini: "Limite en +∞",
    moinsInfini: "Limite en −∞",
    asymptote: "Asymptotes horizontales",
    suite1: "Première suite",
    suite2: "Seconde suite",
  }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "image":
      return e.variante === "reel" ? [tx("Complète le tableau : calcule "), lx(`f(${xImageL(e)})`), tx(" (valeur exacte).")] : [tx("Complète le tableau : calcule "), lx("f(1\\,000)"), tx(", arrondi à "), lx("10^{-4}"), tx(".")];
    case "gauche":
      return [tx("Vers quoi tend f(x) quand x s'approche de "), lx(`${e.a}`), tx(" par la gauche (x < "), lx(`${e.a}`), tx(") ?")];
    case "droite":
      return [tx("Vers quoi tend f(x) quand x s'approche de "), lx(`${e.a}`), tx(" par la droite (x > "), lx(`${e.a}`), tx(") ?")];
    case "existe":
      return e.variante === "reel" ? [tx("La limite de f en "), lx(`${e.a}`), tx(" existe-t-elle ?")] : [tx("La limite de f en 0 existe-t-elle ?")];
    case "plusInfini":
      return [tx("Vers quoi tend f(x) quand x tend vers "), lx("+\\infty"), tx(" ?")];
    case "moinsInfini":
      return [tx("Vers quoi tend f(x) quand x tend vers "), lx("-\\infty"), tx(" ?")];
    case "asymptote":
      return [tx("Que peux-tu dire des asymptotes horizontales de la courbe de f ?")];
    case "suite1":
      return [tx("Vers quel nombre semblent tendre les images "), lx("f(x_n)"), tx(" ?")];
    case "suite2":
      return [tx("Vers quel nombre semblent tendre les images "), lx("f(y_n)"), tx(" ?")];
  }
}

/* --- modes ----------------------------------------------------------------------------------- */

const RACCOURCIS = [
  { libelle: "+∞", texte: "+∞" },
  { libelle: "−∞", texte: "−∞" },
];

function optionsExiste(e: E): OptionEcran[] {
  if (e.variante === "deuxSuites")
    return [
      { id: "suite1", fragments: [tx("Oui : elle vaut la limite trouvée avec la première suite.")] },
      { id: "suite2", fragments: [tx("Oui : elle vaut la limite trouvée avec la seconde suite.")] },
      { id: "non", fragments: [tx("Non : deux suites qui tendent vers 0 donnent deux résultats différents.")] },
      { id: "troisieme", fragments: [tx("On ne peut pas conclure : il faudrait essayer une troisième suite.")] },
    ];
  return [
    { id: "oui", fragments: [tx("Oui : les limites à gauche et à droite sont égales.")] },
    { id: "non", fragments: [tx("Non : les limites à gauche et à droite sont différentes.")] },
    { id: "nsp", fragments: [tx("On ne peut pas le savoir avec un tableau de valeurs.")] },
  ];
}
const OPTIONS_ASYMPTOTE: OptionEcran[] = [
  { id: "une", fragments: [tx("Une seule asymptote horizontale, la même en "), lx("+\\infty"), tx(" et en "), lx("-\\infty"), tx(".")] },
  { id: "deux", fragments: [tx("Deux asymptotes horizontales différentes, une de chaque côté.")] },
  { id: "aucune", fragments: [tx("Aucune asymptote horizontale.")] },
];

export function mode(e: E, p: P): ModeEcran {
  if (p === "existe") return { type: "choix", options: optionsExiste(e) };
  if (p === "asymptote") return { type: "choix", options: OPTIONS_ASYMPTOTE };
  if (p === "image") return { type: "champs", champs: [{ label: "Image", labelLatex: `f(${xImageL(e)})${e.variante === "reel" ? "=" : "\\approx"}`, placeholder: "un nombre" }] };
  const labels: Record<string, string> = {
    gauche: `\\lim\\limits_{x\\to ${e.a}^-}f(x)=`,
    droite: `\\lim\\limits_{x\\to ${e.a}^+}f(x)=`,
    plusInfini: "\\lim\\limits_{x\\to +\\infty}f(x)=",
    moinsInfini: "\\lim\\limits_{x\\to -\\infty}f(x)=",
    suite1: "\\lim f(x_n)=",
    suite2: "\\lim f(y_n)=",
  };
  const champ: ChampEcran = { label: libelle(e, p), labelLatex: labels[p], placeholder: "un nombre, +∞ ou −∞", raccourcis: RACCOURCIS };
  return { type: "champs", champs: [champ] };
}

export function verdictAsymptote(e: E): "une" | "deux" | "aucune" {
  return e.famille === "absolu" ? "deux" : e.famille === "infini" ? "aucune" : "une";
}

export function bonneOption(e: E, p: P): string {
  if (p === "asymptote") return verdictAsymptote(e);
  if (p === "existe") return e.variante === "deuxSuites" ? "non" : e.existe ? "oui" : "non";
  return "";
}

/** Valeur attendue d'un écran à champ. */
export function valeurAttendue(e: E, p: P): number {
  const [l1, l2] = limites(e);
  if (p === "image") return imageAttendue(e);
  if (p === "gauche" || p === "plusInfini" || p === "suite1") return l1;
  return l2;
}

/* --- aides ----------------------------------------------------------------------------------- */

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "image":
      return { texte: [tx(e.variante === "reel" ? "Remplace x par ce nombre dans l'expression de f, à la calculatrice. Le résultat est un nombre exact, écris-le en entier." : "Remplace x par 1 000 dans l'expression de f, à la calculatrice, puis arrondis à quatre décimales.")] };
    case "gauche":
    case "droite":
      return { texte: [tx(`Lis les images quand x se rapproche de a, de ce côté seulement ${COURS}. Elles se rapprochent d'un nombre, ou deviennent de plus en plus grandes (ou de plus en plus négatives).`)] };
    case "existe":
      if (e.variante === "deuxSuites") return { texte: [tx(`Si la limite existait, toutes les suites qui tendent vers 0 donneraient la même limite ${COURS}.`)] };
      return { texte: [tx(`La limite en a existe exactement quand la limite à gauche et la limite à droite existent et sont égales ${COURS}.`)] };
    case "plusInfini":
    case "moinsInfini":
      return { texte: [tx("Lis les images quand x devient de plus en plus grand en valeur absolue, de ce côté seulement.")] };
    case "asymptote":
      return { texte: [tx("Une limite finie b en +∞ (ou en −∞) donne l'asymptote horizontale y = b de ce côté.")] };
    case "suite1":
    case "suite2":
      return { texte: [tx("Lis la colonne des images de cette suite : de quel nombre se rapprochent-elles ?")] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "image":
      return e.variante === "reel" ? { texte: [tx("Ici, calcule "), lx(`f(${xImageL(e)})`), tx(" avec "), lx(`{f(x)=${e.famille === "saut" ? polyL([1, e.p]) : fL(e)}}`), tx(".")] } : { texte: [tx("Ici, tape "), lx(`f(1\\,000)`), tx(" et garde quatre chiffres après la virgule.")] };
    case "gauche":
      return { texte: [tx("Regarde les trois premières lignes du tableau ("), lx("x<" + `${e.a}`), tx(") : les images grandissent-elles sans fin, ou se rapprochent-elles d'un nombre ?")] };
    case "droite":
      return { texte: [tx("Regarde les trois dernières lignes du tableau ("), lx("x>" + `${e.a}`), tx(") : les images grandissent-elles sans fin, ou se rapprochent-elles d'un nombre ?")] };
    case "existe":
      return { texte: [tx("Compare les deux limites trouvées aux écrans précédents.")] };
    case "plusInfini":
      return { texte: [tx("Regarde les lignes "), lx("x=10"), tx(", "), lx("100"), tx(" et "), lx("1\\,000"), tx(".")] };
    case "moinsInfini":
      return { texte: [tx("Regarde les lignes "), lx("x=-10"), tx(", "), lx("-100"), tx(" et "), lx("-1\\,000"), tx(".")] };
    case "asymptote":
      return { texte: [tx("Compare les deux limites trouvées : sont-elles finies ? égales ?")] };
    case "suite1":
      return { texte: [tx("Ici, "), lx("\\dfrac{\\pi}{x_n}=10^n\\pi"), tx(" : que vaut le cosinus d'un multiple pair de "), lx("\\pi"), tx(" ?")] };
    case "suite2":
      return { texte: [tx("Ici, les images se stabilisent quand n grandit : lis leurs premiers chiffres.")] };
  }
}

export function messageIllisible(e: E, p: P): string {
  if (estChoix(e, p)) return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
  if (p === "image") return "Écris un nombre, avec une virgule si besoin (par exemple −2 998,5). Cette saisie ne compte pas comme une tentative.";
  return "Écris un nombre (entier, fraction ou décimal à virgule), +∞ ou −∞. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses -------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  const [l1, l2] = limites(e);
  switch (p) {
    case "image": {
      const v = imageAttendue(e);
      return e.variante === "reel" ? [lx(`f(${xImageL(e)})=${nbL(v, 3)}`)] : [lx(`f(1\\,000)\\approx ${arrondiL(v)}`)];
    }
    case "gauche":
      return [lx(`\\lim\\limits_{x\\to ${e.a}^-}f(x)=${valL(l1)}`)];
    case "droite":
      return [lx(`\\lim\\limits_{x\\to ${e.a}^+}f(x)=${valL(l2)}`)];
    case "plusInfini":
      return [lx(`\\lim\\limits_{x\\to +\\infty}f(x)=${valL(l1)}`)];
    case "moinsInfini":
      return [lx(`\\lim\\limits_{x\\to -\\infty}f(x)=${valL(l2)}`)];
    case "suite1":
      return [lx(`\\lim f(x_n)=${valL(l1)}`)];
    case "suite2":
      return [lx(`\\lim f(y_n)=${valL(l2)}`)];
    case "existe":
      if (e.variante === "deuxSuites") return [tx("Non : deux suites qui tendent vers 0 donnent "), lx(valL(l1)), tx(" et "), lx(valL(l2)), tx(".")];
      return e.existe ? [tx("Oui : "), lx(`\\lim\\limits_{x\\to ${e.a}}f(x)=${valL(l1)}`), tx(".")] : [tx("Non : la limite à gauche et la limite à droite sont différentes.")];
    case "asymptote": {
      const v = verdictAsymptote(e);
      if (v === "une") return [tx("Une seule : "), lx(`y=${valL(l1)}`), tx(", en "), lx("+\\infty"), tx(" et en "), lx("-\\infty"), tx(".")];
      if (v === "deux") return [lx(`y=${valL(l1)}`), tx(" en "), lx("+\\infty"), tx(" et "), lx(`y=${valL(l2)}`), tx(" en "), lx("-\\infty"), tx(".")];
      return [tx("Aucune : f tend vers l'infini des deux côtés.")];
    }
  }
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  if (p === "asymptote") return "Chaque limite finie, d'un côté, donne une asymptote horizontale de ce côté.";
  if (e.variante === "deuxSuites") return "Une limite qui existe est la même pour toutes les suites qui tendent vers 0.";
  return "La limite existe quand les deux côtés donnent la même limite.";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  if (e.variante === "deuxSuites") return [...reponse(e, "suite1"), tx(" ; "), ...reponse(e, "suite2"), tx(" ; la limite en 0 n'existe pas.")];
  if (e.variante === "infini") return [...reponse(e, "image"), tx(" ; "), ...reponse(e, "plusInfini"), tx(" ; "), ...reponse(e, "moinsInfini"), tx(" ; "), ...reponse(e, "asymptote")];
  return [...reponse(e, "image"), tx(" ; "), ...reponse(e, "gauche"), tx(" ; "), ...reponse(e, "droite"), tx(" ; "), ...reponse(e, "existe")];
}
