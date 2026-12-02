import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import type { AideEcran, Frag, ModeEcran, OptionEcran } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { figureCercle56 } from "../../communTrigo56/figureCercle56";
import type { LigneCercle } from "../../communTrigo56/figureCercle56";
import { nbL } from "../../communTrigo56/outilsTrigo56";
import type { ExerciceRA } from "../index";

/**
 * Couche C — textes de `56gen44` « Repérer un angle sur le cercle par son sinus, son cosinus ou sa
 * tangente » : consignes, options, aides à deux niveaux, réponses, figure du cercle (droite tracée
 * après l'écran « droite », points M et M′ après l'écran « quadrants » : la figure ne donne jamais la
 * réponse de l'écran en cours). L'angle cherché s'appelle θ (x et y restent les coordonnées).
 */

type E = ExerciceRA;
export type PhaseRA = "droite" | "quadrants" | "reference" | "mesures";
type P = PhaseRA;

export const COURS = "(cours, point 5)";
export const PHASES: P[] = ["droite", "quadrants", "reference", "mesures"];
export const phases = (): P[] => PHASES;
export const estChoix = (_e: E, p: P): boolean => p === "droite" || p === "quadrants";

export const cL = (e: E): string => nbL(e.c, 2);
/** c en texte brut (« −0,45 »). */
export const cT = (e: E): string => nbL(e.c, 2).replace("{,}", ",").replace("-", "−");
export const fnL = (e: E): string => ({ sinus: "\\sin", cosinus: "\\cos", tangente: "\\tan" })[e.variante];
export const invL = (e: E): string => `${fnL(e)}^{-1}`;
const nomFn = (e: E): string => ({ sinus: "le sinus", cosinus: "le cosinus", tangente: "la tangente" })[e.variante];
export const egaliteL = (e: E): string => `${fnL(e)}\\theta=${cL(e)}`;
export const m1L = (e: E): string => nbL(e.m1, 2, true);
export const m2L = (e: E): string => nbL(e.m2, 2, true);
export const alphaL = (e: E): string => nbL(e.alpha, 2, true);

const ORD = ["", "premier", "deuxième", "troisième", "quatrième"];

export function ligneDe(e: E): LigneCercle {
  return { type: e.variante === "sinus" ? "h" : e.variante === "cosinus" ? "v" : "ot", c: e.c };
}

/** Figure de l'écran : cercle seul, puis la droite, puis les deux points. */
export function figureEcran(e: E, p: P | "fin"): string {
  const i = p === "fin" ? 4 : PHASES.indexOf(p);
  // Points voisins d'un axe (et de ses graduations, de A ou de T) : noms écrits dans le cercle.
  const dedans = Math.abs(e.c) < (e.variante === "tangente" ? 0.6 : 0.35);
  return figureCercle56({
    lignes: i >= 1 ? [ligneDe(e)] : [],
    points: i >= 2 ? [{ a: e.m1, label: "M", rayon: true, accent: true, dedans }, { a: e.m2, label: "M′", rayon: true, accent: true, dedans }] : [],
    valeurLigne: true,
    ariaLabel: "Cercle trigonométrique de centre O et de rayon 1, quadrillé au dixième",
  });
}

export function consigneGenerale(e: E): Frag[] {
  return [tx(`Sur le cercle trigonométrique, repère les angles θ dont ${nomFn(e)} vaut `), lx(cL(e)), tx(" : "), lx(`{${egaliteL(e)}}`), tx(".")];
}

export function libelle(_e: E, p: P): string {
  return { droite: "Droite à tracer", quadrants: "Quadrants des deux points", reference: "Angle de la calculatrice", mesures: "Deux mesures principales" }[p];
}

