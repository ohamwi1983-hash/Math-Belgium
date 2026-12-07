import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { aideSaisie, lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { AIDE_SAISIE_EXPRESSION, MESSAGE_EXPRESSION, coursPoint } from "../communApplicationsDerivees";
import type { ExerciceHospital } from "./index";
import { limH } from "./index";

/**
 * Couche C — textes de `56gen106` « Règle de L'Hospital » (cours, point 12). Source unique de l'écran, des aides, du
 * corrigé et du papier. Limites comme 5gen20 (limite finie tapée, ±∞ et « la limite n'existe pas » par boutons).
 */

type E = ExerciceHospital;
export type PhaseHospital = "forme" | "derivees" | "derivees2" | "limite" | "cotes" | "limitesNumDen";
export const COURS_12 = coursPoint(12);
/** Puces fixes : le piège a trois écrans, la règle appliquée deux fois en a quatre. */
export const NOMBRE_PUCES = 4;

export function phasesHospital(e: E): PhaseHospital[] {
  const fin: PhaseHospital = e.final === "cotes" ? "cotes" : "limite";
  if (e.piege) return ["forme", "limitesNumDen", fin];
  if (e.variante === "deuxFois") return ["forme", "derivees", "derivees2", fin];
  return ["forme", "derivees", fin];
}

/** « \lim_{x→a} f(x)/g(x) » écrit avec le quotient de l'énoncé. */
export const limiteEnonceL = (e: E) => limH(e.ptL, `\\dfrac{${e.numL}}{${e.denL}}`);
const limQ = (e: E, cote: "" | "-" | "+" = "") => limH(e.ptL, "\\dfrac{f(x)}{g(x)}", cote);
/** « x → 2 », « x → +∞ ». */
const versL = (e: E) => `x\\to ${e.ptL}`;

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère la limite "), lx(limiteEnonceL(e)), tx(e.trig ? " (angles en radians)." : "."), tx(" On note "), lx(`f(x)=${e.numL}`), tx(" et "), lx(`g(x)=${e.denL}`), tx(".")];
}

export function libelle(_e: E, p: PhaseHospital): string {
  return { forme: "La forme", derivees: "Les dérivées f′ et g′", derivees2: "Les dérivées secondes", limite: "La limite", cotes: "À gauche, à droite", limitesNumDen: "Limites de f et de g" }[p];
}

export function consigne(e: E, p: PhaseHospital): Frag[] {
  switch (p) {
    case "forme":
      return [tx("Cherche les limites de "), lx("f(x)"), tx(" et de "), lx("g(x)"), tx(" quand "), lx(versL(e)), tx(". Quelle forme obtiens-tu ? Choisis ta réponse.")];
    case "derivees":
      return [tx("La règle de L'Hospital s'applique. Calcule les dérivées "), lx("f'(x)"), tx(" et "), lx("g'(x)"), tx(".")];
    case "derivees2":
      return [tx("La limite de "), lx("\\dfrac{f'(x)}{g'(x)}"), tx(" est encore une forme indéterminée : on applique la règle une deuxième fois. Calcule "), lx("f''(x)"), tx(" et "), lx("g''(x)"), tx(".")];
    case "limitesNumDen":
      return [tx("Ce n'est pas une forme indéterminée. Calcule les limites de "), lx("f(x)"), tx(" et de "), lx("g(x)"), tx(" quand "), lx(versL(e)), tx(".")];
    case "limite":
      return [tx("Calcule la limite (valeur exacte).")];
    case "cotes":
      return [tx("Détermine la limite à gauche, puis la limite à droite de "), lx(e.ptL), tx(". Conclus : la limite en "), lx(e.ptL), tx(" existe-t-elle ?")];
  }
}

export const OPTIONS_FORME: OptionEcran[] = [
  { id: "zero", fragments: [tx("Forme indéterminée « "), lx("\\dfrac{0}{0}"), tx(" »")] },
  { id: "infini", fragments: [tx("Forme indéterminée « "), lx("\\dfrac{\\infty}{\\infty}"), tx(" »")] },
  { id: "aucune", fragments: [tx("Ce n'est pas une forme indéterminée : on calcule directement.")] },
];

export function mode(e: E, p: PhaseHospital): ModeEcran {
  if (p === "forme") return { type: "choix", options: OPTIONS_FORME };
  return { type: "champs", champs: champs(e, p) };
}

