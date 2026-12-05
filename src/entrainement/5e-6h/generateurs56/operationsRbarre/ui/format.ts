import { MESSAGES_56 } from "../../../commun56/messages56";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { limL, limLP } from "../../communRbarre56";
import type { Lim } from "../../communRbarre56";
import { monomeL, moinsL, plusL, polyL, pointL } from "../../communRbarre56/ecriture";
import type { ExerciceOperation, ExerciceOR, ExerciceTechnique, Forme, FormeFI, Operation, Technique } from "../index";

/**
 * Couche C — textes de `56gen70` « Opérations dans ℝ̄ et formes indéterminées » : écritures, consignes,
 * options, aides à deux niveaux (règle du cours, puis posée pour l'instance ; jamais la réponse),
 * réponses. Source unique de l'écran, du corrigé et du papier. Renvois « (cours, point 7) ».
 */

type E = ExerciceOR;
export type PhaseOR = "nature" | "resultat" | "forme" | "technique" | "limite";
type P = PhaseOR;

export const COURS = "(cours, point 7)";

export function phases(e: E): P[] {
  return e.variante === "technique" ? ["forme", "technique", "limite"] : ["nature", "resultat"];
}

export function estChoix(e: E, p: P): boolean {
  if (p === "nature" || p === "forme" || p === "technique") return true;
  if (p === "resultat") return e.variante !== "technique" && e.resultat.fi;
  return false;
}

/* --- écritures ------------------------------------------------------------------------------- */

/** « f(x)+g(x) », « f(x)\cdot g(x) », « \dfrac{f(x)}{g(x)} ». */
export function operationL(op: Operation): string {
  return op === "somme" ? "f(x)+g(x)" : op === "produit" ? "f(x)\\cdot g(x)" : "\\dfrac{f(x)}{g(x)}";
}
const lim = (e: ExerciceOperation) => `\\lim\\limits_{x\\to ${e.pointL}}`;
/** « \lim (f(x)+g(x)) ». */
export function limOperationL(e: ExerciceOperation): string {
  return e.variante === "quotient" ? `${lim(e)}${operationL("quotient")}` : `${lim(e)}\\big(${operationL(e.variante)}\\big)`;
}
/** Forme obtenue en remplaçant par les limites : « « 3+(+\infty) » ». */
export function substitueL(e: ExerciceOperation): string {
  const a = limL(e.f);
  const b = limLP(e.g);
  const corps = e.variante === "somme" ? `${a}+${b}` : e.variante === "produit" ? `${limLP(e.f)}\\cdot ${b}` : `\\dfrac{${a}}{${limL(e.g)}}`;
  return `${corps}`;
}
export const FORMES_L: Record<FormeFI, string> = {
  infMoinsInf: "\\infty-\\infty",
  zeroFoisInf: "0\\cdot\\infty",
  infSurInf: "\\dfrac{\\infty}{\\infty}",
  zeroSurZero: "\\dfrac{0}{0}",
};
export const NOMS_FORMES: Record<Forme, string> = {
  infMoinsInf: "« ∞ − ∞ »",
  zeroFoisInf: "« 0 · ∞ »",
  infSurInf: "« ∞ sur ∞ »",
  zeroSurZero: "« 0 sur 0 »",
  aucune: "aucune forme indéterminée",
};
export const NOMS_TECHNIQUES: Record<Technique, string> = {
  direct: "Calculer directement (remplacer x par la valeur)",
  factoriser: "Factoriser et simplifier",
  dominant: "Mettre le terme de plus haut degré en évidence",
  conjugue: "Multiplier par l'expression conjuguée",
};

/** Expression de la variante « technique ». */
export function expressionL(e: ExerciceTechnique): string {
  const c = e.c;
  switch (e.gabarit) {
    case "differenceCarres":
      return `\\dfrac{x^2-${c[0] * c[0]}}{${moinsL(c[0])}}`;
    case "deuxFacteurs": {
      const [a, b, cc] = c;
      return `\\dfrac{${polyL([1, b - a, -a * b])}}{${polyL([1, cc - a, -a * cc])}}`;
    }
    case "dominantQuotient":
      return `\\dfrac{${polyL([c[0], c[1], c[2]])}}{${polyL([c[3], 0, c[4]])}}`;
    case "dominantZero":
      return `\\dfrac{${polyL([c[0], c[1]])}}{${polyL([c[2], 0, c[3]])}}`;
    case "polynome":
      return `${monomeL(c[0], c[1])}${c[2] < 0 ? "" : "+"}${monomeL(c[2], c[3])}`;
    case "conjugueRacine":
      return `\\sqrt{x+${c[0]}}-\\sqrt{x}`;
    case "conjugueX":
      return `\\sqrt{${polyL([1, c[0], 0])}}-x`;
    case "zeroFoisInfini":
      return `(${moinsL(c[0])})\\cdot\\dfrac{${c[1]}}{x^2-${c[0] * c[0]}}`;
    case "directQuotient":
      return `\\dfrac{${polyL([c[0], c[1]])}}{${plusL(c[2])}}`;
    case "directPole":
      return `\\dfrac{${c[1]}}{(${moinsL(c[0])})^2}`;
  }
}
export const limTechL = (e: ExerciceTechnique): string => `\\lim\\limits_{x\\to ${pointL(e.a, e.sens)}}`;

