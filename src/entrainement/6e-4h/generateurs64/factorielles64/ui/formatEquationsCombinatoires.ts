// Copie 6e (4h) de `6e-6h/ui6e/formatEquationsCombinatoires.ts` (64gen72 ← 6gen101, « Analyse combinatoire », chantier GÉNÉRATEURS A du chapitre 6, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { Exercice101, Phase101 } from "../core/equationsCombinatoires";
import { haut, nMin, phases101 } from "../core/equationsCombinatoires";
import type { AideEcran, ChampEcran, Frag } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { lx, tx } from "../../../../5e-4h/ui5e/ecransTrigo.types";
import { AL, CL, mil } from "../../../../6e-6h/ui6e/nombresCombinatoireLotH";
import { RENVOI_ARRANGEMENTS_64, RENVOI_COMBINAISONS_64, RENVOI_PERMUTATIONS_64 } from "../../../commun64/coursPointsCombinatoire64";

/**
 * Couche C — textes de `64gen72` (copie ajustée de `6gen101`) : consigne, écrans « polynôme » (textes de 6gen101) et
 * « valeur » (nouvel écran 2, à la place de la résolution de l'équation), aides à deux niveaux (propriété du cours, puis
 * posée pour l'instance — jamais le résultat), réponses. Source unique de l'écran, du papier et du corrigé. Notation du
 * manuel : n!, Aₙᵖ, Cₙᵖ. Renvois au cours par notion (`commun64/coursPointsCombinatoire64.ts`).
 */

type E = Exercice101;
type P = Phase101;
const t = tx;
const l = lx;

export { phases101 };

const renvoi = (e: E) => `(${e.variante === "quotient" ? RENVOI_PERMUTATIONS_64 : e.variante === "arrangement" ? RENVOI_ARRANGEMENTS_64 : RENVOI_COMBINAISONS_64})`;

/** n + s écrit proprement (« n », « n+1 », « n-1 »). */
export const nPlus = (s: number) => (s === 0 ? "n" : s > 0 ? `n+${s}` : `n-${-s}`);
const fac = (s: number) => (s === 0 ? "n!" : `(${nPlus(s)})!`);
/** Facteur n + s entre parenthèses seulement s'il le faut. */
const par = (s: number) => (s === 0 ? "n" : `(${nPlus(s)})`);

/** Membre en n (LaTeX). */
export function membreGauche(e: E): string {
  switch (e.variante) {
    case "quotient":
      return `\\dfrac{${fac(e.s)}}{${fac(e.s - 2)}}`;
    case "arrangement":
      return AL("n", 2);
    case "combinaison":
      return CL("n", 2);
  }
}

/** Le même membre en n = sol, écrit avec des nombres (« 9!/7! », « A_{12}^2 », « C_{15}^2 »). */
export function membreValeur(e: E): string {
  const h = haut(e);
  switch (e.variante) {
    case "quotient":
      return `\\dfrac{${h}!}{${h - 2}!}`;
    case "arrangement":
      return AL(h, 2);
    case "combinaison":
      return CL(h, 2);
  }
}

/** Calcul de la valeur par le polynôme (sans le résultat) : « 9 × 8 », « 15 × 14 / 2 ». */
export function produitValeur(e: E): string {
  const h = haut(e);
  return e.variante === "combinaison" ? `\\dfrac{${h}\\times ${h - 1}}{2}` : `${h}\\times ${h - 1}`;
}

/** Consigne globale (papier et écran). */
export const consigneGlobale101 = (e: E): Frag[] => [
  t("Écris "),
  l(membreGauche(e)),
  t(" comme un polynôme en "),
  l("n"),
  t(" (sans factorielle), puis déduis-en la valeur de "),
  l(membreValeur(e)),
  t("."),
];
export const consigneGenerale101 = consigneGlobale101;

/** Polynôme développé α(n² + βn + γ) en LaTeX. */
export function polynomeLatex(e: E): string {
  switch (e.variante) {
    case "quotient": {
      const b = 2 * e.s - 1;
      const g = e.s * e.s - e.s;
      return `n^2${b === 0 ? "" : b === 1 ? "+n" : b === -1 ? "-n" : b > 0 ? `+${b}n` : `-${-b}n`}${g === 0 ? "" : g > 0 ? `+${g}` : `-${-g}`}`;
    }
    case "arrangement":
      return "n^2-n";
    case "combinaison":
      return "\\dfrac{n^2-n}{2}";
  }
}

