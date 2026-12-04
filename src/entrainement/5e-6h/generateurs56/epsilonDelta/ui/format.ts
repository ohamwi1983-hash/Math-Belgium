import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { latexF } from "../../../commun56/fraction56";
import type { Fr56 } from "../../../commun56/fraction56";
import { nbL } from "../../../commun56/lecture56";
import { polyL } from "../../communRbarre56/ecriture";
import type { ExerciceED } from "../index";
import { signeInfini } from "../index";

/**
 * Couche C — textes de `56gen68` « Définition ε–δ » : consignes, énoncés de la définition, aides à deux
 * niveaux (définition du cours, puis posée pour l'instance ; jamais la réponse), réponses. Source unique de
 * l'écran, du corrigé et du papier. Renvois « (cours, point 5) ».
 */

type E = ExerciceED;
export type PhaseED = "definition" | "majorer" | "seuilNum" | "seuilFormule";
type P = PhaseED;

export const COURS = "(cours, point 5)";

export const phases = (_e: E): P[] => ["definition", "majorer", "seuilNum", "seuilFormule"];
export const estChoix = (_e: E, p: P): boolean => p === "definition";

/* --- écritures ------------------------------------------------------------------------------- */

export const xMoinsA = (a: number): string => (a === 0 ? "x" : a > 0 ? `x-${a}` : `x+${-a}`);
export const fMoinsB = (b: number): string => (b === 0 ? "f(x)" : b > 0 ? `f(x)-${b}` : `f(x)+${-b}`);
/** Nombre rationnel : décimal s'il s'écrit avec au plus 7 décimales, sinon fraction. */
export function nombreL(q: Fr56): string {
  let d = q.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1 && q.d <= 1e7 ? nbL(q.n / q.d, 7) : latexF(q);
}
/** Lettre de la marge : ε, ou B pour une limite infinie. */
export const margeL = (e: E): string => (e.variante === "infinie" ? "B" : "\\varepsilon");
/** Lettre cherchée : δ, ou r à l'infini. */
export const seuilLettre = (e: E): string => (e.variante === "infini" ? "r" : "\\delta");
export const seuilMot = (e: E): string => (e.variante === "infini" ? "r" : "δ");

export function fL(e: E): string {
  const k = Math.abs(e.m);
  const coef = k === 1 ? "" : `${k}`;
  switch (e.variante) {
    case "affine":
      return polyL([e.m, e.p]);
    case "oscillante": {
      const terme = `${coef}(${xMoinsA(e.a)})\\,\\${e.trig}\\left(\\dfrac{1}{${xMoinsA(e.a)}}\\right)`;
      return e.b === 0 ? `${e.m < 0 ? "-" : ""}${terme}` : `${e.b}${e.m < 0 ? "-" : "+"}${terme}`;
    }
    case "infinie":
      return `${e.m < 0 ? "-" : ""}\\dfrac{${k}}{${xMoinsA(e.a)}}`;
    case "infini":
      return e.b === 0 ? `${e.m < 0 ? "-" : ""}\\dfrac{${k}}{x}` : `${e.b}${e.m < 0 ? "-" : "+"}\\dfrac{${k}}{x}`;
  }
}
/** « x\to 2 », « x\to 2^- », « x\to +\infty ». */
export function tendL(e: E): string {
  if (e.variante === "infini") return e.cote > 0 ? "x\\to +\\infty" : "x\\to -\\infty";
  if (e.variante === "infinie") return `x\\to ${e.a}^${e.cote < 0 ? "-" : "+"}`;
  return `x\\to ${e.a}`;
}
export function limiteL(e: E): string {
  const L = e.variante === "infinie" ? (signeInfini(e) > 0 ? "+\\infty" : "-\\infty") : `${e.b}`;
  return `\\lim\\limits_{${tendL(e)}}f(x)=${L}`;
}
/** L'écart majoré : « |f(x)-3| », « |f(x)| ». */
export const ecartL = (e: E): string => (e.variante === "infinie" ? "|f(x)|" : `|${fMoinsB(e.b)}|`);
/** Forme de l'écart avec k : « k\,|x-2| », « \dfrac{k}{|x-2|} », « \dfrac{k}{|x|} ». */
export function formeEcartL(e: E, k: string): string {
  if (e.variante === "infinie") return `\\dfrac{${k}}{|${xMoinsA(e.a)}|}`;
  if (e.variante === "infini") return `\\dfrac{${k}}{|x|}`;
  return `${k}\\,|${xMoinsA(e.a)}|`;
}
/** Formule attendue : « \dfrac{\varepsilon}{4} », « \dfrac{3}{B} », « \dfrac{5}{\varepsilon} ». */
export function formuleL(e: E): string {
  if (e.variante === "infinie" || e.variante === "infini") return `\\dfrac{${e.k}}{${margeL(e)}}`;
  return `\\dfrac{\\varepsilon}{${e.k}}`;
}