export function consigne(e: E, p: P): Frag[] {
  switch (p) {
    case "droite":
      return [tx("Quelle droite traces-tu pour trouver ces angles sur le cercle ?")];
    case "quadrants":
      return [tx("La droite coupe le cercle en deux points M et M′. Dans quels quadrants sont-ils ?")];
    case "reference":
      return [tx("Avec la calculatrice en mode radian, calcule "), lx(`\\alpha=${invL(e)}(${cL(e)})`), tx(". Arrondis au centième.")];
    case "mesures":
      return [tx("Donne les mesures principales des deux angles, dans "), lx("\\mathopen{]}-\\pi\\,;\\pi\\mathclose{]}"), tx(", arrondies au centième.")];
  }
}

const QUADRANTS_PAIRES = ["12", "14", "13", "23", "24", "34"];
const NOM_PAIRE: Record<string, string> = {
  "12": "Premier et deuxième quadrants",
  "14": "Premier et quatrième quadrants",
  "13": "Premier et troisième quadrants",
  "23": "Deuxième et troisième quadrants",
  "24": "Deuxième et quatrième quadrants",
  "34": "Troisième et quatrième quadrants",
};

export function optionsDroite(e: E): OptionEcran[] {
  const c = cL(e);
  return [
    { id: "h", fragments: [tx("La droite horizontale d'équation "), lx(`{y=${c}}`)] },
    { id: "v", fragments: [tx("La droite verticale d'équation "), lx(`{x=${c}}`)] },
    { id: "ot", fragments: [tx("La droite "), lx("(OT)"), tx(", avec "), lx(`{T(1\\,;${c})}`), tx(" sur la tangente au cercle en A")] },
  ];
}

export function mode(e: E, p: P): ModeEcran {
  if (p === "droite") return { type: "choix", options: optionsDroite(e) };
  if (p === "quadrants") return { type: "choix", options: QUADRANTS_PAIRES.map((id) => ({ id, fragments: [tx(NOM_PAIRE[id])] })) };
  if (p === "reference") return { type: "champs", champs: [{ label: "Angle de la calculatrice", labelLatex: "\\alpha\\approx", unite: "rad", placeholder: "ex. : 0,52" }] };
  return {
    type: "champs",
    champs: [
      { label: "Première mesure", labelLatex: "\\theta_1\\approx", unite: "rad", placeholder: "ex. : 0,52" },
      { label: "Deuxième mesure", labelLatex: "\\theta_2\\approx", unite: "rad", placeholder: "ex. : 2,62" },
    ],
  };
}

