import type { AideEcran, ChampEcran, DefinitionEcrans, Frag, ModeEcran } from "../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../5e-4h/ui5e/ecransTrigo.types";
import type { StatutVerification } from "../../../5e-4h/moteur/statutVerification";
import type { EtapeCorrection } from "../../../export/genererFeuilleExercices";
import { calcul, ligne, piege, resultat, utilise } from "../../../export/corrigeTableau";
import { lireValeur } from "../../../5e-4h/moteur5e/lectureValeurTrigo";
import { adaptateurEcrans56 } from "../../commun56/adaptateurEcrans56";
import { choisir, decL, entier, fonctionDepuisFormule, lireFonction56, st, statutApproche56 } from "../outilsLimites56";

/**
 * 56gen52, variante AJOUTÉE EN FIN de catalogue « Étages du manuel » (chantier D1 « Limites et asymptotes »,
 * 04/12/2026 ; manuel 5e (6h), exercice 2, synthèse 5, exploration 3) : tan(ax + b), cos²(x ⁄ k), sin²(ax + b),
 * 1 ⁄ (ax + b)², 1 ⁄ √x, (ax + b)³, √(ax − b). Écrans : les étages (de l'intérieur vers l'extérieur, nombre
 * d'étages annoncé ; toute décomposition juste est acceptée, sans étage « x » seul), puis la chaîne des valeurs
 * en x₀ (x en radians, au millième ; manuel : sin²(3x − 1) en 1,2 → 2,6 → 0,516 → 0,266).
 * Les étages sont comparés à la fonction par l'évaluateur partagé, qui lit sin, cos et tan en degrés : cible et
 * saisie passent par le MÊME évaluateur, la comparaison reste exacte ; la chaîne, elle, est calculée en radians.
 */

export type FormeTrigo = "tan" | "cosCarre" | "sinCarre" | "inverseCarre" | "inverseRacine" | "cube" | "racine";
export type PhaseTrigo = "etages" | "chaine";

export interface ExerciceTrigoDecomp {
  famille56: "etagesTrigo";
  forme: FormeTrigo;
  a: number;
  b: number;
  x0: number;
  source?: string;
}

export const CATALOGUE_TRIGO_DECOMP = [{ id: "etagesTrigo", label: "Étages du manuel : tan, cos², sin², 1/(ax + b)², 1/√x (x en radians)" }];

export function estTrigoDecomp(x: unknown): x is ExerciceTrigoDecomp {
  return !!x && (x as ExerciceTrigoDecomp).famille56 === "etagesTrigo";
}

function nonNul(a: number, b: number): number {
  for (;;) {
    const v = entier(a, b);
    if (v !== 0) return v;
  }
}

export function genererTrigoDecomp(): ExerciceTrigoDecomp {
  if (Math.random() < 0.2) return { famille56: "etagesTrigo", forme: "sinCarre", a: 3, b: -1, x0: 1.2, source: "synthèse 5" };
  const forme = choisir(["tan", "cosCarre", "sinCarre", "inverseCarre", "inverseRacine", "cube", "racine"] as const);
  for (;;) {
    const a = forme === "cosCarre" ? choisir([2, 3, 4]) : choisir([2, 3, 4, -2]);
    const b = forme === "racine" ? -choisir([1, 3, 5, 7]) : nonNul(-5, 5);
    const x0 = choisir([0.5, 1.2, 1.5, 2.5, 3]);
    const e: ExerciceTrigoDecomp = { famille56: "etagesTrigo", forme, a, b, x0 };
    const v = valeurs(e);
    if (v.some((y) => !Number.isFinite(y) || Math.abs(y) > 1e4)) continue;
    if (forme === "tan" && Math.abs(Math.cos(a * x0 + b)) < 0.05) continue;
    return e;
  }
}

// ============================================================================
// Étages canoniques : formule (évaluateur partagé), LaTeX, et valeur en radians.
// ============================================================================

export interface Etage {
  formule: string;
  latex: string;
  rad: (x: number) => number;
}