/* --- consignes ------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "technique") return [tx("On cherche la limite "), lx(`${limTechL(e)}\\left(${expressionL(e)}\\right)`), tx(".")];
  return [tx("On sait que "), lx(`{${lim(e)}f(x)=${limL(e.f)}}`), tx(" et que "), lx(`{${lim(e)}g(x)=${limL(e.g)}}`), tx(".")];
}

export function libelle(_e: E, p: P): string {
  return { nature: "Calcul direct ou forme indéterminée ?", resultat: "La limite", forme: "Forme obtenue", technique: "Technique", limite: "La limite" }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "nature":
      if (e.variante === "technique") return [];
      return [tx("La limite "), lx(limOperationL(e)), tx(" se calcule-t-elle directement avec les règles du cours, ou est-ce une forme indéterminée ?")];
    case "resultat":
      if (e.variante === "technique") return [];
      return e.resultat.fi ? [tx("C'est une forme indéterminée. Que peux-tu dire de cette limite ?")] : [tx("Calcule "), lx(limOperationL(e)), tx(".")];
    case "forme":
      return [tx("Remplace chaque morceau de l'expression par sa limite. Quelle forme obtiens-tu ?")];
    case "technique":
      return [tx("Quelle technique du cours permet de calculer cette limite ?")];
    case "limite":
      return [tx("Calcule cette limite.")];
  }
}

/* --- modes ----------------------------------------------------------------------------------- */

const OPTIONS_NATURE: OptionEcran[] = [
  { id: "directe", fragments: [tx("Elle se calcule directement avec les règles du cours.")] },
  { id: "fi", fragments: [tx("C'est une forme indéterminée.")] },
];
const OPTIONS_FI: OptionEcran[] = [
  { id: "zero", fragments: [tx("Elle vaut toujours 0.")] },
  { id: "un", fragments: [tx("Elle vaut toujours 1.")] },
  { id: "nexiste", fragments: [tx("Elle n'existe jamais.")] },
  { id: "lever", fragments: [tx("On ne peut pas conclure avec ces seules limites : il faut transformer les expressions de f et de g.")] },
];
const OPTIONS_FORME: OptionEcran[] = [
  { id: "infMoinsInf", fragments: [lx(FORMES_L.infMoinsInf)] },
  { id: "zeroFoisInf", fragments: [lx(FORMES_L.zeroFoisInf)] },
  { id: "infSurInf", fragments: [lx(FORMES_L.infSurInf)] },
  { id: "zeroSurZero", fragments: [lx(FORMES_L.zeroSurZero)] },
  { id: "aucune", fragments: [tx("Aucune forme indéterminée")] },
];
const OPTIONS_TECHNIQUE: OptionEcran[] = (["direct", "factoriser", "dominant", "conjugue"] as Technique[]).map((t) => ({ id: t, fragments: [tx(NOMS_TECHNIQUES[t])] }));

/** Champ de limite (lot 2 de la saisie) : étiquette complète en KaTeX, limite finie tapée, ±∞ par boutons (5gen20). */
function champLimite(e: E): ChampEcran {
  const labelLatex = e.variante === "technique" ? `${limTechL(e)}\\left(${expressionL(e)}\\right)=` : `${limOperationL(e)}=`;
  return { label: "Limite", labelLatex, placeholder: "ex : 2,5", saisie: { type: "limite" } };
}

export function mode(e: E, p: P): ModeEcran {
  if (p === "nature") return { type: "choix", options: OPTIONS_NATURE };
  if (p === "forme") return { type: "choix", options: OPTIONS_FORME };
  if (p === "technique") return { type: "choix", options: OPTIONS_TECHNIQUE };
  if (p === "resultat" && estChoix(e, p)) return { type: "choix", options: OPTIONS_FI };
  return { type: "champs", champs: [champLimite(e)] };
}