export const paireAttendue = (e: E): string => [e.q1, e.q2].sort().join("");
export function bonneOption(e: E, p: P): string {
  if (p === "droite") return ligneDe(e).type;
  if (p === "quadrants") return paireAttendue(e);
  return "";
}

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "droite":
      return { texte: [tx(`Le point image de θ a pour coordonnées (cos θ ; sin θ), et tan θ se lit sur la tangente au cercle en A ${COURS}.`)] };
    case "quadrants":
      return e.variante === "tangente"
        ? { texte: [tx("La droite (OT) passe par O : elle coupe le cercle en deux points diamétralement opposés.")] }
        : { texte: [tx("Le sinus est positif en haut et négatif en bas ; le cosinus est positif à droite et négatif à gauche.")] };
    case "reference":
      return { texte: [tx("La touche "), lx(invL(e)), tx(` (SHIFT puis ${e.variante === "sinus" ? "sin" : e.variante === "cosinus" ? "cos" : "tan"}) donne un angle dont ${nomFn(e)} vaut ${cT(e)}. Règle d'abord la calculatrice en radians (menu SET UP, Angle : Rad).`)] };
    case "mesures":
      if (e.variante === "sinus") return { texte: [tx(`Deux points de même ordonnée sont symétriques par rapport à l'axe vertical ${COURS} :`)], latex: "\\sin(\\pi-\\alpha)=\\sin\\alpha" };
      if (e.variante === "cosinus") return { texte: [tx(`Deux points de même abscisse sont symétriques par rapport à l'axe horizontal ${COURS} :`)], latex: "\\cos(-\\alpha)=\\cos\\alpha" };
      return { texte: [tx(`Deux points diamétralement opposés ont la même tangente ${COURS} :`)], latex: "\\tan(\\alpha+\\pi)=\\tan\\alpha" };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  switch (p) {
    case "droite":
      return e.variante === "sinus"
        ? { texte: [tx("Ici, on connaît l'ordonnée des points cherchés : "), lx(`y=${cL(e)}`), tx(".")] }
        : e.variante === "cosinus"
          ? { texte: [tx("Ici, on connaît l'abscisse des points cherchés : "), lx(`x=${cL(e)}`), tx(".")] }
          : { texte: [tx("Ici, le point T de la tangente en A a pour ordonnée "), lx(cL(e)), tx(" : la droite cherchée passe par O et par T.")] };
    case "quadrants":
      return { texte: [tx("Regarde la droite tracée sur la figure : repère le quart de cercle où se trouve chacun de ses deux points communs avec le cercle.")] };
    case "reference":
      return { texte: [tx("En radians, cet angle est compris entre "), lx(e.variante === "cosinus" ? "0" : "-\\dfrac{\\pi}{2}"), tx(" et "), lx(e.variante === "cosinus" ? "\\pi" : "\\dfrac{\\pi}{2}"), tx(e.variante === "cosinus" ? " (environ 3,14)." : " (environ 1,57).")] };
    case "mesures":
      if (e.variante === "sinus") return { texte: [tx("Ici, "), lx(`\\theta_1=\\alpha\\approx ${alphaL(e)}`), tx(" ; calcule "), lx("\\pi-\\alpha"), tx(", puis ramène-le dans "), lx("\\mathopen{]}-\\pi\\,;\\pi\\mathclose{]}"), tx(" si besoin.")] };
      if (e.variante === "cosinus") return { texte: [tx("Ici, "), lx(`\\theta_1=\\alpha\\approx ${alphaL(e)}`), tx(" ; l'autre point est son symétrique par rapport à l'axe horizontal.")] };
      return { texte: [tx("Ici, "), lx(`\\theta_1=\\alpha\\approx ${alphaL(e)}`), tx(" ; ajoute ou retire "), lx("\\pi"), tx(" pour rester dans "), lx("\\mathopen{]}-\\pi\\,;\\pi\\mathclose{]}"), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: P): string {
  if (p === "droite" || p === "quadrants") return "Choisis une des propositions. Cette saisie ne compte pas comme une tentative.";
  return "Écris un nombre décimal à virgule (en radians), par exemple −2,35. Cette saisie ne compte pas comme une tentative.";
}

export function reponse(e: E, p: P): Frag[] {
  switch (p) {
    case "droite":
      return optionsDroite(e).find((o) => o.id === bonneOption(e, p))!.fragments;
    case "quadrants":
      return [tx(`M dans le ${ORD[e.q1]} quadrant, M′ dans le ${ORD[e.q2]}.`)];
    case "reference":
      return [lx(`\\alpha=${invL(e)}(${cL(e)})\\approx ${alphaL(e)}`)];
    case "mesures":
      return [lx(`\\theta_1\\approx ${m1L(e)}`), tx(" et "), lx(`\\theta_2\\approx ${m2L(e)}`)];
  }
}

export const recap = reponse;

export function explicationChoix(e: E, p: P): string {
  if (p === "droite") return e.variante === "sinus" ? "Le sinus est l'ordonnée du point image : on trace une droite horizontale." : e.variante === "cosinus" ? "Le cosinus est l'abscisse du point image : on trace une droite verticale." : "La tangente se lit sur la tangente au cercle en A : on trace la droite (OT).";
  return e.variante === "tangente" ? "La tangente est positive quand sinus et cosinus ont le même signe." : "Le signe du nombre donné dit de quel côté de l'axe se trouvent les deux points.";
}

export function reponseBreve(e: E): Frag[] {
  return [lx(`\\theta_1\\approx ${m1L(e)}`), tx(" et "), lx(`\\theta_2\\approx ${m2L(e)}`), tx(` (${ORD[e.q1]} et ${ORD[e.q2]} quadrants).`)];
}
