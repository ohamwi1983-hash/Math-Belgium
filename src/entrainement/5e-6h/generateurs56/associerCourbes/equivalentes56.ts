import type { AideEcran, DefinitionEcrans, Frag, ModeEcran, OptionEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { nbL } from "../../../5e-4h/ui5e/nombresTrigo";
import { choisir56, estDecimaleSeule, lireT56, melange56, statutT56 } from "../communTrigo56";

/**
 * 56gen37, variante AJOUTÉE EN FIN de catalogue « Expressions équivalentes » (manuel 5e (6h), exercices 3
 * et 9). Quatre courbes y = A·g(ωx) + b avec g ∈ {sin, cos, −sin, −cos} (A, ω, b communs : amplitude 1/2
 * possible, ω = 1/2 possible, décalage vertical négatif possible) et SIX expressions, plus que de courbes :
 * certaines sont équivalentes par les angles associés (cos(−u) = cos u, sin(π/2 + u) = cos u,
 * cos(u − π/2) = sin u, sin(u + π) = −sin u…). Un écran par expression (« quelle courbe ? », choix fermé
 * jugé, une tentative), puis les caractéristiques communes (amplitude, période, décalage vertical).
 */

export type PhaseEquiv = "e0" | "e1" | "e2" | "e3" | "e4" | "e5" | "carac";
const PHASES: PhaseEquiv[] = ["e0", "e1", "e2", "e3", "e4", "e5", "carac"];

/** 0 = sin, 1 = cos, 2 = −sin, 3 = −cos. Écritures équivalentes de chaque fonction de u. */
const ECRITURES: { signe: 1 | -1; corps: (u: string, uNu: string) => string }[][] = [
  [
    { signe: 1, corps: (u) => `\\sin ${u}` },
    { signe: 1, corps: (_u, n) => `\\cos\\left(${n}-\\dfrac{\\pi}{2}\\right)` },
    { signe: -1, corps: (_u, n) => `\\sin\\left(-${n}\\right)` },
    { signe: 1, corps: (_u, n) => `\\cos\\left(\\dfrac{\\pi}{2}-${n}\\right)` },
    { signe: 1, corps: (_u, n) => `\\sin\\left(${n}+2\\pi\\right)` },
  ],
  [
    { signe: 1, corps: (u) => `\\cos ${u}` },
    { signe: 1, corps: (_u, n) => `\\cos\\left(-${n}\\right)` },
    { signe: 1, corps: (_u, n) => `\\sin\\left(\\dfrac{\\pi}{2}+${n}\\right)` },
    { signe: 1, corps: (_u, n) => `\\sin\\left(\\dfrac{\\pi}{2}-${n}\\right)` },
  ],
  [
    { signe: -1, corps: (u) => `\\sin ${u}` },
    { signe: 1, corps: (_u, n) => `\\sin\\left(-${n}\\right)` },
    { signe: 1, corps: (_u, n) => `\\sin\\left(${n}+\\pi\\right)` },
    { signe: 1, corps: (_u, n) => `\\cos\\left(${n}+\\dfrac{\\pi}{2}\\right)` },
  ],
  [
    { signe: -1, corps: (u) => `\\cos ${u}` },
    { signe: 1, corps: (_u, n) => `\\cos\\left(${n}+\\pi\\right)` },
    { signe: 1, corps: (_u, n) => `\\cos\\left(\\pi-${n}\\right)` },
    { signe: 1, corps: (_u, n) => `\\sin\\left(${n}-\\dfrac{\\pi}{2}\\right)` },
  ],
];

export interface ExerciceEquiv {
  famille56: "equivalentes";
  /** A en demis (1 → 1/2, 2 → 1, 4 → 2, 6 → 3). */
  aDemis: number;
  /** ω = 1 ou 1/2. */
  omegaDemi: boolean;
  b: number;
  /** Fonction (0–3) tracée comme courbe k + 1. */
  courbes: number[];
  /** Six expressions : fonction (0–3) et indice d'écriture. */
  expressions: { g: number; ecriture: number }[];
}

export const CATALOGUE_EQUIV = [{ id: "equivalentes", label: "Expressions équivalentes : six expressions, quatre courbes" }];

export function estEquiv(x: unknown): x is ExerciceEquiv {
  return !!x && (x as ExerciceEquiv).famille56 === "equivalentes";
}

export function genererEquiv(): ExerciceEquiv {
  const courbes = melange56(4);
  // Chaque fonction a au moins une expression ; deux fonctions (au hasard) en reçoivent une seconde.
  const doubles = melange56(4).slice(0, 2);
  const lots = [0, 1, 2, 3].flatMap((g) => (doubles.includes(g) ? [g, g] : [g]));
  const expressions: { g: number; ecriture: number }[] = [];
  for (const g of [0, 1, 2, 3]) {
    const n = lots.filter((x) => x === g).length;
    const ecr = melange56(ECRITURES[g]!.length).slice(0, n);
    // Pas deux fois l'écriture « directe » (indice 0) : une des deux est une écriture équivalente.
    for (const i of ecr) expressions.push({ g, ecriture: i });
  }
  const ordre = melange56(6);
  return { famille56: "equivalentes", aDemis: choisir56([1, 2, 4, 6]), omegaDemi: Math.random() < 0.4, b: choisir56([-2, -1, 0, 1, 2]), courbes, expressions: ordre.map((i) => expressions[i]!) };
}

const t = tx;
const l = lx;
const NOMS = ["f", "g", "h", "k", "m", "p"];
const Aval = (e: ExerciceEquiv) => e.aDemis / 2;
const ALatex = (e: ExerciceEquiv, signe: number) => {
  const a = e.aDemis * signe;
  if (a === 2) return "";
  if (a === -2) return "-";
  if (Math.abs(a) === 1) return `${a < 0 ? "-" : ""}\\dfrac{1}{2}`;
  return String(a / 2);
};
const uL = (e: ExerciceEquiv) => (e.omegaDemi ? "\\dfrac{x}{2}" : "x");
const bL = (b: number) => (b === 0 ? "" : b > 0 ? `+${b}` : `${b}`);

export function expressionEquiv(e: ExerciceEquiv, i: number): string {
  const x = e.expressions[i]!;
  const ec = ECRITURES[x.g]![x.ecriture]!;
  const u = uL(e);
  return `${NOMS[i]}(x)=${ALatex(e, ec.signe)}${ec.corps(u, u)}${bL(e.b)}`;
}

/** Valeur de la fonction g (0–3) au point x. */
function valeurG(e: ExerciceEquiv, g: number, x: number): number {
  const u = e.omegaDemi ? x / 2 : x;
  const v = g === 0 ? Math.sin(u) : g === 1 ? Math.cos(u) : g === 2 ? -Math.sin(u) : -Math.cos(u);
  return Aval(e) * v + e.b;
}

/** Les quatre courbes, en grille 2 × 2 (fenêtre [−2π ; 2π] ou [−4π ; 4π] si ω = 1/2). */
export function figureEquiv(e: ExerciceEquiv): string {
  const w = 170;
  const h = 130;
  const W = 2 * w + 10;
  const H = 2 * h + 10;
  const Xmax = (e.omegaDemi ? 4 : 2) * Math.PI;
  const yMax = Math.ceil(e.b + Aval(e)) + 1;
  const yMin = Math.floor(e.b - Aval(e)) - 1;
  const f2 = (x: number) => (Math.round(x * 100) / 100).toString();
  const p: string[] = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`];
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * (w + 10);
    const oy = Math.floor(k / 2) * (h + 10);
    const g0 = ox + 24;
    const g1 = ox + w - 8;
    const h0 = oy + 20;
    const h1 = oy + h - 18;
    const X = (x: number) => g0 + ((x + Xmax) / (2 * Xmax)) * (g1 - g0);
    const Y = (y: number) => h0 + ((yMax - y) / (yMax - yMin)) * (h1 - h0);
    p.push(`<text x="${ox + 4}" y="${oy + 13}" font-size="12" font-weight="bold" font-family="Georgia, serif" fill="#334155">Courbe ${k + 1}</text>`);
    const pasX = Math.PI / 2;
    for (let x = -Xmax; x <= Xmax + 1e-9; x += pasX) p.push(`<line x1="${f2(X(x))}" y1="${h0}" x2="${f2(X(x))}" y2="${h1}" stroke="#cbd5e1" stroke-width="0.7"/>`);
    for (let y = yMin; y <= yMax; y++) {
      p.push(`<line x1="${g0}" y1="${f2(Y(y))}" x2="${g1}" y2="${f2(Y(y))}" stroke="#cbd5e1" stroke-width="0.7"/>`);
      p.push(`<text x="${g0 - 4}" y="${f2(Y(y) + 3)}" font-size="8.5" text-anchor="end" font-family="Georgia, serif" fill="#334155">${y < 0 ? "−" + -y : y}</text>`);
    }
    p.push(`<line x1="${g0}" y1="${f2(Y(0))}" x2="${g1}" y2="${f2(Y(0))}" stroke="#334155" stroke-width="1.1"/>`);
    p.push(`<line x1="${f2(X(0))}" y1="${h0}" x2="${f2(X(0))}" y2="${h1}" stroke="#334155" stroke-width="1.1"/>`);
    const etiquettes = e.omegaDemi ? [[-4, "−4π"], [-2, "−2π"], [2, "2π"], [4, "4π"]] : [[-2, "−2π"], [-1, "−π"], [1, "π"], [2, "2π"]];
    for (const [m, txt] of etiquettes) p.push(`<text x="${f2(X((m as number) * Math.PI))}" y="${h1 + 11}" font-size="8.5" text-anchor="middle" font-family="Georgia, serif" fill="#334155">${txt}</text>`);
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = -Xmax + (2 * Xmax * i) / 200;
      pts.push(`${f2(X(x))},${f2(Y(valeurG(e, e.courbes[k]!, x)))}`);
    }
    p.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="#1971c2" stroke-width="1.8"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Quatre courbes numérotées de 1 à 4">${p.join("")}</svg>`;
}

const indice = (p: PhaseEquiv) => Number(p.slice(1));
/** Courbe (0–3) de l'expression i. */
const courbeDe = (e: ExerciceEquiv, i: number) => e.courbes.indexOf(e.expressions[i]!.g);
const OPTIONS: OptionEcran[] = [0, 1, 2, 3].map((k) => ({ id: `c${k}`, fragments: [tx(`Courbe ${k + 1}`)] }));
const NOM_G = ["\\sin u", "\\cos u", "-\\sin u", "-\\cos u"];

function consigneGenerale(e: ExerciceEquiv): Frag[] {
  return [t("Voici six expressions et quatre courbes. Plusieurs expressions peuvent avoir la même courbe : "), ...e.expressions.flatMap((_, i) => [...(i ? [t(" ; ")] : []), l(expressionEquiv(e, i))]), t(".")];
}

function consigne(e: ExerciceEquiv, p: PhaseEquiv): Frag[] {
  if (p === "carac") return [t("Donne l'amplitude, la période et le décalage vertical, communs aux quatre courbes.")];
  return [t("Quelle courbe représente "), l(expressionEquiv(e, indice(p)).split("=")[0]!), t(" ?")];
}

function mode(_e: ExerciceEquiv, p: PhaseEquiv): ModeEcran {
  if (p !== "carac") return { type: "choix", options: OPTIONS };
  return {
    type: "champs",
    champs: [
      { label: "amplitude", labelLatex: "\\text{amplitude}=", placeholder: "ex : 7/2" },
      { label: "période", labelLatex: "T=", placeholder: "ex : 7π ou 7pi" },
      { label: "décalage vertical", labelLatex: "b=", placeholder: "ex : 5" },
    ],
  };
}

const T = (e: ExerciceEquiv) => (e.omegaDemi ? 4 * Math.PI : 2 * Math.PI);

function diagnostiquer(e: ExerciceEquiv, p: PhaseEquiv, v: string[]): StatutVerification[] {
  if (p !== "carac") return [v[0] === `c${courbeDe(e, indice(p))}` ? "correct" : "not_equivalent"];
  return [statutT56(v[0] ?? "", Aval(e)), statutT56(v[1] ?? "", T(e)), statutT56(v[2] ?? "", e.b)];
}

function approchee(e: ExerciceEquiv, p: PhaseEquiv, v: string[]): string | null {
  if (p !== "carac" || !estDecimaleSeule(v[1] ?? "")) return null;
  const x = lireT56(v[1]!);
  return x !== null && Math.abs(x - T(e)) < 0.05 && Math.abs(x - T(e)) > 1e-9 ? "C'est une valeur approchée : la période exacte est demandée (avec π). Cette saisie ne compte pas comme une tentative." : null;
}

/** Fonction de u donnée par l'écriture, ramenée à sin, cos, −sin ou −cos (pour le message). */
function piegeEquiv(e: ExerciceEquiv, p: PhaseEquiv, v: string[]): Frag[] | null {
  if (p === "carac") {
    const T2 = lireT56(v[1] ?? "");
    if (T2 !== null && e.omegaDemi && Math.abs(T2 - 2 * Math.PI) < 1e-9) return [t("Avec "), l("u=\\dfrac{x}{2}"), t(", la période vaut "), l("\\dfrac{2\\pi}{\\omega}"), t(" avec "), l("\\omega=\\dfrac{1}{2}"), t(".")];
    const A2 = lireT56(v[0] ?? "");
    if (A2 !== null && Math.abs(A2 - 2 * Aval(e)) < 1e-9) return [t("L'amplitude est l'écart entre la ligne moyenne et un maximum, pas entre le minimum et le maximum.")];
    return null;
  }
  const g = e.expressions[indice(p)]!.g;
  return [t("Avec les angles associés, cette expression s'écrit "), l(`${ALatex(e, 1)}\\left(${NOM_G[g]}\\right)${bL(e.b)}`), t(" avec "), l(`u=${uL(e)}`), t(".")];
}

function reponseAttendue(e: ExerciceEquiv, p: PhaseEquiv): Frag[] {
  if (p === "carac") return [t("amplitude "), l(ALatex(e, 1) === "" ? "1" : ALatex(e, 1)), t(" ; "), l(`T=${e.omegaDemi ? "4\\pi" : "2\\pi"}`), t(" ; "), l(`b=${e.b}`)];
  const i = indice(p);
  return [t(`Courbe ${courbeDe(e, i) + 1}`)];
}

function aide1(_e: ExerciceEquiv, p: PhaseEquiv): AideEcran {
  if (p === "carac") return { texte: [t("Lis la ligne moyenne (b), l'écart entre la ligne moyenne et un maximum (amplitude) et la distance entre deux maximums (période).")] };
  return { texte: [t("Ramène l'expression à "), l("\\sin u"), t(", "), l("\\cos u"), t(", "), l("-\\sin u"), t(" ou "), l("-\\cos u"), t(" avec les angles associés, puis regarde la valeur en "), l("x=0"), t(".")], latex: "\\cos(-u)=\\cos u\\qquad \\sin(-u)=-\\sin u\\qquad \\sin\\left(\\dfrac{\\pi}{2}+u\\right)=\\cos u" };
}

function aide2(e: ExerciceEquiv, p: PhaseEquiv): AideEcran | null {
  if (p === "carac") return { texte: [t("Ici, la ligne moyenne est "), l(`y=${e.b}`), t(".")] };
  const g = e.expressions[indice(p)]!.g;
  const y0 = valeurG(e, g, 0);
  return { texte: [t("En "), l("x=0"), t(", cette expression vaut "), l(nbL(y0, 2)), t(g === 0 || g === 2 ? (g === 0 ? " et elle monte." : " et elle descend.") : ".")] };
}

function correction(e: ExerciceEquiv): EtapeCorrection[] {
  const L = "abcdefg";
  const out: EtapeCorrection[] = [utilise("a", [t("Angles associés : "), l("\\cos(-u)=\\cos u"), t(", "), l("\\sin(-u)=-\\sin u"), t(", "), l("\\sin\\left(\\dfrac{\\pi}{2}\\pm u\\right)"), t(" et "), l("\\cos\\left(u\\pm\\dfrac{\\pi}{2}\\right)"), t(", "), l("\\sin(u+\\pi)=-\\sin u"), t(", "), l("\\cos(\\pi-u)=-\\cos u"), t(".")])];
  e.expressions.forEach((x, i) => {
    out.push(calcul(L[i], [ligne(`${expressionEquiv(e, i)}=${ALatex(e, 1)}\\left(${NOM_G[x.g]!.replace(/u/g, uL(e))}\\right)${bL(e.b)}`)]));
    out.push(resultat(L[i], [t(`Courbe ${courbeDe(e, i) + 1}.`)]));
  });
  out.push(calcul("g", [ligne(`\\text{amplitude}=${ALatex(e, 1) === "" ? "1" : ALatex(e, 1)}`), ligne(`T=\\dfrac{2\\pi}{${e.omegaDemi ? "1/2" : "1"}}=${e.omegaDemi ? "4\\pi" : "2\\pi"}`), ligne(`b=${e.b}`)]));
  out.push(piege("a", [t("Croire que deux expressions différentes ont forcément deux courbes différentes.")]));
  return out;
}

export const DEFINITION_EQUIV: DefinitionEcrans<ExerciceEquiv, PhaseEquiv> = {
  phases: () => PHASES,
  estChoix: (_e, p) => p !== "carac",
  mode,
  libelle: (_e, p) => (p === "carac" ? "Caractéristiques communes" : `Expression ${NOMS[indice(p)]}`),
  consigneGenerale,
  figure: (e) => figureEquiv(e),
  consigne,
  approchee,
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeEquiv,
  messageIllisible: () => "Nombre non reconnu : écris une valeur exacte, par exemple 1/2, 4π (ou 4pi) ou −1. Cette saisie ne compte pas comme une tentative.",
  reponseAttendue,
  recap: (e, p) => reponseAttendue(e, p),
  piegeChoixRevele: true,
  bonneOption: (e, p) => `c${courbeDe(e, indice(p))}`,
  correction,
};

export const adaptateurEquiv = adaptateurEcrans56<ExerciceEquiv, PhaseEquiv>({
  def: DEFINITION_EQUIV,
  titreDocument: "Associer formules et courbes — Évaluation",
  nomFichierBase: "expressions-equivalentes",
  catalogue: CATALOGUE_EQUIV,
  genererLibre: genererEquiv,
  genererVariante: () => genererEquiv(),
  figurePapier: (e) => figureEquiv(e),
  consignePapier: () => [t("Associe chaque expression à sa courbe (justifie avec les angles associés), puis donne l'amplitude, la période et le décalage vertical communs.")],
  reponseBreve: (e) => [...e.expressions.flatMap((_, i) => [t(`${i ? " ; " : ""}${NOMS[i]} : courbe ${courbeDe(e, i) + 1}`)]), t(" ; "), ...reponseAttendue(e, "carac")],
  critere: (e, p) => (p === "carac" ? { points: 1, critere: reponseAttendue(e, p) } : { points: 0.5, critere: [t(`${NOMS[indice(p)]} : `), ...reponseAttendue(e, p)] }),
  erreursFrequentes: () => [
    { description: [t("Angle associé mal appliqué (par exemple "), l("\\sin(-u)=\\sin u"), t(")")], cout: "0 pt sur l'expression" },
    { description: [t("Période "), l("2\\pi"), t(" au lieu de "), l("4\\pi"), t(" pour "), l("u=\\dfrac{x}{2}")], cout: "0 pt sur la période" },
  ],
  criteres: () => ({ methode: 1, piege: 1, nombres: 0, lectures: ["carac"] }),
  profil: (e) => ({ casParticulier: null, forme: e.omegaDemi ? "equivalentes-demi" : "equivalentes" }),
});
