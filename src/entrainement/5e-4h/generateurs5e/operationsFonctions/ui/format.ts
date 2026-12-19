import { MESSAGES_56 } from "../../../../5e-6h/commun56/messages56";
import { construireSvgFonction } from "../../../../export/svgGraph";
import { lx, tx } from "../../../ui5e/ecransTrigo.types";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../ui5e/ecransTrigo.types";
import { ensembleL } from "../../../moteur5e/ensemblesReels";
import { aideSaisie } from "../../../ui5e/ecransTrigo.types";
import { fr56, latexF } from "../../../../5e-6h/commun56/fraction56";
import type { Combinaison, ExerciceDomaines, ExerciceExpressions, ExerciceGraphes, ExerciceOF, Operation } from "../index";
import { valeurNoeuds } from "../index";
import { COURS_DOMAINE_DEFINITION, COURS_OPERATIONS_FONCTIONS } from "../../../ui5e/corrigeFonctions1";

/**
 * Couche C — textes de `5gen83` « Somme, produit et quotient : domaine et zéros » (5e (4h), copie adaptée de
 * `56gen66`) : écritures, figure (deux courbes sur un quadrillage, valeurs entières aux abscisses entières),
 * consignes, options, aides à deux niveaux (définition du cours, puis posée pour l'instance ; jamais la
 * réponse), réponses. Source unique de l'écran, du corrigé et du papier. Renvois vers le chapitre 5e (4h)
 * « Fonctions : rappels et compléments » : « (cours, point 9) » (somme, produit, quotient) et « (cours,
 * point 2) » (conditions d'existence d'une racine, d'un dénominateur). Notation du cours : `\operatorname{dom}`.
 */

type E = ExerciceOF;
export type PhaseOF = "domaine" | "zeros" | "expression" | "somme" | "produit" | "quotient";
type P = PhaseOF;

/** Renvois au cours de 5e (4h) : point 9 (somme, produit, quotient), point 2 (conditions d'existence). */
export const COURS = COURS_OPERATIONS_FONCTIONS;
export const COURS_CE = COURS_DOMAINE_DEFINITION;

export function phases(e: E): P[] {
  if (e.variante === "domaines") return ["domaine", "zeros"];
  if (e.variante === "expressions") return ["expression", "domaine", "zeros"];
  return ["somme", "produit", "quotient"];
}
export const estChoix = (e: E, p: P): boolean => p === "zeros" && e.variante === "domaines" && e.op === "somme";

/* --- écritures ------------------------------------------------------------------------------- */

export const OP_L: Record<Operation, string> = { somme: "f+g", produit: "f\\cdot g", quotient: "\\dfrac{f}{g}" };
export const COMB_L: Record<Combinaison, string> = { fPlusG: "f+g", fFoisG: "f\\cdot g", fSurH: "\\dfrac{f}{h}", fFoisH: "f\\cdot h", gFoisH: "g\\cdot h", iSurF: "\\dfrac{i}{f}" };
/** Nom de la fonction étudiée (« f+g », « \dfrac{f}{h} »…). */
export const nomL = (e: ExerciceDomaines | ExerciceExpressions): string => (e.variante === "domaines" ? OP_L[e.op] : COMB_L[e.combinaison]);
/** « (f+g)(x) », « \left(\dfrac{f}{h}\right)(x) ». */
export function appelL(nom: string, x = "x"): string {
  return nom.startsWith("\\dfrac") ? `\\left(${nom}\\right)(${x})` : `(${nom})(${x})`;
}
export const domL = (nom: string): string => `\\operatorname{dom}${nom.startsWith("\\dfrac") ? nom : `(${nom})`}`;
const intervalleFermeL = (g: number, d: number) => `[${g}\\,;${d}]`;
const listeL = (xs: number[]) => xs.map((x) => `${x}`).join("\\text{ et }");
export const listeEnsL = (xs: number[]): string => (xs.length === 0 ? "\\varnothing" : `\\{${xs.join("\\,;")}\\}`);

export const fExprL = (e: ExerciceExpressions): string => (e.alpha > 0 ? `x+${e.alpha}` : `x-${-e.alpha}`);
export const gExprL = (e: ExerciceExpressions): string => `${e.k < 0 ? "-" : ""}\\dfrac{${Math.abs(e.k)}}{x}`;
export const iExprL = (e: ExerciceExpressions): string => `x^3${e.m > 0 ? "-" : "+"}${Math.abs(e.m ** 3)}`;

