import type { Valeur } from "../communLimitesCalcul/outils";
import { entre, fr56, infini, PAS_DE_LIMITE, parmi, pileOuFace, polyL, polyVal, valFr } from "../communLimitesCalcul/outils";
import type { VerdictContinuite } from "../communContinuite";
import { casesL, parN, substPoly } from "../communContinuite";

/**
 * `56gen75` — « Continue en a ? » (5e (6h), « Continuité », point 1 `continuite-reel` ; manuel : exercices 1 et 4,
 * exploration 2). Couche A : types et générateur (`Math.random()` seul, pour `?code=`).
 *
 * Variantes :
 * - `morceaux` (ex. 1 a, b) : deux expressions (polynômes, racine carrée à droite) qui se rejoignent ou non en a ; la
 *   ligne fermée (« x ⩽ a » ou « x ⩾ a ») donne f(a). Verdict « continue » / « pas de limite » tiré AVANT les nombres.
 * - `pointIsole` (ex. 1 c, ex. 4 a, b, e) : f(x) = expression si x ≠ a, f(a) = c. Expression : quotient simplifiable,
 *   polynôme, sin(kx) ⁄ (mx), q·x·sin(1 ⁄ x) (limite 0) ou sin(1 ⁄ x) (pas de limite). Verdict tiré AVANT : continue,
 *   limite ≠ f(a), ou pas de limite (sin(1 ⁄ x) seulement).
 * - `horsDomaine` : a n'est pas dans le domaine (quotient simplifiable, k ⁄ (x − a), k ⁄ (x − a)², sin(kx) ⁄ (mx) en 0).
 * Trois écrans toujours : f(a) (« N'existe pas / Existe »), limites à gauche et à droite (comme 5gen20), conclusion.
 */

export type VarianteContinuite = "morceaux" | "pointIsole" | "horsDomaine";

export interface ExerciceContinuite {
  variante: VarianteContinuite;
  /** Famille interne (aides, corrigé, contrôles). */
  famille: "morceaux" | "quotient" | "poly" | "sinus" | "xsin" | "sin1x" | "inverse" | "carre";
  a: number;
  /** Expression de f (cas ou formule unique), en KaTeX, sans « f(x) = ». */
  fL: string;
  /** f(a) ; `null` : a n'est pas dans le domaine. */
  image: Valeur | null;
  /** Calcul de f(a) (KaTeX, avec « = ») et sa justification ; pour `horsDomaine`, le dénominateur nul. */
  calculImage: string;
  justifImage: string;
  gauche: Valeur;
  droite: Valeur;
  /** Calculs des limites (KaTeX, avec « = ») et justifications. */
  calculGauche: string;
  calculDroite: string;
  justifGauche: string;
  justifDroite: string;
  /** Morceaux (aides) : expressions de gauche et de droite, ligne fermée. */
  exprGauche: string;
  exprDroite: string;
  ferme: "gauche" | "droite" | "point" | "aucune";
  verdict: VerdictContinuite;
  /** Valeur numérique de f (contrôles indépendants). */
  valeur: (x: number) => number;
}

export const CATALOGUE_VARIANTES: { id: VarianteContinuite; label: string }[] = [
  { id: "morceaux", label: "Fonction définie par morceaux : les deux expressions se rejoignent-elles ?" },
  { id: "pointIsole", label: "Valeur isolée en a : la limite est-elle égale à f(a) ?" },
  { id: "horsDomaine", label: "Le réel a n'est pas dans le domaine" },
];

/* ------------------------------------------------------------------------------------------------
 * Morceaux : polynôme (coefficients du plus haut degré au terme constant) ou racine √(x + s).
 * ---------------------------------------------------------------------------------------------- */

interface Morceau {
  latex: string;
  val: (x: number) => number;
  /** « 2\cdot(-1)+3 » : l'expression où x est remplacé par a. */
  subst: (a: number) => string;
}