const EX_LIMITE = "ex : 17/13";
const AIDE_LIMITE = aideSaisie({ pi: true, racine: true });

function champs(e: E, p: PhaseHospital): ChampEcran[] {
  switch (p) {
    case "derivees":
      return [
        { label: "f′(x)", labelLatex: "f'(x)=", placeholder: "ex : 5x^4 − 3cos(2x)", apercu: true },
        { label: "g′(x)", labelLatex: "g'(x)=", placeholder: "ex : 7x^6 + sin(5x)", apercu: true, aideSaisie: AIDE_SAISIE_EXPRESSION },
      ];
    case "derivees2":
      return [
        { label: "f″(x)", labelLatex: "f''(x)=", placeholder: "ex : 20x^3 + 12sin(2x)", apercu: true },
        { label: "g″(x)", labelLatex: "g''(x)=", placeholder: "ex : 42x^5 − 9cos(3x)", apercu: true, aideSaisie: AIDE_SAISIE_EXPRESSION },
      ];
    case "limitesNumDen":
      return [
        { label: "limite de f", labelLatex: `${limH(e.ptL, "f(x)")}=`, placeholder: EX_LIMITE, saisie: { type: "limite" } },
        { label: "limite de g", labelLatex: `${limH(e.ptL, "g(x)")}=`, placeholder: EX_LIMITE, saisie: { type: "limite" }, aideSaisie: AIDE_LIMITE },
      ];
    case "limite":
      return [{ label: "limite", labelLatex: `${limQ(e)}=`, placeholder: EX_LIMITE, saisie: { type: "limite" }, aideSaisie: AIDE_LIMITE }];
    case "cotes":
      return [
        { label: "limite à gauche", labelLatex: `${limQ(e, "-")}=`, placeholder: EX_LIMITE, saisie: { type: "limite" } },
        { label: "limite à droite", labelLatex: `${limQ(e, "+")}=`, placeholder: EX_LIMITE, saisie: { type: "limite" } },
        { label: "limite", labelLatex: `${limQ(e)}=`, placeholder: EX_LIMITE, saisie: { type: "limite", nExistePas: "pas de limite" } },
      ];
    default:
      return [];
  }
}

export function bonneOption(e: E, _p: PhaseHospital): string {
  return e.forme;
}