export function bonneOption(e: E, p: P): string {
  if (e.variante === "technique") return p === "forme" ? e.forme : p === "technique" ? e.technique : "";
  if (p === "nature") return e.resultat.fi ? "fi" : "directe";
  if (p === "resultat" && e.resultat.fi) return "lever";
  return "";
}

/** Limite attendue (écrans à champ). */
export function limiteAttendue(e: E): Lim | null {
  if (e.variante === "technique") return e.limite;
  return e.resultat.fi ? null : e.resultat.lim;
}

/* --- aides ----------------------------------------------------------------------------------- */

const LES_QUATRE = "+\\infty-\\infty\\qquad 0\\cdot\\infty\\qquad \\dfrac{\\infty}{\\infty}\\qquad \\dfrac{0}{0}";

/** « Phrase (cours, point 7). » */
export const avecCours = (phrase: string): string => `${phrase.replace(/\.$/, "")} ${COURS}.`;

/** Règle du cours qui s'applique à une opération dont le résultat est connu. */
export function regle(e: ExerciceOperation): string {
  const { f, g } = e;
  switch (e.variante) {
    case "somme":
      if (f.t === "inf" && g.t === "inf") return "Deux infinis de même signe s'ajoutent : le résultat est cet infini.";
      if (f.t === "inf" || g.t === "inf") return "Un réel plus un infini donne cet infini.";
      return "Deux limites réelles : la limite de la somme est la somme des limites.";
    case "produit":
      if (f.t === "inf" || g.t === "inf") return "Un infini fois un réel non nul (ou fois un infini) donne un infini ; son signe suit la règle des signes.";
      if (f.t === "0" || g.t === "0") return "0 fois un réel donne 0.";
      return "Deux limites réelles : la limite du produit est le produit des limites.";
    case "quotient":
      if (g.t === "inf") return "Un réel (ou 0) divisé par un infini donne 0.";
      if (g.t === "0") return "Un réel non nul (ou un infini) divisé par 0⁺ ou par 0⁻ donne un infini ; son signe suit la règle des signes.";
      if (f.t === "inf") return "Un infini divisé par un réel non nul donne un infini ; son signe suit la règle des signes.";
      if (f.t === "0") return "0 divisé par un réel non nul donne 0.";
      return "Deux limites réelles, celle du bas non nulle : la limite du quotient est le quotient des limites.";
  }
}

/** Deux exemples qui donnent deux résultats différents pour la forme indéterminée. */
export function exemplesFI(forme: FormeFI): { point: string; lignes: [string, string][] } {
  switch (forme) {
    case "infMoinsInf":
      return { point: "+\\infty", lignes: [["(x+1)+(-x)", "1"], ["2x+(-x)", "x"]] };
    case "zeroFoisInf":
      return { point: "+\\infty", lignes: [["\\dfrac{1}{x}\\cdot x", "1"], ["\\dfrac{1}{x^2}\\cdot x", "\\dfrac{1}{x}"]] };
    case "infSurInf":
      return { point: "+\\infty", lignes: [["\\dfrac{x}{x}", "1"], ["\\dfrac{x^2}{x}", "x"]] };
    case "zeroSurZero":
      return { point: "0", lignes: [["\\dfrac{x}{x}", "1"], ["\\dfrac{x^2}{x}", "x"]] };
  }
}
const LIMITES_EXEMPLES: Record<FormeFI, [string, string]> = {
  infMoinsInf: ["1", "+\\infty"],
  zeroFoisInf: ["1", "0"],
  infSurInf: ["1", "+\\infty"],
  zeroSurZero: ["1", "0"],
};
export const limitesExemples = (forme: FormeFI): [string, string] => LIMITES_EXEMPLES[forme];

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "nature":
      return { texte: [tx(`Le cours range quatre formes indéterminées ${COURS}. Tout le reste se calcule avec les tableaux de la somme, du produit et du quotient :`)], latex: LES_QUATRE };
    case "resultat":
      if (e.variante === "technique") return { texte: [] };
      if (e.resultat.fi) return { texte: [tx("« Indéterminée » ne veut pas dire « pas de limite ». Cela veut dire : connaître les limites de f et de g ne suffit pas.")] };
      return { texte: [tx(avecCours(regle(e)))] };
    case "forme":
      return { texte: [tx(`Calcule séparément la limite de chaque morceau (numérateur, dénominateur, ou chaque terme), sans rien simplifier. Les quatre formes indéterminées du cours ${COURS} :`)], latex: LES_QUATRE };
    case "technique":
      return { texte: [tx(`En un réel, une forme 0 sur 0 cache un facteur commun : on factorise. À l'infini, on met le terme de plus haut degré en évidence. Une différence de racines carrées : expression conjuguée. Sans forme indéterminée : on calcule directement ${COURS}.`)] };
    case "limite":
      return { texte: [tx("Applique la technique choisie, puis remplace x par la valeur (ou fais tendre x vers l'infini) dans l'expression transformée.")] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  if (e.variante !== "technique") {
    if (p === "nature") return { texte: [tx("Ici, remplace chaque fonction par sa limite : "), lx(substitueL(e)), tx(". Est-ce une des quatre formes ?")] };
    if (p === "resultat") {
      if (e.resultat.fi) {
        const ex = exemplesFI(e.resultat.forme);
        return { texte: [tx("Compare deux exemples qui donnent cette même forme en "), lx(ex.point), tx(" : "), lx(ex.lignes[0][0]), tx(" et "), lx(ex.lignes[1][0]), tx(". Ont-ils la même limite ?")] };
      }
      return { texte: [tx("Ici : "), lx(substitueL(e)), tx(".")] };
    }
    return null;
  }
  switch (p) {
    case "forme":
      return { texte: [tx("Ici, la limite de chaque morceau : "), lx(morceauxL(e)), tx(".")] };
    case "technique":
      return { texte: [tx(e.sens !== 0 ? "Ici, x tend vers l'infini." : "Ici, x tend vers un réel."), tx(e.gabarit === "conjugueRacine" || e.gabarit === "conjugueX" ? " L'expression contient une racine carrée." : e.forme === "aucune" ? " Regarde si le dénominateur tend vers 0." : "")] };
    case "limite":
      return { texte: [tx("Ici, après transformation : "), lx(transformeeL(e)), tx(".")] };
    default:
      return null;
  }
}