const poly = (c: number[]): Morceau => ({ latex: polyL(c), val: (x) => polyVal(c, x), subst: (a) => substPoly(c, a) });
const racine = (s: number): Morceau => ({
  latex: `\\sqrt{x${s >= 0 ? "+" : "-"}${Math.abs(s)}}`,
  val: (x) => Math.sqrt(x + s),
  subst: (a) => `\\sqrt{${a}${s >= 0 ? "+" : "-"}${Math.abs(s)}}`,
});
const nonNul = (a: number, b: number) => {
  for (;;) {
    const x = entre(a, b);
    if (x !== 0) return x;
  }
};

/** Morceau de gauche dont la valeur en a vaut `cible` (dernier coefficient ajusté). */
function morceauGauche(a: number, cible: number): Morceau {
  if (pileOuFace()) {
    const p = nonNul(-4, 4);
    return poly([p, cible - p * a]);
  }
  const k = parmi([1, 2, -1, 3]);
  const p = entre(-3, 3);
  return poly([k, p, cible - k * a * a - p * a]);
}

function construireMorceaux(): ExerciceContinuite {
  const verdict: VerdictContinuite = pileOuFace() ? "continue" : "limite";
  const a = entre(-2, 3);
  const typeD = parmi(["affine", "carre", "racine"] as const);
  let droite: Morceau;
  if (typeD === "racine") droite = racine(parmi([1, 4, 9]) - a);
  else if (typeD === "affine") droite = poly([nonNul(-4, 4), entre(-5, 5)]);
  else droite = poly([parmi([1, 2, -1, 4]), parmi([0, 0, 1, -2]), entre(-5, 5)]);
  const H = droite.val(a);
  const ecart = verdict === "continue" ? 0 : nonNul(-4, 4);
  const gauche = morceauGauche(a, H + ecart);
  const G = H + ecart;
  const ferme = pileOuFace() ? "gauche" : "droite";
  const fL = casesL(ferme === "gauche" ? [[gauche.latex, `x\\leqslant ${a}`], [droite.latex, `x>${a}`]] : [[gauche.latex, `x<${a}`], [droite.latex, `x\\geqslant ${a}`]]);
  const imageV = ferme === "gauche" ? G : H;
  const morceauImage = ferme === "gauche" ? gauche : droite;
  return {
    variante: "morceaux",
    famille: "morceaux",
    a,
    fL,
    image: valFr(fr56(imageV)),
    calculImage: `f(${a})=${morceauImage.subst(a)}=${imageV}`,
    justifImage: ferme === "gauche" ? `ligne « si x ⩽ ${a} »`.replace("-", "−") : `ligne « si x ⩾ ${a} »`.replace("-", "−"),
    gauche: valFr(fr56(G)),
    droite: valFr(fr56(H)),
    calculGauche: `\\lim\\limits_{x\\to ${a}^{-}}f(x)=\\lim\\limits_{x\\to ${a}^{-}}\\left(${gauche.latex}\\right)=${gauche.subst(a)}=${G}`,
    calculDroite: `\\lim\\limits_{x\\to ${a}^{+}}f(x)=\\lim\\limits_{x\\to ${a}^{+}}\\left(${droite.latex}\\right)=${droite.subst(a)}=${H}`,
    justifGauche: "à gauche, ligne du haut (polynôme, continu)",
    justifDroite: typeD === "racine" ? "à droite, ligne du bas (racine carrée, continue)" : "à droite, ligne du bas (polynôme, continu)",
    exprGauche: gauche.latex,
    exprDroite: droite.latex,
    ferme,
    verdict,
    valeur: (x) => (x < a || (x === a && ferme === "gauche") ? gauche.val(x) : droite.val(x)),
  };
}

/* ------------------------------------------------------------------------------------------------
 * Expressions avec un « trou » en a (point isolé ou hors domaine).
 * ---------------------------------------------------------------------------------------------- */

interface Trou {
  famille: ExerciceContinuite["famille"];
  a: number;
  latex: string;
  gauche: Valeur;
  droite: Valeur;
  calculG: string;
  calculD: string;
  justif: string;
  /** Dénominateur nul en a (corrigé de f(a) hors domaine). */
  denNul: string;
  val: (x: number) => number;
}

