import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { FIN, coursPoint, mixteL } from "../communEquationsTrigo";
import { MESSAGE_SERIE, champSeries, serieL } from "../communEquationsTrigo/series";
import type { ExerciceIC } from "./index";
import { ensembleL, idCrochets } from "./index";

/**
 * Couche C — textes de `56gen125` « Inéquations sur le cercle » (cours, point 7). Source unique de l'écran, des aides, du
 * corrigé et du papier. Écrans : nature (choix), puis arc (u₁, u₂), retour à x (x₁, x₂, T), crochets (choix) ; ou point u₀
 * et série de solutions (comme 5gen10) ; ou rien de plus (toujours vraie ⁄ impossible).
 */

type E = ExerciceIC;
export type PhaseIC = "cas" | "arc" | "retour" | "crochets" | "point" | "solutions";
export const COURS_7 = coursPoint(7);
/** Puces fixes : le nombre d'écrans ne trahit pas la nature (quatre écrans au plus). */
export const NOMBRE_PUCES = 4;

export function phasesIC(e: E): PhaseIC[] {
  if (e.cas === "arc") return ["cas", "arc", "retour", "crochets"];
  if (e.cas === "point") return ["cas", "point", "solutions"];
  return ["cas"];
}

const fnL = (e: E) => `\\${e.fn}`;
/** « sin u ⩾ … » écrit avec u. */
const enUL = (e: E) => `\\${e.fn} u${e.inequationL.slice(e.inequationL.lastIndexOf("\\right)") + 7)}`;

export function consigneGenerale(e: E): Frag[] {
  return [tx("Résous dans "), lx("\\mathbb{R}"), tx(" l'inéquation "), lx(e.inequationL), tx(` à l'aide du cercle trigonométrique (angles en radians).`)];
}

export function libelle(_e: E, p: PhaseIC): string {
  return { cas: "Les points du cercle", arc: "L'arc solution", retour: "Retour à x", crochets: "Les solutions", point: "Le point du cercle", solutions: "Les solutions" }[p];
}