/* --- consignes ------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère "), lx(`{f(x)=${fL(e)}}`), tx(" et on veut prouver que "), lx(limiteL(e)), tx(" avec la définition du cours.")];
}

export function libelle(e: E, p: P): string {
  return { definition: "La définition", majorer: "La constante k de l'écart", seuilNum: `${seuilMot(e)} pour une marge donnée`, seuilFormule: `${seuilMot(e)} en fonction de ${e.variante === "infinie" ? "B" : "ε"}` }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "definition":
      return [tx("Quel énoncé traduit "), lx(limiteL(e)), tx(" ?")];
    case "majorer":
      if (e.variante === "oscillante") return [tx("Pour tout "), lx(`x\\neq ${e.a}`), tx(", l'écart vérifie "), lx(`${ecartL(e)}\\leq ${formeEcartL(e, "k")}`), tx(". Quel est le plus petit nombre k qui convient ?")];
      if (e.variante === "infinie") return [tx("Pour tout "), lx(`x\\neq ${e.a}`), tx(", écris "), lx("|f(x)|"), tx(" sous la forme "), lx(`${ecartL(e)}=${formeEcartL(e, "k")}`), tx(". Combien vaut k ?")];
      return [tx(`Pour tout x ${e.variante === "affine" ? "réel" : "non nul"}, écris l'écart sous la forme `), lx(`${ecartL(e)}=${formeEcartL(e, "k")}`), tx(". Combien vaut k ?")];
    case "seuilNum":
      if (e.variante === "infinie") return [tx("Pour "), lx(`B=${nombreL(e.marge)}`), tx(", donne un nombre "), lx("\\delta>0"), tx(" qui convient.")];
      if (e.variante === "infini") return [tx("Pour "), lx(`\\varepsilon=${nombreL(e.marge)}`), tx(", donne un nombre "), lx("r>0"), tx(" qui convient.")];
      return [tx("Pour "), lx(`\\varepsilon=${nombreL(e.marge)}`), tx(", donne un nombre "), lx("\\delta>0"), tx(" qui convient.")];
    case "seuilFormule":
      return [tx("Donne maintenant "), lx(seuilLettre(e)), tx(" en fonction de "), lx(margeL(e)), tx(" : une formule qui marche pour tout "), lx(`${margeL(e)}>0`), tx(".")];
  }
}

/* --- modes ----------------------------------------------------------------------------------- */

export function mode(e: E, p: P): ModeEcran {
  if (p === "definition") return { type: "choix", options: e.options.map((o) => ({ id: o.id, fragments: [lx(o.latex)] })) };
  if (p === "majorer") return { type: "champs", champs: [{ label: "k", labelLatex: "k=", placeholder: "un nombre positif" }] };
  if (p === "seuilNum") {
    const r = e.variante === "infini";
    return { type: "champs", champs: [{ label: r ? "r" : "δ", labelLatex: r ? "r=" : "\\delta=", placeholder: "un nombre strictement positif" }] };
  }
  const champ: ChampEcran = {
    label: e.variante === "infini" ? "r en fonction de ε" : e.variante === "infinie" ? "δ en fonction de B" : "δ en fonction de ε",
    labelLatex: `${seuilLettre(e)}=`,
    placeholder: e.variante === "infinie" ? "une formule avec B" : "une formule avec ε",
    apercuLatex: apercuFormule(e),
    raccourcis: e.variante === "infinie" ? [{ libelle: "B", texte: "B" }] : [{ libelle: "ε", texte: "ε" }],
  };
  return { type: "champs", champs: [champ] };
}