const affL = (a: number, b: number) => `${a === 1 ? "" : a === -1 ? "-" : a}x${b === 0 ? "" : b > 0 ? `+${b}` : `${b}`}`;
const affF = (a: number, b: number) => `(${a})*x+(${b})`;

export function etages(e: ExerciceTrigoDecomp): Etage[] {
  const { a, b } = e;
  const u: Etage = { formule: affF(a, b), latex: affL(a, b), rad: (x) => a * x + b };
  const carre: Etage = { formule: "x^2", latex: "x^2", rad: (x) => x * x };
  const inverse: Etage = { formule: "1/x", latex: "\\dfrac{1}{x}", rad: (x) => 1 / x };
  switch (e.forme) {
    case "tan":
      return [u, { formule: "tan(x)", latex: "\\tan x", rad: Math.tan }];
    case "cosCarre":
      return [{ formule: `x/${a}`, latex: `\\dfrac{x}{${a}}`, rad: (x) => x / a }, { formule: "cos(x)", latex: "\\cos x", rad: Math.cos }, carre];
    case "sinCarre":
      return [u, { formule: "sin(x)", latex: "\\sin x", rad: Math.sin }, carre];
    case "inverseCarre":
      return [u, carre, inverse];
    case "inverseRacine":
      return [{ formule: "sqrt(x)", latex: "\\sqrt{x}", rad: Math.sqrt }, inverse];
    case "cube":
      return [u, { formule: "x^3", latex: "x^3", rad: (x) => x ** 3 }];
    case "racine":
      return [u, { formule: "sqrt(x)", latex: "\\sqrt{x}", rad: Math.sqrt }];
  }
}

function fL(e: ExerciceTrigoDecomp): string {
  const { a, b } = e;
  const u = affL(a, b);
  switch (e.forme) {
    case "tan":
      return `\\tan(${u})`;
    case "cosCarre":
      return `\\cos^2\\left(\\dfrac{x}{${a}}\\right)`;
    case "sinCarre":
      return `\\sin^2(${u})`;
    case "inverseCarre":
      return `\\dfrac{1}{(${u})^2}`;
    case "inverseRacine":
      return "\\dfrac{1}{\\sqrt{x}}";
    case "cube":
      return `(${u})^3`;
    case "racine":
      return `\\sqrt{${u}}`;
  }
}

/** f évaluée par l'évaluateur partagé (même convention que la saisie). */
function fFormule(e: ExerciceTrigoDecomp): (x: number) => number {
  const et = etages(e).map((g) => fonctionDepuisFormule(g.formule));
  return (x) => et.reduce((acc, g) => g(acc), x);
}

/** Chaîne des valeurs en x₀ (radians). */
function valeurs(e: ExerciceTrigoDecomp): number[] {
  const out: number[] = [];
  let y = e.x0;
  for (const g of etages(e)) {
    y = g.rad(y);
    out.push(y);
  }
  return out;
}

const NOMS = ["u", "g", "h"];
const nbEtages = (e: ExerciceTrigoDecomp) => etages(e).length;
/** « f = g ∘ u », « f = h ∘ g ∘ u ». */
const decompL = (e: ExerciceTrigoDecomp) => `f=${NOMS.slice(0, nbEtages(e)).reverse().join("\\circ ")}`;
const PTS = [0.3, 0.7, 1.1, 1.9, 2.6, 3.3, 4.1];

// ============================================================================
// Écrans.
// ============================================================================

const t = tx;
const l = lx;

function mode(e: ExerciceTrigoDecomp, p: PhaseTrigo): ModeEcran {
  if (p === "etages") {
    const champs: ChampEcran[] = etages(e).map((_, i) => ({ label: `Étage ${i + 1}`, labelLatex: `${NOMS[i]}(x)=`, placeholder: i === 0 ? "ex. : 2x − 1" : "ex. : sin(x) ou x²", apercu: true }));
    return { type: "champs", champs };
  }
  const champs: ChampEcran[] = etages(e).map((_, i) => ({ label: `Valeur ${i + 1}`, labelLatex: i === nbEtages(e) - 1 ? `f(${decL(e.x0, 2)})\\approx` : `${chaineL(e, i)}\\approx`, placeholder: "ex. : 0,516" }));
  return { type: "champs", champs };
}