/** Expression de la combinaison, écrite « f(x) op g(x) » avec les expressions, puis simplifiée. */
export function expressionL(e: ExerciceExpressions): { brute: string; simple: string } {
  const f = fExprL(e);
  const g = gExprL(e);
  const kAbs = Math.abs(e.k);
  switch (e.combinaison) {
    case "fPlusG":
      return { brute: `${f}${e.k < 0 ? "" : "+"}${g}`, simple: `\\dfrac{x^2${e.alpha > 0 ? "+" : "-"}${Math.abs(e.alpha) === 1 ? "" : Math.abs(e.alpha)}x${e.k < 0 ? "-" : "+"}${kAbs}}{x}` };
    case "fFoisG":
      return { brute: `(${f})\\cdot\\left(${g}\\right)`, simple: `${e.k < 0 ? "-" : ""}\\dfrac{${kAbs === 1 ? "" : kAbs}(${f})}{x}` };
    case "fSurH":
      return { brute: `\\dfrac{${f}}{\\sqrt{x}}`, simple: `\\dfrac{${f}}{\\sqrt{x}}` };
    case "fFoisH":
      return { brute: `(${f})\\sqrt{x}`, simple: `(${f})\\sqrt{x}` };
    case "gFoisH":
      return { brute: `${g}\\cdot\\sqrt{x}`, simple: `${e.k < 0 ? "-" : ""}\\dfrac{${kAbs === 1 ? "" : kAbs}\\sqrt{x}}{x}` };
    case "iSurF":
      return { brute: `\\dfrac{${iExprL(e)}}{${f}}`, simple: `\\dfrac{${iExprL(e)}}{${f}}` };
  }
}

/** Valeur lue sur la courbe (graphes). */
export const fEn = (e: ExerciceGraphes, x: number): number => valeurNoeuds(e.noeudsF, x);
export const gEn = (e: ExerciceGraphes, x: number): number => valeurNoeuds(e.noeudsG, x);
export function valeurGraphe(e: ExerciceGraphes, p: P): number | null {
  if (p === "somme") return fEn(e, e.xSomme) + gEn(e, e.xSomme);
  if (p === "produit") return fEn(e, e.xProduit) * gEn(e, e.xProduit);
  return e.quotientExiste ? fEn(e, e.xQuotient) / gEn(e, e.xQuotient) : null;
}
export const quotientL = (e: ExerciceGraphes): string => latexF(fr56(fEn(e, e.xQuotient), gEn(e, e.xQuotient)));

/** Figure : courbes de f (trait plein, bleu) et de g (pointillés, orange) sur [−4 ; 4], quadrillage d'une unité. */
export function figureGraphes(e: ExerciceGraphes): string {
  const dans = (x: number) => x >= -4 - 1e-9 && x <= 4 + 1e-9;
  return construireSvgFonction((x) => (dans(x) ? valeurNoeuds(e.noeudsF, x) : null), { xMin: -5, xMax: 5, yMin: -4, yMax: 6 }, {
    largeur: 300,
    hauteur: 300,
    couleurCourbe: "#1971c2",
    courbesSecondaires: [{ evaluer: (x) => (dans(x) ? valeurNoeuds(e.noeudsG, x) : null), couleur: "#d9480f", pointilles: true }],
    legende: [
      { texte: "courbe de f", couleur: "#1971c2" },
      { texte: "courbe de g", couleur: "#d9480f", pointilles: true },
    ],
    legendeSous: true,
    grille: { pasX: 1, pasY: 1, etiquetteX: 1, etiquetteY: 1 },
  });
}