/** Aperçu KaTeX léger d'une formule tapée (« ε/4 » → ε sur 4). */
function apercuFormule(_e: E) {
  return (texte: string): string | null => {
    const s = texte.trim().replace(/^.*[=≤]/, "").trim();
    if (s === "" || /[^0-9a-zA-Zεϵ .,+\-−–—*/()]/.test(s)) return null;
    const m = /^\s*([^/]+)\/\s*([^/]+)\s*$/.exec(s);
    const lettre = (u: string) => u.replace(/epsilon|eps|ε|ϵ/gi, "\\varepsilon ").replace(/[−–—]/g, "-").replace(/\*/g, "\\cdot ").replace(/,/g, "{,}").trim();
    return m ? `\\dfrac{${lettre(m[1])}}{${lettre(m[2])}}` : lettre(s);
  };
}

export const bonneOption = (_e: E, p: P): string => (p === "definition" ? "bonne" : "");

/* --- aides ----------------------------------------------------------------------------------- */

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "definition":
      if (e.variante === "infinie") return { texte: [tx(`On impose d'abord un seuil B aussi grand qu'on veut (« pour tout B > 0 »). On répond par une distance δ (« il existe δ > 0 ») : tout x assez proche de a, du bon côté, donne f(x) au-delà du seuil ${COURS}.`)] };
      if (e.variante === "infini") return { texte: [tx(`On impose d'abord une marge ε (« pour tout ε > 0 »). On répond par un nombre r (« il existe r > 0 ») : tout x au-delà de r donne f(x) à moins de ε de b ${COURS}.`)] };
      return { texte: [tx(`On impose d'abord une marge ε autour de b (« pour tout ε > 0 »). On répond par une distance δ autour de a (« il existe δ > 0 ») ${COURS}.`)], latex: "\\forall\\varepsilon>0,\\ \\exists\\delta>0:\\ |x-a|<\\delta\\ \\Longrightarrow\\ |f(x)-b|<\\varepsilon" };
    case "majorer":
      if (e.variante === "oscillante") return { texte: [tx(`Le ${e.trig === "sin" ? "sinus" : "cosinus"} est toujours compris entre −1 et 1 : sa valeur absolue est au plus 1.`)] };
      return { texte: [tx("Remplace f(x) par son expression, puis écris l'écart le plus simplement possible.")] };
    case "seuilNum":
      if (e.variante === "infinie") return { texte: [tx("Plus x est proche de a, plus |f(x)| est grand. Cherche jusqu'où on peut s'éloigner de a en gardant |f(x)| > B. Tout δ plus petit convient aussi.")] };
      if (e.variante === "infini") return { texte: [tx("Plus x est grand en valeur absolue, plus l'écart est petit. Cherche à partir d'où l'écart devient plus petit que ε. Tout r plus grand convient aussi.")] };
      return { texte: [tx(`Si |x − a| < δ, alors l'écart est plus petit que k fois δ. Il suffit donc que k·δ ≤ ε ${COURS}. Tout δ plus petit convient aussi.`)] };
    case "seuilFormule":
      return { texte: [tx("Refais le même calcul qu'à l'écran précédent, mais avec une marge quelconque, notée par sa lettre.")] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "definition":
      return { texte: [tx(e.variante === "infinie" ? "Ici, la limite est infinie et on s'approche d'un seul côté : regarde le signe de f(x) et l'intervalle où se trouve x." : e.variante === "infini" ? "Ici, x part vers l'infini : la condition porte sur x lui-même, pas sur une distance à a." : "Cherche l'énoncé qui commence par « pour tout ε » et dont la condition porte d'abord sur x.")] };
    case "majorer":
      if (e.variante === "affine") return { texte: [tx("Ici, "), lx(`${fMoinsB(e.b)}=${polyL([e.m, e.p - e.b])}`), tx(" : mets le coefficient de x en évidence.")] };
      if (e.variante === "oscillante") return { texte: [tx("Ici, "), lx(`${ecartL(e)}=${Math.abs(e.m)}\\,|${xMoinsA(e.a)}|\\cdot\\left|\\${e.trig}\\left(\\dfrac{1}{${xMoinsA(e.a)}}\\right)\\right|`), tx(".")] };
      if (e.variante === "infinie") return { texte: [tx("Ici, la valeur absolue d'un quotient est le quotient des valeurs absolues.")] };
      return { texte: [tx("Ici, "), lx(`${fMoinsB(e.b)}=${e.m < 0 ? "-" : ""}\\dfrac{${e.k}}{x}`), tx(".")] };
    case "seuilNum":
      if (e.variante === "infinie") return { texte: [tx("Ici, si "), lx(`|${xMoinsA(e.a)}|<\\delta`), tx(", alors "), lx(`|f(x)|>\\dfrac{${e.k}}{\\delta}`), tx(" : résous "), lx(`\\dfrac{${e.k}}{\\delta}\\geq ${nombreL(e.marge)}`), tx(".")] };
      if (e.variante === "infini") return { texte: [tx("Ici, si "), lx("|x|>r"), tx(", alors "), lx(`${ecartL(e)}<\\dfrac{${e.k}}{r}`), tx(" : résous "), lx(`\\dfrac{${e.k}}{r}\\leq ${nombreL(e.marge)}`), tx(".")] };
      return { texte: [tx("Ici, résous "), lx(`${e.k}\\,\\delta\\leq ${nombreL(e.marge)}`), tx(".")] };
    case "seuilFormule":
      if (e.variante === "infinie") return { texte: [tx("Ici, résous "), lx(`\\dfrac{${e.k}}{\\delta}\\geq B`), tx(" en isolant δ.")] };
      if (e.variante === "infini") return { texte: [tx("Ici, résous "), lx(`\\dfrac{${e.k}}{r}\\leq\\varepsilon`), tx(" en isolant r.")] };
      return { texte: [tx("Ici, résous "), lx(`${e.k}\\,\\delta\\leq\\varepsilon`), tx(" en isolant δ.")] };
  }
}