/** « u(1,2) », « g(u(1,2)) ». */
function chaineL(e: ExerciceTrigoDecomp, i: number): string {
  let s = `${decL(e.x0, 2)}`;
  for (let k = 0; k <= i; k++) s = `${NOMS[k]}(${s})`;
  return s;
}

function lireEtages(e: ExerciceTrigoDecomp, v: string[]): ((x: number) => number)[] | null {
  const fs: ((x: number) => number)[] = [];
  for (let i = 0; i < nbEtages(e); i++) {
    const f = lireFonction56(v[i] ?? "");
    if (!f) return null;
    fs.push(f);
  }
  return fs;
}

const estIdentite = (g: (x: number) => number) => PTS.every((x) => Math.abs(g(x) - x) < 1e-9);
const proche = (a: number, b: number) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));

function compositionJuste(e: ExerciceTrigoDecomp, fs: ((x: number) => number)[]): boolean {
  if (fs.some(estIdentite)) return false;
  const cible = fFormule(e);
  let n = 0;
  for (const x of PTS) {
    const c = cible(x);
    if (!Number.isFinite(c)) continue;
    const y = fs.reduce((acc, g) => g(acc), x);
    if (!proche(y, c)) return false;
    n++;
  }
  return n >= 3;
}

function diagnostiquer(e: ExerciceTrigoDecomp, p: PhaseTrigo, v: string[]): StatutVerification[] {
  if (p === "etages") {
    const fs = lireEtages(e, v);
    if (!fs) return etages(e).map((_, i) => (lireFonction56(v[i] ?? "") ? "not_equivalent" : "parse_error"));
    if (compositionJuste(e, fs)) return fs.map(() => "correct");
    const can = etages(e).map((g) => fonctionDepuisFormule(g.formule));
    return fs.map((f, i) => st(!estIdentite(f) && PTS.every((x) => !Number.isFinite(can[i]!(x)) || proche(f(x), can[i]!(x)))));
  }
  const val = valeurs(e);
  return val.map((y, i) => statutApproche56(v[i] ?? "", y, 0.0011 * Math.max(1, Math.abs(y) / 10)));
}

function piegeTrigo(e: ExerciceTrigoDecomp, p: PhaseTrigo, v: string[]): Frag[] | null {
  if (p === "etages") {
    const fs = lireEtages(e, v);
    if (!fs) return null;
    if (fs.some(estIdentite)) return [t("Un étage ne peut pas être x lui-même : chaque étage transforme vraiment le nombre.")];
    const cible = fFormule(e);
    const inverse = [...fs].reverse();
    if (PTS.filter((x) => Number.isFinite(cible(x))).every((x) => proche(inverse.reduce((acc, g) => g(acc), x), cible(x)))) return [t("Les étages sont dans l'ordre inverse : le premier étage est le plus intérieur (on l'applique d'abord à x).")];
    return null;
  }
  const lus = v.map((s) => lireValeur(s ?? ""));
  if (lus.some((x) => x === null)) return null;
  // Calculatrice en mode Degré : les étages trigonométriques lus en degrés.
  if (e.forme === "tan" || e.forme === "cosCarre" || e.forme === "sinCarre") {
    let y = e.x0;
    const deg = etages(e).map((g) => {
      y = g.formule.startsWith("sin") || g.formule.startsWith("cos") || g.formule.startsWith("tan") ? fonctionDepuisFormule(g.formule)(y) : g.rad(y);
      return y;
    });
    if (lus.some((x, i) => i > 0 && Math.abs(x! - deg[i]!) < 0.002 && Math.abs(deg[i]! - valeurs(e)[i]!) > 0.01)) return [t("Ta calculatrice est en mode Degré : passe-la en mode Radian (x est en radians).")];
  }
  return null;
}