export function consigne(e: E, p: PhaseIC): Frag[] {
  switch (p) {
    case "cas":
      return [tx("Pose "), lx(`u=${e.argL}`), tx(". Sur le cercle trigonométrique, quels points vérifient "), lx(enUL(e)), tx(" ? Choisis ta réponse.")];
    case "arc":
      return [
        tx("Donne les extrémités "),
        lx("u_1"),
        tx(" et "),
        lx("u_2"),
        tx(" de l'arc solution, parcouru dans le sens trigonométrique, avec "),
        lx("u_1<u_2"),
        tx(`${e.exact ? " (valeurs exactes)" : " (valeurs exactes si possible, sinon arrondies au centième)"}.`),
      ];
    case "retour":
      return [
        tx("Reviens à "),
        lx("x"),
        tx(" : de "),
        lx(`u_1+k\\cdot ${e.periodeUL}`),
        tx(" à "),
        lx(`u_2+k\\cdot ${e.periodeUL}`),
        tx(" pour "),
        lx(e.argL),
        tx(", on obtient "),
        lx("x"),
        tx(" entre "),
        lx("x_1+kT"),
        tx(" et "),
        lx("x_2+kT"),
        tx(`. Donne x₁, x₂ et la période T${e.exact ? " (valeurs exactes)" : " (valeurs exactes si possible, sinon arrondies au centième)"}.`),
      ];
    case "crochets":
      return [tx("Écris l'ensemble des solutions : quels crochets conviennent ? Choisis ta réponse.")];
    case "point":
      return [tx("Donne l'angle "), lx("u_0"), tx(" de ce point (valeur exacte, dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(").")];
    case "solutions":
      return [tx("Résous l'équation "), lx(`${fnL(e)}\\left(${e.argL}\\right)=${e.aL}`), tx(" : écris la série de solutions ("), lx("k"), tx(" entier).")];
  }
}

export const OPTIONS_CAS: OptionEcran[] = [
  { id: "arc", fragments: [tx("Les points d'un arc de cercle.")] },
  { id: "point", fragments: [tx("Un seul point du cercle.")] },
  { id: "tout", fragments: [tx("Tous les points : l'inéquation est toujours vraie, "), lx("S=\\mathbb{R}"), tx(".")] },
  { id: "aucun", fragments: [tx("Aucun point : l'inéquation n'a pas de solution, "), lx("S=\\varnothing"), tx(".")] },
];

/** Exemple « kπ/7 ou kpi/7 » (jamais un angle des tirages : dénominateur 7) loin de la réponse, même à une période près
 * (les valeurs arrondies sont jugées au centième). */
function exemple(cible: number, periode: number, ks: number[]): string {
  const loin = (k: number) => {
    const d = ((((k * Math.PI) / 7 - cible) % periode) + periode) % periode;
    return Math.min(d, periode - d) > 0.05;
  };
  const k = ks.find(loin) ?? ks[0];
  return `${k === 1 ? "" : k}π/7 ou ${k === 1 ? "" : k}pi/7`;
}

export function mode(e: E, p: PhaseIC): ModeEcran {
  switch (p) {
    case "cas":
      return { type: "choix", options: OPTIONS_CAS };
    case "arc":
      return {
        type: "champs",
        champs: [
          { label: "u₁", labelLatex: "u_1=", placeholder: `ex : ${exemple(e.u1.v, e.periodeU, [2, 3, 4])}` },
          { label: "u₂", labelLatex: "u_2=", placeholder: `ex : ${exemple(e.u2.v, e.periodeU, [9, 10, 11])}` },
        ],
      };
    case "retour":
      return {
        type: "champs",
        champs: [
          { label: "x₁", labelLatex: "x_1=", placeholder: `ex : ${exemple(e.x1.v, e.T, [1, 2, 3])}` },
          { label: "x₂", labelLatex: "x_2=", placeholder: `ex : ${exemple(e.x2.v, e.T, [4, 5, 6])}` },
          { label: "T", labelLatex: "T=", placeholder: "ex : 2π/7 ou 2pi/7" },
        ],
      };
    case "crochets":
      return { type: "choix", options: e.optionsCrochets };
    case "point":
      return { type: "champs", champs: [{ label: "u₀", labelLatex: "u_0=", placeholder: "ex : 3π/7 ou 3pi/7" }] };
    case "solutions":
      return { type: "champs", champs: [champSeries()] };
  }
}

export function bonneOption(e: E, p: PhaseIC): string {
  return p === "cas" ? e.cas : idCrochets(e);
}

export function explicationChoix(e: E, p: PhaseIC): string {
  if (p === "cas") {
    if (e.fn === "tan") return "La tangente prend toutes les valeurs réelles : on lit toujours un arc (d'une demi-période).";
    if (e.cas === "arc") return "La valeur visée est strictement entre −1 et 1 : les solutions forment un arc.";
    if (e.cas === "point") return "Un sinus ou un cosinus ne dépasse jamais 1 en valeur absolue : seule l'égalité est possible, en un seul point.";
    return "Un sinus ou un cosinus est toujours compris entre −1 et 1 : compare la valeur visée à ces bornes.";
  }
  return e.fn === "tan"
    ? "Crochet fermé quand l'inégalité est large ; mais la tangente n'existe pas en π ⁄ 2 + kπ : ce côté reste ouvert."
    : "Inégalité stricte : crochets ouverts ; inégalité large : crochets fermés.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, p: PhaseIC): AideEcran {
  switch (p) {
    case "cas":
      return {
        texte: [
          tx(`Méthode du cercle ${COURS_7} : sur l'axe des ${e.fn === "sin" ? "sinus" : e.fn === "cos" ? "cosinus" : "tangentes"}, place la graduation `),
          lx(e.aL),
          tx(e.fn === "tan" ? ". La tangente prend toutes les valeurs réelles." : ". Un sinus et un cosinus sont toujours compris entre −1 et 1."),
        ],
      };
    case "arc":
      return {
        texte: [tx("Les points qui conviennent forment un arc. Pars de l'extrémité où l'arc commence et tourne dans le sens trigonométrique (sens contraire des aiguilles d'une montre) : "), lx("u_2"), tx(" est plus grand que "), lx("u_1"), tx(".")],
      };
    case "retour":
      return { texte: [tx("Isole x dans l'encadrement : on retranche le déphasage, puis on divise tout par le coefficient de x — la période aussi :")], latex: `T=\\dfrac{${e.periodeUL}}{${e.m}}` };
    case "crochets":
      return { texte: [tx("Inégalité stricte (< ou >) : crochets ouverts ; inégalité large (⩽ ou ⩾) : crochets fermés.")] };
    case "point":
      return { texte: [tx(e.fn === "sin" ? "Le sinus vaut 1 en haut du cercle et −1 en bas." : "Le cosinus vaut 1 à droite du cercle et −1 à gauche.")] };
    case "solutions":
      return { texte: [tx("Écris "), lx(`${e.argL}=u_0+2k\\pi`), tx(", puis isole x : on divise aussi la période.")] };
  }
}

export function aide2(e: E, p: PhaseIC): AideEcran | null {
  switch (p) {
    case "cas":
      return { texte: [tx("Ici, compare "), lx(e.aL), tx(e.fn === "tan" ? " aux valeurs que prend la tangente." : " à −1 et à 1, et regarde le sens de l'inégalité.")] };
    case "arc":
      return {
        texte: [
          tx("L'angle de référence est "),
          lx(e.refL),
          tx(
            e.fn === "tan"
              ? `. L'arc s'arrête (ou commence) en ${e.symbole === ">" || e.symbole === "≥" ? "π ⁄ 2" : "−π ⁄ 2"}, où la tangente n'existe pas.`
              : `. Les points ${e.symbole === ">" || e.symbole === "≥" ? (e.fn === "sin" ? "au-dessus" : "à droite") : e.fn === "sin" ? "au-dessous" : "à gauche"} de la droite conviennent.`,
          ),
        ],
      };
    case "retour":
      return {
        texte: [tx("Ici, de "), lx(`${e.u1.l}+k\\cdot ${e.periodeUL}`), tx(" à "), lx(`${e.u2.l}+k\\cdot ${e.periodeUL}`), tx(" pour "), lx(e.argL), ...operationsRetour(e)],
      };
    case "crochets":
      return { texte: [tx("Ici, l'inégalité est "), lx(e.symbole === "<" || e.symbole === ">" ? "\\text{stricte}" : "\\text{large}"), tx(e.fn === "tan" ? ", et la tangente n'existe pas à une des extrémités." : ".")] };
    case "point":
      return { texte: [tx("Ici, on cherche où "), lx(`${fnL(e)}\\, u=${e.aL}`), tx(".")] };
    case "solutions":
      return { texte: [tx("Ici, "), lx(`${e.argL}=${e.u0.l}+2k\\pi`), tx(".")] };
  }
}

/** « : retranche π/9, puis divise par 3. » (ou « ajoute 4 », « divise par 5 »). */
export function operationsRetour(e: E): Frag[] {
  const pl = mixteL(e.p);
  const div = e.m === 1 ? "" : ` divise par ${e.m}`;
  if (pl === "0") return e.m === 1 ? [tx(" : x = u, rien à transformer.")] : [tx(` :${div}.`)];
  const neg = pl.startsWith("-");
  return [tx(neg ? " : ajoute " : " : retranche "), lx(neg ? pl.slice(1) : pl), tx(e.m === 1 ? "." : `, puis${div}.`)];
}

export function messageIllisible(_e: E, p: PhaseIC): string {
  if (p === "arc" || p === "retour" || p === "point") return "Nombre non reconnu : écris un angle en radians, par exemple 5π/6 (ou 5pi/6) ou 2,62." + FIN;
  if (p === "solutions") return MESSAGE_SERIE;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

const egal = (e: E) => (e.exact ? "=" : "\\approx");

export function solutionsL(e: E): string {
  if (e.cas === "tout") return "S=\\mathbb{R}";
  if (e.cas === "aucun") return "S=\\varnothing";
  if (e.cas === "point") return `S=\\left\\{${serieL(e.serieX.cL, e.serieX.pL)}\\;\\middle|\\;k\\in\\mathbb{Z}\\right\\}`;
  return ensembleL(e, e.gaucheFerme, e.droiteFerme, !e.exact);
}

export function reponse(e: E, p: PhaseIC): Frag[] {
  switch (p) {
    case "cas":
      return OPTIONS_CAS.find((o) => o.id === e.cas)!.fragments;
    case "arc":
      return [lx(`u_1${e.u1.l.includes("{,}") ? "\\approx" : "="}${e.u1.l}`), tx(" ; "), lx(`u_2${e.u2.l.includes("{,}") ? "\\approx" : "="}${e.u2.l}`)];
    case "retour":
      return [lx(`x_1${egal(e)}${e.x1.l}`), tx(" ; "), lx(`x_2${egal(e)}${e.x2.l}`), tx(" ; "), lx(`T=${e.TL}`)];
    case "crochets":
      return [lx(solutionsL(e))];
    case "point":
      return [lx(`u_0=${e.u0.l}`)];
    case "solutions":
      return [lx(solutionsL(e))];
  }
}
export const recap = reponse;
