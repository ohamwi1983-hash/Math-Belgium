import type { AideEcran, ChampEcran, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { aideSaisie, lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { nbL } from "../../commun56/lecture56";
import { FIN, coursPoint } from "../communApplicationsDerivees";
import type { ExerciceTL } from "./index";

/**
 * Couche C — textes de `56gen108` « Taux liés » (cours, point 16). Source unique de l'écran, des aides, du corrigé et du
 * papier.
 */

type E = ExerciceTL;
export type PhaseTL = "relation" | "derivee" | "valeur";
export const COURS_16 = coursPoint(16);

export const phasesTL = (_e: E): PhaseTL[] => ["relation", "derivee", "valeur"];

export function consigneGenerale(e: E): Frag[] {
  return [...e.situation, tx(" "), ...e.question];
}

export function libelle(_e: E, p: PhaseTL): string {
  return { relation: "La relation", derivee: "La relation dérivée", valeur: "La vitesse cherchée" }[p];
}

/** Nom de la vitesse cherchée en KaTeX (« y' », « h' »). */
const cherchee = (e: E) => e.champs[e.champs.length - 1].labelLatex.replace("=", "");

export function consigne(e: E, p: PhaseTL): Frag[] {
  switch (p) {
    case "relation":
      return [tx(`Quelle relation lie ${e.grandeurs} à chaque instant ? Choisis ta réponse.`)];
    case "derivee":
      return [tx("Dérive cette relation par rapport au temps. Quelle égalité obtiens-tu ? Choisis ta réponse.")];
    case "valeur":
      return e.champs.length === 2
        ? [tx("Calcule "), lx(e.champs[0].labelLatex.replace("=", "")), tx(" à cet instant, puis "), lx(cherchee(e)), tx(" (valeurs exactes, ou arrondies au millième).")]
        : [tx("Calcule "), lx(cherchee(e)), tx(" à cet instant (valeur exacte, ou arrondie au millième).")];
  }
}

export function mode(e: E, p: PhaseTL): ModeEcran {
  if (p === "relation") return { type: "choix", options: e.optionsRelation };
  if (p === "derivee") return { type: "choix", options: e.optionsDerivee };
  return { type: "champs", champs: champs(e) };
}

function champs(e: E): ChampEcran[] {
  return e.champs.map((c, i) => ({
    label: c.label,
    labelLatex: c.labelLatex,
    ...(c.unite ? { unite: c.unite } : {}),
    placeholder: i === 0 && e.champs.length === 2 ? "ex : 7√5 ou 7sqrt(5)" : "ex : −17/(9π) ou −17/(9pi)",
    ...(i === e.champs.length - 1 ? { aideSaisie: aideSaisie({ pi: true, racine: true }) } : {}),
  }));
}

export function bonneOption(_e: E, _p: PhaseTL): string {
  return "juste";
}

export function explicationChoix(e: E, p: PhaseTL): string {
  if (p === "relation") return "La relation doit être vraie à chaque instant, pour toutes les valeurs des grandeurs.";
  return e.variante === "hyperbole"
    ? "x et y dépendent du temps : on dérive le produit x·y avec la règle du produit, et la constante donne 0."
    : "Chaque grandeur dépend du temps : règle de la chaîne, (u²)′ = 2u·u′ et (u³)′ = 3u²·u′. La constante donne 0.";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(_e: E, p: PhaseTL): AideEcran {
  switch (p) {
    case "relation":
      return { texte: [tx(`Taux liés ${COURS_16} : on cherche d'abord une égalité entre les grandeurs, vraie à chaque instant, sans encore remplacer par les valeurs de l'instant.`)] };
    case "derivee":
      return { texte: [tx("On dérive chaque côté de l'égalité par rapport au temps. Une grandeur qui dépend du temps se dérive avec la règle de la chaîne :")], latex: "\\big(u^{2}\\big)'=2u\\,u'\\qquad\\big(u^{3}\\big)'=3u^{2}\\,u'\\qquad(u\\,v)'=u'\\,v+u\\,v'" };
    case "valeur":
      return { texte: [tx("Remplace par les valeurs de l'instant, puis isole la vitesse cherchée. Une grandeur qui diminue a une vitesse négative.")] };
  }
}

export function aide2(e: E, p: PhaseTL): AideEcran | null {
  switch (p) {
    case "relation":
      return { texte: [tx(e.utiliseRelation)] };
    case "derivee":
      return { texte: [tx("Ici, ne remplace pas encore par les valeurs de l'instant : elles changent avec le temps. Seule la constante a une dérivée nulle.")] };
    case "valeur": {
      const v = e.champs[e.champs.length - 1];
      return { texte: [tx("Ici, pars de "), lx(e.deriveeL), tx(` et isole ${v.nom}. ${e.diminue ? "Le résultat doit être négatif : la grandeur diminue." : "Le résultat doit être positif : la grandeur augmente."}`)] };
    }
  }
}

export function messageIllisible(_e: E, p: PhaseTL): string {
  if (p !== "valeur") return "";
  return "Nombre non reconnu : écris un nombre, par exemple −0,125, 3/40, 2√3 (ou 2sqrt(3)) ou 5/π (ou 5/pi)." + FIN;
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

const approxL = (x: number, exacte: string) => (Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-9 && !/sqrt|pi/.test(exacte) ? "" : `\\approx ${nbL(x, 3)}`);

export function reponse(e: E, p: PhaseTL): Frag[] {
  switch (p) {
    case "relation":
      return [lx(e.relationL)];
    case "derivee":
      return [lx(e.deriveeL)];
    case "valeur":
      return e.champs.flatMap((c, i) => [...(i > 0 ? [tx(" ; ")] : []), lx(`${c.labelLatex}${c.exacteL}${approxL(c.valeur, c.exacteL)}`), ...(c.unite ? [tx(` ${c.unite.replace("/", " ⁄ ")}`)] : [])]);
  }
}

export const recap = reponse;