function reponseAttendue(e: ExerciceTrigoDecomp, p: PhaseTrigo): Frag[] {
  if (p === "etages") {
    const out: Frag[] = [];
    etages(e).forEach((g, i) => {
      if (i > 0) out.push(t(" ; "));
      out.push(l(`${NOMS[i]}(x)=${g.latex}`));
    });
    return out;
  }
  const val = valeurs(e);
  const out: Frag[] = [];
  val.forEach((y, i) => {
    if (i > 0) out.push(t(" ; "));
    out.push(l(`${i === val.length - 1 ? `f(${decL(e.x0, 2)})` : chaineL(e, i)}\\approx ${decL(y, 3)}`));
  });
  return out;
}

function aide1(e: ExerciceTrigoDecomp, p: PhaseTrigo): AideEcran {
  if (p === "etages") return { texte: [t("Pour calculer f(x) à la main, que fais-tu d'abord ? C'est le premier étage, le plus intérieur. Puis le suivant (cours, point 2).")] };
  return { texte: [t("Calcule étage par étage, en partant de "), l(`x=${decL(e.x0, 2)}`), t(". Calculatrice en mode Radian.")] };
}

function aide2(e: ExerciceTrigoDecomp, p: PhaseTrigo): AideEcran | null {
  if (p === "etages") return { texte: [t(`Ici, il y a ${nbEtages(e)} étages : `), l(decompL(e)), t(". Le premier est "), l(`u(x)=${etages(e)[0]!.latex}`), t(".")] };
  return { texte: [t("Premier étage : "), l(`u(${decL(e.x0, 2)})=${decL(valeurs(e)[0]!, 3)}`), t(".")] };
}

function correction(e: ExerciceTrigoDecomp): EtapeCorrection[] {
  const et = etages(e);
  const val = valeurs(e);
  const lignesChaine = val.map((y, i) => ligne(`${i === val.length - 1 ? `f(${decL(e.x0, 2)})=${chaineL(e, i)}` : chaineL(e, i)}=${et[i]!.latex.replace(/x/g, `\\left(${decL(i === 0 ? e.x0 : val[i - 1]!, i === 0 ? 2 : 3)}\\right)`)}\\approx ${decL(y, 3)}`));
  return [
    utilise("a", [t("On décompose de l'intérieur vers l'extérieur : le premier étage est le calcul qu'on fait d'abord sur x (cours, point 2).")]),
    calcul("a", [ligne(`${decompL(e)}`), ...et.map((g, i) => ligne(`${NOMS[i]}(x)=${g.latex}`))]),
    resultat("a", reponseAttendue(e, "etages")),
    calcul("b", lignesChaine, [t("Calculatrice en mode Radian :")]),
    resultat("b", reponseAttendue(e, "chaine")),
    piege("b", [t(e.forme === "tan" || e.forme === "cosCarre" || e.forme === "sinCarre" ? "Calculer le sinus, le cosinus ou la tangente en mode Degré." : "Appliquer les étages dans le mauvais ordre.")]),
  ];
}

export const DEFINITION_TRIGO_DECOMP: DefinitionEcrans<ExerciceTrigoDecomp, PhaseTrigo> = {
  phases: () => ["etages", "chaine"],
  estChoix: () => false,
  mode,
  libelle: (_e, p) => (p === "etages" ? "Étages de la composée" : "Chaîne des valeurs"),
  consigneGenerale: (e) => [t("On considère la fonction "), l(`f(x)=${fL(e)}`), t(" (x en radians).")],
  consigne: (e, p) =>
    p === "etages"
      ? [t(`Écris f comme une composée de ${nbEtages(e)} fonctions simples : `), l(decompL(e)), t(". Donne chaque étage, du plus intérieur au plus extérieur.")]
      : [t("Calcule la chaîne des valeurs pour "), l(`x=${decL(e.x0, 2)}`), t(", étage par étage, au millième.")],
  aide1,
  aide2,
  diagnostiquer,
  piege: piegeTrigo,
  messageIllisible: (_e, p) => (p === "etages" ? "Expression non reconnue : écris par exemple 2x − 1, sin(x), x^2 ou 1/x. Cette saisie ne compte pas comme une tentative." : "Écris un nombre (virgule ou point décimal). Cette saisie ne compte pas comme une tentative."),
  reponseAttendue,
  recap: reponseAttendue,
  correction,
};

