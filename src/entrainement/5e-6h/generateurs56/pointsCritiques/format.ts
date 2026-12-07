import type { AideEcran, ChampEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExercicePoints, Nature, PointCritique } from "./index";
import { coursPoint } from "../communDerivees56";

/**
 * Couche C — textes de `56gen105` « Points critiques » (cours, points 6, 8 et 9). Source unique de l'écran, des aides,
 * du corrigé et du papier.
 */

type E = ExercicePoints;
export type PhasePoints = "deriveeF" | "critiques" | "nature" | "deriveeSeconde" | "inflexions";
export const COURS_6 = coursPoint(6);
export const COURS_8 = coursPoint(8);
export const COURS_9 = coursPoint(9);
const FIN = " Cette saisie ne compte pas comme une tentative.";
const SAISIE = "Saisie : ^ pour une puissance, sqrt(…) ou √, cbrt(…) ou ∛ pour la racine cubique, / pour une fraction.";

export const phasesPoints = (e: E): PhasePoints[] => (e.variante === "concavite" ? ["deriveeF", "deriveeSeconde", "inflexions"] : ["deriveeF", "critiques", "nature"]);

export const NATURE_T: Record<Nature, string> = {
  max: "maximum local",
  min: "minimum local",
  inflexionH: "inflexion à tangente horizontale",
  anguleux: "point anguleux",
  rebroussement: "point de rebroussement",
  verticale: "tangente verticale",
};

export function consigneGenerale(e: E): Frag[] {
  return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(", de domaine "), lx(e.domL), tx(e.variante === "concavite" ? ". On étudie sa concavité." : ". On cherche ses points critiques et leur nature.")];
}

export function libelle(_e: E, p: PhasePoints): string {
  return { deriveeF: "La dérivée", critiques: "Les réels critiques", nature: "La nature de chaque point", deriveeSeconde: "La dérivée seconde", inflexions: "Les points d'inflexion" }[p];
}

export function consigne(_e: E, p: PhasePoints): Frag[] {
  switch (p) {
    case "deriveeF":
      return [tx("Calcule "), lx("f'(x)"), tx(".")];
    case "critiques":
      return [tx("Donne les réels critiques de "), lx("f"), tx(" : les réels intérieurs au domaine où "), lx("f'"), tx(" s'annule ou n'existe pas (valeurs exactes).")];
    case "nature":
      return [tx("Pour chaque réel critique, choisis ce qui se passe. Si "), lx("f'"), tx(" s'annule : maximum, minimum ou inflexion. Si "), lx("f'"), tx(" n'existe pas : la forme du graphique.")];
    case "deriveeSeconde":
      return [tx("Calcule "), lx("f''(x)"), tx(".")];
    case "inflexions":
      return [tx("Donne les abscisses des points d'inflexion de "), lx("f"), tx(" (valeurs exactes), s'il y en a.")];
  }
}

export const optionsNature = (pc: PointCritique) =>
  (pc.nul ? (["max", "min", "inflexionH"] as Nature[]) : (["anguleux", "rebroussement", "verticale"] as Nature[])).map((n) => ({ valeur: n, libelle: NATURE_T[n] }));

export const etiquetteNature = (pc: PointCritique) => (pc.nul ? `x=${pc.l}\\ \\left(f'(${pc.l})=0\\right)` : `x=${pc.l}\\ \\left(f'(${pc.l})\\ \\text{n'existe pas}\\right)`);

export function champs(e: E, p: PhasePoints): ChampEcran[] {
  switch (p) {
    case "deriveeF":
      return [{ label: "f'(x)", labelLatex: "f'(x)=", placeholder: "ex : 6x^5 − sin(x)", apercu: true, aideSaisie: SAISIE }];
    case "deriveeSeconde":
      return [{ label: "f''(x)", labelLatex: "f''(x)=", placeholder: "ex : 6x^5 − sin(x)", apercu: true, aideSaisie: SAISIE }];
    case "critiques":
    case "inflexions":
      return [
        {
          label: p === "critiques" ? "réels critiques" : "abscisses des points d'inflexion",
          labelLatex: "x=",
          placeholder: "ex : 7/9",
          aideSaisie: "Saisie : sqrt(…) ou √ pour la racine carrée, / pour une fraction.",
          saisie: {
            type: "liste",
            ajouter: "+ Ajouter une valeur",
            etiquette: (i, n) => (n === 1 ? "x=" : `x_{${i + 1}}=`),
            aucune: p === "critiques" ? { libelle: "Aucun réel critique", auMoinsUne: "Au moins un réel critique", valeur: "aucune" } : { libelle: "Aucun point d'inflexion", auMoinsUne: "Au moins un point d'inflexion", valeur: "aucune" },
          },
        },
      ];
    case "nature":
      return e.points.map((pc) => ({ label: `nature en x = ${pc.l}`, labelLatex: etiquetteNature(pc), placeholder: "", saisie: { type: "boutons" as const, options: optionsNature(pc) } }));
  }
}