function trouQuotient(): Trou {
  const a = entre(-3, 3);
  const b = entre(-4, 4);
  // (x − a)(x + b) = x² + (b − a)x − ab
  const num = polyL([1, b - a, -a * b]);
  const den = polyL([1, -a]);
  const L = a + b;
  const xb = polyL([1, b]);
  const lim = (c: string) => `\\lim\\limits_{x\\to ${a}^{${c}}}f(x)=\\lim\\limits_{x\\to ${a}^{${c}}}\\left(${xb}\\right)=${L}`;
  return {
    famille: "quotient",
    a,
    latex: `\\dfrac{${num}}{${den}}`,
    gauche: valFr(fr56(L)),
    droite: valFr(fr56(L)),
    calculG: lim("-"),
    calculD: lim("+"),
    justif: "on factorise le numérateur, on simplifie par le facteur commun, puis on remplace x",
    denNul: `${substPoly([1, -a], a)}=0`,
    val: (x) => (x * x + (b - a) * x - a * b) / (x - a),
  };
}

function trouPoly(): Trou {
  const a = entre(-3, 3);
  const k = parmi([2, 3, -2, 4]);
  const m = entre(1, 5);
  const L = k * (a * a + m);
  const latex = `${k === -1 ? "-" : k}(x^{2}+${m})`;
  const lim = (c: string) => `\\lim\\limits_{x\\to ${a}^{${c}}}f(x)=${k}\\cdot\\left(${parN(a)}^{2}+${m}\\right)=${L}`;
  return { famille: "poly", a, latex, gauche: valFr(fr56(L)), droite: valFr(fr56(L)), calculG: lim("-"), calculD: lim("+"), justif: "polynôme, continu : on remplace x par a", denNul: "", val: (x) => k * (x * x + m) };
}

function trouSinus(): Trou {
  const k = parmi([2, 3, 4, 5, -2, -3]);
  const m = parmi([1, 1, 3]);
  const L = fr56(k, m);
  const latex = `\\dfrac{\\sin(${k}x)}{${m === 1 ? "" : m}x}`;
  const lim = (c: string) =>
    `\\lim\\limits_{x\\to 0^{${c}}}f(x)=\\lim\\limits_{x\\to 0^{${c}}}${m === 1 ? "" : `\\dfrac{${k < 0 ? "-" : ""}${Math.abs(k)}}{${m}}\\cdot`}${m === 1 ? `${k}\\cdot` : ""}\\dfrac{\\sin(${k}x)}{${k}x}=${valFr(L).l}`;
  return { famille: "sinus", a: 0, latex, gauche: valFr(L), droite: valFr(L), calculG: lim("-"), calculD: lim("+"), justif: "car sin u ⁄ u tend vers 1 quand u tend vers 0", denNul: `${m === 1 ? "" : `${m}\\cdot`}0=0`, val: (x) => Math.sin(k * x) / (m * x) };
}

function trouXsin(): Trou {
  const q = parmi([1, 2, 3]);
  const latex = `${q === 1 ? "" : q}x\\sin\\left(\\dfrac{1}{x}\\right)`;
  const lim = (c: string) => `\\lim\\limits_{x\\to 0^{${c}}}f(x)=0`;
  return { famille: "xsin", a: 0, latex, gauche: valFr(fr56(0)), droite: valFr(fr56(0)), calculG: lim("-"), calculD: lim("+"), justif: `sandwich : −${q === 1 ? "" : q}|x| ⩽ f(x) ⩽ ${q === 1 ? "" : q}|x|`, denNul: "", val: (x) => q * x * Math.sin(1 / x) };
}

function trouSin1x(): Trou {
  const T = pileOuFace() ? "sin" : "cos";
  const latex = `\\${T}\\left(\\dfrac{1}{x}\\right)`;
  return {
    famille: "sin1x",
    a: 0,
    latex,
    gauche: PAS_DE_LIMITE,
    droite: PAS_DE_LIMITE,
    calculG: `\\${T}\\left(\\dfrac{1}{x}\\right)\\in[-1\\,;\\,1]`,
    calculD: `\\${T}\\left(\\dfrac{1}{x}\\right)\\in[-1\\,;\\,1]`,
    justif: "les valeurs oscillent entre −1 et 1, de plus en plus vite près de 0",
    denNul: "",
    val: (x) => (T === "sin" ? Math.sin(1 / x) : Math.cos(1 / x)),
  };
}

