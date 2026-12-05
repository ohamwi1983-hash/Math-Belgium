// Copie 5e (6h) de `5e-4h/ui5e/formatRelevesSinusoide.ts` (56gen41 ← 5gen57, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ExerciceRelevesSinusoide } from "../core/relevesSinusoide";
import type { AideEcran, ChampEcran, Frag, TableauDonnees } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { exactA, nbL, nbT } from "../../../../5e-4h/ui5e/nombresTrigo";
import { JUNEAU } from "../index";

/**
 * Couche C — textes de `56gen41` « Modéliser des relevés réels par une sinusoïde » (copie enrichie de 5gen57).
 * Source unique de l'écran, du récapitulatif, du corrigé et du papier. Écrans : lecture, A b ω, φ (modèle),
 * prévision, et pour Uccle et la marée des douzièmes un écran « écart » (tableau − modèle). L'écran « durée
 * au-dessus d'un seuil » de 5gen57 (une inéquation) est retiré.
 */

type E = ExerciceRelevesSinusoide;
export type PhaseReleves = "lecture" | "parametres" | "phase" | "prevision" | "ecart";

export function phasesReleves(e: E): PhaseReleves[] {
  return e.ecart ? ["lecture", "parametres", "phase", "prevision", "ecart"] : ["lecture", "parametres", "phase", "prevision"];
}

export const nomF = (e: E) => (e.variante === "maree" || e.variante === "maree12" ? "h" : e.variante === "jour" || e.variante === "juneau" ? "d" : "\\theta");
export const vL = (e: E, x: number, dec = e.decimales) => nbL(x, dec);
export const vT = (e: E, x: number, dec = e.decimales) => nbT(x, dec);
/** A et b : exacts (jusqu'à 4 décimales). */
export const pL = (x: number) => nbL(x, 4);
export const TL = (e: E) => nbL(e.T, 2);
export const omegaExactL = (e: E) => `\\dfrac{2\\pi}{${TL(e)}}`;
export const omegaL = (e: E) => `${omegaExactL(e)}\\approx ${nbL(e.omega, 4, true)}`;
export const phiL = (e: E) => nbL(e.phi, 2, true);
export const uniteLongue = (e: E) => (e.variante === "maree" || e.variante === "maree12" || e.variante === "temp24h" ? "heures" : e.uniteTemps);
const uniteCourte = (e: E) => (e.variante === "maree" || e.variante === "maree12" || e.variante === "temp24h" ? "h" : e.uniteTemps);
const FORME = (nom: string) => `${nom}(t)=A\\sin(\\omega t+\\varphi)+b`;

export function modeleL(e: E): string {
  const p = e.phi < 0 ? `-${nbL(-e.phi, 2, true)}` : `+${nbL(e.phi, 2, true)}`;
  const o = nbL(e.omega, 4, true);
  return `${nomF(e)}(t)\\approx ${pL(e.A)}\\sin\\left(${o}\\,t${p}\\right)+${pL(e.b)}`;
}

/** Données de l'énoncé « températures d'une journée » (phrase qui situe le maximum). */
export function donnees24h(e: E): string {
  const i = e.indice24h!;
  const mn = vT(e, e.min, 0);
  const mx = vT(e, e.max, 0);
  if (i.type === "min") return `La température maximale est de ${mx} °C. La température minimale, ${mn} °C, est atteinte à ${i.h} h.`;
  if (i.type === "moyenne") return `La température minimale est de ${mn} °C, la maximale de ${mx} °C. La température moyenne est atteinte pour la première fois à ${i.h} h.`;
  return `La température minimale est de ${mn} °C, la maximale de ${mx} °C. La température moyenne est observée à ${i.h} h et à ${i.h + 12} h ; le maximum est atteint l'après-midi.`;
}

const avecForme = (nom: string): Frag[] => [lx(FORME(nom)), tx(", avec "), lx("A>0"), tx(" et "), lx("\\omega>0"), tx(".")];

