import type { LigneCalcul } from "../../../../export/genererFeuilleExercices";
import { latex, ligne, texte } from "../../../../export/corrigeTableau";
import type { ExerciceDetectiveLimites } from "../core/detectiveLimites.types";
import type { Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { coefX, fracL, limL, MOINS, PLUS, pointC, polyL } from "../../../../5e-4h/ui5e/ecrituresLimitesLotG";
import type { CopieDetectiveLim } from "./modeleDetectiveLimites";

/**
 * 56gen58 — quatre supports AJOUTÉS EN FIN de catalogue (chantier D1 « Limites et asymptotes », 04/12/2026),
 * erreurs signalées par le manuel 5e (6h) :
 * - `zeroFoisInfini` : « 0 · ∞ = 0 » (produit (1 ⁄ x)(ax² + b) en +∞) — cours, point 7 ;
 * - `polynomePole` : la règle « limite d'un polynôme = f(p) » appliquée à une fonction rationnelle en un pôle
 *   (« f(p) n'existe pas, donc la limite n'existe pas ») — cours, point 8 ;
 * - `sinxSurX` : sin u ⁄ u → 0 en 0 (confusion avec la limite en +∞) — cours, point 11 ;
 * - `signeMonome` : signe de xⁿ en −∞ (puissance paire ⁄ impaire) — cours, point 9.
 * Même contrat que les supports d'origine (`CopieDetectiveLim` : copie canonique, préliminaires justes, corrigé).
 */

type E = ExerciceDetectiveLimites;
const t = tx;
const l = lx;
const ft = texte;
const fl = latex;
const infS = (s: number) => (s > 0 ? "+\\infty" : "-\\infty");
function approx(f: (x: number) => number, x: number, xL: string): LigneCalcul {
  return ligne(`f\\left(${xL}\\right)\\approx ${f(x).toFixed(4).replace(".", "{,}")}`);
}
const monome = (a: number, n: number) => `${a === 1 ? "" : a === -1 ? "-" : a}x^{${n}}`;

export const VARIANTES_56 = ["zeroFoisInfini", "polynomePole", "sinxSurX", "signeMonome"] as const;

export const CATALOGUE_SUPPORTS_56 = [
  { id: "zeroFoisInfini" as const, label: "« 0 · ∞ = 0 »" },
  { id: "polynomePole" as const, label: "« Limite = f(p) » appliquée en un pôle" },
  { id: "sinxSurX" as const, label: "sin u / u → 0 en 0 (confondu avec +∞)" },
  { id: "signeMonome" as const, label: "Signe de xⁿ en −∞ (puissance paire ou impaire)" },
];

export function donnees56(v: string, entier: (a: number, b: number) => number, parmi: <T>(t: readonly T[]) => T, nonNul: (a: number, b: number) => number): Record<string, number> {
  for (;;) {
    switch (v) {
      case "zeroFoisInfini":
        return { a: parmi([2, 3, 4, 5, -2, -3, -4, -5]), b: nonNul(-9, 9) };
      case "polynomePole": {
        const p = nonNul(-4, 4);
        const b = entier(-5, 5);
        const c = entier(-6, 6);
        const N = p * p + b * p + c;
        if (N === 0 || Math.abs(N) > 15) continue;
        return { p, b, c, side: parmi([1, -1]) };
      }
      case "sinxSurX": {
        const k = parmi([2, 3, 4, 5]);
        const m = parmi([1, 2, 3, 4, 5]);
        if (k === m) continue;
        return { k, m };
      }
      case "signeMonome": {
        const n = parmi([2, 3, 4, 5]);
        const a = parmi([2, 3, 4, 5, -2, -3, -4, -5]);
        return { n, a, b: nonNul(-8, 8), c: entier(-9, 9) };
      }
    }
    return {};
  }
}

export const LEURRES_56: Record<(typeof VARIANTES_56)[number], string[]> = {
  zeroFoisInfini: ["zfUnSurX", "zfPolyFini", "zfDomaine"],
  polynomePole: ["ppNumZero", "ppDomaine", "ppJamaisAV"],
  sinxSurX: ["suPasFI", "suDegres", "suSinK"],
  signeMonome: ["smDominant", "smInfMoinsInf", "smPasLimite"],
};

export function description56(id: string, e: E): Frag[] | null {
  const d = e.d;
  switch (id) {
    case "zeroFoisInfini":
      return [l("0\\cdot\\infty"), t(" est une forme indéterminée : le produit ne vaut pas forcément 0, il fallait transformer l'expression.")];
    case "zfUnSurX":
      return [t("La limite de "), l("\\dfrac{1}{x}"), t(" en "), l("+\\infty"), t(" est "), l("+\\infty"), t(", pas 0.")];
    case "zfPolyFini":
      return [t("Un polynôme du second degré a une limite finie en "), l("+\\infty"), t(".")];
    case "zfDomaine":
      return [t("Le domaine est faux : f est définie en 0.")];
    case "polynomePole":
      return [t("« La limite vaut "), l("f(p)"), t(" » ne vaut que pour un polynôme. Ici "), l(`f(${d.p})`), t(" n'existe pas, mais la limite existe : c'est un infini.")];
    case "ppNumZero":
      return [t("Le numérateur s'annule aussi en "), l(`x=${d.p}`), t(" : après simplification, la limite est finie (point vide).")];
    case "ppDomaine":
      return [t("Le domaine est faux : le dénominateur ne s'annule jamais.")];
    case "ppJamaisAV":
      return [t("Une fonction rationnelle n'a jamais d'asymptote verticale.")];
    case "sinxSurX":
      return [t("Près de 0, "), l("\\dfrac{\\sin u}{u}"), t(" tend vers 1 (u en radians). C'est en "), l("+\\infty"), t(" que ce quotient tend vers 0.")];
    case "suPasFI":
      return [l("\\dfrac{0}{0}"), t(" n'est pas une forme indéterminée : un quotient de deux nombres proches de 0 tend vers 0.")];
    case "suDegres":
      return [t("Il fallait calculer en degrés, pas en radians.")];
    case "suSinK":
      return [t("La réécriture avec "), l(`\\dfrac{\\sin(${d.k}x)}{${d.k}x}`), t(` est fausse : on n'a pas le droit de multiplier et de diviser par ${d.k}.`)];
    case "signeMonome":
      return d.n % 2 === 0
        ? [t("Une puissance paire d'un nombre négatif est positive : "), l(`x^{${d.n}}`), t(" tend vers "), l("+\\infty"), t(" en "), l("-\\infty"), t(".")]
        : [t("Une puissance impaire d'un nombre négatif est négative : "), l(`x^{${d.n}}`), t(" tend vers "), l("-\\infty"), t(" en "), l("-\\infty"), t(".")];
    case "smDominant":
      return [t("Le terme de plus haut degré est mal choisi.")];
    case "smInfMoinsInf":
      return [t("Il fallait conclure par "), l("\\infty-\\infty=0"), t(".")];
    case "smPasLimite":
      return [t("Un polynôme n'a pas de limite en "), l("-\\infty"), t(".")];
  }
  return null;
}

function zeroFoisInfini(e: E): CopieDetectiveLim {
  const { a, b } = e.d;
  const L = limL(PLUS);
  const P = polyL([a, 0, b]);
  const f = (x: number) => (a * x * x + b) / x;
  const sa = Math.sign(a);
  return {
    enonce: [t("Calcule "), l(`${L}f(x)`), t(" pour "), l(`f(x)=\\dfrac{1}{x}\\left(${P}\\right)`), t(".")],
    lignes: [
      [l(`${L}\\dfrac{1}{x}=0`)],
      [l(`${L}\\left(${P}\\right)=${infS(sa)}`)],
      [t("Forme "), l("0\\cdot\\infty"), t(" : zéro fois n'importe quoi fait zéro, donc "), l(`${L}f(x)=0`), t(".")],
      [t("La droite "), l("y=0"), t(" est asymptote horizontale en "), l("+\\infty"), t(".")],
    ],
    ligneFausse: 2,
    regles: ["limite de référence de 1/x", "limite d'un polynôme : celle de son terme dominant", "produit d'une limite nulle et d'une limite infinie", "limite finie en +∞ : asymptote horizontale"],
    regleCours: { texte: [l("0\\cdot\\infty"), t(" est une forme indéterminée : on transforme l'expression avant de passer à la limite (cours, point 7).")] },
    aideCorrection: { texte: [t("Distribue "), l("\\dfrac{1}{x}"), t(" : "), l(`f(x)=${coefX(a)}${b < 0 ? "-" : "+"}\\dfrac{${Math.abs(b)}}{x}`), t(". Passe ensuite à la limite.")] },
    valeur: { genre: "limite", labels: [`${L}f(x)=`], nombres: [sa * Infinity], latex: `${L}f(x)=${infS(sa)}` },
    copieNombres: [0],
    piege: [t("C'est le résultat de la copie : "), l("0\\cdot\\infty"), t(" ne vaut pas forcément 0, c'est une forme indéterminée.")],
    corrigeA: {
      utilise: [t("On refait la ligne : on distribue avant de passer à la limite.")],
      lignes: [ligne(`f(x)=\\dfrac{${P}}{x}=${coefX(a)}${b < 0 ? "-" : "+"}\\dfrac{${Math.abs(b)}}{x}`, "on distribue 1/x"), ligne(`${L}f(x)=${infS(sa)}`, [ft("et non 0 comme dans la copie")])],
    },
    corrigeB: { utilise: [l("0\\cdot\\infty"), t(" est une forme indéterminée : deux produits de cette forme peuvent avoir des limites différentes.")], lignes: [ligne("\\dfrac{1}{x}\\cdot 3x=3", "en +∞ : une forme 0 · ∞ qui tend vers 3"), ligne("\\dfrac{1}{x}\\cdot x^2=x", "une autre qui tend vers +∞")] },
    corrigeC: {
      utilise: [t("On distribue (cours, point 7) ; "), l(`\\dfrac{${Math.abs(b)}}{x}`), t(" tend vers 0.")],
      lignes: [ligne(`f(x)=${coefX(a)}${b < 0 ? "-" : "+"}\\dfrac{${Math.abs(b)}}{x}`, "on distribue 1/x (x ≠ 0)"), ligne(`${L}${coefX(a)}=${infS(sa)}`, "limite d'un monôme"), ligne(`${L}f(x)=${infS(sa)}`, "un infini plus un terme qui tend vers 0")],
      verification: { utilise: [t("Contrôle numérique :")], lignes: [approx(f, 1e4, "10^{4}")] },
    },
    preliminaires: [
      { ligne: [l("\\operatorname{dom}f=\\mathbb{R}\\setminus\\{0\\}")], regle: "domaine : dénominateur non nul" },
      { ligne: [t("f est le produit de "), l("\\dfrac{1}{x}"), t(" et d'un polynôme.")], regle: "lecture de l'expression" },
    ],
    fonction: f,
    points: [0.37, 1.43, 2.9],
  };
}

function polynomePole(e: E): CopieDetectiveLim {
  const { p, b, c, side } = e.d;
  const N = p * p + b * p + c;
  const num = polyL([1, b, c]);
  const den = polyL([1, -p]);
  const cible = pointC(p, side < 0 ? "-" : "+");
  const L = limL(cible);
  const f = (x: number) => (x * x + b * x + c) / (x - p);
  const bon = Math.sign(N) * side;
  const zero = side < 0 ? "0^{-}" : "0^{+}";
  return {
    enonce: [t("Calcule "), l(`${L}f(x)`), t(" pour "), l(`f(x)=\\dfrac{${num}}{${den}}`), t(".")],
    lignes: [
      [l(`${L}(${num})=${N}`), t(" et "), l(`${L}(${den})=${zero}`), t(".")],
      [t("Comme pour un polynôme, la limite en "), l(`${p}`), t(" vaut "), l(`f(${p})`), t(". Or "), l(`f(${p})`), t(" n'existe pas : la limite n'existe pas.")],
      [t("La droite "), l(`x=${p}`), t(" n'est donc pas une asymptote verticale.")],
    ],
    ligneFausse: 1,
    regles: ["limites du numérateur et du dénominateur", "limite d'un polynôme : on remplace x par p", "lecture du résultat"],
    regleCours: { texte: [t("Quand seul le dénominateur s'annule en p, on a une forme « nombre ⁄ 0 ». La limite est infinie ; son signe dépend du côté (cours, point 8).")] },
    aideCorrection: { texte: [t("Le numérateur tend vers "), l(`${N}`), t(" et le dénominateur vers "), l(zero), t(". Applique la règle des signes.")] },
    valeur: { genre: "limite", labels: [`${L}f(x)=`], nombres: [bon * Infinity], latex: `${L}f(x)=${infS(bon)}` },
    piege: [t("La limite existe : c'est un infini, même si "), l(`f(${p})`), t(" n'existe pas.")],
    corrigeA: {
      utilise: [t("On refait la ligne : f n'est pas un polynôme, la règle « on remplace x par p » ne s'applique pas.")],
      lignes: [ligne(`${L}f(x)=\\dfrac{${N}}{${zero}}`, "forme « nombre ⁄ 0 »"), ligne(`=${infS(bon)}`, [ft("et non « n'existe pas » comme dans la copie")])],
    },
    corrigeB: { utilise: [t("La limite en p ne dépend pas de la valeur de f en p : elle décrit ce que fait f(x) quand x s'approche de p.")], lignes: [ligne("\\lim\\limits_{x\\to 0^+}\\dfrac{1}{x}=+\\infty", "1/x n'existe pas en 0, sa limite à droite existe")] },
    corrigeC: {
      utilise: [t("Nombre non nul divisé par "), l("0^{+}"), t(" ou "), l("0^{-}"), t(" : un infini, signe par la règle des signes (cours, point 8).")],
      lignes: [ligne(`${L}(${num})=${N}`, "on remplace x par p dans le numérateur"), ligne(`${L}(${den})=${zero}`, side < 0 ? "x < p : dénominateur négatif" : "x > p : dénominateur positif"), ligne(`${L}f(x)=${infS(bon)}`, `${N > 0 ? "positif" : "négatif"} divisé par ${side < 0 ? "0⁻" : "0⁺"}`)],
      verification: { utilise: [t("Contrôle numérique :")], lignes: [approx(f, p + side * 1e-4, `${p}${side < 0 ? "-" : "+"}10^{-4}`)] },
    },
    preliminaires: [
      { ligne: [l(`\\operatorname{dom}f=\\mathbb{R}\\setminus\\{${p}\\}`)], regle: "domaine : dénominateur non nul" },
      { ligne: [t("Le numérateur ne s'annule pas en "), l(`x=${p}`), t(".")], regle: "test du numérateur" },
      { ligne: [t("On s'approche de "), l(`${p}`), t(side < 0 ? " par la gauche : " : " par la droite : "), l(side < 0 ? `x<${p}` : `x>${p}`), t(".")], regle: "côté de l'approche" },
    ],
    fonction: f,
    points: [p + side * 0.37, p + side * 1.43, p + side * 2.9],
  };
}

function sinxSurX(e: E): CopieDetectiveLim {
  const { k, m } = e.d;
  const L = limL(pointC(0));
  const f = (x: number) => Math.sin(k * x) / (m * x);
  const mx = m === 1 ? "x" : `${m}x`;
  const kx = `${k}x`;
  return {
    enonce: [t("Calcule "), l(`${L}f(x)`), t(" pour "), l(`f(x)=\\dfrac{\\sin(${kx})}{${mx}}`), t(" (x en radians).")],
    lignes: [
      [l(`${L}\\sin(${kx})=0`), t(" et "), l(`${L}${mx}=0`), t(" : forme "), l("\\dfrac{0}{0}"), t(".")],
      [l(`f(x)=${fracL(k, m)}\\cdot\\dfrac{\\sin(${kx})}{${kx}}`), t(` (on multiplie et on divise par ${k}).`)],
      [l(`${L}\\dfrac{\\sin(${kx})}{${kx}}=0`), t(", comme en "), l("+\\infty"), t(".")],
      [t("Donc "), l(`${L}f(x)=0`), t(".")],
    ],
    ligneFausse: 2,
    regles: ["limites du numérateur et du dénominateur", "réécriture pour faire apparaître sin u ⁄ u", "limite de sin u ⁄ u quand u tend vers 0", "produit des limites"],
    regleCours: { texte: [t("Quand u tend vers 0 (u en radians), "), l("\\dfrac{\\sin u}{u}"), t(" tend vers 1 (cours, point 11).")], latex: "\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1" },
    aideCorrection: { texte: [t("Pose "), l(`u=${kx}`), t(" : u tend vers 0 quand x tend vers 0. Reprends la ligne 2 avec la bonne limite.")] },
    valeur: { genre: "limite", labels: [`${L}f(x)=`], nombres: [k / m], latex: `${L}f(x)=${fracL(k, m)}` },
    copieNombres: [0],
    piege: [t("C'est le résultat de la copie : près de 0, "), l("\\dfrac{\\sin u}{u}"), t(" tend vers 1, pas vers 0.")],
    corrigeA: {
      utilise: [t("On refait la ligne : avec "), l(`u=${kx}`), t(", u tend vers 0 quand x tend vers 0.")],
      lignes: [ligne(`${L}\\dfrac{\\sin(${kx})}{${kx}}=\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}`, "changement de variable"), ligne("=1", [ft("et non 0 comme dans la copie")])],
    },
    corrigeB: {
      utilise: [t("Deux limites à ne pas confondre :")],
      lignes: [ligne("\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1", "par le sandwich cos u < sin u ⁄ u < 1"), ligne("\\lim\\limits_{u\\to +\\infty}\\dfrac{\\sin u}{u}=0", "sin u reste entre −1 et 1")],
    },
    corrigeC: {
      utilise: [t("On utilise "), l("\\lim\\limits_{u\\to 0}\\dfrac{\\sin u}{u}=1"), t(" (cours, point 11).")],
      lignes: [ligne(`f(x)=${fracL(k, m)}\\cdot\\dfrac{\\sin(${kx})}{${kx}}`, `on multiplie et on divise par ${k}`), ligne(`${L}f(x)=${fracL(k, m)}\\cdot 1`, "le quotient tend vers 1"), ligne(`=${fracL(k, m)}`)],
      verification: { utilise: [t("Contrôle numérique :")], lignes: [approx(f, 1e-3, "10^{-3}")] },
    },
    preliminaires: [
      { ligne: [l("\\operatorname{dom}f=\\mathbb{R}\\setminus\\{0\\}")], regle: "domaine : dénominateur non nul" },
      { ligne: [t("La calculatrice est en mode Radian.")], regle: "unité des angles" },
    ],
    fonction: f,
    points: [0.37, 1.43, 2.9],
  };
}

function signeMonome(e: E): CopieDetectiveLim {
  const { n, a, b, c } = e.d;
  const L = limL(MOINS);
  const coefs = [a, ...Array(n - 2).fill(0), b, c];
  const P = polyL(coefs);
  const f = (x: number) => a * x ** n + b * x + c;
  const pair = n % 2 === 0;
  const xnBon = pair ? 1 : -1;
  const xnFaux = -xnBon;
  const bon = Math.sign(a) * xnBon;
  return {
    enonce: [t("Calcule "), l(`${L}f(x)`), t(" pour "), l(`f(x)=${P}`), t(".")],
    lignes: [
      [l(`${L}f(x)=${L}${monome(a, n)}`), t(" (terme de plus haut degré).")],
      [l(`${L}x^{${n}}=${infS(xnFaux)}`), t(pair ? " (x est négatif)." : " (une puissance tend vers +∞).")],
      [t("Donc "), l(`${L}f(x)=${infS(Math.sign(a) * xnFaux)}`), t(".")],
    ],
    ligneFausse: 1,
    regles: ["limite d'un polynôme : celle de son terme dominant", "signe d'une puissance de x en −∞", "produit par une constante"],
    regleCours: { texte: [t("En "), l("-\\infty"), t(", x est négatif : "), l("x^{n}"), t(" tend vers "), l("+\\infty"), t(" si n est pair, vers "), l("-\\infty"), t(" si n est impair (cours, point 9).")] },
    aideCorrection: { texte: [t("Regarde le signe de "), l(`(-10)^{${n}}`), t(", puis multiplie par "), l(`${a}`), t(".")] },
    valeur: { genre: "limite", labels: [`${L}f(x)=`], nombres: [bon * Infinity], latex: `${L}f(x)=${infS(bon)}` },
    copieNombres: [-bon * Infinity],
    piege: [t("C'est le résultat de la copie : le signe de "), l(`x^{${n}}`), t(" en "), l("-\\infty"), t(" est faux.")],
    corrigeA: {
      utilise: [t("On refait la ligne : "), l(`x^{${n}}`), t(pair ? " est une puissance paire, toujours positive." : " est une puissance impaire, du signe de x.")],
      lignes: [ligne(`${L}x^{${n}}=${infS(xnBon)}`, [ft("et non "), fl(infS(xnFaux)), ft(" comme dans la copie")])],
    },
    corrigeB: { utilise: [t("Un exemple avec x = −10 :")], lignes: [ligne(`(-10)^{${n}}=${pair ? "" : "-"}10^{${n}}`, pair ? "positif : puissance paire" : "négatif : puissance impaire")] },
    corrigeC: {
      utilise: [t("Terme de plus haut degré, puis règle des signes (cours, point 9).")],
      lignes: [ligne(`${L}f(x)=${L}${monome(a, n)}`, "terme de plus haut degré"), ligne(`=${a}\\cdot\\left(${infS(xnBon)}\\right)`, pair ? "puissance paire" : "puissance impaire"), ligne(`=${infS(bon)}`, a < 0 ? "coefficient négatif : le signe change" : "coefficient positif")],
      verification: { utilise: [t("Contrôle numérique :")], lignes: [ligne(`f(-100)=${f(-100)}`)] },
    },
    preliminaires: [
      { ligne: [l("\\operatorname{dom}f=\\mathbb{R}"), t(" (polynôme).")], regle: "domaine d'un polynôme" },
      { ligne: [t("Les termes ont des limites infinies de signes contraires : forme "), l("\\infty-\\infty"), t(".")], regle: "forme indéterminée" },
    ],
    fonction: f,
    points: [-2.9, -5.3, -8.7],
  };
}

export function copie56(e: E): CopieDetectiveLim | null {
  switch (e.variante) {
    case "zeroFoisInfini":
      return zeroFoisInfini(e);
    case "polynomePole":
      return polynomePole(e);
    case "sinxSurX":
      return sinxSurX(e);
    case "signeMonome":
      return signeMonome(e);
  }
  return null;
}