export function explicationChoix(e: E, _p: PhaseHospital): string {
  if (e.forme === "aucune") return "Le numérateur ou le dénominateur tend vers un nombre non nul : ce n'est pas une forme indéterminée, la règle de L'Hospital ne s'applique pas.";
  return e.forme === "zero" ? "f(x) et g(x) tendent toutes les deux vers 0 : c'est la forme indéterminée « 0 sur 0 »." : "f(x) et g(x) tendent toutes les deux vers l'infini : c'est la forme indéterminée « infini sur infini ».";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

/** Modèles où tan tend vers l'infini au point (π ⁄ 2, π ⁄ 4). */
const TAN_INFINI = ["i1", "i2", "i3"];

export function aide1(e: E, p: PhaseHospital): AideEcran {
  switch (p) {
    case "forme":
      return { texte: [tx(`La règle de L'Hospital ${COURS_12} ne s'applique qu'aux formes `), lx("\\dfrac{0}{0}"), tx(" et "), lx("\\dfrac{\\infty}{\\infty}"), tx(". Cherche d'abord la limite de "), lx("f"), tx(" et celle de "), lx("g"), tx(".")] };
    case "derivees":
    case "derivees2":
      return { texte: [tx("On dérive le numérateur et le dénominateur chacun de leur côté : ce n'est pas la dérivée du quotient.")], latex: p === "derivees" ? "\\lim\\dfrac{f(x)}{g(x)}=\\lim\\dfrac{f'(x)}{g'(x)}" : "\\lim\\dfrac{f'(x)}{g'(x)}=\\lim\\dfrac{f''(x)}{g''(x)}" };
    case "limitesNumDen":
      return { texte: [tx("Sans forme indéterminée, on calcule directement : remplace "), lx("x"), tx(" par "), lx(e.ptL), tx(" quand c'est possible, sinon regarde ce qui domine.")] };
    case "limite":
      return e.piege
        ? { texte: [tx("Un nombre divisé par un nombre non nul se calcule ; un infini divisé par un nombre non nul est un infini (règle des signes).")] }
        : { texte: [tx("Si la limite de "), lx("\\dfrac{f'(x)}{g'(x)}"), tx(" existe, c'est aussi celle de "), lx("\\dfrac{f(x)}{g(x)}"), tx(". Simplifie au besoin, puis remplace "), lx("x"), tx(".")] };
    case "cotes":
      return { texte: [tx("Un nombre non nul divisé par une quantité qui tend vers 0 donne un infini. Son signe dépend du signe du dénominateur de chaque côté. Si les deux côtés diffèrent, la limite n'existe pas.")] };
  }
}

export function aide2(e: E, p: PhaseHospital): AideEcran | null {
  switch (p) {
    case "forme":
      if (e.pt === "+inf" || e.pt === "-inf") return { texte: [tx("Ici, regarde le terme qui domine dans "), lx("f(x)"), tx(" et dans "), lx("g(x)"), tx(" quand "), lx(versL(e)), tx(".")] };
      if (TAN_INFINI.includes(e.modele)) return { texte: [tx("Ici, souviens-toi : "), lx("\\tan x"), tx(" tend vers l'infini quand "), lx("\\cos x"), tx(" tend vers 0. Regarde aussi les autres termes.")] };
      return { texte: [tx("Ici, remplace "), lx("x"), tx(" par "), lx(e.ptL), tx(" dans "), lx("f(x)"), tx(" et dans "), lx("g(x)"), tx(".")] };
    case "derivees":
      return { texte: [tx("Ici, cette règle peut servir :")], latex: e.regle };
    case "derivees2":
      return { texte: [tx("Ici, dérive tes réponses de l'écran précédent. Cette règle peut servir :")], latex: e.regle2 ?? e.regle };
    case "limitesNumDen":
      return { texte: [tx("Ici, un des deux tend vers un nombre non nul : ce n'est ni "), lx("\\dfrac{0}{0}"), tx(" ni "), lx("\\dfrac{\\infty}{\\infty}"), tx(".")] };
    case "limite":
      if (e.piege) return { texte: [tx("Ici, divise la limite du numérateur par celle du dénominateur.")] };
      if (e.pt === "+inf" || e.pt === "-inf" || TAN_INFINI.includes(e.modele)) return { texte: [tx("Ici, simplifie "), lx("\\dfrac{f'(x)}{g'(x)}"), tx(" avant de passer à la limite (multiplie ou divise par ce qui tend vers l'infini).")] };
      return { texte: [tx("Ici, calcule "), lx(e.variante === "deuxFois" ? `f''(${e.ptL})` : `f'(${e.ptL})`), tx(" et "), lx(e.variante === "deuxFois" ? `g''(${e.ptL})` : `g'(${e.ptL})`), tx(", puis fais le quotient.")] };
    case "cotes":
      return { texte: [tx("Ici, regarde le signe de "), lx(e.piege ? "g(x)" : "g'(x)"), tx(" juste à gauche et juste à droite de "), lx(e.ptL), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhaseHospital): string {
  if (p === "derivees" || p === "derivees2") return MESSAGE_EXPRESSION;
  if (p === "cotes") return MESSAGES_56.limiteExiste;
  if (p === "limite" || p === "limitesNumDen") return MESSAGES_56.limiteExacte;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, p: PhaseHospital): Frag[] {
  switch (p) {
    case "forme":
      return OPTIONS_FORME.find((o) => o.id === e.forme)!.fragments;
    case "derivees":
      return [lx(`f'(x)=${e.fpL}`), tx(" et "), lx(`g'(x)=${e.gpL}`)];
    case "derivees2":
      return [lx(`f''(x)=${e.fppL}`), tx(" et "), lx(`g''(x)=${e.gppL}`)];
    case "limitesNumDen":
      return [lx(`${limH(e.ptL, "f(x)")}=${e.limNum!.l}`), tx(" et "), lx(`${limH(e.ptL, "g(x)")}=${e.limDen!.l}`)];
    case "limite":
      return [lx(`${limQ(e)}=${e.limite.l}`)];
    case "cotes": {
      const fin: Frag[] = Number.isNaN(e.limite.v) ? [tx("la limite en "), lx(e.ptL), tx(" n'existe pas")] : [lx(`${limQ(e)}=${e.limite.l}`)];
      return [lx(`${limQ(e, "-")}=${e.gauche!.l}`), tx(", "), lx(`${limQ(e, "+")}=${e.droite!.l}`), tx(" ; "), ...fin];
    }
  }
}

export const recap = reponse;