/** Limites des morceaux de l'expression « technique » (aide 2 et corrigé). */
export function morceauxL(e: ExerciceTechnique): string {
  const c = e.c;
  const L = limTechL(e);
  const inf = (s: number) => (s > 0 ? "+\\infty" : "-\\infty");
  switch (e.gabarit) {
    case "differenceCarres":
      return `${L}(x^2-${c[0] * c[0]})=0,\\ \\ ${L}(${moinsL(c[0])})=0`;
    case "deuxFacteurs": {
      const [a, b, cc] = c;
      return `${L}(${polyL([1, b - a, -a * b])})=0,\\ \\ ${L}(${polyL([1, cc - a, -a * cc])})=0`;
    }
    case "dominantQuotient":
      return `${L}(${polyL([c[0], c[1], c[2]])})=${inf(c[0])},\\ \\ ${L}(${polyL([c[3], 0, c[4]])})=${inf(c[3])}`;
    case "dominantZero":
      return `${L}(${polyL([c[0], c[1]])})=${inf(c[0] * e.sens)},\\ \\ ${L}(${polyL([c[2], 0, c[3]])})=${inf(c[2])}`;
    case "polynome":
      return `${L}${monomeL(c[0], c[1])}=${inf(c[0] * e.sens ** c[1])},\\ \\ ${L}${monomeL(c[2], c[3])}=${inf(c[2] * e.sens ** c[3])}`;
    case "conjugueRacine":
      return `${L}\\sqrt{x+${c[0]}}=+\\infty,\\ \\ ${L}\\sqrt{x}=+\\infty`;
    case "conjugueX":
      return `${L}\\sqrt{${polyL([1, c[0], 0])}}=+\\infty,\\ \\ ${L}x=+\\infty`;
    case "zeroFoisInfini":
      return `${L}(${moinsL(c[0])})=0,\\ \\ ${L}\\left|\\dfrac{${c[1]}}{x^2-${c[0] * c[0]}}\\right|=+\\infty`;
    case "directQuotient":
      return `${L}(${polyL([c[0], c[1]])})=${c[0] * e.a + c[1]},\\ \\ ${L}(${plusL(c[2])})=${e.a + c[2]}`;
    case "directPole":
      return `${L}${c[1]}=${c[1]},\\ \\ ${L}(${moinsL(c[0])})^2=0^+`;
  }
}

