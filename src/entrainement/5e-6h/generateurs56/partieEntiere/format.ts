import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { ensembleL } from "../../../5e-4h/moteur5e/ensemblesReels";
import { polyL } from "../communLimitesCalcul/outils";
import type { ExercicePartieEntiere } from "./index";
import { aL, fracL } from "./index";
import { coursPoint, explicationConclusion, optionsConclusion, phraseConclusion } from "../communContinuite";

/**
 * Couche C — textes de `56gen77` « La partie entière » (cours, point 4). Source unique de l'écran, des aides, du corrigé
 * et du papier.
 */

type E = ExercicePartieEntiere;
export type PhasePartieEntiere = "images" | "equation" | "limites" | "conclusion";
export const COURS_4 = coursPoint(4);

export const phasesPartieEntiere = (_e: E): PhasePartieEntiere[] => ["images", "equation", "limites", "conclusion"];

/** Nom de la fonction étudiée en a : E, ou D. */
export const nomF = (e: E) => (e.variante === "E" ? "E" : "D");
/** Argument de l'équation : « x », « 2x-1 », « -x+3 ». */
export const argL = (e: E) => polyL([e.p, e.q]);
export const equationL = (e: E) => `E(${argL(e)})=${e.k}`;
export const solutionL = (e: E) => ensembleL([e.solution]);
export const limL = (e: E, cote: "-" | "+") => `\\lim\\limits_{x\\to ${aL(e)}^{${cote}}}${nomF(e)}(x)`;

export function consigneGenerale(e: E): Frag[] {
  const base: Frag[] = [tx("On note "), lx("E"), tx(" la fonction partie entière : "), lx("E(x)"), tx(" est le plus grand entier inférieur ou égal à "), lx("x"), tx(".")];
  return e.variante === "D" ? [...base, tx(" On pose aussi "), lx("D(x)=x-E(x)"), tx(".")] : base;
}

export function libelle(e: E, p: PhasePartieEntiere): string {
  return { images: "Trois parties entières", equation: "Résoudre une équation", limites: "Limites à gauche et à droite", conclusion: `Continuité de ${nomF(e)}` }[p];
}

export function consigne(e: E, p: PhasePartieEntiere): Frag[] {
  switch (p) {
    case "images":
      return [tx("Calcule ces trois parties entières.")];
    case "equation":
      return [tx("Résous l'équation "), lx(equationL(e)), tx(" : construis l'ensemble de ses solutions.")];
    case "limites":
      return [tx("Détermine la limite à gauche, puis la limite à droite de "), lx(nomF(e)), tx(" en "), lx(aL(e)), tx(".")];
    case "conclusion":
      return [lx(nomF(e)), tx(" est-elle continue en "), lx(aL(e)), tx(" ? Choisis ta réponse.")];
  }
}

export function mode(e: E, p: PhasePartieEntiere): ModeEcran {
  if (p === "equation") return { type: "ensemble", prefixApercu: "S=", avecVide: true };
  if (p === "conclusion") return { type: "choix", options: optionsConclusion(aL(e), nomF(e)) };
  return { type: "champs", champs: champs(e, p) };
}

function champs(e: E, p: PhasePartieEntiere): ChampEcran[] {
  if (p === "images") return e.images.map((im) => ({ label: `E(${im.l})`, labelLatex: `E(${im.l})=`, placeholder: "ex : 47" }));
  return (["-", "+"] as const).map((c) => ({ label: `limite ${c === "-" ? "à gauche" : "à droite"} de ${nomF(e)}`, labelLatex: `${limL(e, c)}=`, placeholder: "ex : 2,5", saisie: { type: "limite", nExistePas: "pas de limite" } }));
}