/** Forme factorisée (LaTeX). */
export function polynomeFactorise(e: E): string {
  switch (e.variante) {
    case "quotient":
      return `${par(e.s)}${par(e.s - 1)}`;
    case "arrangement":
      return "n(n-1)";
    case "combinaison":
      return "\\dfrac{n(n-1)}{2}";
  }
}

export function libelle101(_e: E, p: P): string {
  return p === "polynome" ? "Polynôme en n" : "Valeur";
}

export function consigne101(e: E, p: P): Frag[] {
  if (p === "polynome") return [t("Écris "), l(membreGauche(e)), t(" comme un polynôme en "), l("n"), t(" (sans factorielle).")];
  return [t("Utilise ce polynôme pour calculer "), l(membreValeur(e)), t(", sans calculer de factorielle.")];
}

export function champs101(e: E, p: P): ChampEcran[] {
  if (p === "polynome") return [{ label: "Polynôme en n", labelLatex: `${membreGauche(e)}=`, placeholder: "ex : n(n − 7)/2", apercu: true }];
  return [{ label: "Valeur", labelLatex: `${membreValeur(e)}=`, placeholder: "ex : 137" }];
}

export function reponse101(e: E, p: P): Frag[] {
  if (p === "polynome") return [l(`${membreGauche(e)}=${polynomeFactorise(e)}=${polynomeLatex(e)}`)];
  return [l(`${membreValeur(e)}=${produitValeur(e)}=${mil(e.V)}`)];
}
export const recap101 = reponse101;

export function messageIllisible101(_e: E, p: P): string {
  if (p === "polynome") return "Expression non reconnue : écris un polynôme en n, par exemple n(n − 1) ou n² + 3n. Cette saisie ne compte pas comme une tentative.";
  return "Nombre non reconnu : écris un nombre entier, par exemple 137. Cette saisie ne compte pas comme une tentative.";
}

export function aide1_101(e: E, p: P): AideEcran {
  if (p === "polynome") {
    if (e.variante === "quotient") return { texte: [t(`Factorielle ${renvoi(e)} : on écrit la plus grande factorielle jusqu'à la plus petite, puis on simplifie :`)], latex: "(m+1)!=(m+1)\\times m!" };
    if (e.variante === "arrangement") return { texte: [t(`Arrangement ${renvoi(e)} :`)], latex: `${AL("n", "k")}=\\dfrac{n!}{(n-k)!}=n\\times(n-1)\\times\\cdots\\times(n-k+1)` };
    return { texte: [t(`Combinaison ${renvoi(e)} :`)], latex: `${CL("n", "k")}=\\dfrac{n!}{k!\\,(n-k)!}` };
  }
  return { texte: [t("Le polynôme vaut pour tout nombre naturel "), l(`n\\ge ${nMin(e)}`), t(" : remplace "), l("n"), t(" par la valeur qui transforme "), l(membreGauche(e)), t(" en "), l(membreValeur(e)), t(".")] };
}

export function aide2_101(e: E, p: P): AideEcran | null {
  if (p === "polynome") {
    if (e.variante === "quotient") return { texte: [t("Ici :")], latex: `${fac(e.s)}=${par(e.s)}\\times ${par(e.s - 1)}\\times ${fac(e.s - 2)}` };
    if (e.variante === "arrangement") return { texte: [t("Ici, deux facteurs :")], latex: `${AL("n", 2)}=\\dfrac{n!}{(n-2)!}` };
    return { texte: [t("Ici :")], latex: `${CL("n", 2)}=\\dfrac{${AL("n", 2)}}{2!}` };
  }
  if (e.variante === "quotient" && e.s !== 0) return { texte: [t("Ici, "), l(`${nPlus(e.s)}=${haut(e)}`), t(", donc "), l(`n=${e.sol}`), t(".")] };
  return { texte: [t("Ici, "), l(`n=${e.sol}`), t(".")] };
}
