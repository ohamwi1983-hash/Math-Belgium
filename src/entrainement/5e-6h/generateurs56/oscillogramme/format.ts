import type { AideEcran, ChampEcran, Frag } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceOscillogramme } from "./index";
import { frequence, omegaSurPi, tMs } from "./index";
import { bPlusASL, nombreL, nombreT, piL, rat, sinExact, termePiL } from "../communOndes/outilsOndes";
import { BLEU, figureOnde, nombreFigure } from "../communOndes/figureOndes";

/**
 * Couche C — textes de `56gen50` « Tension et courant alternatifs : lire un oscillogramme » (cours, point 11 :
 * sensibilités de l'oscilloscope, a, T, f = 1/T, ω = 2π/T, φ tel que ωt_M + φ = π/2 au maximum, réseau à 50 Hz).
 * Source unique de l'écran, des aides, du corrigé et du papier.
 */

type E = ExerciceOscillogramme;
export type PhaseOscillo = "amplitude" | "periode" | "pulsation" | "phase" | "valeur0";
export const COURS_11 = "(cours, point 11)";

export const phasesOscillo = (e: E): PhaseOscillo[] => (e.variante === "oscillogramme" ? ["amplitude", "periode", "pulsation", "phase"] : ["periode", "amplitude", "phase", "valeur0"]);

const tension = (e: E) => e.variante === "oscillogramme";
const lettre = (e: E) => (tension(e) ? "U" : "i");
const unite = (e: E) => (tension(e) ? "V" : "A");
const nomA = (e: E) => (tension(e) ? "a" : "I_{\\max}");
export const omegaL = (e: E) => `${nombreL(omegaSurPi(e))}\\pi`;
export const TsL = (e: E) => nombreL(e.Tms / 1000, 6);
export const tMsL = (e: E) => nombreL(tMs(e) / 1000, 6);
export const expressionL = (e: E) => `${lettre(e)}(t)=${nombreL(e.a)}\\sin\\left(${omegaL(e)}\\,t${termePiL(e.phi)}\\right)`;
export const i0L = (e: E) => bPlusASL(0, e.a, sinExact(e.phi));
export const i0 = (e: E) => e.a * Math.sin((e.phi.n / e.phi.d) * Math.PI);

/* ------------------------------------------------------------------------------------------------
 * Figure
 * ---------------------------------------------------------------------------------------------- */

export function figureOscillo(e: E, avecMaximum = true): string {
  const ymax = (e.ny / 2) * e.pasY;
  const tSurPas = (t: number) => t; // abscisses en unités de la figure (ms ou s)
  const f = (t: number) => e.a * Math.sin(2 * Math.PI * (tension(e) ? t / e.Tms : (t * 1000) / e.Tms) + (e.phi.n / e.phi.d) * Math.PI);
  const xM = tSurPas(e.j * e.pasT);
  if (tension(e)) {
    return figureOnde({
      xmin: 0,
      xmax: e.nx * e.pasT,
      ymin: -ymax,
      ymax,
      pasX: e.pasT,
      pasY: e.pasY,
      carreau: 20,
      courbes: [{ f, couleur: BLEU }],
      nomX: "t",
      nomY: "U",
      oscilloscope: true,
      points: avecMaximum ? [{ x: xM, y: e.a, label: "M" }] : [],
    });
  }
  const gradX = [];
  for (let k = 4; k < e.nx; k += 4) gradX.push({ x: k * e.pasT, texte: nombreFigure(k * e.pasT) });
  const gradY = [];
  for (let y = -Math.floor(ymax); y <= Math.floor(ymax); y++) if (y !== 0 && Math.abs(y) < ymax) gradY.push({ y, texte: nombreFigure(y) });
  return figureOnde({
    xmin: 0,
    xmax: e.nx * e.pasT,
    ymin: -ymax,
    ymax,
    pasX: e.pasT,
    pasY: e.pasY,
    carreau: 18,
    courbes: [{ f, couleur: BLEU }],
    nomX: "t (s)",
    nomY: "i (A)",
    gradX,
    gradY,
    points: avecMaximum ? [{ x: xM, y: e.a, label: "M" }] : [],
  });
}

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function situation(e: E): Frag[] {
  if (tension(e))
    return [
      tx("La figure schématise l'écran d'un oscilloscope branché sur une tension alternative "),
      lx("U(t)=a\\sin(\\omega t+\\varphi)"),
      tx(`, avec U en volts et t en secondes (a > 0, ω > 0). Réglages : sensibilité horizontale ${nombreT(e.pasT)}\u00a0ms par division, sensibilité verticale ${nombreT(e.pasY)}\u00a0V par division. M est un maximum de la courbe.`),
    ];
  return [
    tx("Dans un circuit électrique, l'intensité du courant (en ampères) est "),
    lx("i(t)=I_{\\max}\\sin(100\\pi t+\\varphi)"),
    tx(", où t est le temps en secondes. La figure montre son graphique ; M est le premier maximum à partir de t = 0."),
  ];
}