export function situation(e: E): Frag[] {
  switch (e.variante) {
    case "maree":
      return [tx(`L'annuaire des marées d'${e.lieu} donne les heures et les hauteurs d'eau d'une journée. t est compté en heures depuis minuit. On modélise la hauteur d'eau (en m) par `), ...avecForme("h")];
    case "jour":
      return [tx(`Le tableau donne la durée du jour à ${e.lieu}, au 21 de plusieurs mois : du lever au coucher du soleil, en heures décimales. t est le nombre de jours depuis le 1er janvier. Le phénomène se répète chaque année : on prend une période de 365 jours. On modélise la durée du jour par `), ...avecForme("d")];
    case "temperature":
      return [tx(`Le tableau donne la température moyenne de chaque mois à ${e.lieu}, sur une année (en °C). t est compté en mois depuis le 1er janvier, au milieu de chaque mois. Le phénomène se répète chaque année (période de 12 mois). On modélise la température moyenne par `), ...avecForme("\\theta")];
    case "juneau":
      return [
        tx(`En 2015, le jour le plus long à Juneau (Alaska) était le 20 juin, 171e jour de l'année. Le soleil est resté levé ${JUNEAU.maxHms}. Une demi-année plus tard, le jour le plus court ne durait que ${JUNEAU.minHms}. L'année 2015 compte 365 jours ; t est le numéro du jour (t = 1 le 1er janvier). On modélise la durée du jour (en heures) par `),
        ...avecForme("d"),
      ];
    case "uccle":
      return [tx("Le tableau donne les températures minimales moyennes de chaque mois à Uccle, entre 1971 et 2000 (en °C). Les mois sont notés t = 1 (janvier), 2, …, 12. Le phénomène se répète chaque année (période de 12 mois). On modélise ces températures par "), ...avecForme("\\theta")];
    case "maree12":
      return [
        tx("Dans un port, la mer monte de la basse mer à la pleine mer en six heures-marée. Le tableau donne les hauteurs d'eau prévues par la règle des douzièmes (t en heures depuis minuit). On modélise la hauteur d'eau (en m) par "),
        ...avecForme("h"),
      ];
    case "temp24h":
      return [tx(`On suit la température d'une journée (t : heure de la journée, t = 0 à minuit ; période de 24 h). La température décroît à partir de minuit. ${donnees24h(e)} On modélise la température (en °C) par `), ...avecForme("\\theta")];
  }
}

const ABREGES: Record<string, string> = { janvier: "janv.", février: "févr.", mars: "mars", avril: "avr.", mai: "mai", juin: "juin", juillet: "juil.", août: "août", septembre: "sept.", octobre: "oct.", novembre: "nov.", décembre: "déc." };

export function tableau(e: E): TableauDonnees | null {
  switch (e.variante) {
    case "maree":
    case "maree12":
      return { entetes: [[tx("Moment")], [tx("Heure")], [lx("t"), tx(" (h)")], [tx("Hauteur (m)")]], lignes: e.releves.map((r) => [r.libelle, r.heure ?? "", nbT(r.t, 1), nbT(r.valeur, e.decimales, true)]) };
    case "jour":
      return { entetes: [[tx("Date")], [lx("t"), tx(" (jours)")], [tx("Durée du jour (h)")]], lignes: e.releves.map((r) => [r.libelle, String(r.t), nbT(r.valeur, e.decimales, true)]) };
    case "temperature":
      return { horizontal: true, entetes: [[tx("Mois")], [lx("t"), tx(" (mois)")], [tx("θ (°C)")]], lignes: e.releves.map((r) => [ABREGES[r.libelle] ?? r.libelle, nbT(r.t, 1), nbT(r.valeur, e.decimales, true)]) };
    case "uccle":
      return { horizontal: true, entetes: [[tx("Mois")], [lx("t")], [tx("θ (°C)")]], lignes: e.releves.map((r) => [ABREGES[r.libelle] ?? r.libelle, String(r.t), nbT(r.valeur, e.decimales)]) };
    case "juneau":
    case "temp24h":
      return null;
  }
}

export function consigneGenerale(e: E): Frag[] {
  return situation(e);
}

export function libelle(_e: E, phase: PhaseReleves): string {
  switch (phase) {
    case "lecture":
      return "Max, min, période";
    case "parametres":
      return "A, b et ω";
    case "phase":
      return "Modèle";
    case "prevision":
      return "Prévision";
    case "ecart":
      return "Écart avec le tableau";
  }
}