/* --- consignes ------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  if (e.variante === "domaines")
    return [
      tx("On ne connaît pas les expressions de f et de g. On sait seulement que "),
      lx(`\\operatorname{dom} f=${intervalleFermeL(e.a, e.b)}`),
      tx(", que f s'annule seulement en "),
      lx(listeL(e.zerosF)),
      tx(", que "),
      lx(`\\operatorname{dom} g=${intervalleFermeL(e.c, e.d)}`),
      tx(" et que g s'annule seulement en "),
      lx(listeL(e.zerosG)),
      tx("."),
    ];
  if (e.variante === "expressions") return [tx("On considère "), lx(`{f(x)=${fExprL(e)}}`), tx(", "), lx(`{g(x)=${gExprL(e)}}`), tx(", "), lx("{h(x)=\\sqrt{x}}"), tx(" et "), lx(`{i(x)=${iExprL(e)}}`), tx(". On étudie la fonction "), lx(COMB_L[e.combinaison]), tx(".")];
  return [tx("Le graphique montre la courbe de f (trait plein) et celle de g (pointillés), sur "), lx("[-4\\,;4]"), tx(". Les valeurs aux abscisses entières se lisent sur le quadrillage.")];
}

export function libelle(e: E, p: P): string {
  return { domaine: "Domaine", zeros: "Zéros", expression: "Expression", somme: "Somme", produit: "Produit", quotient: "Quotient" }[p] + (e.variante === "graphes" ? " en un point" : "");
}

export function consigne(e: E, p: P): Frag[] {
  if (e.variante === "graphes") {
    if (p === "somme") return [tx("Calcule "), lx(appelL("f+g", `${e.xSomme}`)), tx(".")];
    if (p === "produit") return [tx("Calcule "), lx(appelL("f\\cdot g", `${e.xProduit}`)), tx(".")];
    return [tx("Calcule "), lx(appelL("\\dfrac{f}{g}", `${e.xQuotient}`)), tx(". Écris « n'existe pas » si ce nombre n'existe pas.")];
  }
  const nom = nomL(e);
  switch (p) {
    case "expression":
      return [tx("Écris l'expression de "), lx(appelL(nom)), tx(".")];
    case "domaine":
      return [tx("Détermine le domaine de "), lx(nom), tx(".")];
    default:
      if (estChoix(e, p)) return [tx("Que peux-tu dire des zéros de "), lx(nom), tx(" ?")];
      return [tx("Donne les zéros de "), lx(nom), tx(". Écris « aucun » s'il n'y en a pas.")];
  }
}

/** Consigne à l'écran (lot 2 de la saisie) : « aucun » et « n'existe pas » se choisissent par des boutons, ils ne
 * s'écrivent plus (le papier garde `consigne`). */
export function consigneEcran(e: E, p: P): Frag[] {
  if (e.variante === "graphes" && p === "quotient") return [tx("Calcule "), lx(appelL("\\dfrac{f}{g}", `${e.xQuotient}`)), tx(", si ce nombre existe.")];
  if (e.variante !== "graphes" && p === "zeros" && !estChoix(e, p)) return [tx("Détermine les zéros de "), lx(nomL(e)), tx(" : un champ par zéro.")];
  return consigne(e, p);
}

/* --- modes ----------------------------------------------------------------------------------- */

const OPTIONS_SOMME: OptionEcran[] = [
  { id: "union", fragments: [tx("Ce sont les zéros de f et ceux de g, dans le domaine de f + g.")] },
  { id: "communs", fragments: [tx("Ce sont exactement les zéros communs à f et à g, et aucun autre.")] },
  { id: "surs", fragments: [tx("Les zéros communs à f et à g (s'il y en a) en sont. Pour les autres, on ne peut pas savoir sans les expressions.")] },
  { id: "aucun", fragments: [tx("f + g n'a aucun zéro.")] },
];

/** Saisie d'ensemble : « ℝ₀ », « R0 » → ℝ ∖ {0} ; « ℝ⁺ » → [0 ; +∞[ ; « ℝ₀⁺ » → ]0 ; +∞[. */
export function normaliserEnsemble(texte: string): string {
  return texte
    .replace(/(ℝ|IR|R)\s*(₀|_?0)\s*(⁺|\^?\+)/g, "]0 ; +∞[")
    .replace(/(ℝ|IR|R)\s*(⁺|\^?\+)/g, "[0 ; +∞[")
    .replace(/(ℝ|IR|R)\s*(₀|_0|0)(?![\d,.])/g, "ℝ ∖ {0}");
}