export const consigneGenerale = situation;

export function libelle(e: E, phase: PhaseOscillo): string {
  switch (phase) {
    case "amplitude":
      return tension(e) ? "Amplitude" : "Intensité maximale";
    case "periode":
      return "Période et fréquence";
    case "pulsation":
      return "Pulsation";
    case "phase":
      return "Déphasage";
    case "valeur0":
      return "Intensité à l'instant 0";
  }
}

export function consigne(e: E, phase: PhaseOscillo): Frag[] {
  switch (phase) {
    case "amplitude":
      return tension(e) ? [tx("Lis l'amplitude "), lx("a"), tx(" de la tension, en volts.")] : [tx("Lis l'intensité maximale "), lx("I_{\\max}"), tx(" sur le graphique, en ampères.")];
    case "periode":
      return tension(e)
        ? [tx("Lis la période "), lx("T"), tx(" (en secondes), puis calcule la fréquence "), lx("f"), tx(" (en hertz).")]
        : [tx("À partir de "), lx("\\omega=100\\pi"), tx(", calcule la période "), lx("T"), tx(" (en secondes) et la fréquence "), lx("f"), tx(" (en hertz). Vérifie la période sur le graphique.")];
    case "pulsation":
      return [tx("Calcule la valeur exacte de la pulsation "), lx("\\omega"), tx(" (en rad/s).")];
    case "phase":
      return [tx("Lis l'abscisse du maximum M et déduis-en le déphasage "), lx("\\varphi"), tx(", dans "), lx("\\left]-\\pi\\,;\\pi\\right]"), tx(".")];
    case "valeur0":
      return [tx("Calcule la valeur exacte de "), lx("i(0)"), tx(", puis vérifie-la sur le graphique.")];
  }
}

export function champs(e: E, phase: PhaseOscillo): ChampEcran[] {
  switch (phase) {
    case "amplitude":
      return [{ label: tension(e) ? "amplitude a" : "intensité maximale", labelLatex: `${nomA(e)}=`, unite: unite(e), placeholder: "ex : 13,7" }];
    case "periode":
      return [
        { label: "période T", labelLatex: "T=", unite: "s", placeholder: "ex : 0,0137" },
        { label: "fréquence f", labelLatex: "f=", unite: "Hz", placeholder: "ex : 137" },
      ];
    case "pulsation":
      return [{ label: "pulsation ω", labelLatex: "\\omega=", unite: "rad/s", placeholder: "ex : 700π ou 700pi" }];
    case "phase":
      return [{ label: "déphasage φ", labelLatex: "\\varphi=", placeholder: "ex : −2π/7 ou -2pi/7" }];
    case "valeur0":
      return [{ label: "i(0)", labelLatex: "i(0)=", unite: "A", placeholder: "ex : √7 ou sqrt(7)" }];
  }
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseOscillo): AideEcran {
  switch (phase) {
    case "amplitude":
      return tension(e)
        ? { texte: [tx(`L'amplitude est la hauteur d'un maximum au-dessus de l'axe. Compte les divisions, puis multiplie par la sensibilité verticale ${COURS_11}.`)] }
        : { texte: [tx("L'intensité maximale est la hauteur d'un maximum, lue sur l'axe vertical.")] };
    case "periode":
      return tension(e)
        ? { texte: [tx(`La période est l'écart entre deux maximums qui se suivent : divisions × sensibilité horizontale, puis conversion en secondes. La fréquence est l'inverse de la période ${COURS_11} :`)], latex: "f=\\dfrac{1}{T}" }
        : { texte: [tx(`La pulsation donne la période ${COURS_11} :`)], latex: "T=\\dfrac{2\\pi}{\\omega}\\qquad f=\\dfrac{1}{T}" };
    case "pulsation":
      return { texte: [tx("La pulsation vient de la période (en secondes) :")], latex: "\\omega=\\dfrac{2\\pi}{T}=2\\pi f" };
    case "phase":
      return { texte: [tx("Au maximum, le sinus vaut 1, donc son angle vaut π/2 (à un tour près) :")], latex: "\\omega\\,t_M+\\varphi=\\dfrac{\\pi}{2}" };
    case "valeur0":
      return { texte: [tx("Remplace t par 0 :")], latex: "i(0)=I_{\\max}\\sin\\varphi" };
  }
}