function questionPrevision(e: E): string {
  const d = e.decimalesPrev === 1 ? "au dixième" : "au centième";
  switch (e.variante) {
    case "maree":
    case "maree12":
      return `Quelle est la hauteur d'eau prévue par le modèle ${e.libellePrev} (t = ${e.tPrev}), en m, ${d} ?`;
    case "jour":
    case "juneau":
      return `Quelle durée du jour le modèle prévoit-il ${e.libellePrev} (t = ${e.tPrev}), en heures, ${d} ?`;
    case "temperature":
      return `Quelle température moyenne le modèle prévoit-il ${e.libellePrev} (t = ${e.tPrev}), en °C, ${d} ?`;
    case "uccle":
      return `Quelle température minimale moyenne le modèle prévoit-il ${e.libellePrev} (t = ${e.tPrev}), en °C, ${d} ?`;
    case "temp24h":
      return `Quelle température le modèle prévoit-il ${e.libellePrev} (t = ${e.tPrev}), en °C, ${d} ?`;
  }
}

export function questionEcart(e: E): string {
  const x = e.ecart!;
  return e.variante === "uccle"
    ? `Compare le modèle au relevé de ${x.libelle} (t = ${x.t}) : calcule « relevé − valeur du modèle », en °C, au centième.`
    : `Compare la règle des douzièmes au modèle après ${x.libelle} (t = ${nbT(x.t, 1)}) : calcule « hauteur du tableau − valeur du modèle », en m, au centième.`;
}

export function consigne(e: E, phase: PhaseReleves): Frag[] {
  switch (phase) {
    case "lecture":
      if (e.variante === "juneau") return [tx("Écris la durée maximale et la durée minimale en heures décimales (au centième), et donne la période "), lx("T"), tx(" (en jours).")];
      if (e.variante === "temp24h") return [tx("Relève dans l'énoncé la valeur maximale et la valeur minimale, et donne la période "), lx("T"), tx(" (en heures).")];
      if (e.variante === "maree12") return [tx("Lis dans le tableau la valeur maximale et la valeur minimale, et déduis-en la période "), lx("T"), tx(" (en heures).")];
      return [tx(e.tDonnee ? "Lis dans le tableau la valeur maximale et la valeur minimale, et donne la période " : "Lis dans le tableau la valeur maximale et la valeur minimale, et déduis-en la période "), lx("T"), tx(` (en ${uniteLongue(e)}).`)];
    case "parametres":
      return [tx("Calcule l'amplitude "), lx("A"), tx(", le décalage vertical "), lx("b"), tx(" et la pulsation "), lx("\\omega"), tx(" (valeur exacte ou arrondie à quatre décimales).")];
    case "phase":
      if (e.variante === "temp24h") return [tx("Déduis de l'énoncé l'heure "), lx("t_{\\max}"), tx(" du maximum. Calcule ensuite "), lx("\\varphi"), tx(" (dans "), lx("]-\\pi\\,;\\pi]"), tx(", au centième).")];
      return [tx(`Le maximum est atteint en t = ${nbT(e.tMax, 1)}. Calcule `), lx("\\varphi"), tx(" (dans "), lx("]-\\pi\\,;\\pi]"), tx(", au centième).")];
    case "prevision":
      return [tx(questionPrevision(e))];
    case "ecart":
      return [tx(questionEcart(e))];
  }
}

export function champs(e: E, phase: PhaseReleves): ChampEcran[] {
  const u = e.unite;
  switch (phase) {
    case "lecture":
      return [
        { label: "max", labelLatex: "\\max =", unite: u, placeholder: e.variante === "juneau" ? "ex : 15,5" : "ex : 4,6" },
        { label: "min", labelLatex: "\\min =", unite: u, placeholder: "ex : 0,8" },
        { label: "T", labelLatex: "T =", unite: uniteLongue(e), placeholder: "ex : 12,4" },
      ];
    case "parametres":
      return [
        { label: "A", labelLatex: "A =", unite: u, placeholder: "ex : 1,9" },
        { label: "b", labelLatex: "b =", unite: u, placeholder: "ex : 2,7" },
        { label: "ω", labelLatex: "\\omega =", placeholder: "ex : 2π/12,4 (ou 2pi/12,4) ou 0,5067" },
      ];
    case "phase":
      if (e.variante === "temp24h")
        return [
          { label: "t max", labelLatex: "t_{\\max} =", unite: "h", placeholder: "ex : 14" },
          { label: "φ", labelLatex: "\\varphi =", placeholder: "ex : −1,37" },
        ];
      return [{ label: "φ", labelLatex: "\\varphi =", placeholder: "ex : −1,37" }];
    case "prevision":
      return [{ label: "prévision", labelLatex: `${nomF(e)}(${e.tPrev}) =`, unite: u, placeholder: "ex : 3,41" }];
    case "ecart":
      return [{ label: "écart", labelLatex: "\\text{écart} =", unite: u, placeholder: "ex : −0,35" }];
  }
}