export function mode(e: E, p: P): ModeEcran {
  if (estChoix(e, p)) return { type: "choix", options: OPTIONS_SOMME };
  if (p === "domaine" && e.variante !== "graphes") {
    return { type: "ensemble", prefixApercu: `${domL(nomL(e))}=` };
  }
  if (p === "zeros") return { type: "champs", champs: [{ label: "Zéro", labelLatex: "x=", placeholder: "ex : −7/2", saisie: { type: "liste", ajouter: "+ Ajouter un zéro", aucune: { libelle: "Aucun zéro", auMoinsUne: "Au moins un zéro", valeur: "aucun" } } }] };
  if (p === "expression" && e.variante === "expressions") return { type: "champs", champs: [{ label: "Expression", labelLatex: `${appelL(COMB_L[e.combinaison])}=`, placeholder: "ex : 3x^2 − √x", apercu: true, aideSaisie: aideSaisie({ racine: true, puissance: true }) }] };
  if (e.variante === "graphes") {
    const x = p === "somme" ? e.xSomme : p === "produit" ? e.xProduit : e.xQuotient;
    const nom = p === "somme" ? "f+g" : p === "produit" ? "f\\cdot g" : "\\dfrac{f}{g}";
    const champ: ChampEcran = { label: libelle(e, p), labelLatex: `${appelL(nom, `${x}`)}=`, placeholder: "ex : 7/2" };
    return { type: "champs", champs: [p === "quotient" ? { ...champ, saisie: { type: "existence", valeur: "n'existe pas" } } : champ] };
  }
  return { type: "champs", champs: [] };
}

export const bonneOption = (e: E, p: P): string => (estChoix(e, p) ? "surs" : "");

/* --- aides ----------------------------------------------------------------------------------- */

export function aide1(e: E, p: P): AideEcran {
  switch (p) {
    case "domaine":
      if (e.variante === "domaines" && e.op === "quotient") return { texte: [tx(`f ⁄ g existe là où f et g existent toutes les deux, sauf là où g s'annule ${COURS} :`)], latex: "\\operatorname{dom}\\dfrac{f}{g}=(\\operatorname{dom} f\\cap\\operatorname{dom} g)\\setminus\\{x : g(x)=0\\}" };
      if (e.variante === "domaines") return { texte: [tx(`f + g et f · g existent là où f et g existent toutes les deux : c'est l'intersection des domaines ${COURS}.`)], latex: "\\operatorname{dom}(f+g)=\\operatorname{dom}(f\\cdot g)=\\operatorname{dom} f\\cap\\operatorname{dom} g" };
      return { texte: [tx(`Une combinaison existe là où chaque fonction existe ${COURS}. Écris les conditions d'existence de chaque fonction ${COURS_CE}. Pour un quotient, retire en plus les zéros du dénominateur.`)] };
    case "zeros":
      if (e.variante === "domaines" && e.op === "somme") return { texte: [tx("Calcule f(x) + g(x) en un zéro commun, puis en un zéro de f seulement : g(x) n'y vaut pas 0.")] };
      if (e.variante === "domaines" && e.op === "produit") return { texte: [tx("Un produit est nul exactement quand un de ses facteurs est nul. Garde seulement les nombres du domaine.")] };
      if (e.variante === "domaines") return { texte: [tx("Un quotient est nul exactement quand son numérateur est nul et son dénominateur ne l'est pas.")] };
      return { texte: [tx("Résous l'équation « expression = 0 », puis garde seulement les solutions qui sont dans le domaine.")] };
    case "expression":
      // Trois définitions en fragments EN LIGNE (une formule par fragment) : la ligne se coupe entre elles à 390 px ; en un seul
      // bloc `latex` (56gen66), la troisième sortait de l'écran.
      return { texte: [tx(`On remplace chaque fonction par son expression ${COURS} : `), lx("(f+g)(x)=f(x)+g(x)"), tx(", "), lx("(f\\cdot g)(x)=f(x)\\cdot g(x)"), tx(" et "), lx("\\left(\\dfrac{f}{g}\\right)(x)=\\dfrac{f(x)}{g(x)}"), tx(".")] };
    case "somme":
    case "produit":
    case "quotient":
      return { texte: [tx(`Lis f(x) et g(x) sur le quadrillage, puis fais l'opération ${COURS}. Un quotient n'existe pas si le dénominateur vaut 0.`)] };
  }
}