export const adaptateurTrigoDecomp = adaptateurEcrans56<ExerciceTrigoDecomp, PhaseTrigo>({
  def: DEFINITION_TRIGO_DECOMP,
  titreDocument: "Décomposer une fonction composée — Évaluation",
  nomFichierBase: "decomposer-etages-trigo",
  catalogue: CATALOGUE_TRIGO_DECOMP,
  genererLibre: genererTrigoDecomp,
  genererVariante: () => genererTrigoDecomp(),
  consignePapier: (e) => [t(`Écris f comme une composée de ${nbEtages(e)} fonctions simples, de la plus intérieure à la plus extérieure. Calcule ensuite, étage par étage, les valeurs obtenues pour `), l(`x=${decL(e.x0, 2)}`), t(" (au millième, calculatrice en mode Radian).")],
  reponseBreve: (e) => [...reponseAttendue(e, "etages"), t(" ; "), ...reponseAttendue(e, "chaine")],
  critere: (e, p) => (p === "etages" ? { points: 2, critere: [t("Étages dans le bon ordre : "), ...reponseAttendue(e, "etages")] } : { points: 2, critere: [t("Chaîne des valeurs : "), ...reponseAttendue(e, "chaine")] }),
  erreursFrequentes: () => [
    { description: [t("Étages donnés dans l'ordre inverse")], cout: "1 pt" },
    { description: [t("Calculatrice en mode Degré")], cout: "1 pt sur la chaîne" },
  ],
  reponsesAcceptees: () => [[t("Toute décomposition juste (sans étage « x » seul) ; valeurs au millième près (arrondi ou troncature)")]],
  criteres: () => ({ methode: 0, piege: 0, nombres: 1 }),
  profil: (e) => ({ casParticulier: null, forme: `etages-${e.forme}`, calcul: "calculatrice" }),
  calculatriceIndispensable: ["etagesTrigo"],
});

// --- Écran « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) ----------------------------------
// La copie de 5gen2 (`EtapeDecompositionFonction`) ne dit PAS combien de fonctions écrire : l'élève ajoute des lignes
// (« + Ajouter une fonction »). La définition d'ÉCRAN accepte donc toute décomposition juste en au moins deux
// fonctions, sans étage « x » seul (le nombre canonique d'étages reste accepté : rien de ce qui était juste ne
// devient faux). Le papier garde `DEFINITION_TRIGO_DECOMP`.

function lireLignes(v: string[]): ((x: number) => number)[] | null {
  const fs = v.map((s) => lireFonction56(s ?? ""));
  return fs.some((f) => f === null) ? null : (fs as ((x: number) => number)[]);
}

export const DEFINITION_TRIGO_DECOMP_ECRAN: DefinitionEcrans<ExerciceTrigoDecomp, PhaseTrigo> = {
  ...DEFINITION_TRIGO_DECOMP,
  diagnostiquer: (e, p, v) => {
    if (p !== "etages" || v.length === nbEtages(e)) return diagnostiquer(e, p, v);
    const fs = lireLignes(v);
    if (!fs) return v.map((s) => (lireFonction56(s ?? "") ? "not_equivalent" : "parse_error"));
    const juste = v.length >= 2 && compositionJuste(e, fs);
    return v.map(() => (juste ? "correct" : "not_equivalent"));
  },
  piege: (e, p, v) => {
    if (p !== "etages" || v.length === nbEtages(e)) return piegeTrigo(e, p, v);
    const fs = lireLignes(v);
    if (!fs) return null;
    if (fs.some(estIdentite)) return [t("Un étage ne peut pas être x lui-même : chaque étage transforme vraiment le nombre.")];
    if (v.length < 2) return [t("Une décomposition demande au moins deux fonctions : la plus intérieure, puis celle qu'on lui applique.")];
    return null;
  },
};