export function aide2(e: E, phase: PhaseOscillo): AideEcran | null {
  switch (phase) {
    case "amplitude":
      return tension(e) ? { texte: [tx(`Ici, une division verticale vaut ${nombreT(e.pasY)} V.`)] } : { texte: [tx(`Ici, un carreau vertical vaut ${nombreT(e.pasY)} A.`)] };
    case "periode":
      return tension(e) ? { texte: [tx(`Ici, une division horizontale vaut ${nombreT(e.pasT)} ms, et 1 ms = 0,001 s.`)] } : { texte: [tx("Ici :")], latex: "T=\\dfrac{2\\pi}{100\\pi}" };
    case "pulsation":
      return { texte: [tx("Ici :")], latex: `\\omega=\\dfrac{2\\pi}{${TsL(e)}}` };
    case "phase":
      return {
        texte: [tx(tension(e) ? `Ici, M est à ${e.j} division${e.j > 1 ? "s" : ""} de l'origine (t en secondes) :` : `Ici, M est à ${e.j} carreau${e.j > 1 ? "x" : ""} de l'origine, un carreau valant ${nombreT(e.pasT)} s :`)],
        latex: `${omegaL(e)}\\cdot t_M+\\varphi=\\dfrac{\\pi}{2}`,
      };
    case "valeur0":
      return { texte: [tx("Ici :")], latex: `i(0)=${nombreL(e.a)}\\sin\\left(${piL(e.phi)}\\right)` };
  }
}

export function messageIllisible(_e: E, phase: PhaseOscillo): string {
  if (phase === "phase") return "Nombre non reconnu : écris un angle en radians, par exemple −π/4 (ou -pi/4). Cette saisie ne compte pas comme une tentative.";
  if (phase === "pulsation") return "Nombre non reconnu : écris un nombre exact, par exemple 500π (ou 500pi). Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre, par exemple 0,004 ou 2,5e-3 (l'unité est facultative). Cette saisie ne compte pas comme une tentative.";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, phase: PhaseOscillo): Frag[] {
  switch (phase) {
    case "amplitude":
      return [lx(`${nomA(e)}=${nombreL(e.a)}\\ \\text{${unite(e)}}`)];
    case "periode":
      return [lx(`T=${TsL(e)}\\ \\text{s}`), tx(" ; "), lx(`f=${nombreL(frequence(e))}\\ \\text{Hz}`)];
    case "pulsation":
      return [lx(`\\omega=${omegaL(e)}\\ \\text{rad/s}`)];
    case "phase":
      return [lx(`\\varphi=${piL(e.phi)}`), tx(", d'où "), lx(expressionL(e))];
    case "valeur0": {
      const v = i0(e);
      const exacte = i0L(e);
      const approx = Number.isInteger(Math.round(v * 1e9) / 1e9) ? "" : `\\approx ${nombreL(v, 2)}`;
      return [lx(`i(0)=${exacte}${approx}\\ \\text{A}`)];
    }
  }
}

export function recap(e: E, phase: PhaseOscillo): Frag[] {
  if (phase === "phase") return [lx(expressionL(e))];
  return reponse(e, phase);
}

/** ωt_M en multiple de π (pour le corrigé). */
export const omegaTM = (e: E) => rat(2 * e.j, e.n);

/* ------------------------------------------------------------------------------------------------
 * Un paramètre par écran (décision du professeur du 05/12/2026, comme 5gen8) : la période, puis la fréquence.
 * ---------------------------------------------------------------------------------------------- */

export function consigneParametre(e: E, phase: PhaseOscillo, i: number): Frag[] | null {
  if (phase !== "periode") return null;
  if (i === 1) return [tx("Calcule la fréquence "), lx("f"), tx(" (en hertz).")];
  return tension(e) ? [tx("Lis la période "), lx("T"), tx(" (en secondes).")] : [tx("À partir de "), lx("\\omega=100\\pi"), tx(", calcule la période "), lx("T"), tx(" (en secondes). Vérifie-la sur le graphique.")];
}

export function aide1Parametre(e: E, phase: PhaseOscillo, i: number): AideEcran | null {
  if (phase !== "periode") return null;
  if (i === 1) return { texte: [tx(`La fréquence est l'inverse de la période ${COURS_11} :`)], latex: "f=\\dfrac{1}{T}" };
  return tension(e)
    ? { texte: [tx(`La période est l'écart entre deux maximums qui se suivent : divisions × sensibilité horizontale, puis conversion en secondes ${COURS_11}.`)] }
    : { texte: [tx(`La pulsation donne la période ${COURS_11} :`)], latex: "T=\\dfrac{2\\pi}{\\omega}" };
}

export function aide2Parametre(e: E, phase: PhaseOscillo, i: number): AideEcran | null | undefined {
  if (phase !== "periode") return undefined;
  if (i === 1) return { texte: [tx("Ici, divise 1 par la période trouvée, en secondes.")] };
  return aide2(e, phase);
}