export function messageIllisible(e: E, p: P): string {
  if (p === "definition") return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
  if (p === "seuilFormule") return `Écris une formule avec la lettre ${e.variante === "infinie" ? "B" : "ε"} (bouton sous le champ), comme ${e.variante === "infinie" ? "B" : "ε"} divisé par un nombre, ou un nombre divisé par ${e.variante === "infinie" ? "B" : "ε"}. Cette saisie ne compte pas comme une tentative.`;
  return "Écris un nombre : entier, décimal à virgule ou fraction. Cette saisie ne compte pas comme une tentative.";
}

/* --- réponses -------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  const bonne = e.options.find((o) => o.id === "bonne")!;
  switch (p) {
    case "definition":
      return [lx(bonne.latex)];
    case "majorer":
      return [lx(e.variante === "oscillante" ? `${ecartL(e)}\\leq ${formeEcartL(e, `${e.k}`)}` : `${ecartL(e)}=${formeEcartL(e, `${e.k}`)}`), tx(" : "), lx(`k=${e.k}`), tx(".")];
    case "seuilNum":
      return e.variante === "infini"
        ? [lx(`r=${nombreL(e.seuil)}`), tx(" (ou tout nombre plus grand).")]
        : [lx(`\\delta=${nombreL(e.seuil)}`), tx(" (ou tout nombre strictement positif plus petit).")];
    case "seuilFormule":
      return e.variante === "infini" ? [lx(`r=${formuleL(e)}`), tx(" (ou toute formule plus grande).")] : [lx(`\\delta=${formuleL(e)}`), tx(" (ou toute formule positive plus petite).")];
  }
}

export const recap = reponse;

export function explicationChoix(e: E, _p: P): string {
  return e.variante === "infinie" ? "« Pour tout B > 0, il existe δ > 0 » : le seuil est imposé, on répond par une distance, d'un seul côté." : e.variante === "infini" ? "« Pour tout ε > 0, il existe r > 0 » : la marge est imposée, on répond par un seuil sur x." : "« Pour tout ε > 0, il existe δ > 0 » : la marge est imposée, on répond par une distance.";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  return [...reponse(e, "majorer").slice(0, 1), tx(" ; "), ...reponse(e, "seuilNum").slice(0, 1), tx(" ; "), ...reponse(e, "seuilFormule").slice(0, 1), tx(e.variante === "infini" ? " (tout r plus grand convient)." : " (tout δ plus petit convient).")];
}