const parN = (s: string) => (s.startsWith("-") ? `(${s})` : s);

export function aide1(e: E, phase: PhaseReleves): AideEcran {
  switch (phase) {
    case "lecture":
      if (e.variante === "juneau") return { texte: [tx("Pour passer en heures décimales, divise les minutes par 60 et les secondes par 3600. La période est la durée d'une année.")] };
      if (e.variante === "temp24h") return { texte: [tx("Le maximum et le minimum sont donnés dans l'énoncé ; la période est la durée d'un cycle complet, une journée.")] };
      if (e.variante === "maree12") return { texte: [tx("Le maximum et le minimum se lisent à la pleine mer et à la basse mer. La mer monte pendant une demi-période seulement : la période vaut le double.")] };
      return e.tDonnee
        ? { texte: [tx("Le maximum et le minimum sont la plus grande et la plus petite valeur du tableau. La période est la durée d'un cycle complet, donnée dans l'énoncé.")] }
        : { texte: [tx("Le maximum et le minimum se lisent sur les pleines et basses mers. La période est la durée entre deux pleines mers (pas entre une pleine et une basse mer).")] };
    case "parametres":
      return { texte: [tx("Comme pour la grande roue (cours, point 10) :")], latex: "A=\\dfrac{\\max-\\min}{2}\\qquad b=\\dfrac{\\max+\\min}{2}\\qquad \\omega=\\dfrac{2\\pi}{T}" };
    case "phase":
      if (e.variante === "temp24h")
        return {
          texte: [tx("Quand la courbe monte, elle passe par la valeur moyenne b un quart de période (6 h) avant le maximum. Le minimum vient une demi-période (12 h) avant le maximum. Au maximum, l'argument vaut "), lx("\\dfrac{\\pi}{2}"), tx(" :")],
          latex: "\\varphi=\\dfrac{\\pi}{2}-\\omega\\, t_{\\max}",
        };
      return { texte: [tx("Au maximum, le sinus vaut 1, donc l'argument vaut "), lx("\\dfrac{\\pi}{2}"), tx(" :")], latex: "\\omega\\, t_{\\max}+\\varphi=\\dfrac{\\pi}{2}\\iff\\varphi=\\dfrac{\\pi}{2}-\\omega\\, t_{\\max}" };
    case "prevision":
      return { texte: [tx("Remplace "), lx("t"), tx(" dans le modèle, calculatrice en mode radian.")] };
    case "ecart":
      return { texte: [tx(e.variante === "uccle" ? "Calcule la valeur du modèle pour ce mois (comme à l'écran précédent), puis retranche-la du relevé." : "Calcule la valeur du modèle à cet instant (comme à l'écran précédent), puis retranche-la de la hauteur du tableau.")] };
  }
}