export const mode = (e: E, p: PhasePoints): ModeEcran => ({ type: "champs", champs: champs(e, p) });

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(_e: E, p: PhasePoints): AideEcran {
  switch (p) {
    case "deriveeF":
      return { texte: [tx(`Dérivées usuelles, règles de calcul et règle de la chaîne (points 3 à 5). Pour une racine cubique :`)], latex: "\\left(\\sqrt[3]{u}\\right)'=\\dfrac{u'}{3\\sqrt[3]{u^{2}}}\\qquad \\left(\\sqrt{u}\\right)'=\\dfrac{u'}{2\\sqrt{u}}" };
    case "critiques":
      return { texte: [tx(`Un réel critique ${COURS_8} est un réel intérieur au domaine où `), lx("f'(x)=0"), tx(" (numérateur nul) ou où "), lx("f'(x)"), tx(" n'existe pas (dénominateur nul).")] };
    case "nature":
      return { texte: [tx(`Si f′ change de signe, c'est un extremum ${COURS_8} ; sinon, une inflexion à tangente horizontale. Si f′ n'existe pas ${COURS_6} : pentes finies différentes (anguleux), pentes infinies de signes contraires (rebroussement), même pente infinie (tangente verticale).`)] };
    case "deriveeSeconde":
      return { texte: [tx(`La dérivée seconde ${COURS_9} est la dérivée de `), lx("f'"), tx(".")] };
    case "inflexions":
      return { texte: [tx(`Un point d'inflexion ${COURS_9} est un point où `), lx("f''"), tx(" s'annule en changeant de signe. "), lx("f''(a)=0"), tx(" ne suffit pas.")] };
  }
}

export function aide2(e: E, p: PhasePoints): AideEcran | null {
  switch (p) {
    case "deriveeF":
      return { texte: [tx("Ici, dérive "), lx(e.fL), tx(".")] };
    case "critiques":
      return e.fpFactL ? { texte: [tx("Ici, factorise : "), lx(`f'(x)=${e.fpFactL}`), tx(".")] } : { texte: [tx("Ici, cherche les zéros du numérateur et du dénominateur de "), lx(`f'(x)=${e.fpL}`), tx(", puis garde ceux du domaine "), lx(e.domL), tx(".")] };
    case "nature":
      return { texte: [tx("Ici, étudie le signe de "), lx(`f'(x)=${e.fpFactL || e.fpL}`), tx(" juste avant et juste après chaque réel critique.")] };
    case "deriveeSeconde":
      return { texte: [tx("Ici, dérive "), lx(`f'(x)=${e.fpL}`), tx(".")] };
    case "inflexions":
      return { texte: [tx("Ici, étudie le signe de "), lx(`f''(x)=${e.fsecL}`), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhasePoints): string {
  if (p === "critiques" || p === "inflexions") return "Valeur non reconnue : écris chaque valeur dans sa case, par exemple −3, 7/2 ou 2√3 (ou 2sqrt(3))." + FIN;
  if (p === "nature") return "";
  return "Expression non reconnue : vérifie les parenthèses, les signes et la place de x (par exemple 3x^2 − 1 ou 2x/(3cbrt(x)))." + FIN;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export const listeL = (vals: { l: string }[]) => (vals.length === 1 ? `x=${vals[0].l}` : vals.map((v, i) => `x_{${i + 1}}=${v.l}`).join("\\ ;\\ "));

export function reponse(e: E, p: PhasePoints): Frag[] {
  switch (p) {
    case "deriveeF":
      return [lx(`f'(x)=${e.fpL}`)];
    case "deriveeSeconde":
      return [lx(`f''(x)=${e.fsecL}`)];
    case "critiques":
      return [lx(listeL(e.points))];
    case "inflexions":
      return e.inflexions.length === 0 ? [tx("Aucun point d'inflexion : "), lx("f''"), tx(" ne change jamais de signe.")] : [lx(listeL(e.inflexions))];
    case "nature":
      return e.points.flatMap((pc, i) => [...(i ? [tx(" ; ")] : []), lx(`x=${pc.l}`), tx(` : ${NATURE_T[pc.nature]}`)]);
  }
}

export const recap = reponse;