/** Expression transformée (aide 2 de l'écran « limite »), sans sa limite. */
export function transformeeL(e: ExerciceTechnique): string {
  const c = e.c;
  const fx = (k: number, corps: string) => `${k < 0 ? "-" : "+"}\\frac{${Math.abs(k)}}{${corps}}`;
  switch (e.gabarit) {
    case "differenceCarres":
      return `\\dfrac{(${moinsL(c[0])})(${plusL(c[0])})}{${moinsL(c[0])}}=${plusL(c[0])}`;
    case "deuxFacteurs":
      return `\\dfrac{(${moinsL(c[0])})(${plusL(c[1])})}{(${moinsL(c[0])})(${plusL(c[2])})}=\\dfrac{${plusL(c[1])}}{${plusL(c[2])}}`;
    case "dominantQuotient":
      return `\\dfrac{x^2\\left(${c[0]}${fx(c[1], "x")}${fx(c[2], "x^2")}\\right)}{x^2\\left(${c[3]}${fx(c[4], "x^2")}\\right)}`;
    case "dominantZero":
      return `\\dfrac{x\\left(${c[0]}${fx(c[1], "x")}\\right)}{x^2\\left(${c[2]}${fx(c[3], "x^2")}\\right)}=\\dfrac{${c[0]}${fx(c[1], "x")}}{x\\left(${c[2]}${fx(c[3], "x^2")}\\right)}`;
    case "polynome":
      return `x^{${c[1]}}\\left(${c[0]}${fx(c[2], c[1] - c[3] === 1 ? "x" : `x^{${c[1] - c[3]}}`)}\\right)`;
    case "conjugueRacine":
      return `\\dfrac{(x+${c[0]})-x}{\\sqrt{x+${c[0]}}+\\sqrt{x}}=\\dfrac{${c[0]}}{\\sqrt{x+${c[0]}}+\\sqrt{x}}`;
    case "conjugueX":
      return `\\dfrac{(${polyL([1, c[0], 0])})-x^2}{\\sqrt{${polyL([1, c[0], 0])}}+x}=\\dfrac{${monomeL(c[0], 1)}}{\\sqrt{${polyL([1, c[0], 0])}}+x}`;
    case "zeroFoisInfini":
      return `\\dfrac{${c[1]}(${moinsL(c[0])})}{(${moinsL(c[0])})(${plusL(c[0])})}=\\dfrac{${c[1]}}{${plusL(c[0])}}`;
    case "directQuotient":
      return `\\dfrac{${c[0] === 1 ? "" : c[0] === -1 ? "-" : `${c[0]}\\cdot `}${e.a < 0 ? `(${e.a})` : e.a}${c[1] < 0 ? "" : "+"}${c[1]}}{${e.a}${c[2] < 0 ? "" : "+"}${c[2]}}`;
    case "directPole":
      return `\\dfrac{${c[1]}}{0^+}`;
  }
}

export function messageIllisible(e: E, p: P): string {
  if (estChoix(e, p)) return "";
  return MESSAGES_56.limite;
}

/* --- réponses -------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  if (e.variante === "technique") {
    if (p === "forme") return e.forme === "aucune" ? [tx("Aucune forme indéterminée.")] : [tx("La forme "), lx(`${FORMES_L[e.forme]}`), tx(".")];
    if (p === "technique") return [tx(`${NOMS_TECHNIQUES[e.technique]}.`)];
    return [lx(`${limTechL(e)}\\left(${expressionL(e)}\\right)=${limL(e.limite)}`)];
  }
  if (p === "nature") return e.resultat.fi ? [tx("C'est une forme indéterminée : "), lx(substitueL(e)), tx(".")] : [tx("Elle se calcule directement : "), lx(substitueL(e)), tx(" est dans le tableau du cours.")];
  if (e.resultat.fi) return [tx("On ne peut pas conclure avec ces seules limites : il faut transformer les expressions.")];
  return [lx(`${limOperationL(e)}=${limL(e.resultat.lim)}`)];
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  if (p === "nature") return "Seules ∞ − ∞, 0 · ∞, ∞ sur ∞ et 0 sur 0 sont des formes indéterminées.";
  if (p === "resultat") return "Une forme indéterminée peut donner n'importe quel résultat : on transforme l'expression pour la lever.";
  if (p === "forme") return "On remplace chaque morceau par sa limite, sans simplifier.";
  return e.variante === "technique" ? `Ici : ${NOMS_TECHNIQUES[e.technique].toLowerCase()}.` : "";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  if (e.variante === "technique") return [tx(e.forme === "aucune" ? "Pas de forme indéterminée ; " : `Forme ${NOMS_FORMES[e.forme]} ; `), tx(`${NOMS_TECHNIQUES[e.technique].toLowerCase()} : `), lx(`${limTechL(e)}\\left(${expressionL(e)}\\right)=${limL(e.limite)}`), tx(".")];
  if (e.resultat.fi) return [tx("Forme indéterminée "), lx(substitueL(e)), tx(" : on ne peut pas conclure sans les expressions de f et de g.")];
  return [lx(`${limOperationL(e)}=${limL(e.resultat.lim)}`), tx(" (calcul direct).")];
}
