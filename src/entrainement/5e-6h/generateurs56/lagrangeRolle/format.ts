import { MESSAGES_56 } from "../../commun56/messages56";
import type { AideEcran, ChampEcran, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { latexF, valF } from "../../commun56/fraction56";
import type { ExerciceLagrange } from "./index";
import { decL, decT, sApplique } from "./index";
import { coursPoint } from "../communDerivees56";

/**
 * Couche C — textes de `56gen104` « Théorèmes de Lagrange et de Rolle » (cours, point 7 ; dérivées : points 3 à 5 ;
 * continuité : « Continuité »). Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceLagrange;
export type PhaseLagrange = "continuite" | "derivabilite" | "conclusion" | "taux" | "images" | "deriveeF" | "valeursC" | "moyenne" | "conclusionContexte";
export const COURS_7 = coursPoint(7);
const FIN = " Cette saisie ne compte pas comme une tentative.";

export function phasesLagrange(e: E): PhaseLagrange[] {
  switch (e.variante) {
    case "hypotheses":
      return ["continuite", "derivabilite", "conclusion"];
    case "trouverC":
      return ["taux", "deriveeF", "valeursC"];
    case "rolle":
      return ["images", "deriveeF", "valeursC"];
    case "contexte":
      return ["moyenne", "conclusionContexte"];
  }
}

export const fermeL = (e: E) => `[${e.aL}\\,;\\,${e.bL}]`;
export const ouvertL = (e: E) => `\\mathopen{]}${e.aL}\\,;\\,${e.bL}\\mathclose{[}`;
export const tauxL = (e: E) => `\\dfrac{f(${e.bL})-f(${e.aL})}{${e.bL}-${e.aL.startsWith("-") ? `(${e.aL})` : e.aL}}`;
const cT = (c: number) => String(c).replace("-", "−");

/* ------------------------------------------------------------------------------------------------
 * Contextes
 * ---------------------------------------------------------------------------------------------- */

/** Grandeur moyenne, son étiquette et son unité. */
export function grandeur(e: E): { nom: string; labelLatex: string; unite: string; valeurT: string; valeurL: string } {
  const v = valF(e.taux);
  if (e.contexte === "toboggan") return { nom: "la pente", labelLatex: "p_{\\text{moy}}=", unite: "", valeurT: decT(v), valeurL: decL(v) };
  if (e.contexte === "tgv") return { nom: "l'accélération", labelLatex: "a_{\\text{moy}}=", unite: "m ⁄ s²", valeurT: `${decT(v)} m ⁄ s²`, valeurL: `${decL(v)}\\ \\text{m}/\\text{s}^{2}` };
  return { nom: "la vitesse", labelLatex: "v_{\\text{moy}}=", unite: "km ⁄ h", valeurT: `${decT(v)} km ⁄ h`, valeurL: `${decL(v)}\\ \\text{km}/\\text{h}` };
}

export function situation(e: E): Frag[] {
  const d = e.donnees;
  if (e.contexte === "toboggan")
    return [tx(`Un toboggan descend de ${decT(d[0])} m sur une longueur horizontale de ${decT(d[1])} m. Sa forme est le graphique d'une fonction dérivable `), lx("h"), tx(" (en mètres), avec "), lx(`h(0)=${decL(d[0])}`), tx(" et "), lx(`h(${decL(d[1])})=0`), tx(".")];
  if (e.contexte === "tgv")
    return [tx("La vitesse "), lx("v(t)"), tx(" d'un TGV (en m ⁄ s) est une fonction dérivable du temps "), lx("t"), tx(" (en secondes). À "), lx(`t=${d[0]}`), tx(` s, il roule à ${d[2]} m ⁄ s ; à `), lx(`t=${d[1]}`), tx(` s, à ${d[3]} m ⁄ s.`)];
  return [tx(`Une voiture parcourt ${d[0]} km en ${decT(d[1])} heure${d[1] >= 2 ? "s" : ""}. Sa position `), lx("d(t)"), tx(" (en km) est une fonction dérivable du temps "), lx("t"), tx(" (en heures).")];
}

/* ------------------------------------------------------------------------------------------------
 * Écrans
 * ---------------------------------------------------------------------------------------------- */

export function consigneGenerale(e: E): Frag[] {
  switch (e.variante) {
    case "hypotheses":
      return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur l'intervalle "), lx(fermeL(e)), tx(". Peut-on lui appliquer le théorème de Lagrange ?")];
    case "trouverC":
      return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur "), lx(fermeL(e)), tx(". On cherche les réels "), lx(`c\\in ${ouvertL(e)}`), tx(" où la tangente est parallèle à la sécante passant par les points d'abscisses "), lx(e.aL), tx(" et "), lx(e.bL), tx(".")];
    case "rolle":
      return [tx("On considère la fonction "), lx(`f(x)=${e.fL}`), tx(" sur "), lx(fermeL(e)), tx(". On cherche les réels "), lx(`c\\in ${ouvertL(e)}`), tx(" où la tangente est horizontale.")];
    case "contexte":
      return situation(e);
  }
}

export function libelle(_e: E, p: PhaseLagrange): string {
  return {
    continuite: "Continue sur l'intervalle fermé ?",
    derivabilite: "Dérivable sur l'intervalle ouvert ?",
    conclusion: "Conclusion",
    taux: "Le taux moyen",
    images: "Les images aux bornes",
    deriveeF: "La dérivée",
    valeursC: "Les valeurs de c",
    moyenne: "La moyenne",
    conclusionContexte: "Ce que dit le théorème",
  }[p];
}

export function consigne(e: E, p: PhaseLagrange): Frag[] {
  switch (p) {
    case "continuite":
      return [tx("La fonction "), lx("f"), tx(" est-elle continue sur "), lx(fermeL(e)), tx(" ?")];
    case "derivabilite":
      return [tx("La fonction "), lx("f"), tx(" est-elle dérivable sur "), lx(ouvertL(e)), tx(" ?")];
    case "conclusion":
      return [tx("Que permet d'affirmer le théorème de Lagrange ? Choisis ta réponse.")];
    case "taux":
      return [tx("Calcule le taux moyen "), lx(`${tauxL(e)}`), tx(" (pente de la sécante, valeur exacte).")];
    case "images":
      return [tx("Calcule "), lx(`f(${e.aL})`), tx(" et "), lx(`f(${e.bL})`), tx(".")];
    case "deriveeF":
      return [tx("Calcule "), lx("f'(x)"), tx(".")];
    case "valeursC":
      return e.variante === "rolle"
        ? [tx("Résous "), lx("f'(c)=0"), tx(" : donne toutes les valeurs de "), lx(`c\\in ${ouvertL(e)}`), tx(" (valeurs exactes).")]
        : [tx("Résous "), lx(`f'(c)=${latexF(e.taux)}`), tx(" : donne toutes les valeurs de "), lx(`c\\in ${ouvertL(e)}`), tx(" (valeurs exactes).")];
    case "moyenne":
      return e.contexte === "toboggan"
        ? [tx("Calcule la pente moyenne du toboggan entre "), lx("x=0"), tx(" et "), lx(`x=${decL(e.donnees[1])}`), tx(" (négative s'il descend).")]
        : e.contexte === "tgv"
          ? [tx("Calcule l'accélération moyenne du TGV entre "), lx(`t=${e.donnees[0]}`), tx(" et "), lx(`t=${e.donnees[1]}`), tx(" (en m ⁄ s²).")]
          : [tx("Calcule la vitesse moyenne de la voiture sur ce trajet (en km ⁄ h).")];
    case "conclusionContexte":
      return [tx("Que permet d'affirmer le théorème de Lagrange ? Choisis ta réponse.")];
  }
}

const OUI_NON = (sujet: string, ensemble: string): OptionEcran[] => [
  { id: "oui", fragments: [tx("Oui, "), lx("f"), tx(` est ${sujet} sur `), lx(ensemble), tx(".")] },
  { id: "non", fragments: [tx("Non, "), lx("f"), tx(` n'est pas ${sujet} sur `), lx(ensemble), tx(".")] },
];

export function optionsConclusion(e: E): OptionEcran[] {
  const egal: Frag[] = [lx(`f'(c)=${tauxL(e)}`)];
  return [
    { id: "existe", fragments: [tx("Le théorème s'applique : il existe au moins un réel "), lx(`c\\in ${ouvertL(e)}`), tx(" tel que "), ...egal, tx(".")] },
    { id: "rien", fragments: [tx("Le théorème ne s'applique pas : il ne permet rien d'affirmer.")] },
    { id: "aucun", fragments: [tx("Il n'existe aucun réel "), lx(`c\\in ${ouvertL(e)}`), tx(" tel que "), ...egal, tx(".")] },
    { id: "unique", fragments: [tx("Il existe exactement un réel "), lx(`c\\in ${ouvertL(e)}`), tx(" tel que "), ...egal, tx(".")] },
  ];
}

export function optionsContexte(e: E): OptionEcran[] {
  const g = grandeur(e);
  const lieu = e.contexte === "toboggan" ? "en au moins un point du toboggan" : "à au moins un instant du trajet";
  const milieu = e.contexte === "toboggan" ? "exactement au milieu du toboggan" : "exactement au milieu du trajet (en temps)";
  const partout = e.contexte === "toboggan" ? "en chaque point du toboggan" : "à chaque instant du trajet";
  const quoi = e.contexte === "toboggan" ? "la pente" : e.contexte === "tgv" ? "l'accélération instantanée" : "la vitesse affichée au compteur";
  const val = e.contexte === "toboggan" ? `${g.valeurT} (une descente de ${decT(-100 * valF(e.taux))} %)` : g.valeurT;
  return [
    { id: "existe", fragments: [tx(`${lieu.charAt(0).toUpperCase()}${lieu.slice(1)}, ${quoi} vaut exactement ${val}.`)] },
    { id: "milieu", fragments: [tx(`${quoi.charAt(0).toUpperCase()}${quoi.slice(1)} vaut exactement ${val}, ${milieu}.`)] },
    { id: "partout", fragments: [tx(`${quoi.charAt(0).toUpperCase()}${quoi.slice(1)} vaut ${val} ${partout}.`)] },
    { id: "rien", fragments: [tx("On ne peut rien affirmer sans connaître la formule de la fonction.")] },
  ];
}

const PH_VALEURS = "ex : 7/9";

export function champs(e: E, p: PhaseLagrange): ChampEcran[] {
  switch (p) {
    case "taux":
      return [{ label: "taux moyen", labelLatex: "\\text{taux}=", placeholder: "ex : 13/17" }];
    case "images":
      return [
        { label: `f(${e.aL})`, labelLatex: `f(${e.aL})=`, placeholder: "ex : 2,75" },
        { label: `f(${e.bL})`, labelLatex: `f(${e.bL})=`, placeholder: "ex : 2,75" },
      ];
    case "deriveeF":
      return [{ label: "f'(x)", labelLatex: "f'(x)=", placeholder: "ex : 6x^5 − sin(x)", apercu: true, aideSaisie: "Saisie : ^ pour une puissance, sqrt(…) ou √ pour la racine carrée, sin(…), cos(…)." }];
    case "valeursC":
      return [
        {
          label: "valeurs de c",
          labelLatex: "c=",
          placeholder: PH_VALEURS,
          aideSaisie: "Saisie : sqrt(…) ou √ pour la racine carrée, pi pour π, / pour une fraction.",
          saisie: { type: "liste", ajouter: "+ Ajouter une valeur", etiquette: (i, n) => (n === 1 ? "c=" : `c_{${i + 1}}=`) },
        },
      ];
    case "moyenne": {
      const g = grandeur(e);
      return [{ label: "moyenne", labelLatex: g.labelLatex, ...(g.unite ? { unite: g.unite } : {}), placeholder: "ex : 2,75" }];
    }
    default:
      return [];
  }
}

export function mode(e: E, p: PhaseLagrange): ModeEcran {
  if (p === "continuite") return { type: "choix", options: OUI_NON("continue", fermeL(e)) };
  if (p === "derivabilite") return { type: "choix", options: OUI_NON("dérivable", ouvertL(e)) };
  if (p === "conclusion") return { type: "choix", options: optionsConclusion(e) };
  if (p === "conclusionContexte") return { type: "choix", options: optionsContexte(e) };
  return { type: "champs", champs: champs(e, p) };
}

export const estChoix = (_e: E, p: PhaseLagrange) => p === "continuite" || p === "derivabilite" || p === "conclusion" || p === "conclusionContexte";

export function bonneOption(e: E, p: PhaseLagrange): string {
  if (p === "continuite") return e.continue ? "oui" : "non";
  if (p === "derivabilite") return e.derivable ? "oui" : "non";
  if (p === "conclusion") return sApplique(e) ? "existe" : "rien";
  return "existe";
}

/** Pourquoi f est (ou n'est pas) continue ⁄ dérivable (texte brut). */
export function raisonContinuite(e: E): string {
  const c = cT(e.c);
  switch (e.forme) {
    case "polynome":
      return "C'est un polynôme : il est continu partout.";
    case "racineBord":
      return `La racine est définie et continue pour x ⩾ ${cT(e.a)}, donc sur tout l'intervalle fermé.`;
    case "absHors":
    case "absDedans":
    case "cubiqueDedans":
      return "Cette fonction est continue partout.";
    case "inverseHors":
      return `Le dénominateur ne s'annule qu'en x = ${c}, hors de l'intervalle : f est continue sur l'intervalle.`;
    case "inverseDedans":
      return `f n'est pas définie en x = ${c}, qui est dans l'intervalle.`;
    case "saut":
      return `Le graphique fait un saut en x = ${c} : les deux morceaux ne se rejoignent pas.`;
    default:
      return "";
  }
}
export function raisonDerivabilite(e: E): string {
  const c = cT(e.c);
  switch (e.forme) {
    case "polynome":
      return "Un polynôme est dérivable partout.";
    case "racineBord":
      return `La racine n'est pas dérivable en x = ${cT(e.a)} seulement (tangente verticale), qui n'est pas dans l'intervalle ouvert.`;
    case "absHors":
      return `La valeur absolue n'a un point anguleux qu'en x = ${c}, hors de l'intervalle.`;
    case "absDedans":
      return `Point anguleux en x = ${c} (pentes −1 et 1) : f n'est pas dérivable en ${c}.`;
    case "cubiqueDedans":
      return `Tangente verticale en x = ${c} : f n'est pas dérivable en ${c}.`;
    case "inverseHors":
      return "Un quotient de polynômes est dérivable là où son dénominateur ne s'annule pas.";
    case "inverseDedans":
    case "saut":
      return `f n'est même pas continue en x = ${c} : elle n'y est pas dérivable.`;
    default:
      return "";
  }
}

export function explicationChoix(e: E, p: PhaseLagrange): string {
  if (p === "continuite") return raisonContinuite(e);
  if (p === "derivabilite") return raisonDerivabilite(e);
  if (p === "conclusion") return sApplique(e) ? "Les deux hypothèses sont vérifiées : le théorème garantit au moins un réel c, sans dire combien." : "Une hypothèse manque : le théorème ne dit rien. Il peut quand même exister un tel c, ou non.";
  return "La fonction est continue et dérivable : le théorème de Lagrange garantit un point (ou un instant) où la valeur instantanée égale la moyenne, sans dire où.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

const ENONCE_L = (): AideEcran => ({
  texte: [tx(`Théorème de Lagrange ${COURS_7} : si `), lx("f"), tx(" est continue sur "), lx("[a\\,;\\,b]"), tx(" et dérivable sur "), lx("\\mathopen{]}a\\,;\\,b\\mathclose{[}"), tx(", alors il existe "), lx("c\\in\\mathopen{]}a\\,;\\,b\\mathclose{[}"), tx(" tel que :")],
  latex: "f'(c)=\\dfrac{f(b)-f(a)}{b-a}",
});

export function aide1(e: E, p: PhaseLagrange): AideEcran {
  switch (p) {
    case "continuite":
      return { texte: [tx("Une fonction n'est pas continue en un réel où elle n'est pas définie, ou où son graphique fait un saut.")] };
    case "derivabilite":
      return { texte: [tx(`Une fonction n'est pas dérivable en un point anguleux, en un point à tangente verticale, ou là où elle n'est pas continue ${coursPoint(6)}.`)] };
    case "conclusion":
    case "conclusionContexte":
      return ENONCE_L();
    case "taux":
      return { texte: [tx("Le taux moyen est la pente de la sécante :")], latex: "\\dfrac{f(b)-f(a)}{b-a}" };
    case "images":
      return { texte: [tx(`Théorème de Rolle ${COURS_7} : si, en plus des hypothèses de Lagrange, `), lx("f(a)=f(b)"), tx(", alors il existe "), lx("c"), tx(" tel que "), lx("f'(c)=0"), tx(". Vérifie d'abord l'égalité.")] };
    case "deriveeF":
      return { texte: [tx(`Utilise les dérivées usuelles et les règles de calcul ${coursPoint(3)}.`)] };
    case "valeursC":
      return { texte: [tx("Résous l'équation, puis garde seulement les solutions strictement comprises entre "), lx(e.aL), tx(" et "), lx(e.bL), tx(".")] };
    case "moyenne":
      return { texte: [tx("Une moyenne de variation, c'est la variation divisée par la durée (ou la longueur) :")], latex: "\\dfrac{\\text{valeur finale}-\\text{valeur initiale}}{\\text{fin}-\\text{début}}" };
  }
}

export function aide2(e: E, p: PhaseLagrange): AideEcran | null {
  switch (p) {
    case "continuite":
      return { texte: [tx("Ici, regarde ce qui se passe en "), lx(`x=${Number.isNaN(e.c) ? e.aL : e.c}`), tx(" : ce réel est-il dans "), lx(fermeL(e)), tx(" ?")] };
    case "derivabilite":
      return { texte: [tx("Ici, le seul réel à surveiller est "), lx(`x=${Number.isNaN(e.c) ? e.aL : e.c}`), tx(" : est-il dans l'intervalle ouvert "), lx(ouvertL(e)), tx(" ?")] };
    case "conclusion":
      return { texte: [tx("Ici, relis tes deux réponses : les deux hypothèses sont-elles vérifiées ? Le théorème ne dit jamais combien il y a de réels c.")] };
    case "conclusionContexte":
      return { texte: [tx("Ici, la fonction est dérivable : le théorème s'applique. Il dit qu'un tel point existe, pas où il se trouve.")] };
    case "taux":
      return { texte: [tx("Ici, calcule "), lx(`f(${e.aL})`), tx(" et "), lx(`f(${e.bL})`), tx(", puis divise leur différence par "), lx(`${e.bL}-${e.aL.startsWith("-") ? `(${e.aL})` : e.aL}`), tx(".")] };
    case "images":
      return { texte: [tx("Ici, remplace "), lx("x"), tx(" par "), lx(e.aL), tx(", puis par "), lx(e.bL), tx(".")] };
    case "deriveeF":
      return { texte: [tx("Ici, dérive "), lx(e.fL), tx(".")] };
    case "valeursC":
      return { texte: [tx("Ici, l'équation à résoudre est "), lx(e.equationL), tx(".")] };
    case "moyenne":
      return e.contexte === "toboggan"
        ? { texte: [tx("Ici, la hauteur passe de "), lx(decL(e.donnees[0])), tx(" à "), lx("0"), tx(" sur "), lx(`${decL(e.donnees[1])}`), tx(" m.")] }
        : e.contexte === "tgv"
          ? { texte: [tx("Ici, la vitesse passe de "), lx(`${e.donnees[2]}`), tx(" à "), lx(`${e.donnees[3]}`), tx(" m ⁄ s en "), lx(`${e.donnees[1] - e.donnees[0]}`), tx(" s.")] }
          : { texte: [tx("Ici, divise la distance par la durée : "), lx(`\\dfrac{${e.donnees[0]}}{${decL(e.donnees[1])}}`), tx(".")] };
  }
}

export function messageIllisible(_e: E, p: PhaseLagrange): string {
  if (p === "deriveeF") return "Expression non reconnue : vérifie les parenthèses, les signes et la place de x (par exemple 3x^2 − 1 ou 1/(2sqrt(x)))." + FIN;
  if (p === "valeursC") return "Valeur non reconnue : écris chaque valeur dans sa case, par exemple −3, 7/2, π/2 (ou pi/2) ou 2 + √3." + FIN;
  if (p === "taux" || p === "images" || p === "moyenne") return MESSAGES_56.nombre;
  return "";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export const solutionsL = (e: E) => (e.solutions.length === 1 ? `c=${e.solutions[0].l}` : e.solutions.map((s, i) => `c_{${i + 1}}=${s.l}`).join("\\ \\text{ et }\\ "));

export function reponse(e: E, p: PhaseLagrange): Frag[] {
  switch (p) {
    case "continuite":
    case "derivabilite":
      return OUI_NON(p === "continuite" ? "continue" : "dérivable", p === "continuite" ? fermeL(e) : ouvertL(e)).find((o) => o.id === bonneOption(e, p))!.fragments;
    case "conclusion":
      return optionsConclusion(e).find((o) => o.id === bonneOption(e, p))!.fragments;
    case "conclusionContexte":
      return optionsContexte(e)[0].fragments;
    case "taux":
      return [lx(`${tauxL(e)}=${latexF(e.taux)}`)];
    case "images":
      return [lx(`f(${e.aL})=${latexF(e.fa)}`), tx(" et "), lx(`f(${e.bL})=${latexF(e.fb)}`)];
    case "deriveeF":
      return [lx(`f'(x)=${e.fpL}`)];
    case "valeursC":
      return [lx(solutionsL(e))];
    case "moyenne": {
      const g = grandeur(e);
      return [lx(`${g.labelLatex}${g.valeurL}`)];
    }
  }
}

export const recap = reponse;