export const bonneOption = (e: E) => e.verdict;
export const explicationChoix = (e: E) => explicationConclusion(e.verdict, aL(e), nomF(e));

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhasePartieEntiere): AideEcran {
  switch (p) {
    case "images":
      return { texte: [tx(`Définition ${COURS_4} : `), lx("E(x)"), tx(" est le plus grand entier "), lx("n"), tx(" tel que "), lx("n\\leqslant x"), tx(". Encadre "), lx("x"), tx(" entre deux entiers qui se suivent :")], latex: "n\\leqslant x<n+1\\iff E(x)=n" };
    case "equation":
      return { texte: [lx("E(X)=k"), tx(" veut dire que "), lx("X"), tx(" est entre "), lx("k"), tx(" (compris) et "), lx("k+1"), tx(" (non compris) :")], latex: "E(X)=k\\iff k\\leqslant X<k+1" };
    case "limites":
      return e.variante === "E"
        ? { texte: [tx("Le graphique de "), lx("E"), tx(" est un escalier : il est plat entre deux entiers et fait un saut à chaque entier.")] }
        : { texte: [tx("Entre deux entiers "), lx("n"), tx(" et "), lx("n+1"), tx(", "), lx("E(x)=n"), tx(", donc "), lx("D(x)=x-n"), tx(" : une droite qui monte de 0 vers 1, puis retombe à 0.")] };
    case "conclusion":
      return { texte: [tx("Une fonction est continue en "), lx("a"), tx(" si "), lx("a"), tx(" est dans son domaine et si sa limite en "), lx("a"), tx(" existe et vaut l'image de "), lx("a"), tx(".")] };
  }
}

export function aide2(e: E, p: PhasePartieEntiere): AideEcran | null {
  switch (p) {
    case "images":
      return { texte: [tx("Ici, attention au nombre négatif : "), lx(`E(${e.images[1].l})`), tx(" est l'entier juste en dessous de ce nombre, pas celui qu'on lit avant la virgule.")] };
    case "equation":
      if (e.variante === "E") return { texte: [tx("Ici, écris "), lx(`${e.k}\\leqslant x<${e.k + 1}`), tx(" sous la forme d'un intervalle : un crochet fermé, un crochet ouvert.")] };
      return { texte: [tx("Ici, écris "), lx(`${e.k}\\leqslant ${argL(e)}<${e.k + 1}`), tx(", puis isole "), lx("x"), tx(e.p < 0 ? " : en divisant par un nombre négatif, les inégalités changent de sens." : ".")] };
    case "limites":
      return e.aD === 0
        ? { texte: [tx("Ici, "), lx(aL(e)), tx(" est un entier : regarde ce que vaut "), lx("E(x)"), tx(" pour "), lx("x"), tx(" juste avant "), lx(aL(e)), tx(", puis juste après.")] }
        : { texte: [tx("Ici, "), lx(aL(e)), tx(" n'est pas un entier : tout près de "), lx(aL(e)), tx(", "), lx("E(x)"), tx(" garde la même valeur.")] };
    case "conclusion":
      return { texte: [tx("Ici, relis tes deux limites : sont-elles égales ? Si oui, valent-elles "), lx(`${nomF(e)}(${aL(e)})`), tx(" ?")] };
  }
}

export function messageIllisible(_e: E, p: PhasePartieEntiere): string {
  if (p === "images") return MESSAGES_56.entier;
  if (p === "limites") return MESSAGES_56.limiteExiste;
  if (p === "equation") return "Ensemble non reconnu : construis-le avec les boutons, chaque borne comme un nombre, par exemple −3 ou 5/2. Cette saisie ne compte pas comme une tentative.";
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhasePartieEntiere): Frag[] {
  switch (p) {
    case "images":
      return e.images.flatMap((im, i) => [...(i ? [tx(" ; ")] : []), lx(`E(${im.l})=${im.e}`)]);
    case "equation":
      return [lx(`S=${solutionL(e)}`)];
    case "limites":
      return [lx(`${limL(e, "-")}=${fracL(e.gauche)}`), tx(" et "), lx(`${limL(e, "+")}=${fracL(e.droite)}`)];
    case "conclusion":
      return phraseConclusion(e.verdict, aL(e), nomF(e));
  }
}

export const recap = reponse;
