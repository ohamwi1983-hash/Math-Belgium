import type { AideEcran, ChampEcran, Frag, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { ExerciceSon } from "./index";
import { frequenceDe, lambdaDe, periodeS, VITESSE_SON } from "./index";
import { egalOuEnviron, nombreL } from "../communOndes/outilsOndes";
import { BLEU, figureOnde, nombreFigure, ORANGE } from "../communOndes/figureOndes";

/**
 * Couche C — textes de `56gen48` « Le son : période, fréquence et longueur d'onde » (cours, point 11 : T période en
 * secondes, f = 1/T en hertz, λ = v·T avec v = 344 m/s, p(t) = A sin(2πft)). Source unique de l'écran, des aides,
 * du corrigé et du papier.
 */

type E = ExerciceSon;
export type PhaseSon = "periode" | "frequence" | "longueur" | "expression" | "pulsation" | "comparer" | "periodes" | "frequences" | "aigu" | "longueurs";
export const COURS_11 = "(cours, point 11)";

export function phasesSon(e: E): PhaseSon[] {
  switch (e.variante) {
    case "lireCourbe":
      return ["periode", "frequence", "longueur", "expression"];
    case "deuxSons":
      return ["periodes", "frequences", "aigu", "longueurs"];
    case "frequence":
      return ["periode", "longueur", "pulsation", "comparer"];
    case "longueurOnde":
      return ["periode", "frequence", "pulsation", "comparer"];
  }
}

const T1 = (e: E) => e.sons[0].Tms;
/** Période en secondes (KaTeX, exacte : les périodes ont au plus 6 décimales en s). */
export const TsL = (Tms: number) => nombreL(periodeS(Tms), 7);
export const fL = (Tms: number) => egalOuEnviron(frequenceDe(Tms), 0);
export const lambdaL = (Tms: number) => egalOuEnviron(lambdaDe(Tms), 2);
const omegaL = (Tms: number) => `${nombreL(2 * frequenceDe(Tms), 2)}\\pi`;

/* ------------------------------------------------------------------------------------------------
 * Figure
 * ---------------------------------------------------------------------------------------------- */

export function figureSon(e: E): string | null {
  if (e.variante !== "lireCourbe" && e.variante !== "deuxSons") return null;
  const Amax = Math.max(...e.sons.map((s) => s.A));
  const ny = Math.round(Amax / e.pasPa) + 1;
  const ymax = ny * e.pasPa;
  const carreau = 18;
  const texteMax = Math.max(...Array.from({ length: e.nx }, (_, k) => nombreFigure((k + 1) * e.pasMs).length));
  const pasEtiquette = [1, 2, 4, 5].find((m) => m * carreau >= texteMax * 7 + 8) ?? 5;
  const gradX = Array.from({ length: Math.floor((e.nx - 1) / pasEtiquette) }, (_, i) => (i + 1) * pasEtiquette).map((k) => ({ x: k * e.pasMs, texte: nombreFigure(k * e.pasMs) }));
  const gradY = [];
  for (let k = -ny + 1; k <= ny - 1; k++) if (k !== 0) gradY.push({ y: k * e.pasPa, texte: nombreFigure(k * e.pasPa) });
  const couleurs = [BLEU, ORANGE];
  return figureOnde({
    xmin: 0,
    xmax: e.nx * e.pasMs,
    ymin: -ymax,
    ymax,
    pasX: e.pasMs,
    pasY: e.pasPa,
    carreau,
    courbes: e.sons.map((s, i) => ({ f: (t: number) => s.A * Math.sin((2 * Math.PI * t) / s.Tms), couleur: couleurs[i], pointilles: i === 1 })),
    nomX: "t (ms)",
    nomY: "p (Pa)",
    gradX,
    gradY,
    legende: e.variante === "deuxSons" ? [{ texte: "son A", couleur: BLEU }, { texte: "son B", couleur: ORANGE, pointilles: true }] : undefined,
  });
}

/* ------------------------------------------------------------------------------------------------
 * Énoncé
 * ---------------------------------------------------------------------------------------------- */

export function situation(e: E): Frag[] {
  const v = [tx(" Le son se propage dans l'air à "), lx(`${VITESSE_SON}\\ \\text{m/s}`), tx(".")];
  switch (e.variante) {
    case "lireCourbe":
      return [tx("Le graphique représente la pression acoustique "), lx("p"), tx(" (en pascals) d'un son pur en fonction du temps "), lx("t"), tx(" (en millisecondes)."), ...v];
    case "deuxSons":
      return [tx("Le graphique représente la pression acoustique "), lx("p"), tx(" (en pascals) de deux sons purs, A et B, en fonction du temps "), lx("t"), tx(" (en millisecondes)."), ...v];
    case "frequence":
      return [tx("Un son pur a une fréquence de "), lx(`${nombreL(frequenceDe(T1(e)))}\\ \\text{Hz}`), tx(". Un second son a une période de "), lx(`${nombreL(e.second!.Tms)}\\ \\text{ms}`), tx("."), ...v];
    case "longueurOnde":
      return [tx("Un son pur a une longueur d'onde de "), lx(`${nombreL(lambdaDe(T1(e)), 4)}\\ \\text{m}`), tx(". Un second son a une fréquence de "), lx(`${nombreL(frequenceDe(e.second!.Tms))}\\ \\text{Hz}`), tx("."), ...v];
  }
}

export const consigneGenerale = situation;

export function libelle(_e: E, phase: PhaseSon): string {
  switch (phase) {
    case "periode":
      return "Période";
    case "frequence":
      return "Fréquence";
    case "longueur":
      return "Longueur d'onde";
    case "expression":
      return "Expression de p(t)";
    case "pulsation":
      return "Pulsation";
    case "comparer":
      return "Comparer les deux sons";
    case "periodes":
      return "Périodes des deux sons";
    case "frequences":
      return "Fréquences des deux sons";
    case "aigu":
      return "Le son le plus aigu";
    case "longueurs":
      return "Longueurs d'onde";
  }
}

export function consigne(e: E, phase: PhaseSon): Frag[] {
  switch (phase) {
    case "periode":
      return e.variante === "lireCourbe"
        ? [tx("Lis la période "), lx("T"), tx(" de ce son sur le graphique et donne-la en secondes.")]
        : [tx("Calcule la période "), lx("T"), tx(" de ce son, en secondes (au moins trois chiffres significatifs).")];
    case "frequence":
      return [tx("Calcule la fréquence "), lx("f"), tx(" de ce son, en hertz.")];
    case "longueur":
      return [tx("Calcule la longueur d'onde "), lx("\\lambda"), tx(" de ce son, en mètres, au centième.")];
    case "expression":
      return [tx("La pression s'écrit "), lx("p(t)=A\\sin(\\omega t)"), tx(", avec "), lx("t"), tx(" en secondes. Donne l'amplitude "), lx("A"), tx(" (en pascals) et la valeur exacte de "), lx("\\omega"), tx(" (en rad/s).")];
    case "pulsation":
      return [tx("La pression de ce son s'écrit "), lx("p(t)=A\\sin(\\omega t)"), tx(", avec "), lx("t"), tx(" en secondes. Donne la valeur exacte de "), lx("\\omega"), tx(" (en rad/s).")];
    case "comparer":
      return e.variante === "frequence" ? [tx("Lequel des deux sons est le plus aigu ?")] : [tx("Lequel des deux sons a la plus grande longueur d'onde ?")];
    case "periodes":
      return [tx("Lis la période de chaque son sur le graphique et donne-la en secondes.")];
    case "frequences":
      return [tx("Calcule la fréquence de chaque son, en hertz.")];
    case "aigu":
      return [tx("Lequel des deux sons est le plus aigu ?")];
    case "longueurs":
      return [tx("Calcule la longueur d'onde de chaque son, en mètres, au centième.")];
  }
}

export function champs(_e: E, phase: PhaseSon): ChampEcran[] {
  switch (phase) {
    case "periode":
      return [{ label: "période T", labelLatex: "T=", unite: "s", placeholder: "ex : 0,0137" }];
    case "frequence":
      return [{ label: "fréquence f", labelLatex: "f=", unite: "Hz", placeholder: "ex : 137" }];
    case "longueur":
      return [{ label: "longueur d'onde λ", labelLatex: "\\lambda=", unite: "m", placeholder: "ex : 13,7" }];
    case "expression":
      return [
        { label: "amplitude A", labelLatex: "A=", unite: "Pa", placeholder: "ex : 0,5" },
        { label: "pulsation ω", labelLatex: "\\omega=", unite: "rad/s", placeholder: "ex : 700π ou 700pi" },
      ];
    case "pulsation":
      return [{ label: "pulsation ω", labelLatex: "\\omega=", unite: "rad/s", placeholder: "ex : 700π ou 700pi" }];
    case "periodes":
      return [
        { label: "période du son A", labelLatex: "T_A=", unite: "s", placeholder: "ex : 0,0137" },
        { label: "période du son B", labelLatex: "T_B=", unite: "s", placeholder: "ex : 0,0137" },
      ];
    case "frequences":
      return [
        { label: "fréquence du son A", labelLatex: "f_A=", unite: "Hz", placeholder: "ex : 137" },
        { label: "fréquence du son B", labelLatex: "f_B=", unite: "Hz", placeholder: "ex : 137" },
      ];
    case "longueurs":
      return [
        { label: "longueur d'onde du son A", labelLatex: "\\lambda_A=", unite: "m", placeholder: "ex : 13,7" },
        { label: "longueur d'onde du son B", labelLatex: "\\lambda_B=", unite: "m", placeholder: "ex : 13,7" },
      ];
    default:
      return [];
  }
}

export function options(e: E, phase: PhaseSon): OptionEcran[] {
  if (phase === "aigu") {
    return [
      { id: "0", fragments: [tx("Le son A")] },
      { id: "1", fragments: [tx("Le son B")] },
      { id: "egal", fragments: [tx("Ils ont la même hauteur")] },
    ];
  }
  void e;
  return [
    { id: "0", fragments: [tx("Le premier son")] },
    { id: "1", fragments: [tx("Le second son")] },
    { id: "egal", fragments: [tx(phase === "comparer" ? "Aucun : c'est la même valeur pour les deux" : "Aucun")] },
  ];
}

export function bonneOption(e: E, phase: PhaseSon): string {
  if (phase === "aigu") return String(e.aigu);
  // « le plus aigu » (frequence) ; « la plus grande longueur d'onde » = le plus grave (longueurOnde).
  if (e.variante === "frequence") return e.premierPlusAigu ? "0" : "1";
  return e.premierPlusAigu ? "1" : "0";
}

/* ------------------------------------------------------------------------------------------------
 * Aides
 * ---------------------------------------------------------------------------------------------- */

export function aide1(e: E, phase: PhaseSon): AideEcran {
  switch (phase) {
    case "periode":
    case "periodes":
      if (e.variante === "lireCourbe" || e.variante === "deuxSons")
        return { texte: [tx(`La période est la durée d'un motif complet : l'écart entre deux maximums qui se suivent. Elle se lit en millisecondes, puis on convertit ${COURS_11} :`)], latex: "1\\ \\text{ms}=0{,}001\\ \\text{s}" };
      return e.variante === "frequence"
        ? { texte: [tx(`La période est l'inverse de la fréquence ${COURS_11} :`)], latex: "T=\\dfrac{1}{f}" }
        : { texte: [tx(`La longueur d'onde est la distance parcourue par le son pendant une période ${COURS_11} :`)], latex: "\\lambda=v\\cdot T\\quad\\text{donc}\\quad T=\\dfrac{\\lambda}{v}" };
    case "frequence":
    case "frequences":
      return { texte: [tx(`La fréquence est le nombre de périodes par seconde, en hertz ${COURS_11} :`)], latex: "f=\\dfrac{1}{T}\\quad(T\\ \\text{en secondes})" };
    case "longueur":
    case "longueurs":
      return { texte: [tx(`La longueur d'onde est la distance parcourue par le son pendant une période ${COURS_11} :`)], latex: "\\lambda=v\\cdot T=344\\cdot T" };
    case "expression":
    case "pulsation":
      return { texte: [tx("L'amplitude est la valeur maximale de la pression. La pulsation vient de la fréquence :")], latex: "\\omega=\\dfrac{2\\pi}{T}=2\\pi f" };
    case "aigu":
      return { texte: [tx("Un son est d'autant plus aigu que sa fréquence est grande, donc que sa période est courte. L'amplitude, elle, donne l'intensité (son fort ou faible).")] };
    case "comparer":
      return e.variante === "frequence"
        ? { texte: [tx("Un son est d'autant plus aigu que sa fréquence est grande, donc que sa période est courte.")] }
        : { texte: [tx("Plus la fréquence est grande, plus la longueur d'onde est courte : "), lx("\\lambda=\\dfrac{v}{f}"), tx(".")] };
  }
}

export function aide2(e: E, phase: PhaseSon): AideEcran | null {
  const g = e.sons;
  switch (phase) {
    case "periode":
      if (e.variante === "lireCourbe") return { texte: [tx(`Ici, un carreau vaut ${nombreFigure(e.pasMs)} ms : compte les carreaux entre deux maximums qui se suivent.`)] };
      return e.variante === "frequence" ? { texte: [tx("Ici :")], latex: `T=\\dfrac{1}{${nombreL(frequenceDe(T1(e)))}}` } : { texte: [tx("Ici :")], latex: `T=\\dfrac{${nombreL(lambdaDe(T1(e)), 4)}}{344}` };
    case "periodes":
      return { texte: [tx(`Ici, un carreau vaut ${nombreFigure(e.pasMs)} ms. Le son en trait plein est A, celui en pointillés est B.`)] };
    case "frequence":
      return { texte: [tx("Ici, avec la période de l'écran précédent :")], latex: `f=\\dfrac{1}{${TsL(T1(e))}}` };
    case "frequences":
      return { texte: [tx("Ici :")], latex: `f_A=\\dfrac{1}{${TsL(g[0].Tms)}}\\qquad f_B=\\dfrac{1}{${TsL(g[1].Tms)}}` };
    case "longueur":
      return { texte: [tx("Ici :")], latex: `\\lambda=344\\cdot ${TsL(T1(e))}` };
    case "longueurs":
      return { texte: [tx("Ici :")], latex: `\\lambda_A=344\\cdot ${TsL(g[0].Tms)}\\qquad\\lambda_B=344\\cdot ${TsL(g[1].Tms)}` };
    case "expression":
      return { texte: [tx(`Ici, lis la hauteur d'un maximum (un carreau vaut ${nombreFigure(e.pasPa)} Pa), puis :`)], latex: `\\omega=2\\pi\\cdot ${nombreL(frequenceDe(T1(e)))}` };
    case "pulsation":
      return { texte: [tx("Ici :")], latex: `\\omega=2\\pi\\cdot ${nombreL(frequenceDe(T1(e)))}` };
    case "aigu":
      return { texte: [tx("Compare les fréquences trouvées à l'écran précédent.")] };
    case "comparer":
      return e.variante === "frequence"
        ? { texte: [tx("Ici, compare la période du premier son (écran 1) à celle du second, "), lx(`${nombreL(e.second!.Tms)}\\ \\text{ms}`), tx(", dans la même unité.")] }
        : { texte: [tx("Ici, compare la fréquence du premier son (écran 2) à celle du second.")] };
  }
}

export function messageIllisible(_e: E, phase: PhaseSon): string {
  if (phase === "expression" || phase === "pulsation") return "Nombre non reconnu : écris un nombre, par exemple 0,5 ou 500π (ou 500pi). Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre, par exemple 0,0025 ou 2,5e-3 (l'unité est facultative). Cette saisie ne compte pas comme une tentative.";
}

/* ------------------------------------------------------------------------------------------------
 * Réponses
 * ---------------------------------------------------------------------------------------------- */

export function reponse(e: E, phase: PhaseSon): Frag[] {
  const g = e.sons;
  switch (phase) {
    case "periode":
      return [lx(`T=${TsL(T1(e))}\\ \\text{s}`)];
    case "frequence":
      return [lx(`f${fL(T1(e))}\\ \\text{Hz}`)];
    case "longueur":
      return [lx(`\\lambda${lambdaL(T1(e))}\\ \\text{m}`)];
    case "expression":
      return [lx(`A=${nombreL(g[0].A)}\\ \\text{Pa}`), tx(" ; "), lx(`\\omega=${omegaL(T1(e))}\\ \\text{rad/s}`), tx(", d'où "), lx(`p(t)=${nombreL(g[0].A)}\\sin(${omegaL(T1(e))}\\,t)`)];
    case "pulsation":
      return [lx(`\\omega=${omegaL(T1(e))}\\ \\text{rad/s}`)];
    case "periodes":
      return [lx(`T_A=${TsL(g[0].Tms)}\\ \\text{s}`), tx(" ; "), lx(`T_B=${TsL(g[1].Tms)}\\ \\text{s}`)];
    case "frequences":
      return [lx(`f_A${fL(g[0].Tms)}\\ \\text{Hz}`), tx(" ; "), lx(`f_B${fL(g[1].Tms)}\\ \\text{Hz}`)];
    case "aigu":
      return [tx(e.aigu === 0 ? "Le son A (fréquence la plus grande)." : "Le son B (fréquence la plus grande).")];
    case "longueurs":
      return [lx(`\\lambda_A${lambdaL(g[0].Tms)}\\ \\text{m}`), tx(" ; "), lx(`\\lambda_B${lambdaL(g[1].Tms)}\\ \\text{m}`)];
    case "comparer": {
      const premier = bonneOption(e, phase) === "0";
      return [tx(e.variante === "frequence" ? (premier ? "Le premier son (période la plus courte)." : "Le second son (période la plus courte).") : premier ? "Le premier son (fréquence la plus petite)." : "Le second son (fréquence la plus petite).")];
    }
  }
}

export const recap = reponse;

/** Période du premier son exacte en secondes (la valeur T = 1/f peut être périodique). */
export function periodeReponseL(e: E): string {
  return `T${egalOuEnviron(periodeS(T1(e)), 7)}\\ \\text{s}`;
}

/* ------------------------------------------------------------------------------------------------
 * Un paramètre par écran (décision du professeur du 05/12/2026, comme 5gen8) : consigne et aides de chaque écran
 * de la définition d'écran (`ecran.ts`) ; le papier garde les phases d'origine.
 * ---------------------------------------------------------------------------------------------- */

const NOM_SON = ["A", "B"];

export function consigneParametre(e: E, phase: PhaseSon, i: number): Frag[] | null {
  switch (phase) {
    case "expression":
      return i === 0
        ? [tx("La pression s'écrit "), lx("p(t)=A\\sin(\\omega t)"), tx(", avec "), lx("t"), tx(" en secondes. Donne l'amplitude "), lx("A"), tx(", en pascals.")]
        : [tx("La pression s'écrit "), lx("p(t)=A\\sin(\\omega t)"), tx(", avec "), lx("t"), tx(" en secondes. Donne la valeur exacte de "), lx("\\omega"), tx(", en rad/s.")];
    case "periodes":
      return [tx(`Lis la période du son ${NOM_SON[i]} sur le graphique et donne-la en secondes.`)];
    case "frequences":
      return [tx(`Calcule la fréquence du son ${NOM_SON[i]}, en hertz.`)];
    case "longueurs":
      return [tx(`Calcule la longueur d'onde du son ${NOM_SON[i]}, en mètres, au centième.`)];
    default:
      void e;
      return null;
  }
}

export function aide1Parametre(e: E, phase: PhaseSon, i: number): AideEcran | null {
  if (phase !== "expression") return null;
  void e;
  return i === 0 ? { texte: [tx("L'amplitude est la valeur maximale de la pression.")] } : { texte: [tx("La pulsation vient de la fréquence :")], latex: "\\omega=\\dfrac{2\\pi}{T}=2\\pi f" };
}

export function aide2Parametre(e: E, phase: PhaseSon, i: number): AideEcran | null | undefined {
  if (phase !== "expression") return undefined;
  return i === 0 ? { texte: [tx(`Ici, lis la hauteur d'un maximum (un carreau vaut ${nombreFigure(e.pasPa)} Pa).`)] } : { texte: [tx("Ici :")], latex: `\\omega=2\\pi\\cdot ${nombreL(frequenceDe(T1(e)))}` };
}