export function aide2(e: E, phase: PhaseReleves): AideEcran | null {
  const nom = nomF(e);
  switch (phase) {
    case "lecture": {
      if (e.variante === "juneau") return { texte: [tx("Ici :")], latex: "18+\\dfrac{16}{60}+\\dfrac{50}{3600}\\qquad 6+\\dfrac{22}{60}+\\dfrac{50}{3600}" };
      if (e.variante === "temp24h") return { texte: [tx(`Ici, le maximum vaut ${vT(e, e.max, 0)} °C, le minimum ${vT(e, e.min, 0)} °C, et la période vaut 24 h.`)] };
      if (e.variante === "maree12") {
        const r0 = e.releves[0];
        const r6 = e.releves[6];
        return { texte: [tx(`Ici, la basse mer est à t = ${nbT(r0.t, 1)} et la pleine mer à t = ${nbT(r6.t, 1)} :`)], latex: `T=2\\times(${nbL(r6.t, 1)}-${nbL(r0.t, 1)})` };
      }
      if (e.tDonnee) return { texte: [tx(e.variante === "jour" ? "Ici, le maximum est au 21 juin, le minimum au 21 décembre, et la période vaut un an." : e.variante === "uccle" ? "Ici, le maximum est en juillet, le minimum en février, et la période vaut un an." : "Ici, le minimum est en janvier, le maximum en juillet, et la période vaut un an.")] };
      const [p1, , p2] = e.releves;
      return { texte: [tx(`Ici, les deux pleines mers sont à t = ${nbT(p1.t, 1)} et t = ${nbT(p2.t, 1)} :`)], latex: `T=${nbL(p2.t, 1)}-${nbL(p1.t, 1)}` };
    }
    case "parametres": {
      const mx = e.variante === "juneau" ? nbL(e.max, 4) : vL(e, e.max);
      const mn = e.variante === "juneau" ? nbL(e.min, 4) : vL(e, e.min);
      return { texte: [tx("Ici :")], latex: `A=\\dfrac{${mx}-${parN(mn)}}{2}\\qquad b=\\dfrac{${mx}+${parN(mn)}}{2}\\qquad\\omega=${omegaExactL(e)}` };
    }
    case "phase":
      if (e.variante === "temp24h") {
        const i = e.indice24h!;
        const txt = i.type === "min" ? `Ici, le minimum est à ${i.h} h : le maximum vient 12 h plus tard.` : i.type === "moyenne" ? `Ici, la courbe monte quand elle passe par la moyenne à ${i.h} h : le maximum vient 6 h plus tard.` : `Ici, la courbe monte à ${i.h} h (le maximum est l'après-midi) : le maximum vient 6 h plus tard.`;
        return { texte: [tx(txt)], latex: `\\varphi=\\dfrac{\\pi}{2}-${omegaExactL(e)}\\cdot t_{\\max}` };
      }
      return { texte: [tx("Ici :")], latex: `\\varphi=\\dfrac{\\pi}{2}-${omegaExactL(e)}\\cdot ${nbL(e.tMax, 1)}` };
    case "prevision":
      return { texte: [tx("Ici, avec les valeurs non arrondies si possible :")], latex: `${nom}(${e.tPrev})=${pL(e.A)}\\sin\\left(${nbL(e.omega, 4, true)}\\cdot ${e.tPrev}${e.phi < 0 ? "-" : "+"}${nbL(Math.abs(e.phi), 2, true)}\\right)+${pL(e.b)}` };
    case "ecart": {
      const x = e.ecart!;
      const tx_ = nbL(x.t, 1);
      return { texte: [tx("Ici :")], latex: `${nbL(x.valeurTable, e.decimales)}-${nom}(${tx_})=${nbL(x.valeurTable, e.decimales)}-\\left(${pL(e.A)}\\sin\\left(${nbL(e.omega, 4, true)}\\cdot ${tx_}${e.phi < 0 ? "-" : "+"}${nbL(Math.abs(e.phi), 2, true)}\\right)+${pL(e.b)}\\right)` };
    }
  }
}

export function messageIllisible(_e: E, _phase: PhaseReleves): string {
  return "Nombre non reconnu : écris un nombre comme 4,6, −1,37 ou 2π/12,4 (virgule ou point). Cette saisie ne compte pas comme une tentative.";
}

function egal(x: number, dec: number): string {
  return exactA(x, dec) ? `=${nbL(x, dec)}` : `\\approx ${nbL(x, dec, true)}`;
}

export function reponse(e: E, phase: PhaseReleves): Frag[] {
  switch (phase) {
    case "lecture": {
      const d = e.variante === "juneau" ? 2 : e.decimales;
      return [lx(`\\max${egal(e.max, d)}`), tx(" ; "), lx(`\\min${egal(e.min, d)}`), tx(" ; "), lx(`T=${TL(e)}`), tx(` ${uniteCourte(e)}`)];
    }
    case "parametres":
      return [lx(`A${egal(e.A, 4)}`), tx(" ; "), lx(`b${egal(e.b, 4)}`), tx(" ; "), lx(`\\omega=${omegaL(e)}`)];
    case "phase":
      return [...(e.variante === "temp24h" ? [lx(`t_{\\max}=${e.tMax}`), tx(" h ; ")] : []), lx(`\\varphi\\approx ${phiL(e)}`), tx(", d'où "), lx(modeleL(e))];
    case "prevision":
      return [lx(`${nomF(e)}(${e.tPrev})${egal(e.prevision, e.decimalesPrev)}`), tx(` ${e.unite}`)];
    case "ecart":
      return [lx(`\\text{écart}${egal(e.ecart!.ecart, 2)}`), tx(` ${e.unite}`)];
  }
}

export function recap(e: E, phase: PhaseReleves): Frag[] {
  return phase === "phase" ? [lx(modeleL(e))] : reponse(e, phase);
}