function trouInverse(carre: boolean): Trou {
  const a = entre(-3, 3);
  const k = nonNul(-5, 5);
  const den = carre ? (a === 0 ? "x^{2}" : `(${polyL([1, -a])})^{2}`) : polyL([1, -a]);
  const latex = `\\dfrac{${k}}{${den}}`;
  const gauche = carre ? infini(k) : infini(-k);
  const droite = infini(k);
  const signe0 = (s: number) => (s > 0 ? "0^{+}" : "0^{-}");
  return {
    famille: carre ? "carre" : "inverse",
    a,
    latex,
    gauche,
    droite,
    calculG: `\\lim\\limits_{x\\to ${a}^{-}}f(x)=\\dfrac{${k}}{${signe0(carre ? 1 : -1)}}=${gauche.l}`,
    calculD: `\\lim\\limits_{x\\to ${a}^{+}}f(x)=\\dfrac{${k}}{0^{+}}=${droite.l}`,
    justif: carre ? "le dénominateur est un carré : il tend vers 0 en restant positif" : "le dénominateur change de signe en a",
    denNul: carre ? `\\left(${substPoly([1, -a], a)}\\right)^{2}=0` : `${substPoly([1, -a], a)}=0`,
    val: (x) => k / (carre ? (x - a) ** 2 : x - a),
  };
}

function construirePointIsole(): ExerciceContinuite {
  const r = Math.random();
  const verdict: VerdictContinuite = r < 0.2 ? "limite" : r < 0.6 ? "continue" : "image";
  const t = verdict === "limite" ? trouSin1x() : parmi([trouQuotient, trouPoly, trouSinus, trouXsin])();
  const L = t.gauche;
  let image: Valeur;
  if (verdict === "limite") image = valFr(fr56(parmi([0, 1, -1])));
  else if (verdict === "continue") image = L;
  else {
    const d = nonNul(-3, 3);
    image = valFr(fr56(Math.round(L.v * 3) + 3 * d, 3));
    if (Number.isInteger(L.v)) image = valFr(fr56(L.v + d));
  }
  const fL = casesL([[t.latex, `x\\neq ${t.a}`], [image.l, `x=${t.a}`]]);
  return {
    variante: "pointIsole",
    famille: t.famille,
    a: t.a,
    fL,
    image,
    calculImage: `f(${t.a})=${image.l}`,
    justifImage: `ligne « si x = ${t.a} »`.replace("-", "−"),
    gauche: t.gauche,
    droite: t.droite,
    calculGauche: t.calculG,
    calculDroite: t.calculD,
    justifGauche: `pour x ≠ ${t.a}`.replace("-", "−") + ` : ${t.justif}`,
    justifDroite: t.justif,
    exprGauche: t.latex,
    exprDroite: t.latex,
    ferme: "point",
    verdict,
    valeur: (x) => (x === t.a ? image.v : t.val(x)),
  };
}

function construireHorsDomaine(): ExerciceContinuite {
  const t = parmi([trouQuotient, () => trouInverse(false), () => trouInverse(true), trouSinus])();
  return {
    variante: "horsDomaine",
    famille: t.famille,
    a: t.a,
    fL: t.latex,
    image: null,
    calculImage: t.denNul,
    justifImage: `dénominateur pour x = ${t.a}`.replace("-", "−"),
    gauche: t.gauche,
    droite: t.droite,
    calculGauche: t.calculG,
    calculDroite: t.calculD,
    justifGauche: t.justif,
    justifDroite: t.justif,
    exprGauche: t.latex,
    exprDroite: t.latex,
    ferme: "aucune",
    verdict: "domaine",
    valeur: t.val,
  };
}

function construire(v: VarianteContinuite): ExerciceContinuite {
  return v === "morceaux" ? construireMorceaux() : v === "pointIsole" ? construirePointIsole() : construireHorsDomaine();
}

export function construireAvecVarianteId(id: string): ExerciceContinuite {
  return construire((CATALOGUE_VARIANTES.find((c) => c.id === id)?.id ?? "morceaux") as VarianteContinuite);
}

export function genererExerciceContinuite(): ExerciceContinuite {
  return construire(parmi(CATALOGUE_VARIANTES).id);
}