export function aide2(e: E, p: P): AideEcran | null {
  if (e.variante === "graphes") {
    const x = p === "somme" ? e.xSomme : p === "produit" ? e.xProduit : e.xQuotient;
    return { texte: [tx("Ici, monte depuis "), lx(`x=${x}`), tx(" jusqu'à chaque courbe : la courbe de f (trait plein), puis celle de g (pointillés).")] };
  }
  if (e.variante === "domaines") {
    if (p === "domaine") return { texte: [tx("Ici, l'intersection des deux domaines commence à "), lx(`${Math.max(e.a, e.c)}`), tx(" et finit à "), lx(`${Math.min(e.b, e.d)}`), tx(e.op === "quotient" ? ". Regarde ensuite les zéros de g." : ".")] };
    if (e.op === "somme") return { texte: [tx("Par exemple, en un zéro "), lx("z"), tx(" de f qui n'est pas un zéro de g : "), lx("f(z)+g(z)=0+g(z)\\neq 0"), tx(". Et ailleurs, f(x) et g(x) pourraient être opposés.")] };
    return { texte: [tx("Ici, le domaine est "), lx(ensembleL(e.domaine)), tx(" : vérifie chaque zéro de f et de g.")] };
  }
  if (p === "expression") return { texte: [tx("Ici, remplace f(x), g(x), h(x) ou i(x) par leurs expressions dans "), lx(appelL(COMB_L[e.combinaison])), tx(".")] };
  if (p === "domaine") {
    const conds: Record<Combinaison, string> = { fPlusG: "g n'existe pas en 0.", fFoisG: "g n'existe pas en 0.", fSurH: "√x existe pour x ≥ 0, et il est au dénominateur.", fFoisH: "√x existe pour x ≥ 0 ; f existe partout.", gFoisH: "g n'existe pas en 0, √x existe pour x ≥ 0.", iSurF: "f est au dénominateur : regarde où elle s'annule." };
    return { texte: [tx(`Ici, ${conds[e.combinaison]}`)] };
  }
  return { texte: [tx("Ici, l'expression simplifiée est "), lx(expressionL(e).simple), tx(".")] };
}

export function messageIllisible(e: E, p: P): string {
  if (estChoix(e, p)) return "";
  if (p === "domaine") return "Ensemble non reconnu : construis-le avec les boutons, par exemple ℝ (sauf) 3 ou l'intervalle [−2 ; 5[. Cette saisie ne compte pas comme une tentative.";
  if (p === "zeros") return MESSAGES_56.liste;
  if (p === "expression") return MESSAGES_56.expression;
  return MESSAGES_56.nombre;
}

/* --- réponses -------------------------------------------------------------------------------- */

export function reponse(e: E, p: P): Frag[] {
  if (e.variante === "graphes") {
    const x = p === "somme" ? e.xSomme : p === "produit" ? e.xProduit : e.xQuotient;
    const nom = p === "somme" ? "f+g" : p === "produit" ? "f\\cdot g" : "\\dfrac{f}{g}";
    if (p === "quotient" && !e.quotientExiste) return [lx(appelL(nom, `${x}`)), tx(" n'existe pas : "), lx(`g(${x})=0`), tx(".")];
    const v = p === "quotient" ? quotientL(e) : `${valeurGraphe(e, p)}`;
    return [lx(`${appelL(nom, `${x}`)}=${v}`)];
  }
  const nom = nomL(e);
  if (p === "domaine") return [lx(`${domL(nom)}=${ensembleL(e.domaine)}`)];
  if (p === "expression" && e.variante === "expressions") {
    const ex = expressionL(e);
    return [lx(`${appelL(nom)}=${ex.brute}${ex.brute === ex.simple ? "" : `=${ex.simple}`}`)];
  }
  if (estChoix(e, p) && e.variante === "domaines") {
    return e.zeros.length > 0
      ? [tx("Les zéros communs à f et à g en sont (ici "), lx(listeL(e.zeros)), tx(") ; pour les autres, on ne peut pas savoir sans les expressions.")]
      : [tx("Ici, f et g n'ont aucun zéro commun dans ce domaine : on ne peut rien affirmer sur les zéros de f + g sans les expressions.")];
  }
  return e.zeros.length === 0 ? [tx("Aucun zéro.")] : [tx(e.zeros.length === 1 ? "Un seul zéro : " : "Zéros : "), lx(listeL(e.zeros)), tx(".")];
}

export const recap = reponse;

export function explicationChoix(_e: E, _p: P): string {
  return "En un zéro commun, f(x) + g(x) = 0 + 0 = 0. En un zéro de f seulement, f(x) + g(x) = g(x), qui n'est pas nul. Ailleurs, on ne sait pas.";
}

/** Réponse brève (papier, « Je vérifie »). */
export function reponseBreve(e: E): Frag[] {
  const out: Frag[] = [];
  phases(e).forEach((p, i) => {
    if (i > 0) out.push(tx(" ; "));
    out.push(...reponse(e, p));
  });
  return out;
}
